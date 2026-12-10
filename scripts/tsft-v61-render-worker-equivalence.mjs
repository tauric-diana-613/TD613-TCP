import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const path='app/wild-field/the-same-floor-twice/index.html';
const [old,now]=await Promise.all([readFile('.tsft-render-production/'+path,'utf8'),readFile(process.env.TSFT_DIAGNOSTIC_VARIANT||path,'utf8')]);
const extract=(s)=>{
 const start=s.indexOf('// Native browser variable-font rendering');
 const end=s.indexOf('function createTauTypography(',start);
 const helper=s.indexOf('function opticalScarMembership(',start);
 assert.ok(start>=0&&end>start);
 // Keep the separate membership function out of the raster-only fixture.
 // The title-body and membership oracle are independently qualified below.
 return s.slice(start,helper>=start&&helper<end?s.lastIndexOf('// This private optical orbit',helper):end);
};
const styles=s=>s.slice(s.indexOf('<style>'),s.indexOf('</style>')+8);
assert.equal(styles(now),styles(old),'Approved CSS changed');
const remainder=s=>s.slice(s.indexOf('function createTauTypography(',s.indexOf('// Native browser variable-font rendering')),s.indexOf('const REGISTER_JEWEL_META',s.indexOf('// Native browser variable-font rendering')));
const oldOptics=remainder(old),newOptics=remainder(now);
if(process.env.TSFT_CERTIFIED_MEMBERSHIP==='1'){
 const needle="TG.decide(c,sigma,approach,'APPROACH')&1";
 assert.equal(oldOptics.split(needle).length,2,'Expected exactly one oracle call');
 let expected=oldOptics.replace(needle,'opticalScarMembership(c,sigma,approach)');
 if(process.env.TSFT_ROOM_STRATEGY==='1'){
  const anchor='    const regime = resolveRegime(state, snap);';
  assert.equal(expected.split(anchor).length,2);
  expected=expected.replace(anchor,"    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n"+anchor);
 }
 assert.equal(newOptics,expected,'Unapproved optical equation change');
}else if(process.env.TSFT_ROOM_I_FRAME_WORKER==='1')assert.equal(newOptics,oldOptics.replace("    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');","    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n    raster?.setRoomIFrameWorker(state.activeRoom==='featured');"),'Optical equations changed');
else assert.equal(newOptics,oldOptics,'Optical equations changed');
const fixture='<!doctype html><html><head>'+styles(old)+'<style>.fixture{position:relative;width:100%;margin-bottom:40px}.fixture .brand-title{min-height:48px;display:flex;flex-wrap:wrap}</style></head><body><div class="exhibition-shell" data-register="WILD_RAVE"><div class="fixture"><h1 class="brand-title" id="a"></h1></div><div class="fixture"><h1 class="brand-title" id="b"></h1></div></div></body></html>';
const browser=await chromium.launch({headless:true,channel:'chrome'});
const results=[];
try{
for(const [profile,width,height,dpr] of [['desktop',1440,900,1],['mobile',390,844,2]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});
 await page.setContent(fixture);
 await page.evaluate(async()=>{await document.fonts.load('660 32px Syne');await document.fonts.ready;});
 await page.addScriptTag({content:extract(old)+'\n'+extract(now).replace('function makeTitleRaster(','function makeOptimizedRaster(')});
 const result=await page.evaluate(async({witnessTitle,light,frameWorker})=>{
  let wordText=witnessTitle.split(' '),chars=wordText.join('').split(''),groups=[],idx=0;
  for(let w of wordText){if(idx)groups.push(null);groups.push([...w].map(()=>idx++));}
  const init=(id,fn)=>{let t=document.getElementById(id),run=document.createElement('span');t.setAttribute('aria-label',witnessTitle);run.className='tau-title-run';t.append(run);return {t,run,api:fn(t,run,chars,groups)};};
  let a=init('a',makeTitleRaster),b=init('b',makeOptimizedRaster);
  if(frameWorker)b.api.setRoomIFrameWorker(true);
  if(light){if(typeof b.api.setLightStrategy!=='function')throw new Error('Missing live route strategy');b.api.setLightStrategy(true);}
  await document.fonts.ready;await new Promise(r=>requestAnimationFrame(r));
  async function awaitFrame(){
    if(!frameWorker)return;
    const deadline=performance.now()+1000;
    while((b.api.metricStatus().framePending||b.api.metricStatus().frameQueued)&&performance.now()<deadline)await new Promise(r=>setTimeout(r,2));
    const m=b.api.metricStatus();if(m.framePending||m.frameQueued||m.frameDisabled)throw new Error('Exact frame delivery failed: '+JSON.stringify(m));
  }
  const regs=['ORIGIN','DRIFT','RETURNED','STILL','SUPERNOVA','ABYSS'];let errors=[],cases=0;
  for(let register of ['WILD_RAVE','OBSIDIAN_CAUSTIC','VELLUM_FOLIO']){
   document.querySelector('.exhibition-shell').dataset.register=register;
   const pairedReleased=light;
   if(pairedReleased)a.api.refresh();
   b.api.refresh();
   const deadline=performance.now()+8000;
   while((b.api.metricStatus().state!=='WORKER_EXACT'||(pairedReleased&&a.api.metricStatus().state!=='WORKER_EXACT'))&&performance.now()<deadline)await new Promise(r=>setTimeout(r,20));
   if(b.api.metricStatus().state!=='WORKER_EXACT'||(pairedReleased&&a.api.metricStatus().state!=='WORKER_EXACT'))throw new Error('Worker cache not admitted: '+register+' '+JSON.stringify(b.api.metricStatus()));
   for(let regime of regs){for(let k=0;k<12;k++){
    let n=1000*regs.indexOf(regime)+10000*['WILD_RAVE','OBSIDIAN_CAUSTIC','VELLUM_FOLIO'].indexOf(register)+33*k;
    const items=chars.map((ch,i)=>({ch,weight:regime==='STILL'?720:Math.round(650+100*Math.sin(i+0.08*k)),lift:['STILL','RETURNED','ORIGIN'].includes(regime)?0:Math.round(100*Math.sin(k*.3+i))/100,scar:(i+k)%4!==0,scarLift:['STILL','RETURNED'].includes(regime)?0:Math.round(100*Math.cos(i+k*.1))/100}));
    const val={items,tracking:.03+.02*Math.abs(Math.sin(k)),rave:register==='WILD_RAVE',scarRegime:regime};
    const order=k%2?[b,a]:[a,b];
    if(pairedReleased){
      for(const x of order)x.api.set(val,n,regime,k===0);
      const deadline=performance.now()+1000;
      while(order.some(x=>x.api.metricStatus().warmPending)&&performance.now()<deadline)await new Promise(r=>setTimeout(r,5));
      if(order.some(x=>x.api.metricStatus().warmPending))throw new Error('Paired released sprite readiness incomplete');
      for(const x of order){x.api.draw(n);x.api.draw(n+16);}
    }else for(const x of order){
      x.api.set(val,n,regime,k===0);
      if(x===b){const deadline=performance.now()+1000;while(b.api.metricStatus().warmPending&&performance.now()<deadline)await new Promise(r=>setTimeout(r,5));}
      x.api.draw(n);if(x===b)await awaitFrame();x.api.draw(n+16);if(x===b)await awaitFrame();
    }
    const cs=x=>x.run.querySelector('canvas').toDataURL();
    const sc=x=>Array.from(x.run.querySelectorAll('.tau-scar-proxy')).map(e=>[e.hidden,e.dataset.scar,e.style.width,e.style.height,e.style.transform,getComputedStyle(e,'::after').backgroundImage,getComputedStyle(e,'::after').boxShadow]);
    cases++;const pixelsEqual=cs(a)===cs(b),scarsEqual=JSON.stringify(sc(a))===JSON.stringify(sc(b));if(!pixelsEqual||!scarsEqual)errors.push({register,regime,k,pixelsEqual,scarsEqual});
   }}
  }
  // In the successor only, hold exact raster inputs while allowing time to
  // advance. A cached frame must remain pixel-identical and avoid a repaint.
  if('rasterReuses' in b.api.metricStatus()){
    const items=chars.map(ch=>({ch,weight:650,lift:0,scar:true,scarLift:0}));
    const val={items,tracking:.04,rave:false,scarRegime:'ORIGIN'};
    for(const x of [a,b]){x.api.set(val,50000,'ORIGIN',true);x.api.draw(50500);if(x===b)await awaitFrame();}
    const canvas=x=>x.run.querySelector('canvas').toDataURL();
    const reference=canvas(a),first=canvas(b),prior=b.api.metricStatus().rasterReuses;
    b.api.draw(50520);b.api.draw(50540);
    if(reference!==first||first!==canvas(b)||b.api.metricStatus().rasterReuses-prior!==2)errors.push({reason:'Exact unchanged raster reuse failed',referenceEqual:reference===first,stablePixels:first===canvas(b),reuseDelta:b.api.metricStatus().rasterReuses-prior});
  }
  const metric=b.api.metricStatus();if(frameWorker&&!(metric.framePresented>=216&&!metric.frameDisabled&&metric.frameFallbacks===0))throw new Error('Frame lane not fully exercised: '+JSON.stringify(metric));if(metric.workerHits<=0)throw new Error('No worker-backed metrics were exercised');if(metric.spritePolicy==='NATIVE_DEMAND_ONLY'){
    if(metric.warmHits!==0||metric.warmAdmitted!==0||metric.warmPending)throw new Error('Speculative worker sprite path still active: '+JSON.stringify(metric));
  }else if(metric.warmDisabled||metric.warmHits<=0)throw new Error('No admitted worker sprites exercised: '+JSON.stringify(metric));
  a.api.destroy();b.api.destroy();return {cases,errors,metric};
 },{witnessTitle:process.env.TSFT_WITNESS_TITLE||'The Same Floor Twice',light:process.env.TSFT_WITNESS_LIGHT==='1',frameWorker:process.env.TSFT_ROOM_I_FRAME_WORKER==='1'});
 results.push({profile,title:process.env.TSFT_WITNESS_TITLE||'The Same Floor Twice',...result});await page.close();
}
}finally{await browser.close();}
await mkdir('artifacts/tsft-mobile',{recursive:true});
await writeFile(process.env.TSFT_DIAGNOSTIC_RECEIPT||'artifacts/tsft-mobile/render-worker-equivalence.json',JSON.stringify({production:process.env.TSFT_WITNESS_BASELINE||'6f808c14d0ef555c147faa554bb397196359e3e9',results},null,2));
console.log(JSON.stringify(results));assert.equal(results.flatMap(r=>r.errors).length,0);
