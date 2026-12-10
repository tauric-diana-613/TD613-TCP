import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
const route='app/wild-field/the-same-floor-twice/index.html';
const files={base:await readFile('.tsft-render-production/'+route),candidate:await readFile(route)};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(files[req.url.startsWith('/base')?'base':'candidate']);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[],failures=[];
// Fixed acquisition schedule, set before observing successor results.
const SAMPLE_MS=6000;
const ROOM_ORDERS=[[1,2,3,4,5,6,7],[3,1,4,5,7,2,6],[7,6,5,4,3,2,1],[6,2,7,5,4,1,3]];
const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.ceil(b.length*p)-1)]??Infinity;};
const check=(x,msg)=>{if(!x)failures.push(msg);};
try {
 for(const profile of [{name:'desktop',width:1440,height:900,dpr:2},{name:'mobile',width:390,height:844,dpr:3}]){
  for(const trial of ROOM_ORDERS.keys()){
   for(const version of trial%2?['candidate','base']:['base','candidate']){
    const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.name==='mobile',hasTouch:profile.name==='mobile',reducedMotion:'no-preference'});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
    try{
     await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
     const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');
     const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
     for(const room of ROOM_ORDERS[trial]){
      await page.locator('.nav-dot').nth(room-1).click();await page.waitForTimeout(650);
      if(process.env.TSFT_ROOM_STRATEGY==='1'&&version==='candidate'){
       const actual=await page.locator('.tau-title-raster').getAttribute('data-sprite-policy');
       const expected=[2,6].includes(room)?'RELEASED_WORKER_ASSISTED':'NATIVE_DEMAND_ONLY';
       check(actual===expected,profile+' room '+room+' live route strategy '+actual+' != '+expected);
      }
      // Pixel readback synchronizes and encodes the canvas. Keep that observer
      // work outside BOTH the CDP workload bracket and the frame sample.
      const rasterBefore=await page.locator('.tau-title-raster').evaluate(c=>c.toDataURL());
      // Allow the forced raster readback to drain before measuring live playback.
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const before=await metrics();
      const sample=await page.evaluate(async(sampleMs)=>{
       const frames=[],longFrames=[];
       let last=null,obs;const start=performance.now();
       if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){obs=new PerformanceObserver(list=>{for(const e of list.getEntries())longFrames.push(e.duration);});obs.observe({type:'long-animation-frame'});}
       await new Promise(resolve=>{function tick(t){if(last!==null)frames.push(t-last);last=t;if(t-start>=sampleMs){resolve();return;}requestAnimationFrame(tick);}requestAnimationFrame(tick);});
       obs?.disconnect();return {frames,longFrames,elapsed:performance.now()-start};
      },SAMPLE_MS);
      const after=await metrics(),secs=sample.elapsed/1000;
      const rasterAfter=await page.locator('.tau-title-raster').evaluate(c=>c.toDataURL());
      sample.moving=rasterBefore!==rasterAfter;
      if(process.env.TSFT_PHYSICS_LANE==='1'&&version==='candidate'&&room===3){
       const lane=await page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getRoomStatus().performance);
       check(lane.physicsLaneAdmitted>0,profile.name+' Room III never admitted an exact worker prefix');
       check(lane.physicsLaneAdmitted+lane.physicsLaneSync===lane.physicsSteps,profile.name+' Room III step accounting mismatch');
       console.log('TSFT_PHYSICS_LANE '+JSON.stringify({profile:profile.name,trial,...lane}));
      }
      rows.push({profile:profile.name,trial,version,room,fps:sample.frames.length/secs,p95:q(sample.frames,.95),p99:q(sample.frames,.99),missed:sample.frames.filter(t=>t>25).length/sample.frames.length,taskMsPerSec:1000*(after.TaskDuration-before.TaskDuration)/secs,moving:sample.moving,elapsedMs:sample.elapsed,frameIntervalsMs:sample.frames,longAnimationFramesMs:sample.longFrames});
      check(sample.frames.length>=10&&sample.moving,profile.name+' '+version+' room '+room+' lost active rendering');
     }
     check(errors.length===0,profile.name+' '+version+' browser errors: '+errors.join(';'));
    }catch(e){failures.push(profile.name+' '+version+' '+String(e));}finally{await ctx.close();}
   }
  }
 }
}finally{await browser.close();server.close();}
const pairs=[];
for(const profile of ['desktop','mobile'])for(let room=1;room<=7;room++){
 const base=rows.filter(r=>r.profile===profile&&r.room===room&&r.version==='base'),candidate=rows.filter(r=>r.profile===profile&&r.room===room&&r.version==='candidate');
 if(base.length!==ROOM_ORDERS.length||candidate.length!==ROOM_ORDERS.length){failures.push(profile+' room '+room+' missing trials');continue;}
 const avg=(rs,k)=>rs.reduce((s,r)=>s+r[k],0)/rs.length;
 const summarize=rs=>Object.fromEntries(['fps','p95','p99','missed','taskMsPerSec'].map(k=>[k,avg(rs,k)]));
 const a=summarize(base),b=summarize(candidate);pairs.push({profile,room,base:a,candidate:b});
 check(b.fps>=a.fps*.92,profile+' room '+room+' delivered frame-rate regression');
 check(b.p95<=a.p95*1.12+3,profile+' room '+room+' p95 frame-gap regression');
 check(b.taskMsPerSec<=a.taskMsPerSec*1.15+20,profile+' room '+room+' CPU workload regression');
}
// A non-regression-only result cannot qualify a performance repair. Require
// an improvement of active Room I or III frame delivery on each profile, and
// report the absolute ceiling rather than claiming physical 60 Hz.
for(const profile of ['desktop','mobile']){
 const heavy=pairs.filter(x=>x.profile===profile&&[1,3].includes(x.room));
 check(heavy.length===2&&heavy.some(x=>x.candidate.fps>=x.base.fps*1.06||x.candidate.missed<=x.base.missed-.05),profile+' no demonstrated active Room I/III frame-delivery gain');
}
await mkdir('artifacts/tsft-mobile',{recursive:true});
await writeFile('artifacts/tsft-mobile/critical-path-pacing.json',JSON.stringify({baseline:'8bb9d5640d580031392256961a4265a9b03c7bbb',method:'four fixed counterbalanced 6 s high-DPR trials, every room, unchanged mean-of-trial metric aggregation and thresholds; all raw callback intervals retained; canvas readback outside workload and pacing samples; physical compositor not witnessed',sampleMs:SAMPLE_MS,roomOrders:ROOM_ORDERS,rows,pairs,failures},null,2));
console.log(JSON.stringify({pairs,failures},null,2));assert.equal(failures.length,0,failures.join('\n'));
