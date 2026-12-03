import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildFoldedCuirass,sampleCuirassFields,paintFoldedCuirass,coutureBackingSize,
 mountFoldedCuirass,CUIRASS_POLICY,SALON_PRESENTATION_CONSTITUTION,paintSalonChargePresentation} from '../app/encyclopedia/vixen-estate/vixen-folded-cuirass.mjs';
const html=readFileSync(new URL('../app/encyclopedia/vix-cyb.html',import.meta.url),'utf8');
const corpus=JSON.parse(html.match(/id="vixen-corpus-bundle"[^>]*>([\s\S]*?)<\/script>/)[1]);
const sourceIds=corpus.works.slice(1,3).map(w=>w.work_id);
const params={width:550,height:460,time:2,sourceIds};
const approx=(a,b,e=1e-8)=>assert(Math.abs(a-b)<=e,`${a} / ${b}`);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function context(){
 const calls=[],gradient=()=>({addColorStop(){}});
 return {calls,globalAlpha:1,globalCompositeOperation:'source-over',
  save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},ellipse(){},
  clearRect(){},setTransform(){},createLinearGradient:gradient,createRadialGradient:gradient,
  fill(){calls.push({op:'fill',mode:this.globalCompositeOperation,alpha:this.globalAlpha});},
  fillRect(){calls.push({op:'rect',mode:this.globalCompositeOperation,alpha:this.globalAlpha});},
  stroke(){calls.push({op:'stroke',mode:this.globalCompositeOperation,alpha:this.globalAlpha});}};
}
test('separate carrier fields and analytic beat gradient agree with central differences',()=>{
 const m=buildFoldedCuirass(params),x=18,y=33,dt=1e-4;
 const f=sampleCuirassFields(m.field.pairs,x,y,2);
 assert.notEqual(f.d3,f.phi);
 const s=(x,y)=>sampleCuirassFields(m.field.pairs,x,y,2).beat;
 approx(f.gradient[0],(s(x+dt,y)-s(x-dt,y))/(2*dt),1e-7);
 approx(f.gradient[1],(s(x,y+dt)-s(x,y-dt))/(2*dt),1e-7);
});
test('geometry-only refraction moves contours, seams and filaments while glints stay identical',()=>{
 const a=buildFoldedCuirass(params),repeat=buildFoldedCuirass(params);
 const b=buildFoldedCuirass({...params,beatToGeometryGain:0});
 assert.deepEqual(a,repeat);assert.deepEqual(a.glints,b.glints);
 const drift=Math.max(...a.grid.flat().map((v,i)=>distance(v.screen,repeat.grid.flat()[i].screen)));
 const displacement=Math.max(...a.grid.flat().map((v,i)=>distance(v.screen,b.grid.flat()[i].screen)));
 assert.equal(drift,0);assert(displacement>2);
 assert(Math.abs(a.metrics.seamLength-b.metrics.seamLength)>1);
 assert(Math.abs(a.metrics.filamentLength-b.metrics.filamentLength)>1);
 assert(Math.abs(a.metrics.contourWidth-b.metrics.contourWidth)>.1);
 assert.equal(a.faces.length,60);assert.equal(a.seams.length,12);
 assert.equal(a.filaments.length,39);
 assert.equal(a.tensionRings.length,10);
 assert(a.tensionRings.every(r=>r.points.length===73&&r.points.every(p=>p.every(Number.isFinite))));
 assert.notDeepEqual(a.tensionRings,b.tensionRings);
});
test('finite source/time sweep retains closed, monotonic shell and viewport clearance',()=>{
 for(const [width,height] of [[550,460],[350,390]])for(const time of [0,8]){
  for(let k=0;k<corpus.works.length;k+=4){
   const sourceIds=[corpus.works[k].work_id,corpus.works[(k+3)%32].work_id];
   const m=buildFoldedCuirass({width,height,time,sourceIds});
   assert(m.bounds.left>0&&m.bounds.right<width&&m.bounds.top>0&&m.bounds.bottom<height-24);
   for(let j=0;j<=32;j++)m.grid[0][j].p.forEach((v,i)=>approx(v,m.grid[72][j].p[i]));
   for(const row of m.grid)for(let j=1;j<row.length;j++)assert(row[j].p[1]>row[j-1].p[1]);
   // Angular order of each cross section must stay positive (no fold-over).
   for(let j=0;j<=32;j++)for(let i=1;i<72;i++){
    const a=m.grid[i-1][j].p,b=m.grid[i][j].p;
    assert(a[2]*b[0]-a[0]*b[2]>0);
   }
  }
 }
});
test('Work change affects geometry and responsive projection preserves the same material cut',()=>{
 const a=buildFoldedCuirass(params);
 const b=buildFoldedCuirass({...params,sourceIds:[sourceIds[0],corpus.works[8].work_id]});
 assert.notDeepEqual(a.grid,b.grid);
 const mobile=buildFoldedCuirass({...params,width:350,height:390});
 assert.deepEqual(a.grid.map(r=>r.map(v=>v.p)),mobile.grid.map(r=>r.map(v=>v.p)));
});
test('open facets retain dimensional normals and real gaps',()=>{
 const m=buildFoldedCuirass(params);
 assert.equal(m.metalStrips.length,12);
 for(const strip of m.metalStrips){
  assert.equal(strip.bands.length,5);
  for(const band of strip.bands)approx(Math.hypot(...band.normal),1);
  assert(distance(strip.edges[0][16],strip.edges[1][16])>.7);
  assert.notDeepEqual(strip.bands[0].normal,strip.bands[4].normal);
 }
 assert(m.metalStrips.some(s=>s.depth<0)&&m.metalStrips.some(s=>s.depth>0));
 const ctx=context(),r=paintFoldedCuirass(ctx,m);
 assert(r.openAngularFraction>.7&&r.openAngularFraction<.9);
 assert.equal(ctx.calls.filter(c=>c.op==='fill').length,m.faces.length+2);
 const allocated=ctx.calls.filter(c=>c.mode==='screen').reduce((n,c)=>n+c.alpha,0);
 approx(allocated,m.emissionAllocated);
 assert(allocated<=CUIRASS_POLICY.total_emission_alpha+1e-8);
 const off=context();paintFoldedCuirass(off,m,{optics:false});
 assert.equal(off.calls.length,1);assert.equal(off.calls[0].op,'rect');
});
test('backing resolution follows DPR under a 1.5M pixel ceiling',()=>{
 for(const [w,h] of [[550,460],[350,390],[4000,3000]]){
  const a=coutureBackingSize(w,h,1),b=coutureBackingSize(w,h,2);
  assert(b.width*b.height<=1500000);assert(b.dpr<=1.25);
  if(w*h<1000000)assert(b.width>a.width&&b.height>a.height);
 }
 assert.throws(()=>coutureBackingSize(0,100));
});
test('Salon presentation is independently paced, source-coherent, and does not remesh',()=>{
 assert.equal(SALON_PRESENTATION_CONSTITUTION.presentation_fps,60);
 assert.equal(SALON_PRESENTATION_CONSTITUTION.geometry_mobile_fps,12);
 assert.equal(SALON_PRESENTATION_CONSTITUTION.geometry_desktop_fps,24);
 assert.equal(SALON_PRESENTATION_CONSTITUTION.clock_ownership,'ONE_FOLDED_CUIRASS_RAF');
 const model=buildFoldedCuirass(params);
 const sceneBefore=JSON.stringify(model.scene);
 const painter=context();
 const light=paintSalonChargePresentation(painter,model.scene,{time:1.7,width:550,height:460});
 assert.equal(light.source_tracks,51);
 assert.equal(light.carrier_count,39);
 // Six sampled luminous lanes per each of three bands = 18 maximum.
 assert(light.active_charges>0&&light.active_charges<=18);
 assert.equal(JSON.stringify(model.scene),sceneBefore,
  'Moving light must never rewrite source-governed geometry');
 assert(painter.calls.some(c=>c.op==='stroke'),'Moving charge is actually painted');
});
test('single clock settles in Still/Rest/reduced motion and invalidates paused DPR and Work changes',()=>{
 const events=new Map(),raf=new Map(),media=[],observers=[];
 const hostFrames=[];
 let id=0,still=true,source=[...sourceIds],resting=false,stageTop=140;
 const mq=key=>{const m={key,matches:false,addEventListener:(_,f)=>m.cb=f,removeEventListener:()=>m.cb=null};media.push(m);return m;};
 class Observer{constructor(cb){this.cb=cb;observers.push(this)}observe(){}disconnect(){}}
 const doc={hidden:false,body:{dataset:{view:'collection'}},getElementById:()=>({getAttribute:()=>String(still)}),
  addEventListener:(n,f)=>events.set(n,f),removeEventListener:n=>events.delete(n)};
 const win={VixenLivingMesh:{renderHostFrame:frame=>hostFrames.push(frame)},devicePixelRatio:1,performance:{now:()=>performance.now()},matchMedia:mq,
  requestAnimationFrame:f=>{raf.set(++id,f);return id},cancelAnimationFrame:i=>raf.delete(i),
  IntersectionObserver:Observer,ResizeObserver:Observer,MutationObserver:Observer,
  addEventListener:(n,f)=>events.set(n,f),removeEventListener:n=>events.delete(n)};
 doc.defaultView=win;const ctx=context();
 const canvas={ownerDocument:doc,width:0,height:0,clientWidth:550,getContext:()=>ctx,
  getBoundingClientRect:()=>({left:64,top:stageTop,width:550,height:460})};
 const motionCanvas={width:0,height:0,getContext:()=>context()};
 const opticalClock={time:0};
 const handle=mountFoldedCuirass(canvas,()=>({works:source,resting,opticalClock}),{motionCanvas});
 const frame=ms=>{const c=[...raf.values()];raf.clear();c.forEach(f=>f(ms));};
 observers[0].cb([{isIntersecting:true}]);frame(0);
 assert.equal(handle.getStatus().frames,1);assert.equal(raf.size,0);
 assert.equal(hostFrames[0].scene.time,handle.getStatus().last.phase);
 assert.equal(hostFrames[0].stageRect.left,64);assert(hostFrames[0].held);
 source=[source[0],corpus.works[8].work_id];handle.renderOnce();frame(10);
 assert.equal(handle.getStatus().frames,2);assert.deepEqual(handle.getStatus().last.sourceIds,source);assert.equal(raf.size,0);
 win.devicePixelRatio=2;media.at(-1).cb();frame(20);
 assert.equal(canvas.width,687);assert.equal(raf.size,0);
 still=false;observers[2].cb();frame(30);frame(80);frame(96);frame(112);frame(130);
 const beforeScroll=hostFrames.length;
 stageTop=83;events.get('scroll')();frame(150);
 assert.equal(hostFrames.length,beforeScroll+1,'one host publication per presented frame');
 assert.equal(hostFrames.at(-1).stageRect.top,83,'host origin follows current scroll position');
 assert.equal(hostFrames.at(-1).time,opticalClock.time,'host light shares presentation phase');
 assert(hostFrames.at(-1).scene,'host receives cached garment geometry');
 assert(handle.getStatus().motionFrames>handle.getStatus().geometryFrames,
  'Salon 60Hz light must continue between expensive source-material frames');
 assert.equal(handle.getStatus().salon_presentation_target_fps,60);
 assert(motionCanvas.width>0&&motionCanvas.height>0);
 assert(opticalClock.time>0);assert.equal(raf.size,1);
 resting=true;handle.renderOnce();frame(160);const phase=opticalClock.time;
 assert.equal(raf.size,0);assert.equal(handle.getStatus().last.phase,phase);
 resting=false;media[0].matches=true;media[0].cb();frame(170);
 assert.equal(raf.size,0);assert.equal(opticalClock.time,phase);
 media[0].matches=false;media[0].cb();
 observers[0].cb([{isIntersecting:false}]);const count=handle.getStatus().geometryFrames;
 frame(180);frame(280);
 assert.equal(handle.getStatus().geometryFrames,count);
 assert(hostFrames.at(-1).time>phase);
 assert.equal(hostFrames.at(-1).scene,undefined);
 handle.dispose();assert.equal(raf.size,0);
});
