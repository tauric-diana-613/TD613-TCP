#!/usr/bin/env python3
"""Trace-directed exact Room III hot-path candidate; read-only CI materialization."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('2b18b37869b1351d4425ddeb855af584d06153daea763b94d58294a18cb751d6','6945636d6f7929f54a4ba7aa844c9848ec622b1af1fc2d6b768510485018617b','0429b11b6b71b02626e0eca5f3f3a9236c1f1dcd4bc13fbc7fd460f9813eaafb','bbaf39094ad8bdacceb8c57bb56157f2bc9970a48479873ef21c2fb92be91ac3')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft-title-contention-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    # Factor repeated scalar subexpressions in the rendering adapter only;
    # keep inherited apparatus source bytes and evaluation order unchanged.
    p=w/'src/app/body-of-light/optical-field.mjs';s=p.read_text()
    pattern=r"import\s*\{\s*triangular,\s*quasiperiodic\s*\}\s*from\s*(['\"][^'\"]+['\"]);"
    match=re.search(pattern,s);assert match, 'reference import missing'
    reference=(p.parent/match.group(1)[1:-1]).resolve().relative_to(w).as_posix()
    adapter="""// Exact rendering-adapter subexpression reuse; inherited reference immutable.
const SAMPLE_PHI=(1+Math.sqrt(5))/2;
const SAMPLE_DIRS=[0,Math.PI/3,2*Math.PI/3];
const SAMPLE_QUASI=Array.from({length:10},(_,m)=>{const a=m*Math.PI/5;return [Math.cos(a),Math.sin(a),(m+1)*SAMPLE_PHI,m%2?1:SAMPLE_PHI/2];});
let sampleTheta, sampleTriDirs;
const samplePhaseCache=new Map();
export function triangular(x,y,{k=.036,theta=.055}={}){
  if(!Object.is(theta,sampleTheta)||!sampleTriDirs){
    sampleTheta=theta;
    sampleTriDirs=[0,theta].map(off=>SAMPLE_DIRS.map(a=>[Math.cos(a+off),Math.sin(a+off)]));
  }
  let a=0,b=0;
  for(const d of sampleTriDirs[0])a+=Math.cos(k*(d[0]*x+d[1]*y));
  for(const d of sampleTriDirs[1])b+=Math.cos(k*(d[0]*x+d[1]*y));
  return Math.round(((a/3+b/3)/2)*1e6)/1e6;
}
export function quasiperiodic(x,y,{kPhi=.026,phase=0}={}){
  let phases=samplePhaseCache.get(phase);
  if(!phases){phases=SAMPLE_QUASI.map(d=>Math.sin(d[2]+phase)*Math.PI);if(samplePhaseCache.size>=128)samplePhaseCache.clear();samplePhaseCache.set(phase,phases);}
  let total=0;
  for(let m=0;m<10;m++){const d=SAMPLE_QUASI[m];total+=Math.cos(kPhi*(d[0]*x+d[1]*y)*d[3]+phases[m]);}
  return Math.round((total/10)*1e6)/1e6;
}
"""
    s=s[:match.start()]+adapter+s[match.end():];p.write_text(s)
    p=w/'src/app/body-of-light/materials.mjs';s=p.read_text()
    pattern=r"import\s*\{\s*CARRIERS,\s*triangular,\s*quasiperiodic,\s*project111,\s*singularValues2\s*\}\s*from\s*(['\"][^'\"]+['\"]);"
    match=re.search(pattern,s);assert match, 'materials reference import missing'
    s=s[:match.start()]+"import { CARRIERS, project111, singularValues2 } from "+match.group(1)+";\nimport { triangular, quasiperiodic } from './optical-field.mjs';"+s[match.end():];p.write_text(s)
    # Six quadrature points on each link share the same frame/joint.
    # Compare each transform only once per batch; skip identical columns.
    p=w/'src/app/body-of-light/physics-body.mjs';s=p.read_text()
    a="function jacobian(fks,base,s){const p=point(base,s),j=[zero(),zero(),zero()];for(let a=0;a<3;a++)j[a][a]=1;\n for(let k=3;k<N;k++){"
    b="""const jacobianColumns=new WeakMap();
function activeJacobianColumns(fks,base,s){
 if(!s.local)return null;
 let cache=jacobianColumns.get(fks);if(!cache){cache=new Map();jacobianColumns.set(fks,cache);}
 const key=s.joint+'|'+s.frame;
 let columns=cache.get(key);if(columns)return columns;
 const q=base.joints[s.joint],m=base.frames[s.frame];columns=[];
 for(let k=3;k<N;k++){
  const f=fks[k],fq=f.joints[s.joint],fm=f.frames[s.frame];
  if(!q.every((x,i)=>Object.is(x,fq[i]))||!m.every((x,i)=>Object.is(x,fm[i])))columns.push(k);
 }
 cache.set(key,columns);return columns;
}
const fullJacobianColumns=Array.from({length:N-3},(_,i)=>i+3);
function jacobian(fks,base,s){const p=point(base,s),j=[zero(),zero(),zero()];for(let a=0;a<3;a++)j[a][a]=1;
 for(const k of activeJacobianColumns(fks,base,s)||fullJacobianColumns){"""
    assert s.count(a)==1;s=s.replace(a,b);p.write_text(s)
    probe=w/'exact-field-adapter.mjs'
    probe.write_text("""import assert from 'node:assert/strict';
import {triangular as T,quasiperiodic as Q} from './REFERENCE';
import {triangular as t,quasiperiodic as q} from './src/app/body-of-light/optical-field.mjs';
let count=0;
for(let j=0;j<140;j++)for(let i=0;i<32;i++){
 const x=i===0?-0:240*Math.sin(i*.71+j*.23),y=i===1?0:240*Math.cos(i*.41-j*.35);
 const a={k:.036+(i%4)*.002,theta:.05+j*.023},b={kPhi:.026+(i%3)*.002,phase:j*.037};
 assert.ok(Object.is(T(x,y,a),t(x,y,a)));assert.ok(Object.is(Q(x,y,b),q(x,y,b)));count+=2;
}
console.log(JSON.stringify({exactFieldSamples:count}));
""".replace('REFERENCE',reference))
    subprocess.run(['node',str(probe)],cwd=w,check=True);probe.unlink()
    # Route identity, not exhibition title text, selects the raster strategy.
    # Keep one living raster so room transitions cannot reset optical history.
    released_zip=ROOT/'.tsft-render-production'/PUB.relative_to(ROOT)/ZIP
    assert sha(released_zip)=='29c542c49747cfba0ea08a8b9b98758cc2dd55f1a9bb98989c6c78851f0a29e2'
    with zipfile.ZipFile(released_zip) as z:
        released=z.read('src/app/tau-typography.mjs').decode('utf-8')
    a=released.index('function makeTitleRaster(')
    b=released.index('export function createTauTypography(',a)
    raster=released[a:b]
    def swap(a,b):
        global raster
        assert raster.count(a)==1,(a,raster.count(a))
        raster=raster.replace(a,b)
    swap("  canvas.className = 'tau-title-raster';","  canvas.className = 'tau-title-raster';\n  canvas.dataset.spritePolicy='NATIVE_DEMAND_ONLY';\n  let lightStrategy=false;")
    swap("  function scheduleWarmSprites(items,regime){","""  function setLightStrategy(next){
    next=Boolean(next);if(next===lightStrategy)return;
    lightStrategy=next;
    canvas.dataset.spritePolicy=next?'RELEASED_WORKER_ASSISTED':'NATIVE_DEMAND_ONLY';
    warmWeights=[];
  }
  function scheduleWarmSprites(items,regime){
    if(!lightStrategy)return;""")
    swap("    warmPending=false;\n    if(d.error||warmDisabled||!style||d.color!==style.color)","    warmPending=false;\n    if(!lightStrategy){discard();return;}\n    if(d.error||warmDisabled||!style||d.color!==style.color)")
    swap("const c=scratch||document.createElement('canvas');","const c=lightStrategy?(scratch||document.createElement('canvas')):(bitmapCapable?new OffscreenCanvas(1,1):document.createElement('canvas'));")
    swap("canvas:bitmapCapable?c.transferToImageBitmap():c,","canvas:lightStrategy&&bitmapCapable?c.transferToImageBitmap():c,")
    swap("warmDisabled,rasterPaints,rasterReuses};}","warmDisabled,rasterPaints,rasterReuses,spritePolicy:canvas.dataset.spritePolicy};}")
    swap("return {set,draw,destroy,refresh,metricStatus};","return {set,draw,destroy,refresh,metricStatus,setLightStrategy};")
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    a=s.index('function makeTitleRaster(')
    b=s.index('// This private optical orbit',a)
    s=s[:a]+raster+s[b:]
    a='    const regime = resolveRegime(state, snap);'
    b="    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n"+a
    assert s.count(a)==1;s=s.replace(a,b);p.write_text(s)
    # Architectural lane: the main thread owns the authoritative fixed step.
    # A bounded worker computes a prospective prefix using the very same solver
    # and exact input state. No delayed, stale, or approximate state is admitted.
    rig=(w/'src/app/body-of-light/rig-3d.mjs').read_text()
    physics=(w/'src/app/body-of-light/physics-body.mjs').read_text()
    ri=re.search(r"(?ms)^import\s*\{([^}]+)\}\s*from\s*['\"]\./rig-3d\.mjs['\"]\s*;",physics)
    assert ri, 'physics rig import missing'
    names=ri.group(1)
    physics=physics[:ri.start()]+physics[ri.end():]
    def strip_exports(s):
        s=re.sub(r'(?m)^export\s+(?=(?:const|let|var|function|class)\b)','',s)
        s=re.sub(r'(?ms)^export\s*\{[^}]+\}\s*;','',s)
        assert not re.search(r'(?m)^\s*(?:import|export)\s',s)
        return s
    worker_source=("const rig=(()=>{\n"+strip_exports(rig)+"\nreturn {"+names+"};\n})();\n"
        +"const step=(()=>{const {"+names+"}=rig;\n"+strip_exports(physics)+"\nreturn stepBodyPhysics;})();\n"
        +"""self.onmessage=({data:d})=>{
 const sim=d.sim,frames=[];let time=d.time;
 if(!Number.isInteger(d.count)||d.count<1||d.count>4||d.dt!==1/120)throw Error('PHYSICS_LANE_BAD_REQUEST');
 for(let i=0;i<d.count;i++){
  time+=d.dt;
  step(sim,sim.pose,{gravityMode:d.mode,silverHold:false,dtSec:d.dt,time,dragPin:null});
  frames.push({step:d.start+i+1,time,sim:structuredClone(sim)});
 }
 self.postMessage({id:d.id,frames});
};""")
    assert '</script' not in worker_source.lower()
    lane_probe=w/'physics-lane-exact-probe.mjs'
    lane_probe.write_text("""import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {once} from 'node:events';
import {DEFAULT_RIG_ANGLES} from './src/app/body-of-light/rig-3d.mjs';
import {createPhysicsSimulationState,stepBodyPhysics} from './src/app/body-of-light/physics-body.mjs';
const source=WORKER_SOURCE;
const worker=new Worker("const {parentPort}=require('node:worker_threads');global.self={postMessage:x=>parentPort.postMessage(x)};\\n"+source+"\\nparentPort.on('message',data=>self.onmessage({data}));",{eval:true});
let id=0,compared=0;
try{
 for(const mode of ['AETHER','TERRESTRIAL','PHASON_TIDE','WEIGHTLESS']){
  let sim=createPhysicsSimulationState(structuredClone(DEFAULT_RIG_ANGLES)),time=.137,step=0;
  for(const count of [4,2,3,1,4,2,1,3]){
   const request={id:++id,mode,sim,time,start:step,count,dt:1/120};
   const pending=once(worker,'message');worker.postMessage(request);
   const [reply]=await pending;assert.equal(reply.id,id);assert.equal(reply.frames.length,count);
   for(const frame of reply.frames){
    time+=1/120;step++;stepBodyPhysics(sim,sim.pose,{gravityMode:mode,silverHold:false,dtSec:1/120,time,dragPin:null});
    assert.equal(frame.step,step);assert.ok(Object.is(frame.time,time));assert.deepStrictEqual(frame.sim,sim);compared++;
   }
  }
 }
 console.log(JSON.stringify({physicsWorkerExactStates:compared,authority:'MAIN_THREAD_EXACT_PREFIX'}));
}finally{await worker.terminate();}
""".replace('WORKER_SOURCE',json.dumps(worker_source)))
    subprocess.run(['node',str(lane_probe)],cwd=w,check=True);lane_probe.unlink()
    p=w/'src/rooms/room-tawanna-amari.mjs';s=p.read_text()
    def room_swap(a,b):
        global s
        assert s.count(a)==1,(a,s.count(a))
        s=s.replace(a,b)
    room_swap('export function createFoundryRoom(controller) {','const PASSIVE_PHYSICS_WORKER_SOURCE='+json.dumps(worker_source)+';\nexport function createFoundryRoom(controller) {')
    room_swap('lastPhysicsMs:0,lastPaintMs:0','lastPhysicsMs:0,lastPaintMs:0,physicsLaneSubmitted:0,physicsLaneAdmitted:0,physicsLaneSync:0,physicsLaneDiscarded:0')
    room_swap('  function resetPhysicsClock(t = controller.state.clock.snapshot().domains.ambient) {\n    physicsAccumulator = 0;',"""  let laneWorker=null,laneUrl=null,laneDisabled=false,lanePending=null,laneReady=[];
  let laneEpoch=0,laneSequence=0,laneMode=null,laneId=0;
  function invalidatePhysicsLane(){
    laneEpoch++;laneSequence=0;laneMode=null;
    performanceStats.physicsLaneDiscarded+=laneReady.length;laneReady=[];
    // Keep one stale request in flight until its reply; never queue behind it.
  }
  function releaseLaneUrl(){if(laneUrl){URL.revokeObjectURL(laneUrl);laneUrl=null;}}
  function stopPhysicsLane(){
    invalidatePhysicsLane();laneWorker?.terminate();laneWorker=null;lanePending=null;releaseLaneUrl();
  }
  function ensurePhysicsLane(){
    if(laneDisabled||typeof Worker!=='function'||typeof Blob!=='function')return false;
    if(laneWorker)return true;
    try{
      laneUrl=URL.createObjectURL(new Blob([PASSIVE_PHYSICS_WORKER_SOURCE],{type:'text/javascript'}));
      laneWorker=new Worker(laneUrl);
      laneWorker.onerror=()=>{laneDisabled=true;stopPhysicsLane();};
      laneWorker.onmessage=({data:d})=>{
        releaseLaneUrl();
        const p=lanePending;lanePending=null;
        if(!p||d.id!==p.id||!Array.isArray(d.frames)||d.frames.length!==p.count){laneDisabled=true;stopPhysicsLane();return;}
        if(p.epoch!==laneEpoch||p.mode!==laneMode){performanceStats.physicsLaneDiscarded+=d.frames.length;return;}
        const fresh=d.frames.filter(f=>f.step>laneSequence);
        performanceStats.physicsLaneDiscarded+=d.frames.length-fresh.length;
        let expected=(laneReady.at(-1)?.step??laneSequence)+1;
        for(const f of fresh){if(f.step!==expected++||!f.sim?.pose||!Number.isFinite(f.time)){laneDisabled=true;stopPhysicsLane();return;}}
        laneReady.push(...fresh);
      };
      return true;
    }catch{laneDisabled=true;stopPhysicsLane();return false;}
  }
  function requestPhysicsPrefix(mode){
    if(lanePending||laneReady.length>2||!ensurePhysicsLane())return;
    const tail=laneReady.at(-1);
    const start=tail?.step??laneSequence,time=tail?.time??simulationTime,count=MAX_PHYSICS_STEPS-laneReady.length;
    if(count<=0)return;
    const id=++laneId;lanePending={id,epoch:laneEpoch,mode,count};
    try{
      laneWorker.postMessage({id,start,time,count,dt:FIXED_PHYSICS_DT,mode,sim:tail?.sim??physSim});
      performanceStats.physicsLaneSubmitted+=count;
    }catch{laneDisabled=true;stopPhysicsLane();}
  }
  function exactPhysicsStep(opts,eligible){
    if(eligible){
      const seq=++laneSequence,f=laneReady[0];
      if(f&&f.step===seq&&Object.is(f.time,opts.time)){
        laneReady.shift();physSim=f.sim;performanceStats.physicsLaneAdmitted++;
        return physSim.pose;
      }
      if(f){invalidatePhysicsLane();laneMode=opts.gravityMode;laneSequence=1;}
    }
    performanceStats.physicsLaneSync++;
    return stepBodyPhysics(physSim,currentPose(),opts);
  }
  function resetPhysicsClock(t = controller.state.clock.snapshot().domains.ambient) {
    invalidatePhysicsLane();
    physicsAccumulator = 0;""")
    room_swap("      if (dragTarget || ev.button !== 0 || ev.isPrimary === false) return;\n      const { sx, sy, normX, normY, m }", "      if (dragTarget || ev.button !== 0 || ev.isPrimary === false) return;\n      invalidatePhysicsLane();\n      const { sx, sy, normX, normY, m }")
    room_swap("      const physicsStart=performance.now();\n      // Never attempt", """      const physicsStart=performance.now();
      const eligible=!laneDisabled&&!dragTarget&&!activeDragPin&&!physSim.sleeping&&fs.gravityMode!=='WEIGHTLESS';
      const mode=eligible?fs.gravityMode:null;
      if(mode!==laneMode){invalidatePhysicsLane();laneMode=mode;}
      // Never attempt""")
    room_swap("        livePose = stepBodyPhysics(physSim, currentPose(), {","        livePose = exactPhysicsStep({")
    room_swap("          dragPin: activeDragPin ? {...activeDragPin,targetVelocity:(performance.now()-activeDragPin.sampleTimeMs>100?[0,0,0]:activeDragPin.targetVelocity)} : null\n        });","          dragPin: activeDragPin ? {...activeDragPin,targetVelocity:(performance.now()-activeDragPin.sampleTimeMs>100?[0,0,0]:activeDragPin.targetVelocity)} : null\n        },eligible);")
    room_swap("      performanceStats.physicsSteps+=steps;performanceStats.lastPhysicsMs=performance.now()-physicsStart;","      performanceStats.physicsSteps+=steps;performanceStats.lastPhysicsMs=performance.now()-physicsStart;\n      if(eligible&&!physSim.sleeping&&laneMode===fs.gravityMode)requestPhysicsPrefix(fs.gravityMode);")
    room_swap("  function unmount() {\n    controller.setFoundryLiveProvider(null);","  function unmount() {\n    stopPhysicsLane();\n    controller.setFoundryLiveProvider(null);")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    extract=lambda h,a,b:h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META').replace('    const regime = resolveRegime(state, snap);',"    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n    const regime = resolveRegime(state, snap);")==extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META')
    oldsize=m['artifacts']['companion_zip']['bytes']
    m['source_edition_sha256']=new[0];m['artifacts']['hosted_html'].update(sha256=new[1],bytes=(out/'index.html').stat().st_size)
    m['artifacts']['companion_zip'].update(sha256=new[2],bytes=(out/ZIP).stat().st_size)
    with zipfile.ZipFile(out/ZIP) as z:assert len(z.infolist())==m['artifacts']['companion_zip']['entries']==147
    (PUB/'manifest.json').write_text(json.dumps(m,indent=2)+'\n')
    for n in ['index.html',ZIP,ZIP+'.sha256']:shutil.copyfile(out/n,PUB/n)
    for target in [ROOT/'tests/tsft-publication.test.py',PUB/'llms.txt']:
        t=target.read_text()
        for a,b in zip(OLD,new):t=t.replace(a,b)
        if target.name=='llms.txt':t=t.replace(str(oldsize)+' bytes',str(m['artifacts']['companion_zip']['bytes'])+' bytes')
        target.write_text(t)
    doc=ROOT/'docs/research/wild-field/tsft-publication/START_HERE.md'
    doc.write_text('# V6.1 critical-path restitution\n\nTrace-directed exact field and Jacobian reuse; route-bound released glyph path retained for Rooms II and VI; bounded off-thread passive physics prefix with exact synchronous fallback. CSS, fixed-step physics and optical laws retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
