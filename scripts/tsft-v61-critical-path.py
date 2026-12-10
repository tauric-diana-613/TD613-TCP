#!/usr/bin/env python3
"""V6.1 critical-path restitution; rebuild both distributions."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('a2e9e61840364bbe8058811886aaf4009479e872684d999bea6349af18d31993','87dd995a75087a37f0cd491da904e0cc67373a00c2aa33f577598cc09cd3b241','29c542c49747cfba0ea08a8b9b98758cc2dd55f1a9bb98989c6c78851f0a29e2','420de29c0fd467ad4bc70e659c9414e697be5c56e9f3bae92a255369b4184ce3')
def swap(s,a,b):
    assert s.count(a)==1,(a[:150],s.count(a))
    return s.replace(a,b)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft-critical-path-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    # Retain baseline source in a separate tree for deterministic equivalence.
    reference=w/'reference'
    shutil.copytree(w/'src',reference/'src')
    p=w/'src/app/body-of-light/rig-3d.mjs';s=p.read_text()
    s=swap(s,"export function evaluateManikinFK(rawPose = DEFAULT_RIG_ANGLES) {","export function evaluateManikinFK(rawPose = DEFAULT_RIG_ANGLES, memo = null) {")
    s=swap(s,"  const la = buildArm(lShoulderPos, pose.lArm);\n  const ra = buildArm(rShoulderPos, pose.rArm);\n  const ll = buildLeg(lHipPos, pose.lLeg, -1);\n  const rl = buildLeg(rHipPos, pose.rLeg, 1);","""  // Per-derivative-batch reuse only. Compare every actual normalized input,
  // including signed zero. No tolerance, geometry approximation or global cache.
  function limb(key, origin, parent, cfg, dir, hinge, end, build) {
    if(!memo)return build();
    const inputs=[...origin,...parent,...cfg[dir],...cfg.poleLocal,cfg[hinge],cfg[end]];
    const previous=memo[key];
    if(previous && inputs.every((v,i)=>Object.is(v,previous.inputs[i])))return previous.value;
    const value=build();memo[key]={inputs,value};return value;
  }
  const la = limb('la',lShoulderPos,thoraxR,pose.lArm,'upperDir','elbowFlex','handFlex',()=>buildArm(lShoulderPos,pose.lArm));
  const ra = limb('ra',rShoulderPos,thoraxR,pose.rArm,'upperDir','elbowFlex','handFlex',()=>buildArm(rShoulderPos,pose.rArm));
  const ll = limb('ll',lHipPos,pelvisR,pose.lLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(lHipPos,pose.lLeg,-1));
  const rl = limb('rl',rHipPos,pelvisR,pose.rLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(rHipPos,pose.rLeg,1));""")
    p.write_text(s)
    p=w/'src/app/body-of-light/physics-body.mjs';s=p.read_text()
    s=swap(s,"const fk=evaluateManikinFK(p),fks=[];for(let k=3;k<N;k++){const d=zero();d[k]=EPS;fks[k]=evaluateManikinFK(advance(p,d));}","const memo=Object.create(null),fk=evaluateManikinFK(p,memo),fks=[];for(let k=3;k<N;k++){const d=zero();d[k]=EPS;fks[k]=evaluateManikinFK(advance(p,d),memo);}")
    s=swap(s,"for(let i=0;i<N;i++){const ji=row[i];if(Math.abs(ji)<1e-10)continue;F[i]+=ji*force;GF[i]+=ji*s.m*a[z];for(let k=0;k<=i;k++)M[i*N+k]+=s.m*ji*row[k];}","""// Keep exact accumulation order for nonzero terms; zero columns
     // contribute nothing to a finite matrix initialized at +0.
     const columns=[];for(let k=0;k<N;k++)if(row[k]!==0)columns.push(k);
     for(let i=0;i<N;i++){const ji=row[i];if(Math.abs(ji)<1e-10)continue;F[i]+=ji*force;GF[i]+=ji*s.m*a[z];for(const k of columns){if(k>i)break;M[i*N+k]+=s.m*ji*row[k];}}""")
    p.write_text(s)
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    s=swap(s,"export function createTauTypography(shellEl, titleEl) {","""// This private optical orbit consumes only bit 0, not the diagnostic bits.
 // Certified negative edges conclusively exclude a candidate; uncertain edges
 // fall through to the complete exact oracle, including tie resolution.
export function opticalScarMembership(c,sigma,approach) {
  const W=TG.WINDOWS[c.k];
  if(!W)return false;
  if(W.point)return Boolean(TG.decide(c,sigma,approach,'APPROACH')&1);
  const pxf=c.p2xf/2-sigma.xf,pyf=c.p2yf/2-sigma.yf;
  let uncertain=false;
  for(const e of W.edges){
    const dx=pxf-e.from.xf,dy=pyf-e.from.yf;
    const cf=e.exf*dy-e.eyf*dx,bound=TG.certifiedCrossBound(c,sigma,dx,dy);
    if(Number.isFinite(cf)&&Math.abs(cf)>bound){if(cf<0)return false;}
    else uncertain=true;
  }
  return uncertain?Boolean(TG.decide(c,sigma,approach,'APPROACH')&1):true;
}
export function createTauTypography(shellEl, titleEl) {""")
    s=swap(s,"TG.decide(c,sigma,approach,'APPROACH')&1)keys.push(c.key)","opticalScarMembership(c,sigma,approach))keys.push(c.key)")
    p.write_text(s)
    p=w/'src/rooms/room-tawanna-amari.mjs';s=p.read_text()
    s=swap(s,"    controller.updateFoundryState(normalized);\n    syncUI();\n    paintFrame(controller.state.clock.snapshot());","    // updateFoundryState synchronously emits; onState owns both operations.\n    controller.updateFoundryState(normalized);")
    p.write_text(s)
    p=w/'src/app/floor-canvas.mjs';s=p.read_text()
    s=swap(s,"  function paint(state, clockSnap, { cameraOnly = false } = {}) {\n    lastState = state;","  function paint(state, clockSnap, { cameraOnly = false } = {}) {\n    // The host-clock paint incorporates pending pointer/resize camera state.\n    // Avoid a second full raster in the same animation-frame batch.\n    if(!cameraOnly && camRafId!==null){cancelAnimationFrame(camRafId);camRafId=null;}\n    lastState = state;")
    p.write_text(s)
    # Independent exact arithmetic checks before publication. These imports
    # are source modules, not the hosted bundle or a mock of the physics.
    witness=w/'critical-path-equivalence.mjs'
    witness.write_text("""import assert from 'node:assert/strict';
import * as A from './reference/src/app/body-of-light/physics-body.mjs';
import * as B from './src/app/body-of-light/physics-body.mjs';
import {DEFAULT_RIG_ANGLES,evaluateManikinFK as fk} from './src/app/body-of-light/rig-3d.mjs';
import * as TG from './src/tau-gate/index.mjs';
import {opticalScarMembership} from './src/app/tau-typography.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
let steps=0;
for(const mode of ['AETHER','TERRESTRIAL','PHASON_TIDE']){
 const x=A.createPhysicsSimulationState(clone(DEFAULT_RIG_ANGLES)),y=B.createPhysicsSimulationState(clone(DEFAULT_RIG_ANGLES));
 for(let i=0;i<36;i++){
  const p=i>=10&&i<22?{jointId:'rWrist',targetWorld:[.1,-.2,.2],targetVelocity:[.04,0,0]}:null;
  const opts={gravityMode:mode,dtSec:1/120,time:i/120,dragPin:p};
  A.stepBodyPhysics(x,x.pose,opts);B.stepBodyPhysics(y,y.pose,opts);
  assert.deepStrictEqual(y.pose,x.pose);assert.deepStrictEqual(y.v,x.v);assert.deepStrictEqual(y.diagnostics,x.diagnostics);steps++;
 }
}
const field=TG.buildCandidateField();let count=0;
let last=TG.SIGMA_CENTER;
for(const sigma of [last,...Array.from({length:24},(_,i)=>TG.sigmaFromActual(.7*Math.cos(i/3),.7*Math.sin(i/3)))]){
 const approach=TG.approachVector(last,sigma);
 for(const c of field.list){assert.equal(opticalScarMembership(c,sigma,approach),Boolean(TG.decide(c,sigma,approach,'APPROACH')&1));count++;}
 last=sigma;
}
console.log(JSON.stringify({physicsSteps:steps,membershipCases:count}));
""")
    subprocess.run(['node',str(witness)],cwd=w,check=True)
    witness.unlink();shutil.rmtree(reference)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    # Approved stylesheet and optical title algorithm must remain byte-identical.
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    extract=lambda h,a,b:h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    # The original optical formula is unchanged except for the certified membership-only path.
    assert extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META').replace("TG.decide(c,sigma,approach,'APPROACH')&1",'opticalScarMembership(c,sigma,approach)')==extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META')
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
    doc.write_text('# V6.1 critical-path restitution\n\nExact finite-difference limb reuse, sparse mass accumulation, certified title membership early exits, and redundant interactive paint elimination. CSS, fixed-step physics and optical laws retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
