import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
const path='app/wild-field/the-same-floor-twice/index.html';
const current=await readFile(path,'utf8'),historical=await readFile('.tsft-desktop-history/'+path,'utf8');
const anchor='.tau-title-raster{filter:drop-shadow(0 3px 11px rgba(0,0,0,.8))}';
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'One exact anchor required');return s.replace(a,b);};
const variants={current,historical,noShadow:replace(current,anchor,'.tau-title-raster{filter:none}'),compositorHint:replace(current,anchor,anchor+'.tau-title-raster{will-change:filter,transform;transform:translateZ(0)}'),shadowHint:replace(current,anchor,anchor+'.tau-title-raster{will-change:filter}'),noRaster:replace(current,'function draw(now){if(!values||!dims','function draw(now){return; if(!values||!dims')};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('content-type','application/javascript');res.end('');return;}res.setHeader('content-type','text/html;charset=utf-8');res.end(variants[req.url.split('/')[1]]??current);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const orders=[['current','noShadow','historical','compositorHint','shadowHint','noRaster'],['historical','shadowHint','compositorHint','noRaster','current','noShadow']],rows=[],errors=[];
try{
for(let trial=0;trial<orders.length;trial++)for(const version of orders[trial]){
 const ctx=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'no-preference'});
 try{
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(version+': '+String(e)));
  await page.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);await page.evaluate(()=>document.fonts.ready);
  const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  for(const mode of trial?['VELLUM','RAVE']:['RAVE','VELLUM']){
   await page.evaluate(mode=>{const a=window.__THE_SAME_FLOOR_TWICE__,want=mode==='RAVE'?'WILD_RAVE':'VELLUM_FOLIO';for(let i=0;i<3&&a.controller.state.register!==want;i++)a.controller.cycleRegister();if(a.controller.state.register!==want)throw Error('Register mismatch');},mode);
   await page.waitForTimeout(700);const before=await metrics();
   const sample=await page.evaluate(()=>new Promise(done=>{const f=[];let prev=null,start=performance.now();function tick(t){if(prev!==null)f.push(t-prev);prev=t;if(t-start>=3500)done({f,elapsed:performance.now()-start});else requestAnimationFrame(tick);}requestAnimationFrame(tick);}));
   const after=await metrics(),f=sample.f,seconds=sample.elapsed/1000,sort=[...f].sort((a,b)=>a-b);
   const row={trial,version,mode,fps:f.length/seconds,p95:sort[Math.ceil(sort.length*.95)-1],missed:f.filter(x=>x>25).length/f.length,cpu:1000*(after.TaskDuration-before.TaskDuration)/seconds};
   rows.push(row);console.log('TSFT_DESKTOP_ASSAY '+JSON.stringify(row));
  }
 }catch(e){errors.push(version+' '+String(e));}finally{await ctx.close();}
}
}finally{await browser.close();server.close();}
const summaries=[];for(const mode of ['RAVE','VELLUM'])for(const version of Object.keys(variants)){const r=rows.filter(x=>x.mode===mode&&x.version===version);if(r.length!==2)errors.push('Missing '+mode+'/'+version);if(r.length)summaries.push({mode,version,...Object.fromEntries(['fps','p95','missed','cpu'].map(k=>[k,r.reduce((a,x)=>a+x[k],0)/r.length]))});}
await mkdir('artifacts/tsft-desktop-assay',{recursive:true});await writeFile('artifacts/tsft-desktop-assay/assay.json',JSON.stringify({kind:'READ_ONLY_NOT_PUBLICATION',rows,summaries,errors},null,2));
console.log('TSFT_DESKTOP_SUMMARIES '+JSON.stringify(summaries));assert.equal(errors.length,0,errors.join('\n'));