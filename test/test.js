const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.join(__dirname,'..'),T=fs.mkdtempSync(path.join(require('os').tmpdir(),'coord-'));console.log('screenshots:',T);const O=require(D+'/outfit.js');
// exhaustive rules
let n=0;const S=require('vm').createContext({window:{}});require('vm').runInContext(fs.readFileSync(D+'/art.js','utf8'),S);
for(let t=-15;t<=42;t+=.5)for(const sw of[0,6,12])for(const wet of[0,1])for(const wind of[2,12])for(const bias of[-3,0,3])for(const fit of['m','w'])for(const taste of['c','k'])for(let k=0;k<4;k++){
 const hrs=[-sw/2,0,sw/2].map((d,i)=>({h:9+i,temp:t+d,feels:t+d,prob:wet?90:0,rain:wet*2,code:wet?61:1,wind,uv:3}));
 const r=O.suggest(hrs,{bias,fit,taste},'x'+k),sl=r.items.map(i=>i.slot);
 for(const q of['トップス','ボトムス','靴'])assert(sl.includes(q),[q,t,sw,wet,wind,bias,fit,taste]+'');
 const ch=t+bias-sw/4;if(ch<20.9)assert(sl.includes('アウター'),['outer',ch,t,sw,wet,taste]+'');
 r.items.forEach(i=>assert(!S.window.garment(i.shape,i.hex).includes('undefined'),i.shape));n++}
console.log('rules ok',n);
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
 assert.deepEqual(errs,[]);console.log('ui ok');await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
