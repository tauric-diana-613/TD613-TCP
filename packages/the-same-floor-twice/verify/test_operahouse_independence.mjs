#!/usr/bin/env node
/**
 * Wave 2 Qualification (`AIx-01`, `AIx-02`, `AIx-03`, `AIx-05`, `AIx-13`, `AIx-14`, `AIx-15`).
 * Verifies OPERAHOUSE ≠ OPERA ≠ PERFORMER independence without TSFT HTML shell or branding.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OPERAHOUSE_BOUNDARY,
  tauGate,
  mountOpticalStage,
  mountCoupledVesselStage,
  createPhasonicShuffleMechanism,
  createLivingVariableTypography,
  createSpeculativeGleamController,
  createResponsiveStageHost
} from '../src/operahouse/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// 1. AIx-03 / AIx-13: Static import-graph & branding isolation from TSFT Opera shell
function crawlImports(entryRel) {
  const seen = new Set();
  const queue = [path.resolve(rootDir, entryRel)];
  while (queue.length) {
    const abs = path.resolve(queue.shift());
    const rel = path.relative(rootDir, abs).replace(/\\/g, '/');
    if (seen.has(rel)) continue;
    seen.add(rel);
    const src = fs.readFileSync(abs, 'utf8');
    const re = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      queue.push(path.resolve(path.dirname(abs), m[1]));
    }
  }
  return [...seen].sort();
}

const imported = crawlImports('src/operahouse/index.mjs');
for (const rel of imported) {
  assert.ok(!rel.startsWith('src/rooms/'), `OPERAHOUSE must not import TSFT room: ${rel}`);
  assert.ok(rel !== 'src/app/main.mjs', 'OPERAHOUSE must not import TSFT main.mjs');
  assert.ok(!rel.endsWith('.css'), `OPERAHOUSE must not import CSS: ${rel}`);
}

const checkedFiles = ['src/operahouse/index.mjs', 'src/operahouse/mount.mjs', 'src/operahouse/ui-apparatus.mjs'];
const checkedForbiddenStrings = ['The Same Floor Twice', 'The Body of Light', 'Tawanna', 'Amari', 'Armoire', 'Atelier'];
for (const rel of checkedFiles) {
  const txt = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  for (const forbidden of checkedForbiddenStrings) {
    assert.ok(!txt.includes(forbidden), `${rel} must not contain TSFT Opera branding: ${forbidden}`);
  }
}
assert.equal(OPERAHOUSE_BOUNDARY.empirical_credit, 0);

// 2. AIx-01: Independent optical & coupled vessel mounts (pause/resume/step/dispose)
const optical = mountOpticalStage();
const s0 = optical.step(1 / 60);
const beforeDigest = s0.floorDigest;
optical.pause();
const sPaused = optical.step(1 / 60);
assert.equal(sPaused.paused, true);
assert.equal(sPaused.time, s0.time);
optical.resume();
optical.setSigma(0.45, 0.28);
const s1 = optical.step(1 / 60);
assert.notEqual(s1.floorDigest, beforeDigest);
assert.equal(optical.getBackendInfo().backend, 'headless-math');
assert.equal(optical.getBackendInfo().empirical_credit, 0);
optical.dispose();
assert.equal(optical.getBackendInfo().disposed, true);

const vessel = mountCoupledVesselStage({ gravityMode: 'AETHER', choreography: true });
const v0 = vessel.step(1 / 120);
assert.ok(v0 && v0.projectedCount > 0 && v0.pose);
vessel.pause();
assert.equal(vessel.step(1 / 120), null);
const pausedVesselState = vessel.getState();
assert.equal(pausedVesselState.paused, true);
assert.ok(pausedVesselState.pose && typeof pausedVesselState.pose === 'object', 'vessel.getState() must expose inspectable pose snapshot (`R4-02`)');
assert.deepEqual(pausedVesselState.pose, v0.pose);
pausedVesselState.pose.pelvis = [99, 99, 99];
assert.notDeepEqual(vessel.getState().pose.pelvis, [99, 99, 99], 'mutating inspected pose snapshot must not mutate internal vessel state');
vessel.resume();
assert.ok(vessel.step(1 / 120));
vessel.dispose();
assert.equal(vessel.getState().disposed, true);

// 3. AIx-14: Shared ui-apparatus mechanisms across two distinct configurations + reducedMotion/frozen stability
let callbackSignalsFrozen = [];
let callbackSignalsReduced = [];
let tideMode = 'ebb';
const tideShuffle = createPhasonicShuffleMechanism({
  strataCount: 3,
  minWeight: 300,
  maxWeight: 600,
  paletteForStratum: ({ index, hue, signal }) => {
    return `hsl(${(hue + index * 15) % 360} 70% ${(62 + signal.periodic_d3 * 2).toFixed(2)}%)`;
  },
  onShuffle: () => { tideMode = tideMode === 'ebb' ? 'flood' : 'ebb'; return tideMode; }
});
const tideTypo = createLivingVariableTypography({ minWeight: 300, maxWeight: 600, quantizeStep: 10 });
const tideGleam = createSpeculativeGleamController({ itemCount: 5, basePeriodSec: 6 });

let atlasLayer = 'flora';
const atlasShuffle = createPhasonicShuffleMechanism({
  strataCount: 6,
  minWeight: 450,
  maxWeight: 800,
  paletteForStratum: ({ index, still, signal }) => {
    const entry = { index, still, qp: signal.quasiperiodic_phi };
    if (still && index === 0) callbackSignalsFrozen.push(entry);
    return ['#88d498', '#c6dabf', '#f3e9d2', '#a3b18a', '#dad7cd', '#588157'][index % 6];
  },
  onShuffle: () => { atlasLayer = atlasLayer === 'flora' ? 'canopy' : 'flora'; return atlasLayer; }
});
const atlasTypo = createLivingVariableTypography({ minWeight: 450, maxWeight: 800, quantizeStep: 4 });
const atlasGleam = createSpeculativeGleamController({ itemCount: 3, basePeriodSec: 9 });

const tideFrame = tideShuffle.sample(2.5);
const atlasFrame = atlasShuffle.sample(2.5);
assert.equal(tideFrame.strata.length, 3);
assert.equal(atlasFrame.strata.length, 6);
assert.notEqual(tideFrame.strata[0].color, atlasFrame.strata[0].color);
assert.equal(tideShuffle.trigger(2.6).result, 'flood');
assert.equal(atlasShuffle.trigger(2.6).result, 'canopy');
assert.notEqual(tideTypo.evaluate(1.2).weight, atlasTypo.evaluate(1.2).weight);
assert.equal(tideGleam.sample(1.2).length, 5);
assert.equal(atlasGleam.sample(1.2).length, 3);
assert.equal(tideTypo.evaluate(1.2, { reducedMotion: true }).still, true);

// Frozen & reducedMotion invariant across arbitrary timestamps, then live resume
const reducedShuffle = createPhasonicShuffleMechanism({
  strataCount: 4,
  minWeight: 560,
  maxWeight: 780,
  paletteForStratum: ({ index, signal }) => {
    if (index === 0) callbackSignalsReduced.push(signal.quasiperiodic_phi);
    return `rgb(${index}, ${Math.round((signal.quasiperiodic_phi + 1) * 100)}, 200)`;
  }
});
const frozenSnapshots = [0, 60, 120].map((ts) => tideShuffle.sample(ts, { frozen: true }));
const reducedSnapshots = [0, 60, 120].map((ts) => reducedShuffle.sample(ts, { reducedMotion: true }));
for (let k = 1; k < 3; k++) {
  assert.deepEqual(frozenSnapshots[k], frozenSnapshots[0], 'frozen sample must remain identical across t=0,60,120');
  assert.deepEqual(reducedSnapshots[k], reducedSnapshots[0], 'reducedMotion sample must remain identical across t=0,60,120');
  assert.equal(callbackSignalsReduced[k], callbackSignalsReduced[0], 'callback signal must remain frozen when reducedMotion=true');
}
for (const ts of [0, 60, 120]) atlasShuffle.sample(ts, { frozen: true });
assert.equal(callbackSignalsFrozen.length, 3);
assert.deepEqual(callbackSignalsFrozen[1], callbackSignalsFrozen[0]);
assert.deepEqual(callbackSignalsFrozen[2], callbackSignalsFrozen[0]);

const resumedA = tideShuffle.sample(1.0, { reducedMotion: false, frozen: false });
const resumedB = tideShuffle.sample(6.5, { reducedMotion: false, frozen: false });
assert.equal(resumedA.still, false);
assert.notDeepEqual(resumedA.strata, resumedB.strata, 'resuming live motion must restore phasonic variation');

// 4. AIx-02: Semantic independence — separate expressive vs investigative demonstrations
const expressiveShuffle = tideShuffle.sample(4.2);
const expressiveVessel = mountCoupledVesselStage({ gravityMode: 'AETHER', choreography: true });
const expressiveStep = expressiveVessel.step(1 / 120);
assert.ok(expressiveShuffle.strata.length === 3 && expressiveStep.projectedCount > 0);
expressiveVessel.dispose();

const disk = tauGate.buildCandidateField({ radius: 7 });
const floorA = tauGate.generateFloor(disk, { sigma: tauGate.SIGMA_CENTER, tieMode: 'APPROACH' });
const floorB = tauGate.generateFloor(disk, { sigma: tauGate.sigmaFromActual(0.35, -0.22), tieMode: 'APPROACH' });
const integrity = tauGate.verifyTilingIntegrity(floorA);
const delta = tauGate.diffFloors(floorA, floorB);
assert.equal(integrity.scope, 'FINITE_DISK_INTERIOR_PATCH_VERIFICATION');
assert.ok(delta.flips > 0, 'investigative floor perturbation must report measurable finite-disk flips');

// 5. AIx-05: Desktop vs portrait 390px mobile responsive host
const stageHost = createResponsiveStageHost();
const desktop = stageHost.measure(1440, 900, 1);
const mobile = stageHost.measure(390, 844, 3);
assert.equal(desktop.isMobile, false);
assert.equal(desktop.orientation, 'landscape');
assert.equal(mobile.isMobile, true);
assert.equal(mobile.orientation, 'portrait');
assert.ok(mobile.stageMaxPixels < desktop.stageMaxPixels);

console.log(JSON.stringify({
  schema: 'wildfield.operahouse.independence-witness/v2',
  checked_imported_files: imported,
  checked_brand_files: checkedFiles,
  checked_forbidden_strings: checkedForbiddenStrings,
  imports_and_checked_strings_clean: true,
  optical_mount_ok: true,
  coupled_vessel_mount_ok: true,
  reduced_motion_and_frozen_stable: true,
  mechanism_configurations_verified: 2,
  aix_02_demos: { expressive: 'choreography+phasonic-shuffle', investigative: 'finite-disk-integrity+diffFloors' },
  aix_15_status: 'OPEN_PROPOSED_AWAITING_EXTERNAL_TRIALS',
  mobile_390_profile_ok: true,
  empirical_credit: 0,
  overall: 'PASS'
}, null, 2));
