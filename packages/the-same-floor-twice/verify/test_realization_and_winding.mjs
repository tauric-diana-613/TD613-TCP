#!/usr/bin/env node
/**
 * TSFT-12 (Portable Realization-State Fidelity),
 * TSFT-13 (Self-Application Winding Consistency), &
 * TSFT-16 (Calibrated Camera Screen-Space Sign) Verification Suite.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import * as TG from '../src/tau-gate/index.mjs';
import {
  DEFAULT_EXHIBITION_SPEC,
  REALIZATION_SNAPSHOT_SCHEMA,
  HISTORY_RECEIPT_SCHEMA,
  normalizeExhibitionSpec,
  runSelfApplicationWitness
} from '../src/app/exhibition-spec.mjs';
import { compileFromInput, AIX_DRAFT_EXAMPLES } from '../src/app/aix-ingestor.mjs';
import { createExhibitionState } from '../src/app/state.mjs';
import {
  createArcballCamera,
  getViewPreset,
  getIcosahedralSymmetryAxes,
  measureSymmetryAlignment
} from '../src/app/camera-3d.mjs';
import {
  MATERIAL_MODES,
  BODY_JOINT_IDS,
  DEFAULT_BODY_STATE,
  GRAVITY_ENVIRONMENTS,
  createDefaultBodyState,
  flipResonatorPolarity,
  applyJointDrag,
  dragManikinJoint,
  applyPosePreset,
  addFreeEmitter,
  buildHarmonicRingEmitters,
  evaluateBodyOpticalField,
  evaluateSignedPsiField,
  evaluateQuadratureReferenceCounterexample,
  auditGlslSmoothstepEdges,
  evaluateManikinFK,
  measureBoneLengthInvariantError,
  cameraTransformMatrix,
  projectWorldPoint,
  buildManikinSegments3D,
  buildWebGLManikinGeometry,
  extractProjectedSources3D,
  createPhysicsSimulationState,
  applyPhysicsImpulse,
  stepBodyPhysics,
  prepareModeBuffersAndPaintOverlay,
  acquirePhasonFromBodyField
} from '../src/app/body-of-light.mjs';
import { V3_CAUSTIC_FRAGMENT_SHADER, V2_CAUSTIC_FRAGMENT_SHADER, SIGNED_PSI_FRAGMENT_SHADER } from '../src/app/body-of-light/optical-field.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const DEFAULT_CUPOLA_DIGEST = '2834bb93850d09cd6fdd7eada546abbe6a59707647e5f50212712c39dbc6f118';
const HQ_NONDEFAULT_CUPOLA_DIGEST = '26b7f359000ad543585a610570555a47702210aab29a7fa7cdb40f5358899451';

const results = {
  schema: 'wildfield.same-floor.realization-and-winding-test/v1',
  checks: [],
  empirical_credit: 0
};
const check = (name, fn) => {
  const detail = fn();
  results.checks.push({ name, pass: true, detail });
};

// 1. TSFT-12 Portable Realization-State Fidelity
check('tsft_12_portable_realization_snapshot_and_cli_roundtrip', () => {
  const liveCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  assert.equal(liveCtrl.state.cupola.digest, DEFAULT_CUPOLA_DIGEST);

  // Set Emergence HQ nondefault Cupola projection + nondefault Penrose state + nondefault Room II/III state
  liveCtrl.setCupolaProjection({
    shift: [0.5, 0.4, 0.3],
    windowKind: 'BOX',
    windowRadius: 1.5
  });
  assert.equal(liveCtrl.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);

  liveCtrl.moveSigma(TG.sigmaFromActual(0.42, -0.31), { tag: 'TEST_NONDEFAULT_SIGMA' });
  liveCtrl.updateChamberState({ candidateN: [1, -1, 0, 1, 0], approachSector: 4 });
  const customBody = applyJointDrag(flipResonatorPolarity(createDefaultBodyState(), 'lWrist'), 'rWrist', 0.58, -0.22).state;
  const customWithNode = addFreeEmitter(customBody, -0.52, -0.44, -1);
  liveCtrl.updateFoundryState({
    ...customWithNode,
    optic: 'PHI_QUASI',
    geomMode: 'cuirass',
    symmetryFold: 5,
    dispersion: 0.65,
    acquisitionGain: 1.4
  });

  const liveFloorDigest = liveCtrl.state.floor.digest;
  const snap = liveCtrl.exportRealizationSnapshot();
  assert.equal(snap.schema, REALIZATION_SNAPSHOT_SCHEMA);
  assert.equal(snap.identities.floor_sha256, liveFloorDigest);
  assert.equal(snap.identities.cupola_sha256, HQ_NONDEFAULT_CUPOLA_DIGEST);
  assert.equal(snap.identities.camera_state_excluded, true);
  assert.equal(snap.identities.transient_gestures_excluded, true);
  assert.equal(snap.identities.ambient_time_excluded, true);
  assert.equal(snap.identities.history_excluded, true);
  assert.deepEqual(snap.floor.cupola6d, {
    shift: [0.5, 0.4, 0.3],
    windowRadius: 1.5,
    windowKind: 'BOX',
    coupledToFloor: false
  });
  assert.deepEqual(snap.roomsState.chamber.candidateN, [1, -1, 0, 1, 0]);
  assert.equal(snap.roomsState.foundry.resonators.lWrist.polarity, -1);
  assert.equal(snap.roomsState.foundry.acquisitionGain, 1.4);
  assert.equal(snap.roomsState.foundry.emitters.length, 1);
  assert.equal(snap.roomsState.foundry.emitters[0].polarity, -1);

  // Path A: Cold-start reopening directly from snapshot JSON
  const coldCtrl = createExhibitionState({ reducedMotion: true, spec: snap });
  assert.equal(coldCtrl.state.floor.digest, liveFloorDigest);
  assert.equal(coldCtrl.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);
  assert.deepEqual(coldCtrl.state.chamberState.candidateN, [1, -1, 0, 1, 0]);
  assert.equal(coldCtrl.state.foundryState.symmetryFold, 5);
  assert.equal(coldCtrl.state.foundryState.resonators.lWrist.polarity, -1);
  assert.deepEqual(coldCtrl.state.foundryState.pose.rArm, customBody.pose.rArm);

  // Path B: Legacy `floor.layers.cupola6d_control` rescue
  const legacyNorm = normalizeExhibitionSpec({
    floor: {
      layers: {
        cupola6d_control: { shift: [0.5, 0.4, 0.3], windowKind: 'BOX', windowRadius: 1.5 }
      }
    }
  });
  const legacyCtrl = createExhibitionState({ reducedMotion: true, spec: legacyNorm });
  assert.equal(legacyCtrl.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);

  // Path C: Optional History Receipt unwrap
  const receipt = liveCtrl.exportHistoryReceipt();
  assert.equal(receipt.schema, HISTORY_RECEIPT_SCHEMA);
  const receiptCtrl = createExhibitionState({ reducedMotion: true, spec: receipt });
  assert.equal(receiptCtrl.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);
  assert.equal(receiptCtrl.state.floor.digest, liveFloorDigest);

  // Path D: compileFromInput & CLI build/render-spec.mjs -> __PREBAKED_SPEC__ round-trip
  const compiled = compileFromInput(JSON.stringify(snap));
  assert.equal(compiled.detectedFormat, 'JSON_EXHIBITION_SPEC');
  const skipHtmlCompiler = process.env.TSFT_SKIP_HTML_COMPILER === '1' || process.argv.includes('--skip-html-bundle');
  if (!skipHtmlCompiler) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-snap-'));
    try {
      const snapFile = path.join(tmpDir, 'snapshot.json');
      const outHtml = path.join(tmpDir, 'Snapshot_Rendered.html');
      fs.writeFileSync(snapFile, JSON.stringify(snap, null, 2), 'utf8');
      execFileSync(process.execPath, [path.join(rootDir, 'build', 'render-spec.mjs'), snapFile, '--out', outHtml], {
        cwd: rootDir,
        stdio: 'pipe'
      });
      const html = fs.readFileSync(outHtml, 'utf8');
      const m = html.match(/window\.__PREBAKED_SPEC__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      assert.ok(m, 'Missing __PREBAKED_SPEC__ in snapshot-rendered HTML');
      const reopenedSpec = JSON.parse(m[1]);
      const cliReopenedCtrl = createExhibitionState({ reducedMotion: true, spec: reopenedSpec });
      assert.equal(cliReopenedCtrl.state.floor.digest, liveFloorDigest);
      assert.equal(cliReopenedCtrl.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);
      assert.deepEqual(cliReopenedCtrl.state.chamberState.candidateN, [1, -1, 0, 1, 0]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  return { liveFloorDigest, liveCupolaDigest: HQ_NONDEFAULT_CUPOLA_DIGEST, html_compiler_checked: !skipHtmlCompiler };
});

// 2. TSFT-13 Self-Application Winding Consistency
check('tsft_13_self_application_winding_consistency', () => {
  // (a) Singular-origin start -> loop_delta_winding MUST be null (never integer 1!)
  const singCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  singCtrl.snapToCenter(2);
  const wSing = runSelfApplicationWitness(singCtrl);
  assert.equal(wSing.pass, true);
  assert.equal(wSing.floor_return.exact_match, true);
  assert.equal(wSing.floor_return.loop_delta_winding, null);
  assert.equal(wSing.floor_return.total_winding_number, null);
  assert.equal(wSing.floor_return.loop_winding_status, 'UNDEFINED_INTERSECTS_ORIGIN');
  assert.ok(wSing.floor_return.cumulative_flips > 0 && wSing.floor_return.scars_retained > 0);

  // (b) Prior singular intersection then return to non-singular home -> still null!
  const priorSingCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  priorSingCtrl.snapToCenter(0);
  priorSingCtrl.returnToStartDirect();
  const wPrior = runSelfApplicationWitness(priorSingCtrl);
  assert.equal(wPrior.pass, true);
  assert.equal(wPrior.floor_return.loop_delta_winding, null);
  assert.equal(wPrior.floor_return.total_winding_number, null);

  // (c) Open path start -> loop_delta_winding null with STARTED_FROM_OPEN_OR_UNDEFINED_STATE
  const openCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  openCtrl.moveSigma(TG.sigmaFromActual(0.62, 0.31), { tag: 'OPEN_EXCURSION' });
  const wOpen = runSelfApplicationWitness(openCtrl);
  assert.equal(wOpen.pass, true);
  assert.equal(wOpen.floor_return.exact_match, true);
  assert.equal(wOpen.floor_return.loop_delta_winding, null);
  assert.equal(wOpen.floor_return.loop_winding_status, 'STARTED_FROM_OPEN_OR_UNDEFINED_STATE');

  // (d) Clean non-singular origin start -> loop_delta_winding === 1, total === 1
  const cleanCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  const wLoop1 = runSelfApplicationWitness(cleanCtrl);
  assert.equal(wLoop1.pass, true);
  assert.equal(wLoop1.floor_return.loop_delta_winding, 1);
  assert.equal(wLoop1.floor_return.total_winding_number, 1);
  assert.equal(wLoop1.floor_return.loop_winding_status, 'WELL_DEFINED_CLOSED_LOOP');

  // (e) Second loop on already-travelled non-singular closed loop -> delta 1, total 2
  const wLoop2 = runSelfApplicationWitness(cleanCtrl);
  assert.equal(wLoop2.pass, true);
  assert.equal(wLoop2.floor_return.loop_delta_winding, 1);
  assert.equal(wLoop2.floor_return.total_winding_number, 2);

  // (f) Retraced zero-winding excursion back to non-singular start, then self-witness -> preWinding=0 -> delta 1, total 1
  const retraceCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  retraceCtrl.moveSigma(TG.sigmaFromActual(0.55, -0.25), { tag: 'OUTWARD' });
  retraceCtrl.returnToStartDirect();
  assert.equal(retraceCtrl.state.routeHistory.exactWindingNumber, 0);
  const wRetrace = runSelfApplicationWitness(retraceCtrl);
  assert.equal(wRetrace.pass, true);
  assert.equal(wRetrace.floor_return.loop_delta_winding, 1);
  assert.equal(wRetrace.floor_return.total_winding_number, 1);
  assert.ok(wRetrace.floor_return.cumulative_flips > 0);

  return {
    singular_delta: wSing.floor_return.loop_delta_winding,
    open_delta: wOpen.floor_return.loop_delta_winding,
    clean_loop1_delta: wLoop1.floor_return.loop_delta_winding,
    clean_loop2_total: wLoop2.floor_return.total_winding_number
  };
});

// 3. TSFT-16 Camera Screen-Space Sign Calibration, Pivot Interpolation, & Presets
check('tsft_16_calibrated_camera_screen_signs_and_presets', () => {
  function rotFront(cam) {
    const M = cam.matrix();
    // Front hemisphere vector in local rotated coords -> check screen displacement of (0,0,-5) after incremental drag from cam
    return { M };
  }

  function verifyDragSigns(orbitMode, presetName = null) {
    const cam = createArcballCamera({ autoRotate: false, tilted: true, orbitMode });
    if (presetName) cam.applyPreset(presetName, { durationSec: 0 });
    cam.step(0.05);
    const M0 = cam.matrix();
    // Construct a world point w currently sitting in the camera's front center (0, 0, -5): w = M0^T * (0,0,-5)
    const wx = -5 * M0[6], wy = -5 * M0[7], wz = -5 * M0[8];

    // Right drag (+dx) must move front point strictly right (+rx)
    const camRight = createArcballCamera({ autoRotate: false, tilted: true, orbitMode });
    if (presetName) { camRight.applyPreset(presetName, { durationSec: 0 }); camRight.step(0.05); }
    camRight.applyLocalOrbit(0.08, 0);
    const MR = camRight.matrix();
    const rxR = MR[0] * wx + MR[1] * wy + MR[2] * wz;
    assert.ok(rxR > 0.05, `${orbitMode} (${presetName || 'stage'}) right drag rx=${rxR} must be > 0`);

    // Down drag (+dy) must move front point strictly down (+screenY => ry < 0)
    const camDown = createArcballCamera({ autoRotate: false, tilted: true, orbitMode });
    if (presetName) { camDown.applyPreset(presetName, { durationSec: 0 }); camDown.step(0.05); }
    camDown.applyLocalOrbit(0, 0.08);
    const MD = camDown.matrix();
    const ryD = MD[3] * wx + MD[4] * wy + MD[5] * wz;
    assert.ok(ryD < -0.05, `${orbitMode} (${presetName || 'stage'}) down drag ry=${ryD} must be < 0 (+screenY)`);
  }

  verifyDragSigns('TRACKBALL');
  verifyDragSigns('TRACKBALL', 'underside');
  verifyDragSigns('TURNTABLE');
  verifyDragSigns('TURNTABLE', 'underside');

  const camFocus = createArcballCamera({ autoRotate: true, tilted: true });
  camFocus.animateTo({ pivotZ: 5.2, zoom: 1.6, durationSec: 0.25 });
  camFocus.step(0.1);
  assert.ok(camFocus.pivotZ > 1.0 && camFocus.pivotZ < 5.2, 'Smooth intermediate pivotZ interpolation');
  camFocus.step(0.1);
  camFocus.step(0.1);
  assert.ok(Math.abs(camFocus.pivotZ - 5.2) < 1e-4, 'PivotZ reaches Cupola center 5.2');
  assert.ok(Math.abs(camFocus.zoom - 1.6) < 1e-3);

  for (const name of ['stage', 'five_fold', 'three_fold', 'two_fold', 'underside', 'top']) {
    const p = getViewPreset(name);
    assert.ok(Math.abs(Math.hypot(...p.q) - 1) < 1e-6, `Preset ${name} quaternion unit norm`);
  }

  return { trackball_calibrated: true, turntable_calibrated: true, pivotZ_target: camFocus.pivotZ };
});

// 4. TSFT-18 Paired-Draft Snapshot Restoration vs Historical Draft Replay
check('tsft_18_paired_draft_snapshot_restore_vs_authored_replay', () => {
  const paired = compileFromInput(AIX_DRAFT_EXAMPLES.renderedHtml, {
    compareTo: AIX_DRAFT_EXAMPLES.earlierHtmlDraft
  });
  const live = createExhibitionState({ reducedMotion: true, spec: paired.spec });
  assert.ok(live.state.cumulativeFlips > 0, 'TSFT-09 authored paired draft still executes DRAFT_TRANSITION');

  // Move to singular center with approach sector 2 and coupled nondefault HQ Cupola config
  live.snapToCenter(2);
  live.setCupolaProjection({
    shift: [0.5, 0.4, 0.3],
    windowKind: 'BOX',
    windowRadius: 1.5,
    coupledToFloor: true
  });
  const liveFloorDigest = live.state.floor.digest;
  const liveCupolaDigest = live.state.cupola.digest;
  assert.equal(liveCupolaDigest, HQ_NONDEFAULT_CUPOLA_DIGEST);

  const snap = live.exportRealizationSnapshot();
  assert.ok(snap.sourceDraft?.compare, 'Snapshot retains historical sourceDraft provenance');

  // Cold-start & live-apply MUST restore exact realization without replaying DRAFT_TRANSITION over Cupola!
  const cold = createExhibitionState({ reducedMotion: true, spec: snap });
  assert.equal(cold.state.floor.digest, liveFloorDigest);
  assert.equal(cold.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);
  assert.deepEqual(cold.state.cupolaControl.shift, [0.5, 0.4, 0.3]);
  assert.equal(cold.state.cupolaControl.windowKind, 'BOX');
  assert.equal(cold.state.cupolaControl.windowRadius, 1.5);
  assert.equal(cold.state.cumulativeFlips, 0, 'Snapshot import initializes clean without re-running historical transition flips');

  const compiledSnap = compileFromInput(JSON.stringify(snap));
  const reopenedViaCompiler = createExhibitionState({ reducedMotion: true, spec: compiledSnap.spec });
  assert.equal(reopenedViaCompiler.state.floor.digest, liveFloorDigest);
  assert.equal(reopenedViaCompiler.state.cupola.digest, HQ_NONDEFAULT_CUPOLA_DIGEST);
  assert.equal(reopenedViaCompiler.getRealizationVerification().status, 'VERIFIED_EXACT_MATCH');

  return { restored_floor_digest: liveFloorDigest, restored_cupola_digest: liveCupolaDigest };
});

// 5. TSFT-19 Declared Realization Identity Verification (Zero Tampered-Digest Credit)
check('tsft_19_independent_realization_identity_verification', () => {
  const live = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  live.setCupolaProjection({ shift: [0.5, 0.4, 0.3], windowKind: 'BOX', windowRadius: 1.5 });
  const snap = live.exportRealizationSnapshot();

  // Valid snapshot
  const verified = createExhibitionState({ reducedMotion: true, spec: snap });
  const vValid = verified.getRealizationVerification();
  assert.equal(vValid.status, 'VERIFIED_EXACT_MATCH');
  assert.equal(vValid.verification_credit_granted, true);
  assert.equal(vValid.floor_match, true);
  assert.equal(vValid.cupola_match, true);

  // Tampered 64-zero snapshot (Amari's adversarial test)
  const tampered = JSON.parse(JSON.stringify(snap));
  tampered.identities.floor_sha256 = '0'.repeat(64);
  tampered.identities.cupola_sha256 = '0'.repeat(64);
  const rec = createExhibitionState({ reducedMotion: true, spec: tampered });
  const vTampered = rec.getRealizationVerification();
  assert.equal(vTampered.status, 'DECLARED_VS_RECONSTRUCTED_MISMATCH');
  assert.equal(vTampered.disposition, 'EXPLORATORY_RECOVERY_MISMATCH_UNVERIFIED');
  assert.equal(vTampered.verification_credit_granted, false);
  assert.equal(vTampered.floor_match, false);
  assert.equal(vTampered.cupola_match, false);
  assert.equal(vTampered.reconstructed.cupola_sha256, HQ_NONDEFAULT_CUPOLA_DIGEST);

  // Authored spec without declared snapshot identities
  const authored = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  const vAuth = authored.getRealizationVerification();
  assert.equal(vAuth.status, 'ABSENT_OR_UNVERIFIED');
  assert.equal(vAuth.verification_credit_granted, false);

  return { valid_status: vValid.status, tampered_status: vTampered.status, authored_status: vAuth.status };
});

// 6. TSFT-20 & TSFT-22 Body of Light Signed Cancellation, Many-to-One Acquisition, & Engine Emancipation
check('tsft_20_22_body_of_light_interference_acquisition_and_engines', () => {
  // True signed-amplitude destructive cancellation across balanced opposing sources (latticeCoupling = 0)
  const midSample = evaluateSignedPsiField({
    sources: [
      { x: -0.35, y: 0, polarity: 1, phase: 0, amplitude: 1, active: true },
      { x: 0.35, y: 0, polarity: -1, phase: 0, amplitude: 1, active: true }
    ],
    latticeCoupling: 0
  }, 0, 0, 0);
  const offSample = evaluateSignedPsiField({
    sources: [
      { x: -0.35, y: 0, polarity: 1, phase: 0, amplitude: 1, active: true },
      { x: 0.35, y: 0, polarity: -1, phase: 0, amplitude: 1, active: true }
    ],
    latticeCoupling: 0
  }, -0.36, -0.04, 0);
  assert.ok(midSample.intensity < 1e-12, `Bisecting nodal intensity must cancel to 0 (got ${midSample.intensity})`);
  assert.ok(offSample.intensity > 0.1, `Non-nodal lobe intensity must remain strong (got ${offSample.intensity})`);

  // Explicit many-to-one observational equivalence across distinct bilateral dipole poses -> identical x = 0 symmetry collapse
  const poseBase = applyPosePreset(createDefaultBodyState(), 'DIPOLE_OPEN');
  const poseAlt = applyPosePreset(createDefaultBodyState(), 'ANATOMICAL_NEUTRAL');
  const makeDipoleRes = (st) => ({
    ...st,
    resonators: {
      crown: { polarity: 1, phase: 0, amplitude: 1, active: false },
      sternum: { polarity: 1, phase: 0, amplitude: 1, active: false },
      pelvis: { polarity: 1, phase: 0, amplitude: 1, active: false },
      lWrist: { polarity: 1, phase: 0, amplitude: 1, active: true },
      rWrist: { polarity: 1, phase: 0, amplitude: 1, active: true },
      lAnkle: { polarity: -1, phase: 0, amplitude: 1, active: true },
      rAnkle: { polarity: -1, phase: 0, amplitude: 1, active: true }
    }
  });
  const acqA = acquirePhasonFromBodyField({ ...makeDipoleRes(poseBase), mirrorSymmetry: true, latticeCoupling: 0, viewYaw: 0, viewPitch: 0 });
  const dragged = applyJointDrag({ ...makeDipoleRes(poseAlt), latticeCoupling: 0, viewYaw: 0, viewPitch: 0, mirrorSymmetry: false }, 'rWrist', 0.62, -0.45).state;
  const acqC = acquirePhasonFromBodyField(dragged);
  assert.ok(Math.abs(acqA.sigmaActual[0]) < 1e-3, 'Symmetric front pose preserves x = 0 balance');
  assert.ok(Math.hypot(acqC.sigmaActual[0], acqC.sigmaActual[1]) > 0.05, 'Asymmetric pose shifts acquired phason σ');

  // Verify ALL 4 modes in V5 modular renderer invoke genuine inherited operations over 3D hierarchical anatomy
  const poseOne = createDefaultBodyState();
  const poseTwo = applyPosePreset(poseOne, 'CONTRAPPOSTO');
  const makeNoopCtx = () => ({
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, stroke() {}, fill() {}, setLineDash() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1, globalCompositeOperation: 'source-over'
  });
  const modesSummary = {};
  for (const geomMode of MATERIAL_MODES) {
    const fk1 = evaluateManikinFK(poseOne.pose);
    const fk2 = evaluateManikinFK(poseTwo.pose);
    const seg1 = buildManikinSegments3D(fk1, { viewYaw: poseOne.viewYaw, viewPitch: poseOne.viewPitch, width: 960, height: 640 });
    const seg2 = buildManikinSegments3D(fk2, { viewYaw: poseTwo.viewYaw, viewPitch: poseTwo.viewPitch, width: 960, height: 640 });
    const geo1 = buildWebGLManikinGeometry(fk1);
    assert.ok(geo1.vertexCount > 1000 && geo1.data instanceof Float32Array);
    const sources1 = extractProjectedSources3D(poseOne, fk1);
    const sources2 = extractProjectedSources3D(poseTwo, fk2);
    const r1 = prepareModeBuffersAndPaintOverlay(makeNoopCtx(), {
      width: 960, height: 640, state: { ...poseOne, geomMode }, fk: fk1, segBundle: seg1, sources: sources1, freeEmittersScreen: [], time: 0.5, qualityState: { stride: 1 }
    });
    const r2 = prepareModeBuffersAndPaintOverlay(makeNoopCtx(), {
      width: 960, height: 640, state: { ...poseTwo, geomMode }, fk: fk2, segBundle: seg2, sources: sources2, freeEmittersScreen: [], time: 0.5, qualityState: { stride: 1 }
    });
    assert.equal(r1.participation.historical_garment_retired, true);
    assert.ok(r1.participation.functions_invoked.length >= 3);
    if (geomMode === 'swarm') {
      assert.notDeepEqual(Array.from(r1.swarmPointsData.slice(0, 64)), Array.from(r2.swarmPointsData.slice(0, 64)));
    } else if (geomMode === 'mesh') {
      assert.notDeepEqual(Array.from(r1.meshRibbonData.slice(0, 64)), Array.from(r2.meshRibbonData.slice(0, 64)));
    } else {
      assert.notDeepEqual(r1.participation.outputs_summary, r2.participation.outputs_summary,
        `Mode ${geomMode} outputs must change consequentially with pose`);
    }
    modesSummary[geomMode] = r1.participation.functions_invoked;
  }

  // Verify free stage emitters & Harmonic Ring couple genuinely into optical field and Phason acquisition
  const ringNodes = buildHarmonicRingEmitters(poseOne);
  assert.equal(ringNodes.length, 6);
  const withNode = addFreeEmitter(poseOne, -0.58, -0.42, 1);
  const baseAcq = acquirePhasonFromBodyField(poseOne);
  const nodeAcq = acquirePhasonFromBodyField(withNode);
  assert.ok(Math.hypot(nodeAcq.sigmaActual[0] - baseAcq.sigmaActual[0], nodeAcq.sigmaActual[1] - baseAcq.sigmaActual[1]) > 1e-3,
    'Free stage emitter must shift acquired Phason coordinate σ');

  return { nodal_intensity: midSample.intensity, peak_intensity: offSample.intensity, ringNodes: ringNodes.length, modesSummary };
});

// 7. TSFT-23 Icosahedral Astrarium Exact B_PAR_RAW Symmetry Axes & Independent Flight
check('tsft_23_astrarium_exact_axes_joystick_roll_and_independence', () => {
  const axes = getIcosahedralSymmetryAxes();
  assert.equal(axes.c5.length, 6);
  assert.equal(axes.c3.length, 10);
  assert.equal(axes.c2.length, 15);
  assert.equal(axes.vertices12.length, 12);
  assert.equal(axes.edges30.length, 30);

  for (const [presetName, expectDom, key] of [
    ['five_fold', '5-FOLD', 'c5'],
    ['three_fold', '3-FOLD', 'c3'],
    ['two_fold', '2-FOLD', 'c2']
  ]) {
    const cam = createArcballCamera({ autoRotate: false, tilted: true });
    cam.applyPreset(presetName, { durationSec: 0 });
    cam.step(0.05);
    const sym = cam.getState().symmetry;
    assert.equal(sym.dominant, expectDom, `${presetName} must align to exact ${expectDom}`);
    assert.ok(sym[key].angleDeg < 0.05, `${presetName} error angle=${sym[key].angleDeg}° must be < 0.05°`);
  }

  // Joystick motion + smooth arrest + roll + viewpoint bookmark/return
  const cam = createArcballCamera({ autoRotate: false, ambientDrift: true, tilted: true });
  const initialVp = cam.captureViewpoint('Start');
  cam.setJoystickVelocity(0.8, 0.25);
  cam.step(0.1);
  cam.step(0.1);
  assert.notDeepEqual(cam.getState().quaternion, initialVp.q.map((n) => +n.toFixed(4)));
  cam.setJoystickVelocity(0, 0);
  assert.equal(cam.joystickActive, false);
  const rollBefore = cam.getState().symmetry.viewDir;
  cam.applyRoll(0.35);
  const rollAfter = cam.getState().symmetry.viewDir;
  // Rolling around screen Z must leave world viewDir nearly invariant
  const vDot = rollBefore[0] * rollAfter[0] + rollBefore[1] * rollAfter[1] + rollBefore[2] * rollAfter[2];
  assert.ok(vDot > 0.999, `Roll changed viewing ray excessively: dot=${vDot}`);

  cam.restoreViewpoint(initialVp, { durationSec: 0 });
  cam.step(0.05);
  assert.equal(cam.hasPreviousViewpoint(), true);

  return { c5: 6, c3: 10, c2: 15, vertices: 12, edges: 30 };
});

// TSFT-55: bounded orientation-only dice roll with the existing camera.
check('tsft_55_astrarium_shuffle_and_zoom', () => {
  const cam = createArcballCamera({ autoRotate: false, ambientDrift: false, pivotZ: 2 });
  cam.nudgeZoom(1.16); cam.addPan(0.15, -0.12);
  const before = cam.captureViewpoint();
  const vals = [0.13, 0.74, 0.45, 0.62]; let i = 0;
  cam.shuffleOrientation({ durationSec: 0.65, random: () => vals[i++] });
  assert.equal(cam.getState().animating, true);
  cam.step(0.1);
  const midway = cam.captureViewpoint();
  assert.notDeepEqual(midway.q, before.q);
  for (let j = 0; j < 7; j++) cam.step(0.1);
  const after = cam.captureViewpoint();
  const angle = 2 * Math.acos(Math.min(1, Math.abs(before.q.reduce((sum, x, k) => sum + x * after.q[k], 0)))) * 180 / Math.PI;
  assert.ok(angle >= 105 && angle <= 170);
  for (const k of ['zoom', 'panX', 'panY', 'pivotZ']) assert.equal(after[k], before[k]);
  assert.equal(cam.hasPreviousViewpoint(), true);
  cam.returnToPreviousViewpoint({ durationSec: 0 });
  assert.ok(Math.abs(cam.captureViewpoint().q.reduce((sum, x, k) => sum + x * before.q[k], 0)) > 0.999999);
  i = 0; cam.shuffleOrientation({ durationSec: 0, random: () => vals[i++] });
  assert.equal(cam.getState().animating, false);
  for (let j = 0; j < 50; j++) cam.nudgeZoom(1.16);
  assert.equal(cam.zoom, 4);
  for (let j = 0; j < 50; j++) cam.nudgeZoom(0.86);
  assert.equal(cam.zoom, 0.45);
  return { angle_deg: angle, camera_only: true, zoom_limits: [0.45, 4] };
});

// 8. TSFT-27 Post-Import Modification Honesty (Invalidates Stale Import Verification After Local Edits)
check('tsft_27_post_import_modification_honesty', () => {
  const src = createExhibitionState({ reducedMotion: true });
  src.snapToCenter(2);
  src.setCupolaProjection({ shift: [0.5, 0.4, 0.3], windowKind: 'BOX', windowRadius: 1.5 });
  const snap = src.exportRealizationSnapshot();

  // Case A: Verified exact import -> local sigma/cupola/foundry edit -> IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED
  const verifiedCtrl = createExhibitionState({ reducedMotion: true, spec: JSON.parse(JSON.stringify(snap)) });
  assert.equal(verifiedCtrl.getRealizationVerification().status, 'VERIFIED_EXACT_MATCH');
  assert.equal(verifiedCtrl.getRealizationVerification().verification_credit_granted, true);
  verifiedCtrl.moveSigma(TG.sigmaFromActual(0.18, -0.11), { tag: 'TSFT27_EDIT' });
  const afterEditA = verifiedCtrl.getRealizationVerification();
  assert.equal(afterEditA.status, 'IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED');
  assert.equal(afterEditA.effective_live_claim_status, 'IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED');
  assert.equal(afterEditA.verification_credit_granted, false);
  assert.equal(afterEditA.initial_import_verification.status, 'VERIFIED_EXACT_MATCH');
  assert.equal(afterEditA.modified_since_import, true);

  // Case B: Mismatched import -> local edit -> IMPORTED_MISMATCHED_THEN_LOCALLY_MODIFIED
  const mismatchSnap = JSON.parse(JSON.stringify(snap));
  mismatchSnap.identities.floor_sha256 = 'f'.repeat(64);
  const mismatchCtrl = createExhibitionState({ reducedMotion: true, spec: mismatchSnap });
  assert.equal(mismatchCtrl.getRealizationVerification().status, 'DECLARED_VS_RECONSTRUCTED_MISMATCH');
  mismatchCtrl.setCupolaProjection({ windowRadius: 1.15 });
  const afterEditB = mismatchCtrl.getRealizationVerification();
  assert.equal(afterEditB.status, 'IMPORTED_MISMATCHED_THEN_LOCALLY_MODIFIED');
  assert.equal(afterEditB.verification_credit_granted, false);
  assert.equal(afterEditB.initial_import_verification.status, 'DECLARED_VS_RECONSTRUCTED_MISMATCH');

  // Case C: Unverified import -> local edit -> IMPORTED_UNVERIFIED_THEN_LOCALLY_MODIFIED
  const unverifiedCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  assert.equal(unverifiedCtrl.getRealizationVerification().status, 'ABSENT_OR_UNVERIFIED');
  unverifiedCtrl.updateFoundryState({ geomMode: 'cuirass' });
  const afterEditC = unverifiedCtrl.getRealizationVerification();
  assert.equal(afterEditC.status, 'IMPORTED_UNVERIFIED_THEN_LOCALLY_MODIFIED');
  assert.equal(afterEditC.verification_credit_granted, false);

  return { verified_edit: afterEditA.status, mismatch_edit: afterEditB.status, unverified_edit: afterEditC.status };
});

// 9. TSFT-28, TSFT-29, TSFT-35, TSFT-37, TSFT-39, TSFT-41 Contracts
check('tsft_28_29_35_37_39_41_v5_contracts', () => {
  const quad = evaluateQuadratureReferenceCounterexample();
  assert.deepEqual(quad, { coherent_intensity: 2, incoherent_reference: 2, coherent_amplitude_upper_bound: 4 });

  const glslIssues = [
    ...auditGlslSmoothstepEdges(V3_CAUSTIC_FRAGMENT_SHADER),
    ...auditGlslSmoothstepEdges(V2_CAUSTIC_FRAGMENT_SHADER),
    ...auditGlslSmoothstepEdges(SIGNED_PSI_FRAGMENT_SHADER)
  ];
  assert.equal(glslIssues.length, 0);
  assert.deepEqual(Array.from(MATERIAL_MODES), ['swarm', 'opaline', 'mesh', 'cuirass']);
  assert.equal(DEFAULT_BODY_STATE.mirrorSymmetry, false);

  const pose = applyPosePreset(createDefaultBodyState(), 'CONTRAPPOSTO').pose;
  const fk = evaluateManikinFK(pose);
  const camR = cameraTransformMatrix(0.42, 0.08);
  const vp = { cx: 0, cy: 0, stageScale: 1, fov: 4.2 };
  for (const jId of BODY_JOINT_IDS) {
    const pt = projectWorldPoint(fk.joints[jId], camR, vp);
    const res = dragManikinJoint(pose, jId, pt.x, pt.y, { viewYaw: 0.42, viewPitch: 0.08, mirrorSymmetry: false });
    const nextFk = evaluateManikinFK(res.pose);
    for (const k of BODY_JOINT_IDS) {
      const pAfter = projectWorldPoint(nextFk.joints[k], camR, vp);
      const pBefore = projectWorldPoint(fk.joints[k], camR, vp);
      assert.ok(Math.hypot(pAfter.x - pBefore.x, pAfter.y - pBefore.y) < 1e-8);
    }
  }

  const gravDropDeltaY = {};
  for (const grav of Object.keys(GRAVITY_ENVIRONMENTS)) {
    const startPose = JSON.parse(JSON.stringify(pose));
    startPose.rootPos = [0.25, -0.35, 0.05];
    const sim = createPhysicsSimulationState(startPose);
    applyPhysicsImpulse(sim, 'rWrist', 0.02, -0.01, 0);
    assert.ok(Object.values(sim.prev).every((v) => v.every(Number.isFinite)), 'Impulse must produce finite velocities');

    let lastP = startPose;
    for (let i = 0; i < 25; i++) {
      lastP = stepBodyPhysics(sim, lastP, { gravityMode: grav, dtSec: 0.025, time: i * 0.025 });
    }
    const inv = measureBoneLengthInvariantError(evaluateManikinFK(lastP));
    assert.ok(inv.maxAbsError < 1e-12, `Gravity ${grav} stretched rigid bones (${inv.maxAbsError})`);
    assert.ok(Object.values(sim.pos).every((v) => v.every(Number.isFinite)), `Non-finite positions in ${grav}`);
    gravDropDeltaY[grav] = +(lastP.rootPos[1] - startPose.rootPos[1]).toFixed(4);
    if (grav === 'TERRESTRIAL' || grav === 'LUNAR') {
      assert.ok(gravDropDeltaY[grav] > 0.05, `${grav} must visibly drop downward under gravity (got deltaY=${gravDropDeltaY[grav]})`);
    }
    if (grav === 'POSE') {
      assert.equal(lastP.rootPos[0], startPose.rootPos[0], 'POSE mode must preserve displaced rootPos without resetting to default');
    }
  }

  return { quad, glsl_issues: 0, stationary_joints_verified: BODY_JOINT_IDS.length, gravDropDeltaY };
});

// 10. TSFT-43, TSFT-44, TSFT-45 Rendered Grab Tracking Across Cameras, Live Custody & Fixed-Dt Clock
check('tsft_43_44_45_grab_tracking_custody_and_clock_invariance', () => {
  const basePose = applyPosePreset(createDefaultBodyState(), 'ANATOMICAL_NEUTRAL').pose;
  const W = 1280, H = 800;
  const stageScale = Math.min(W, H) * 0.42;
  const vp = { cx: W * 0.5, cy: H * 0.5, stageScale, fov: 4.2 };

  // TSFT-43: Front, 3/4, Oblique Side cameras — move rWrist +100px right, -100px up for 30 updates at 1/60s under TERRESTRIAL
  const cameraErrorsPx = {};
  for (const [camName, viewYaw, viewPitch] of [
    ['front', 0.0, 0.04],
    ['threeQuarter', 0.42, 0.08],
    ['obliqueSide', 1.38, 0.06]
  ]) {
    const camR = cameraTransformMatrix(viewYaw, viewPitch);
    const sim = createPhysicsSimulationState(basePose);
    const fk0 = evaluateManikinFK(basePose);
    const p0 = projectWorldPoint(fk0.joints.rWrist, camR, vp);
    const targetPx = { x: p0.x + 100, y: p0.y - 100 };
    const normX = (targetPx.x - vp.cx) / stageScale;
    const normY = (targetPx.y - vp.cy) / stageScale;
    const depthZ = camR[6] * fk0.joints.rWrist[0] + camR[7] * fk0.joints.rWrist[1] + camR[8] * fk0.joints.rWrist[2];
    const targetWorld = [
      camR[0] * (normX / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[1] * (normY / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[2] * depthZ,
      camR[3] * (normX / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[4] * (normY / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[5] * depthZ,
      camR[6] * (normX / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[7] * (normY / (4.2 / Math.max(1.1, 4.2 - depthZ))) + camR[8] * depthZ
    ];
    let p = JSON.parse(JSON.stringify(basePose));
    const dragPin = { kind: 'JOINT', jointId: 'rWrist', depthZ, normX, normY, viewYaw, viewPitch, targetWorld };
    for (let i = 0; i < 30; i++) {
      p = stepBodyPhysics(sim, p, { gravityMode: 'TERRESTRIAL', dtSec: 1 / 120, time: i / 120, dragPin });
      p = stepBodyPhysics(sim, p, { gravityMode: 'TERRESTRIAL', dtSec: 1 / 120, time: (i + 0.5) / 120, dragPin });
    }
    const fkFinal = evaluateManikinFK(p);
    const rendered = projectWorldPoint(fkFinal.joints.rWrist, camR, vp);
    const errPx = Math.hypot(rendered.x - targetPx.x, rendered.y - targetPx.y);
    assert.ok(errPx < 2.0, `${camName} wrist tracking error=${errPx.toFixed(2)}px must be < 2px`);
    assert.ok(measureBoneLengthInvariantError(fkFinal).maxAbsError < 1e-12);
    cameraErrorsPx[camName] = +errPx.toFixed(4);
  }

  // TSFT-45: 30 / 60 / 120 Hz fixed-timestep invariance over 0.5s + stationary Weightless zero-drift
  const runAtHz = (hz) => {
    const sim = createPhysicsSimulationState(basePose);
    let p = JSON.parse(JSON.stringify(basePose));
    const FIXED = 1 / 120;
    const subPerFrame = Math.round(120 / hz);
    const frames = Math.round(0.5 * hz);
    for (let f = 0; f < frames; f++) {
      for (let s = 0; s < subPerFrame; s++) {
        p = stepBodyPhysics(sim, p, { gravityMode: 'TERRESTRIAL', dtSec: FIXED, time: (f * subPerFrame + s) * FIXED });
      }
    }
    return evaluateManikinFK(p).joints.pelvis;
  };
  const p30 = runAtHz(30), p60 = runAtHz(60), p120 = runAtHz(120);
  assert.ok(Math.hypot(p30[0] - p120[0], p30[1] - p120[1], p30[2] - p120[2]) < 1e-12);
  assert.ok(Math.hypot(p60[0] - p120[0], p60[1] - p120[1], p60[2] - p120[2]) < 1e-12);

  const wSim = createPhysicsSimulationState(basePose);
  let wPose = JSON.parse(JSON.stringify(basePose));
  for (let i = 0; i < 30; i++) wPose = stepBodyPhysics(wSim, wPose, { gravityMode: 'WEIGHTLESS', dtSec: 1 / 120, time: i / 120 });
  assert.deepEqual(evaluateManikinFK(wPose).joints.rWrist, evaluateManikinFK(basePose).joints.rWrist);

  // TSFT-44: Live provider updates exportRealizationSnapshot() without resetting state/momentum
  const ctrl = createExhibitionState({ reducedMotion: true });
  let liveSimPose = JSON.parse(JSON.stringify(basePose));
  liveSimPose.rootPos = [0.22, 0.31, -0.05];
  ctrl.setFoundryLiveProvider(() => ({ ...ctrl.state.foundryState, gravityMode: 'TERRESTRIAL', pose: liveSimPose }));
  const snap = ctrl.exportRealizationSnapshot();
  assert.equal(snap.identities.transient_dynamics_excluded, true);
  assert.deepEqual(snap.roomsState.foundry.pose.rootPos, [0.22, 0.31, -0.05]);
  const reopened = createExhibitionState({ reducedMotion: true, spec: snap });
  assert.deepEqual(reopened.state.foundryState.pose.rootPos, [0.22, 0.31, -0.05]);

  return { cameraErrorsPx, fixed_hz_invariant: true, stationary_weightless_invariant: true, live_custody_roundtrip: true };
});

// TSFT-47: mounted Foundry must not contaminate the imported baseline with its former live pose.
check('tsft_47_mounted_foundry_import_baseline', () => {
  const ctrl = createExhibitionState({ reducedMotion: true });
  const original = ctrl.exportRealizationSnapshot();
  assert.equal(original.roomsState.foundry.gravityMode, 'AETHER');
  ctrl.setRoom('foundry');
  let pose = structuredClone(original.roomsState.foundry.pose);
  pose.rootPos = [0.3, 0.1, 0];
  ctrl.setFoundryLiveProvider(() => ({ ...ctrl.state.foundryState, pose }));
  let notified = false;
  ctrl.subscribe((st, reason) => {
    if (reason !== 'SPEC_APPLIED') return;
    assert.equal(ctrl.getRealizationVerification().status, 'VERIFIED_EXACT_MATCH');
    assert.deepEqual(ctrl.exportRealizationSnapshot().roomsState.foundry.pose, original.roomsState.foundry.pose);
    pose = structuredClone(st.foundryState.pose);
    notified = true;
  });
  ctrl.applySpec(original);
  assert.equal(notified, true);
  assert.deepEqual(ctrl.exportRealizationSnapshot().roomsState.foundry.pose.rootPos, [0, 0.04, 0]);
  assert.equal(ctrl.getRealizationVerification().status, 'VERIFIED_EXACT_MATCH');
  pose.rootPos = [0.2, 0.1, 0];
  assert.equal(ctrl.getRealizationVerification().status, 'IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED');
  assert.deepEqual(ctrl.exportRealizationSnapshot().roomsState.foundry.pose.rootPos, [0.2, 0.1, 0]);
  return { mounted_import: true, subsequent_live_edit: true };
});

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
