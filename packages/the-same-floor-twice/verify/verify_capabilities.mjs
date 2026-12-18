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

import fs from 'node:fs';
import { EDITION_VERSION } from '../build/edition-identity.mjs';
import { GRAVITY_ENVIRONMENTS, PHYSICS_SCALE } from '../src/app/body-of-light/physics-body.mjs';
import * as couture3d from '../src/app/body-of-light/couture-3d.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const hasTsftShell = (
  fs.existsSync(path.join(rootDir, 'src', 'app', 'main.mjs')) &&
  fs.existsSync(path.join(rootDir, 'src', 'rooms', 'room-featured.mjs')) &&
  fs.existsSync(path.join(rootDir, 'src', 'styles', 'exhibition.css'))
);
const subEnv = { ...process.env, TSFT_SKIP_HTML_COMPILER: hasTsftShell ? '0' : '1' };

const results = {
  schema: 'wildfield.same-floor.verify-capabilities/v2',
  profile: 'SOVEREIGN_CAPABILITIES_NO_AESTHETIC_GATE',
  tsft_exhibition_shell_present: hasTsftShell,
  html_compiler_checks: hasTsftShell ? 'PASS' : 'OMITTED_NO_TSFT_EXHIBITION_SHELL',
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
const secJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_security_and_aix.mjs')], { cwd: rootDir, env: subEnv, encoding: 'utf8' }));
assert.equal(secJson.overall, 'PASS');
results.steps.push({ name: 'security_and_literal_fidelity', pass: true, checks_passed: secJson.checks.length });

// 4. Cold-start vs live equivalence & bundle freshness
const coldJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_coldstart_equivalence.mjs')], { cwd: rootDir, env: subEnv, encoding: 'utf8' }));
assert.equal(coldJson.overall, 'PASS');
results.steps.push({ name: 'coldstart_equivalence_and_freshness', pass: true, checks_passed: coldJson.checks.length });

// 4b. TSFT-12 Realization Snapshot, TSFT-13 Self-Application Winding, & TSFT-16 Camera Calibration
const realJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_realization_and_winding.mjs')], { cwd: rootDir, env: subEnv, encoding: 'utf8' }));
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

// 6. Callable-contract fidelity (AIx-04)
const capManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'CAPABILITY_MANIFEST.json'), 'utf8'));
assert.equal(capManifest.work.edition, EDITION_VERSION);
assert.equal(PHYSICS_SCALE.gRef, 2.0);
assert.equal(Object.keys(GRAVITY_ENVIRONMENTS).length, 6);
assert.ok(GRAVITY_ENVIRONMENTS.AETHER);
assert.equal(typeof couture3d.createCoutureDynamicsState, 'function');
assert.equal(typeof couture3d.stepCoutureDynamics, 'function');
assert.equal(typeof couture3d.buildCouture3DGeometry, 'function');
const contractsText = fs.readFileSync(path.join(rootDir, 'CALLABLE_CONTRACTS.md'), 'utf8');
assert.ok(contractsText.includes('PHYSICS_SCALE.gRef = 2.0'));
assert.ok(contractsText.includes('AETHER'));
assert.ok(contractsText.includes('couture-3d.mjs'));
assert.ok(contractsText.includes('Armoire'));
assert.ok(contractsText.includes(EDITION_VERSION));
results.steps.push({ name: 'callable_contract_fidelity', pass: true, edition: EDITION_VERSION });

// 7. OPERAHOUSE ≠ OPERA ≠ PERFORMER independence witness (AIx-01..03, AIx-05, AIx-13..15)
const opIndJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_operahouse_independence.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(opIndJson.overall, 'PASS');
results.steps.push({ name: 'operahouse_independence_witness', pass: true, checked_modules: opIndJson.checked_imported_files.length });

// 8. Shell-free OPERAHOUSE descendant & optical-mount acceptance verification
const opVerifyJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'verify_operahouse.mjs'), '--no-shell-subtest'], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(opVerifyJson.overall, 'PASS');
results.steps.push({ name: 'operahouse_descendant_verifier', pass: true, steps_passed: opVerifyJson.steps.length });

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
