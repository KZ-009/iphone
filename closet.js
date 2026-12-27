/* 手持ちの服。写真はこの端末のIndexedDBにだけ保存し、どこにも送信しない */
(function () {
  const MAX = 640, IMG = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;
  let db, items = [];
  const open = () => db ||= new Promise((ok, ng) => {
    const r = indexedDB.open('closet', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; ng(r.error); };
  });
  const tx = async (mode, fn) => { const d = await open(); return new Promise((ok, ng) => {
    const t = d.transaction('items', mode), r = fn(t.objectStore('items'));
    t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ng(t.error); }); };
  const valid = x => x && typeof x.id === 'string' && /^[\w-]{1,64}$/.test(x.id) && !!Outfit.typeOf(x.type) && Object.hasOwn(Outfit.COLORS, x.color) && typeof x.img === 'string' && IMG.test(x.img);
  const clean = x => ({ id: x.id, type: x.type, color: x.color, img: x.img, cut: !!x.cut });

  // 縮小して描き直す。このとき撮影場所や日時などの付加情報は残らない
  async function prepare(blob) {
    const url = URL.createObjectURL(blob), im = new Image();
    try {
      await new Promise((ok, ng) => { im.onload = ok; im.onerror = () => ng(new Error('image')); im.src = url; });
      const draw = (sx, sy, sw, sh, src) => { const k = Math.min(1, MAX / Math.max(sw, sh)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
        c.getContext('2d', { willReadFrequently: true }).drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height); return c; };
      let c = draw(0, 0, im.naturalWidth, im.naturalHeight, im);
      const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, clear = 0;
      for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
        if (px[i] < 24) { clear++; continue; }
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 < 0) throw new Error('empty');
      const cut = clear > c.width * c.height * .03;
      // 中央付近の色から、いちばん近い色名を推定
      const rgb = [[], [], []], bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      for (let y = y0 + (bh * .3 | 0); y < y0 + bh * .7; y += 3) for (let x = x0 + (bw * .3 | 0); x < x0 + bw * .7; x += 3) { const i = (y * c.width + x) * 4; if (px[i + 3] > 200) for (let k = 0; k < 3; k++) rgb[k].push(px[i + k]); }
      const med = rgb.map(a => a.sort((p, q) => p - q)[a.length >> 1] ?? 128);
      const color = Object.entries(Outfit.COLORS).map(([k, v]) => [k, [1, 3, 5].reduce((s, o, n) => s + (parseInt(v[1].slice(o, o + 2), 16) - med[n]) ** 2, 0)]).sort((a, b) => a[1] - b[1])[0][0];
      if (cut) c = draw(x0, y0, bw, bh, c);
      return { img: cut ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .85), cut, color };
    } finally { URL.revokeObjectURL(url); }
  }
  window.Closet = {
    get items() { return items; }, prepare,
    async load() { items = ((await tx('readonly', s => s.getAll())) || []).filter(valid); },
    async put(x) { x = clean(x); if (!valid(x)) throw new Error('invalid'); await tx('readwrite', s => s.put(x)); items = items.filter(i => i.id !== x.id).concat(x); navigator.storage?.persist?.().catch(() => {}); },
    async remove(id) { await tx('readwrite', s => s.delete(id)); items = items.filter(i => i.id !== id); },
    export: () => new File([JSON.stringify({ app: 'kyou-no-coord', version: 1, items })], 'closet-backup.json', { type: 'application/json' }),
    async import(file) { const j = JSON.parse(await file.text()); if (j.app !== 'kyou-no-coord' || !Array.isArray(j.items)) throw new Error('format');
      const list = j.items.filter(valid).map(clean); await tx('readwrite', s => { list.forEach(x => s.put(x)); }); await this.load(); return list.length; }
  };
})();
