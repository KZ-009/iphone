/* 服と天気のイラスト(SVG) */
(function () {
  const L = 'fill="none" stroke="rgba(20,30,40,.38)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const p = d => `<path class="f" d="${d}"/><path d="${d}" fill="url(#TEX)"/><path d="${d}" fill="url(#g-shade)"/>`, l = d => `<path ${L} d="${d}"/>`;
  const body = 'M36 14 L22 21 L6 82 L20 86 L28 52 L28 100 L72 100 L72 52 L80 86 L94 82 L78 21 L64 14 Q50 24 36 14Z';
  const short = 'M36 14 L20 21 L6 44 L20 53 L28 46 L28 98 L72 98 L72 46 L80 53 L94 44 L80 21 L64 14 Q50 26 36 14Z';
  const open = 'M36 12 L20 20 L6 84 L20 88 L27 54 L27 102 L73 102 L73 54 L80 88 L94 84 L80 20 L64 12 L50 30Z';
  const collar = l('M36 14 L43 31 L50 23 L57 31 L64 14') + l('M50 23 V98');
  const ribs = l('M28 93 H72') + l('M8 76 L22 80') + l('M92 76 L78 80');
  const dots = ys => ys.map(y => `<circle cx="53" cy="${y}" r="1.4" fill="rgba(20,30,40,.45)"/>`).join('');
  const S = {
    tee: p(short) + l('M34 16 Q50 31 66 16'),
    polo: p(short) + l('M36 14 L43 30 L50 23 L57 30 L64 14') + l('M50 23 V46') + dots([32, 40]),
    shirtS: p(short) + collar + dots([38, 52, 66, 80]),
    tank: p('M36 12 Q34 36 24 42 L26 98 L74 98 L76 42 Q66 36 64 12 L58 12 Q50 34 42 12Z') + l('M50 32 V60'),
    long: p(body) + l('M34 16 Q50 31 66 16') + ribs,
    shirt: p(body) + collar + dots([38, 52, 66, 80]),
    knit: p(body) + l('M34 16 Q50 32 66 16') + ribs + l('M40 40 V88 M50 40 V88 M60 40 V88'),
    turtle: p(body) + p('M38 4 H62 V20 Q50 27 38 20Z') + l('M38 4 H62 V20 Q50 27 38 20Z') + ribs,
    hoodie: p(body) + p('M34 16 Q34 2 50 2 Q66 2 66 16 Q58 32 50 32 Q42 32 34 16Z') + l('M34 16 Q34 2 50 2 Q66 2 66 16 Q58 32 50 32 Q42 32 34 16Z') + l('M46 32 V46 M54 32 V46') + l('M36 88 L41 68 H59 L64 88Z') + ribs,
    cardigan: p(open) + l('M36 12 L50 52 L64 12') + l('M50 52 V102') + dots([60, 74, 88]) + l('M33 78 H44 M56 78 H67'),
    jacket: p(open) + l('M36 12 L31 32 L38 36 L50 62 L62 36 L69 32 L64 12') + l('M50 62 V102') + dots([68, 80]) + l('M32 80 H43 M57 80 H68'),
    blouson: p(open) + l('M36 12 L42 28 L50 22 L58 28 L64 12') + l('M50 22 V102') + l('M27 94 H73') + l('M34 74 L42 82 M66 74 L58 82'),
    coat: p('M36 8 L20 16 L6 72 L20 76 L28 46 L23 116 L77 116 L72 46 L80 76 L94 72 L80 16 L64 8 L50 26Z') + l('M36 8 L31 27 L40 31 L48 54 V116') + l('M64 8 L69 27 L60 31 L48 54') + l('M27 62 H73') + `<g fill="rgba(20,30,40,.45)"><circle cx="54" cy="72" r="1.6"/><circle cx="54" cy="86" r="1.6"/></g>`,
    down: p(open) + p('M38 6 H62 L64 18 Q50 26 36 18Z') + l('M38 6 H62 L64 18 Q50 26 36 18Z') + l('M50 22 V102') + l('M27 42 Q50 48 73 42 M27 58 Q50 64 73 58 M27 74 Q50 80 73 74 M27 90 Q50 96 73 90') + l('M14 46 L27 50 M10 64 L23 68 M86 46 L73 50 M90 64 L77 68'),
    pants: p('M30 6 H70 L77 114 H56 L50 44 L44 114 H23Z') + l('M29 15 H71') + l('M50 15 V44') + l('M33 15 Q34 27 29 30 M67 15 Q66 27 71 30'),
    shorts: p('M30 12 H70 L79 70 H54 L50 48 L46 70 H21Z') + l('M29 21 H71') + l('M50 21 V48'),
    skirt: p('M36 10 H64 L84 98 Q50 108 16 98Z') + l('M35 18 H65') + l('M42 34 L35 98 M50 34 V102 M58 34 L65 98'),
    sneaker: p('M10 44 Q12 40 20 41 Q26 48 36 42 L62 60 Q88 63 90 78 H10Z') + l('M42 47 L36 54 M50 53 L44 60 M58 58 L52 65') + '<path d="M9 77 H91 V83 Q91 86 87 86 H13 Q9 86 9 82Z" fill="#fff" stroke="rgba(20,30,40,.38)" stroke-width="1.6"/>',
    loafer: p('M10 46 Q14 42 22 45 Q34 56 48 52 Q62 60 78 62 Q91 66 91 78 H10Z') + l('M44 53 Q52 66 66 60') + l('M10 78 H91 M10 78 V84 H28 V79'),
    boot: p('M22 14 H52 L54 52 Q88 56 90 78 H20Z') + l('M22 22 H52') + l('M54 52 L44 58') + '<path d="M19 78 H91 V84 H42 L40 86 H19Z" fill="#33363a"/>',
    sandal: '<path d="M9 72 Q50 64 91 72 V80 Q50 76 9 80Z" fill="#5b4a3d"/>' + p('M50 70 Q60 46 76 48 L84 70 Z') + p('M12 72 Q14 46 26 44 L34 48 Q24 56 26 71Z') + l('M30 50 L56 58'),
    umbrella: p('M8 52 Q14 14 50 12 Q86 14 92 52 Q82 44 71 52 Q61 44 50 52 Q39 44 29 52 Q18 44 8 52Z') + l('M50 12 Q30 28 29 52 M50 12 Q70 28 71 52') + '<path d="M50 6 V96 Q50 106 41 106 Q33 106 33 97" fill="none" stroke="#5b4a3d" stroke-width="3.4" stroke-linecap="round"/>',
    muffler: p('M22 28 Q50 10 78 28 Q82 44 66 48 L72 104 H52 L48 52 Q24 50 22 28Z') + l('M24 30 Q50 46 76 30') + l('M54 90 H70 M53 84 H69') + l('M55 104 V110 M60 104 V110 M65 104 V110 M70 104 V110'),
    gloves: p('M34 100 H62 V74 L74 58 Q76 48 67 50 L62 58 V24 Q60 16 55 22 V18 Q50 10 46 19 Q40 14 38 24 Q32 22 32 32Z') + l('M34 86 H62') + l('M46 22 V48 M55 22 V48 M38 26 V48'),
    cap: p('M20 62 Q20 26 52 26 Q80 28 80 62 Q98 66 96 74 Q60 64 20 66Z') + l('M20 62 Q50 54 80 62') + l('M52 26 Q42 40 44 57')
  };
  // 布の陰影と織り目。素材は服の名前から決める
  const line = (id, w, h, d, o) => `<pattern id="t-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width=".5"/><path d="${d}" transform="translate(.6 .5)" fill="none" stroke="#000" stroke-opacity="${o * .8}" stroke-width=".5"/></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="g-shade" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".22" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#000" stop-opacity=".05"/><stop offset=".62" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
    ${line('plain', 2, 2, 'M0 1H2M1 0V2', .1)}${line('twill', 2.4, 2.4, 'M0 2.4L2.4 0', .3)}${line('knit', 3, 3, 'M0 0L1.500 2L3 0', .42)}${line('cord', 2.6, 4, 'M1.300 0V4', .5)}</defs></svg>`);
  const texture = n => /ニット|カーディガン|マフラー|手袋/.test(n) ? 'knit' : /デニム|チノ|トレンチ|ウール/.test(n) ? 'twill' : /コーデュロイ/.test(n) ? 'cord' : 'plain';
  window.garment = (shape, hex, name = '') => `<svg viewBox="0 0 100 120" aria-hidden="true" style="--g:${hex}">${S[shape].replaceAll('#TEX', '#t-' + texture(name))}</svg>`;

  const cloud = (y, c = 'var(--cloud)') => `<path transform="translate(0 ${y})" fill="${c}" d="M9 23a5.5 5.5 0 0 1 .6-11A7.5 7.5 0 0 1 24 13.500a4.800 4.800 0 0 1-.5 9.500Z"/>`;
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--sun)"/>`;
  const W = {
    sun: sun(16, 16, 7) + '<path stroke="var(--sun)" stroke-width="2.200" stroke-linecap="round" d="M16 3v3M16 26v3M3 16h3M26 16h3M6.800 6.800l2.100 2.100M23.100 23.100l2.100 2.100M6.800 25.200l2.100-2.100M23.100 8.900l2.100-2.100"/>',
    partly: sun(21, 11, 6) + cloud(3), cloud: cloud(0),
    fog: cloud(-4) + '<path stroke="var(--cloud)" stroke-width="2.200" stroke-linecap="round" d="M6 23h20M9 28h14"/>',
    rain: cloud(-4) + '<path stroke="var(--rain)" stroke-width="2.200" stroke-linecap="round" d="M11 23l-1.500 5M17 23l-1.500 5M23 23l-1.500 5"/>',
    snow: cloud(-4) + '<g fill="var(--rain)"><circle cx="10" cy="24" r="1.700"/><circle cx="16" cy="28" r="1.700"/><circle cx="22" cy="24" r="1.700"/></g>',
    storm: cloud(-4) + '<path fill="var(--sun)" d="M17 20l-5 6h3.500l-1.500 5 6-7h-3.500l2-4z"/>'
  };
  window.weather = c => {
    const [k, n] = c === 0 ? ['sun', '快晴'] : c === 1 ? ['sun', '晴れ'] : c === 2 ? ['partly', '晴れ時々くもり'] : c === 3 ? ['cloud', 'くもり'] :
      c <= 48 ? ['fog', '霧'] : c <= 57 ? ['rain', '霧雨'] : c <= 67 ? ['rain', '雨'] : c <= 77 ? ['snow', '雪'] :
      c <= 82 ? ['rain', 'にわか雨'] : c <= 86 ? ['snow', 'にわか雪'] : ['storm', '雷雨'];
    return { name: n, svg: `<svg viewBox="0 0 32 32" aria-hidden="true">${W[k]}</svg>` };
  };
})();
