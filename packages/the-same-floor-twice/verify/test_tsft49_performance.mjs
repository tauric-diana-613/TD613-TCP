/** TSFT-49 deterministic cost-shaping and geometry parity, not a hardware FPS claim. */
import assert from 'node:assert/strict';
import {DEFAULT_RIG_ANGLES,evaluateManikinFK,buildWebGLManikinGeometry,manikinFloorSupport} from '../src/app/body-of-light/rig-3d.mjs';
import {createPhysicsSimulationState,stepBodyPhysics} from '../src/app/body-of-light/physics-body.mjs';
let sim=createPhysicsSimulationState(DEFAULT_RIG_ANGLES),p=sim.pose,maxError=0,buf=null,fast=[],ref=[],physics=[];
for(let i=0;i<240;i++){
 const t=performance.now();p=stepBodyPhysics(sim,p,{gravityMode:'TERRESTRIAL',dtSec:1/120,time:i/120});physics.push(performance.now()-t);
 if(i%12)continue;
 const fk=evaluateManikinFK(p),start=performance.now(),cached=buildWebGLManikinGeometry(fk,{reuseData:buf,includeSegments:false});fast.push(performance.now()-start);
 if(buf)assert.equal(cached.data,buf);buf=cached.data;
 const t2=performance.now(),legacy=buildWebGLManikinGeometry(fk,{reference:true});ref.push(performance.now()-t2);
 assert.equal(cached.vertexCount,legacy.vertexCount);
 for(let j=0;j<buf.length;j++)maxError=Math.max(maxError,Math.abs(buf[j]-legacy.data[j]));
 assert.ok(manikinFloorSupport(fk).every(q=>q.world.every(Number.isFinite)));
}
assert.ok(maxError<1e-6,`rigid template parity ${maxError}`);
const summarize=a=>{const b=[...a].sort((x,y)=>x-y);return {median:b[Math.floor(b.length/2)],p95:b[Math.floor(b.length*.95)],max:b.at(-1)};};
console.log(JSON.stringify({overall:'PASS',schema:'tsft49.performance-regression/v1',geometryMaxAbsoluteError:maxError,geometryVertices:buf.length/9,bufferReused:true,physicsMs:summarize(physics),cachedMeshMs:summarize(fast),referenceMeshMs:summarize(ref),timingScope:'local Node; not browser or GPU qualification',empirical_credit:0},null,2));
