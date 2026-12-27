/* 天気 → コーデのルール。提案内容を変えたいときは、このファイルを編集します。 */
(function (root) {
  const COLORS = {
    white: ['ホワイト', '#f4f3ef'], ivory: ['アイボリー', '#ebe3d0'], beige: ['ベージュ', '#cdb591'],
    camel: ['キャメル', '#b58450'], brown: ['ブラウン', '#6f4d38'], olive: ['オリーブ', '#6e7250'],
    navy: ['ネイビー', '#2b3a57'], blue: ['サックスブルー', '#a5c3dd'], indigo: ['インディゴ', '#3f5c85'],
    gray: ['グレー', '#a3a8ad'], charcoal: ['チャコール', '#4b5056'], black: ['ブラック', '#2a2b2e'],
    green: ['グリーン', '#4d7a63'], wine: ['ボルドー', '#7d3543'], yellow: ['イエロー', '#e3bd55']
  };
  // 色の組み合わせ(アウター / トップス / ボトムス / 靴 / 小物)
  const SCHEMES = [
    ['navy', 'white', 'beige', 'white', 'wine'], ['beige', 'navy', 'white', 'brown', 'navy'],
    ['charcoal', 'blue', 'navy', 'black', 'gray'], ['olive', 'ivory', 'black', 'black', 'camel'],
    ['camel', 'white', 'charcoal', 'brown', 'green'], ['black', 'gray', 'olive', 'white', 'yellow'],
    ['navy', 'green', 'ivory', 'brown', 'beige'], ['gray', 'wine', 'black', 'black', 'charcoal'],
    ['beige', 'blue', 'white', 'white', 'navy']
  ];
  // temp:[以上, 未満]  taste: c=カジュアル k=きれいめ  w:レディースのみ  wet:'no'=雨の日は除外 'only'=雨の日だけ
  const TOPS = [
    { name: 'Tシャツ', shape: 'tee', temp: [22, 99], taste: 'c' },
    { name: 'リネンの半袖シャツ', shape: 'shirtS', temp: [22, 99], taste: 'ck' },
    { name: '半袖ニット', shape: 'tee', temp: [22, 29], taste: 'k' },
    { name: 'ノースリーブブラウス', shape: 'tank', temp: [25, 99], taste: 'k', w: 1 },
    { name: 'ポロシャツ', shape: 'polo', temp: [22, 30], taste: 'ck' },
    { name: '長袖カットソー', shape: 'long', temp: [16, 22], taste: 'c' },
    { name: 'コットンシャツ', shape: 'shirt', temp: [14, 22], taste: 'ck' },
    { name: 'とろみブラウス', shape: 'shirt', temp: [14, 22], taste: 'k', w: 1 },
    { name: 'スウェット', shape: 'long', temp: [8, 16], taste: 'c' },
    { name: 'パーカー', shape: 'hoodie', temp: [6, 16], taste: 'c' },
    { name: '薄手のニット', shape: 'knit', temp: [9, 16], taste: 'ck' },
    { name: '厚手のニット', shape: 'knit', temp: [-99, 9], taste: 'ck' },
    { name: 'タートルネックニット', shape: 'turtle', temp: [-99, 9], taste: 'ck' }
  ];
  const BOTTOMS = [
    { name: 'ショートパンツ', shape: 'shorts', temp: [27, 99], taste: 'c' },
    { name: 'リネンパンツ', shape: 'pants', temp: [23, 99], taste: 'ck' },
    { name: 'チノパンツ', shape: 'pants', temp: [8, 27], taste: 'c' },
    { name: 'デニムパンツ', shape: 'pants', temp: [5, 26], taste: 'c', color: 'indigo' },
    { name: 'スラックス', shape: 'pants', temp: [8, 28], taste: 'k' },
    { name: 'フレアスカート', shape: 'skirt', temp: [14, 99], taste: 'ck', w: 1, calm: 1 },
    { name: 'ニットスカート', shape: 'skirt', temp: [-99, 14], taste: 'k', w: 1 },
    { name: 'ウールスラックス', shape: 'pants', temp: [-99, 8], taste: 'k' },
    { name: 'コーデュロイパンツ', shape: 'pants', temp: [-99, 12], taste: 'c', wet: 'no' },
    { name: '裏起毛パンツ', shape: 'pants', temp: [-99, 5], taste: 'c' }
  ];
  const OUTERS = [
    { name: 'カーディガン', shape: 'cardigan', temp: [16.5, 21], taste: 'ck' },
    { name: 'シャツジャケット', shape: 'blouson', temp: [14, 21], taste: 'c' },
    { name: 'テーラードジャケット', shape: 'jacket', temp: [12, 18], taste: 'k' },
    { name: 'ブルゾン', shape: 'blouson', temp: [10, 17], taste: 'c' },
    { name: 'トレンチコート', shape: 'coat', temp: [7, 14], taste: 'k' },
    { name: 'キルティングジャケット', shape: 'down', temp: [6, 12], taste: 'c' },
    { name: 'ウールコート', shape: 'coat', temp: [-1, 8], taste: 'ck', wet: 'no' },
    { name: '中綿ジャケット', shape: 'down', temp: [-1, 7], taste: 'ck' },
    { name: 'ダウンジャケット', shape: 'down', temp: [-99, 3], taste: 'ck' }
  ];
  const SHOES = [
    { name: 'スポーツサンダル', shape: 'sandal', temp: [27, 99], taste: 'c', wet: 'no' },
    { name: 'スニーカー', shape: 'sneaker', temp: [-99, 99], taste: 'c', wet: 'no' },
    { name: 'レザースニーカー', shape: 'sneaker', temp: [5, 99], taste: 'k', wet: 'no' },
    { name: 'ローファー', shape: 'loafer', temp: [8, 99], taste: 'k', wet: 'no' },
    { name: 'ブーツ', shape: 'boot', temp: [-99, 12], taste: 'ck', wet: 'no' },
    { name: '防水スニーカー', shape: 'sneaker', temp: [-99, 99], taste: 'c', wet: 'only' },
    { name: 'レインブーツ', shape: 'boot', temp: [-99, 99], taste: 'ck', wet: 'only' }
  ];

  const EXTRAS = [['傘', 'umbrella'], ['折りたたみ傘', 'umbrella'], ['レインコート', 'coat'], ['マフラー', 'muffler'], ['手袋', 'gloves'], ['帽子', 'cap']].map(([name, shape]) => ({ name, shape }));
  const CATALOG = { 'トップス': TOPS, 'ボトムス': BOTTOMS, 'アウター': OUTERS, '靴': SHOES, '小物': EXTRAS };
  const typeOf = name => Object.values(CATALOG).flat().find(i => i.name === name);

  const isSnow = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };

  /* hours: [{h,temp,feels,prob,rain,code,wind,uv}] 外出時間帯のみ */
  function summarize(hours) {
    const f = hours.map(x => x.feels), max = k => Math.max(...hours.map(x => x[k] || 0));
    return {
      mean: f.reduce((a, b) => a + b, 0) / f.length, low: Math.min(...f), high: Math.max(...f),
      prob: max('prob'), rain: hours.reduce((a, x) => a + (x.rain || 0), 0),
      snow: hours.some(x => isSnow(x.code)), wind: max('wind'), uv: max('uv'),
      storm: hours.some(x => x.code >= 95)
    };
  }

  /* closet: 手持ちの服 [{id,type,color,img,cut}]。条件に合うものがあれば優先して選ぶ */
  function suggest(hours, prefs, seed, closet = []) {
    const s = summarize(hours);
    const mean = s.mean + prefs.bias, low = s.low + prefs.bias, chill = (mean + low) / 2;
    const wet = s.snow || s.prob >= 60 || s.rain >= 1;
    const pale = c => c === 'white' || c === 'ivory';
    let topColor = null;
    const pick = (list, t, slot) => {
      // 手持ちの服は種類やテイストで絞らず、気温の幅も2°ゆるめる
      let own = closet.map(x => ({ x, i: list.find(i => i.name === x.type) })).filter(({ i }) => i && t >= i.temp[0] - 2 && t < i.temp[1] + 2 &&
        !(i.wet === 'no' && wet) && !(i.wet === 'only' && !wet) && !(i.calm && s.wind >= 8));
      const prefer = f => { const a = own.filter(f); if (a.length) own = a; };
      if (slot === 'bottom') { if (wet) prefer(o => !pale(o.x.color)); prefer(o => o.x.color !== topColor); }
      if (own.length) { const o = own[hash(seed + slot) % own.length]; if (slot === 'top') topColor = o.x.color; return Object.assign({}, o.i, { own: o.x }); }
      const ok = list.filter(i => t >= i.temp[0] && t < i.temp[1] && i.taste.includes(prefs.taste) &&
        (!i.w || prefs.fit !== 'm') && !(i.wet === 'no' && wet) && !(i.wet === 'only' && !wet) && !(i.calm && s.wind >= 8));
      return ok.length ? ok[hash(seed + slot) % ok.length] : null;
    };
    const scheme = SCHEMES[hash(seed + 'color') % SCHEMES.length];
    const paint = (item, n) => {
      if (item.own) return { name: item.name, shape: item.shape, colorName: COLORS[item.own.color][0], hex: COLORS[item.own.color][1], own: item.own };
      let c = item.color || scheme[n];
      if (n === 2 && wet && (c === 'white' || c === 'ivory')) c = 'charcoal'; // 雨の日に白系ボトムスは避ける
      return { name: item.name, shape: item.shape, colorName: COLORS[c][0], hex: COLORS[c][1] };
    };
    const items = [], add = (slot, item, n, why) => item && items.push(Object.assign({ slot, why }, paint(item, n)));
    const r = Math.round;

    const outer = pick(OUTERS, chill, 'outer');
    const carry = !!outer && mean >= 20;
    add('アウター', outer, 0, carry ? '日中は脱いで持ち歩き。冷える時間に' : `体感${r(s.low)}°まで下がる時間に備えて`);
    add('トップス', pick(TOPS, mean, 'top'), 1, `外出中の体感は平均${r(s.mean)}°`);
    add('ボトムス', pick(BOTTOMS, mean, 'bottom'), 2, wet ? '雨の日の気温に合う厚みで' : s.wind >= 8 ? '風が強くても動きやすい形' : '気温に合う厚みで');
    add('靴', pick(SHOES, mean, 'shoes'), 3, s.snow ? '雪で滑りにくい靴底のものを' : wet ? '足元がぬれる予報' : '路面は乾いている見込み');

    const extra = (name, shape, why, slot = '小物') => {
      const mine = closet.filter(x => x.type === name);
      add(slot, { name, shape, own: mine[hash(seed + name) % (mine.length || 1)] }, 4, why);
    };
    if (wet) extra(s.wind >= 10 ? 'レインコート' : '傘', s.wind >= 10 ? 'coat' : 'umbrella', s.wind >= 10 ? '風が強く、傘は差しにくい' : `降水確率は最大${s.prob}%`);
    else if (s.prob >= 30) extra('折りたたみ傘', 'umbrella', `降水確率は最大${s.prob}%`);
    if (chill < 7) extra('マフラー', 'muffler', '首元を温めると体感が変わります');
    if (chill < 2) extra('手袋', 'gloves', '指先が冷える寒さ');
    if (s.uv >= 6 && !wet) extra('帽子', 'cap', `UV指数は最大${r(s.uv)}`);

    const tips = [];
    if (s.storm) tips.push('雷雨の可能性があります。空模様に注意してください。');
    if (s.high >= 35) tips.push('体感35°以上になります。水分をとり、涼しい場所で休みながら過ごしてください。');
    if (s.high - s.low >= 8) tips.push(`外出中の体感差は${r(s.high - s.low)}°。脱ぎ着しやすい重ね着が安心です。`);
    if (s.wind >= 8) tips.push(`風速は最大${r(s.wind)}m/s。帽子や軽い上着が飛ばされないように。`);
    if (s.uv >= 6) tips.push('日ざしが強い時間があります。日焼け止めを忘れずに。');
    if (chill < 4) tips.push('あたたかいインナーを1枚足すのがおすすめです。');

    const headline =
      s.snow ? '雪の日。あたたかく、滑らない足元で' :
      wet ? (mean < 10 ? '冷たい雨。防寒とぬれ対策を両方' : '雨の日。ぬれてもいい足元で') :
      mean >= 30 ? 'とても暑い日。風を通す素材で' : mean >= 25 ? '暑い日。半袖1枚で軽く' :
      carry ? '日中は軽く、羽織りを1枚持って' : mean >= 21 ? '上着なしで過ごせる陽気' :
      mean >= 16 ? '軽い羽織りでちょうどいい' : mean >= 11 ? 'ひんやり。上着を着て出かけよう' :
      mean >= 5 ? '寒い日。しっかりした上着で' : 'とても寒い日。しっかり重ね着を';
    return { summary: s, items, tips, headline, wet, signature: items.map(i => i.name + i.colorName + (i.own ? i.own.id : '')).join('|') };
  }
  root.Outfit = { suggest, summarize, isSnow, COLORS, CATALOG, typeOf };
  if (typeof module !== 'undefined') module.exports = root.Outfit;
})(typeof window !== 'undefined' ? window : globalThis);
