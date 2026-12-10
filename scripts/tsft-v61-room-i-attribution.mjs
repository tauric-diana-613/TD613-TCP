import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
const current=await readFile('.tsft-room-i-base/index.html','utf8');
const historical=await readFile('.tsft-perf-baseline/app/wild-field/the-same-floor-twice/index.html','utf8');
const candidate=await readFile('app/wild-field/the-same-floor-twice/index.html','utf8');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'Expected one diagnostic anchor: '+a);return s.replace(a,b);};
// Diagnostic removals are served only on localhost, never written into the publication.
// Keep title state/equations live in raster-off, remove all title sync only in title-off.
const rasterOff=replace(current,'function draw(now){if(!values||!dims','function draw(now){return; if(!values||!dims');
const titleOff=replace(current,'typoEngine.sync(state, snap, { stateChanged });','/* DIAGNOSTIC ONLY: title synchronization removed */');
const files={current,historical,candidate,rasterOff,titleOff};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}res.setHeader('Content-Type','text/html; charset=utf-8');const key=req.url.split('/')[1];res.end(files[key]||current);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const dir='artifacts/tsft-mobile/room-i-attribution';await mkdir(dir,{recursive:true});
const rows=[],errors=[];
const orders=[['historical','current','rasterOff','titleOff','candidate'],['candidate','titleOff','rasterOff','current','historical']];
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]??Infinity;
function profileStacks(profile){
 const nodes=new Map(profile.nodes.map(n=>[n.id,n])),parents=new Map(),stacks={};
 for(const n of profile.nodes)for(const ch of n.children||[])parents.set(ch,n.id);
 for(let i=0;i<(profile.samples||[]).length;i++){
  let id=profile.samples[i],chain=[],seen=new Set();
  while(id!==undefined&&!seen.has(id)){seen.add(id);const n=nodes.get(id);if(!n)break;
   chain.push((n.callFrame.functionName||'(anonymous)')+'@'+(n.callFrame.lineNumber+1));id=parents.get(id);}
  const key=chain.slice(0,10).join(' <- ');stacks[key]=(stacks[key]||0)+(profile.timeDeltas[i]||1000)/1000;
 }
 return Object.entries(stacks).sort((a,b)=>b[1]-a[1]).slice(0,35);
}
try{
 for(const p of [{name:'desktop',width:1440,height:900,dpr:2},{name:'mobile',width:390,height:844,dpr:3}]){
  for(let trial=0;trial<orders.length;trial++)for(const version of orders[trial]){
   const ctx=await browser.newContext({viewport:{width:p.width,height:p.height},deviceScaleFactor:p.dpr,isMobile:p.name==='mobile',hasTouch:p.name==='mobile',reducedMotion:'no-preference',bypassCSP:true});
   try{
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(p.name+' '+version+' '+String(e)));
    await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
    const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});
    const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
    for(const mode of trial?['VELLUM','RAVE']:['RAVE','VELLUM']){
     await page.evaluate(mode=>{const a=window.__THE_SAME_FLOOR_TWICE__,want=mode==='RAVE'?'WILD_RAVE':'VELLUM_FOLIO';for(let i=0;i<3&&a.controller.state.register!==want;i++)a.controller.cycleRegister();if(a.controller.state.register!==want)throw Error('register selection failed');},mode);
     await page.waitForTimeout(900);
     const canvas=page.locator('[data-el="floorCanvas"]');
     const image=await canvas.evaluate(c=>c.toDataURL());
     const getBreath=()=>page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getFloorView().getBreathingTelemetry());
     const breath=await getBreath();
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     const before=await metrics();
     const sample=await page.evaluate(async()=>{const frames=[];let prev=null;const start=performance.now();await new Promise(r=>{function tick(t){if(prev!==null)frames.push(t-prev);prev=t;if(t-start>=4000)r();else requestAnimationFrame(tick);}requestAnimationFrame(tick);});return {frames,elapsed:performance.now()-start};});
     const after=await metrics(),end=await getBreath();
     assert.ok(image!==await canvas.evaluate(c=>c.toDataURL()),'Floor stopped moving');
     assert.ok(end.breathTime>breath.breathTime&&end.cupolaDigest===breath.cupolaDigest,'Cupola motion/geometry changed');
     // Profile separately; the uninstrumented frame interval sample above is not contaminated by profiling.
     await cdp.send('Profiler.start');await page.waitForTimeout(1800);const {profile}=await cdp.send('Profiler.stop');
     const key=p.name+'-'+trial+'-'+version+'-'+mode;
     await writeFile(dir+'/'+key+'.cpuprofile',JSON.stringify(profile));
     const row={profile:p.name,trial,version,mode,fps:sample.frames.length/(sample.elapsed/1000),p95:q(sample.frames,.95),missed:sample.frames.filter(t=>t>25).length/sample.frames.length,cpu:1000*(after.TaskDuration-before.TaskDuration)/(sample.elapsed/1000),frameIntervalsMs:sample.frames,stacks:profileStacks(profile)};
     rows.push(row);console.log(JSON.stringify({...row,frameIntervalsMs:undefined,stacks:row.stacks.slice(0,10)}));
    }
   }finally{await ctx.close();}
  }
 }
}finally{await browser.close();server.close();await writeFile(dir+'/summary.json',JSON.stringify({classification:'DIAGNOSTIC_ONLY_NOT_RELEASE_AUTHORITY',rows,errors},null,2));}
assert.equal(errors.length,0,errors.join(';'));assert.equal(rows.length,40);
