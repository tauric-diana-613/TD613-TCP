import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const route='app/wild-field/the-same-floor-twice/index.html',dir='artifacts/tsft-title-ablation';
await mkdir(dir,{recursive:true});
const current=await readFile(route,'utf8'),base=await readFile('.tsft-render-production/'+route,'utf8'),historical=await readFile('.tsft-perf-baseline/'+route,'utf8');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b);};
function retainedCanvas(s,offscreen){
 s=once(s,'const c=scratch||document.createElement(\'canvas\');',offscreen?'const c=bitmapCapable?new OffscreenCanvas(1,1):document.createElement(\'canvas\');':'const c=document.createElement(\'canvas\');');
 return once(s,'canvas:bitmapCapable?c.transferToImageBitmap():c,','canvas:c,');
}
const variants={
 current,base,historical,
 retained_dom:retainedCanvas(current,false),
 retained_offscreen:retainedCanvas(current,true),
 cache_64m:once(current,'MAX_SPRITE_BYTES=24*1024*1024','MAX_SPRITE_BYTES=64*1024*1024'),
 title_no_draw:once(current,'function draw(now){if(!values||!dims||','function draw(now){if(window.__TSFT_DIAGNOSTIC_NO_TITLE_DRAW__&&lastRasterSignature!==null)return;if(!values||!dims||')
};
const eligible=['retained_dom','retained_offscreen','cache_64m'],equivalence={};
for(const id of eligible){
 const path=dir+'/'+id+'.html',receipt=dir+'/'+id+'-optical.json';await writeFile(path,variants[id]);
 const p=spawnSync(process.execPath,['scripts/tsft-v61-render-worker-equivalence.mjs'],{encoding:'utf8',timeout:90000,env:{...process.env,TSFT_CERTIFIED_MEMBERSHIP:'1',TSFT_DIAGNOSTIC_VARIANT:path,TSFT_DIAGNOSTIC_RECEIPT:receipt,TSFT_WITNESS_BASELINE:'8bb9d5640d580031392256961a4265a9b03c7bbb'}});
 equivalence[id]={passed:p.status===0,exit:p.status,stderr:p.stderr?.slice(-2500)};
 console.log('EXACT OPTICS '+id+' '+JSON.stringify(equivalence[id]));
}
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}const id=req.url.split('/')[1];res.setHeader('Content-Type','text/html; charset=utf-8');res.end(variants[id]||current);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({channel:'chrome',headless:true}),rows=[];
const q=(a,p)=>[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.ceil(a.length*p)-1)];
const ids=['base','current',...eligible.filter(x=>equivalence[x].passed),'historical','title_no_draw'];
try{
 for(const p of [{name:'desktop',width:1440,height:900,dpr:2},{name:'mobile',width:390,height:844,dpr:3}]){
  for(const trial of [0,1]){
   for(const id of trial?[...ids].reverse():ids){
    const ctx=await browser.newContext({viewport:{width:p.width,height:p.height},deviceScaleFactor:p.dpr,isMobile:p.name==='mobile',hasTouch:p.name==='mobile',reducedMotion:'no-preference'});
    try{
     const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
     if(id==='title_no_draw')await page.addInitScript(()=>{window.__TSFT_DIAGNOSTIC_NO_TITLE_DRAW__=true;});
     await page.goto(origin+'/'+id,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
     const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');
     const metric=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
     for(const room of trial?[4,3,1]:[1,3,4]){
      await page.locator('.nav-dot').nth(room-1).click();await page.waitForTimeout(500);
      const before=await metric();
      const x=await page.evaluate(async()=>{let prev=null;const f=[],start=performance.now(),title=document.querySelector('.tau-title-raster'),first=title?.toDataURL();await new Promise(resolve=>{function tick(t){if(prev!==null)f.push(t-prev);prev=t;if(t-start>=1800)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);});return {f,elapsed:performance.now()-start,moving:first!==title?.toDataURL()};});
      const after=await metric(),seconds=x.elapsed/1000;
      const row={id,profile:p.name,trial,room,fps:x.f.length/seconds,p95:q(x.f,.95),missed:x.f.filter(t=>t>25).length/x.f.length,taskMsPerSec:1000*(after.TaskDuration-before.TaskDuration)/seconds,moving:x.moving};rows.push(row);console.log('ABLATION '+JSON.stringify(row));
      if(id!=='historical'&&id!=='title_no_draw')assert.ok(x.moving,id+' title stopped');
     }
     assert.equal(errors.length,0,errors.join(';'));
    }finally{await ctx.close();}
   }
  }
 }
}finally{await browser.close();server.close();await writeFile(dir+'/receipt.json',JSON.stringify({equivalence,rows,scope:'diagnostic only; title_no_draw and historical categorically ineligible for release; no hosted or companion artifact modified'},null,2));}
const avg=(rs,k)=>rs.reduce((s,r)=>s+r[k],0)/rs.length;
const aggregate=(id,profile,room)=>{const rs=rows.filter(x=>x.id===id&&x.profile===profile&&x.room===room);assert.equal(rs.length,2);return Object.fromEntries(['fps','p95','missed','taskMsPerSec'].map(k=>[k,avg(rs,k)]));};
const summary=[];
for(const profile of ['desktop','mobile'])for(const room of [1,3,4])for(const id of ids)summary.push({profile,room,id,...aggregate(id,profile,room)});
const candidates=eligible.filter(id=>equivalence[id].passed&&['desktop','mobile'].every(profile=>[1,3].some(room=>{const a=aggregate('base',profile,room),b=aggregate(id,profile,room);return b.fps>=a.fps*1.06||b.missed<=a.missed-.05;})&&[1,3,4].every(room=>{const a=aggregate('base',profile,room),b=aggregate(id,profile,room);return b.fps>=a.fps*.92&&b.p95<=a.p95*1.12+3&&b.taskMsPerSec<=a.taskMsPerSec*1.15+20;})));
await writeFile(dir+'/summary.json',JSON.stringify({summary,candidates,equivalence,qualification:'preliminary heavy-room screening only, not release authority'},null,2));
console.log('ABLATION SUMMARY '+JSON.stringify({summary,candidates,equivalence}));
