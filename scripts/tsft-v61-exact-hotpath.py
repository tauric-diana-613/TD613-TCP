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
    doc.write_text('# V6.1 critical-path restitution\n\nTrace-directed exact field and Jacobian reuse; route-bound released glyph path retained for Rooms II and VI, with exact optical title, CSS and fixed-step physics retained. CSS, fixed-step physics and optical laws retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
