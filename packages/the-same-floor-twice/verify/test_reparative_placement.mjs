import assert from 'node:assert/strict';
import { canPlaceFreeLight } from '../src/rooms/room-tawanna-amari.mjs';
import { MAX_FREE_EMITTERS, DEFAULT_BODY_STATE, addFreeEmitter, clearFreeEmitters, acquirePhasonFromBodyField } from '../src/app/body-of-light.mjs';

const accepted={completed:true,sign:1,occupied:false,count:0,x:-.5,y:.3,inside:true};
for (const bad of [{completed:false},{sign:0},{sign:2},{occupied:true},{count:MAX_FREE_EMITTERS},{count:-1},{count:1.5},{inside:false},{x:NaN},{y:Infinity},{x:.951},{y:-.951}]) {
  assert.equal(canPlaceFreeLight({...accepted,...bad}),false,JSON.stringify(bad));
}
assert.equal(canPlaceFreeLight(accepted),true);
assert.equal(canPlaceFreeLight({...accepted,sign:-1,count:MAX_FREE_EMITTERS-1}),true);
const base={...DEFAULT_BODY_STATE,fieldMode:'SIGNED_PSI',coupleBodyToField:false,emitters:[]};
const before=acquirePhasonFromBodyField(base).sigmaActual;
const placed=addFreeEmitter(base,accepted.x,accepted.y,-1);
assert.equal(placed.emitters.length,1);
assert.equal(placed.emitters[0].polarity,-1);
assert.notDeepEqual(acquirePhasonFromBodyField(placed).sigmaActual,before);
assert.deepEqual(acquirePhasonFromBodyField(clearFreeEmitters(placed)).sigmaActual,before);
console.log(JSON.stringify({overall:'PASS',guardNegativeCases:12,guardPositiveCases:2,model:'signed source and clear restore',coverage:'pure decision and source model only; no pointer, focus, viewport or history event witness',empirical_credit:0}));
