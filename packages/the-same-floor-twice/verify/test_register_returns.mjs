import assert from 'node:assert/strict';
import { createExhibitionState } from '../src/app/state.mjs';
import * as TG from '../src/tau-gate/index.mjs';

const modes = ['APPROACH', 'INCLUDE_ALL', 'EXCLUDE_ALL'];
for (const mode of modes) {
  const c = createExhibitionState(), s = c.state;
  assert.equal(s.floor.stats.ties, 0);
  const cupola = s.cupola.digest;
  c.startClosedLoop();
  c.visitCenter(mode);
  assert.ok(!s.loopPlayback.active && !s.burstPlayback.active && !s.layers.autoOrbit);
  assert.equal(s.stepCount, 1);
  assert.ok(TG.sigmaIsCenter(s.sigma) && s.floor.stats.ties > 0);
  assert.equal(s.integrity.valid_penrose_patch, mode === 'APPROACH');
  assert.equal(s.cupola.digest, cupola);
  assert.equal(s.routeHistory.originIntersectionCount, 1);
  const before = c.exportHistoryReceipt();
  c.visitCenter(mode);
  assert.deepEqual(c.exportHistoryReceipt(), before);
  c.returnToStartDirect();
  assert.equal(s.routeHistory.exactWindingNumber, null);
}

const c = createExhibitionState(), s = c.state;
const initial = s.sigma;
c.setTieMode('INCLUDE_ALL');
assert.ok(TG.sigmaEquals(s.sigma, initial));
c.triggerSingularityBurst();
const digests = new Set();
for (let sector=0; sector<10; sector++) {
  c.visitCenter('APPROACH', sector);
  assert.equal(c.centerSector(), sector);
  assert.ok(s.integrity.valid_penrose_patch);
  digests.add(s.floor.digest);
}
assert.equal(digests.size, 10);
c.setCupolaProjection({coupledToFloor:true});
c.visitCenter('INCLUDE_ALL');
assert.ok(s.integrity.overlapTiles.length > 0);
const wide = s.cupola.digest;
c.visitCenter('EXCLUDE_ALL');
assert.notEqual(wide, s.cupola.digest);
c.visitCenter('APPROACH');
assert.equal(c.centerSector(), 9);
assert.equal(s.routeHistory.originIntersectionCount, 1);
const witness = c.runSelfWitness();
assert.ok(witness.pass && witness.floor_return.exact_match);
assert.equal(witness.edition, 'v6.2.0');
assert.deepEqual(witness.unmet_checks, []);
const receipt = c.exportHistoryReceipt();
c.visitCenter('APPROACH');
assert.deepEqual(c.exportHistoryReceipt(), receipt);
for (const enabled of [true,false]) {
  c.toggleLayer('fairyLights',enabled);
  for (const reg of ['VELLUM_FOLIO','OBSIDIAN_CAUSTIC','WILD_RAVE']) {
    c.setRegister(reg);
    assert.equal(s.layers.fairyLights,enabled);
  }
}
console.log('PASS · v6.2.0 · all three first taps, replay, ten sectors, winding, Cupola, layer choices and witness');
