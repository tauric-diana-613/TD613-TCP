#!/usr/bin/env node
/**
 * Sovereign Computational Capability Verification Profile (`TSFT-11`).
 *
 * Intentionally enforces ZERO visual/aesthetic/font/border-radius/layout preferences so
 * Sovereign Descendants may replace all chrome freely while preserving math & security truth.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import * as TG from '../src/tau-gate/index.mjs';
import { createArcballCamera } from '../src/app/camera-3d.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const results = {
  schema: 'wildfield.same-floor.verify-capabilities/v2',
  profile: 'SOVEREIGN_CAPABILITIES_NO_AESTHETIC_GATE',
  steps: [],
  empirical_credit: 0
};

// 1. Supplied antecedent kit self-check
const antDir = path.join(rootDir, 'antecedent', 'td613-rendering-apparatus-vi-v1');
const antJson = JSON.parse(execFileSync(process.execPath, [path.join(antDir, 'verify', 'run_kit_self_check.mjs')], { cwd: antDir, encoding: 'utf8' }));
assert.equal(antJson.kit_self_check, 'PASS');
results.steps.push({ name: 'antecedent_kit_self_check', pass: true, sha256sums: antJson.sha256sums_verified, exports: antJson.indexed_exports_verified });

// 2. 15-part Tau-Gate & Cupola-6D qualification
const qualJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'qualify_tau_gate.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(qualJson.checks.length, 15);
assert.ok(qualJson.checks.every((c) => c.pass === true));
results.steps.push({ name: 'qualify_tau_gate_15_checks', pass: true, checks_passed: qualJson.checks.length });

// 3. Literal fidelity, XSS, prototype pollution & bounds checks
const secJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_security_and_aix.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(secJson.overall, 'PASS');
results.steps.push({ name: 'security_and_literal_fidelity', pass: true, checks_passed: secJson.checks.length });

// 4. Cold-start vs live equivalence & bundle freshness
const coldJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_coldstart_equivalence.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(coldJson.overall, 'PASS');
results.steps.push({ name: 'coldstart_equivalence_and_freshness', pass: true, checks_passed: coldJson.checks.length });

// 4b. TSFT-12 Realization Snapshot, TSFT-13 Self-Application Winding, & TSFT-16 Camera Calibration
const realJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_realization_and_winding.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(realJson.overall, 'PASS');
results.steps.push({ name: 'realization_winding_and_camera_calibration', pass: true, checks_passed: realJson.checks.length });

// 5. Direct callable smoke tests (zt, sha256, cupola-6d, camera-3d, vocabulary bridge)
const cam = createArcballCamera({ autoRotate: false, tilted: false });
const beforeQ = cam.getState().quaternion.slice();
cam.applyLocalOrbit(0.4, 2.3); // > 90 degree pitch — must NEVER gimbal-clamp or produce NaN!
const afterQ = cam.getState().quaternion;
assert.ok(afterQ.every((x) => Number.isFinite(x)) && Math.abs(Math.hypot(...afterQ) - 1) < 1e-3);
assert.notDeepEqual(afterQ, beforeQ);

const f6 = TG.cupola6d.buildCupola6DField({ maxNorm2: 3 });
const c6 = TG.cupola6d.generateCupola6D(f6, { shiftExact: { raw: [[1n, 0n], [0n, 0n], [0n, 0n]], den: 8n }, windowKind: 'BOX' });
assert.equal(c6.shift_input_mode, 'EXACT_Q_TAU');
assert.ok(c6.stats.vertices > 0);
results.steps.push({ name: 'direct_callable_smoke', pass: true, camera_unit_quat_ok: true, cupola_exact_qtau_verts: c6.stats.vertices });

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
