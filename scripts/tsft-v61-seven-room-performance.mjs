import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
const path='app/wild-field/the-same-floor-twice/index.html';
const files={baseline:await readFile('.tsft-perf-baseline/'+path),production:await readFile('.tsft-render-production/'+path),candidate:await readFile(path)};
const server=createServer((req,res)=>{
  if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(files[req.url.startsWith('/baseline')?'baseline':req.url.startsWith('/production')?'production':'candidate']);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,channel:'chrome'});
const rows=[],failures=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const metrics=async cdp=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
const q=(values,p)=>{const a=[...values].sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.ceil(a.length*p)-1)]??null;};
try{
 for(const [profile,width,height] of [['desktop',1440,900],['mobile',390,844]]){
  for(const [trial,order] of [[1,['baseline','production','candidate']],[2,['candidate','production','baseline']]]){
   for(const version of order){
    const ctx=await browser.newContext({viewport:{width,height},isMobile:profile==='mobile',hasTouch:profile==='mobile',deviceScaleFactor:1,reducedMotion:'no-preference'});
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    const cdp=await ctx.newCDPSession(page);
    try{
     await cdp.send('Performance.enable');
     await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);
     await page.evaluate(()=>document.fonts.ready);
     for(const [room,index] of ['I','II','III','IV','V','VI','VII'].map((r,i)=>[r,i])){
      await page.locator('.nav-dot').nth(index).click();
      if(room==='I')await page.evaluate(()=>{const {controller,tauGate}=window.__THE_SAME_FLOOR_TWICE__;controller.moveSigma(tauGate.sigmaFromActual(.42,.25),{tag:'PERF_WITNESS'});});
      await page.waitForTimeout(750);
      const rasterBefore=await page.evaluate(()=>document.querySelector('.tau-title-raster')?.toDataURL()??null);
      const before=await metrics(cdp);
      const sample=await page.evaluate(async()=>{
       const title=document.querySelector('.brand-title'),shell=title.closest('.exhibition-shell');
       const glyphs=[...title.querySelectorAll('.tau-glyph')];
       const frames=[],longtasks=[];
       let weightChanges=0,trackingChanges=0,transformChanges=0,prev=null,last=null;
       let observer;
       if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
        observer=new PerformanceObserver(list=>{for(const e of list.getEntries())longtasks.push(e.duration);});
        observer.observe({type:'longtask',buffered:false});
       }
       const start=performance.now();
       await new Promise(resolve=>{
        function tick(now){
         if(last!==null)frames.push(now-last);
         last=now;
         const next={weight:glyphs.map(g=>g.style.fontVariationSettings).join('|'),tracking:title.querySelector('.tau-title-run')?.style.getPropertyValue('--tau-tracking')||title.style.getPropertyValue('--tau-tracking')||shell.style.getPropertyValue('--tau-tracking'),transform:glyphs.map(g=>g.style.transform).join('|')};
         if(prev){weightChanges+=Number(next.weight!==prev.weight);trackingChanges+=Number(next.tracking!==prev.tracking);transformChanges+=Number(next.transform!==prev.transform);}
         prev=next;
         if(now-start>=2200){resolve();return;}requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
       });
       observer?.disconnect();
       return {frames,longtasks,elapsed:performance.now()-start,weightChanges,trackingChanges,transformChanges};
      });
      const after=await metrics(cdp);
      const rasterAfter=await page.evaluate(()=>document.querySelector('.tau-title-raster')?.toDataURL()??null);
      const seconds=sample.elapsed/1000;
      const rate=(key)=>((after[key]??0)-(before[key]??0))/seconds;
      const row={profile,trial,version,room,frames:sample.frames.length,medianFrameMs:q(sample.frames,.5),p95FrameMs:q(sample.frames,.95),maxFrameMs:q(sample.frames,1),longTasks:sample.longtasks.length,layoutCountPerSecond:rate('LayoutCount'),layoutMsPerSecond:rate('LayoutDuration')*1000,styleMsPerSecond:rate('RecalcStyleDuration')*1000,taskMsPerSecond:rate('TaskDuration')*1000,weightChanges:sample.weightChanges,trackingChanges:sample.trackingChanges,transformChanges:sample.transformChanges,rasterChanged:rasterBefore!==rasterAfter};
      rows.push(row);
      check(sample.frames.length>=5,profile+' '+version+' '+room+' too few frames for comparison');
      if(version==='candidate'){
       check(rasterBefore!==null&&rasterAfter!==null&&rasterBefore!==rasterAfter,profile+' '+room+' approved raster motion lost');
       check(sample.transformChanges>0,profile+' '+room+' native scar motion became static');
      }
     }
     check(errors.length===0,profile+' '+version+' page errors '+errors.join(';'));
    }catch(e){failures.push(profile+' '+version+' '+String(e));}
    finally{await ctx.close();}
   }
  }
 }
}finally{await browser.close();server.close();}
const comparisons=[];
for(const profile of ['desktop','mobile'])for(const room of ['I','II','III','IV','V','VI','VII']){
 const a=rows.filter(r=>r.profile===profile&&r.room===room&&r.version==='baseline'),b=rows.filter(r=>r.profile===profile&&r.room===room&&r.version==='candidate'),p=rows.filter(r=>r.profile===profile&&r.room===room&&r.version==='production');
 if(a.length!==2||b.length!==2||p.length!==2){failures.push(profile+' '+room+' incomplete pairs');continue;}
 const mean=(rs,key)=>rs.reduce((s,r)=>s+r[key],0)/rs.length;
 const baseline=Object.fromEntries(['p95FrameMs','layoutCountPerSecond','layoutMsPerSecond','styleMsPerSecond','taskMsPerSecond'].map(k=>[k,mean(a,k)]));
 const candidate=Object.fromEntries(Object.keys(baseline).map(k=>[k,mean(b,k)]));
 const production=Object.fromEntries(Object.keys(baseline).map(k=>[k,mean(p,k)]));
 // Headless software rendering is noisy. Gate material comparative regression,
 // not a universal FPS claim; physical hardware acceptance remains separate.
 check(candidate.p95FrameMs<=baseline.p95FrameMs*1.30+8,profile+' '+room+' material p95 frame regression');
 check(candidate.layoutMsPerSecond<=baseline.layoutMsPerSecond*1.30+5,profile+' '+room+' material layout-time regression');
 check(candidate.taskMsPerSecond<=baseline.taskMsPerSecond*1.25+35,profile+' '+room+' material task-time regression');
 check(candidate.p95FrameMs<=production.p95FrameMs*1.15+4,profile+' '+room+' regressed versus current production frame pacing');
 check(candidate.taskMsPerSecond<=production.taskMsPerSecond*1.12+15,profile+' '+room+' regressed versus current production task workload');
 comparisons.push({profile,room,baseline,production,candidate});
}
for(const profile of ['desktop','mobile']){
 const rows=comparisons.filter(x=>x.profile===profile);
 const sum=(v,k)=>rows.reduce((s,r)=>s+r[v][k],0);
 check(sum('candidate','taskMsPerSecond')<sum('production','taskMsPerSecond'),profile+' no aggregate main-thread workload improvement');
}
await mkdir('artifacts/tsft-mobile',{recursive:true});
await writeFile('artifacts/tsft-mobile/seven-room-performance.json',JSON.stringify({baseline_commit:'91d9ceccf54a4caae76646b5f7d2094a3d7a3b08',method:'paired headless Chrome, 2 alternating trials, all seven rooms; exact current production and pre-regression comparison, no physical device',rows,comparisons,failures},null,2));
console.log(JSON.stringify({comparisons,failures},null,2));
assert.equal(failures.length,0,failures.join('\n'));
