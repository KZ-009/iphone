(function () {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const CITIES = '札幌,43.06,141.35|青森,40.82,140.74|盛岡,39.70,141.15|仙台,38.27,140.87|秋田,39.72,140.10|山形,38.24,140.36|福島,37.75,140.47|水戸,36.34,140.45|宇都宮,36.57,139.88|前橋,36.39,139.06|さいたま,35.86,139.65|千葉,35.61,140.12|東京,35.68,139.76|横浜,35.44,139.64|新潟,37.90,139.02|富山,36.70,137.21|金沢,36.59,136.63|福井,36.07,136.22|甲府,35.66,138.57|長野,36.65,138.18|岐阜,35.39,136.72|静岡,34.98,138.38|名古屋,35.18,136.91|津,34.73,136.51|大津,35.00,135.87|京都,35.01,135.77|大阪,34.69,135.50|神戸,34.69,135.18|奈良,34.69,135.83|和歌山,34.23,135.17|鳥取,35.50,134.24|松江,35.47,133.05|岡山,34.66,133.93|広島,34.40,132.46|山口,34.19,131.47|徳島,34.07,134.56|高松,34.34,134.04|松山,33.84,132.77|高知,33.56,133.53|福岡,33.59,130.40|佐賀,33.25,130.30|長崎,32.74,129.87|熊本,32.79,130.74|大分,33.24,131.61|宮崎,31.91,131.42|鹿児島,31.56,130.56|那覇,26.21,127.68'
    .split('|').map(r => { const [name, lat, lon] = r.split(','); return { name, lat: +lat, lon: +lon }; });

  let prefs = Object.assign({ bias: 0, fit: 'm', taste: 'c', from: 8, to: 19 }, load('prefs', {}));
  let place = load('place', null), data = null, day = null, shuffle = 0, busy = false, error = '', req = 0;

  const localNow = off => new Date(Date.now() + off * 1000); // UTCとして読むと現地時刻
  const iso = d => d.toISOString().slice(0, 10);

  async function getJSON(url) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
    finally { clearTimeout(t); }
  }
  async function refresh() {
    if (!place) return render();
    const key = place.lat + ',' + place.lon, id = ++req;
    if (!data || data.key !== key) { const c = load('forecast', null); data = c && c.key === key ? c : null; }
    busy = true; error = ''; render();
    try {
      const j = await getJSON('https://api.open-meteo.com/v1/forecast?latitude=' + place.lat + '&longitude=' + place.lon +
        '&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index&wind_speed_unit=ms&timezone=auto&forecast_days=3');
      if (id !== req) return;
      const H = j.hourly;
      data = { key, at: Date.now(), off: j.utc_offset_seconds, hours: H.time.map((t, i) => ({
        date: t.slice(0, 10), h: +t.slice(11, 13), temp: H.temperature_2m[i], feels: H.apparent_temperature[i], prob: H.precipitation_probability[i],
        rain: H.precipitation[i], code: H.weather_code[i], wind: H.wind_speed_10m[i], uv: H.uv_index[i] })).filter(x => x.temp != null && x.feels != null) };
      save('forecast', data);
    } catch { if (id !== req) return; error = '天気を取得できませんでした。通信状況を確認してください。'; }
    busy = false; render();
  }

  function locate() {
    const msg = t => { $('#placeMsg').textContent = t; const m = $('#emptyMsg'); if (m) m.textContent = t; };
    if (!navigator.geolocation) return msg('この端末では現在地を使えません。都市を選んでください。');
    msg('現在地を確認しています…');
    navigator.geolocation.getCurrentPosition(p => {
      const lat = +p.coords.latitude.toFixed(2), lon = +p.coords.longitude.toFixed(2); // 約1km単位に丸める
      const near = CITIES.map(c => [Math.hypot((c.lat - lat) * 111, (c.lon - lon) * 91), c.name]).sort((a, b) => a[0] - b[0])[0];
      msg(''); setPlace({ name: near[0] < 30 ? `現在地(${near[1]}付近)` : '現在地', lat, lon, gps: true });
    }, e => msg(e.code === 1 ? '位置情報が許可されていません。都市を選ぶか、iPhoneの設定で許可してください。' : '現在地を確認できませんでした。都市を選んでください。'),
    { timeout: 10000, maximumAge: 600000 });
  }
  function setPlace(p) { place = p; save('place', p); day = null; $('#q').value = ''; listCities(CITIES); if ($('#settings').open) $('#settings').close(); refresh(); }

  const pic = i => i.own ? `<span class="photo${i.own.cut ? ' cut' : ''}"><img src="${i.own.img}" alt=""></span>` : garment(i.shape, i.hex, i.name);
  function stage(items) {
    const g = s => items.find(i => i.slot === s), o = g('アウター'), out = [];
    const put = (i, x, y, w) => i && out.push(`<div style="left:${x}%;top:${y}px;width:${w}%">${pic(i)}</div>`);
    const acc = items.filter(i => i.slot === '小物').slice(0, 3);
    // 背景つきの写真は重ねると隠れるので、並べて見せる
    if (items.some(i => i.own && !i.own.cut)) return `<section class="tiles">${items.map(i => `<div>${pic(i)}</div>`).join('')}</section>`;
    if (o) { put(g('ボトムス'), 49, 146, 40); put(g('トップス'), 43, 8, 42); put(o, 3, 10, 47); put(g('靴'), 5, 218, 30); acc.forEach((a, n) => put(a, [83, 34, 83][n], [28, 238, 128][n], n === 1 ? 17 : 15)); }
    else { put(g('ボトムス'), 48, 136, 42); put(g('トップス'), 8, 14, 50); put(g('靴'), 12, 204, 34); acc.forEach((a, n) => put(a, [66, 84, 84][n], [14, 60, 160][n], n ? 14 : 22)); }
    return out.join('');
  }

  function render() {
    root.className = '';
    $('#place').textContent = place ? place.name : 'きょうのコーデ';
    const M = $('#main');
    if (!place) {
      M.innerHTML = `<div class="empty"><h1>天気に合う服を、毎朝ひと目で。</h1><p>場所を決めると、その日の気温や雨に合わせた服装を提案します。</p>
        <button class="wide" data-a="gps">現在地を使う</button><button class="wide alt" data-a="settings">都市を選ぶ</button><p id="emptyMsg" class="msg" role="status"></p></div>`;
      return;
    }
    const retry = `<button class="wide" data-a="retry">もう一度読み込む</button>`;
    if (!data) { M.innerHTML = busy ? '<div class="empty"><p>天気を読み込んでいます…</p></div>' : `<div class="empty"><p>${error}</p>${retry}</div>`; return; }

    const now = localNow(data.off), today = iso(now), tomorrow = iso(new Date(+now + 864e5)), h = now.getUTCHours();
    const sel = day || (h >= prefs.to ? 'tomorrow' : 'today'), date = sel === 'today' ? today : tomorrow;
    const all = data.hours.filter(x => x.date === date);
    // 今日の外出中なら、これからの時間だけで考える
    const start = sel === 'today' && h > prefs.from && h < prefs.to ? h : prefs.from;
    const win = all.filter(x => x.h >= start && x.h <= prefs.to);
    if (!win.length) { M.innerHTML = `<div class="empty"><p>${busy ? '天気を読み込んでいます…' : error || 'この日の予報がまだありません。'}</p>${busy ? '' : retry}</div>`; return; }

    const seed = n => date + '#' + n;
    const fit = Outfit.suggest(win, prefs, seed(shuffle), Closet.items), any = Closet.items.length > 0;
    const s = fit.summary, temps = all.map(x => x.temp), r = Math.round;
    // 代表の天気: 雨・雪が降るならそれを優先し、それ以外は外出時間の中央
    const worst = win.reduce((a, b) => b.code > a.code ? b : a), mid = win[win.length >> 1];
    const w = weather((fit.wet && worst.code >= 51 ? worst : mid).code);
    root.className = fit.wet ? 'wet' : s.mean >= 27 ? 'hot' : s.mean < 8 ? 'cold' : '';
    const d = new Date(date + 'T00:00:00Z'), label = `${d.getUTCMonth() + 1}月${d.getUTCDate()}日(${'日月火水木金土'[d.getUTCDay()]})`;
    const stale = error && `<p class="note" role="status">${error}<br>${new Date(data.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })}に取得した予報を表示しています。</p>`;
    const strip = sel === 'today' ? all.filter(x => x.h >= Math.min(h, prefs.from)) : all.filter(x => x.h >= 5);

    M.innerHTML = `
      <div class="seg"><div><button data-day="today" aria-pressed="${sel === 'today'}">今日</button></div><div><button data-day="tomorrow" aria-pressed="${sel === 'tomorrow'}">明日</button></div></div>
      ${stale || ''}
      <h1>${fit.headline}</h1>
      <div class="now">${w.svg}<p><b>${r(Math.max(...temps))}° / ${r(Math.min(...temps))}°</b> ${w.name}<br><small>${label} ${start}時〜${prefs.to}時の体感 ${r(s.low)}〜${r(s.high)}°</small></p></div>
      <section class="card" aria-label="コーデ"><div class="stage">${stage(fit.items)}</div>
        <ul class="items">${fit.items.map(i => `<li><span class="slot">${i.slot}</span><div><b>${i.colorName}の${i.name}</b>${any && !i.own ? '<span class="tag">手持ちにない例</span>' : ''}<span class="why">${i.why}</span></div></li>`).join('')}</ul></section>
      <button class="wide" data-a="shuffle">別のコーデを見る</button><p id="shuffleMsg" class="msg" role="status"></p>
      ${fit.tips.length ? `<ul class="tips">${fit.tips.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
      <section class="hours"><h2>1時間ごとの天気</h2><div class="scroll" tabindex="0" role="group" aria-label="1時間ごとの天気">${strip.map(x => { const k = weather(x.code);
        return `<div class="hour${x.h >= start && x.h <= prefs.to ? ' out' : ''}">${x.h}時${k.svg.replace('aria-hidden="true"', `role="img" aria-label="${k.name}"`)}<b>${r(x.temp)}°</b><small>体感${r(x.feels)}°</small><small class="p">${x.prob ?? '–'}%</small></div>`; }).join('')}</div>
        <p class="sub">背景がついた部分が外出する時間、%は降水確率です。</p></section>`;
    render.next = () => { for (let n = shuffle + 1; n < shuffle + 40; n++) if (Outfit.suggest(win, prefs, seed(n), Closet.items).signature !== fit.signature) { shuffle = n; return true; } return false; };
  }

  function listCities(list) {
    $('#cities').innerHTML = list.map((c, i) => `<li><button type="button" data-i="${i}">${esc(c.name)}${c.area ? `<small>${esc(c.area)}</small>` : ''}</button></li>`).join('');
    listCities.cur = list;
  }
  let timer, seq = 0;
  $('#q').addEventListener('input', e => {
    const q = e.target.value.trim(), id = ++seq; clearTimeout(timer); $('#placeMsg').textContent = '';
    const base = q ? CITIES.filter(c => c.name.includes(q) || q.startsWith(c.name)) : CITIES; listCities(base);
    if (q.length < 2) return;
    timer = setTimeout(async () => {
      try {
        const j = await getJSON('https://geocoding-api.open-meteo.com/v1/search?count=8&language=ja&name=' + encodeURIComponent(q));
        if (id !== seq) return;
        const more = (j.results || []).map(x => ({ name: x.name, area: [x.admin1, x.country].filter(Boolean).join('・'), lat: +x.latitude.toFixed(2), lon: +x.longitude.toFixed(2) }));
        listCities(base.concat(more));
        if (!base.length && !more.length) $('#placeMsg').textContent = '見つかりませんでした。近くの大きな都市か、ローマ字でも試せます。';
      } catch { if (id === seq && !base.length) $('#placeMsg').textContent = '検索できませんでした。通信状況を確認してください。'; }
    }, 400);
  });
  $('#cities').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const { name, lat, lon } = listCities.cur[b.dataset.i]; setPlace({ name, lat, lon }); } });
  $('#settings form').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); e.target.blur(); } });

  const openSettings = () => { $('#settings').showModal(); $('#settings').scrollTop = 0; };
  $('#openSettings').onclick = $('#place').onclick = openSettings;
  $('#useGps').onclick = locate;
  $('#settings').addEventListener('click', e => { if (e.target.id === 'settings') e.target.close(); });
  $('#main').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.day) { day = b.dataset.day; shuffle = 0; return render(); }
    ({ gps: locate, settings: openSettings, retry: refresh, shuffle() { if (!render.next()) { $('#shuffleMsg').textContent = '今日の天気に合う手持ちの服は、この組み合わせだけです。服を追加すると候補が増えます。'; return; } render(); document.querySelector('[data-a=shuffle]').focus({ preventScroll: true }); document.querySelector('.card').scrollIntoView({ block: 'nearest' }); } })[b.dataset.a]?.();
  });
  const opts = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}">${a + i}時</option>`).join('');
  $('#from').innerHTML = opts(0, 22); $('#to').innerHTML = opts(1, 23);
  const sync = () => { for (const k of ['bias', 'fit', 'taste']) document.querySelector(`[name=${k}][value="${prefs[k]}"]`).checked = true; $('#from').value = prefs.from; $('#to').value = prefs.to; };
  $('#settings').addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'bias') prefs.bias = +t.value; else if (t.name) prefs[t.name] = t.value;
    if (t.id === 'from') { prefs.from = +t.value; if (prefs.to <= prefs.from) prefs.to = prefs.from + 1; }
    if (t.id === 'to') { prefs.to = +t.value; if (prefs.from >= prefs.to) prefs.from = prefs.to - 1; }
    if (t.id === 'q') return;
    save('prefs', prefs); sync(); shuffle = 0; render();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !place) return;
    if (!data || Date.now() - data.at > 18e5) { day = null; refresh(); } else render();
  });

  /* 手持ちの服 */
  const C = $('#closet'), say = (id, t) => { $(id).textContent = t; };
  let edit = null;
  const slotOf = t => Object.keys(Outfit.CATALOG).find(k => Outfit.CATALOG[k].some(i => i.name === t));
  $('#type').innerHTML = '<option value="">選んでください</option>' + Object.entries(Outfit.CATALOG).map(([k, v]) => `<optgroup label="${k}">${v.map(i => `<option>${i.name}</option>`).join('')}</optgroup>`).join('');
  $('#colors').innerHTML = Object.entries(Outfit.COLORS).map(([k, v]) => `<label><input type="radio" name="color" value="${k}" required><i style="background:${v[1]}"></i><span>${v[0]}</span></label>`).join('');
  function showList(msg = '') {
    edit = null; $('#editView').hidden = true; $('#listView').hidden = false; say('#closetMsg', msg);
    $('#clothes').innerHTML = Closet.items.length ? Object.keys(Outfit.CATALOG).map(k => { const a = Closet.items.filter(i => slotOf(i.type) === k);
      return a.length ? `<h3>${k}</h3><div class="grid">${a.map(i => `<button type="button" data-id="${i.id}">${pic({ own: i })}<span>${Outfit.COLORS[i.color][0]}の${i.type}</span></button>`).join('')}</div>` : ''; }).join('')
      : '<p>まだ登録がありません。よく着る服から追加すると、天気に合うものを優先して提案します。</p>';
    C.scrollTop = 0;
  }
  function showEdit(x) {
    edit = Object.assign({}, x); $('#listView').hidden = true; $('#editView').hidden = false; $('#del').hidden = !x.id; say('#editMsg', '');
    $('#type').value = x.type || ''; $('#editView').querySelectorAll('[name=color]').forEach(r => { r.checked = r.value === x.color; }); preview(); C.scrollTop = 0;
  }
  const preview = () => { $('#preview').innerHTML = edit.img ? pic({ own: edit }) : '<p>服の写真を選んでください</p>'; };
  async function usePhoto(blob) {
    const target = edit; if (!blob || !target) return; say('#editMsg', '写真を読み込んでいます…');
    try { const r = await Closet.prepare(blob); if (edit !== target) return; Object.assign(edit, r); preview(); document.querySelector(`[name=color][value=${r.color}]`).checked = true; say('#editMsg', '色は写真から推定しました。違っていたら選び直してください。'); }
    catch { if (edit === target) say('#editMsg', 'この写真は読み込めませんでした。別の写真を選んでください。'); }
  }
  $('#photo').onchange = e => { const f = e.target.files[0]; e.target.value = ''; usePhoto(f); };
  $('#backup').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const n = await Closet.import(f); showList(`${n}着を読み込みました。`); } catch { say('#closetMsg', '読み込めませんでした。このアプリで書き出したファイルを選んでください。'); } };
  $('#editView').addEventListener('submit', async e => {
    e.preventDefault(); if (!edit) return;
    if (!edit.img) return say('#editMsg', '先に服の写真を選んでください。');
    const x = Object.assign({}, edit, { id: edit.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 8), type: $('#type').value, color: $('#editView [name=color]:checked').value });
    try { await Closet.put(x); showList('保存しました。'); } catch { say('#editMsg', '保存できませんでした。iPhoneの空き容量を確認してください。'); }
  });
  C.addEventListener('close', () => { shuffle = 0; render(); });
  C.addEventListener('click', async e => {
    if (e.target === C) return C.close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) return showEdit(Closet.items.find(i => i.id === b.dataset.id));
    switch (b.dataset.c) {
      case 'close': return C.close();
      case 'new': return showEdit({});
      case 'back': return showList();
      case 'photo': return $('#photo').click();
      case 'import': return $('#backup').click();
      case 'paste':
        try { for (const it of await navigator.clipboard.read()) { const t = it.types.find(t => t.startsWith('image/')); if (t) return usePhoto(await it.getType(t)); } say('#editMsg', 'コピーされた画像がありません。'); }
        catch { say('#editMsg', '貼り付けできませんでした。「写真を選ぶ」を使ってください。'); } return;
      case 'delete':
        if (edit?.id && confirm('この服を削除しますか?')) try { await Closet.remove(edit.id); showList('削除しました。'); } catch { say('#editMsg', '削除できませんでした。'); } return;
      case 'export': {
        if (!Closet.items.length) return say('#closetMsg', '書き出す服がまだありません。');
        const f = Closet.export();
        if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x.name !== 'AbortError') say('#closetMsg', '書き出せませんでした。もう一度お試しください。'); } return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      }
    }
  });
  $('#openCloset').onclick = () => { showList(); C.showModal(); };

  sync(); listCities(CITIES); refresh();
  Closet.load().then(() => { if (Closet.items.length) render(); }).catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
