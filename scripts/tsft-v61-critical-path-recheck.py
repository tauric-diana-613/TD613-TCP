#!/usr/bin/env python3
"""Read-only exact successor verification against the released predecessor."""
import hashlib,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=Path('app/wild-field/the-same-floor-twice')
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
with tempfile.TemporaryDirectory() as tmp:
    w=Path(tmp)
    old=ROOT/'.tsft-render-production'/PUB/ZIP
    assert hashlib.sha256(old.read_bytes()).hexdigest()=='29c542c49747cfba0ea08a8b9b98758cc2dd55f1a9bb98989c6c78851f0a29e2'
    with zipfile.ZipFile(old) as z:z.extractall(w/'reference')
    with zipfile.ZipFile(ROOT/PUB/ZIP) as z:z.extractall(w)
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
