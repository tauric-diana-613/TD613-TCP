/** Bounded physical law test, not hardware or aesthetic acceptance. */
import assert from 'node:assert/strict';
import { createPhysicsSimulationState, stepBodyPhysics, GRAVITY_ENVIRONMENTS } from '../src/app/body-of-light/physics-body.mjs';
import { DEFAULT_RIG_ANGLES, evaluateManikinFK, measureBoneLengthInvariantError } from '../src/app/body-of-light/rig-3d.mjs';
import { normalizeBodyState } from '../src/app/body-of-light.mjs';
import { normalizeRoomsState } from '../src/app/exhibition-spec.mjs';
const dt=1/120, report={schema:'tsft51.aether/v1',comparison:{},empirical_credit:0};
for(const mode of ['AETHER','TERRESTRIAL']){
 const sim=createPhysicsSimulationState(DEFAULT_RIG_ANGLES);let p=sim.pose,peak=0,floorContacts=0,maxBone=0,samples=[];
 for(let i=0;i<1200;i++){
  p=stepBodyPhysics(sim,p,{gravityMode:mode,dtSec:dt,time:i*dt});
  const d=sim.diagnostics; peak=Math.max(peak,d.maxSpeed);floorContacts+=d.contactCount;
  assert.ok(Object.values(sim.pos).every(v=>v.every(Number.isFinite)));
  if((i+1)%120===0){const fk=evaluateManikinFK(p);maxBone=Math.max(maxBone,measureBoneLengthInvariantError(fk).maxAbsError);samples.push({t:(i+1)*dt,root:p.rootPos,kinetic:d.kineticEnergy,sleeping:d.sleeping});}
 }
 assert.ok(maxBone<1e-12);if(mode==='AETHER'){assert.equal(floorContacts,0);assert.ok(!sim.sleeping);assert.ok(peak<.25);assert.ok(Math.hypot(...p.rootPos.map((x,i)=>x-DEFAULT_RIG_ANGLES.rootPos[i]))>.02);}else assert.ok(sim.sleeping);
 report.comparison[mode]={peakLandmarkSpeed:peak,contactCountSum:floorContacts,maxBoneError:maxBone,samples};
}
// A sleeping solver must still accept a material-point grab.
const sim=createPhysicsSimulationState(DEFAULT_RIG_ANGLES);let p=sim.pose;sim.sleeping=true;sim.mode='AETHER';const target=evaluateManikinFK(p).joints.rWrist.map((v,i)=>v+(i===0?.08:0));
p=stepBodyPhysics(sim,p,{gravityMode:'AETHER',dtSec:dt,dragPin:{kind:'JOINT',jointId:'rWrist',targetWorld:target,targetVelocity:[0,0,0]}});assert.ok(!sim.sleeping);assert.ok(sim.diagnostics.grabError!==null);
for(const mode of ['POSE','WEIGHTLESS','LUNAR','TERRESTRIAL','PHASON_TIDE']){assert.ok(GRAVITY_ENVIRONMENTS[mode]);const legacy=normalizeBodyState({gravityMode:mode,pose:DEFAULT_RIG_ANGLES,silverHold:true});assert.equal(legacy.gravityMode,mode);const migrated=normalizeRoomsState({foundry:legacy}).foundry;assert.equal(migrated.gravityMode,'AETHER');assert.deepEqual(migrated.pose,legacy.pose);assert.equal(legacy.silverHold,true);assert.equal(migrated.silverHold,false);}
report.legacyModesPreserved=true;report.legacyNativeMigration=true;report.sleepWake=true;report.overall='PASS';console.log(JSON.stringify(report,null,2));
