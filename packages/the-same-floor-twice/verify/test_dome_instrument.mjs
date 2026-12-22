import assert from 'node:assert/strict';
import { createExhibitionState, REGISTERS, PERFORMANCE_TIERS } from '../src/app/state.mjs';
import { DEFAULT_EXHIBITION_SPEC } from '../src/app/exhibition-spec.mjs';
import { sigmaFromActual, sigmaActual } from '../src/tau-gate/index.mjs';

const ctrl = createExhibitionState({reducedMotion: false});
const s = ctrl.state;
s.clock.stop();
const defaults = DEFAULT_EXHIBITION_SPEC.floor;
const layers = Object.keys(defaults.layers);
assert.equal(layers.length, 8);
const initial = s.floor.digest;
ctrl.moveSigma(sigmaFromActual(.28,-.37));
ctrl.resetJourney();
const home = s.startSigma;
ctrl.setCupolaProjection({coupledToFloor:true});
assert.deepEqual(s.cupolaControl.shift.slice(0,2), sigmaActual(home).map(x=>.16*x));
const frozen = s.cupola.digest;
ctrl.setCupolaProjection({coupledToFloor:false});
ctrl.moveSigma(sigmaFromActual(-.1,.21));
assert.equal(s.cupola.digest, frozen);
ctrl.visitCenter('APPROACH', 4);
const prior = ctrl.exportHistoryReceipt();
ctrl.resetDial();
assert.deepEqual(ctrl.exportHistoryReceipt(), prior);
assert.equal(s.trail.length,1);
const modes = new Set();
let changes = 0;
ctrl.subscribe(()=>changes++);
for(let mask=1; mask<=255; mask++) {
  const start = changes;
  const seed = (mask-.5)/255;
  ctrl.shuffleDome(['FOLD_SEAM','GRADIENT_CAUSTIC'], () => seed);
  assert.equal(changes, start+1);
  assert.equal(layers.reduce((n,k,i)=>n+(s.layers[k] ? 1<<i : 0),0),mask);
  assert.ok(s.cupolaControl.shift.every(x=>Math.abs(x)<=1.4));
  assert.ok(s.cupolaControl.windowRadius>=.6 && s.cupolaControl.windowRadius<=1.8);
  assert.equal(s.startSigma, home);
  assert.equal(ctrl.centerSector(),4);
  assert.equal(s.tieMode, 'APPROACH');
  assert.equal(s.register, REGISTERS[0]);
  modes.add(s.performanceTier);
}
assert.deepEqual([...modes],PERFORMANCE_TIERS);
for(const finish of REGISTERS) {
  ctrl.setRegister(finish);
  ctrl.visitCenter('INCLUDE_ALL');
  ctrl.resetDome();
  assert.equal(s.register,finish);
  assert.equal(s.startSigma,home);
  assert.equal(s.floor.digest,initial);
  assert.deepEqual(s.layers,{...defaults.layers,underlightOptic:defaults.underlightOptic});
  assert.deepEqual(s.cupolaControl,defaults.cupola6d);
  assert.equal(s.trail.length,1);
  ctrl.returnToStartDirect();
  assert.equal(s.sigma,home);
}
console.log(JSON.stringify({overall:'PASS',edition:'v6.2.0',nonemptyMasks:255}));
