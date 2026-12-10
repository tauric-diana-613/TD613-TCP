import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
const route='app/wild-field/the-same-floor-twice/index.html';
const files={base:await readFile('.tsft-room-i-base/index.html'),historical:await readFile('.tsft-perf-baseline/'+route),candidate:await readFile(route)};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(files[req.url.split('/')[1]]||files.candidate);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[],failures=[],gateFeasibility=[];
const check=(v,msg)=>{if(!v)failures.push(msg)};
const quantile=(a,p)=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]??Infinity;
const orders=[['base','candidate','historical'],['historical','candidate','base'],['candidate','historical','base'],['base','historical','candidate']];
try{
for(const p of [{name:'desktop',width:1440,height:900,dpr:2},{name:'mobile',width:390,height:844,dpr:3}]){
 for(let trial=0;trial<orders.length;trial++)for(const version of orders[trial]){
  const ctx=await browser.newContext({viewport:{width:p.width,height:p.height},deviceScaleFactor:p.dpr,isMobile:p.name==='mobile',hasTouch:p.name==='mobile',reducedMotion:'no-preference'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);
   await page.evaluate(()=>document.fonts.ready);
   const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');
   const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
   const scenarios=version==='historical'?[['RAVE',1],['VELLUM',1]]:[['RAVE',1],['VELLUM',1],...Array.from({length:6},(_,i)=>['RAVE',i+2])];
   if(trial%2)scenarios.reverse();
   for(const [mode,room] of scenarios){
    await page.locator('.nav-dot').nth(room-1).click();
    await page.evaluate(mode=>{
     const api=window.__THE_SAME_FLOOR_TWICE__,want=mode==='RAVE'?'WILD_RAVE':'VELLUM_FOLIO';
     for(let i=0;i<3&&api.controller.state.register!==want;i++)api.controller.cycleRegister();
     if(api.controller.state.register!==want)throw Error('register selection failed');
    },mode);
    await page.waitForTimeout(900);
    const selector=room===1?'[data-el="floorCanvas"]':'.tau-title-raster';
    const canvas=page.locator(selector);
    const image=await canvas.evaluate(c=>c.toDataURL());
    const breath=room===1?await page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getFloorView().getBreathingTelemetry()):null;
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const title=page.locator('.tau-title-raster');
    const titleBefore=room===1&&version==='candidate'?await title.evaluate(c=>({pixels:c.toDataURL(),presented:Number(c.__tsftWorkerMetrics?.().rasterPaints||0),dropped:Number(c.dataset.frameDropped||0),fallbacks:Number(c.dataset.frameFallbacks||0),desktopCompositor:Boolean(c.__tsftWorkerMetrics?.().desktopCompositor)})):null;
    if(titleBefore?.desktopCompositor)titleBefore.pixels=(await page.locator('.tau-desktop-ink').screenshot()).toString('base64');
    if(titleBefore)await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const before=await metrics();
    const sample=await page.evaluate(async()=>{
     const frames=[];let last=null,start=performance.now();
     await new Promise(resolve=>{function tick(t){if(last!==null)frames.push(t-last);last=t;if(t-start>=6000)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);});
     return {frames,elapsed:performance.now()-start};
    });
    const after=await metrics();
    const moving=image!==await canvas.evaluate(c=>c.toDataURL());
    const status=room===1?await page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getFloorView().status()):null;
    check(moving&&sample.frames.length>=10,p.name+' '+version+' '+mode+' room '+room+' lost active drawing');
    if(room===1){
     check(status.breathing.breathTime>breath.breathTime&&status.breathing.cupolaDigest===breath.cupolaDigest,p.name+' '+version+' '+mode+' lost Cupola motion or changed exact geometry');
     if(version==='candidate'){
      const strategy=await page.locator('.tau-title-raster').getAttribute('data-sprite-policy');
      check(strategy==='NATIVE_DEMAND_ONLY',p.name+' '+mode+' unexpected sprite strategy');
      const t=await title.evaluate(c=>({pixels:c.toDataURL(),presented:Number(c.__tsftWorkerMetrics?.().rasterPaints||0),dropped:Number(c.dataset.frameDropped||0),fallbacks:Number(c.dataset.frameFallbacks||0),maxAge:Number(c.dataset.frameMaxAge||0),desktopCompositor:Boolean(c.__tsftWorkerMetrics?.().desktopCompositor)}));
      if(t.desktopCompositor)t.pixels=(await page.locator('.tau-desktop-ink').screenshot()).toString('base64');
      const delivered=t.presented-titleBefore.presented,seconds=sample.elapsed/1000;
      const floorFps=sample.frames.length/seconds;
      check(t.pixels!==titleBefore.pixels,p.name+' '+mode+' title stopped moving');
      check(delivered/seconds>=Math.min(25,floorFps*.75),p.name+' '+mode+' insufficient actual title frame delivery');
      check(t.fallbacks===titleBefore.fallbacks&&t.maxAge<=100,p.name+' '+mode+' frame lane fallback or late presentation');
      check(t.desktopCompositor===(p.name==='desktop'),p.name+' '+mode+' desktop/mobile compositor isolation violated');
      if(t.desktopCompositor){const glyphs=await page.locator('.tau-desktop-ink-glyph').count();check(glyphs>10,p.name+' '+mode+' missing desktop compositor glyphs');}
      status.titleDelivery={delivered,dropped:t.dropped-titleBefore.dropped,maxAge:t.maxAge,fallbacks:t.fallbacks-titleBefore.fallbacks,seconds,architecture:t.desktopCompositor?'DESKTOP_DOM_COMPOSITOR':'PUBLISHED_MOBILE_CANVAS'};
      console.log('TSFT_ROOM_I_DELIVERY '+JSON.stringify({profile:p.name,trial,mode,...status.titleDelivery}));
     }
    }
    rows.push({profile:p.name,trial,version,mode,room,fps:sample.frames.length/(sample.elapsed/1000),p95:quantile(sample.frames,.95),missed:sample.frames.filter(t=>t>25).length/sample.frames.length,cpu:1000*(after.TaskDuration-before.TaskDuration)/(sample.elapsed/1000),frameIntervalsMs:sample.frames,status});
   }
   check(!errors.length,p.name+' '+version+' page errors '+errors.join(';'));
  }catch(e){failures.push(p.name+' '+version+' '+String(e));}finally{await ctx.close();}
 }
}
}finally{await browser.close();server.close();}
const summaries=[];
for(const profile of ['desktop','mobile'])for(const [mode,room] of [['RAVE',1],['VELLUM',1],...Array.from({length:6},(_,i)=>['RAVE',i+2])]){
 const summarize=version=>{
  const r=rows.filter(x=>x.profile===profile&&x.version===version&&x.mode===mode&&x.room===room);
  if(r.length!==4){failures.push(profile+' '+version+' '+mode+' room '+room+' missing trials');return null;}
  return Object.fromEntries(['fps','p95','missed','cpu'].map(k=>[k,r.reduce((s,x)=>s+x[k],0)/r.length]));
 };
 const b=summarize('base'),c=summarize('candidate'),h=room===1?summarize('historical'):null;
 if(!b||!c||(room===1&&!h))continue;
 const label=profile+' '+mode+' room '+room;
 summaries.push({profile,mode,room,base:b,candidate:c,historical:h});
 check(c.fps>=b.fps*.92,label+' FPS regression');
 check(c.p95<=b.p95*1.12+3,label+' p95 regression');
 check(c.cpu<=b.cpu*1.15+20,label+' CPU regression');
 if(room===1){
  // Report mathematical reachability at nominal 60 Hz without changing the gate.
  gateFeasibility.push({label,nominalRefreshHz:60,requiredFps:b.fps*1.10,requiredMissed:b.missed-.05,saturationBranchEligible:b.fps>=57,nominallyReachable:b.fps*1.10<=60||b.missed>=.05||b.fps>=57});
  // Mandatory restoration of the actual user surface, never substituted by III.
  if(profile==='desktop')check(c.fps>=b.fps*1.10||c.missed<=b.missed-.05||(b.fps>=57&&c.fps>=57&&c.missed<=.02),label+' no meaningful Room I restitution');
  check(c.fps>=h.fps*.95&&c.p95<=h.p95*1.12+3,label+' historical motion reference not recovered');
 }
}
await mkdir('artifacts/tsft-mobile',{recursive:true});
await writeFile('artifacts/tsft-mobile/room-i-restitution.json',JSON.stringify({method:'four fixed 6s paired trials; RAVE and VELLUM; historical is a diagnostic comparator not proven physical baseline',rows,summaries,gateFeasibility,failures},null,2));
console.log(JSON.stringify({summaries,gateFeasibility,failures},null,2));assert.equal(failures.length,0,failures.join('\n'));
