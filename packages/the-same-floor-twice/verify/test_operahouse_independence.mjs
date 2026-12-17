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

for (const rel of ['src/operahouse/index.mjs', 'src/operahouse/mount.mjs', 'src/operahouse/ui-apparatus.mjs']) {
  const txt = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  for (const forbidden of ['The Same Floor Twice', 'The Body of Light', 'Tawanna', 'Amari', 'Armoire', 'Atelier']) {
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
assert.ok(v0 && v0.projectedCount > 0);
vessel.pause();
assert.equal(vessel.step(1 / 120), null);
vessel.resume();
assert.ok(vessel.step(1 / 120));
vessel.dispose();
assert.equal(vessel.getState().disposed, true);

// 3. AIx-14: One shared mechanism generates two distinct descendant designs
let tideMode = 'ebb';
const tideShuffle = createPhasonicShuffleMechanism({
  strataCount: 3,
  minWeight: 300,
  maxWeight: 600,
  paletteForStratum: ({ index, hue }) => `hsl(${(hue + index * 15) % 360} 70% 62%)`,
  onShuffle: () => { tideMode = tideMode === 'ebb' ? 'flood' : 'ebb'; return tideMode; }
});
const tideTypo = createLivingVariableTypography({ minWeight: 300, maxWeight: 600, quantizeStep: 10 });
const tideGleam = createSpeculativeGleamController({ itemCount: 5, basePeriodSec: 6 });

let atlasLayer = 'flora';
const atlasShuffle = createPhasonicShuffleMechanism({
  strataCount: 6,
  minWeight: 450,
  maxWeight: 800,
  paletteForStratum: ({ index }) => ['#88d498', '#c6dabf', '#f3e9d2', '#a3b18a', '#dad7cd', '#588157'][index % 6],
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

// 4. AIx-02: Semantic independence (expressive vs investigative use of tauGate)
const disk = tauGate.buildCandidateField({ radius: 7 });
const floor = tauGate.generateFloor(disk, { sigma: tauGate.SIGMA_CENTER, tieMode: 'APPROACH' });
const integrity = tauGate.verifyTilingIntegrity(floor);
assert.equal(integrity.scope, 'FINITE_DISK_INTERIOR_PATCH_VERIFICATION');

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
  schema: 'wildfield.operahouse.independence-witness/v1',
  imported_modules: imported.length,
  shell_bleed_detected: false,
  optical_mount_ok: true,
  coupled_vessel_mount_ok: true,
  distinct_designs_verified: 2,
  mobile_390_profile_ok: true,
  empirical_credit: 0,
  overall: 'PASS'
}, null, 2));
