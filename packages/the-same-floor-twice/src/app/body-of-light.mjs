/**
 * ◆ V5 · THE BODY OF LIGHT — Articulated Playground, Physics, Optics & Material Engine Barrel
 * (`wildfield.same-floor.body-of-light/v2`, `TSFT-28`–`TSFT-41`)
 */

import * as TG from '../tau-gate/index.mjs';
import {
  OPTICS,
  FIELD_MODES,
  auditGlslSmoothstepEdges,
  evaluateSignedPsiField,
  evaluateQuadratureReferenceCounterexample,
  acquirePhasonMoment
} from './body-of-light/optical-field.mjs';
import {
  RIGID_SEGMENT_LENGTHS,
  RIGID_BONE_EDGES,
  INTERACTIVE_JOINTS,
  RESONATOR_JOINTS,
  ARTICULATION_MAP,
  JOINT_LIMITS,
  DEFAULT_RIG_ANGLES,
  MANIKIN_PRESETS,
  normalizeRigPose,
  evaluateManikinFK,
  measureBoneLengthInvariantError,
  cameraTransformMatrix,
  projectWorldPoint,
  unprojectStagePoint,
  dragManikinJoint,
  translateWholeBody,
  hitTestManikinScreen,
  pickDynamicManikinAnchor,
  buildManikinSegments3D,
  buildWebGLManikinGeometry
} from './body-of-light/rig-3d.mjs';
import {
  GRAVITY_ENVIRONMENTS,
  createPhysicsSimulationState,
  syncPhysicsFromPose,
  applyPhysicsImpulse,
  stepBodyPhysics
} from './body-of-light/physics-body.mjs';
import {
  MATERIAL_MODES,
  prepareModeBuffersAndPaintOverlay
} from './body-of-light/materials.mjs';
import { createWebGLManikinRenderer } from './body-of-light/webgl-manikin.mjs';
import {
  createCoutureDynamicsState,
  resetCoutureDynamics,
  stepCoutureDynamics,
  buildCouture3DGeometry
} from './body-of-light/couture-3d.mjs';

export {
  OPTICS,
  FIELD_MODES,
  MATERIAL_MODES,
  RIGID_SEGMENT_LENGTHS,
  RIGID_BONE_EDGES,
  INTERACTIVE_JOINTS,
  RESONATOR_JOINTS,
  ARTICULATION_MAP,
  JOINT_LIMITS,
  DEFAULT_RIG_ANGLES,
  MANIKIN_PRESETS,
  GRAVITY_ENVIRONMENTS,
  auditGlslSmoothstepEdges,
  evaluateSignedPsiField,
  evaluateQuadratureReferenceCounterexample,
  acquirePhasonMoment,
  normalizeRigPose,
  evaluateManikinFK,
  measureBoneLengthInvariantError,
  cameraTransformMatrix,
  projectWorldPoint,
  unprojectStagePoint,
  dragManikinJoint,
  translateWholeBody,
  hitTestManikinScreen,
  pickDynamicManikinAnchor,
  buildManikinSegments3D,
  buildWebGLManikinGeometry,
  createPhysicsSimulationState,
  syncPhysicsFromPose,
  applyPhysicsImpulse,
  stepBodyPhysics,
  prepareModeBuffersAndPaintOverlay,
  createWebGLManikinRenderer,
  createCoutureDynamicsState,
  resetCoutureDynamics,
  stepCoutureDynamics,
  buildCouture3DGeometry
};

export const BODY_OF_LIGHT_SCHEMA = 'wildfield.same-floor.body-of-light/v2';
export const BODY_JOINT_IDS = INTERACTIVE_JOINTS;
export const RESONATOR_JOINT_IDS = RESONATOR_JOINTS;
export const POSE_PRESETS = MANIKIN_PRESETS;
export const MAX_FREE_EMITTERS = 6;

const DEFAULT_RESONATORS = Object.freeze({
  crown:   { polarity:  1, phase: 0.0,  amplitude: 1.0,  active: true },
  sternum: { polarity:  1, phase: 0.78, amplitude: 1.08, active: true },
  pelvis:  { polarity: -1, phase: 0.22, amplitude: 0.92, active: true },
  lWrist:  { polarity:  1, phase: 0.35, amplitude: 1.0,  active: true },
  rWrist:  { polarity: -1, phase: 0.35, amplitude: 1.0,  active: true },
  lAnkle:  { polarity: -1, phase: 1.10, amplitude: 0.86, active: true },
  rAnkle:  { polarity:  1, phase: 1.10, amplitude: 0.86, active: true }
});

export const DEFAULT_WARDROBE = Object.freeze({
  bodice: false,
  skirt: false,
  sleeves: false,
  diadem: false,
  trails: true,
  floorRing: true,
  choreography: true
});

export const DEFAULT_BODY_STATE = Object.freeze({
  fieldMode: 'V3_CAUSTIC',
  showManikin: true,
  coupleBodyToField: true,
  optic: 'FOLD_SEAM',
  geomMode: 'swarm',
  symmetryFold: 10,
  gain: 0.82,
  twist: 0.46,
  dispersion: 0.42,
  latticeCoupling: 0.36,
  acquisitionGain: 1.0,
  mirrorSymmetry: false, // TSFT-37: independent articulation by default!
  gravityMode: 'AETHER', // TSFT-51 native Room III; legacy regimes remain callable
  silverHold: false,     // Legacy callable flag; visitor realization uses global Rest
  viewYaw: 0.42,
  viewPitch: 0.08,
  posePreset: 'ANATOMICAL_NEUTRAL',
  pose: DEFAULT_RIG_ANGLES,
  resonators: DEFAULT_RESONATORS,
  wardrobe: DEFAULT_WARDROBE,
  emitters: Object.freeze([])
});

const LEGACY_PRESET_MAP = Object.freeze({
  STILL_VESSEL: 'ANATOMICAL_NEUTRAL',
  WINGED_OPEN: 'SPIRAL_REACH',
  DIPOLE_CANCEL: 'DIPOLE_OPEN',
  SPIRAL_ASCENT: 'SPIRAL_REACH',
  CONTRAPPOSTO: 'CONTRAPPOSTO'
});

const clampNum = (v, lo, hi, fb) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, +Number(v).toFixed(4))) : fb);

function normalizeSingleEmitter(em, idx = 0) {
  if (!em || typeof em !== 'object') return null;
  const x = clampNum(em.x, -0.95, 0.95, NaN);
  const y = clampNum(em.y, -0.95, 0.95, NaN);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const pol = (em.polarity === -1 || em.charge === -1) ? -1 : 1;
  return {
    id: typeof em.id === 'string' && em.id ? em.id : `node-${idx}`,
    x,
    y,
    polarity: pol,
    charge: pol,
    phase: clampNum(em.phase, 0, Math.PI * 2, (idx * 0.72) % (Math.PI * 2)),
    amplitude: clampNum(em.amplitude, 0.1, 1.5, 1.05),
    active: em.active !== false
  };
}

export function createDefaultBodyState() {
  return normalizeBodyState({});
}

export function normalizeBodyState(raw = {}) {
  const s = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const srcRes = (s.resonators && typeof s.resonators === 'object') ? s.resonators : {};
  const resonators = {};
  for (const id of RESONATOR_JOINTS) {
    const def = DEFAULT_RESONATORS[id];
    const rr = srcRes[id];
    resonators[id] = {
      polarity: rr?.polarity === -1 ? -1 : (rr?.polarity === 1 ? 1 : def.polarity),
      phase: clampNum(rr?.phase, 0, Math.PI * 2, def.phase),
      amplitude: clampNum(rr?.amplitude, 0, 1.5, def.amplitude),
      active: typeof rr?.active === 'boolean' ? rr.active : def.active
    };
  }

  const emitters = Array.isArray(s.emitters)
    ? s.emitters.map((em, i) => normalizeSingleEmitter(em, i)).filter(Boolean).slice(0, MAX_FREE_EMITTERS)
    : [];

  let presetKey = 'ANATOMICAL_NEUTRAL';
  if (typeof s.posePreset === 'string') {
    if (s.posePreset === 'CUSTOM' || MANIKIN_PRESETS[s.posePreset]) presetKey = s.posePreset;
    else if (LEGACY_PRESET_MAP[s.posePreset]) presetKey = LEGACY_PRESET_MAP[s.posePreset];
  }

  return {
    fieldMode: FIELD_MODES.includes(s.fieldMode) ? s.fieldMode : DEFAULT_BODY_STATE.fieldMode,
    showManikin: typeof s.showManikin === 'boolean' ? s.showManikin : DEFAULT_BODY_STATE.showManikin,
    coupleBodyToField: typeof s.coupleBodyToField === 'boolean' ? s.coupleBodyToField : DEFAULT_BODY_STATE.coupleBodyToField,
    optic: OPTICS.includes(s.optic) ? s.optic : DEFAULT_BODY_STATE.optic,
    geomMode: MATERIAL_MODES.includes(s.geomMode) ? s.geomMode : DEFAULT_BODY_STATE.geomMode,
    symmetryFold: [3, 5, 6, 10].includes(Number(s.symmetryFold)) ? Number(s.symmetryFold) : DEFAULT_BODY_STATE.symmetryFold,
    gain: clampNum(s.gain, 0.1, 1.0, DEFAULT_BODY_STATE.gain),
    twist: clampNum(s.twist, 0, 1.0, DEFAULT_BODY_STATE.twist),
    dispersion: clampNum(s.dispersion, 0, 1.0, DEFAULT_BODY_STATE.dispersion),
    latticeCoupling: clampNum(s.latticeCoupling, 0, 1.0, DEFAULT_BODY_STATE.latticeCoupling),
    acquisitionGain: clampNum(s.acquisitionGain, 0.2, 2.5, DEFAULT_BODY_STATE.acquisitionGain),
    mirrorSymmetry: typeof s.mirrorSymmetry === 'boolean' ? s.mirrorSymmetry : DEFAULT_BODY_STATE.mirrorSymmetry,
    gravityMode: (typeof s.gravityMode === 'string' && GRAVITY_ENVIRONMENTS[s.gravityMode]) ? s.gravityMode : DEFAULT_BODY_STATE.gravityMode,
    silverHold: typeof s.silverHold === 'boolean' ? s.silverHold : DEFAULT_BODY_STATE.silverHold,
    viewYaw: clampNum(s.viewYaw, -Math.PI, Math.PI, DEFAULT_BODY_STATE.viewYaw),
    viewPitch: clampNum(s.viewPitch, -0.75, 0.75, DEFAULT_BODY_STATE.viewPitch),
    posePreset: presetKey,
    pose: normalizeRigPose(s.pose),
    resonators,
    wardrobe: (() => {
      const rw = (s.wardrobe && typeof s.wardrobe === 'object') ? s.wardrobe : {};
      return {
        bodice: typeof rw.bodice === 'boolean' ? rw.bodice : DEFAULT_WARDROBE.bodice,
        skirt: typeof rw.skirt === 'boolean' ? rw.skirt : DEFAULT_WARDROBE.skirt,
        sleeves: typeof rw.sleeves === 'boolean' ? rw.sleeves : DEFAULT_WARDROBE.sleeves,
        diadem: typeof rw.diadem === 'boolean' ? rw.diadem : DEFAULT_WARDROBE.diadem,
        trails: typeof rw.trails === 'boolean' ? rw.trails : DEFAULT_WARDROBE.trails,
        floorRing: typeof rw.floorRing === 'boolean' ? rw.floorRing : DEFAULT_WARDROBE.floorRing,
        choreography: typeof rw.choreography === 'boolean' ? rw.choreography : DEFAULT_WARDROBE.choreography
      };
    })(),
    emitters
  };
}

export function applyPosePreset(bodyState, presetKey) {
  const st = normalizeBodyState(bodyState);
  const resolved = LEGACY_PRESET_MAP[presetKey] || presetKey;
  const preset = MANIKIN_PRESETS[resolved];
  if (!preset) return st;
  return normalizeBodyState({ ...st, posePreset: resolved, pose: preset.pose });
}

export function applyJointDrag(bodyState, jointId, normX, normY) {
  const st = normalizeBodyState(bodyState);
  const res = dragManikinJoint(st.pose, jointId, normX, normY, {
    viewYaw: st.viewYaw,
    viewPitch: st.viewPitch,
    mirrorSymmetry: st.mirrorSymmetry
  });
  return {
    ...res,
    state: normalizeBodyState({ ...st, posePreset: 'CUSTOM', pose: res.pose })
  };
}

export function flipResonatorPolarity(bodyState, jointId) {
  const st = normalizeBodyState(bodyState);
  if (!st.resonators[jointId]) return st;
  const nextRes = JSON.parse(JSON.stringify(st.resonators));
  nextRes[jointId].polarity = nextRes[jointId].polarity === 1 ? -1 : 1;
  nextRes[jointId].active = true;
  return normalizeBodyState({ ...st, resonators: nextRes });
}

export function toggleResonatorActive(bodyState, jointId) {
  const st = normalizeBodyState(bodyState);
  if (!st.resonators[jointId]) return st;
  const nextRes = JSON.parse(JSON.stringify(st.resonators));
  nextRes[jointId].active = !nextRes[jointId].active;
  return normalizeBodyState({ ...st, resonators: nextRes });
}

const JOINT_LABELS = Object.freeze({
  crown: 'Crown',
  neck: 'Neck',
  sternum: 'Sternum',
  waist: 'Waist',
  pelvis: 'Pelvis',
  lShoulder: 'L Shoulder',
  rShoulder: 'R Shoulder',
  lElbow: 'L Elbow',
  rElbow: 'R Elbow',
  lWrist: 'L Wrist',
  rWrist: 'R Wrist',
  lHandTip: 'L Hand',
  rHandTip: 'R Hand',
  lHip: 'L Hip',
  rHip: 'R Hip',
  lKnee: 'L Knee',
  rKnee: 'R Knee',
  lAnkle: 'L Ankle',
  rAnkle: 'R Ankle',
  lToe: 'L Foot',
  rToe: 'R Foot'
});

export function jointLabel(jointId) {
  return JOINT_LABELS[jointId] || String(jointId || '');
}

export function addFreeEmitter(bodyState, normX, normY, polarity = 1) {
  const st = normalizeBodyState(bodyState);
  if (st.emitters.length >= MAX_FREE_EMITTERS) return st;
  const idx = st.emitters.length;
  const pol = polarity === -1 ? -1 : 1;
  const next = st.emitters.concat([{
    id: `node-${Date.now()}-${idx}`,
    x: clampNum(normX, -0.95, 0.95, 0),
    y: clampNum(normY, -0.95, 0.95, 0),
    polarity: pol,
    charge: pol,
    phase: +((idx * 0.72) % (Math.PI * 2)).toFixed(4),
    amplitude: 1.05,
    active: true
  }]);
  return normalizeBodyState({ ...st, emitters: next });
}

export function moveFreeEmitter(bodyState, index, normX, normY) {
  const st = normalizeBodyState(bodyState);
  if (index < 0 || index >= st.emitters.length) return st;
  const next = st.emitters.map((em, i) => (
    i === index ? { ...em, x: clampNum(normX, -0.95, 0.95, em.x), y: clampNum(normY, -0.95, 0.95, em.y) } : em
  ));
  return normalizeBodyState({ ...st, emitters: next });
}

export function flipFreeEmitterPolarity(bodyState, index) {
  const st = normalizeBodyState(bodyState);
  if (index < 0 || index >= st.emitters.length) return st;
  const next = st.emitters.map((em, i) => {
    if (i !== index) return em;
    const pol = em.polarity === -1 ? 1 : -1;
    return { ...em, polarity: pol, charge: pol };
  });
  return normalizeBodyState({ ...st, emitters: next });
}

export function removeFreeEmitter(bodyState, index) {
  const st = normalizeBodyState(bodyState);
  if (index < 0 || index >= st.emitters.length) return st;
  const next = st.emitters.filter((_, i) => i !== index);
  return normalizeBodyState({ ...st, emitters: next });
}

export function clearFreeEmitters(bodyState) {
  const st = normalizeBodyState(bodyState);
  return normalizeBodyState({ ...st, emitters: [] });
}

export function buildHarmonicRingEmitters(bodyState = DEFAULT_BODY_STATE) {
  const st = normalizeBodyState(bodyState);
  const count = st.symmetryFold === 3 ? 3 : (st.symmetryFold === 5 ? 5 : MAX_FREE_EMITTERS);
  const radius = 0.68;
  const rot = (st.twist || 0) * Math.PI * 0.5;
  const ring = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI * 0.5 + rot;
    const pol = i % 2 === 0 ? 1 : -1;
    ring.push({
      id: `ring-${i}`,
      x: +Math.cos(a) * radius,
      y: +Math.sin(a) * radius,
      polarity: pol,
      charge: pol,
      phase: +((i * Math.PI) / count).toFixed(4),
      amplitude: 1.05,
      active: true
    });
  }
  return ring;
}

/**
 * Exact `TSFT-36` Source Projection into Normalized `stageScale` Screen Coordinates:
 * Ensures GPU optical ripple centers (`emitterInterference` / `SIGNED_PSI`) coincide to `< 0.5 px`
 * with rendered joint handles and free stage emitters across all camera angles and viewport sizes!
 */
export function extractProjectedSources3D(bodyState, fk = null) {
  const st = normalizeBodyState(bodyState);
  const resolvedFk = fk || evaluateManikinFK(st.pose);
  const camR = cameraTransformMatrix(st.viewYaw, st.viewPitch);
  const vp = { cx: 0, cy: 0, stageScale: 1, fov: 4.2 };
  const out = [];

  if (st.coupleBodyToField && st.showManikin) {
    for (const id of RESONATOR_JOINTS) {
      const pt3 = resolvedFk.joints[id];
      const rCfg = st.resonators[id];
      if (!pt3 || !rCfg || !rCfg.active) continue;
      const proj = projectWorldPoint(pt3, camR, vp);
      out.push({
        id,
        kind: 'joint',
        x: proj.x,
        y: proj.y, // stageScale Y-down normalized
        polarity: rCfg.polarity,
        phase: rCfg.phase,
        amplitude: rCfg.amplitude,
        active: true
      });
    }
  }

  for (let i = 0; i < st.emitters.length; i++) {
    const em = st.emitters[i];
    if (!em || em.active === false) continue;
    out.push({
      id: em.id,
      kind: 'emitter',
      index: i,
      x: em.x,
      y: em.y, // stageScale Y-down normalized
      polarity: em.polarity,
      phase: em.phase,
      amplitude: em.amplitude,
      active: true
    });
  }
  return out;
}

export function evaluateBodyOpticalField(bodyState, x, y, time = 0) {
  const st = normalizeBodyState(bodyState);
  const sources = extractProjectedSources3D(st);
  return evaluateSignedPsiField({
    sources,
    symmetryFold: st.symmetryFold,
    twist: st.twist,
    gain: st.gain,
    latticeCoupling: st.latticeCoupling
  }, x, y, time);
}

export function acquirePhasonFromBodyField(bodyState) {
  const st = normalizeBodyState(bodyState);
  const sources = extractProjectedSources3D(st);
  const moment = acquirePhasonMoment({
    sources,
    symmetryFold: st.symmetryFold,
    twist: st.twist,
    gain: st.gain,
    latticeCoupling: st.latticeCoupling,
    acquisitionGain: st.acquisitionGain,
    displayedGpuField: st.fieldMode
  });
  const [sx, sy] = moment.sigmaActual;
  const exactSigma = (Math.abs(sx) < 1e-8 && Math.abs(sy) < 1e-8)
    ? TG.SIGMA_CENTER
    : TG.sigmaFromActual(sx, sy);
  const [actualX, actualY] = TG.sigmaActual(exactSigma);
  const polaritySum = sources.reduce((s, x) => s + x.polarity, 0);

  return {
    ...moment,
    sigmaActual: [+actualX.toFixed(6), +actualY.toFixed(6)],
    exactSigma,
    cupolaShiftHint: [
      +(actualX * 0.42).toFixed(4),
      +(actualY * 0.42).toFixed(4),
      +((moment.metrics.amplitude_sum_suppression_ratio - 0.35) * 0.68).toFixed(4)
    ],
    metrics: {
      ...moment.metrics,
      polaritySum
    }
  };
}
