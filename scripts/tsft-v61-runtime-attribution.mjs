import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const route='app/wild-field/the-same-floor-twice/index.html';
const files={historical:await readFile('.tsft-perf-baseline/'+route),base:await readFile('.tsft-render-production/'+route),candidate:await readFile(route)};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}const key=req.url.split('/')[1];res.setHeader('Content-Type','text/html; charset=utf-8');res.end(files[key]||files.candidate);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const dir='artifacts/tsft-mobile/runtime-attribution';await mkdir(dir,{recursive:true});
const rows=[];
const top=(map,n=20)=>Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,n);
const add=(m,k,v)=>m[k]=(m[k]||0)+v;
try{
 for(const p of [{name:'desktop',width:1440,height:900,dpr:2},{name:'mobile',width:390,height:844,dpr:3}]){
  for(const version of ['historical','base','candidate']){
   const ctx=await browser.newContext({viewport:{width:p.width,height:p.height},deviceScaleFactor:p.dpr,isMobile:p.name==='mobile',hasTouch:p.name==='mobile',reducedMotion:'no-preference'});
   try{
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});
    for(const room of [1,3,4]){
     await page.locator('.nav-dot').nth(room-1).click();await page.waitForTimeout(700);
     const layout=await page.evaluate(()=>Array.from(document.querySelectorAll('canvas')).filter(c=>c.getClientRects().length&&getComputedStyle(c).visibility!=='hidden').map(c=>({id:c.id,cls:c.className,w:c.width,h:c.height,cssW:c.clientWidth,cssH:c.clientHeight})));
     await cdp.send('Profiler.start');
     const frame=await page.evaluate(async()=>{const f=[],long=[];let prev=null;const start=performance.now();let o;if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){o=new PerformanceObserver(l=>{for(const e of l.getEntries())long.push({duration:e.duration,blocking:e.blockingDuration,styleStart:e.styleAndLayoutStart,renderStart:e.renderStart,scripts:e.scripts.map(x=>({function:x.sourceFunctionName,duration:x.duration,forcedStyle:x.forcedStyleAndLayoutDuration}))});});o.observe({type:'long-animation-frame'});}await new Promise(resolve=>{function tick(t){if(prev!==null)f.push(t-prev);prev=t;if(t-start>=1800)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);});o?.disconnect();return {f,long,elapsed:performance.now()-start};});
     const {profile}=await cdp.send('Profiler.stop');
     const key=p.name+'-'+version+'-room'+room;
     await writeFile(dir+'/'+key+'.cpuprofile',JSON.stringify(profile));
     const nodes=new Map(profile.nodes.map(n=>[n.id,n])),self={},inclusive={},parents=new Map();for(const n of profile.nodes)for(const child of n.children||[])parents.set(child,n.id);
     for(let i=0;i<(profile.samples||[]).length;i++){let id=profile.samples[i];const dt=(profile.timeDeltas[i]||1000)/1000;const label=n=>n.callFrame.functionName+'@'+(n.callFrame.lineNumber+1);const n=nodes.get(id);if(!n)continue;add(self,label(n),dt);const seen=new Set();while(id!==undefined){const x=nodes.get(id);if(!x)break;const k=label(x);if(!seen.has(k)){add(inclusive,k,dt);seen.add(k);}id=parents.get(id);}}
     // Collect timeline separately: CPU instrumentation is not used for admission.
     const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
     await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,blink,cc,gpu',transferMode:'ReturnAsStream'});
     await page.waitForTimeout(1000);await cdp.send('Tracing.end');const {stream}=await complete;let raw='';while(true){const part=await cdp.send('IO.read',{handle:stream});raw+=part.base64Encoded?Buffer.from(part.data,'base64').toString():part.data;if(part.eof)break;}await cdp.send('IO.close',{handle:stream});
     const trace=JSON.parse(raw),dur={};for(const e of trace.traceEvents||[])if(e.ph==='X'&&e.dur>0)add(dur,e.name+' [thread '+e.tid+']',e.dur/1000);
     await writeFile(dir+'/'+key+'.trace.json',raw);
     const row={profile:p.name,version,room,fps:frame.f.length/(frame.elapsed/1000),layout,selfMs:top(self),inclusiveMs:top(inclusive),traceEventMs:top(dur),longFrames:frame.long};rows.push(row);
     console.log(JSON.stringify({...row,longFrames:row.longFrames.length,selfMs:row.selfMs.slice(0,8),inclusiveMs:row.inclusiveMs.slice(0,8),traceEventMs:row.traceEventMs.slice(0,8)}));
    }
    assert.equal(errors.length,0,errors.join(';'));
   }finally{await ctx.close();}
  }
 }
}finally{await browser.close();server.close();await writeFile(dir+'/summary.json',JSON.stringify({historical:'91d9ceccf54a4caae76646b5f7d2094a3d7a3b08',base:'8bb9d5640d580031392256961a4265a9b03c7bbb',candidate:'exact CI checkout',note:'CPU sampling and timeline durations are diagnostic; nested trace durations overlap. Headless runner does not establish physical display performance.',rows},null,2));}
assert.equal(rows.length,18);
