import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
const route='app/wild-field/the-same-floor-twice/index.html';
const files={base:await readFile('.tsft-render-production/'+route),candidate:await readFile(route)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(files[req.url.startsWith('/base')?'base':'candidate']);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const dir='artifacts/tsft-mobile/critical-path-profile';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[];
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.ceil(a.length*p)-1)]??null;
function aggregate(profile){
 const nodes=new Map(profile.nodes.map(n=>[n.id,n])),parents=new Map();
 for(const n of profile.nodes)for(const c of n.children||[])parents.set(c,n.id);
 const self=new Map(),inclusive=new Map(),drawCallers=new Map();
 const name=n=>n.callFrame.functionName+' @ '+n.callFrame.lineNumber+':'+n.callFrame.columnNumber;
 const add=(m,k,us)=>m.set(k,(m.get(k)||0)+us);
 for(let i=0;i<profile.samples.length;i++){
  let id=profile.samples[i],us=profile.timeDeltas[i]||0;
  const n=nodes.get(id);if(!n)continue;add(self,name(n),us);if(n.callFrame.functionName==='drawImage'){let p=parents.get(id);const stack=[];while(p!==undefined&&stack.length<5){const f=nodes.get(p);if(!f)break;stack.push(name(f));p=parents.get(p);}add(drawCallers,stack.join(' ← '),us);}
  const seen=new Set();while(id!==undefined){const x=nodes.get(id);if(!x)break;const k=name(x);if(!seen.has(k)){add(inclusive,k,us);seen.add(k);}id=parents.get(id);}
 }
 const top=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([name,us])=>({name,ms:Math.round(us/1000)}));
 return {samples:profile.samples.length,self:top(self),inclusive:top(inclusive),drawCallers:top(drawCallers)};
}
try{
 for(const trial of [0,1])for(const version of trial?['candidate','base']:['base','candidate']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
   const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});
   const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
   for(const room of trial?[3,1]:[1,3]){
    await page.locator('.nav-dot').nth(room-1).click();await page.waitForTimeout(1000);
    const before=await metrics();await cdp.send('Profiler.start');
    const sample=await page.evaluate(async()=>{
     const frames=[],longFrames=[];let last=null,observer;
     if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
      observer=new PerformanceObserver(list=>{for(const e of list.getEntries())longFrames.push({duration:e.duration,blockingDuration:e.blockingDuration,renderStart:e.renderStart-e.startTime,styleAndLayoutStart:e.styleAndLayoutStart-e.startTime,scripts:e.scripts.map(s=>({name:s.sourceFunctionName,position:s.sourceCharPosition,duration:s.duration,forcedStyleAndLayoutDuration:s.forcedStyleAndLayoutDuration}))});});observer.observe({type:'long-animation-frame'});
     }
     const start=performance.now();await new Promise(resolve=>{function tick(t){if(last!==null)frames.push(t-last);last=t;if(t-start>=5000){resolve();return;}requestAnimationFrame(tick);}requestAnimationFrame(tick);});
     observer?.disconnect();return {frames,longFrames,elapsed:performance.now()-start,policy:document.querySelector('.tau-title-raster')?.dataset.spritePolicy||null,canvases:[...document.querySelectorAll('canvas')].map(c=>({className:c.className,width:c.width,height:c.height,visible:c.getBoundingClientRect().width>0&&c.getBoundingClientRect().height>0}))};
    });
    const {profile}=await cdp.send('Profiler.stop');const after=await metrics();
    assert.ok(profile.samples?.length>0&&sample.frames.length>10);
    const timings=Object.fromEntries(['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','LayoutCount','RecalcStyleCount'].map(k=>[k,(after[k]??0)-(before[k]??0)]));
    const row={trial,version,room,sha256:sha(files[version]),fps:sample.frames.length/(sample.elapsed/1000),p95:q(sample.frames,.95),p99:q(sample.frames,.99),timings,policy:sample.policy,canvases:sample.canvases,longFrames:sample.longFrames.length,profile:aggregate(profile)};
    rows.push(row);await writeFile(dir+'/'+trial+'-'+version+'-room-'+room+'.json',JSON.stringify({row,sample,profile}));
    console.log('TSFT_PROFILE '+JSON.stringify({...row,profile:{samples:row.profile.samples,self:row.profile.self.slice(0,10),inclusive:row.profile.inclusive.slice(0,10),drawCallers:row.profile.drawCallers}}));
   }
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
}finally{await browser.close();server.close();}
assert.equal(rows.length,8);
await writeFile(dir+'/summary.json',JSON.stringify({schema:'td613.tsft.mobile-critical-path-profile/v1',head:process.env.GITHUB_SHA,run:process.env.GITHUB_RUN_ID,method:'two order-reversed 5s mobile CPU sampling windows per room and version; profiling overhead prevents admission use; renderer main thread only, not physical GPU',rows},null,2));
