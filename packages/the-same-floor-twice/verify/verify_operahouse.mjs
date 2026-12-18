#!/usr/bin/env node
/**
 * Shell-Free OPERAHOUSE Descendant Verification Profile (`AIx-01`..`AIx-14`).
 *
 * Verifies exact Z[tau] / 6D math, optical mount rendering, single camera, host clock,
 * pause/inspect/resume, fallback & unavailable states, early disposal, minimal host,
 * reducedMotion/frozen stability, and shell-withholding/negative-control checks
 * WITHOUT any dependency on `src/rooms/`, `src/app/main.mjs`, or `src/styles/exhibition.css`.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  OPERAHOUSE_BOUNDARY,
  tauGate,
  mountOpticalStage,
  mountCoupledVesselStage,
  createPhasonicShuffleMechanism
} from '../src/operahouse/index.mjs';
import { startMinimalOperahouseHost } from '../examples/minimal-operahouse-host.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const skipShellSubtest = process.argv.includes('--no-shell-subtest');

function createRecordingCanvas(width = 800, height = 600, { enable2d = true } = {}) {
  const ops = [];
  let pathOps = 0;
  let fillCalls = 0;
  let strokeCalls = 0;
  const ctx = enable2d
    ? {
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      font: '10px monospace',
      textAlign: 'left',
      save() { ops.push('save'); },
      restore() { ops.push('restore'); },
      setTransform(a, b, c, d, e, f) { ops.push(`tx:${[a, b, c, d, e, f].map((v) => Number(v).toFixed(2)).join(',')}`); },
      clearRect(x, y, w, h) { ops.push(`clr:${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`); },
      fillRect(x, y, w, h) { fillCalls += 1; ops.push(`fr:${this.fillStyle}:${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`); },
      strokeRect(x, y, w, h) { strokeCalls += 1; ops.push(`sr:${this.strokeStyle}:${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`); },
      beginPath() { pathOps = 0; ops.push('bp'); },
      closePath() { ops.push('cp'); },
      moveTo(x, y) { pathOps += 1; if (pathOps <= 12) ops.push(`m:${x.toFixed(2)},${y.toFixed(2)}`); },
      lineTo(x, y) { pathOps += 1; if (pathOps <= 12) ops.push(`l:${x.toFixed(2)},${y.toFixed(2)}`); },
      arc(x, y, r) { pathOps += 1; ops.push(`a:${x.toFixed(1)},${y.toFixed(1)},${r.toFixed(1)}`); },
      clip() { ops.push('clip'); },
      fill() { fillCalls += 1; ops.push(`fill:${this.fillStyle}`); },
      stroke() { strokeCalls += 1; ops.push(`stroke:${this.strokeStyle}:${this.lineWidth}`); },
      fillText(txt, x, y) { fillCalls += 1; ops.push(`ft:${String(txt).slice(0, 24)}@${x.toFixed(1)},${y.toFixed(1)}`); },
      drawImage() { ops.push('img'); },
      createRadialGradient() {
        return { addColorStop() {} };
      }
    }
    : null;

  const canvas = {
    width,
    height,
    clientWidth: width,
    clientHeight: height,
    style: {},
    tabIndex: 0,
    getContext(kind) {
      return kind === '2d' ? ctx : null;
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width, height };
    },
    addEventListener() {},
    removeEventListener() {}
  };

  function resetFrame() {
    ops.length = 0;
    fillCalls = 0;
    strokeCalls = 0;
  }

  function snapshotDigest() {
    const hash = crypto.createHash('sha256').update(ops.join('\n'), 'utf8').digest('hex');
    return {
      digest: hash,
      opCount: ops.length,
      fillCalls,
      strokeCalls
    };
  }

  return { canvas, ctx, resetFrame, snapshotDigest };
}

function assertEquippedOpticalFrame(frameSnap, label = 'frame') {
  assert.ok(frameSnap && frameSnap.opCount > 50, `${label}: expected > 50 canvas draw ops, got ${frameSnap?.opCount}`);
  assert.ok(frameSnap.fillCalls > 5 && frameSnap.strokeCalls > 5, `${label}: expected multiple fills and strokes`);
}

function crawlLocalImports(entryRel) {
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

const results = {
  schema: 'wildfield.operahouse.verify/v1',
  steps: [],
  empirical_credit: 0
};

// 1. Zero TSFT exhibition shell imports in OPERAHOUSE entry, example host, or this verifier
for (const entry of ['src/operahouse/index.mjs', 'examples/minimal-operahouse-host.mjs', 'verify/verify_operahouse.mjs']) {
  const deps = crawlLocalImports(entry);
  for (const rel of deps) {
    assert.ok(!rel.startsWith('src/rooms/'), `${entry} must not depend on TSFT room ${rel}`);
    assert.ok(rel !== 'src/app/main.mjs', `${entry} must not depend on TSFT src/app/main.mjs`);
    assert.ok(!rel.endsWith('.css'), `${entry} must not depend on CSS ${rel}`);
  }
}
results.steps.push({ name: 'shell_free_dependency_closure', pass: true });

// 2. Core math & OPERAHOUSE independence checks
const antDir = path.join(rootDir, 'antecedent', 'td613-rendering-apparatus-vi-v1');
const antJson = JSON.parse(execFileSync(process.execPath, [path.join(antDir, 'verify', 'run_kit_self_check.mjs')], { cwd: antDir, encoding: 'utf8' }));
assert.equal(antJson.kit_self_check, 'PASS');
const qualJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'qualify_tau_gate.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(qualJson.checks.length, 15);
assert.ok(qualJson.checks.every((c) => c.pass === true));
const indJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_operahouse_independence.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(indJson.overall, 'PASS');
results.steps.push({ name: 'tau_gate_and_independence', pass: true, checks: qualJson.checks.length });

// 3. Optical mount acceptance test (real draw, sigma change, fixed-clock no-change control, camera, pause/resume, fallback, unavailable, early disposal, negative control)
{
  const rec = createRecordingCanvas(800, 600, { enable2d: true });
  const stage = mountOpticalStage({ canvas: rec.canvas, tilted: true });
  assert.equal(stage.getBackendInfo().backend, 'canvas2d');
  assert.equal(stage.getBackendInfo().overlayBackend, 'canvas2d');

  // 3a. Initial paint on blank host
  rec.resetFrame();
  const s0 = stage.step(1 / 60);
  assert.equal(s0.painted, true);
  const f0 = rec.snapshotDigest();
  assertEquippedOpticalFrame(f0, 'initial_paint');

  // 3b. Reproducible sigma change with host clock held fixed (dtSec = 0)
  const beforeDigest = stage.getFloor().digest;
  stage.setSigma(0.42, -0.31);
  assert.notEqual(stage.getFloor().digest, beforeDigest);
  rec.resetFrame();
  const sSigma = stage.step(0);
  assert.equal(sSigma.time, s0.time, 'clock held fixed at dtSec = 0');
  assert.equal(sSigma.painted, true);
  const fSigma1 = rec.snapshotDigest();
  assertEquippedOpticalFrame(fSigma1, 'sigma_change');
  assert.notEqual(fSigma1.digest, f0.digest, 'setSigma must visibly change rendered draw stream');

  // 3c. Matched no-change control with fixed clock -> identical draw stream
  rec.resetFrame();
  assert.equal(stage.step(0).painted, true);
  const fSigmaControl = rec.snapshotDigest();
  assert.equal(fSigmaControl.digest, fSigma1.digest, 'matched fixed-clock no-change control must yield identical draw stream');

  // 3d. Single effective camera: orbiting camera changes projected draw stream
  stage.camera.applyLocalOrbit(0.45, -0.35);
  rec.resetFrame();
  assert.equal(stage.render(), true);
  const fCam = rec.snapshotDigest();
  assertEquippedOpticalFrame(fCam, 'camera_orbit');
  assert.notEqual(fCam.digest, fSigmaControl.digest, 'shared stage.camera orbit must alter rendered output');

  // 3e. Pause -> inspect while frozen -> resume continuity
  stage.pause();
  rec.resetFrame();
  const sPausedStep = stage.step(1 / 60);
  assert.equal(sPausedStep.paused, true);
  assert.equal(sPausedStep.painted, false);
  assert.equal(sPausedStep.time, s0.time, 'paused step must not advance clock');
  assert.equal(rec.snapshotDigest().opCount, 0, 'paused step must not repaint or advance');

  stage.setSigma(-0.18, 0.27);
  rec.resetFrame();
  assert.equal(stage.render(), true, 'paused inspect render() must paint current floor');
  const fInspect = rec.snapshotDigest();
  assertEquippedOpticalFrame(fInspect, 'paused_inspect');
  assert.notEqual(fInspect.digest, fCam.digest);

  stage.resume();
  rec.resetFrame();
  const sResumed = stage.step(1 / 60);
  assert.equal(sResumed.paused, false);
  assert.equal(sResumed.painted, true);
  assert.ok(sResumed.time > s0.time, 'resume must continue monotonic host clock');
  assertEquippedOpticalFrame(rec.snapshotDigest(), 'resumed_paint');

  stage.dispose();
  assert.equal(stage.getBackendInfo().disposed, true);
  assert.equal(stage.getBackendInfo().backend, 'disposed');
  assert.equal(stage.render(), false, 'disposed stage must not paint');

  // 3f. Unavailable 2D context handling
  const deadCanvas = createRecordingCanvas(800, 600, { enable2d: false }).canvas;
  const unavailableStage = mountOpticalStage({ canvas: deadCanvas });
  assert.equal(unavailableStage.getBackendInfo().backend, 'unavailable');
  assert.equal(unavailableStage.getBackendInfo().overlayBackend, 'UNAVAILABLE');
  assert.equal(unavailableStage.step(1 / 60).painted, false);
  assert.throws(
    () => assertEquippedOpticalFrame({ opCount: 0, fillCalls: 0, strokeCalls: 0 }, 'unplugged_paint_negative_control'),
    /expected > 50 canvas draw ops/
  );
  unavailableStage.dispose();

  // 3g. Early disposal while mocked document async foundry init is still pending
  const prevDocument = globalThis.document;
  try {
    let postDisposePaintAttempts = 0;
    const asyncRec = createRecordingCanvas(640, 480, { enable2d: true });
    globalThis.document = {
      createElement() {
        return createRecordingCanvas(160, 100, { enable2d: true }).canvas;
      }
    };
    const earlyStage = mountOpticalStage({ canvas: asyncRec.canvas, tilted: true });
    const preInfo = earlyStage.getBackendInfo();
    assert.equal(preInfo.overlayBackend, 'canvas2d');
    assert.equal(preInfo.foundryState, 'PENDING');
    earlyStage.dispose();
    // Wait for createFoundryRenderer microtask chain to finish after disposal
    await new Promise((r) => setTimeout(r, 25));
    const postInfo = earlyStage.getBackendInfo();
    assert.equal(postInfo.disposed, true);
    assert.equal(postInfo.backend, 'disposed');
    if (earlyStage.render()) postDisposePaintAttempts += 1;
    assert.equal(postDisposePaintAttempts, 0, 'disposed stage must remain inert after async promise settlement');
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }

  // 3h. Minimal non-TSFT host example mounts and operates cleanly
  const hostRec = createRecordingCanvas(640, 420, { enable2d: true });
  const telemetryEl = { textContent: '' };
  const hostApp = startMinimalOperahouseHost({ canvas: hostRec.canvas, telemetryEl });
  const tel = JSON.parse(telemetryEl.textContent);
  assert.equal(tel.backend, 'canvas2d');
  assert.equal(tel.stepPainted, true);
  assert.ok(typeof tel.floorDigest === 'string' && tel.floorDigest.length === 64);
  hostApp.stage.dispose();

  results.steps.push({
    name: 'optical_mount_acceptance',
    pass: true,
    initial_ops: f0.opCount,
    sigma_ops: fSigma1.opCount,
    orbit_ops: fCam.opCount,
    unavailable_handled: true,
    early_dispose_safe: true,
    minimal_host_ok: true
  });
}

// 4. Shell-withholding (PASS) + broken-inherited-operation negative control (FAIL)
if (!skipShellSubtest) {
  const tmpPass = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-noshell-pass-'));
  const tmpFail = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-noshell-fail-'));
  try {
    const copyTreeFiltered = (src, dst, relBase = '') => {
      fs.mkdirSync(dst, { recursive: true });
      for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
        if (
          rel === 'dist' ||
          rel === 'public-publication-candidate' ||
          rel === 'src/rooms' ||
          rel === 'src/app/main.mjs' ||
          rel === 'src/styles/exhibition.css' ||
          rel === '.git'
        ) {
          continue;
        }
        const s = path.join(src, entry.name);
        const d = path.join(dst, entry.name);
        if (entry.isDirectory()) copyTreeFiltered(s, d, rel);
        else if (entry.isFile()) fs.copyFileSync(s, d);
      }
    };

    copyTreeFiltered(rootDir, tmpPass);
    assert.ok(!fs.existsSync(path.join(tmpPass, 'src', 'rooms')));
    assert.ok(!fs.existsSync(path.join(tmpPass, 'src', 'app', 'main.mjs')));
    assert.ok(!fs.existsSync(path.join(tmpPass, 'src', 'styles', 'exhibition.css')));

    const opOut = JSON.parse(execFileSync(process.execPath, [path.join(tmpPass, 'verify', 'verify_operahouse.mjs'), '--no-shell-subtest'], {
      cwd: tmpPass,
      encoding: 'utf8'
    }));
    assert.equal(opOut.overall, 'PASS', 'stripped descendant must pass verify_operahouse.mjs without TSFT exhibition files');

    const capOut = JSON.parse(execFileSync(process.execPath, [path.join(tmpPass, 'verify', 'verify_capabilities.mjs')], {
      cwd: tmpPass,
      encoding: 'utf8'
    }));
    assert.equal(capOut.overall, 'PASS', 'stripped descendant must also pass verify_capabilities.mjs without TSFT exhibition files');

    // Negative control: break an inherited operation in stripped descendant -> MUST FAIL
    copyTreeFiltered(rootDir, tmpFail);
    const mountPath = path.join(tmpFail, 'src', 'operahouse', 'mount.mjs');
    const brokenMount = fs.readFileSync(mountPath, 'utf8').replace(
      'const painted = render();',
      'const painted = false;'
    );
    fs.writeFileSync(mountPath, brokenMount, 'utf8');
    let brokenFailed = false;
    try {
      execFileSync(process.execPath, [path.join(tmpFail, 'verify', 'verify_operahouse.mjs'), '--no-shell-subtest'], {
        cwd: tmpFail,
        stdio: 'pipe'
      });
    } catch {
      brokenFailed = true;
    }
    assert.equal(brokenFailed, true, 'breaking inherited optical render operation must cause verify_operahouse.mjs to fail');

    results.steps.push({
      name: 'shell_withholding_and_broken_op_negative_control',
      pass: true,
      stripped_operahouse_pass: true,
      stripped_capabilities_pass: true,
      broken_inherited_op_failed: true
    });
  } finally {
    fs.rmSync(tmpPass, { recursive: true, force: true });
    fs.rmSync(tmpFail, { recursive: true, force: true });
  }
}

assert.equal(OPERAHOUSE_BOUNDARY.empirical_credit, 0);
results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
