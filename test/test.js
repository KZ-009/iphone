const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.join(__dirname,'..'),T=fs.mkdtempSync(path.join(require('os').tmpdir(),'coord-'));console.log('screenshots:',T);const O=require(D+'/outfit.js');
// exhaustive rules
let n=0;const S=require('vm').createContext({window:{},document:{body:{insertAdjacentHTML(){}}}});require('vm').runInContext(fs.readFileSync(D+'/art.js','utf8'),S);
for(let t=-15;t<=42;t+=.5)for(const sw of[0,6,12])for(const wet of[0,1])for(const wind of[2,12])for(const bias of[-3,0,3])for(const fit of['m','w'])for(const taste of['c','k'])for(let k=0;k<4;k++){
 const hrs=[-sw/2,0,sw/2].map((d,i)=>({h:9+i,temp:t+d,feels:t+d,prob:wet?90:0,rain:wet*2,code:wet?61:1,wind,uv:3}));
 const r=O.suggest(hrs,{bias,fit,taste},'x'+k),sl=r.items.map(i=>i.slot);
 for(const q of['トップス','ボトムス','靴'])assert(sl.includes(q),[q,t,sw,wet,wind,bias,fit,taste]+'');
 const ch=t+bias-sw/4;if(ch<20.9)assert(sl.includes('アウター'),['outer',ch,t,sw,wet,taste]+'');
 r.items.forEach(i=>assert(!S.window.garment(i.shape,i.hex).includes('undefined'),i.shape));n++}
console.log('rules ok',n);
{ // 手持ちの服: 合うものは必ず使い、合わないものは使わない
 const hrs=(t,wet)=>[0,1].map(i=>({h:9+i,temp:t,feels:t,prob:wet?90:0,rain:wet?2:0,code:1,wind:2,uv:2})),pf={bias:0,fit:'m',taste:'c'};
 const cl=[{id:'k',type:'厚手のニット',color:'navy'},{id:'t',type:'Tシャツ',color:'white'},{id:'d',type:'ダウンジャケット',color:'black'},{id:'w',type:'チノパンツ',color:'white'},{id:'b',type:'デニムパンツ',color:'indigo'},{id:'s',type:'スニーカー',color:'white'},{id:'u',type:'傘',color:'navy'}];
 const own=(t,w)=>new Set([...Array(40)].flatMap((_,i)=>O.suggest(hrs(t,w),pf,'q'+i,cl).items.filter(x=>x.own).map(x=>x.own.id)));
 assert.deepEqual([...own(0,0)].sort(),['d','k','s']);assert.deepEqual([...own(25,0)].sort(),['b','s','t'],'上下同色は避ける');assert.deepEqual([...own(24,1)].sort(),['b','t','u']);console.log('closet rules ok')}
(async()=>{
 const srv=http.createServer((q,r)=>{let f=path.join(D,q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png'}[path.extname(f)]||'application/json'});r.end(fs.readFileSync(f))}).listen(8123);
 const b=await chromium.launch();
 const errs=[];
 async function run(name,{base,amp,code,prob,rain,wind=3,uv=2,prefs,dark,hour=7}){
  const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,locale:'ja-JP',timezoneId:'Asia/Tokyo',colorScheme:dark?'dark':'light',geolocation:{latitude:35.46,longitude:139.6},permissions:['geolocation']});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(name+e));let off=false;
  await p.clock.setFixedTime(new Date(`2026-12-28T${String(hour).padStart(2,'0')}:10:00+09:00`));
  await c.route('**/*open-meteo.com/**',r=>{if(off)return r.abort();const u=r.request().url();
   if(u.includes('geocoding'))return r.fulfill({json:{results:[{name:'<b>鎌倉',admin1:'神奈川県',country:'日本',latitude:35.31,longitude:139.55}]}});
   const H={time:[],temperature_2m:[],apparent_temperature:[],precipitation_probability:[],precipitation:[],weather_code:[],wind_speed_10m:[],uv_index:[]};
   for(let d=28;d<31;d++)for(let h=0;h<24;h++){const t=base-amp*Math.cos((h-2)/24*2*Math.PI);H.time.push(`2026-12-${d}T${String(h).padStart(2,'0')}:00`);H.temperature_2m.push(t);H.apparent_temperature.push(t-1);H.precipitation_probability.push(prob);H.precipitation.push(rain);H.weather_code.push(code);H.wind_speed_10m.push(wind);H.uv_index.push(uv)}
   r.fulfill({json:{utc_offset_seconds:32400,hourly:H}})});
  if(prefs)await p.addInitScript(x=>localStorage.prefs||(localStorage.prefs=JSON.stringify(x)),prefs);
  await p.goto('http://localhost:8123/');
  if(name=='winter')await p.screenshot({path:T+'/start.png'});
  await p.click('[data-a=gps]');await p.waitForSelector('.stage');
  assert.match(await p.textContent('#place'),/横浜付近/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow');
  await p.screenshot({path:`${T}/${name}.png`,fullPage:true});
  if(name=='winter'){
   const a=await p.textContent('.items');await p.click('[data-a=shuffle]');assert.notEqual(a,await p.textContent('.items'));
   await p.click('[data-day=tomorrow]');assert.match(await p.textContent('.now'),/12月29日/);
   await p.click('#openSettings');await p.waitForTimeout(200);await p.screenshot({path:T+'/settings.png'});
   await p.click('text=きれいめ');await p.selectOption('#from','20');assert.equal(await p.inputValue('#to'),'21');
   await p.fill('#q','鎌倉');await p.waitForSelector('#cities small');await p.click('#cities button');assert.equal(await p.textContent('#place'),'<b>鎌倉');
   await p.waitForSelector('.stage');await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForSelector('.stage');
   off=true;await c.setOffline(true);await p.reload();await p.waitForSelector('.note');assert(await p.$('.stage'));console.log('offline ok');
  }
  if(hour>=20)assert.match(await p.textContent('.now'),/12月29日/);
  await c.close()}
 await run('winter',{base:4,amp:5,code:1,prob:10,rain:0});
 await run('summer',{base:29,amp:4,code:0,prob:0,rain:0,uv:8,prefs:{fit:'w',taste:'k'}});
 await run('rain',{base:15,amp:3,code:63,prob:90,rain:2,dark:true,prefs:{taste:'k'}});
 await run('spring',{base:18,amp:6,code:2,prob:30,rain:0,hour:21});
 { // 登録・保存・書き出し・非送信
  const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,locale:'ja-JP',timezoneId:'Asia/Tokyo',acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>errs.push('closet'+e));p.on('dialog',d=>d.accept());
  const reqs=[];c.on('request',r=>{if(!/^(data|blob):/.test(r.url()))reqs.push([r.method(),r.url(),r.postData()])});
  await p.clock.setFixedTime(new Date('2026-12-28T07:10:00+09:00'));
  await c.route('**/*open-meteo.com/**',r=>{const H={time:[],temperature_2m:[],apparent_temperature:[],precipitation_probability:[],precipitation:[],weather_code:[],wind_speed_10m:[],uv_index:[]};for(let h=0;h<24;h++){H.time.push(`2026-12-28T${String(h).padStart(2,'0')}:00`);for(const[k,v]of[['temperature_2m',6],['apparent_temperature',5],['precipitation_probability',0],['precipitation',0],['weather_code',1],['wind_speed_10m',2],['uv_index',1]])H[k].push(v)}r.fulfill({json:{utc_offset_seconds:32400,hourly:H}})});
  await p.addInitScript(()=>localStorage.place='{"name":"東京","lat":35.68,"lon":139.76}');
  await p.goto('http://localhost:8123/');await p.waitForSelector('.stage');
  const mk=(shape,hex,bg)=>p.evaluate(async([s,h,bg])=>{const v=garment(s,h).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1200" ').replaceAll('class="f"',`fill="${h}"`).replace(/<path d="[^"]*" fill="url[^>]*>/g,'');const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(v);await i.decode();const k=document.createElement('canvas');k.width=1000;k.height=1200;const x=k.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,1000,1200)}x.drawImage(i,0,0);return k.toDataURL(bg?'image/jpeg':'image/png').split(',')[1]},[shape,hex,bg]).then(x=>Buffer.from(x,'base64'));
  const add=async(buf,mime,type)=>{await p.click('[data-c=new]');await p.setInputFiles('#photo',{name:'a',mimeType:mime,buffer:buf});await p.waitForSelector('#preview img');await p.selectOption('#type',type);if(type=='厚手のニット')await p.screenshot({path:T+'/edit.png'});await p.click('#editView [type=submit]');await p.waitForSelector('#listView:not([hidden])')};
  const db=()=>p.evaluate(()=>Closet.items);
  await p.click('#openCloset');
  await add(await mk('knit','#7d3543'),'image/png','厚手のニット');await add(await mk('pants','#3f5c85'),'image/png','デニムパンツ');await add(await mk('coat','#2b3a57'),'image/png','ウールコート');
  let it=await db();assert.deepEqual(it.map(i=>[i.cut,i.color]),[[true,'wine'],[true,'indigo'],[true,'navy']]);
  await p.screenshot({path:T+'/closet.png'});await p.click('[data-c=close]');
  await p.waitForSelector('.stage img');  assert.equal(await p.locator('.stage img').count(),3);await p.screenshot({path:T+'/own.png',fullPage:true});
  // 位置情報などのEXIFが消えること
  const j=await mk('sneaker','#f4f3ef','#777777'),ex=Buffer.from('Exif\0\0GPSLatitude-SECRET'),h=Buffer.from([0xff,0xe1,0,ex.length+2]);
  await p.click('#openCloset');await add(Buffer.concat([j.subarray(0,2),h,ex,j.subarray(2)]),'image/jpeg','スニーカー');
  it=await db();const raw=Buffer.from(it[3].img.split(',')[1],'base64');assert(!it[3].cut&&!raw.includes('Exif')&&!raw.includes('SECRET'));
  await p.click('[data-c=close]');await p.waitForSelector('.tiles img');assert.equal(await p.locator('.tiles img').count(),4);await p.screenshot({path:T+'/tiles.png'});
  await p.reload();await p.waitForSelector('.stage img');assert.equal((await db()).length,4);
  // 書き出し → 削除 → 読み込み。不正なデータは捨てる
  await p.evaluate(()=>{navigator.canShare=undefined});await p.click('#openCloset');const[dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-c=export]')]);const bk=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  await p.click('.grid button');await p.click('#del');await p.waitForSelector('text=削除しました');assert.equal((await db()).length,3);
  bk.items.push({id:'x',type:'Tシャツ',color:'navy',img:'x" onerror="alert(1)'});await p.setInputFiles('#backup',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bk))});await p.waitForSelector('text=4着を読み込みました');assert.equal((await db()).length,4);
  // 送信されていないこと
  for(const[m,u,d]of reqs)assert(m==='GET'&&!d&&u.length<400&&/^http:\/\/localhost:8123\/|^https:\/\/api\.open-meteo\.com\//.test(u),u.slice(0,200));
  assert(await p.evaluate(()=>fetch('https://example.com/',{method:'POST',body:'x'}).then(()=>false,()=>true)));assert(!reqs.some(r=>r[1].includes('example.com')));
  console.log('closet ui ok, requests:',reqs.length);await c.close()}
 assert.deepEqual(errs,[]);console.log('ui ok');await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
