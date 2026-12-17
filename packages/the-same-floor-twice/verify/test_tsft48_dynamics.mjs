/** TSFT-48 mechanical regression. These checks do not qualify visual experience. */
import assert from 'node:assert/strict';
import {createPhysicsSimulationState,stepBodyPhysics,PHYSICS_SCALE} from '../src/app/body-of-light/physics-body.mjs';
import {DEFAULT_RIG_ANGLES,evaluateManikinFK} from '../src/app/body-of-light/rig-3d.mjs';
const dt=1/120, report={schema:'tsft48.mechanical-regression/v1',scale:PHYSICS_SCALE,fall:{},rest:{},empirical_credit:0};
const start={...DEFAULT_RIG_ANGLES,rootPos:[0,-.45,0]};
const height=Math.max(...Object.values(evaluateManikinFK(DEFAULT_RIG_ANGLES).joints).map(p=>p[1]))-Math.min(...Object.values(evaluateManikinFK(DEFAULT_RIG_ANGLES).joints).map(p=>p[1]));
for(const g of ['TERRESTRIAL','LUNAR','WEIGHTLESS']){
 const sim=createPhysicsSimulationState(start);let p=sim.pose; const y=p.rootPos[1];
 for(let i=0;i<30;i++)p=stepBodyPhysics(sim,p,{gravityMode:g,dtSec:dt,time:i*dt});
 const displacement=p.rootPos[1]-y;report.fall[g]={duration:.25,displacement,accelerationEstimate:2*displacement/.25**2};
 if(g==='WEIGHTLESS')assert.ok(Math.abs(displacement)<1e-10);
 else {const expected=PHYSICS_SCALE.gRef*(g==='LUNAR'?.165:1);assert.ok(Math.abs(report.fall[g].accelerationEstimate-expected)<expected*.08);}
}
report.reference={landmarkHeight:height,idealTerrestrialSeconds:Math.sqrt(2*height/PHYSICS_SCALE.gRef),idealLunarSeconds:Math.sqrt(2*height/(.165*PHYSICS_SCALE.gRef)),scope:'analytic from scale and landmark height; actual collision-free path sampled for 0.25 s'};
for(const g of ['TERRESTRIAL','LUNAR']){
 const sim=createPhysicsSimulationState(DEFAULT_RIG_ANGLES);let p=sim.pose,peak=0,penetration=0,sleepAt=null;
 for(let i=0;i<1200;i++){p=stepBodyPhysics(sim,p,{gravityMode:g,dtSec:dt,time:i*dt});peak=Math.max(peak,sim.diagnostics.maxSpeed);penetration=Math.max(penetration,sim.diagnostics.penetration);if(sim.sleeping&&sleepAt===null)sleepAt=(i+1)*dt;}
 assert.ok(sim.sleeping,`${g} failed to settle`);assert.equal(sim.diagnostics.maxSpeed,0);assert.ok(penetration<1e-6);const pose=JSON.stringify(p);for(let i=0;i<120;i++)p=stepBodyPhysics(sim,p,{gravityMode:g,dtSec:dt,time:10+i*dt});assert.equal(JSON.stringify(p),pose);
 report.rest[g]={sleepAt,peakLandmarkSpeed:peak,maxFloorPenetration:penetration,stableAdditionalSecond:true};
}
report.overall='PASS';console.log(JSON.stringify(report,null,2));
