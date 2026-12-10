import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
import {buildDesktopSpriteCandidate} from './tsft-v61-desktop-sprite-candidate.mjs';
const path='app/wild-field/the-same-floor-twice/index.html';
const current=await readFile(path,'utf8'),historical=await readFile('.tsft-desktop-history/'+path,'utf8');
const anchor='.tau-title-raster{filter:drop-shadow(0 3px 11px rgba(0,0,0,.8))}';
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'One exact anchor required');return s.replace(a,b);};
const cssDesktop=String.raw`<style>
.exhibition-shell[data-tsft-desktop-compositor="1"] .brand-title>.tau-word,.exhibition-shell[data-tsft-desktop-compositor="1"] .brand-title>.tau-space{visibility:visible}
.exhibition-shell[data-tsft-desktop-compositor="1"] .brand-title{letter-spacing:var(--tau-tracking,.04em)!important;transform:scaleX(.8464);transform-origin:left center}
.exhibition-shell[data-tsft-desktop-compositor="1"] .tau-title-raster,.exhibition-shell[data-tsft-desktop-compositor="1"] .tau-native-scars{visibility:hidden}
.exhibition-shell[data-tsft-desktop-compositor="1"] .brand-title>.tau-word .tau-glyph{text-shadow:0 3px 11px rgba(0,0,0,.8)}
.exhibition-shell[data-tsft-desktop-compositor="1"][data-register="VELLUM_FOLIO"] .brand-title>.tau-word .tau-glyph{text-shadow:none}
</style>`;
const domAnchor="    raster?.set({items,tracking:Number(trackingEm.toFixed(4)),rave:isRave,scarRegime:localScarRegime},now,regime,rc);raster?.draw(now);";
const domReplacement="    if(state.activeRoom==='featured'&&window.matchMedia('(min-width:821px)').matches){shellEl.dataset.tsftDesktopCompositor='1';shellEl.style.setProperty('--tau-tracking',trackingEm.toFixed(4)+'em');for(let i=0;i<glyphEls.length;i++){const el=glyphEls[i],it=items[i];el.style.transform='translate3d(0,'+it.lift+'px,0)';el.style.fontVariationSettings='\\\"wght\\\" '+it.weight;el.dataset.scar=it.scar?'1':'0';}return;}shellEl.removeAttribute('data-tsft-desktop-compositor');"+domAnchor;
const proto=replace(replace(current,"g.className='tau-size-glyph';g.style.fontVariationSettings", "g.className=(window.matchMedia('(min-width:821px)').matches?'tau-glyph tau-size-glyph':'tau-size-glyph');g.style.fontVariationSettings"),domAnchor,domReplacement).replace('</head>',cssDesktop+'</head>');
const domStructuralReplacement=domReplacement.replace("el.style.fontVariationSettings=","if(shellEl.dataset.tsftDesktopWeightKey!==key)el.style.fontVariationSettings=").replace("}return;}shellEl.removeAttribute","}shellEl.dataset.tsftDesktopWeightKey=key;return;}shellEl.removeAttribute");
const domStructural=replace(replace(current,"g.className='tau-size-glyph';g.style.fontVariationSettings", "g.className=(window.matchMedia('(min-width:821px)').matches?'tau-glyph tau-size-glyph':'tau-size-glyph');g.style.fontVariationSettings"),domAnchor,domStructuralReplacement).replace('</head>',cssDesktop+'</head>');
const domMemoReplacement=domStructuralReplacement
  .replace("shellEl.dataset.tsftDesktopCompositor='1';","if(shellEl.dataset.tsftDesktopCompositor!=='1')shellEl.dataset.tsftDesktopCompositor='1';")
  .replace("shellEl.style.setProperty('--tau-tracking',trackingEm.toFixed(4)+'em');","if(shellEl.dataset.tsftDesktopWeightKey!==key)shellEl.style.setProperty('--tau-tracking',trackingEm.toFixed(4)+'em');")
  .replace("el.style.transform='translate3d(0,'+it.lift+'px,0)';","const tx='translate3d(0,'+it.lift+'px,0)';if(el.style.transform!==tx)el.style.transform=tx;")
  .replace("el.dataset.scar=it.scar?'1':'0';","const scar=it.scar?'1':'0';if(el.dataset.scar!==scar)el.dataset.scar=scar;");
const domMemo=replace(replace(current,"g.className='tau-size-glyph';g.style.fontVariationSettings","g.className=(window.matchMedia('(min-width:821px)').matches?'tau-glyph tau-size-glyph':'tau-size-glyph');g.style.fontVariationSettings"),domAnchor,domMemoReplacement).replace('</head>',cssDesktop+'</head>');
const noGlyphPaint=replace(current,"ctx.drawImage(q.canvas,x-q.margin,y+lift-q.margin,q.w,q.h);","void q;");
const noScarWrites=replace(current,"const visible=Boolean(g.scar),prev=scarState[i];","const visible=false,prev=scarState[i];");
const noWarmSprites=replace(current,"scheduleWarmSprites(next.items,regime);","if(!window.matchMedia('(min-width:821px)').matches)scheduleWarmSprites(next.items,regime);");
const noCanvasPaint=replace(current,"const repaint=signature!==lastRasterSignature;","const repaint=false;");
const tightCanvas=replace(
  replace(
    replace(current,
      "const dpr=Math.min(2,devicePixelRatio||1),w=Math.ceil(r.width),h=Math.ceil(r.height);",
      "const dpr=Math.min(2,devicePixelRatio||1),w=Math.ceil(r.width),h=Math.ceil(r.height);const textEdge=Math.ceil([...title.querySelectorAll(':scope > .tau-word, :scope > .tau-space')].reduce((a,n)=>Math.max(a,n.getBoundingClientRect().right-r.left),0));const paintW=window.matchMedia('(min-width:821px)').matches?Math.min(w,Math.max(1,textEdge+64)):w;"
    ),
    "const key=[w,h,nextMetricStyle,style.color,style.teal,style.gold].join('|');",
    "const key=[w,h,paintW,nextMetricStyle,style.color,style.teal,style.gold].join('|');"
  ),
  "c.width=Math.ceil((w+pad*2)*dpr);c.height=Math.ceil((h+pad*2)*dpr);",
  "c.width=Math.ceil((paintW+pad*2)*dpr);c.height=Math.ceil((h+pad*2)*dpr);c.style.width=(paintW+pad*2)+'px';"
);
const variants={current,historical,noShadow:replace(current,anchor,'.tau-title-raster{filter:none}'),compositorHint:replace(current,anchor,anchor+'.tau-title-raster{will-change:filter,transform;transform:translateZ(0)}'),shadowHint:replace(current,anchor,anchor+'.tau-title-raster{will-change:filter}'),noRaster:replace(current,'function draw(now){if(!values||!dims','function draw(now){return; if(!values||!dims'),domPrototype:proto,domStructural,domMemo,domSprite:buildDesktopSpriteCandidate(current),noGlyphPaint,noScarWrites,noWarmSprites,noCanvasPaint,tightCanvas};
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('content-type','application/javascript');res.end('');return;}res.setHeader('content-type','text/html;charset=utf-8');res.end(variants[req.url.split('/')[1]]??current);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
await mkdir('artifacts/tsft-desktop-assay',{recursive:true});
const orders=[['current','tightCanvas','historical','noCanvasPaint'],['historical','noCanvasPaint','tightCanvas','current']],rows=[],errors=[];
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
   const bounds=await page.evaluate(()=>{const t=document.querySelector('.brand-title'),c=document.querySelector('.tau-title-raster');return {titleWidth:t?.getBoundingClientRect().width,canvasPixels:c?.width,canvasCssWidth:c?.getBoundingClientRect().width,devicePixelRatio:devicePixelRatio};});Object.assign(row,bounds);rows.push(row);console.log('TSFT_DESKTOP_ASSAY '+JSON.stringify(row));if(trial===0)await page.screenshot({path:'artifacts/tsft-desktop-assay/'+version+'-'+mode+'.png'});
  }
 }catch(e){errors.push(version+' '+String(e));}finally{await ctx.close();}
}
}finally{await browser.close();server.close();}
const summaries=[];for(const mode of ['RAVE','VELLUM'])for(const version of [...new Set(orders.flat())]){const r=rows.filter(x=>x.mode===mode&&x.version===version);if(r.length!==2)errors.push('Missing '+mode+'/'+version);if(r.length)summaries.push({mode,version,...Object.fromEntries(['fps','p95','missed','cpu'].map(k=>[k,r.reduce((a,x)=>a+x[k],0)/r.length]))});}
await mkdir('artifacts/tsft-desktop-assay',{recursive:true});await writeFile('artifacts/tsft-desktop-assay/assay.json',JSON.stringify({kind:'READ_ONLY_NOT_PUBLICATION',rows,summaries,errors},null,2));
console.log('TSFT_DESKTOP_SUMMARIES '+JSON.stringify(summaries));assert.equal(errors.length,0,errors.join('\n'));