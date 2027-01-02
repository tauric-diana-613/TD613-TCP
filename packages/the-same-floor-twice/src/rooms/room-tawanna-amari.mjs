/**
 * Room III · THE BODY OF LIGHT — Articulated Sculptural Playground, Gravity Regimes & Optical Fields
 * (`wildfield.same-floor.body-of-light-room/v5`, `TSFT-28`–`TSFT-41`)
 *
 * Key upgrades over V4 / Proving Ground:
 *   - Exact `TSFT-35` Hierarchical IK + Continuous Bend-Plane Parallel Transport + Stationary Preservation (`0.000 px`)
 *   - Exact `TSFT-36` Stage-UV Registration across V3 Caustic, V2 Baseline, and Signed Ψ (zero 1.85×0.42 drift)
 *   - Exact `TSFT-37` Independent Bilateral Limb Control by default (`Mirror` toggle explicit)
 *   - Exact `TSFT-38` Pelvis/Hip Rotation vs Body-Surface Translation vs Double-Click Silver Hold + Release Drop
 *   - Exact `TSFT-39` 5 Selectable Gravity Regimes (`POSE`, `WEIGHTLESS`, `LUNAR`, `TERRESTRIAL`, `PHASON_TIDE`)
 *   - Exact `TSFT-40` Promoted Optics selector beside Pose Preset in Room III dock (no Drawer detour)
 *   - Exact `TSFT-41` Canonical material order (`39-Swarm` → `Opaline` → `Mesh` → `Cuirass`) + Z-buffered WebGL2 glass/faceted/ribbon/quanta rendering
 *   - Exact `TSFT-34` Direct Recovery Controls (`Undo`, `Clear Nodes`, `Reset Pose`, `Reset Room`)
 */

import * as TG from '../tau-gate/index.mjs';
import { createFoundryRenderer } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/foundry-renderer.mjs';
import { coutureGeometry, paintOpalineCouture } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/opaline-geometry.mjs';
import { watchInput, shuffleJewel, lightJewel } from '../app/instrument-tools.mjs';
import { REGISTERS } from '../app/state.mjs';
import { lightGuide } from './light-guide.mjs';
import { buildFoldedCuirass, paintFoldedCuirass } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/folded-cuirass.mjs';
import {
  MAX_FREE_EMITTERS,
  OPTICS,
  FIELD_MODES,
  MATERIAL_MODES,
  BODY_JOINT_IDS,
  RIGID_BONE_EDGES,
  RESONATOR_JOINT_IDS,
  POSE_PRESETS,
  GRAVITY_ENVIRONMENTS,
  DEFAULT_WARDROBE,
  DEFAULT_BODY_STATE,
  normalizeBodyState,
  applyPosePreset,
  applyJointDrag,
  flipResonatorPolarity,
  toggleResonatorActive,
  addFreeEmitter,
  moveFreeEmitter,
  flipFreeEmitterPolarity,
  removeFreeEmitter,
  clearFreeEmitters,
  buildHarmonicRingEmitters,
  evaluateManikinFK,
  measureBoneLengthInvariantError,
  cameraTransformMatrix,
  projectWorldPoint,
  unprojectStagePoint,
  translateWholeBody,
  hitTestManikinScreen,
  pickDynamicManikinAnchor,
  buildManikinSegments3D,
  buildWebGLManikinGeometry,
  createPhysicsSimulationState,
  syncPhysicsFromPose,
  stepBodyPhysics,
  createCoutureDynamicsState,
  resetCoutureDynamics,
  stepCoutureDynamics,
  buildCouture3DGeometry,
  prepareModeBuffersAndPaintOverlay,
  createWebGLManikinRenderer,
  extractProjectedSources3D,
  evaluateSignedPsiField,
  evaluateQuadratureReferenceCounterexample,
  acquirePhasonFromBodyField,
  jointLabel
} from '../app/body-of-light.mjs';
import { observeCanvasSize } from '../app/canvas-utils.mjs';
import { computePhasonicInterference } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/design-grammar.mjs';

const OPTIC_DISPLAY_LABELS = Object.freeze({
  FOLD_SEAM: 'Fold Seam',
  GRADIENT_CAUSTIC: 'Gradient Caustic',
  PHI_QUASI: 'φ-Quasi Crystal',
  D3_MOIRE: 'D3 Moire',
  ALGEDONIC: 'Algedonic',
  FOURIER: 'Fourier',
  HOLONOMY: 'Holonomy',
  COUTURE_111: 'Couture 111',
  APERTURE_SVD: 'Aperture SVD',
  FIVE_CLOCKS: 'Five Clocks',
  CONTROL_PLANES: 'Control Planes',
  LOOM_39: 'Loom 39',
  GATE_256: 'Gate 256',
  TOROID: 'Toroid',
  TWIN_WORLD: 'Twin World',
  WITNESS_EXT: 'Witness Ext'
});

const MODE_LABELS = Object.freeze({
  opaline: 'Opaline',
  swarm: '39-Swarm',
  mesh: 'Mesh',
  cuirass: 'Cuirass'
});

const FIELD_LABELS = Object.freeze({
  V3_CAUSTIC: 'V3 Caustic',
  V2_CAUSTIC: 'V2 Baseline',
  SIGNED_PSI: 'Signed Ψ'
});

// Anchor display deadlines to the presentation phase rather than the most
// recent actual paint. Fractional 16.6/16.7ms rAF timestamps must not halve
// a 60Hz renderer's frame delivery. Late callbacks skip missed deadlines.
export function isolateWristStudy(state) {
  const st=normalizeBodyState(state);
  return normalizeBodyState({...st,showManikin:true,coupleBodyToField:true,fieldMode:'SIGNED_PSI',latticeCoupling:0,emitters:[],resonators:Object.fromEntries(Object.entries(st.resonators).map(([id,r])=>[id,{...r,active:id==='lWrist'||id==='rWrist'}]))});
}
function foundryPaintDeadline(deadline,t) {
  const interval=1/60, tolerance=.00075;
  if(!Number.isFinite(deadline))return t+interval;
  if(t+tolerance<deadline)return deadline;
  return deadline+interval*(1+Math.floor(Math.max(0,t+tolerance-deadline)/interval));
}
const PASSIVE_PHYSICS_WORKER_SOURCE="const rig=(()=>{\n/**\n * ◆ V5 HIERARCHICAL RIGID 3D ARTIST MANIKIN & EXACT KINEMATIC SOLVER\n * (`wildfield.same-floor.rig-3d/v2`, `TSFT-31`, `TSFT-35`, `TSFT-37`, `TSFT-38`)\n *\n * Key upgrades over proving ground v1:\n *   - Gimbal-lock-free parent-space unit-vector parameterization for limbs, neck, spine, and pelvis:\n *     Forward & Inverse Kinematics are exact algebraic inverses. Requesting any joint to move to\n *     the screen coordinate it already occupies yields ZERO displacement (`< 1e-12 px`, `TSFT-35`).\n *   - Continuous bend-plane parallel transport keeps elbow/knee poles smooth across arbitrary drags\n *     and returns explicit reach/constraint disposition (`REACHED | DISTANCE_CLAMPED | JOINT_LIMITED`).\n *   - Mirror mode defaults OFF (`TSFT-37`); when enabled, performs true anatomical sagittal symmetry.\n *   - Separates local Pelvic Articulation (`pelvis`, `lHip`, `rHip`) from Whole-Body Surface\n *     Translation (`BODY_SURFACE` hit-test) and Hand/Foot flexion (`lHandTip`, `rHandTip`, `lToe`, `rToe`).\n */\n\nconst DEG = Math.PI / 180;\n\nconst RIGID_SEGMENT_LENGTHS = Object.freeze({\n  pelvis_waist: 0.125,\n  waist_sternum: 0.165,\n  sternum_neck: 0.165,\n  neck_crown: 0.185,\n  sternum_lShoulder: Math.hypot(-0.158, -0.115, 0),\n  sternum_rShoulder: Math.hypot(0.158, -0.115, 0),\n  lShoulder_lElbow: 0.255,\n  lElbow_lWrist: 0.235,\n  lWrist_lHandTip: 0.095,\n  rShoulder_rElbow: 0.255,\n  rElbow_rWrist: 0.235,\n  rWrist_rHandTip: 0.095,\n  pelvis_lHip: Math.hypot(-0.088, 0.028, 0),\n  pelvis_rHip: Math.hypot(0.088, 0.028, 0),\n  lHip_lKnee: 0.305,\n  lKnee_lAnkle: 0.295,\n  lAnkle_lToe: 0.105,\n  rHip_rKnee: 0.305,\n  rKnee_rAnkle: 0.295,\n  rAnkle_rToe: 0.105\n});\n\nconst RIGID_BONE_EDGES = Object.freeze([\n  ['pelvis', 'waist', RIGID_SEGMENT_LENGTHS.pelvis_waist],\n  ['waist', 'sternum', RIGID_SEGMENT_LENGTHS.waist_sternum],\n  ['sternum', 'neck', RIGID_SEGMENT_LENGTHS.sternum_neck],\n  ['neck', 'crown', RIGID_SEGMENT_LENGTHS.neck_crown],\n  ['sternum', 'lShoulder', RIGID_SEGMENT_LENGTHS.sternum_lShoulder],\n  ['sternum', 'rShoulder', RIGID_SEGMENT_LENGTHS.sternum_rShoulder],\n  ['lShoulder', 'lElbow', RIGID_SEGMENT_LENGTHS.lShoulder_lElbow],\n  ['lElbow', 'lWrist', RIGID_SEGMENT_LENGTHS.lElbow_lWrist],\n  ['lWrist', 'lHandTip', RIGID_SEGMENT_LENGTHS.lWrist_lHandTip],\n  ['rShoulder', 'rElbow', RIGID_SEGMENT_LENGTHS.rShoulder_rElbow],\n  ['rElbow', 'rWrist', RIGID_SEGMENT_LENGTHS.rElbow_rWrist],\n  ['rWrist', 'rHandTip', RIGID_SEGMENT_LENGTHS.rWrist_rHandTip],\n  ['pelvis', 'lHip', RIGID_SEGMENT_LENGTHS.pelvis_lHip],\n  ['pelvis', 'rHip', RIGID_SEGMENT_LENGTHS.pelvis_rHip],\n  ['lHip', 'lKnee', RIGID_SEGMENT_LENGTHS.lHip_lKnee],\n  ['lKnee', 'lAnkle', RIGID_SEGMENT_LENGTHS.lKnee_lAnkle],\n  ['lAnkle', 'lToe', RIGID_SEGMENT_LENGTHS.lAnkle_lToe],\n  ['rHip', 'rKnee', RIGID_SEGMENT_LENGTHS.rHip_rKnee],\n  ['rKnee', 'rAnkle', RIGID_SEGMENT_LENGTHS.rKnee_rAnkle],\n  ['rAnkle', 'rToe', RIGID_SEGMENT_LENGTHS.rAnkle_rToe]\n]);\n\nconst INTERACTIVE_JOINTS = Object.freeze([\n  'crown', 'neck', 'sternum', 'waist', 'pelvis',\n  'lShoulder', 'rShoulder', 'lElbow', 'rElbow', 'lWrist', 'rWrist', 'lHandTip', 'rHandTip',\n  'lHip', 'rHip', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe'\n]);\n\nconst RESONATOR_JOINTS = Object.freeze([\n  'crown', 'sternum', 'pelvis', 'lWrist', 'rWrist', 'lAnkle', 'rAnkle'\n]);\n\nconst ARTICULATION_MAP = Object.freeze({\n  schema: 'wildfield.same-floor.articulation-map/v2',\n  visible_3d_joint_spheres: 14, // neck, sternum collar/waist, shoulders, elbows, wrists, hips, knees, ankles\n  optical_resonator_joints: [...RESONATOR_JOINTS],\n  rotational_dofs: {\n    pelvis_orientation: '3 DOF Euler (pitch ±40°, roll ±32°, yaw ±58°) — modulated via pelvis / hip handles without translating rootPos',\n    spine_waist_thorax: '3 DOF (flexion/extension, lateral bend, axial twist) — sternum & waist articulation',\n    head_cervical: '3 DOF (nod, lateral tilt, yaw) — crown & neck handles',\n    shoulders_arms: 'Per side: 3 DOF upper-arm cone + axial swivel, 1 DOF hinge elbow (6°–148°), 1 DOF wrist flexion (lHandTip/rHandTip)',\n    hips_legs_feet: 'Per side: 3 DOF thigh cone + twist, 1 DOF forward-bending knee hinge (4°–145°), 1 DOF ankle dorsi/plantar flexion (lToe/rToe)'\n  },\n  whole_body_translation: 'Grab any non-joint body surface (torso, limbs, cranium) to translate rootPos cleanly preserving pose (`TSFT-38`)'\n});\n\nconst JOINT_LIMITS = Object.freeze({\n  pelvisPitch: [-40 * DEG, 44 * DEG],\n  pelvisRoll: [-32 * DEG, 32 * DEG],\n  pelvisYaw: [-58 * DEG, 58 * DEG],\n  spinePitch: [-28 * DEG, 44 * DEG],\n  spineRoll: [-30 * DEG, 30 * DEG],\n  spineYaw: [-45 * DEG, 45 * DEG],\n  headPitch: [-40 * DEG, 44 * DEG],\n  headRoll: [-36 * DEG, 36 * DEG],\n  headYaw: [-70 * DEG, 70 * DEG],\n  elbowFlex: [6 * DEG, 148 * DEG],\n  handFlex: [-65 * DEG, 68 * DEG],\n  kneeFlex: [4 * DEG, 145 * DEG],\n  footFlex: [-42 * DEG, 55 * DEG]\n});\n\nconst clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));\nconst add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];\nconst sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];\nconst scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];\nconst dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst cross3 = (a, b) => [\n  a[1] * b[2] - a[2] * b[1],\n  a[2] * b[0] - a[0] * b[2],\n  a[0] * b[1] - a[1] * b[0]\n];\nconst len3 = (a) => Math.hypot(a[0], a[1], a[2]);\nconst norm3 = (a, fb = [0, 1, 0]) => {\n  const l = Math.hypot(a[0], a[1], a[2]);\n  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [...fb];\n};\n\n// Column-major 3x3 rotation matrix helpers ([c0x,c0y,c0z, c1x,c1y,c1z, c2x,c2y,c2z])\nfunction matMul(a, b) {\n  return [\n    a[0] * b[0] + a[3] * b[1] + a[6] * b[2],\n    a[1] * b[0] + a[4] * b[1] + a[7] * b[2],\n    a[2] * b[0] + a[5] * b[1] + a[8] * b[2],\n    a[0] * b[3] + a[3] * b[4] + a[6] * b[5],\n    a[1] * b[3] + a[4] * b[4] + a[7] * b[5],\n    a[2] * b[3] + a[5] * b[4] + a[8] * b[5],\n    a[0] * b[6] + a[3] * b[7] + a[6] * b[8],\n    a[1] * b[6] + a[4] * b[7] + a[7] * b[8],\n    a[2] * b[6] + a[5] * b[7] + a[8] * b[8]\n  ];\n}\nfunction matTranspose(m) {\n  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];\n}\nfunction matVec(m, v) {\n  return [\n    m[0] * v[0] + m[3] * v[1] + m[6] * v[2],\n    m[1] * v[0] + m[4] * v[1] + m[7] * v[2],\n    m[2] * v[0] + m[5] * v[1] + m[8] * v[2]\n  ];\n}\nfunction rotX(a) {\n  const c = Math.cos(a), s = Math.sin(a);\n  return [1, 0, 0, 0, c, s, 0, -s, c];\n}\nfunction rotY(a) {\n  const c = Math.cos(a), s = Math.sin(a);\n  return [c, 0, -s, 0, 1, 0, s, 0, c];\n}\nfunction rotZ(a) {\n  const c = Math.cos(a), s = Math.sin(a);\n  return [c, s, 0, -s, c, 0, 0, 0, 1];\n}\nfunction rotYXZ(yaw, pitch, roll) {\n  return matMul(rotY(yaw), matMul(rotX(pitch), rotZ(roll)));\n}\n\nfunction rotFromAxisAngle(axis, angle) {\n  const u = norm3(axis, [0, 0, 1]);\n  const c = Math.cos(angle);\n  const s = Math.sin(angle);\n  const oc = 1 - c;\n  const x = u[0], y = u[1], z = u[2];\n  return [\n    c + x * x * oc,       y * x * oc + z * s,  z * x * oc - y * s,\n    x * y * oc - z * s,   c + y * y * oc,      z * y * oc + x * s,\n    x * z * oc + y * s,   y * z * oc - x * s,  c + z * z * oc\n  ];\n}\n\nfunction fromToRotation(uIn, vIn) {\n  const u = norm3(uIn);\n  const v = norm3(vIn);\n  const d = clamp(dot3(u, v), -1, 1);\n  if (d > 1 - 1e-11) return [1, 0, 0, 0, 1, 0, 0, 0, 1];\n  if (d < -1 + 1e-11) {\n    const ortho = Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1];\n    return rotFromAxisAngle(norm3(cross3(u, ortho)), Math.PI);\n  }\n  return rotFromAxisAngle(norm3(cross3(u, v)), Math.acos(d));\n}\n\nfunction clampField(v, key, fb) {\n  const [lo, hi] = JOINT_LIMITS[key];\n  const n = Number(v);\n  return Number.isFinite(n) ? clamp(n, lo, hi) : fb;\n}\n\n// Project a unit direction onto the anatomically admissible spherical box.\n// Fixed coordinates remain fixed during renormalization; repeated calls are\n// idempotent rather than gradually moving a limb against a joint limit.\nfunction clampUnitDirection(rawDir, fallback, bounds) {\n  const d=norm3(rawDir,fallback), result=[...d], fixed=[false,false,false];let limited=false;\n  for(let pass=0;pass<3;pass++){\n    let changed=false;\n    for(let i=0;i<3;i++)if(!fixed[i]){\n      const [lo,hi]=bounds[i];if(result[i]<lo-1e-12||result[i]>hi+1e-12){result[i]=clamp(result[i],lo,hi);fixed[i]=true;changed=limited=true;}}\n    if(!changed)break;\n    const remain=Math.max(0,1-result.reduce((sum,x,i)=>sum+(fixed[i]?x*x:0),0));\n    const free=Math.hypot(...d.map((x,i)=>fixed[i]?0:x));\n    if(free>1e-9){const scale=Math.sqrt(remain)/free;for(let i=0;i<3;i++)if(!fixed[i])result[i]=d[i]*scale;}\n    else {const i=fixed.findIndex(v=>!v);if(i>=0)result[i]=Math.sqrt(remain);else return {dir:norm3(fallback),limited:true};}\n  }\n  return {dir:result,limited};\n}\nfunction clampArmDirAndTrack(rawDir, sideSign) {\n  return clampUnitDirection(rawDir,[sideSign*.45,.88,.14],[sideSign>0?[-.32,1]:[-1,.32],[-1,1],[-.68,1]]);\n}\nfunction clampLegDirAndTrack(rawDir, sideSign) {\n  return clampUnitDirection(rawDir,[sideSign*.14,.98,.08],[sideSign>0?[-.32,.90]:[-.90,.32],[-.42,1],[-.60,.96]]);\n}\n\nfunction basisFromDownAndBackPole(downDir, poleHint) {\n  const y = norm3(downDir);\n  let z = sub3(poleHint, scale3(y, dot3(poleHint, y)));\n  if (len3(z) < 1e-6) {\n    const alt = Math.abs(y[2]) < 0.9 ? [0, 0, -1] : [1, 0, 0];\n    z = sub3(alt, scale3(y, dot3(alt, y)));\n  }\n  z = norm3(z);\n  const x = norm3(cross3(y, z));\n  const zOrtho = norm3(cross3(x, y));\n  return [x[0], x[1], x[2], y[0], y[1], y[2], zOrtho[0], zOrtho[1], zOrtho[2]];\n}\n\n// ---------- Canonical Presets with Exact Unit-Vector Limbs ----------\nfunction makeDefaultArm(outDeg, fwdDeg, elbowDeg, handDeg, poleVec, sideSign) {\n  const d = norm3([sideSign * Math.sin(outDeg * DEG), Math.cos(outDeg * DEG) * Math.cos(fwdDeg * DEG), Math.sin(fwdDeg * DEG)]);\n  return { upperDir: d, poleLocal: norm3(poleVec), elbowFlex: elbowDeg * DEG, handFlex: handDeg * DEG };\n}\nfunction makeDefaultLeg(abdDeg, fwdDeg, kneeDeg, footDeg, poleVec, sideSign) {\n  const d = norm3([sideSign * Math.sin(abdDeg * DEG), Math.cos(abdDeg * DEG) * Math.cos(fwdDeg * DEG), Math.sin(fwdDeg * DEG)]);\n  return { thighDir: d, poleLocal: norm3(poleVec), kneeFlex: kneeDeg * DEG, footFlex: footDeg * DEG };\n}\n\nconst DEFAULT_RIG_ANGLES = Object.freeze({\n  rootPos: Object.freeze([0, 0.04, 0]),\n  bodyQuatYaw: 0,\n  bodyQuatPitch: 0,\n  bodyQuatRoll: 0,\n  pelvisPitch: 0,\n  pelvisRoll: 0,\n  pelvisYaw: 0,\n  spinePitch: 0.03,\n  spineRoll: 0,\n  spineYaw: 0,\n  headPitch: 0.03,\n  headRoll: 0,\n  headYaw: 0,\n  lArm: makeDefaultArm(26, 10, 22, 6, [-0.3, 0.1, -0.94], -1),\n  rArm: makeDefaultArm(26, 10, 22, 6, [0.3, 0.1, -0.94], 1),\n  lLeg: makeDefaultLeg(9, 5, 10, 0, [0, 0, -1], -1),\n  rLeg: makeDefaultLeg(9, 5, 10, 0, [0, 0, -1], 1)\n});\n\nconst MANIKIN_PRESETS = Object.freeze({\n  ANATOMICAL_NEUTRAL: {\n    label: 'Anatomical Neutral',\n    pose: DEFAULT_RIG_ANGLES\n  },\n  CONTRAPPOSTO: {\n    label: 'Classical Contrapposto',\n    pose: {\n      ...DEFAULT_RIG_ANGLES,\n      rootPos: [0, 0.05, 0],\n      pelvisPitch: 5 * DEG,\n      pelvisRoll: -11 * DEG,\n      pelvisYaw: -14 * DEG,\n      spinePitch: -3 * DEG,\n      spineRoll: 12 * DEG,\n      spineYaw: 18 * DEG,\n      headPitch: 6 * DEG,\n      headRoll: -8 * DEG,\n      headYaw: -15 * DEG,\n      lArm: makeDefaultArm(20, -10, 34, 8, [-0.4, 0.1, -0.9], -1),\n      rArm: makeDefaultArm(56, 36, 76, 12, [0.45, 0.2, -0.86], 1),\n      lLeg: makeDefaultLeg(7, -11, 24, 14, [-0.15, 0, -0.98], -1),\n      rLeg: makeDefaultLeg(4, 9, 6, 0, [0.05, 0, -0.99], 1)\n    }\n  },\n  SPIRAL_REACH: {\n    label: 'Spiral Phason Reach',\n    pose: {\n      ...DEFAULT_RIG_ANGLES,\n      rootPos: [-0.02, 0.05, 0],\n      pelvisPitch: 9 * DEG,\n      pelvisRoll: 8 * DEG,\n      pelvisYaw: 24 * DEG,\n      spinePitch: 10 * DEG,\n      spineRoll: -12 * DEG,\n      spineYaw: 24 * DEG,\n      headPitch: -16 * DEG,\n      headRoll: 8 * DEG,\n      headYaw: 22 * DEG,\n      lArm: makeDefaultArm(132, 34, 28, -10, [-0.2, -0.1, -0.96], -1),\n      rArm: makeDefaultArm(44, -24, 66, 18, [0.4, 0.1, -0.9], 1),\n      lLeg: makeDefaultLeg(17, 24, 34, 16, [-0.1, 0, -0.99], -1),\n      rLeg: makeDefaultLeg(12, -20, 18, 22, [0.1, 0, -0.99], 1)\n    }\n  },\n  DIPOLE_OPEN: {\n    label: 'Dipole Corridor Extend',\n    pose: {\n      ...DEFAULT_RIG_ANGLES,\n      lArm: makeDefaultArm(76, 8, 24, 0, [-0.2, 0.1, -0.97], -1),\n      rArm: makeDefaultArm(76, 8, 24, 0, [0.2, 0.1, -0.97], 1),\n      lLeg: makeDefaultLeg(22, 4, 14, 0, [0, 0, -1], -1),\n      rLeg: makeDefaultLeg(22, 4, 14, 0, [0, 0, -1], 1)\n    }\n  },\n  KNEEL_OBSERVATION: {\n    label: 'Study Lunge & Gaze',\n    pose: {\n      ...DEFAULT_RIG_ANGLES,\n      rootPos: [0, 0.14, 0],\n      pelvisPitch: 16 * DEG,\n      pelvisRoll: -6 * DEG,\n      pelvisYaw: -30 * DEG,\n      spinePitch: 14 * DEG,\n      spineRoll: 4 * DEG,\n      spineYaw: 20 * DEG,\n      headPitch: -10 * DEG,\n      headRoll: -4 * DEG,\n      headYaw: 16 * DEG,\n      lArm: makeDefaultArm(34, 42, 82, 10, [-0.3, 0.1, -0.95], -1),\n      rArm: makeDefaultArm(62, 58, 42, -8, [0.3, 0.1, -0.95], 1),\n      lLeg: makeDefaultLeg(12, 76, 92, 8, [-0.1, 0, -0.99], -1),\n      rLeg: makeDefaultLeg(10, -24, 86, 26, [0.1, 0, -0.99], 1)\n    }\n  }\n});\n\nfunction normalizeRigPose(raw = {}) {\n  const s = (raw && typeof raw === 'object') ? raw : {};\n  const rp = Array.isArray(s.rootPos) ? s.rootPos : DEFAULT_RIG_ANGLES.rootPos;\n\n  const normArm = (rawArm, fb, sideSign) => {\n    const src = (rawArm && typeof rawArm === 'object') ? rawArm : {};\n    const uRaw = Array.isArray(src.upperDir) && src.upperDir.length === 3 ? src.upperDir : fb.upperDir;\n    const pRaw = Array.isArray(src.poleLocal) && src.poleLocal.length === 3 ? src.poleLocal : fb.poleLocal;\n    return {\n      upperDir: clampArmDirAndTrack(uRaw, sideSign).dir,\n      poleLocal: norm3(pRaw, fb.poleLocal),\n      elbowFlex: clampField(src.elbowFlex, 'elbowFlex', fb.elbowFlex),\n      handFlex: clampField(src.handFlex, 'handFlex', fb.handFlex)\n    };\n  };\n\n  const normLeg = (rawLeg, fb, sideSign) => {\n    const src = (rawLeg && typeof rawLeg === 'object') ? rawLeg : {};\n    const uRaw = Array.isArray(src.thighDir) && src.thighDir.length === 3 ? src.thighDir : fb.thighDir;\n    const pRaw = Array.isArray(src.poleLocal) && src.poleLocal.length === 3 ? src.poleLocal : fb.poleLocal;\n    return {\n      thighDir: clampLegDirAndTrack(uRaw, sideSign).dir,\n      poleLocal: norm3(pRaw, fb.poleLocal),\n      kneeFlex: clampField(src.kneeFlex, 'kneeFlex', fb.kneeFlex),\n      footFlex: clampField(src.footFlex, 'footFlex', fb.footFlex)\n    };\n  };\n\n  return {\n    rootPos: [\n      clamp(Number(rp[0]) || 0, -0.82, 0.82),\n      clamp(Number.isFinite(Number(rp[1])) ? Number(rp[1]) : 0.04, -0.78, 0.72),\n      clamp(Number(rp[2]) || 0, -1.05, 1.05)\n    ],\n    bodyQuatYaw: clamp(Number(s.bodyQuatYaw) || 0, -Math.PI, Math.PI),\n    bodyQuatPitch: clamp(Number(s.bodyQuatPitch) || 0, -Math.PI, Math.PI),\n    bodyQuatRoll: clamp(Number(s.bodyQuatRoll) || 0, -Math.PI, Math.PI),\n    pelvisPitch: clampField(s.pelvisPitch, 'pelvisPitch', 0),\n    pelvisRoll: clampField(s.pelvisRoll, 'pelvisRoll', 0),\n    pelvisYaw: clampField(s.pelvisYaw, 'pelvisYaw', 0),\n    spinePitch: clampField(s.spinePitch, 'spinePitch', DEFAULT_RIG_ANGLES.spinePitch),\n    spineRoll: clampField(s.spineRoll, 'spineRoll', 0),\n    spineYaw: clampField(s.spineYaw, 'spineYaw', 0),\n    headPitch: clampField(s.headPitch, 'headPitch', DEFAULT_RIG_ANGLES.headPitch),\n    headRoll: clampField(s.headRoll, 'headRoll', 0),\n    headYaw: clampField(s.headYaw, 'headYaw', 0),\n    lArm: normArm(s.lArm, DEFAULT_RIG_ANGLES.lArm, -1),\n    rArm: normArm(s.rArm, DEFAULT_RIG_ANGLES.rArm, 1),\n    lLeg: normLeg(s.lLeg, DEFAULT_RIG_ANGLES.lLeg, -1),\n    rLeg: normLeg(s.rLeg, DEFAULT_RIG_ANGLES.rLeg, 1)\n  };\n}\n\n/**\n * Exact Rigid Hierarchical 3D Forward Kinematics (`evaluateManikinFK`).\n */\nfunction evaluateManikinFK(rawPose = DEFAULT_RIG_ANGLES, memo = null) {\n  const pose = normalizeRigPose(rawPose);\n  const pelvisPos = [...pose.rootPos];\n  const bodyBaseR = rotYXZ(pose.bodyQuatYaw, pose.bodyQuatPitch, pose.bodyQuatRoll);\n  const pelvisR = matMul(bodyBaseR, rotYXZ(pose.pelvisYaw, pose.pelvisPitch, pose.pelvisRoll));\n\n  const waistPos = add3(pelvisPos, matVec(pelvisR, [0, -RIGID_SEGMENT_LENGTHS.pelvis_waist, 0]));\n  const spineR1 = matMul(pelvisR, rotYXZ(pose.spineYaw * 0.45, pose.spinePitch * 0.45, pose.spineRoll * 0.45));\n\n  const sternumPos = add3(waistPos, matVec(spineR1, [0, -RIGID_SEGMENT_LENGTHS.waist_sternum, 0]));\n  const thoraxR = matMul(spineR1, rotYXZ(pose.spineYaw * 0.55, pose.spinePitch * 0.55, pose.spineRoll * 0.55));\n\n  const neckPos = add3(sternumPos, matVec(thoraxR, [0, -RIGID_SEGMENT_LENGTHS.sternum_neck, 0]));\n  const lShoulderPos = add3(sternumPos, matVec(thoraxR, [-0.158, -0.115, 0]));\n  const rShoulderPos = add3(sternumPos, matVec(thoraxR, [0.158, -0.115, 0]));\n\n  const headR = matMul(thoraxR, rotYXZ(pose.headYaw, pose.headPitch, pose.headRoll));\n  const crownPos = add3(neckPos, matVec(headR, [0, -RIGID_SEGMENT_LENGTHS.neck_crown, 0]));\n\n  const lHipPos = add3(pelvisPos, matVec(pelvisR, [-0.088, 0.028, 0]));\n  const rHipPos = add3(pelvisPos, matVec(pelvisR, [0.088, 0.028, 0]));\n\n  const buildArm = (shoulderPos, armCfg) => {\n    const uWorld = norm3(matVec(thoraxR, armCfg.upperDir));\n    const poleWorld = matVec(thoraxR, armCfg.poleLocal);\n    const upperR = basisFromDownAndBackPole(uWorld, poleWorld);\n    const elbowPos = add3(shoulderPos, scale3(uWorld, RIGID_SEGMENT_LENGTHS.lShoulder_lElbow));\n\n    const foreR = matMul(upperR, rotX(armCfg.elbowFlex));\n    const foreDir = norm3(matVec(foreR, [0, 1, 0]));\n    const wristPos = add3(elbowPos, scale3(foreDir, RIGID_SEGMENT_LENGTHS.lElbow_lWrist));\n\n    const handR = matMul(foreR, rotX(armCfg.handFlex));\n    const handDir = norm3(matVec(handR, [0, 1, 0]));\n    const handTipPos = add3(wristPos, scale3(handDir, RIGID_SEGMENT_LENGTHS.lWrist_lHandTip));\n    return { elbowPos, wristPos, handTipPos, upperR, foreR, handR };\n  };\n\n  const buildLeg = (hipPos, legCfg, sideSign) => {\n    const tWorld = norm3(matVec(pelvisR, legCfg.thighDir));\n    const poleWorld = matVec(pelvisR, legCfg.poleLocal);\n    const thighR = basisFromDownAndBackPole(tWorld, poleWorld);\n    const kneePos = add3(hipPos, scale3(tWorld, RIGID_SEGMENT_LENGTHS.lHip_lKnee));\n\n    // Anatomical knee bends backward (`-Z` direction -> rotX(-kneeFlex))\n    const shinR = matMul(thighR, rotX(-legCfg.kneeFlex));\n    const shinDir = norm3(matVec(shinR, [0, 1, 0]));\n    const anklePos = add3(kneePos, scale3(shinDir, RIGID_SEGMENT_LENGTHS.lKnee_lAnkle));\n\n    const footBaseR = matMul(shinR, rotY(sideSign * 0.12));\n    const footTiltR = matMul(footBaseR, rotX(legCfg.footFlex));\n    const toeDir = norm3(matVec(footTiltR, [0, 0.28, 0.96]));\n    const toePos = add3(anklePos, scale3(toeDir, RIGID_SEGMENT_LENGTHS.lAnkle_lToe));\n    return { kneePos, anklePos, toePos, thighR, shinR, footR: footTiltR };\n  };\n\n  // Per-derivative-batch reuse only. Compare every actual normalized input,\n  // including signed zero. No tolerance, geometry approximation or global cache.\n  function limb(key, origin, parent, cfg, dir, hinge, end, build) {\n    if(!memo)return build();\n    const inputs=[...origin,...parent,...cfg[dir],...cfg.poleLocal,cfg[hinge],cfg[end]];\n    const previous=memo[key];\n    if(previous && inputs.every((v,i)=>Object.is(v,previous.inputs[i])))return previous.value;\n    const value=build();memo[key]={inputs,value};return value;\n  }\n  const la = limb('la',lShoulderPos,thoraxR,pose.lArm,'upperDir','elbowFlex','handFlex',()=>buildArm(lShoulderPos,pose.lArm));\n  const ra = limb('ra',rShoulderPos,thoraxR,pose.rArm,'upperDir','elbowFlex','handFlex',()=>buildArm(rShoulderPos,pose.rArm));\n  const ll = limb('ll',lHipPos,pelvisR,pose.lLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(lHipPos,pose.lLeg,-1));\n  const rl = limb('rl',rHipPos,pelvisR,pose.rLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(rHipPos,pose.rLeg,1));\n\n  return {\n    pose,\n    joints: {\n      pelvis: pelvisPos,\n      waist: waistPos,\n      sternum: sternumPos,\n      neck: neckPos,\n      crown: crownPos,\n      lShoulder: lShoulderPos,\n      rShoulder: rShoulderPos,\n      lElbow: la.elbowPos,\n      rElbow: ra.elbowPos,\n      lWrist: la.wristPos,\n      rWrist: ra.wristPos,\n      lHandTip: la.handTipPos,\n      rHandTip: ra.handTipPos,\n      lHip: lHipPos,\n      rHip: rHipPos,\n      lKnee: ll.kneePos,\n      rKnee: rl.kneePos,\n      lAnkle: ll.anklePos,\n      rAnkle: rl.anklePos,\n      lToe: ll.toePos,\n      rToe: rl.toePos\n    },\n    frames: {\n      bodyBase: bodyBaseR,\n      pelvis: pelvisR,\n      waist: spineR1,\n      thorax: thoraxR,\n      head: headR,\n      lUpperArm: la.upperR,\n      lForearm: la.foreR,\n      lHand: la.handR,\n      rUpperArm: ra.upperR,\n      rForearm: ra.foreR,\n      rHand: ra.handR,\n      lThigh: ll.thighR,\n      lCalf: ll.shinR,\n      lFoot: ll.footR,\n      rThigh: rl.thighR,\n      rCalf: rl.shinR,\n      rFoot: rl.footR\n    }\n  };\n}\n\nfunction measureBoneLengthInvariantError(fk) {\n  let maxErr = 0, maxRatio = 1, minRatio = 1;\n  const details = {};\n  for (const [aId, bId, expected] of RIGID_BONE_EDGES) {\n    const actual = len3(sub3(fk.joints[bId], fk.joints[aId]));\n    const err = Math.abs(actual - expected);\n    const ratio = actual / expected;\n    if (err > maxErr) maxErr = err;\n    if (ratio > maxRatio) maxRatio = ratio;\n    if (ratio < minRatio) minRatio = ratio;\n    details[`${aId}_${bId}`] = { expected: +expected.toFixed(6), actual: +actual.toFixed(6), ratio: +ratio.toFixed(6) };\n  }\n  return { maxAbsError: maxErr, maxRatio: +maxRatio.toFixed(6), minRatio: +minRatio.toFixed(6), details };\n}\n\n// ---------- 3D Camera Transform & Projections ----------\nfunction cameraTransformMatrix(viewYaw = 0, viewPitch = 0) {\n  return matMul(rotX(viewPitch), rotY(viewYaw));\n}\n\nfunction projectWorldPoint(pt3, camR, { cx, cy, stageScale, fov = 4.2 }) {\n  const v = matVec(camR, pt3);\n  const persp = fov / Math.max(1.1, fov - v[2]);\n  return { x: cx + v[0] * stageScale * persp, y: cy + v[1] * stageScale * persp, z: v[2], persp };\n}\n\nfunction unprojectStagePoint(normX, normY, currentDepthZ, camR, fov = 4.2) {\n  const persp = fov / Math.max(1.1, fov - currentDepthZ);\n  return matVec(matTranspose(camR), [normX / persp, normY / persp, currentDepthZ]);\n}\n\n// ---------- TSFT-35 Exact Continuous Stationary-Preserving 2-Bone IK ----------\nfunction solveExactArmIK(rootWorld, thoraxR, curMidWorld, curEndWorld, targetWorld, curArmCfg, sideSign) {\n  const L1 = RIGID_SEGMENT_LENGTHS.lShoulder_lElbow;\n  const L2 = RIGID_SEGMENT_LENGTHS.lElbow_lWrist;\n  const minReach = Math.hypot(L1 - L2 * Math.cos(Math.PI - JOINT_LIMITS.elbowFlex[1]), L2 * Math.sin(Math.PI - JOINT_LIMITS.elbowFlex[1])) + 0.005;\n  const maxReach = Math.hypot(L1 + L2 * Math.cos(JOINT_LIMITS.elbowFlex[0]), L2 * Math.sin(JOINT_LIMITS.elbowFlex[0])) - 0.0005;\n\n  const oldDelta = sub3(curEndWorld, rootWorld);\n  const newDelta = sub3(targetWorld, rootWorld);\n  const rawDist = len3(newDelta);\n  if (len3(sub3(targetWorld, curEndWorld)) < 1e-6) {\n    return { armCfg: { ...curArmCfg }, status: 'REACHED', distanceClamped: false, jointLimited: false };\n  }\n\n  const distanceClamped = rawDist > maxReach || rawDist < minReach;\n  const dist = clamp(rawDist, minReach, maxReach);\n  const aimDir = rawDist > 1e-7 ? scale3(newDelta, 1 / rawDist) : norm3(oldDelta);\n\n  const cosElbow = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);\n  const rawFlex = Math.PI - Math.acos(cosElbow);\n  const elbowFlex = clamp(rawFlex, JOINT_LIMITS.elbowFlex[0], JOINT_LIMITS.elbowFlex[1]);\n  const cosAlpha = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);\n  const alpha = Math.acos(cosAlpha);\n\n  // Extract CURRENT bend-plane pole smoothly transported along (oldEndDir -> newAimDir) so there is zero snap!\n  const oldAimDir = norm3(oldDelta);\n  const Rtransport = fromToRotation(oldAimDir, aimDir);\n  const oldUpperDir = norm3(sub3(curMidWorld, rootWorld));\n  let curBendVec = sub3(oldUpperDir, scale3(oldAimDir, dot3(oldUpperDir, oldAimDir)));\n  if (len3(curBendVec) < 1e-4) {\n    curBendVec = matVec(thoraxR, curArmCfg.poleLocal);\n  }\n  let bendAxis = matVec(Rtransport, curBendVec);\n  bendAxis = sub3(bendAxis, scale3(aimDir, dot3(bendAxis, aimDir)));\n  if (len3(bendAxis) < 1e-5) bendAxis = matVec(thoraxR, [sideSign * 0.3, 0.1, -0.9]);\n  bendAxis = norm3(bendAxis);\n\n  // New upper-arm direction & exact forearm bend pole (-bendAxis is elbow's +Z back pole!)\n  const upperWorld = norm3(add3(scale3(aimDir, Math.cos(alpha)), scale3(bendAxis, Math.sin(alpha))));\n  const upperLocalRaw = norm3(matVec(matTranspose(thoraxR), upperWorld));\n  const rom = clampArmDirAndTrack(upperLocalRaw, sideSign);\n\n  // Exact poleLocal orthogonalized in thorax frame so basisFromDownAndBackPole(upper, pole) places forearm ON targetWorld!\n  // Recall `foreR = upperR * rotX(+elbowFlex)`, so foreDir = cos(flex)*u + sin(flex)*(-zOrtho) -> zOrtho points AWAY from forearm bend (same side as -aimDir / +bendAxis)!\n  const poleWorldNew = norm3(sub3(upperWorld, scale3(aimDir, dot3(upperWorld, aimDir))));\n  // Wait: let's verify sign: in `basisFromDownAndBackPole`, `rotX(+flex)` rotates `+Y` (`upper`) toward `+Z` (`zOrtho`)!\n  // Check where `target` sits relative to `upperWorld`: `aimDir`! The component of `aimDir` perpendicular to `upperWorld` IS `+zOrtho`!!\n  let desiredZWorld = sub3(aimDir, scale3(upperWorld, dot3(aimDir, upperWorld)));\n  if (len3(desiredZWorld) < 1e-5) desiredZWorld = matVec(thoraxR, curArmCfg.poleLocal);\n  desiredZWorld = norm3(desiredZWorld);\n  const poleLocalNew = norm3(matVec(matTranspose(thoraxR), desiredZWorld));\n\n  return {\n    armCfg: {\n      upperDir: rom.dir,\n      poleLocal: poleLocalNew,\n      elbowFlex,\n      handFlex: curArmCfg.handFlex\n    },\n    status: distanceClamped ? 'DISTANCE_CLAMPED' : (rom.limited ? 'JOINT_LIMITED' : 'REACHED'),\n    distanceClamped,\n    jointLimited: rom.limited || Math.abs(rawFlex - elbowFlex) > 1e-5\n  };\n}\n\nfunction solveExactLegIK(rootWorld, pelvisR, curMidWorld, curEndWorld, targetWorld, curLegCfg, sideSign) {\n  const L1 = RIGID_SEGMENT_LENGTHS.lHip_lKnee;\n  const L2 = RIGID_SEGMENT_LENGTHS.lKnee_lAnkle;\n  const minReach = Math.hypot(L1 - L2 * Math.cos(Math.PI - JOINT_LIMITS.kneeFlex[1]), L2 * Math.sin(Math.PI - JOINT_LIMITS.kneeFlex[1])) + 0.005;\n  const maxReach = Math.hypot(L1 + L2 * Math.cos(JOINT_LIMITS.kneeFlex[0]), L2 * Math.sin(JOINT_LIMITS.kneeFlex[0])) - 0.0005;\n\n  const oldDelta = sub3(curEndWorld, rootWorld);\n  const newDelta = sub3(targetWorld, rootWorld);\n  const rawDist = len3(newDelta);\n  if (len3(sub3(targetWorld, curEndWorld)) < 1e-6) {\n    return { legCfg: { ...curLegCfg }, status: 'REACHED', distanceClamped: false, jointLimited: false };\n  }\n\n  const distanceClamped = rawDist > maxReach || rawDist < minReach;\n  const dist = clamp(rawDist, minReach, maxReach);\n  const aimDir = rawDist > 1e-7 ? scale3(newDelta, 1 / rawDist) : norm3(oldDelta);\n\n  const cosKnee = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);\n  const rawFlex = Math.PI - Math.acos(cosKnee);\n  const kneeFlex = clamp(rawFlex, JOINT_LIMITS.kneeFlex[0], JOINT_LIMITS.kneeFlex[1]);\n  const cosAlpha = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);\n  const alpha = Math.acos(cosAlpha);\n\n  // Continuous knee bend-plane transport (90% transported current knee plane + 10% pelvis forward anatomical pole)\n  const oldAimDir = norm3(oldDelta);\n  const Rtransport = fromToRotation(oldAimDir, aimDir);\n  const oldThighDir = norm3(sub3(curMidWorld, rootWorld));\n  let curKneeVec = sub3(oldThighDir, scale3(oldAimDir, dot3(oldThighDir, oldAimDir)));\n  const pelvisFwd = norm3(matVec(pelvisR, [0, 0, 1]));\n  if (len3(curKneeVec) < 1e-4) curKneeVec = pelvisFwd;\n  let bendAxis = add3(scale3(matVec(Rtransport, curKneeVec), 0.90), scale3(pelvisFwd, 0.10));\n  // Ensure knee never bends backwards behind pelvis coronal plane\n  if (dot3(bendAxis, pelvisFwd) < 0.05) bendAxis = pelvisFwd;\n  bendAxis = sub3(bendAxis, scale3(aimDir, dot3(bendAxis, aimDir)));\n  if (len3(bendAxis) < 1e-5) bendAxis = matVec(pelvisR, [sideSign * 0.15, 0.1, 1]);\n  bendAxis = norm3(bendAxis);\n\n  const thighWorld = norm3(add3(scale3(aimDir, Math.cos(alpha)), scale3(bendAxis, Math.sin(alpha))));\n  const thighLocalRaw = norm3(matVec(matTranspose(pelvisR), thighWorld));\n  const rom = clampLegDirAndTrack(thighLocalRaw, sideSign);\n\n  // Because shin rotates by rotX(-kneeFlex) around X, +Y moves toward -Z; hence zOrtho must point AWAY from (aimDir perp thighWorld)\n  let desiredNegZWorld = sub3(aimDir, scale3(thighWorld, dot3(aimDir, thighWorld)));\n  if (len3(desiredNegZWorld) < 1e-5) desiredNegZWorld = scale3(matVec(pelvisR, [0, 0, 1]), -1);\n  const desiredZWorld = norm3(scale3(desiredNegZWorld, -1));\n  const poleLocalNew = norm3(matVec(matTranspose(pelvisR), desiredZWorld));\n\n  return {\n    legCfg: {\n      thighDir: rom.dir,\n      poleLocal: poleLocalNew,\n      kneeFlex,\n      footFlex: curLegCfg.footFlex\n    },\n    status: distanceClamped ? 'DISTANCE_CLAMPED' : (rom.limited ? 'JOINT_LIMITED' : 'REACHED'),\n    distanceClamped,\n    jointLimited: rom.limited || Math.abs(rawFlex - kneeFlex) > 1e-5\n  };\n}\n\nfunction mirrorArmCfg(src) {\n  return {\n    upperDir: [-src.upperDir[0], src.upperDir[1], src.upperDir[2]],\n    poleLocal: [-src.poleLocal[0], src.poleLocal[1], src.poleLocal[2]],\n    elbowFlex: src.elbowFlex,\n    handFlex: src.handFlex\n  };\n}\nfunction mirrorLegCfg(src) {\n  return {\n    thighDir: [-src.thighDir[0], src.thighDir[1], src.thighDir[2]],\n    poleLocal: [-src.poleLocal[0], src.poleLocal[1], src.poleLocal[2]],\n    kneeFlex: src.kneeFlex,\n    footFlex: src.footFlex\n  };\n}\n\n/**\n * Computes Euler pitch/roll/yaw approximation from a small delta alignment matrix cleanly bounded inside limits.\n */\nfunction rotateLocalEulerDelta(curPitch, curRoll, curYaw, frameR, curVecWorld, targetVecWorld, keyPrefix) {\n  const curLoc = norm3(matVec(matTranspose(frameR), curVecWorld));\n  const tgtLoc = norm3(matVec(matTranspose(frameR), targetVecWorld));\n  if (len3(sub3(tgtLoc, curLoc)) < 1e-6) {\n    return { pitch: curPitch, roll: curRoll, yaw: curYaw, limited: false };\n  }\n  const axis = cross3(curLoc, tgtLoc);\n  const dAngle = Math.asin(clamp(len3(axis), -1, 1));\n  if (dAngle < 1e-7) return { pitch: curPitch, roll: curRoll, yaw: curYaw, limited: false };\n  const ax = norm3(axis);\n  const nPitch = curPitch + ax[0] * dAngle;\n  const nYaw = curYaw + ax[1] * dAngle;\n  const nRoll = curRoll + ax[2] * dAngle;\n  const cPitch = clampField(nPitch, `${keyPrefix}Pitch`, curPitch);\n  const cRoll = clampField(nRoll, `${keyPrefix}Roll`, curRoll);\n  const cYaw = clampField(nYaw, `${keyPrefix}Yaw`, curYaw);\n  return {\n    pitch: cPitch,\n    roll: cRoll,\n    yaw: cYaw,\n    limited: (cPitch !== nPitch || cRoll !== nRoll || cYaw !== nYaw)\n  };\n}\n\n/**\n * Exact Whole-Body Translation (`TSFT-38`), preserving ALL composed angles identically.\n */\nfunction translateWholeBody(rawPose, targetNormX, targetNormY, grabOffsetWorld = [0, 0, 0], { viewYaw = 0, viewPitch = 0 } = {}) {\n  const pose = normalizeRigPose(rawPose);\n  const camR = cameraTransformMatrix(viewYaw, viewPitch);\n  const curView = matVec(camR, pose.rootPos);\n  const worldAtCursor = unprojectStagePoint(targetNormX, targetNormY, curView[2], camR);\n  pose.rootPos = [\n    clamp(worldAtCursor[0] - grabOffsetWorld[0], -0.82, 0.82),\n    clamp(worldAtCursor[1] - grabOffsetWorld[1], -0.78, 0.72),\n    pose.rootPos[2]\n  ];\n  return normalizeRigPose(pose);\n}\n\n/**\n * Rehabilitated Hierarchical Joint Drag (`TSFT-35`, `TSFT-37`, `TSFT-38`):\n *   - Stationary targets (`dist < 1e-5`) move `0.000 px`.\n *   - `pelvis` / `lHip` / `rHip` articulate local pelvic rotation/tilt without translating rootPos!\n *   - Mirror mode defaults OFF; when enabled, performs genuine sagittal anatomical mirror.\n */\nfunction dragManikinJoint(rawPose, jointId, normX, normY, {\n  viewYaw = 0,\n  viewPitch = 0,\n  mirrorSymmetry = false\n} = {}) {\n  const pose = normalizeRigPose(rawPose);\n  const fk = evaluateManikinFK(pose);\n  const curPt = fk.joints[jointId];\n  if (!curPt) return { pose, reachable: true, status: 'REACHED', residualWorld: 0 };\n\n  const camR = cameraTransformMatrix(viewYaw, viewPitch);\n  const curView = matVec(camR, curPt);\n  const targetWorld = unprojectStagePoint(normX, normY, curView[2], camR);\n  const moveDelta = len3(sub3(targetWorld, curPt));\n\n  // Stationary-target preservation guard (`TSFT-35`): zero displacement when target === current joint\n  if (moveDelta < 1e-5) {\n    return { pose, reachable: true, status: 'REACHED', distanceClamped: false, jointLimited: false, residualWorld: 0 };\n  }\n\n  let status = 'REACHED';\n  let distanceClamped = false;\n  let jointLimited = false;\n\n  if (jointId === 'pelvis' || jointId === 'lHip' || jointId === 'rHip') {\n    // TSFT-38: Pelvis & Hip sockets articulate pelvic tilt/pitch/yaw relative to pelvis center!\n    const pivot = fk.joints.pelvis;\n    const refVec = jointId === 'pelvis'\n      ? sub3(fk.joints.sternum, pivot)\n      : sub3(curPt, pivot);\n    const tgtVec = jointId === 'pelvis'\n      ? sub3(targetWorld, add3(pivot, scale3(sub3(pivot, fk.joints.sternum), 0.1))) // intuitive drag upward tilts hips cleanly\n      : sub3(targetWorld, pivot);\n\n    if (jointId === 'pelvis') {\n      // Intuitive tilt: pulling pelvis handle right/left/forward-back rolls & pitches pelvis smoothly\n      const dLocal = matVec(matTranspose(fk.frames.bodyBase), sub3(targetWorld, curPt));\n      const nextRoll = pose.pelvisRoll + dLocal[0] * 2.2;\n      const nextPitch = pose.pelvisPitch + dLocal[1] * 2.2;\n      pose.pelvisRoll = clampField(nextRoll, 'pelvisRoll', pose.pelvisRoll);\n      pose.pelvisPitch = clampField(nextPitch, 'pelvisPitch', pose.pelvisPitch);\n      jointLimited = pose.pelvisRoll !== nextRoll || pose.pelvisPitch !== nextPitch;\n    } else {\n      const sol = rotateLocalEulerDelta(pose.pelvisPitch, pose.pelvisRoll, pose.pelvisYaw, fk.frames.bodyBase, refVec, tgtVec, 'pelvis');\n      pose.pelvisPitch = sol.pitch;\n      pose.pelvisRoll = sol.roll;\n      pose.pelvisYaw = sol.yaw;\n      jointLimited = sol.limited;\n    }\n    if (jointLimited) status = 'JOINT_LIMITED';\n  } else if (jointId === 'lWrist' || jointId === 'rWrist') {\n    const isL = jointId === 'lWrist';\n    const side = isL ? -1 : 1;\n    const armKey = isL ? 'lArm' : 'rArm';\n    const shPos = isL ? fk.joints.lShoulder : fk.joints.rShoulder;\n    const elPos = isL ? fk.joints.lElbow : fk.joints.rElbow;\n    const sol = solveExactArmIK(shPos, fk.frames.thorax, elPos, curPt, targetWorld, pose[armKey], side);\n    pose[armKey] = sol.armCfg;\n    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'] = mirrorArmCfg(sol.armCfg);\n    status = sol.status;\n    distanceClamped = sol.distanceClamped;\n    jointLimited = sol.jointLimited;\n  } else if (jointId === 'lElbow' || jointId === 'rElbow') {\n    const isL = jointId === 'lElbow';\n    const side = isL ? -1 : 1;\n    const armKey = isL ? 'lArm' : 'rArm';\n    const shPos = isL ? fk.joints.lShoulder : fk.joints.rShoulder;\n    const localAim = norm3(matVec(matTranspose(fk.frames.thorax), sub3(targetWorld, shPos)));\n    const rom = clampArmDirAndTrack(localAim, side);\n    const Rdelta = fromToRotation(pose[armKey].upperDir, rom.dir);\n    pose[armKey] = {\n      ...pose[armKey],\n      upperDir: rom.dir,\n      poleLocal: norm3(matVec(Rdelta, pose[armKey].poleLocal))\n    };\n    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'] = mirrorArmCfg(pose[armKey]);\n    jointLimited = rom.limited;\n    status = rom.limited ? 'JOINT_LIMITED' : 'REACHED';\n  } else if (jointId === 'lHandTip' || jointId === 'rHandTip') {\n    const isL = jointId === 'lHandTip';\n    const armKey = isL ? 'lArm' : 'rArm';\n    const foreR = isL ? fk.frames.lForearm : fk.frames.rForearm;\n    const wristPos = isL ? fk.joints.lWrist : fk.joints.rWrist;\n    const localAim = norm3(matVec(matTranspose(foreR), sub3(targetWorld, wristPos)));\n    const rawFlex = Math.atan2(localAim[2], Math.max(0.05, localAim[1]));\n    const clampedFlex = clampField(rawFlex, 'handFlex', pose[armKey].handFlex);\n    pose[armKey] = { ...pose[armKey], handFlex: clampedFlex };\n    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'].handFlex = clampedFlex;\n    jointLimited = rawFlex !== clampedFlex;\n    status = jointLimited ? 'JOINT_LIMITED' : 'REACHED';\n  } else if (jointId === 'lAnkle' || jointId === 'rAnkle') {\n    const isL = jointId === 'lAnkle';\n    const side = isL ? -1 : 1;\n    const legKey = isL ? 'lLeg' : 'rLeg';\n    const hipPos = isL ? fk.joints.lHip : fk.joints.rHip;\n    const knPos = isL ? fk.joints.lKnee : fk.joints.rKnee;\n    const sol = solveExactLegIK(hipPos, fk.frames.pelvis, knPos, curPt, targetWorld, pose[legKey], side);\n    pose[legKey] = sol.legCfg;\n    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'] = mirrorLegCfg(sol.legCfg);\n    status = sol.status;\n    distanceClamped = sol.distanceClamped;\n    jointLimited = sol.jointLimited;\n  } else if (jointId === 'lKnee' || jointId === 'rKnee') {\n    const isL = jointId === 'lKnee';\n    const side = isL ? -1 : 1;\n    const legKey = isL ? 'lLeg' : 'rLeg';\n    const hipPos = isL ? fk.joints.lHip : fk.joints.rHip;\n    const localAim = norm3(matVec(matTranspose(fk.frames.pelvis), sub3(targetWorld, hipPos)));\n    const rom = clampLegDirAndTrack(localAim, side);\n    const Rdelta = fromToRotation(pose[legKey].thighDir, rom.dir);\n    pose[legKey] = {\n      ...pose[legKey],\n      thighDir: rom.dir,\n      poleLocal: norm3(matVec(Rdelta, pose[legKey].poleLocal))\n    };\n    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'] = mirrorLegCfg(pose[legKey]);\n    jointLimited = rom.limited;\n    status = rom.limited ? 'JOINT_LIMITED' : 'REACHED';\n  } else if (jointId === 'lToe' || jointId === 'rToe') {\n    const isL = jointId === 'lToe';\n    const legKey = isL ? 'lLeg' : 'rLeg';\n    const shinR = isL ? fk.frames.lCalf : fk.frames.rCalf;\n    const anklePos = isL ? fk.joints.lAnkle : fk.joints.rAnkle;\n    const localAim = norm3(matVec(matTranspose(shinR), sub3(targetWorld, anklePos)));\n    const rawFlex = Math.atan2(localAim[1] - 0.28, Math.max(0.05, localAim[2]));\n    const clampedFlex = clampField(rawFlex, 'footFlex', pose[legKey].footFlex);\n    pose[legKey] = { ...pose[legKey], footFlex: clampedFlex };\n    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'].footFlex = clampedFlex;\n    jointLimited = rawFlex !== clampedFlex;\n    status = jointLimited ? 'JOINT_LIMITED' : 'REACHED';\n  } else if (jointId === 'crown' || jointId === 'neck') {\n    const pivot = jointId === 'crown' ? fk.joints.neck : fk.joints.sternum;\n    const curV = sub3(curPt, pivot);\n    const tgtV = sub3(targetWorld, pivot);\n    if (jointId === 'crown') {\n      const sol = rotateLocalEulerDelta(pose.headPitch, pose.headRoll, pose.headYaw, fk.frames.thorax, curV, tgtV, 'head');\n      pose.headPitch = sol.pitch; pose.headRoll = sol.roll; pose.headYaw = sol.yaw;\n      jointLimited = sol.limited;\n    } else {\n      const sol = rotateLocalEulerDelta(pose.spinePitch, pose.spineRoll, pose.spineYaw, fk.frames.pelvis, curV, tgtV, 'spine');\n      pose.spinePitch = sol.pitch; pose.spineRoll = sol.roll; pose.spineYaw = sol.yaw;\n      jointLimited = sol.limited;\n    }\n    if (jointLimited) status = 'JOINT_LIMITED';\n  } else if (jointId === 'sternum' || jointId === 'waist' || jointId === 'lShoulder' || jointId === 'rShoulder') {\n    const pivot = fk.joints.pelvis;\n    const curV = sub3(curPt, pivot);\n    const tgtV = sub3(targetWorld, pivot);\n    const sol = rotateLocalEulerDelta(pose.spinePitch, pose.spineRoll, pose.spineYaw, fk.frames.pelvis, curV, tgtV, 'spine');\n    pose.spinePitch = sol.pitch; pose.spineRoll = sol.roll; pose.spineYaw = sol.yaw;\n    jointLimited = sol.limited;\n    if (jointLimited) status = 'JOINT_LIMITED';\n  }\n\n  const nextPose = normalizeRigPose(pose);\n  const nextFk = evaluateManikinFK(nextPose);\n  const residualWorld = len3(sub3(nextFk.joints[jointId], targetWorld));\n\n  return {\n    pose: nextPose,\n    reachable: !distanceClamped,\n    status,\n    distanceClamped,\n    jointLimited,\n    residualWorld\n  };\n}\n\n// ---------- 3D Screen Capsule Surface Hit-Testing (`TSFT-38`) ----------\nfunction distSqPointSegment2D(px, py, ax, ay, bx, by) {\n  const vx = bx - ax, vy = by - ay;\n  const len2 = vx * vx + vy * vy;\n  if (len2 < 1e-6) return (px - ax) ** 2 + (py - ay) ** 2;\n  const t = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);\n  return (px - (ax + t * vx)) ** 2 + (py - (ay + t * vy)) ** 2;\n}\n\n/**\n * Classifies pointer hit cleanly against interactive joints vs non-joint body surface (`BODY_SURFACE`) vs empty stage.\n */\nfunction hitTestManikinScreen(fk, sx, sy, { viewYaw = 0, viewPitch = 0, width = 960, height = 640 } = {}) {\n  const camR = cameraTransformMatrix(viewYaw, viewPitch);\n  const cx = width * 0.5;\n  const cy = height * 0.5;\n  const stageScale = Math.min(width, height) * 0.42;\n  const vp = { cx, cy, stageScale, fov: 4.2 };\n\n  const j2d = {};\n  for (const [id, pt] of Object.entries(fk.joints)) j2d[id] = projectWorldPoint(pt, camR, vp);\n\n  // 1. Check draggable joint handles first (balanced radius so limb & torso surfaces remain easy to grab)\n  let bestJoint = null;\n  let bestD2 = 14 * 14;\n  for (const id of INTERACTIVE_JOINTS) {\n    const p = j2d[id];\n    const isTiny = id === 'lHandTip' || id === 'rHandTip' || id === 'lToe' || id === 'rToe' || id === 'waist' || id === 'neck' || id === 'sternum';\n    const r = isTiny ? 10 : 13;\n    const d2 = (p.x - sx) ** 2 + (p.y - sy) ** 2;\n    if (d2 <= r * r && d2 < bestD2) {\n      bestD2 = d2;\n      bestJoint = id;\n    }\n  }\n  if (bestJoint) return { kind: 'JOINT', jointId: bestJoint, jointPx: j2d[bestJoint] };\n\n  // 2. Check sculptural 3D body surface capsules (torso, pelvis, cranium, arms, legs)\n  const capsules = [\n    ['sternum', 'neck', 0.145],\n    ['pelvis', 'sternum', 0.115],\n    ['neck', 'crown', 0.082],\n    ['lShoulder', 'lElbow', 0.056],\n    ['rShoulder', 'rElbow', 0.056],\n    ['lElbow', 'lWrist', 0.044],\n    ['rElbow', 'rWrist', 0.044],\n    ['lHip', 'lKnee', 0.072],\n    ['rHip', 'rKnee', 0.072],\n    ['lKnee', 'lAnkle', 0.055],\n    ['rKnee', 'rAnkle', 0.055]\n  ];\n  for (const [aId, bId, rad] of capsules) {\n    const a = j2d[aId], b = j2d[bId];\n    const rx = rad * stageScale * ((a.persp + b.persp) * 0.5);\n    if (distSqPointSegment2D(sx, sy, a.x, a.y, b.x, b.y) <= rx * rx) {\n      return { kind: 'BODY_SURFACE', segment: [aId, bId] };\n    }\n  }\n\n  return { kind: 'NONE' };\n}\n\n// TSFT-48: select a material point on the frontmost visible anatomical surface.\n// Mesh-triangle depth is perspective-correct; the resulting local anchor follows\n// its particular rigid link, including the off-axis surface offset.\nfunction pickDynamicManikinAnchor(fk, sx, sy, options = {}) {\n  const {viewYaw=0,viewPitch=0,width=960,height=640,hitRadius=8}=options;\n  const mesh=buildManikinSegments3D(fk,{viewYaw,viewPitch,width,height});\n  const {camR,vp}=mesh;\n  const jointFrames={pelvis:'pelvis',waist:'waist',sternum:'thorax',neck:'head',crown:'head',\n    lShoulder:'lUpperArm',rShoulder:'rUpperArm',lElbow:'lForearm',rElbow:'rForearm',\n    lWrist:'lHand',rWrist:'rHand',lHandTip:'lHand',rHandTip:'rHand',\n    lHip:'lThigh',rHip:'rThigh',lKnee:'lCalf',rKnee:'rCalf',lAnkle:'lFoot',rAnkle:'rFoot',lToe:'lFoot',rToe:'rFoot'};\n  const parts={cranium:['head','neck'],neck:['head','neck'],thorax:['thorax','sternum'],waist:['waist','pelvis'],pelvis:['pelvis','pelvis']};\n  for(const side of ['l','r'])for(const [part,j] of [['UpperArm','Shoulder'],['Forearm','Elbow'],['Hand','Wrist'],['Thigh','Hip'],['Calf','Knee'],['Foot','Ankle']])parts[side+part]=[side+part,side+j];\n  let best=null;\n  const tri=(a,b,c,part)=>{\n    const d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(d)<1e-9)return;\n    const u=((b.y-c.y)*(sx-c.x)+(c.x-b.x)*(sy-c.y))/d;\n    const v=((c.y-a.y)*(sx-c.x)+(a.x-c.x)*(sy-c.y))/d,w=1-u-v;\n    if(Math.min(u,v,w)<-1e-6)return;\n    const k=[u/(vp.fov-a.z),v/(vp.fov-b.z),w/(vp.fov-c.z)];\n    const z=(k[0]*a.z+k[1]*b.z+k[2]*c.z)/(k[0]+k[1]+k[2]);\n    if(!best||z>best.depthZ)best={kind:'BODY_SURFACE',partId:part,depthZ:z};\n  };\n  for(const [part,rings,_sides,m,o,sign,_kind,profile] of manikinSegmentSpecs(fk)){const n=22,g=makeRingVerts(rings,n,m,o,camR,vp,sign,profile).ringVertsView;\n    for(let r=0;r<g.length-1;r++)for(let k=0;k<n;k++){const j=(k+1)%n;tri(g[r][k],g[r+1][k],g[r+1][j],part);tri(g[r][k],g[r+1][j],g[r][j],part);}\n    for(const ring of [g[0],g[g.length-1]])for(let k=1;k<n-1;k++)tri(ring[0],ring[k],ring[k+1],part);\n  }\n  // Explicit visible joint handles remain selectable (within a small radius).\n  let joint=null,jdist=Infinity;\n  for(const id of INTERACTIVE_JOINTS){const p=mesh.joints2D[id],d=Math.hypot(sx-p.x,sy-p.y);\n    if(d<=hitRadius&&d<jdist&&(!best||p.z>=best.depthZ-.075)){joint=id;jdist=d;}}\n  let frame,anchorJoint;\n  if(joint){frame=jointFrames[joint];anchorJoint=joint;best={kind:'JOINT',jointId:joint,depthZ:mesh.joints2D[joint].z};}\n  else if(best){[frame,anchorJoint]=parts[best.partId];best.jointId=anchorJoint;}\n  else return {kind:'NONE'};\n  const world=unprojectStagePoint((sx-vp.cx)/vp.stageScale,(sy-vp.cy)/vp.stageScale,best.depthZ,camR,vp.fov);\n  return {...best,frame,anchorJoint,localAnchor:matVec(matTranspose(fk.frames[frame]),sub3(world,fk.joints[anchorJoint])),targetWorld:world};\n}\n\n// ---------- High-Res Closed 3D Anatomical Mesh + Surface Segment Extraction ----------\nfunction makeRingVerts(rings, segSides, segMat, origin3, camR, vp, ySign, profileFn) {\n  const ringVertsWorld = [], ringVertsView = [];\n  for (let r = 0; r < rings.length; r++) {\n    const { y, rx, rz, ox = 0, oz = 0 } = rings[r];\n    const u = r / Math.max(1, rings.length - 1);\n    const rw = [], rv = [];\n    for (let s = 0; s < segSides; s++) {\n      const th = (s / segSides) * Math.PI * 2;\n      const mod = profileFn ? profileFn(u, th, rx, rz, ox, oz) : { rx, rz, ox, oz };\n      const lx = mod.ox + Math.cos(th) * mod.rx;\n      const ly = y * ySign;\n      const lz = mod.oz + Math.sin(th) * mod.rz;\n      const wPt = add3(origin3, matVec(segMat, [lx, ly, lz]));\n      const vPt = matVec(camR, wPt);\n      const proj = projectWorldPoint(wPt, camR, vp);\n      rw.push(wPt);\n      rv.push({ ...proj, vx: vPt[0], vy: vPt[1], vz: vPt[2] });\n    }\n    ringVertsWorld.push(rw);\n    ringVertsView.push(rv);\n  }\n  return { ringVertsWorld, ringVertsView };\n}\n\n// Shared geometry specification for the exact rendering and contact surfaces.\nfunction manikinSegmentSpecs(fk) {\n  const fDirL = basisFromDownAndBackPole(matVec(fk.frames.lFoot, [0, 0.30, 0.95]), matVec(fk.frames.lFoot, [0, -1, 0]));\n  const fDirR = basisFromDownAndBackPole(matVec(fk.frames.rFoot, [0, 0.30, 0.95]), matVec(fk.frames.rFoot, [0, -1, 0]));\n\n  return [\n    ['cranium', [\n      { y: 0.015, rx: 0.024, rz: 0.028, oz: 0.008 },\n      { y: 0.044, rx: 0.045, rz: 0.056, oz: 0.017 },\n      { y: 0.090, rx: 0.059, rz: 0.070, oz: 0.013 },\n      { y: 0.135, rx: 0.063, rz: 0.072, oz: 0.006 },\n      { y: 0.169, rx: 0.048, rz: 0.055, oz: -0.003 },\n      { y: 0.187, rx: 0.016, rz: 0.018, oz: -0.006 }\n    ], 16, fk.frames.head, fk.joints.neck, -1, 2, (u, th, rx, rz, ox, oz) => {\n      const fwd = Math.max(0, Math.sin(th));\n      const noseBump = (u > 0.25 && u < 0.65) ? Math.pow(fwd, 5.0) * 0.016 : 0;\n      const eyeHollow = (u > 0.45 && u < 0.62) ? Math.pow(Math.max(0, Math.sin(th) * 0.8), 3) * 0.005 * Math.cos(th * 4) : 0;\n      return { rx, rz: rz + noseBump - eyeHollow, ox, oz };\n    }],\n    ['neck', [\n      { y: -0.02, rx: 0.039, rz: 0.038 },\n      { y: 0.030, rx: 0.033, rz: 0.033 },\n      { y: 0.085, rx: 0.031, rz: 0.031 }\n    ], 14, fk.frames.head, add3(fk.joints.neck, scale3(sub3(fk.joints.sternum, fk.joints.neck), 0.30)), -1, 0, null],\n    ['thorax', [\n      { y: -0.145, rx: 0.088, rz: 0.060 },\n      { y: -0.065, rx: 0.110, rz: 0.072, oz: 0.005 },\n      { y: 0.015, rx: 0.132, rz: 0.084, oz: 0.008 },\n      { y: 0.095, rx: 0.152, rz: 0.086, oz: 0.005 },\n      { y: 0.148, rx: 0.118, rz: 0.066 }\n    ], 18, fk.frames.thorax, fk.joints.sternum, -1, 0, (u, th, rx, rz, ox, oz) => {\n      const chest = (u > 0.35 && u < 0.82 && Math.sin(th) > 0)\n        ? Math.pow(Math.sin(th), 1.5) * (1 - 0.38 * Math.exp(-Math.pow(Math.cos(th) * 3.5, 2))) * 0.016\n        : 0;\n      return { rx, rz: rz + chest, ox, oz };\n    }],\n    ['waist', [\n      { y: 0.010, rx: 0.094, rz: 0.062 },\n      { y: 0.082, rx: 0.076, rz: 0.054 },\n      { y: 0.152, rx: 0.088, rz: 0.060 }\n    ], 14, fk.frames.waist, fk.joints.pelvis, -1, 0, null],\n    ['pelvis', [\n      { y: -0.044, rx: 0.108, rz: 0.068 },\n      { y: 0.005, rx: 0.116, rz: 0.072 },\n      { y: 0.048, rx: 0.094, rz: 0.060 },\n      { y: 0.076, rx: 0.042, rz: 0.044 }\n    ], 16, fk.frames.pelvis, fk.joints.pelvis, 1, 0, null],\n    ['lUpperArm', [\n      { y: 0.010, rx: 0.045, rz: 0.045 },\n      { y: 0.088, rx: 0.048, rz: 0.046 },\n      { y: 0.185, rx: 0.036, rz: 0.036 },\n      { y: 0.248, rx: 0.029, rz: 0.029 }\n    ], 14, fk.frames.lUpperArm, fk.joints.lShoulder, 1, 0, null],\n    ['rUpperArm', [\n      { y: 0.010, rx: 0.045, rz: 0.045 },\n      { y: 0.088, rx: 0.048, rz: 0.046 },\n      { y: 0.185, rx: 0.036, rz: 0.036 },\n      { y: 0.248, rx: 0.029, rz: 0.029 }\n    ], 14, fk.frames.rUpperArm, fk.joints.rShoulder, 1, 0, null],\n    ['lForearm', [\n      { y: 0.008, rx: 0.031, rz: 0.031 },\n      { y: 0.075, rx: 0.036, rz: 0.034 },\n      { y: 0.172, rx: 0.024, rz: 0.022 },\n      { y: 0.228, rx: 0.020, rz: 0.017 }\n    ], 14, fk.frames.lForearm, fk.joints.lElbow, 1, 0, null],\n    ['rForearm', [\n      { y: 0.008, rx: 0.031, rz: 0.031 },\n      { y: 0.075, rx: 0.036, rz: 0.034 },\n      { y: 0.172, rx: 0.024, rz: 0.022 },\n      { y: 0.228, rx: 0.020, rz: 0.017 }\n    ], 14, fk.frames.rForearm, fk.joints.rElbow, 1, 0, null],\n    ['lHand', [\n      { y: 0.0, rx: 0.021, rz: 0.012 },\n      { y: 0.046, rx: 0.028, rz: 0.015 },\n      { y: 0.095, rx: 0.015, rz: 0.008 }\n    ], 10, fk.frames.lHand, fk.joints.lWrist, 1, 0, null],\n    ['rHand', [\n      { y: 0.0, rx: 0.021, rz: 0.012 },\n      { y: 0.046, rx: 0.028, rz: 0.015 },\n      { y: 0.095, rx: 0.015, rz: 0.008 }\n    ], 10, fk.frames.rHand, fk.joints.rWrist, 1, 0, null],\n    ['lThigh', [\n      { y: 0.012, rx: 0.062, rz: 0.063 },\n      { y: 0.115, rx: 0.066, rz: 0.067 },\n      { y: 0.240, rx: 0.046, rz: 0.047 },\n      { y: 0.298, rx: 0.038, rz: 0.038 }\n    ], 16, fk.frames.lThigh, fk.joints.lHip, 1, 0, null],\n    ['rThigh', [\n      { y: 0.012, rx: 0.062, rz: 0.063 },\n      { y: 0.115, rx: 0.066, rz: 0.067 },\n      { y: 0.240, rx: 0.046, rz: 0.047 },\n      { y: 0.298, rx: 0.038, rz: 0.038 }\n    ], 16, fk.frames.rThigh, fk.joints.rHip, 1, 0, null],\n    ['lCalf', [\n      { y: 0.008, rx: 0.040, rz: 0.040 },\n      { y: 0.095, rx: 0.047, rz: 0.051, oz: -0.007 },\n      { y: 0.220, rx: 0.029, rz: 0.030 },\n      { y: 0.288, rx: 0.022, rz: 0.022 }\n    ], 14, fk.frames.lCalf, fk.joints.lKnee, 1, 0, null],\n    ['rCalf', [\n      { y: 0.008, rx: 0.040, rz: 0.040 },\n      { y: 0.095, rx: 0.047, rz: 0.051, oz: -0.007 },\n      { y: 0.220, rx: 0.029, rz: 0.030 },\n      { y: 0.288, rx: 0.022, rz: 0.022 }\n    ], 14, fk.frames.rCalf, fk.joints.rKnee, 1, 0, null],\n    ['lFoot', [\n      { y: -0.012, rx: 0.024, rz: 0.026 },\n      { y: 0.052, rx: 0.031, rz: 0.019 },\n      { y: 0.106, rx: 0.024, rz: 0.012 }\n    ], 10, fDirL, fk.joints.lAnkle, 1, 0, null],\n    ['rFoot', [\n      { y: -0.012, rx: 0.024, rz: 0.026 },\n      { y: 0.052, rx: 0.031, rz: 0.019 },\n      { y: 0.106, rx: 0.024, rz: 0.012 }\n    ], 10, fDirR, fk.joints.rAnkle, 1, 0, null]\n  ];\n\n}\n\n// Actual rendered ring extrema and joint sphere support, in the same local\n// anatomical frames. Includes the 22-sided WebGL surface and avoids a floor\n// contact based solely on the position of skeletal landmarks.\n// TSFT-49: immutable local ring samples; only transform the supporting\n// extremum per ring. Keep the same sampling lattice and contact geometry.\nconst floorLocalSamples = new Map();\nfunction manikinFloorSupport(fk) {\n  const out=[];\n  const map={cranium:['head','neck'],neck:['head','neck'],thorax:['thorax','sternum'],waist:['waist','pelvis'],pelvis:['pelvis','pelvis']};\n  for(const side of ['l','r'])for(const [part,j] of [['UpperArm','Shoulder'],['Forearm','Elbow'],['Hand','Wrist'],['Thigh','Hip'],['Calf','Knee'],['Foot','Ankle']])map[side+part]=[side+part,side+j];\n  for(const [part,rings,sides,m,o,sign,kind,profile] of manikinSegmentSpecs(fk)){\n    const [frame,joint]=map[part];\n    let localRings=floorLocalSamples.get(part);\n    if(!localRings){\n      localRings=rings.map(({y,rx,rz,ox=0,oz=0},r)=>{\n        const points=[];const u=r/Math.max(1,rings.length-1);\n        for(const n of [22,sides])for(let i=0;i<n;i++){\n          const th=i/n*Math.PI*2,p=profile?profile(u,th,rx,rz,ox,oz):{rx,rz,ox,oz};\n          points.push(p.ox+Math.cos(th)*p.rx,y*sign,p.oz+Math.sin(th)*p.rz);\n        }return new Float64Array(points);\n      });floorLocalSamples.set(part,localRings);\n    }\n    const inv=matTranspose(fk.frames[frame]);\n    for(const points of localRings){\n      let idx=0,bestY=-Infinity;\n      for(let i=0;i<points.length;i+=3){const y=m[1]*points[i]+m[4]*points[i+1]+m[7]*points[i+2]+o[1];if(y>bestY){bestY=y;idx=i;}}\n      const best=add3(o,matVec(m,[points[idx],points[idx+1],points[idx+2]]));\n      out.push({part,frame,joint,local:matVec(inv,sub3(best,fk.joints[joint])),world:best,r:0});\n    }\n  }\n  for(const [joint,r] of [['neck',.031],['waist',.056],['lShoulder',.043],['rShoulder',.043],['lElbow',.029],['rElbow',.029],['lWrist',.020],['rWrist',.020],['lHip',.046],['rHip',.046],['lKnee',.037],['rKnee',.037],['lAnkle',.023],['rAnkle',.023]])out.push({part:joint,joint,world:add3(fk.joints[joint],[0,r,0]),r});\n  return out;\n}\n\nfunction buildManikinSegments3D(fk, { viewYaw = 0, viewPitch = 0, width = 960, height = 640, jointsOnly=false } = {}) {\n  const camR = cameraTransformMatrix(viewYaw, viewPitch);\n  const cx = width * 0.5, cy = height * 0.5;\n  const stageScale = Math.min(width, height) * 0.42;\n  const vp = { cx, cy, stageScale, fov: 4.2 };\n\n  const joints2D = {};\n  for (const [id, p3] of Object.entries(fk.joints)) joints2D[id] = projectWorldPoint(p3, camR, vp);\n\n  if(jointsOnly)return {joints2D,segments:[],camR,vp};\n  const specs = manikinSegmentSpecs(fk);\n\n  const segments = specs.map(([partId, rings, sides, mat, orig, ySign, kind, fn]) => {\n    const grids = makeRingVerts(rings, sides, mat, orig, camR, vp, ySign, fn);\n    return { partId, rings, sides, segMat: mat, origin3: orig, ySign, kind, ...grids };\n  });\n\n  return { joints2D, segments, camR, vp };\n}\n\nfunction buildWebGLManikinGeometryReference(fk, { radialSides = 22, sphereStacks = 10, sphereSlices = 18 } = {}) {\n  const segBundle = buildManikinSegments3D(fk, { viewYaw: 0, viewPitch: 0, width: 960, height: 640 });\n  const ranges=[];\n  const verts = [];\n\n  const pushTri = (pA, nA, uvA, pB, nB, uvB, pC, nC, uvC, kind) => {\n    verts.push(\n      pA[0], pA[1], pA[2], nA[0], nA[1], nA[2], uvA[0], uvA[1], kind,\n      pB[0], pB[1], pB[2], nB[0], nB[1], nB[2], uvB[0], uvB[1], kind,\n      pC[0], pC[1], pC[2], nC[0], nC[1], nC[2], uvC[0], uvC[1], kind\n    );\n  };\n\n  for (const seg of segBundle.segments) {\n    const { rings, segMat, origin3, ySign, kind } = seg;\n    const start=verts.length;\n    const sides = radialSides;\n    const { ringVertsWorld: wGrid } = makeRingVerts(rings, sides, segMat, origin3, [1, 0, 0, 0, 1, 0, 0, 0, 1], { cx: 0, cy: 0, stageScale: 1, fov: 4.2 }, ySign, seg.partId === 'cranium' ? (u, th, rx, rz, ox, oz) => {\n      const fwd = Math.max(0, Math.sin(th));\n      const noseBump = (u > 0.25 && u < 0.65) ? Math.pow(fwd, 5.0) * 0.016 : 0;\n      const eyeHollow = (u > 0.45 && u < 0.62) ? Math.pow(Math.max(0, Math.sin(th) * 0.8), 3) * 0.005 * Math.cos(th * 4) : 0;\n      return { rx, rz: rz + noseBump - eyeHollow, ox, oz };\n    } : (seg.partId === 'thorax' ? (u, th, rx, rz, ox, oz) => {\n      const chest = (u > 0.35 && u < 0.82 && Math.sin(th) > 0)\n        ? Math.pow(Math.sin(th), 1.5) * (1 - 0.38 * Math.exp(-Math.pow(Math.cos(th) * 3.5, 2))) * 0.016\n        : 0;\n      return { rx, rz: rz + chest, ox, oz };\n    } : null));\n\n    const nGrid = [];\n    const uvGrid = [];\n    for (let r = 0; r < rings.length; r++) {\n      const rowN = [], rowUV = [];\n      for (let s = 0; s < sides; s++) {\n        const rPrev = Math.max(0, r - 1), rNext = Math.min(rings.length - 1, r + 1);\n        const sPrev = (s - 1 + sides) % sides, sNext = (s + 1) % sides;\n        const tY = sub3(wGrid[rNext][s], wGrid[rPrev][s]);\n        const tS = sub3(wGrid[r][sNext], wGrid[r][sPrev]);\n        const c = ySign >= 0 ? cross3(tY, tS) : cross3(tS, tY);\n        rowN.push(len3(c) > 1e-7 ? norm3(c) : norm3(matVec(segMat, [Math.cos((s / sides) * 2 * Math.PI), 0, Math.sin((s / sides) * 2 * Math.PI)])));\n        rowUV.push([r / Math.max(1, rings.length - 1), s / sides]);\n      }\n      nGrid.push(rowN);\n      uvGrid.push(rowUV);\n    }\n\n    for (let r = 0; r < rings.length - 1; r++) {\n      for (let s = 0; s < sides; s++) {\n        const sn = (s + 1) % sides;\n        const p00 = wGrid[r][s], p10 = wGrid[r + 1][s], p11 = wGrid[r + 1][sn], p01 = wGrid[r][sn];\n        const n00 = nGrid[r][s], n10 = nGrid[r + 1][s], n11 = nGrid[r + 1][sn], n01 = nGrid[r][sn];\n        const u00 = uvGrid[r][s], u10 = uvGrid[r + 1][s], u11 = uvGrid[r + 1][sn], u01 = uvGrid[r][sn];\n        if (ySign >= 0) {\n          pushTri(p00, n00, u00, p10, n10, u10, p11, n11, u11, kind);\n          pushTri(p00, n00, u00, p11, n11, u11, p01, n01, u01, kind);\n        } else {\n          pushTri(p00, n00, u00, p01, n01, u01, p11, n11, u11, kind);\n          pushTri(p00, n00, u00, p11, n11, u11, p10, n10, u10, kind);\n        }\n      }\n    }\n\n    const capEnds = [\n      [0, norm3(matVec(segMat, [0, -ySign, 0])), ySign >= 0],\n      [rings.length - 1, norm3(matVec(segMat, [0, ySign, 0])), ySign < 0]\n    ];\n    for (const [rIdx, capN, flipW] of capEnds) {\n      const center = wGrid[rIdx].reduce((a, p) => add3(a, scale3(p, 1 / sides)), [0, 0, 0]);\n      const capUV = [rIdx / Math.max(1, rings.length - 1), 0.5];\n      for (let s = 0; s < sides; s++) {\n        const sn = (s + 1) % sides;\n        if (flipW) {\n          pushTri(center, capN, capUV, wGrid[rIdx][sn], capN, uvGrid[rIdx][sn], wGrid[rIdx][s], capN, uvGrid[rIdx][s], kind);\n        } else {\n          pushTri(center, capN, capUV, wGrid[rIdx][s], capN, uvGrid[rIdx][s], wGrid[rIdx][sn], capN, uvGrid[rIdx][sn], kind);\n        }\n      }\n    }\n    ranges.push({part:seg.partId,start,end:verts.length,mat:segMat,origin:origin3});\n  }\n\n  const addJointSphere = (center3, radius) => {\n    const rings = [];\n    for (let i = 0; i <= sphereStacks; i++) {\n      const phi = (i / sphereStacks) * Math.PI;\n      const y = -Math.cos(phi) * radius;\n      const rad = Math.sin(phi) * radius;\n      const row = [];\n      for (let j = 0; j < sphereSlices; j++) {\n        const th = (j / sphereSlices) * Math.PI * 2;\n        row.push({\n          p: [center3[0] + Math.cos(th) * rad, center3[1] + y, center3[2] + Math.sin(th) * rad],\n          n: [Math.cos(th) * Math.sin(phi), -Math.cos(phi), Math.sin(th) * Math.sin(phi)],\n          uv: [i / sphereStacks, j / sphereSlices]\n        });\n      }\n      rings.push(row);\n    }\n    for (let i = 0; i < sphereStacks; i++) {\n      for (let j = 0; j < sphereSlices; j++) {\n        const jn = (j + 1) % sphereSlices;\n        const a = rings[i][j], b = rings[i + 1][j], c = rings[i + 1][jn], d = rings[i][jn];\n        pushTri(a.p, a.n, a.uv, b.p, b.n, b.uv, c.p, c.n, c.uv, 1);\n        pushTri(a.p, a.n, a.uv, c.p, c.n, c.uv, d.p, d.n, d.uv, 1);\n      }\n    }\n  };\n\n  for (const [id, rad] of [\n    ['neck', 0.031], ['waist', 0.056],\n    ['lShoulder', 0.043], ['rShoulder', 0.043],\n    ['lElbow', 0.029], ['rElbow', 0.029], ['lWrist', 0.020], ['rWrist', 0.020],\n    ['lHip', 0.046], ['rHip', 0.046], ['lKnee', 0.037], ['rKnee', 0.037],\n    ['lAnkle', 0.023], ['rAnkle', 0.023]\n  ]) {\n    const start=verts.length;addJointSphere(fk.joints[id], rad);ranges.push({joint:id,start,end:verts.length,mat:[1,0,0,0,1,0,0,0,1],origin:fk.joints[id]});\n  }\n\n  let groundY = fk.joints.lToe[1];\n  for (const pt of Object.values(fk.joints)) if (pt[1] > groundY) groundY = pt[1];\n\n  return { data: new Float32Array(verts), vertexCount: verts.length / 9, groundY: groundY + 0.032, segBundle, ranges };\n}\n\n// TSFT-49: same tessellation and normals; no per-frame triangle construction.\n// The reference path remains the independent geometry parity oracle.\nconst rigidMeshTemplates=new Map();\nfunction buildWebGLManikinGeometry(fk, options={}) {\n  const {radialSides=22,sphereStacks=10,sphereSlices=18,reference=false,reuseData=null,includeSegments=true}=options;\n  const key=`${radialSides}/${sphereStacks}/${sphereSlices}`;\n  if(reference)return buildWebGLManikinGeometryReference(fk,options);\n  let template=rigidMeshTemplates.get(key);\n  if(!template){\n    const seed=buildWebGLManikinGeometryReference(evaluateManikinFK(DEFAULT_RIG_ANGLES),{radialSides,sphereStacks,sphereSlices});\n    const local=new Float64Array(seed.data.length);\n    for(const range of seed.ranges){const inv=matTranspose(range.mat),o=range.origin;\n      for(let i=range.start;i<range.end;i+=9){\n        const pos=matVec(inv,[seed.data[i]-o[0],seed.data[i+1]-o[1],seed.data[i+2]-o[2]]),n=matVec(inv,[seed.data[i+3],seed.data[i+4],seed.data[i+5]]);\n        local.set(pos,i);local.set(n,i+3);local[i+6]=seed.data[i+6];local[i+7]=seed.data[i+7];local[i+8]=seed.data[i+8];\n      }\n    }\n    template={local,ranges:seed.ranges,vertexCount:seed.vertexCount};\n    if(rigidMeshTemplates.size>=4)rigidMeshTemplates.clear();rigidMeshTemplates.set(key,template);\n  }\n  const specs=new Map(manikinSegmentSpecs(fk).map(([id,_r,_s,m,o])=>[id,{m,o}]));\n  const l=template.local,data=reuseData instanceof Float32Array&&reuseData.length===l.length?reuseData:new Float32Array(l.length);\n  for(const range of template.ranges){\n    const {m,o}=range.joint?{m:range.mat,o:fk.joints[range.joint]}:specs.get(range.part);\n    for(let i=range.start;i<range.end;i+=9){\n      const x=l[i],y=l[i+1],z=l[i+2],nx=l[i+3],ny=l[i+4],nz=l[i+5];\n      data[i]=o[0]+m[0]*x+m[3]*y+m[6]*z;data[i+1]=o[1]+m[1]*x+m[4]*y+m[7]*z;data[i+2]=o[2]+m[2]*x+m[5]*y+m[8]*z;\n      data[i+3]=m[0]*nx+m[3]*ny+m[6]*nz;data[i+4]=m[1]*nx+m[4]*ny+m[7]*nz;data[i+5]=m[2]*nx+m[5]*ny+m[8]*nz;\n      data[i+6]=l[i+6];data[i+7]=l[i+7];data[i+8]=l[i+8];\n    }\n  }\n  const groundY=Math.max(...Object.values(fk.joints).map(v=>v[1]))+.032;\n  return {data,vertexCount:template.vertexCount,groundY,segBundle:includeSegments?buildManikinSegments3D(fk):null};\n}\n\nreturn { evaluateManikinFK, normalizeRigPose, matMul, matVec, matTranspose, rotX, rotY, rotZ, rotYXZ, JOINT_LIMITS, manikinFloorSupport, basisFromDownAndBackPole };\n})();\nconst step=(()=>{const { evaluateManikinFK, normalizeRigPose, matMul, matVec, matTranspose, rotX, rotY, rotZ, rotYXZ, JOINT_LIMITS, manikinFloorSupport, basisFromDownAndBackPole }=rig;\n/** TSFT-48. Reduced-coordinate articulated rigid-link dynamics.\n * One authoritative configuration (the same FK rig rendered by the manikin),\n * generalized velocities, a mass matrix from rigid-segment quadrature, and\n * Jacobian impulses for a local material-point grab and unilateral contacts.\n * No particle-to-FK reconstruction, IK drag, root grab correction, or event\n * displacement throw. Stage units and seconds are gameplay units, not SI.\n */\n\nconst G_REF = 2.0, FLOOR = .78, CEIL = -.88, WALL = .90, DEPTH = .47;\nconst GRAVITY_ENVIRONMENTS = Object.freeze({\n  AETHER: {id:'AETHER',label:'Aether — Buoyant Suspension',relativeG:0,dynamic:true,description:'Distributed near-neutral buoyancy, weak suspension and gentle drag; stylized artistic dynamics.'},\n  POSE: {id:'POSE',label:'Pose (Studio)',relativeG:0,dynamic:false,description:'Deliberate static anatomical composition.'},\n  WEIGHTLESS: {id:'WEIGHTLESS',label:'Weightless (0g)',relativeG:0,dynamic:true,description:'No gravitational acceleration; imparted momentum and articulation.'},\n  LUNAR: {id:'LUNAR',label:'Lunar (0.165g)',relativeG:.165,dynamic:true,description:'Buoyant falling and swinging at 0.165 of the reference acceleration.'},\n  TERRESTRIAL: {id:'TERRESTRIAL',label:'Terrestrial (1.0g)',relativeG:1,dynamic:true,description:'Reference gravity: 2.0 stage units per second squared.'},\n  PHASON_TIDE: {id:'PHASON_TIDE',label:'Phason Tide (Orbital)',relativeG:.42,dynamic:true,description:'Time-dependent harmonic optical tide and tangential vortex.'}\n});\nconst PHYSICS_SCALE = Object.freeze({gRef:G_REF, floorY:FLOOR, ceilingY:CEIL, units:'stage units / seconds; not SI'});\nconst N=32, EPS=1e-4;\nconst limbs=['lArm','rArm','lLeg','rLeg'];\nconst axial=['spineYaw','spinePitch','spineRoll','headYaw','headPitch','headRoll'];\nconst add=(a,b)=>a.map((v,i)=>v+b[i]);\nconst sub=(a,b)=>a.map((v,i)=>v-b[i]);\nconst sc=(a,s)=>a.map(v=>v*s);\nconst dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);\nconst norm=a=>Math.hypot(...a);\nconst clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\nconst zero=()=>new Float64Array(N);\nfunction rotation(v) {\n  const a=norm(v); if(a<1e-12)return [1,0,0,0,1,0,0,0,1];\n  const [x,y,z]=sc(v,1/a), c=Math.cos(a),s=Math.sin(a),t=1-c;\n  return [c+x*x*t,y*x*t+z*s,z*x*t-y*s,x*y*t-z*s,c+y*y*t,z*y*t+x*s,x*z*t+y*s,y*z*t-x*s,c+z*z*t];\n}\nfunction euler(r) {\n  const p=Math.asin(clamp(-r[7],-1,1));\n  if(Math.abs(Math.cos(p))<1e-7)return [Math.atan2(-r[2],r[0]),p,0];\n  return [Math.atan2(r[6],r[8]),p,Math.atan2(r[1],r[4])];\n}\nfunction advance(p,d){\n  const next={...p,rootPos:p.rootPos.map((v,i)=>v+d[i])};\n  if(d[3]||d[4]||d[5]){\n    const r=matMul(rotation([d[3],d[4],d[5]]),rotYXZ(p.bodyQuatYaw,p.bodyQuatPitch,p.bodyQuatRoll));\n    [next.bodyQuatYaw,next.bodyQuatPitch,next.bodyQuatRoll]=euler(r);\n  }\n  for(let j=0;j<6;j++)next[axial[j]]=p[axial[j]]+d[j+6];\n  for(let j=0;j<4;j++){\n    const k=limbs[j], i=12+5*j, arm=j<2, dir=arm?'upperDir':'thighDir', hinge=arm?'elbowFlex':'kneeFlex', end=arm?'handFlex':'footFlex';\n    const r=rotation([d[i],d[i+1],d[i+2]]), v=p[k];\n    const basis=basisFromDownAndBackPole(v[dir],v.poleLocal);\n    next[k]={...v,[dir]:matVec(r,v[dir]),poleLocal:matVec(r,[basis[6],basis[7],basis[8]]),[hinge]:v[hinge]+d[i+3],[end]:v[end]+d[i+4]};\n  }\n  const result=normalizeRigPose(next);\n  for(let j=0;j<4;j++){const k=limbs[j],dir=j<2?'upperDir':'thighDir';const b=basisFromDownAndBackPole(result[k][dir],result[k].poleLocal);result[k].poleLocal=[b[6],b[7],b[8]];}\n  return result;\n}\n// Segment mass fractions approximate an adult articulated mannequin. Local\n// quadrature offsets give each link nonzero transverse and axial inertia.\n// Contact spheres are conservative approximations of the rendered profiles.\nconst segments=[\n ['pelvis','pelvis',.17,[0,.012,0],.078,.105],\n ['waist','pelvis',.10,[0,-.095,0],.070,.088],\n ['thorax','sternum',.25,[0,.005,0],.114,.145],\n ['head','neck',.08,[0,-.105,0],.078,.083],\n ['lUpperArm','lShoulder',.028,[0,.125,0],.11,.049],['rUpperArm','rShoulder',.028,[0,.125,0],.11,.049],\n ['lForearm','lElbow',.018,[0,.110,0],.10,.036],['rForearm','rElbow',.018,[0,.110,0],.10,.036],\n ['lHand','lWrist',.007,[0,.045,0],.043,.028],['rHand','rWrist',.007,[0,.045,0],.043,.028],\n ['lThigh','lHip',.10,[0,.145,0],.13,.067],['rThigh','rHip',.10,[0,.145,0],.13,.067],\n ['lCalf','lKnee',.046,[0,.14,0],.13,.052],['rCalf','rKnee',.046,[0,.14,0],.13,.052],\n ['lFoot','lAnkle',.015,[0,.016,.051],.043,.033],['rFoot','rAnkle',.015,[0,.016,.051],.043,.033]\n];\nconst masses=[],contacts=[];\nfor(const [frame,joint,m,center,half,radius] of segments){\n  // Six symmetric quadrature nodes; matching second moments of an elongated link.\n  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){\n    const p=[...center];p[axis]+=sign*(axis===1?half:radius*.72);\n    masses.push({frame,joint,local:p,m:m/6});\n  }\n}\n// Multiple overlapping support spheres for actual extremities, rather than\n// letting a mathematical landmark stop at a floor while its mesh goes through.\nfunction support(frame,joint,local,r){contacts.push({frame,joint,local,r});}\nsupport('pelvis','pelvis',[0,0,0],.119);support('waist','pelvis',[0,-.078,0],.094);\nsupport('thorax','sternum',[0,-.09,0],.13);support('thorax','sternum',[0,.075,0],.115);support('head','neck',[0,-.105,0],.083);support('head','neck',[0,-.165,0],.04);\nfor(const side of ['l','r']){\n for(const [part,joint,L,r0,r1] of [['UpperArm','Shoulder',.255,.05,.035],['Forearm','Elbow',.235,.037,.025],['Hand','Wrist',.095,.03,.019],['Thigh','Hip',.305,.068,.042],['Calf','Knee',.295,.053,.028]]){\n  support(side+part,side+joint,[0,L*.18,0],r0);support(side+part,side+joint,[0,L*.55,0],(r0+r1)/2);support(side+part,side+joint,[0,L*.91,0],r1);\n }\n support(side+'Foot',side+'Ankle',[0,.008,.005],.036);support(side+'Foot',side+'Ankle',[0,.03,.085],.034);\n}\nconst point=(fk,s)=>s.local?add(fk.joints[s.joint],matVec(fk.frames[s.frame],s.local)):s.segment?add(sc(fk.joints[s.segment[0]],1-s.segT),sc(fk.joints[s.segment[1]],s.segT)):fk.joints[s.joint];\nfunction anchorSpec(pin){\n if(pin?.localAnchor&&pin.frame&&pin.anchorJoint)return {frame:pin.frame,joint:pin.anchorJoint,local:pin.localAnchor};\n if(pin?.kind==='BODY_SURFACE'&&pin.segment)return {segment:pin.segment,segT:clamp(Number.isFinite(pin.segT)?pin.segT:.5,0,1)};\n return pin?.jointId?{joint:pin.jointId}:null;\n}\nfunction chol(A){const L=new Float64Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<=i;j++){let s=A[i*N+j];for(let k=0;k<j;k++)s-=L[i*N+k]*L[j*N+k];L[i*N+j]=i===j?Math.sqrt(Math.max(s,1e-10)):s/L[j*N+j];}return L;}\nfunction solve(L,b){const x=new Float64Array(b);for(let i=0;i<N;i++){for(let j=0;j<i;j++)x[i]-=L[i*N+j]*x[j];x[i]/=L[i*N+i];}for(let i=N-1;i>=0;i--){for(let j=i+1;j<N;j++)x[i]-=L[j*N+i]*x[j];x[i]/=L[i*N+i];}return x;}\nconst jdot=(j,v)=>{let s=0;for(let i=0;i<N;i++)s+=j[i]*v[i];return s;};\nconst jacobianColumns=new WeakMap();\nfunction activeJacobianColumns(fks,base,s){\n if(!s.local)return null;\n let cache=jacobianColumns.get(fks);if(!cache){cache=new Map();jacobianColumns.set(fks,cache);}\n const key=s.joint+'|'+s.frame;\n let columns=cache.get(key);if(columns)return columns;\n const q=base.joints[s.joint],m=base.frames[s.frame];columns=[];\n for(let k=3;k<N;k++){\n  const f=fks[k],fq=f.joints[s.joint],fm=f.frames[s.frame];\n  if(!q.every((x,i)=>Object.is(x,fq[i]))||!m.every((x,i)=>Object.is(x,fm[i])))columns.push(k);\n }\n cache.set(key,columns);return columns;\n}\nconst fullJacobianColumns=Array.from({length:N-3},(_,i)=>i+3);\nfunction jacobian(fks,base,s){const p=point(base,s),j=[zero(),zero(),zero()];for(let a=0;a<3;a++)j[a][a]=1;\n for(const k of activeJacobianColumns(fks,base,s)||fullJacobianColumns){\n  const f=fks[k];let x,y,z;\n  if(s.local){const q=f.joints[s.joint],m=f.frames[s.frame],l=s.local;x=q[0]+(m[0]*l[0]+m[3]*l[1]+m[6]*l[2]);y=q[1]+(m[1]*l[0]+m[4]*l[1]+m[7]*l[2]);z=q[2]+(m[2]*l[0]+m[5]*l[1]+m[8]*l[2]);}\n  else if(s.segment){const a=f.joints[s.segment[0]],b=f.joints[s.segment[1]],t=s.segT;x=a[0]*(1-t)+b[0]*t;y=a[1]*(1-t)+b[1]*t;z=a[2]*(1-t)+b[2]*t;}\n  else [x,y,z]=f.joints[s.joint];\n  j[0][k]=(x-p[0])/EPS;j[1][k]=(y-p[1])/EPS;j[2][k]=(z-p[2])/EPS;\n }return {p,j};}\nfunction forceAt(p,mode,time){\n // Each segment quadrature node receives the same near-neutral buoyant law.\n // Weak confinement is continuous and mass-weighted; there is no lifted root or new solver.\n if(mode==='AETHER')return [-.20*p[0]+.026*Math.sin(time*.62+p[1]*1.4),-.24*(p[1]+.12)-.48*Math.max(0,p[1]-.48)+.48*Math.max(0,-.69-p[1]),-.20*p[2]+.020*Math.cos(time*.51+p[0]*1.4)];\n if(mode==='PHASON_TIDE')return [-p[0]*1.65-p[1]*.55,-p[1]*1.45+p[0]*.55+Math.sin(time*1.2)*.15,-p[2]*1.2];return [0,GRAVITY_ENVIRONMENTS[mode].relativeG*G_REF,0];}\nfunction model(p,v,mode,time){\n const memo=Object.create(null),fk=evaluateManikinFK(p,memo),fks=[];for(let k=3;k<N;k++){const d=zero();d[k]=EPS;fks[k]=evaluateManikinFK(advance(p,d),memo);}\n const moving=Math.hypot(...v)>1e-8, h=.001;\n const fplus=moving?evaluateManikinFK(advance(p,Array.from(v,x=>x*h))):fk;\n const fminus=moving?evaluateManikinFK(advance(p,Array.from(v,x=>-x*h))):fk;\n const M=new Float64Array(N*N), F=zero(), GF=zero();\n let energy=0;\n for(const s of masses){const {p:x,j}=jacobian(fks,fk,s),a=forceAt(x,mode,time),xp=point(fplus,s),xm=point(fminus,s);\n   for(let z=0;z<3;z++){\n     // Convective acceleration is evaluated in the same coordinate chart.\n     // At a joint limit, one-sided clamping can create a numerical cusp;\n     // bound this term rather than turning it into an artificial impulse.\n     const conv=moving?clamp((xp[z]+xm[z]-2*x[z])/(h*h),-3,3):0;\n     const row=j[z], force=s.m*(a[z]-conv), u=jdot(row,v);energy+=.5*s.m*u*u;\n     // Keep exact accumulation order for nonzero terms; zero columns\n     // contribute nothing to a finite matrix initialized at +0.\n     const columns=[];for(let k=0;k<N;k++)if(row[k]!==0)columns.push(k);\n     for(let i=0;i<N;i++){const ji=row[i];if(Math.abs(ji)<1e-10)continue;F[i]+=ji*force;GF[i]+=ji*s.m*a[z];for(const k of columns){if(k>i)break;M[i*N+k]+=s.m*ji*row[k];}}\n   }\n }\n for(let i=0;i<N;i++){M[i*N+i]+=i<3?1e-7:.002;for(let k=0;k<i;k++)M[k*N+i]=M[i*N+k];}\n return {fk,fks,L:chol(M),M,F,GF,energy};\n}\nfunction contactRows(m,v,dt){const rows=[];\n const floor=manikinFloorSupport(m.fk).filter(s=>s.world[1]>FLOOR-.10);\n for(const s of [...floor,...contacts]){const {p,j}=jacobian(m.fks,m.fk,s);for(const [a,sign,edge] of (s.world?[[1,1,FLOOR]]:[[0,1,WALL],[0,-1,WALL]])){\n   const gap=edge-s.r-sign*p[a], speed=sign*jdot(j[a],v);if(gap>.025&&speed*dt<gap)continue;\n   const row=Float64Array.from(j[a],x=>x*sign), w=solve(m.L,row), eff=jdot(row,w);if(eff<1e-7)continue;\n   // Speculative contact, no restitution: cannot create bouncing energy.\n   const cap=gap<0?0:gap/dt;\n   rows.push({row,w,eff,cap,lambda:0,gap,j,a});\n }}return rows;}\nfunction impulse(v,w,j){for(let i=0;i<N;i++)v[i]+=w[i]*j;}\nfunction grabRows(m,pin){const s=anchorSpec(pin);if(!s||!pin.targetWorld)return null;const {p,j}=jacobian(m.fks,m.fk,s);return {p,j,w:j.map(r=>solve(m.L,r)),target:pin.targetWorld,velocity:pin.targetVelocity||[0,0,0],lambda:[0,0,0]};}\nfunction solveGrab(g,v,dt){if(!g)return;let target=g.target.map((x,i)=>clamp((x-g.p[i])*27+clamp(g.velocity[i]||0,-2,2)*.5,-2.5,2.5));\n // Cumulative bounded impulse for a material-point constraint, not a new\n // full-strength impulse on each solver iteration.\n for(let i=0;i<3;i++){const eff=jdot(g.j[i],g.w[i]);if(eff>1e-7){const old=g.lambda[i],next=clamp(old+(target[i]-jdot(g.j[i],v))/eff,-.14,.14);g.lambda[i]=next;impulse(v,g.w[i],next-old);}}\n}\nfunction solveContact(c,v){let dl=(jdot(c.row,v)-c.cap)/c.eff;const next=Math.max(0,c.lambda+dl);dl=next-c.lambda;c.lambda=next;impulse(v,c.w,-dl);}\nfunction enforceLimits(p,v,dt){\n for(let i=0;i<3;i++){const lo=[-.82,-.78,-1.05][i],hi=[.82,.72,1.05][i];v[i]=clamp(v[i],(lo-p.rootPos[i])/dt,(hi-p.rootPos[i])/dt);}\n for(let k=0;k<6;k++){const i=k+6,lo=JOINT_LIMITS[axial[k]][0],hi=JOINT_LIMITS[axial[k]][1];v[i]=clamp(v[i],(lo-p[axial[k]])/dt,(hi-p[axial[k]])/dt);}\n for(let j=0;j<4;j++){const i=12+5*j,k=limbs[j],fields=j<2?['elbowFlex','handFlex']:['kneeFlex','footFlex'];for(let a=0;a<2;a++){const f=fields[a],[lo,hi]=JOINT_LIMITS[f];v[i+3+a]=clamp(v[i+3+a],(lo-p[k][f])/dt,(hi-p[k][f])/dt);}}\n}\n// Project generalized velocity onto the actual admissible coordinate increment.\n// This eliminates hidden velocity at hard root and anatomical joint limits.\nfunction rotationLog(r){\n const a=Math.acos(clamp((r[0]+r[4]+r[8]-1)/2,-1,1));\n const k=a<1e-6?.5:a/(2*Math.sin(a));return [(r[5]-r[7])*k,(r[6]-r[2])*k,(r[1]-r[3])*k];\n}\nfunction constrainVelocityToPose(p,next,v,dt){\n for(let i=0;i<3;i++)v[i]=(next.rootPos[i]-p.rootPos[i])/dt;\n const base=q=>rotYXZ(q.bodyQuatYaw,q.bodyQuatPitch,q.bodyQuatRoll);\n const r=rotationLog(matMul(base(next),matTranspose(base(p))));for(let i=0;i<3;i++)v[i+3]=r[i]/dt;\n for(let i=0;i<6;i++)v[i+6]=(next[axial[i]]-p[axial[i]])/dt;\n for(let j=0;j<4;j++){const k=limbs[j],i=12+j*5,arm=j<2,dir=arm?'upperDir':'thighDir',hinge=arm?'elbowFlex':'kneeFlex',end=arm?'handFlex':'footFlex';\n   const basis=q=>basisFromDownAndBackPole(q[k][dir],q[k].poleLocal),w=rotationLog(matMul(basis(next),matTranspose(basis(p))));\n   for(let a=0;a<3;a++)v[i+a]=clamp(w[a]/dt,-5.5,5.5);\n   v[i+3]=(next[k][hinge]-p[k][hinge])/dt;v[i+4]=(next[k][end]-p[k][end])/dt;\n }\n}\nfunction maxPenetration(fk,support=manikinFloorSupport(fk)){return Math.max(0,...support.map(s=>s.world[1]-FLOOR));}\nfunction updateLandmarks(sim,fk,dt,reset=false){const prev=sim.pos;sim.pos=Object.fromEntries(Object.entries(fk.joints).map(([k,p])=>[k,[...p]]));sim.prev=Object.fromEntries(Object.entries(fk.joints).map(([k,p])=>[k,reset||!prev?.[k]?[...p]:[...prev[k]]]));sim.lastDt=dt;}\nfunction aetherChoreographyTarget(time){\n const d2r=Math.PI/180, smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x);};\n // Smooth opening bloom from DEFAULT_RIG_ANGLES into lifted port-de-bras Gerono-lemniscate dance\n const bloom=smooth(time/4.8);\n const mkArm=(outDeg,fwdDeg,elbowDeg,handDeg,pole,side)=>{\n  const th=outDeg*d2r, fw=fwdDeg*d2r;\n  const l=Math.hypot(side*Math.sin(th),Math.cos(th)*Math.cos(fw),Math.sin(fw))||1;\n  return {upperDir:[side*Math.sin(th)/l,Math.cos(th)*Math.cos(fw)/l,Math.sin(fw)/l],poleLocal:pole,elbowFlex:elbowDeg*d2r,handFlex:handDeg*d2r};\n };\n const mkLeg=(abdDeg,fwdDeg,kneeDeg,footDeg,pole,side)=>{\n  const th=abdDeg*d2r, fw=fwdDeg*d2r;\n  const l=Math.hypot(side*Math.sin(th),Math.cos(th)*Math.cos(fw),Math.sin(fw))||1;\n  return {thighDir:[side*Math.sin(th)/l,Math.cos(th)*Math.cos(fw)/l,Math.sin(fw)/l],poleLocal:pole,kneeFlex:kneeDeg*d2r,footFlex:footDeg*d2r};\n };\n const sw=(a,b)=>a+(b-a)*bloom;\n return normalizeRigPose({\n  rootPos:[sw(0,.12*Math.sin(.38*time)),sw(.04,-.06+.024*Math.sin(.76*time)),sw(0,.06*Math.sin(.76*time))],\n  bodyQuatYaw:sw(0,.34*Math.sin(.36*time)),\n  bodyQuatPitch:sw(0,.035*Math.sin(.52*time)),\n  bodyQuatRoll:sw(0,-.045*Math.cos(.38*time)),\n  pelvisPitch:sw(0,.04*Math.sin(.58*time)),\n  pelvisRoll:sw(0,.06*Math.sin(.38*time)),\n  pelvisYaw:sw(0,.10*Math.sin(.42*time)),\n  spinePitch:sw(.03,-.04+.045*Math.cos(.54*time)),\n  spineRoll:sw(0,.09*Math.sin(.38*time+.4)),\n  spineYaw:sw(0,.26*Math.sin(.46*time+.6)),\n  headPitch:sw(.03,-.04+.035*Math.sin(.48*time)),\n  headRoll:sw(0,-.07*Math.sin(.38*time)),\n  headYaw:sw(0,-.20*Math.sin(.42*time+.35)),\n  lArm:mkArm(sw(26,74+16*Math.sin(.44*time)),sw(10,24+12*Math.cos(.40*time)),sw(22,38+14*Math.sin(.50*time)),sw(6,12*Math.sin(.62*time)),[-.28,.08,-.95],-1),\n  rArm:mkArm(sw(26,78+16*Math.cos(.42*time+.4)),sw(10,22+12*Math.sin(.44*time)),sw(22,42+14*Math.cos(.48*time)),sw(6,12*Math.cos(.60*time)),[.28,.08,-.95],1),\n  lLeg:mkLeg(sw(9,11+4*Math.sin(.44*time)),sw(5,9+14*Math.sin(.50*time)),sw(10,16+18*Math.max(0,Math.sin(.50*time))),sw(0,22+10*Math.sin(.50*time)),[-.08,0,-.996],-1),\n  rLeg:mkLeg(sw(9,11+4*Math.cos(.44*time)),sw(5,9-14*Math.sin(.50*time)),sw(10,16+18*Math.max(0,-Math.sin(.50*time))),sw(0,22-10*Math.sin(.50*time)),[.08,0,-.996],1)\n });\n}\nfunction aetherPoseError(p,target){\n const e=zero();\n for(let i=0;i<3;i++)e[i]=target.rootPos[i]-p.rootPos[i];\n const base=q=>rotYXZ(q.bodyQuatYaw,q.bodyQuatPitch,q.bodyQuatRoll);\n const rb=rotationLog(matMul(base(target),matTranspose(base(p))));\n for(let i=0;i<3;i++)e[i+3]=rb[i];\n for(let i=0;i<6;i++)e[i+6]=target[axial[i]]-p[axial[i]];\n for(let j=0;j<4;j++){const k=limbs[j],i=12+j*5,arm=j<2,dir=arm?'upperDir':'thighDir',hinge=arm?'elbowFlex':'kneeFlex',end=arm?'handFlex':'footFlex';\n   const basis=q=>basisFromDownAndBackPole(q[k][dir],q[k].poleLocal),w=rotationLog(matMul(basis(target),matTranspose(basis(p))));\n   for(let a=0;a<3;a++)e[i+a]=w[a];\n   e[i+3]=target[k][hinge]-p[k][hinge];e[i+4]=target[k][end]-p[k][end];\n }\n return e;\n}\nfunction createPhysicsSimulationState(initialPose){const pose=normalizeRigPose(initialPose),sim={pose,v:zero(),pos:{},prev:{},lastDt:1/120,restTime:0,sleeping:false,releaseBlend:1};updateLandmarks(sim,evaluateManikinFK(pose),1/120,true);return sim;}\nfunction syncPhysicsFromPose(sim,pose,zeroVelocity=true){sim.pose=normalizeRigPose(pose);if(zeroVelocity)sim.v=zero();sim.sleeping=false;sim.restTime=0;sim.energyCap=null;sim.releaseBlend=zeroVelocity?1:0;updateLandmarks(sim,evaluateManikinFK(sim.pose),sim.lastDt,true);}\n// Compatibility callable: a bounded world velocity impulse, expressed in stage units/s.\n// Normal pointer release never calls it; the existing velocity is carried through.\nfunction applyPhysicsImpulse(sim,jointId,vx,vy,vz=0){if(!sim?.v)return;const m=model(sim.pose,sim.v,'WEIGHTLESS',0),s={joint:jointId||'pelvis'},g=jacobian(m.fks,m.fk,s);for(let a=0;a<3;a++){const w=solve(m.L,g.j[a]),eff=jdot(g.j[a],w);if(eff>1e-7)impulse(sim.v,w,clamp([vx,vy,vz][a]||0,-2,2)/eff);}sim.sleeping=false;sim.restTime=0;sim.energyCap=null;}\nfunction stepBodyPhysics(sim,curPose,{gravityMode='POSE',silverHold=false,dtSec=.016,time=0,dragPin=null,choreography=true}={}){\n const env=GRAVITY_ENVIRONMENTS[gravityMode]||GRAVITY_ENVIRONMENTS.POSE;\n if(!env.dynamic||silverHold){syncPhysicsFromPose(sim,curPose,true);return sim.pose;}\n const dt=clamp(dtSec,1/1000,.025);\n if(dragPin||sim.mode!==gravityMode){sim.sleeping=false;sim.restTime=0;sim.energyCap=null;}sim.mode=gravityMode;\n if(sim.sleeping&&!dragPin){sim.diagnostics={...sim.diagnostics,maxSpeed:0,kineticEnergy:0,sleeping:true};return sim.pose;}\n if(gravityMode==='WEIGHTLESS'&&!dragPin&&Math.hypot(...sim.v)<1e-10)return sim.pose;\n const aetherDance=gravityMode==='AETHER'&&choreography;\n if(dragPin){sim.releaseBlend=0;}else if(aetherDance){const rb=Number.isFinite(sim.releaseBlend)?sim.releaseBlend:1;sim.releaseBlend=Math.min(1,rb+dt/2.2);}\n const p=sim.pose,v=sim.v,m=model(p,v,gravityMode,time);\n const kinetic=(vv)=>{let e=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++)e+=.5*vv[i]*m.M[i*N+j]*vv[j];return Math.max(0,e);};\n const initialK=kinetic(v);\n if(!dragPin&&!aetherDance&&Number.isFinite(sim.energyCap)&&initialK>sim.energyCap+1e-9){const f=Math.sqrt(Math.max(0,sim.energyCap)/initialK);for(let i=0;i<N;i++){v[i]*=f;m.F[i]=m.GF[i]+(m.F[i]-m.GF[i])*f*f;}}\n const K0=kinetic(v),a=solve(m.L,m.F);\n if(aetherDance&&!dragPin){\n  const rb=sim.releaseBlend??1, danceGain=rb*rb*(3-2*rb);\n  const target=aetherChoreographyTarget(time), err=aetherPoseError(p,target);\n  for(let i=0;i<N;i++){\n   const kp=i<3?4.5:(i<6?5.5:6.2), kd=i<3?4.2:(i<6?4.6:5.0);\n   a[i]+=danceGain*(kp*err[i]-kd*v[i]);\n  }\n }\n for(let i=0;i<N;i++){v[i]+=clamp(a[i],i<3?-35:-100,i<3?35:100)*dt;v[i]*=Math.exp(-(gravityMode==='AETHER'?(i<3?.34:.90):(i<3?(gravityMode==='WEIGHTLESS'?.015:.10):2.6))*dt);v[i]=clamp(v[i],i<3?-3:-10,i<3?3:10);}\n const cs=contactRows(m,v,dt),g=grabRows(m,dragPin);\n const freeK=kinetic(v);\n for(let it=0;it<9;it++){solveGrab(g,v,dt);for(const c of cs)solveContact(c,v);enforceLimits(p,v,dt);}\n // Friction dissipates tangential contact motion; impulses are bounded by\n // normal reaction. Do not introduce a separate restitution/throw term.\n for(const c of cs){if(c.lambda<=0||c.a!==1)continue;for(const axis of [0,2]){const row=c.j[axis],w=solve(m.L,row),eff=jdot(row,w);if(eff>1e-7)impulse(v,w,clamp(-jdot(row,v)/eff,-.55*c.lambda,.55*c.lambda));}}\n // Re-project normal contact after friction; friction at one point can\n // otherwise drive another already-supported link into the floor.\n for(let it=0;it<5;it++){for(const c of cs)solveContact(c,v);enforceLimits(p,v,dt);}\n // Contact damping is strictly dissipative and operates only on an\n // ungrabbed figure bearing floor load, not on freely falling bodies.\n if(!dragPin&&cs.some(c=>c.a===1&&c.lambda>1e-6&&c.gap<.015)){\n   const decay=Math.exp(-4.0*dt);for(let i=0;i<N;i++)v[i]*=decay;\n }\n let speedFactor=1;\n for(let i=0;i<N;i++)speedFactor=Math.min(speedFactor,(i<3?2.5:5.5)/Math.max(1e-9,Math.abs(v[i])));\n for(const id of Object.keys(m.fk.joints)){const {j}=jacobian(m.fks,m.fk,{joint:id}),speed=Math.hypot(...j.map(row=>jdot(row,v)));speedFactor=Math.min(speedFactor,2.5/Math.max(1e-9,speed));}\n if(speedFactor<1)for(let i=0;i<N;i++)v[i]*=speedFactor;\n if(!dragPin){const k=kinetic(v), cap=freeK*1.001+1e-8;if(k>cap){const scale=Math.sqrt(cap/k);for(let i=0;i<N;i++)v[i]*=scale;}}\n let next=advance(p,Array.from(v,x=>x*dt)),fk=evaluateManikinFK(next);\n for(let pass=0;pass<3;pass++){\n  const speed=Math.max(...Object.keys(fk.joints).map(id=>norm(sub(fk.joints[id],m.fk.joints[id]))/dt));if(speed<=2.55)break;\n  const f=2.5/speed;for(let i=0;i<N;i++)v[i]*=f;next=advance(p,Array.from(v,x=>x*dt));fk=evaluateManikinFK(next);\n }\n constrainVelocityToPose(p,next,v,dt);\n // Split contact correction: eliminate residual floor penetration only, never\n // correct a grab by translating the body. Correction is not fed into velocity.\n let floorSupport=manikinFloorSupport(fk);const penetration=maxPenetration(fk,floorSupport);if(penetration>1e-8){next=normalizeRigPose({...next,rootPos:[next.rootPos[0],next.rootPos[1]-penetration,next.rootPos[2]]});fk=evaluateManikinFK(next);floorSupport=manikinFloorSupport(fk);if(v[1]>0)v[1]=0;}\n // Bound unforced kinetic energy by the preceding kinetic energy plus\n // actual field work. The guard accounts for numerical chart/contact error;\n // it cannot add energy. Pointer work remains an external input.\n if(!dragPin&&!aetherDance){let work=0;for(const s of masses){const old=point(m.fk,s),now=point(fk,s),f=forceAt(sc(add(old,now),.5),gravityMode,time);work+=s.m*dot(f,sub(now,old));}sim.energyCap=Math.max(0,K0+work)+1e-8;}else sim.energyCap=null;\n sim.pose=next;updateLandmarks(sim,fk,dt);\n const maxSpeed=Math.max(...Object.keys(sim.pos).map(k=>norm(sub(sim.pos[k],sim.prev[k]))/dt));\n const supports=floorSupport.filter(s=>s.world[1]>FLOOR-.012);\n const massTotal=masses.reduce((sum,s)=>sum+s.m,0),com=[0,0,0];for(const s of masses){const x=point(fk,s);for(let a=0;a<3;a++)com[a]+=x[a]*s.m/massTotal;}\n const supported=supports.length>=2&&[0,2].every(a=>com[a]>=Math.min(...supports.map(s=>s.world[a]))-.035&&com[a]<=Math.max(...supports.map(s=>s.world[a]))+.035);\n // Rest only after sustained low motion in a contacting, ungrabbed gravity state.\n if(!dragPin&&gravityMode!=='AETHER'&&gravityMode!=='WEIGHTLESS'&&gravityMode!=='PHASON_TIDE'&&supported&&maxSpeed<.075){sim.restTime+=dt;if(sim.restTime>.60){sim.v=zero();sim.sleeping=true;}}else sim.restTime=0;\n sim.diagnostics={maxSpeed,contactCount:cs.filter(c=>c.lambda>0).length,penetration:maxPenetration(fk,floorSupport),sleeping:sim.sleeping,kineticEnergy:sim.sleeping?0:kinetic(v),supported,grabWorld:g?point(fk,anchorSpec(dragPin)):null,grabTargetWorld:g?[...g.target]:null,grabError:g?norm(sub(point(fk,anchorSpec(dragPin)),g.target)):null};\n return sim.pose;\n}\n\nreturn stepBodyPhysics;})();\nself.onmessage=({data:d})=>{\n const sim=d.sim,frames=[];let time=d.time;\n if(!Number.isInteger(d.count)||d.count<1||d.count>4||d.dt!==1/120)throw Error('PHYSICS_LANE_BAD_REQUEST');\n for(let i=0;i<d.count;i++){\n  time+=d.dt;\n  step(sim,sim.pose,{gravityMode:d.mode,silverHold:false,choreography:d.choreography!==false,dtSec:d.dt,time,dragPin:null});\n  frames.push({step:d.start+i+1,time,sim:structuredClone(sim)});\n }\n self.postMessage({id:d.id,frames});\n};";
// Use the inherited joint-drag solver, not a pose preset masquerading as convergence.
export function wristSeparation(state) {
  const j=evaluateManikinFK(state.pose).joints;
  return Math.hypot(...j.lWrist.map((v,i)=>v-j.rWrist[i]));
}
export function approachWristStudy(state) {
  let best=normalizeBodyState({...state,viewYaw:0,viewPitch:.04});
  const before=wristSeparation(best);
  const camera=cameraTransformMatrix(0,.04), viewport={cx:0,cy:0,stageScale:1};
  // Six bounded passes; keep only genuine reductions in 3D distance.
  for(let pass=0;pass<6;pass++) {
    for(const [id,other,side] of [['lWrist','rWrist',-1],['rWrist','lWrist',1]]) {
      const j=evaluateManikinFK(best.pose).joints;
      const a=projectWorldPoint(j[id],camera,viewport), b=projectWorldPoint(j[other],camera,viewport);
      const x=(a.x+b.x)/2+side*.04, y=(a.y+b.y)/2;
      const candidate=applyJointDrag({...best,mirrorSymmetry:false},id,x,y).state;
      if(wristSeparation(candidate)+1e-6<wristSeparation(best))
        best={...candidate,mirrorSymmetry:state.mirrorSymmetry};
    }
  }
  return {state:best,before,after:wristSeparation(best)};
}
export function canPlaceFreeLight({completed, sign, occupied, count, x, y, inside}) {
  return completed === true && (sign === 1 || sign === -1) && !occupied
    && Number.isInteger(count) && count >= 0 && count < MAX_FREE_EMITTERS
    && inside === true && Number.isFinite(x) && Number.isFinite(y)
    && Math.abs(x) <= .95 && Math.abs(y) <= .95;
}

export function createFoundryRoom(controller) {
  let root = null;
  let glPipe = null;
  let glObs = null;
  let overlayObs = null;
  let resizePaintId = 0;
  let archFoundry = null;
  let els = {};
  let canvasLeft = 0;
  let canvasTop = 0;
  let qualityState = { stride: 1, targetMs: 16 };
  let lastParticipation = null;
  let lastAcquisition = null;
  let bookmarkedCompare = null;
  let archiveOpen = false;

  let activeJointId = 'rWrist';
  let hoverJointId = null;
  let hoverEmitterIdx = -1;
  let dragTarget = null;
  let lastDragResult = { status: 'REACHED', reachable: true, distanceClamped: false, jointLimited: false, residualWorld: 0 };
  let unreachableTarget = null;

  const undoStack = [];
  let placementSign = 0;
  let placementMessage = "";
  let selectedEmitter = 0;
  const MAX_UNDO = 40;
  // Distinct optical families and broad parameter contrasts; no new clock.
  const shuffleBags = new Map();
  let stopWatching;
  let closeLayer;
  let wristStudy = null;
  let finishStudy = null;
  let lastShuffleTime = -Infinity;
  let lastMaterialShuffleTime = -Infinity;
  let lastMobileResetTime = -Infinity;
  function drawDifferent(key, choices, previous) {
    let bag = shuffleBags.get(key) || [];
    if (!bag.length) {
      bag = [...choices];
      for (let i=bag.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
    }
    const allowed=bag.map((v,i)=>v!==previous?i:-1).filter(i=>i>=0);
    if (!allowed.length) { bag=[...choices].filter(v=>v!==previous); allowed.push(...bag.map((_,i)=>i)); }
    const value=bag.splice(allowed[Math.floor(Math.random()*allowed.length)],1)[0];
    shuffleBags.set(key,bag);return value;
  }
  function shuffleBackground() {
    const fs = fstate();
    const optic=drawDifferent('optic',OPTICS,fs.optic);
    const fieldMode=drawDifferent('field',FIELD_MODES,fs.fieldMode);
    const symmetryFold=drawDifferent('fold',[3,5,6,10],fs.symmetryFold);
    const sample=(lo,hi)=>Math.round((lo+Math.random()*(hi-lo))*100)/100;
    // Independent, broad optical regions: select candidates that change several
    // parameters substantially without making all four oscillate in lockstep.
    const regions=[[0,.25],[.28,.67],[.72,1]];
    const candidates=Array.from({length:12},()=>{
      const next=Object.fromEntries(['gain','twist','dispersion','latticeCoupling'].map(key=>{
        const [lo,hi]=regions[Math.floor(Math.random()*regions.length)];
        return [key,sample(key==='gain'?Math.max(.18,lo):lo,hi)];
      }));
      const deltas=Object.keys(next).map(key=>Math.abs(next[key]-fs[key]));
      return {next,score:deltas.reduce((a,b)=>a+b,0),large:deltas.filter(d=>d>=.27).length};
    });
    const admissible=candidates.filter(c=>c.large>=2&&c.score>=1.05);
    const {gain,twist,dispersion,latticeCoupling}=(admissible.length?admissible[Math.floor(Math.random()*admissible.length)]:candidates.sort((a,b)=>b.score-a.score)[0]).next;
    // XXL changes the optical background and finish, retaining the live pose.
    lastShuffleTime=controller.state.clock.snapshot().domains.ambient;
    deal({...fs,pose:currentPose(),optic,fieldMode,symmetryFold,gain,twist,dispersion,latticeCoupling});
    syncShuffleGlyph(controller.state.clock.snapshot());
  }
  function shuffleMaterial() {
    const fs = fstate();
    const geomMode = drawDifferent('material', MATERIAL_MODES, fs.geomMode);
    const curWardrobe = fs.wardrobe || DEFAULT_WARDROBE;
    const keys = ['bodice', 'skirt', 'sleeves', 'diadem', 'trails', 'floorRing', 'choreography'];
    const nextWardrobe = { ...curWardrobe };
    let changed = false;
    for (const k of keys) {
      nextWardrobe[k] = Math.random() >= 0.5;
      if (nextWardrobe[k] !== Boolean(curWardrobe[k])) changed = true;
    }
    if (!changed) {
      const flipKey = keys[Math.floor(Math.random() * keys.length)];
      nextWardrobe[flipKey] = !curWardrobe[flipKey];
    }
    lastMaterialShuffleTime = controller.state.clock.snapshot().domains.ambient;
    deal({ ...fs, pose: currentPose(), geomMode, wardrobe: nextWardrobe });
    syncShuffleGlyph(controller.state.clock.snapshot());
  }
  function deal(next, resyncPhysics = false) {
    // Stage the local edit silently so the existing global register event
    // presents both changes with a single UI sync and coordinated paint.
    updateField(next, { resyncPhysics, silent: true });
    controller.setRegister(drawDifferent('finish', REGISTERS, controller.state.register));
  }

  function shuffleStudio() {
    const fs = fstate();
    const pose = fs.silverHold ? { ...fs, pose: currentPose() } :
      applyPosePreset(fs, drawDifferent('pose', Object.keys(POSE_PRESETS), fs.posePreset));
    const [viewYaw, viewPitch] = drawDifferent('view', [[0,.04],[.42,.08],[1.38,.06]], null);
    const next = { ...pose, viewYaw, viewPitch,
      optic: drawDifferent('optic', OPTICS, fs.optic),
      symmetryFold: drawDifferent('fold', [3,5,6,10], fs.symmetryFold),
      mirrorSymmetry: Math.random() < .5 };
    // Preserve hand-placed nodes. Ring, Clear, Compare, Undo and Acquire remain deliberate.
    deal(next, !fs.silverHold);
  }

  function shuffleInstrument() {
    const fs = fstate();
    const resonators = {};
    for (const id of RESONATOR_JOINT_IDS) {
      resonators[id] = { ...fs.resonators[id], polarity: Math.random() < .5 ? -1 : 1, active: Math.random() > .23 };
    }
    if (!Object.values(resonators).some(r => r.active)) resonators.sternum.active = true;
    const next = { ...fs, pose: currentPose(), resonators };
    for (const [input, key] of els.ranges) {
      const count = Math.floor((Number(input.max) - Number(input.min)) / Number(input.step) + 1e-7);
      next[key] = +(Number(input.min) + Math.floor(Math.random() * (count + 1)) * Number(input.step)).toFixed(3);
    }
    deal(next);
  }

  function syncShuffleGlyph(snap) {
    if (els.drawer && !els.drawer.hidden) lightJewel(els.instrumentJewel, snap);
    if (els.wardrobeDrawer && !els.wardrobeDrawer.hidden) lightJewel(els.wardrobeJewel, snap);
    if (els.studio && !els.studio.hidden) lightJewel(els.studioJewel, snap);
    const t=snap.domains.ambient;
    const still=snap.ambient_frozen || controller.state.clock.reducedMotion;
    const finish = registerIndex();
    const foils = finish === 1 ? ['#d9bc7a','#b2caff','#bd97e9','#def4ff']
      : finish === 2 ? ['#9c451f','#9b761c','#17465c','#9c3044'] : null;
    const radiance=computePhasonicInterference(t*.12,.86);
    for (const [btn, lastTime] of [[els.shuffleBtn, lastShuffleTime], [els.materialShuffleBtn, lastMaterialShuffleTime], [els.mobileResetBtn, lastMobileResetTime]]) {
      if (!btn) continue;
      btn.style.setProperty('--jewel-hue',String(finish===1?228:finish===2?42:still?174:(t*54+radiance.periodic_d3*33)%360));
      btn.style.setProperty('--jewel-glow',String(still?.62:.57+.19*radiance.quasiperiodic_phi));
      const pull=still?0:Math.max(0,1-(t-lastTime)*3.1);
      for (const [i,layer] of [...btn.querySelectorAll('.foundry-shuffle-stratum')].entries()) {
        const w=computePhasonicInterference(i*.19+t*.13,.86);
        const dy=still?0:w.interference*1.45+(i-1.5)*pull*2.2;
        const sx=still?1:1+w.quasiperiodic_phi*.10-pull*.17;
        layer.style.transform=`translateY(${dy.toFixed(2)}px) scaleX(${sx.toFixed(3)})`;
        layer.style.color=foils ? foils[i % 4] : `hsl(${still?174:(t*76+i*78+w.periodic_d3*24)%360} 96% 80%)`;
        layer.style.fontVariationSettings=`"wght" ${Math.round(650+w.quasiperiodic_phi*120)}`;
      }
    }
  }

  let livePose = null;
  let physSim = null;
  let activeDragPin = null;
  let preserveLivePhysicsOnState = false;
  let cachedMeshPose = null;
  let cachedSegKey = '';
  let cachedSegBundle = null;
  let nextPaintDeadline = -Infinity;
  let paintDirty = true;
  let paintInProgress = false;
  let glContextLost = false;
  let staticRetryId = null;
  let performanceStats = {physicsSteps:0,droppedSimulationSeconds:0,paints:0,gpuBusySkips:0,lastPhysicsMs:0,lastPaintMs:0,physicsLaneSubmitted:0,physicsLaneAdmitted:0,physicsLaneSync:0,physicsLaneDiscarded:0};
  let cachedMeshGeo = null;
  let cachedCoutureGeo = null;
  let coutureDyn = createCoutureDynamicsState();
  let lastCoutureTime = null;
  let lastPhysicsTime = null;
  let physicsAccumulator = 0;
  let simulationTime = null;
  const FIXED_PHYSICS_DT = 1 / 120;
  const MAX_PHYSICS_STEPS = 4;

  let laneWorker=null,laneUrl=null,laneDisabled=false,lanePending=null,laneReady=[];
  let laneEpoch=0,laneSequence=0,laneMode=null,laneId=0;
  function invalidatePhysicsLane(){
    laneEpoch++;laneSequence=0;laneMode=null;
    performanceStats.physicsLaneDiscarded+=laneReady.length;laneReady=[];
    // Keep one stale request in flight until its reply; never queue behind it.
  }
  function releaseLaneUrl(){if(laneUrl){URL.revokeObjectURL(laneUrl);laneUrl=null;}}
  function stopPhysicsLane(){
    invalidatePhysicsLane();laneWorker?.terminate();laneWorker=null;lanePending=null;releaseLaneUrl();
  }
  function ensurePhysicsLane(){
    if(laneDisabled||typeof Worker!=='function'||typeof Blob!=='function')return false;
    if(laneWorker)return true;
    try{
      laneUrl=URL.createObjectURL(new Blob([PASSIVE_PHYSICS_WORKER_SOURCE],{type:'text/javascript'}));
      laneWorker=new Worker(laneUrl);
      laneWorker.onerror=()=>{laneDisabled=true;stopPhysicsLane();};
      laneWorker.onmessage=({data:d})=>{
        releaseLaneUrl();
        const p=lanePending;lanePending=null;
        if(!p||d.id!==p.id||!Array.isArray(d.frames)||d.frames.length!==p.count){laneDisabled=true;stopPhysicsLane();return;}
        if(p.epoch!==laneEpoch||p.mode!==laneMode){performanceStats.physicsLaneDiscarded+=d.frames.length;return;}
        const fresh=d.frames.filter(f=>f.step>laneSequence);
        performanceStats.physicsLaneDiscarded+=d.frames.length-fresh.length;
        let expected=(laneReady.at(-1)?.step??laneSequence)+1;
        for(const f of fresh){if(f.step!==expected++||!f.sim?.pose||!Number.isFinite(f.time)){laneDisabled=true;stopPhysicsLane();return;}}
        laneReady.push(...fresh);
      };
      return true;
    }catch{laneDisabled=true;stopPhysicsLane();return false;}
  }
  function requestPhysicsPrefix(mode, choreography = true){
    if(lanePending||laneReady.length>2||!ensurePhysicsLane())return;
    const tail=laneReady.at(-1);
    const start=tail?.step??laneSequence,time=tail?.time??simulationTime,count=MAX_PHYSICS_STEPS-laneReady.length;
    if(count<=0)return;
    const id=++laneId;lanePending={id,epoch:laneEpoch,mode: `${mode}:${choreography ? 'DANCE' : 'RAGDOLL'}`,count};
    try{
      laneWorker.postMessage({id,start,time,count,dt:FIXED_PHYSICS_DT,mode,choreography,sim:tail?.sim??physSim});
      performanceStats.physicsLaneSubmitted+=count;
    }catch{laneDisabled=true;stopPhysicsLane();}
  }
  function exactPhysicsStep(opts,eligible){
    if(eligible){
      const seq=++laneSequence,f=laneReady[0];
      if(f&&f.step===seq&&Object.is(f.time,opts.time)){
        laneReady.shift();physSim=f.sim;performanceStats.physicsLaneAdmitted++;
        return physSim.pose;
      }
      if(f){invalidatePhysicsLane();laneMode=`${opts.gravityMode}:${opts.choreography !== false ? 'DANCE' : 'RAGDOLL'}`;laneSequence=1;}
    }
    performanceStats.physicsLaneSync++;
    return stepBodyPhysics(physSim,currentPose(),opts);
  }
  function resetPhysicsClock(t = controller.state.clock.snapshot().domains.ambient) {
    invalidatePhysicsLane();
    physicsAccumulator = 0;
    lastPhysicsTime = t;
    simulationTime = t;
    nextPaintDeadline = -Infinity;
    paintDirty = true;
  }
  const holdState = () => fstate().silverHold ? 'HELD' : 'LIVE';

  const fstate = () => controller.state.foundryState || DEFAULT_BODY_STATE;
  const currentPose = () => livePose || fstate().pose;

  const registerIndex = () => (
    controller.state.register === 'VELLUM_FOLIO' ? 2 : (controller.state.register === 'OBSIDIAN_CAUSTIC' ? 1 : 0)
  );

  function cloneState(st) {
    return JSON.parse(JSON.stringify(st));
  }

  function pushUndo(snapshot = null) {
    if (wristStudy) {wristStudy.changed=true;return;}
    const snap = cloneState(snapshot || { ...fstate(), pose: currentPose() });
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    if (els.undoBtn) els.undoBtn.disabled = !!wristStudy || undoStack.length === 0;
  }

  function updateField(nextState, { pushHistory = true, resyncPhysics = false, silent = false } = {}) {
    if (pushHistory) pushUndo();
    const normalized = normalizeBodyState({ ...nextState, gravityMode: 'AETHER' });
    if (resyncPhysics || normalized.gravityMode === 'POSE' || !physSim) {
      livePose = cloneState(normalized.pose);
      physSim = createPhysicsSimulationState(livePose);
      resetCoutureDynamics(coutureDyn);
      lastCoutureTime = null;
      resetPhysicsClock();
    } else {
      preserveLivePhysicsOnState = true;
    }
    // updateFoundryState synchronously emits; onState owns both operations.
    controller.updateFoundryState(normalized, { silent });
  }

  function clientToStageCoords(ev) {
    const m = overlayObs ? overlayObs.get() : { width: 960, height: 640 };
    if (els.loomCanvas) {
      const r = els.loomCanvas.getBoundingClientRect();
      canvasLeft = r.left;
      canvasTop = r.top;
    }
    const sx = ev.clientX - canvasLeft;
    const sy = ev.clientY - canvasTop;
    const scale = Math.max(1, Math.min(m.width, m.height) * 0.42);
    return {
      sx,
      sy,
      normX: (sx - m.width * 0.5) / scale,
      normY: (sy - m.height * 0.5) / scale,
      m,
      scale
    };
  }

  function findNearestEmitterIndex(fs, sx, sy, m) {
    const cx = m.width * 0.5;
    const cy = m.height * 0.5;
    const scale = Math.min(m.width, m.height) * 0.42;
    const list = fs.emitters || [];
    let bestIdx = -1;
    let bestD2 = 22 * 22;
    for (let i = 0; i < list.length; i++) {
      const em = list[i];
      const px = cx + em.x * scale;
      const py = cy + em.y * scale;
      const d2 = (px - sx) ** 2 + (py - sy) ** 2;
      if (d2 <= bestD2) {
        bestD2 = d2;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function getProjectedViewportMetrics() {
    const m = overlayObs ? overlayObs.get() : { width: 960, height: 640, dpr: 1, backingW: 960, backingH: 640 };
    const cx = m.width * 0.5;
    const cy = m.height * 0.5;
    const stageScale = Math.min(m.width, m.height) * 0.42;
    return { m, cx, cy, stageScale, vp: { cx, cy, stageScale, fov: 4.2 } };
  }

  function getFreeEmittersScreen(fs, cx, cy, stageScale) {
    return (fs.emitters || []).map((em, i) => ({
      ...em,
      index: i,
      x: cx + em.x * stageScale,
      y: cy + em.y * stageScale
    }));
  }

  function paintFrame(clockSnap, fromClock=false) {
    if (!root || !els.loomCanvas) return;
    // Non-clock events invalidate, rather than issuing a second expensive draw
    // in the same host frame. Static/reduced-motion still paints immediately.
    if (!fromClock && clockSnap.running && !clockSnap.ambient_frozen) {paintDirty=true;return;}
    if (paintInProgress) {paintDirty=true;return;}
    if (fromClock && !paintDirty && clockSnap.domains.ambient+.00075<nextPaintDeadline) return;
    if(glPipe && !glContextLost && !glPipe.ready()){
      performanceStats.gpuBusySkips++;paintDirty=true;
      // No perpetual child animation loop. A held/static event that could not
      // submit is retried only until its latest invalidation has been painted.
      if(!clockSnap.running && staticRetryId===null){staticRetryId=requestAnimationFrame(()=>{staticRetryId=null;if(root&&paintDirty)paintFrame(controller.state.clock.snapshot());});}
      return;
    }
    paintInProgress=true;
    try {
    paintDirty=false;nextPaintDeadline=foundryPaintDeadline(nextPaintDeadline,clockSnap.domains.ambient);
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const { m, cx, cy, stageScale, vp } = getProjectedViewportMetrics();
    if (els.loomCanvas.width !== m.backingW || els.loomCanvas.height !== m.backingH) {
      els.loomCanvas.width = m.backingW;
      els.loomCanvas.height = m.backingH;
    }

    const fs = fstate();
    const activeState = { ...fs, pose: currentPose() };
    const t = clockSnap.domains.ambient;
    const frozenBgTime = (typeof window !== 'undefined' && typeof window.__TSFT_FREEZE_BG_TIME__ === 'number' && Number.isFinite(window.__TSFT_FREEZE_BG_TIME__))
      ? window.__TSFT_FREEZE_BG_TIME__
      : null;

    const fk = evaluateManikinFK(activeState.pose);
    const camR = cameraTransformMatrix(activeState.viewYaw, activeState.viewPitch);
    const segKey = `${activeState.viewYaw}|${activeState.viewPitch}|${m.width}|${m.height}|${activeState.geomMode}`;
    let segBundle;
    if (cachedSegBundle && cachedSegBundle.pose === activeState.pose && cachedSegKey === segKey) {
      segBundle = cachedSegBundle.bundle;
    } else {
      segBundle = buildManikinSegments3D(fk, {
        viewYaw: activeState.viewYaw,
        viewPitch: activeState.viewPitch,
        width: m.width,
        height: m.height,
        // Only the ribbon and swarm modes consume the full ring grid.
        jointsOnly: !['mesh','swarm'].includes(activeState.geomMode)
      });
      cachedSegKey = segKey;
      cachedSegBundle = { pose: activeState.pose, bundle: segBundle };
    }
    if (glPipe && !glContextLost && activeState.showManikin && activeState.geomMode !== 'swarm' && cachedMeshPose !== activeState.pose) {
      cachedMeshGeo = buildWebGLManikinGeometry(fk,{reuseData:cachedMeshGeo?.data,includeSegments:false});
      cachedMeshPose = activeState.pose;
    }
    const coutureFrozen = Boolean(clockSnap.ambient_frozen || activeState.silverHold);
    const coutureDt = lastCoutureTime === null ? 0 : Math.max(0, t - lastCoutureTime);
    lastCoutureTime = t;
    stepCoutureDynamics(coutureDyn, fk, coutureDt, coutureFrozen);
    if (glPipe && !glContextLost && activeState.showManikin && activeState.geomMode !== 'swarm') {
      cachedCoutureGeo = buildCouture3DGeometry(fk, {
        dyn: coutureDyn,
        time: t,
        twist: activeState.twist,
        gain: activeState.gain,
        wardrobe: activeState.wardrobe,
        reuseData: cachedCoutureGeo?.data || null
      });
    }

    const sources = extractProjectedSources3D(activeState, fk);
    const freeEmittersScreen = getFreeEmittersScreen(activeState, cx, cy, stageScale);
    const project3D = (pt3) => projectWorldPoint(pt3, camR, vp);

    const ctx = els.loomCanvas.getContext('2d');
    ctx.save();
    ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
    ctx.clearRect(0, 0, m.width, m.height);
    if (!glPipe || glContextLost) {
      // Safe 2D fallback backdrop + anatomical wireframe when WebGL2 is unavailable (`TSFT-46`)
      ctx.fillStyle = ['#060814','#080919','#f4efe4'][registerIndex()];
      ctx.fillRect(0, 0, m.width, m.height);
      ctx.save();
      ctx.strokeStyle = activeState.silverHold ? (registerIndex() === 2 ? '#586473' : '#e8f1ff') : ['#00f5d4','#b6c9ff','#1a2538'][registerIndex()];
      ctx.lineWidth = 2.2;
      for (const [aId, bId] of (activeState.showManikin?RIGID_BONE_EDGES:[])) {
        const a2 = segBundle.joints2D[aId], b2 = segBundle.joints2D[bId];
        if (!a2 || !b2) continue;
        ctx.beginPath();
        ctx.moveTo(a2.x, a2.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    const modeOverlay = prepareModeBuffersAndPaintOverlay(ctx, {
      width: m.width,
      height: m.height,
      state: activeState,
      fk,
      segBundle,
      sources,
      freeEmittersScreen,
      activeJointId,
      hoverJointId,
      draggingJointId: dragTarget?.kind === 'JOINT' ? dragTarget.jointId : null,
      hoverEmitterIdx,
      draggingEmitterIdx: dragTarget?.kind === 'EMITTER' ? dragTarget.index : -1,
      unreachableTarget,
      time: t,
      qualityState,
      project3D,
      coutureDyn,
      regIdx: registerIndex()
    });
    lastParticipation = modeOverlay.participation;
    ctx.restore();

    if (glPipe && !glContextLost) {
      const gm = glObs ? glObs.get() : { backingW: m.backingW, backingH: m.backingH };
      const crownSource = sources.find((s) => s.id === 'crown') || sources[0] || { x: 0, y: -0.22 };
      const footY = Math.max(fk.joints.lToe[1], fk.joints.rToe[1], fk.joints.lAnkle[1], fk.joints.rAnkle[1]) + 0.035;
      glPipe.render({
        width: gm.backingW,
        height: gm.backingH,
        fieldMode: activeState.fieldMode,
        optic: activeState.optic,
        fold: activeState.symmetryFold,
        regIdx: registerIndex(),
        gain: activeState.gain,
        twist: activeState.twist,
        dispersion: activeState.dispersion,
        latticeCoupling: activeState.latticeCoupling,
        probeX: crownSource.x,
        probeY: crownSource.y,
        sources,
        showManikin: activeState.showManikin,
        geomMode: activeState.geomMode,
        silverHold: activeState.silverHold,
        camMat: [camR[0], camR[3], camR[6], camR[1], camR[4], camR[7], camR[2], camR[5], camR[8]],
        meshData: cachedMeshGeo?.data || null,
        meshRevision:cachedMeshPose,
        vertexCount: cachedMeshGeo?.vertexCount || 0,
        coutureData: cachedCoutureGeo?.data || null,
        coutureDiademVerts: cachedCoutureGeo?.diademVerts || 0,
        coutureGownStart: cachedCoutureGeo?.gownStart || 0,
        coutureGownVerts: cachedCoutureGeo?.gownVerts || 0,
        coutureVeilStart: cachedCoutureGeo?.veilStart || 0,
        coutureVeilVerts: cachedCoutureGeo?.veilVerts || 0,
        groundOrigin: [0, Math.max(0.785, footY), 0],
        pelvisXZ: [fk.joints.pelvis[0], fk.joints.pelvis[2]],
        floorAstrolabe: activeState.wardrobe?.floorRing !== false,
        meshRibbonData: modeOverlay.meshRibbonData,
        meshRibbonVerts: modeOverlay.meshRibbonVerts,
        swarmPointsData: modeOverlay.swarmPointsData,
        swarmPointCount: modeOverlay.swarmPointCount,
        time: t,
        bgTime: frozenBgTime
      });
    }

    const ms = performance.now()-t0;performanceStats.paints++;performanceStats.lastPaintMs=ms;
    if (els.drawer && !els.drawer.hidden && els.perfStat) {
      els.perfStat.textContent = `${ms.toFixed(1)} ms · ${sources.length} src · ${GRAVITY_ENVIRONMENTS[activeState.gravityMode]?.label || activeState.gravityMode}`;
    }
    } finally {paintInProgress=false;}
  }

  function syncFreeControls(fs) {
    if (!root) return;
    const q = s => root.querySelector(s);
    const count = fs.emitters.length;
    q('.free-light-tools').inert=!!wristStudy?.isolated;
    q('[data-act=harmonicRing]').disabled=!!wristStudy?.isolated;
    q('[data-act=tryWrists]').textContent=wristStudy?'Return to wrist study':'Try two wrists';
    q("[data-el=freeCount]").textContent = count + "/" + MAX_FREE_EMITTERS;
    q("[data-act=cancelPlacement]").hidden = !placementSign;
    if(q("[data-el=placementMessage]").textContent !== placementMessage) q("[data-el=placementMessage]").textContent = placementMessage;
    const list = q("[data-el=freeSelect]");
    const fingerprint = fs.emitters.map(e => e.id+":"+e.polarity).join("|");
    if (list.dataset.fingerprint !== fingerprint) {
      list.replaceChildren(...fs.emitters.map((e,i)=>new Option("Light "+(i+1)+" · "+(e.polarity===1?"+":"−"),String(i))));
      list.dataset.fingerprint=fingerprint;
    }
    selectedEmitter=Math.max(0,Math.min(selectedEmitter,count-1));
    if(count) list.value=String(selectedEmitter);
    for(const act of ["flipFree","removeFree","moveAt"]) q("[data-act="+act+"]").disabled=!count;
    q("[data-act=clearNodes]").disabled=!count;
  }

  function syncUI() {
    if (!root) return;
    const fs = fstate();
    const pose = currentPose();
    const fk = evaluateManikinFK(pose);
    const err = measureBoneLengthInvariantError(fk);
    const grav = GRAVITY_ENVIRONMENTS[fs.gravityMode] || GRAVITY_ENVIRONMENTS.POSE;
    const acq = acquirePhasonFromBodyField({ ...fs, pose });
    lastAcquisition = acq;

    if (els.sealSub) {
      const mirTxt = fs.mirrorSymmetry ? ' · Mirror' : ' · Independent';
      els.sealSub.textContent = `${MODE_LABELS[fs.geomMode] || fs.geomMode} · ${FIELD_LABELS[fs.fieldMode] || fs.fieldMode} · Aether${mirTxt} · σ (${acq.sigmaActual[0].toFixed(3)}, ${acq.sigmaActual[1].toFixed(3)})`;
    }

    for (const b of els.geomBtns || []) {
      b.setAttribute('aria-pressed', b.dataset.geom === fs.geomMode ? 'true' : 'false');
    }
    for (const b of els.fieldBtns || []) {
      b.setAttribute('aria-pressed', b.dataset.field === fs.fieldMode ? 'true' : 'false');
    }
    for (const b of els.foldBtns || []) {
      b.setAttribute('aria-pressed', Number(b.dataset.fold) === fs.symmetryFold ? 'true' : 'false');
    }
    if (els.mirrorBtn) {
      els.mirrorBtn.setAttribute('aria-pressed', fs.mirrorSymmetry ? 'true' : 'false');
    }
    if (els.manikinBtn) {
      els.manikinBtn.textContent = fs.showManikin ? 'Figure visible' : 'Figure hidden';
      els.manikinBtn.setAttribute('aria-pressed', fs.showManikin ? 'true' : 'false');
    }
    if (els.coupleBtn) {
      els.coupleBtn.textContent = fs.coupleBodyToField ? 'Body lights linked' : 'Body lights detached';
      els.coupleBtn.setAttribute('aria-pressed', fs.coupleBodyToField ? 'true' : 'false');
    }
    if (els.wardrobeBtn && els.wardrobeDrawer) {
      els.wardrobeBtn.setAttribute('aria-pressed', els.wardrobeDrawer.hidden ? 'false' : 'true');
      els.wardrobeBtn.setAttribute('aria-expanded', els.wardrobeDrawer.hidden ? 'false' : 'true');
    }
    syncFreeControls(fs);
    const wd = fs.wardrobe || DEFAULT_WARDROBE;
    for (const b of els.garmentBtns || []) {
      b.setAttribute('aria-pressed', wd[b.dataset.garment] ? 'true' : 'false');
    }
    for (const b of els.danceBtns || []) {
      const isDance = b.dataset.dance === 'dancer';
      b.setAttribute('aria-pressed', (wd.choreography !== false) === isDance ? 'true' : 'false');
    }
    if (els.wardrobeCount) {
      const worn = ['bodice', 'skirt', 'sleeves', 'diadem'].filter((k) => wd[k]).length;
      const moveLabel = wd.choreography !== false ? 'Dancer Aether' : 'Free Ragdoll';
      els.wardrobeCount.textContent = `${worn}/4 garments · Trails ${wd.trails?'on':'off'} · Floor ${wd.floorRing?'on':'off'} · ${moveLabel}`;
    }
    if (els.undoBtn) els.undoBtn.disabled = !!wristStudy || undoStack.length === 0;
    if (els.opticSelect && els.opticSelect.value !== fs.optic) els.opticSelect.value = fs.optic;
    if (els.presetSelect && els.presetSelect.value !== fs.posePreset) {
      if (fs.posePreset === 'CUSTOM' && !els.presetSelect.querySelector('option[value="CUSTOM"]')) {
        const opt = document.createElement('option');
        opt.value = 'CUSTOM';
        opt.textContent = 'Custom Pose';
        els.presetSelect.appendChild(opt);
      }
      els.presetSelect.value = fs.posePreset;
    }


    if (els.gainSlider) els.gainSlider.value = String(fs.gain);
    if (els.twistSlider) els.twistSlider.value = String(fs.twist);
    if (els.dispSlider) els.dispSlider.value = String(fs.dispersion);
    if (els.latSlider) els.latSlider.value = String(fs.latticeCoupling);
    if (els.acqSlider) els.acqSlider.value = String(fs.acquisitionGain);
    if (els.yawSlider) els.yawSlider.value = String(fs.viewYaw);
    if (els.pitchSlider) els.pitchSlider.value = String(fs.viewPitch);

    if (els.resGrid) {
      const buttons = els.resGrid.querySelectorAll('button[data-res-id]');
      for (const b of buttons) {
        const r = fs.resonators[b.dataset.resId];
        if (!r) continue;
        const sign = !r.active ? '○' : (r.polarity >= 0 ? '+' : '−');
        b.textContent = `${sign} ${jointLabel(b.dataset.resId)}`;
        b.setAttribute('aria-label', jointLabel(b.dataset.resId) + (r.active ? r.polarity > 0 ? ', positive' : ', negative' : ', muted'));
        b.classList.toggle('is-neg', r.active && r.polarity < 0);
        b.classList.toggle('is-muted', !r.active);
        b.classList.toggle('is-selected', b.dataset.resId === activeJointId);
      }
    }

    if (els.acqTelemetry) {
      const m = acq.metrics;
      const quad = evaluateQuadratureReferenceCounterexample();
      els.acqTelemetry.textContent = JSON.stringify({
        regime: grav.id,
        silver_hold: Boolean(fs.silverHold),
        max_bone_length_err: Number(err.maxAbsError.toExponential(2)),
        ik_status: lastDragResult.status,
        active_joint: activeJointId,
        acquired_sigma: acq.sigmaActual,
        coherent_intensity: m.coherent_intensity,
        incoherent_reference: m.incoherent_reference,
        amplitude_sum_upper_bound: m.coherent_amplitude_upper_bound,
        quadrature_90_ref: `${quad.coherent_intensity}/${quad.incoherent_reference}/${quad.coherent_amplitude_upper_bound}`,
        compared_sigma: bookmarkedCompare ? bookmarkedCompare.sigmaActual : null
      }, null, 2);
    }
  }

  function initArchiveFoundry() {
    if (!els.archFoundryCanvas) return;
    const r = els.archFoundryCanvas.getBoundingClientRect();
    const vp = { w: Math.max(240, Math.round(r.width || 420)), h: Math.max(180, Math.round(r.height || 300)) };
    els.archFoundryCanvas.width = vp.w;
    els.archFoundryCanvas.height = vp.h;
    createFoundryRenderer(els.archFoundryCanvas, { preferGPU: true }).then((inst) => {
      archFoundry = inst;
      paintArchiveFrame(controller.state.clock.snapshot());
    }).catch(() => {});
  }

  function paintArchiveFrame(clockSnap) {
    if (!archiveOpen) return;
    const fs = fstate();
    const pose = currentPose();
    const fk = evaluateManikinFK(pose);
    const t = clockSnap.domains.ambient;
    if (archFoundry) {
      archFoundry.paint({
        optic: fs.optic,
        model: { gain: fs.gain, witness: 0.85, voltage: 0.9, twist: fs.twist },
        pointer: { x: fk.joints.crown[0], y: fk.joints.crown[1] },
        time: t
      });
    }
    if (els.archGeomCanvas) {
      const rect = els.archGeomCanvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 420));
      const h = Math.max(180, Math.round(rect.height || 300));
      if (els.archGeomCanvas.width !== w || els.archGeomCanvas.height !== h) {
        els.archGeomCanvas.width = w;
        els.archGeomCanvas.height = h;
      }
      const gctx = els.archGeomCanvas.getContext('2d');
      gctx.save();
      gctx.fillStyle = '#070910';
      gctx.fillRect(0, 0, w, h);
      const sources = ['TAU-GATE', 'D3-MOIRE', 'PHI-QUASI'];
      if (fs.geomMode === 'cuirass') {
        paintFoldedCuirass(gctx, buildFoldedCuirass({ width: w, height: h, time: t, sourceIds: sources, beatToGeometryGain: fs.gain }), { intensity: 1 });
      } else {
        paintOpalineCouture(gctx, coutureGeometry({ width: w, height: h, time: t, sourceIds: sources, devicePixelRatio: 1 }));
      }
      gctx.restore();
    }
  }

  function mount(container) {
    root = document.createElement('section');
    root.className = 'fullbleed-room foundry-room';
    function tools(scope, close, label) {
      return `<button type="button" class="drawer-jewel" data-act="mix${scope}" aria-label="Shuffle ${label} and exhibition aesthetic">${shuffleJewel}</button>
        <button type="button" data-act="${close}" aria-label="Close ${label}">×</button>`;
    }
    root.innerHTML = `
      <canvas class="fullbleed-gl-under" data-el="glCanvas" aria-hidden="true"></canvas>
      <canvas class="fullbleed-canvas" data-el="loomCanvas" tabindex="0" aria-label="The Body of Light: drag the floating figure, release to drift; use the existing Rest control to pause ambient motion; choose Place light to plant a free source; drag empty stage to orbit"></canvas>

      <div class="floating-seal">
        <div class="seal-title">The Body of Light · Reciprocal Optical Vessel</div>
        <div class="seal-sub mono" data-el="sealSub"></div>
        <button type="button" class="pill foundry-guide-entry" data-act="openGuide" aria-controls="light-guide">Light guide</button>
      </div>

      <div class="foundry-placement" data-el="placementStatus">
        <button type="button" class="pill" data-act="tryWrists">Try two wrists</button>
        <button type="button" class="pill" data-act="openPlacement">Free lights</button><span class="mono" data-el="freeCount"></span>
        <button type="button" class="pill" data-act="cancelPlacement" hidden>Cancel placement</button>
        <span role="status" data-el="placementMessage"></span>
      </div>
      <span class="foundry-placement-preview" data-el="placementPreview" aria-hidden="true" hidden></span>
      <div class="archive-overlay" data-el="archiveOverlay" hidden>
        <div class="archive-header">
          <strong>Source Archive · Untouched Antecedent Modules</strong>
          <button type="button" class="pill" data-act="closeArchive">Close ✕</button>
        </div>
        <div class="archive-duo">
          <canvas class="archive-canvas" data-el="archFoundryCanvas"></canvas>
          <canvas class="archive-canvas" data-el="archGeomCanvas"></canvas>
        </div>
        <div class="micro-sub mono">Direct preview of untouched inherited shaders &amp; garment modules (<code>src/antecedent/</code>).</div>
      </div>

      <button type="button" class="foundry-shuffle" data-act="shuffleBackground" aria-label="Shuffle Room III optical background and exhibition aesthetic" title="Shuffle the optical background and finish"><span class="foundry-shuffle-glyph" aria-hidden="true"><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span></span></button>
      <button type="button" class="pill tsft-mobile-controls" data-act="mobileControls" aria-expanded="false" aria-controls="tsft-foundry-console">Instrument</button>
      <div id="tsft-foundry-console" class="foundry-dock" aria-label="Room III instrument controls">
      <div class="console-switch" role="group" aria-label="Body of Light controls">
        <button type="button" data-panel="light">Light</button>
        <button type="button" data-panel="dress">Material</button>
        <button type="button" data-panel="studio">Studio</button>
        <button type="button" data-panel="reset">Reset</button>
        <button type="button" data-act="closeControls" aria-label="Close controls">×</button>
      </div>
      <div class="foundry-field-dock" role="group" aria-label="Light field, coupling and reset controls">
        <section class="foundry-control-group" aria-label="Light field"><span class="foundry-group-title">Light field</span><div class="foundry-group-controls">
        <button type="button" class="pill" data-field="V3_CAUSTIC" aria-pressed="true">V3 Caustic</button>
        <button type="button" class="pill" data-field="V2_CAUSTIC" aria-pressed="false">V2 Baseline</button>
        <button type="button" class="pill" data-field="SIGNED_PSI" aria-pressed="false">Signed Ψ</button>
        </div></section><section class="foundry-control-group" aria-label="Coupling"><span class="foundry-group-title">Coupling</span><div class="foundry-group-controls">
        <button type="button" class="pill" data-act="toggleManikin" aria-pressed="true">Manikin: On</button>
        <button type="button" class="pill" data-act="toggleCouple" aria-pressed="true">Couple: On</button>
        </div></section>
        <section class="foundry-control-group" aria-label="Reset"><span class="foundry-group-title">Reset</span><div class="foundry-group-controls">
        <button type="button" class="pill" data-act="resetRoom" title="Reset full Room III playground">Reset Room</button>
        <button type="button" class="pill" data-act="resetPose" title="Reset manikin joints to neutral studio pose">Reset Pose</button>
        <button type="button" class="pill" data-act="resetMaterial" title="Remove all dress and switch back to 39-Swarm bare">Reset Material</button>
        <button type="button" class="pill" data-act="mobileResetRoom" title="Clear the field, release Hold, and restore the neutral bare 39-Swarm pose">Bare starting pose</button>
        </div></section>
      </div>

        <div class="foundry-control-bank foundry-material-bank"><section class="foundry-control-group foundry-materials" aria-label="Material"><span class="foundry-group-title">Material</span><div class="foundry-group-controls"><button type="button" class="pill" data-geom="swarm" aria-pressed="true">39-Swarm</button><button type="button" class="pill" data-geom="opaline" aria-pressed="false">Opaline</button><button type="button" class="pill" data-geom="mesh" aria-pressed="false">Mesh</button><button type="button" class="pill" data-geom="cuirass" aria-pressed="false">Cuirass</button><button type="button" class="material-shuffle" data-act="shuffleMaterial" aria-label="Shuffle Material, Armoire and exhibition aesthetic" title="Shuffle Material and Armoire"><span class="foundry-shuffle-glyph" aria-hidden="true"><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span><span class="foundry-shuffle-stratum">𝌋‌</span></span></button></div></section><section class="foundry-control-group foundry-armoire-group" aria-label="Armoire"><span class="foundry-group-title">Armoire</span><div class="foundry-group-controls"><button type="button" class="pill" data-act="toggleWardrobe" aria-expanded="false" aria-controls="tsft-wardrobe-drawer">Enter ⌃</button></div></section></div>
        <div class="foundry-control-bank foundry-action-bank"><section class="foundry-control-group " aria-label="Studio"><span class="foundry-group-title">Studio</span><div class="foundry-group-controls"><label class="foundry-select-label">Optics<select class="foundry-inline-select" data-el="opticSelect" aria-label="Optical Caustic Mode"></select></label></div></section></div>
        <details class="foundry-edit-disclosure"><summary>Studio · Composition · Acquire</summary><div class="foundry-control-bank foundry-edit-bank">
          <div class="drawer-head"><strong>Studio · Composition · Acquire</strong>${tools('Studio','closeStudio','Studio')}</div>
          <section class="foundry-control-group " aria-label="Symmetry"><span class="foundry-group-title">Symmetry</span><div class="foundry-group-controls"><button type="button" class="pill" data-fold="3" aria-pressed="false">3f</button><button type="button" class="pill" data-fold="5" aria-pressed="false">5f</button><button type="button" class="pill" data-fold="6" aria-pressed="false">6f</button><button type="button" class="pill" data-fold="10" aria-pressed="true">10f</button></div></section><section class="foundry-control-group" aria-label="Pose"><span class="foundry-group-title">Pose</span><div class="foundry-group-controls"><label class="foundry-select-label">Pose<select class="foundry-inline-select" data-el="presetSelect" aria-label="Pose Preset"></select></label></div></section><section class="foundry-control-group " aria-label="View"><span class="foundry-group-title">View</span><div class="foundry-group-controls"><button type="button" class="pill" data-cam="front" title="Front studio angle">Front</button><button type="button" class="pill" data-cam="threeQuarter" title="3/4 sculptural angle">3/4</button><button type="button" class="pill" data-cam="side" title="Profile view">Side</button></div></section><section class="foundry-control-group " aria-label="Composition"><span class="foundry-group-title">Composition</span><div class="foundry-group-controls"><button type="button" class="pill" data-act="harmonicRing" title="Plant harmonic ring of free stage resonators">Harmonic Ring</button><button type="button" class="pill" data-act="mirror" aria-pressed="false" title="Toggle bilateral limb mirroring">Mirror</button><button type="button" class="pill" data-act="clearNodes" title="Clear planted free stage emitters">Clear free lights</button><button type="button" class="pill" data-act="undo" disabled title="Undo last Room III edit">Undo</button></div></section><section class="foundry-control-group " aria-label="Acquisition"><span class="foundry-group-title">Acquisition</span><div class="foundry-group-controls"><button type="button" class="pill" data-act="bookmarkCompare" title="Bookmark current σ for equivalence comparison">Compare</button><button type="button" class="pill pill-gold pill-preserve-case" data-act="acquireFloor" title="Acquire static Ψ(t=0) phason moment into Room I Floor σ">Acquire → Floor σ</button><button type="button" class="pill" data-act="toggleDrawer" aria-expanded="false">Open Instrument ⌃</button></div></section></div></details>
      </div>

      <div id="tsft-wardrobe-drawer" class="glass-drawer foundry-wardrobe-drawer" data-el="wardrobeDrawer" hidden>
        <div class="drawer-head">
          <strong>Armoire · Dress the Vessel</strong>
          ${tools('Wardrobe','closeWardrobe','Armoire')}
        </div>
        <div class="mono micro-sub" data-el="wardrobeCount"></div>
        <div class="wardrobe-section">
          <span class="foundry-group-title">Ensembles</span>
          <div class="action-row">
            <button type="button" class="pill" data-act="wardrobeFull">Fully Dress</button>
            <button type="button" class="pill" data-act="wardrobeGown">Couture Gown</button>
            <button type="button" class="pill" data-act="wardrobeCrown">Crown &amp; Trails</button>
            <button type="button" class="pill" data-act="wardrobeBare">Bare Manikin</button>
          </div>
        </div>
        <div class="wardrobe-section">
          <span class="foundry-group-title">Garments &amp; Trails</span>
          <div class="action-row">
            <button type="button" class="pill" data-garment="bodice" aria-pressed="false">Bodice</button>
            <button type="button" class="pill" data-garment="skirt" aria-pressed="false">Pleated Skirt</button>
            <button type="button" class="pill" data-garment="sleeves" aria-pressed="false">Sleeve Veils</button>
            <button type="button" class="pill" data-garment="diadem" aria-pressed="false">Astrolabe Diadem</button>
            <button type="button" class="pill" data-garment="trails" aria-pressed="true">Silk Trails</button>
            <button type="button" class="pill" data-garment="floorRing" aria-pressed="true">Floor Astrolabe</button>
          </div>
        </div>
        <div class="wardrobe-section">
          <span class="foundry-group-title">Aether Motion</span>
          <div class="action-row">
            <button type="button" class="pill" data-dance="dancer" aria-pressed="true">Dancer Aether</button>
            <button type="button" class="pill" data-dance="ragdoll" aria-pressed="false">Free Ragdoll</button>
          </div>
        </div>
      </div>

      <div class="glass-drawer foundry-instrument-drawer" data-el="drawer" hidden>
        <div class="drawer-head">
          <strong>Body of Light Instrument · Radiometry &amp; Resonators <button type="button" data-act="helpLight" aria-controls="light-guide" aria-expanded="false" aria-label="Guide to the Body of Light">🛈</button></strong>
          ${tools('Instrument','closeDrawer','Body of Light Instrument')}
          <span class="mono micro-sub" data-el="perfStat"></span>
        </div>
        ${lightGuide}
        <button type="button" class="pill" data-act="backToGuide" hidden>Back to guide</button>
        <section class="wardrobe-section free-light-tools" aria-label="Free lights">
          <span class="foundry-group-title">Free lights</span>
          <p class="micro-sub">Choose a sign, then touch empty space. A normal tap never plants a light.</p>
          <div class="action-row"><button class="pill" type="button" data-place="1">Place light +</button><button class="pill" type="button" data-place="-1">Place light −</button></div>
          <div class="action-row"><label>Light <select data-el="freeSelect" aria-label="Select free light"></select></label><button class="pill" data-act="flipFree" type="button">Flip sign</button><button class="pill" data-act="removeFree" type="button">Remove</button></div>
          <div class="action-row"><label>X <input type="number" data-el="freeX" min="-0.95" max="0.95" step="any" value="0"></label><label>Y <input type="number" data-el="freeY" min="-0.95" max="0.95" step="any" value="0"></label><label>Sign <select data-el="freeSign"><option value="1">+</option><option value="-1">−</option></select></label><button class="pill" data-act="placeAt" type="button">Place at coordinates</button><button class="pill" data-act="moveAt" type="button">Move selected</button></div>
        </section>
        <div class="action-row res-mode">
          <span class="foundry-group-title">Tap a source to</span>
          <button type="button" class="pill" data-res-mode="flip" aria-pressed="true">Flip</button>
          <button type="button" class="pill" data-res-mode="mute" aria-pressed="false">Mute</button>
        </div>
        <div class="action-row" data-el="resGrid"></div>
        <div class="action-row light-ranges">
          <label class="cupola-slider-lbl mono">Gain <input type="range" min="0.1" max="1.0" step="0.02" value="0.82" data-el="gain"></label>
          <label class="cupola-slider-lbl mono">Twist <input type="range" min="0" max="1.0" step="0.02" value="0.46" data-el="twist"></label>
          <label class="cupola-slider-lbl mono">Dispersion <input type="range" min="0" max="1.0" step="0.02" value="0.42" data-el="disp"></label>
          <label class="cupola-slider-lbl mono">Lattice <input type="range" min="0" max="1.0" step="0.02" value="0.36" data-el="lat"></label>
          <label class="cupola-slider-lbl mono">Acq Gain <input type="range" min="0.2" max="2.5" step="0.05" value="1.0" data-el="acqGain"></label>
          <label class="cupola-slider-lbl mono">Cam Yaw <input type="range" min="-3.14" max="3.14" step="0.04" value="0.42" data-el="viewYaw"></label>
          <label class="cupola-slider-lbl mono">Cam Pitch <input type="range" min="-0.72" max="0.72" step="0.03" value="0.08" data-el="viewPitch"></label>
        </div>
        <pre class="spec-status mono" style="max-height:130px;margin:2px 0;font-size:10px" data-el="acqTelemetry"></pre>
        <div class="action-row">
          <button type="button" class="pill pill-rave" data-act="acquireCupola">Acquire → 6D Cupola E⊥</button>
          <button type="button" class="pill" data-act="archive" aria-pressed="false">Source Archive</button>
        </div>
      </div>
    `;
    // Reparent existing operative controls; no duplicate action or hidden tab stop.
    const find = selector => root.querySelector(selector);
    const dock = find('.foundry-dock'); dock.className='reparative-dock';
    const openings = find('.console-switch'); openings.className='reparative-openings'; openings.replaceChildren();
    for (const [act,label,id] of [['toggleDrawer','Light','room3-light'],['toggleWardrobe','Armoire','tsft-wardrobe-drawer'],['openStudio','Studio','room3-studio']]) {
      const b=find('[data-act='+act+']') || document.createElement('button');
      b.type='button'; b.dataset.act=act; b.textContent=label; b.className='pill';
      b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls',id); openings.append(b);
    }
    find('.tsft-mobile-controls').remove(); find('.foundry-armoire-group').remove();
    const material=find('.foundry-material-bank'); material.className='reparative-material'; dock.prepend(material);
    openings.append(find('[data-act=undo]'));
    const light=find('.foundry-instrument-drawer'); light.id='room3-light'; light.className='reparative-face';
    const wardrobe=find('.foundry-wardrobe-drawer'); wardrobe.className='reparative-face';
    const fields=find('.foundry-field-dock'); fields.className='reparative-fields';
    const reset=fields.querySelector('[aria-label=Reset]'); light.querySelector('.drawer-head').after(fields);
    const oldStudio=find('.foundry-edit-disclosure'), studio=document.createElement('section');
    studio.className='reparative-face reparative-studio'; studio.id='room3-studio'; studio.hidden=true;
    const bank=oldStudio.querySelector('.foundry-edit-bank'); bank.className='reparative-studio-body';
    const studioHeader=bank.querySelector('.drawer-head');
    studio.append(studioHeader,bank); oldStudio.remove();
    bank.prepend(find('.foundry-action-bank')); bank.append(reset); root.append(studio);
    const study=document.createElement('section'); study.className='reparative-face wrist-study'; study.hidden=true;
    study.innerHTML='<div class="drawer-head"><strong>Two hands, one field</strong><button type="button" data-study="restore" aria-label="Close and restore">×</button></div><p>Watch the space between the wrists. Use Rest for a fixed optical comparison; in motion, the figure can drift after each reading.</p><p>Isolation temporarily shows the figure, links body lights, selects Signed Ψ, lowers lattice to zero and mutes every other source. Your free lights are held for return.</p><button class="pill" data-study="isolate">Isolate the wrists</button><button class="pill" data-study="pose">Bring wrists closer</button><button class="pill" data-study="flip">Flip R Wrist</button><p data-el="study-reading" class="mono" role="status"></p><p>Read wrist separation in model units at the action. σ records the acquired phason coordinate, not brightness. Try a small separation or twist; return to Light for manual controls.</p><div class="action-row"><button class="pill" data-study="manual">Light instrument</button><button class="pill" data-study="restore">Restore my light</button><button class="pill" data-study="keep">Keep this study</button></div>';
    root.append(study);
    container.appendChild(root);

    const q = (s) => root.querySelector(s);
    els = {
      studio: q('.reparative-studio'),
      instrumentJewel: q('[data-act=mixInstrument]'),
      studioJewel: q('[data-act=mixStudio]'),
      wardrobeJewel: q('[data-act=mixWardrobe]'),
      glCanvas: q('[data-el="glCanvas"]'),
      loomCanvas: q('[data-el="loomCanvas"]'),
      sealSub: q('[data-el="sealSub"]'),
      drawer: q('[data-el="drawer"]'),
      wardrobeDrawer: q('[data-el="wardrobeDrawer"]'),
      wardrobeBtn: q('[data-act="toggleWardrobe"]'),
      wardrobeCount: q('[data-el="wardrobeCount"]'),
      garmentBtns: Array.from(root.querySelectorAll('[data-garment]')),
      danceBtns: Array.from(root.querySelectorAll('[data-dance]')),
      perfStat: q('[data-el="perfStat"]'),
      opticSelect: q('[data-el="opticSelect"]'),
      presetSelect: q('[data-el="presetSelect"]'),
      resGrid: q('[data-el="resGrid"]'),
      gainSlider: q('[data-el="gain"]'),
      twistSlider: q('[data-el="twist"]'),
      dispSlider: q('[data-el="disp"]'),
      latSlider: q('[data-el="lat"]'),
      acqSlider: q('[data-el="acqGain"]'),
      yawSlider: q('[data-el="viewYaw"]'),
      pitchSlider: q('[data-el="viewPitch"]'),
      acqTelemetry: q('[data-el="acqTelemetry"]'),
      undoBtn: q('[data-act="undo"]'),
      mirrorBtn: q('[data-act="mirror"]'),
      manikinBtn: q('[data-act="toggleManikin"]'),
      coupleBtn: q('[data-act="toggleCouple"]'),
      geomBtns: Array.from(root.querySelectorAll('[data-geom]')),
      shuffleBtn: q('[data-act="shuffleBackground"]'),
      materialShuffleBtn: q('[data-act="shuffleMaterial"]'),
      mobileResetBtn: q('[data-act="mobileResetRoom"]'),
      fieldBtns: Array.from(root.querySelectorAll('[data-field]')),
      foldBtns: Array.from(root.querySelectorAll('[data-fold]')),
      archiveOverlay: q('[data-el="archiveOverlay"]'),
      archFoundryCanvas: q('[data-el="archFoundryCanvas"]'),
      archGeomCanvas: q('[data-el="archGeomCanvas"]')
    };

    for (const op of OPTICS) {
      const opt = document.createElement('option');
      opt.value = op;
      opt.textContent = OPTIC_DISPLAY_LABELS[op] || op;
      els.opticSelect.appendChild(opt);
    }
    for (const [k, pr] of Object.entries(POSE_PRESETS)) {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = pr.label || k;
      els.presetSelect.appendChild(opt);
    }
    let mute = false;
    const modes = root.querySelectorAll('[data-res-mode]');
    for (const mode of modes) mode.addEventListener('click', () => {
      mute = mode.dataset.resMode === 'mute';
      modes.forEach(b => b.setAttribute('aria-pressed', String(b === mode)));
    });
    for (const id of RESONATOR_JOINT_IDS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill mono';
      b.dataset.resId = id;
      b.title = 'Use Flip or Mute · Shift-click toggles silence';
      b.addEventListener('click', (ev) => {
        activeJointId = id;
        const st = { ...fstate(), pose: currentPose() };
        updateField(ev.shiftKey || mute ? toggleResonatorActive(st, id) : flipResonatorPolarity(st, id));
      });
      els.resGrid.appendChild(b);
    }

    const syncRect = () => {
      if (!els.loomCanvas) return;
      const r = els.loomCanvas.getBoundingClientRect();
      canvasLeft = r.left;
      canvasTop = r.top;
    };
    const scheduleResizePaint = () => {
      syncRect(); paintDirty = true;
      if (!resizePaintId) resizePaintId = requestAnimationFrame(() => {
        resizePaintId = 0;
        if (root) paintFrame(controller.state.clock.snapshot());
      });
    };
    overlayObs = observeCanvasSize(els.loomCanvas, { minWidth:100,minHeight:100,maxDpr:1.5,minDpr:0.4,maxPixels: 1100000, onResize: scheduleResizePaint });
    glObs = observeCanvasSize(els.glCanvas, {
      minWidth:100, minHeight:100,
      maxDpr: 1.25,
      minDpr:0.4,
      maxPixels: () => glPipe?.isSoftware?350000:1000000,
      onResize: scheduleResizePaint
    });
    glPipe = createWebGLManikinRenderer(els.glCanvas);
    if(glPipe?.isSoftware)glObs.syncNow();
    els.glCanvas.addEventListener('webglcontextlost', ev=>{ev.preventDefault();glContextLost=true;paintDirty=true;paintFrame(controller.state.clock.snapshot());});
    els.glCanvas.addEventListener('webglcontextrestored', ()=>{if(!root)return;glContextLost=false;glPipe=createWebGLManikinRenderer(els.glCanvas);cachedMeshPose=null;paintDirty=true;paintFrame(controller.state.clock.snapshot());});
    livePose = cloneState(fstate().pose);
    physSim = createPhysicsSimulationState(livePose);
    resetPhysicsClock();
    controller.setFoundryLiveProvider(() => (root && livePose ? { ...fstate(), pose: currentPose() } : null));
    syncRect();

    els.loomCanvas.addEventListener('pointerdown', (ev) => {
      if (ev.isPrimary === false) {
        if (placementSign) { placementSign=0; placementMessage='Placement cancelled'; q('[data-el=placementPreview]').hidden=true; syncUI(); }
        return;
      }
      if (dragTarget || ev.button !== 0) return;
      invalidatePhysicsLane();
      const { sx, sy, normX, normY, m } = clientToStageCoords(ev);
      const fs = fstate();
      const pose = currentPose();
      if (placementSign) {
        dragTarget={kind:"PLACE_FREE",pointerId:ev.pointerId,startX:sx,startY:sy,movedPx:0,sign:placementSign};
        const preview=q('[data-el=placementPreview]');
        preview.textContent=placementSign===1?'+':'−';preview.hidden=false;
        preview.style.left=ev.clientX+'px';preview.style.top=ev.clientY+'px';
        els.loomCanvas.setPointerCapture?.(ev.pointerId);
        return;
      }
      const fk = evaluateManikinFK(pose);
      const camR = cameraTransformMatrix(fs.viewYaw, fs.viewPitch);

      if (fs.showManikin) {
        const opts={viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height,hitRadius:ev.pointerType==='touch'?18:8};
        const isDynamic=Boolean(GRAVITY_ENVIRONMENTS[fs.gravityMode]?.dynamic && !fs.silverHold && !controller.state.clock.snapshot().ambient_frozen);
        const hit=pickDynamicManikinAnchor(fk,sx,sy,opts);
        if(hit.kind!=='NONE'){
          if(hit.kind==='JOINT'){
            activeJointId=hit.jointId;
            if(ev.shiftKey&&RESONATOR_JOINT_IDS.includes(hit.jointId)){updateField(flipResonatorPolarity({...fs,pose},hit.jointId));return;}
          }
          const common={startSnapshot:cloneState({...fs,pose}),pointerId:ev.pointerId,startX:sx,startY:sy,prevX:sx,prevY:sy,movedPx:0};
          if(fs.silverHold){
            dragTarget={...common,kind:'SILVER_BODY',depthZ:hit.depthZ,grabOffset:hit.targetWorld.map((v,i)=>v-pose.rootPos[i])};
          }else if(isDynamic){
            physSim.sleeping=false; physSim.restTime=0; physSim.energyCap=null;
            activeDragPin={...hit,targetVelocity:[0,0,0],sampleTimeMs:ev.timeStamp};
            dragTarget={...common,kind:hit.kind,jointId:hit.jointId,isDynamic:true};
          }else if(hit.kind==='JOINT'){
            dragTarget={...common,kind:'JOINT',jointId:hit.jointId,isDynamic:false};
          }else{
            const depth=projectWorldPoint(pose.rootPos,camR,{cx:0,cy:0,stageScale:1,fov:4.2}).z;
            const grabW=unprojectStagePoint(normX,normY,depth,camR);
            dragTarget={...common,kind:'BODY_SURFACE',isDynamic:false,grabOffset:grabW.map((v,i)=>v-pose.rootPos[i])};
          }
          els.loomCanvas.setPointerCapture?.(ev.pointerId);syncUI();paintFrame(controller.state.clock.snapshot());return;
        }
      }

      const emIdx = findNearestEmitterIndex(fs, sx, sy, m);
      if (emIdx >= 0) {
        if (ev.altKey) {
          updateField(removeFreeEmitter({ ...fs, pose }, emIdx));
          return;
        }
        if (ev.shiftKey) {
          updateField(flipFreeEmitterPolarity({ ...fs, pose }, emIdx));
          return;
        }
        dragTarget = { kind: 'EMITTER', pointerId: ev.pointerId, index: emIdx, startSnapshot: cloneState({ ...fs, pose }), movedPx: 0, startX: sx, startY: sy };
        els.loomCanvas.setPointerCapture?.(ev.pointerId);
        paintFrame(controller.state.clock.snapshot());
        return;
      }

      // Empty stage: an ordinary tap is inert; drag orbits the camera.
      dragTarget = {
        kind: 'STAGE_ORBIT_OR_PLANT',
        pointerId: ev.pointerId,
        startSnapshot: cloneState({ ...fs, pose }),
        startX: sx,
        startY: sy,
        startYaw: fs.viewYaw,
        startPitch: fs.viewPitch,
        normX,
        normY,
        shiftKey: ev.shiftKey,
        movedPx: 0
      };
      els.loomCanvas.setPointerCapture?.(ev.pointerId);
    });

    els.loomCanvas.addEventListener('pointermove', (ev) => {
      if (dragTarget && dragTarget.pointerId !== ev.pointerId) return;
      if (dragTarget?.kind === "PLACE_FREE") {
        const preview=q('[data-el=placementPreview]');
        if(placementSign){preview.style.left=ev.clientX+'px';preview.style.top=ev.clientY+'px';}
        return;
      }
      const { sx, sy, normX, normY, m, scale } = clientToStageCoords(ev);
      const fs = fstate();

      if (!dragTarget) {
        const hit = fs.showManikin ? pickDynamicManikinAnchor(evaluateManikinFK(currentPose()), sx, sy, {viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height}) : {kind:'NONE'};
        const nextHoverEm = hit.kind === 'NONE' ? findNearestEmitterIndex(fs,sx,sy,m) : -1;
        const nextHoverJoint = hit.kind === 'JOINT' ? hit.jointId : null;
        els.loomCanvas.style.cursor = hit.kind !== 'NONE' || nextHoverEm >= 0 ? 'grab' : 'crosshair';
        if (nextHoverEm !== hoverEmitterIdx || nextHoverJoint !== hoverJointId) {
          hoverEmitterIdx = nextHoverEm;
          hoverJointId = nextHoverJoint;
          paintFrame(controller.state.clock.snapshot());
        }
        return;
      }

      const distFromDown = Math.hypot(sx - dragTarget.startX, sy - dragTarget.startY);
      dragTarget.movedPx = Math.max(dragTarget.movedPx, distFromDown);
      if (distFromDown < 0.75 && dragTarget.kind === 'STAGE_ORBIT_OR_PLANT') return;

      if (dragTarget.kind === 'EMITTER') {
        const moved = moveFreeEmitter({ ...fs, pose: currentPose() }, dragTarget.index, normX, normY);
        controller.updateFoundryState(moved, { silent: true });
        paintFrame(controller.state.clock.snapshot());
        return;
      }

      if ((dragTarget.kind === 'BODY_SURFACE' || dragTarget.kind === 'JOINT') && dragTarget.isDynamic && activeDragPin && physSim) {
        // A kinematic material-point constraint receives a timestamp-normalized
        // target velocity. Releasing it preserves simulated momentum without
        // synthesizing a second, pointer-event-derived throwing impulse.
        const camR = cameraTransformMatrix(fs.viewYaw, fs.viewPitch);
        const nextWorld = unprojectStagePoint(normX, normY, activeDragPin.depthZ, camR);
        const prevWorld = activeDragPin.targetWorld;
        const elapsed = (ev.timeStamp-activeDragPin.sampleTimeMs)/1000;
        const vel=elapsed>0.001&&elapsed<.20?nextWorld.map((v,i)=>(v-prevWorld[i])/elapsed):[0,0,0];
        const speed=Math.hypot(...vel),factor=speed>2.5?2.5/speed:1;
        activeDragPin.targetVelocity=vel.map(v=>v*factor);
        activeDragPin.targetWorld=nextWorld;
        activeDragPin.sampleTimeMs=ev.timeStamp;
        dragTarget.prevX = sx;
        dragTarget.prevY = sy;
        return;
      }

      if (dragTarget.kind === 'BODY_SURFACE' || dragTarget.kind === 'SILVER_BODY') {
        const nextPose = dragTarget.kind === 'SILVER_BODY'
          ? {...currentPose(),rootPos:unprojectStagePoint(normX,normY,dragTarget.depthZ,cameraTransformMatrix(fs.viewYaw,fs.viewPitch)).map((v,i)=>Math.max([-.82,-.78,-1.05][i],Math.min([.82,.72,1.05][i],v-dragTarget.grabOffset[i])))}
          : translateWholeBody(currentPose(), normX, normY, dragTarget.grabOffset, {viewYaw:fs.viewYaw,viewPitch:fs.viewPitch});
        livePose = nextPose;
        if (physSim) syncPhysicsFromPose(physSim, nextPose);
        controller.updateFoundryState({ ...fs, pose: nextPose, posePreset: 'CUSTOM' }, { silent: true });
        paintFrame(controller.state.clock.snapshot());
        return;
      }

      if (dragTarget.kind === 'JOINT') {
        if (distFromDown < 1e-4) return;
        const nextRes = applyJointDrag({ ...fs, pose: currentPose() }, dragTarget.jointId, normX, normY);
        lastDragResult = nextRes;
        livePose = nextRes.state.pose;
        if (physSim) syncPhysicsFromPose(physSim, livePose);
        dragTarget.prevX = sx;
        dragTarget.prevY = sy;

        const nextFk = evaluateManikinFK(livePose);
        const camR = cameraTransformMatrix(fs.viewYaw, fs.viewPitch);
        const vp = { cx: m.width * 0.5, cy: m.height * 0.5, stageScale: scale, fov: 4.2 };
        const jp = projectWorldPoint(nextFk.joints[dragTarget.jointId], camR, vp);
        unreachableTarget = (nextRes.distanceClamped || nextRes.jointLimited)
          ? { jointPx: jp, pointerPx: { x: sx, y: sy } }
          : null;

        controller.updateFoundryState({ ...nextRes.state }, { silent: true });
        paintFrame(controller.state.clock.snapshot());
        syncUI();
        return;
      }

      if (dragTarget.kind === 'STAGE_ORBIT_OR_PLANT' && dragTarget.movedPx >= 4) {
        const dyaw = ((sx - dragTarget.startX) / Math.max(200, m.width)) * Math.PI * 1.4;
        const dpitch = ((sy - dragTarget.startY) / Math.max(200, m.height)) * 0.9;
        const nextViewYaw = Math.max(-Math.PI, Math.min(Math.PI, dragTarget.startYaw + dyaw));
        const nextViewPitch = Math.max(-0.72, Math.min(0.72, dragTarget.startPitch + dpitch));
        controller.updateFoundryState({ ...fs, pose: currentPose(), viewYaw: nextViewYaw, viewPitch: nextViewPitch }, { silent: true });
        paintFrame(controller.state.clock.snapshot());
        syncUI();
      }
    });

    const finishDrag = (ev) => {
      if (!dragTarget || ev.pointerId !== dragTarget.pointerId) return;
      const done = dragTarget;
      const completed = ev.type === 'pointerup';
      dragTarget = null;
      activeDragPin = null;
      unreachableTarget = null;
      try { els.loomCanvas.releasePointerCapture?.(ev.pointerId); } catch {}
      const fs = fstate();
      const pose = currentPose();
      if (done.kind === 'PLACE_FREE') {
        q('[data-el=placementPreview]').hidden=true;
        if(completed && placementSign) {
          const {sx,sy,normX,normY,m}=clientToStageCoords(ev);
          const hit=fs.showManikin?pickDynamicManikinAnchor(evaluateManikinFK(pose),sx,sy,{viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height,hitRadius:ev.pointerType==='touch'?18:8}):{kind:'NONE'};
          if(canPlaceFreeLight({completed,sign:done.sign,occupied:hit.kind!=='NONE'||findNearestEmitterIndex(fs,sx,sy,m)>=0,count:fs.emitters.length,x:normX,y:normY,inside:sx>=0&&sy>=0&&sx<=m.width&&sy<=m.height})) {
            placementSign=0; placementMessage='Light placed';
            updateField(addFreeEmitter({...fs,pose},normX,normY,done.sign));
          } else placementMessage='Choose clear space within the field';
        } else { placementSign=0; placementMessage='Placement cancelled'; }
      } else if (done.kind === 'STAGE_ORBIT_OR_PLANT') {
        if (done.movedPx >= 4) {
          pushUndo(done.startSnapshot);
          preserveLivePhysicsOnState = true;
          controller.updateFoundryState({ ...fs, pose });
        }
      } else if (done.kind === 'SILVER_BODY') {
        if (done.movedPx >= 1.5) pushUndo(done.startSnapshot);
        preserveLivePhysicsOnState = true;
        controller.updateFoundryState({ ...fs, pose, silverHold: true, posePreset: 'CUSTOM' });
      } else {
        if (done.movedPx >= 1.5) pushUndo(done.startSnapshot);
        preserveLivePhysicsOnState = true;
        controller.updateFoundryState({ ...fs, pose, posePreset: 'CUSTOM' });
      }
      syncUI();
      paintFrame(controller.state.clock.snapshot());
    };
    els.loomCanvas.addEventListener('pointerup', finishDrag);
    els.loomCanvas.addEventListener('pointercancel', finishDrag);
    els.loomCanvas.addEventListener('lostpointercapture', finishDrag);

    const openingButtons=root.querySelectorAll('.reparative-openings [aria-expanded]');
    const studioBtn=q('[data-act=openStudio]'), studyFace=q('.wrist-study');
    stopWatching=watchInput(root);
    function closeStudio(){setLayer(null);studioBtn.focus({preventScroll:true});}
    q('[data-act=closeStudio]').addEventListener('click',closeStudio);
    studioBtn.addEventListener('click',()=>setLayer(els.studio.hidden?'studio':null));
    els.studioJewel.addEventListener('click', shuffleStudio);
    els.wardrobeJewel.addEventListener('click', shuffleMaterial);
    els.instrumentJewel.addEventListener('click', shuffleInstrument);
    // Controls wiring
    els.shuffleBtn.addEventListener('click', shuffleBackground);
    els.materialShuffleBtn.addEventListener('click', shuffleMaterial);
    syncShuffleGlyph(controller.state.clock.snapshot());
    els.geomBtns.forEach((b) => b.addEventListener('click', () => {
      updateField({ ...fstate(), pose: currentPose(), geomMode: b.dataset.geom });
    }));
    els.fieldBtns.forEach((b) => b.addEventListener('click', () => {
      updateField({ ...fstate(), pose: currentPose(), fieldMode: b.dataset.field });
    }));
    els.foldBtns.forEach((b) => b.addEventListener('click', () => {
      updateField({ ...fstate(), pose: currentPose(), symmetryFold: Number(b.dataset.fold) });
    }));
    els.opticSelect.addEventListener('change', () => {
      updateField({ ...fstate(), pose: currentPose(), optic: els.opticSelect.value });
    });
    els.presetSelect.addEventListener('change', () => {
      if (fstate().silverHold || els.presetSelect.value === 'CUSTOM') return;
      updateField(applyPosePreset(fstate(), els.presetSelect.value), { pushHistory: true, resyncPhysics: true });
    });
    q('[data-act="undo"]').addEventListener('click', () => {
      if (wristStudy || undoStack.length === 0) return;
      const prev = undoStack.pop();
      placementSign=0; placementMessage='';
      const held=fstate().silverHold;
      const pose=held ? { ...currentPose(), rootPos: prev.pose.rootPos } : prev.pose;
      updateField({ ...prev, pose, silverHold: held }, { pushHistory: false, resyncPhysics: true });
    });
    q('[data-act="clearNodes"]').addEventListener('click', () => {
      if (fstate().emitters.length) updateField(clearFreeEmitters({ ...fstate(), pose: currentPose() }));
    });
    q('[data-act="resetPose"]').addEventListener('click', () => {
      if (fstate().silverHold) return;
      const next = applyPosePreset(fstate(), 'ANATOMICAL_NEUTRAL');
      updateField(next, { pushHistory: true, resyncPhysics: true });
    });
    q('[data-act="resetMaterial"]').addEventListener('click', () => {
      const fs = fstate();
      const curWardrobe = fs.wardrobe || DEFAULT_WARDROBE;
      updateField({
        ...fs,
        pose: currentPose(),
        geomMode: 'swarm',
        wardrobe: {
          ...curWardrobe,
          bodice: false,
          skirt: false,
          sleeves: false,
          diadem: false,
          trails: false,
          floorRing: false
        }
      }, { pushHistory: true });
    });
    const resetWholeRoom = () => {
      placementSign=0; placementMessage='';
      lastAcquisition = null;
      updateField({ ...DEFAULT_BODY_STATE, silverHold: fstate().silverHold, pose: fstate().silverHold ? currentPose() : DEFAULT_BODY_STATE.pose }, { pushHistory: true, resyncPhysics: true });
    };
    q('[data-act="resetRoom"]').addEventListener('click', resetWholeRoom);
    q('[data-act="mobileResetRoom"]').addEventListener('click', () => {
      if (!globalThis.confirm('Return to the bare starting pose? This releases Hold, clears free lights and removes dress. Undo can recover the field, but Hold remains a separate choice.')) return;
      placementSign=0; placementMessage='';
      lastAcquisition = null;
      lastMobileResetTime = controller.state.clock.snapshot().domains.ambient;
      const neutralPose = applyPosePreset(DEFAULT_BODY_STATE, 'ANATOMICAL_NEUTRAL').pose;
      updateField({
        ...DEFAULT_BODY_STATE,
        geomMode: 'swarm',
        silverHold: false,
        pose: neutralPose,
        wardrobe: {
          ...DEFAULT_WARDROBE,
          bodice: false,
          skirt: false,
          sleeves: false,
          diadem: false,
          trails: false,
          floorRing: false
        }
      }, { pushHistory: true, resyncPhysics: true });
      syncShuffleGlyph(controller.state.clock.snapshot());
    });
    q('[data-act="harmonicRing"]').addEventListener('click', () => {
      const fs = fstate();
      updateField({ ...fs, pose: currentPose(), emitters: buildHarmonicRingEmitters(fs) });
    });
    q('[data-act="mirror"]').addEventListener('click', () => {
      const fs = fstate();
      updateField({ ...fs, pose: currentPose(), mirrorSymmetry: !fs.mirrorSymmetry });
    });
    q('[data-act="toggleManikin"]').addEventListener('click', () => {
      const fs = fstate();
      updateField({ ...fs, pose: currentPose(), showManikin: !fs.showManikin });
    });
    q('[data-act="toggleCouple"]').addEventListener('click', () => {
      const fs = fstate();
      updateField({ ...fs, pose: currentPose(), coupleBodyToField: !fs.coupleBodyToField });
    });
    q('[data-act="bookmarkCompare"]').addEventListener('click', () => {
      bookmarkedCompare = acquirePhasonFromBodyField({ ...fstate(), pose: currentPose() });
      syncUI();
    });
    q('[data-act="acquireFloor"]').addEventListener('click', () => {
      if (!approveStudyExit()) return;
      const pose = currentPose();
      const acq = acquirePhasonFromBodyField({ ...fstate(), pose });
      lastAcquisition = acq;
      controller.updateFoundryState({ ...fstate(), pose });
      controller.moveSigma(acq.exactSigma, { tag: 'BODY_OF_LIGHT_ACQUISITION' });
      controller.setRoom('featured');
    });
    q('[data-act="acquireCupola"]').addEventListener('click', () => {
      if (!approveStudyExit()) return;
      const pose = currentPose();
      const acq = acquirePhasonFromBodyField({ ...fstate(), pose });
      lastAcquisition = acq;
      controller.updateFoundryState({ ...fstate(), pose });
      controller.setCupolaProjection({ coupledToFloor: false, shift: acq.cupolaShiftHint });
      controller.setRoom('featured');
    });

    root.querySelectorAll('[data-cam]').forEach((b) => {
      b.addEventListener('click', () => {
        const angle = b.dataset.cam;
        const patch = angle === 'front' ? { viewYaw: 0.0, viewPitch: 0.04 }
          : (angle === 'side' ? { viewYaw: 1.38, viewPitch: 0.06 } : { viewYaw: 0.42, viewPitch: 0.08 });
        updateField({ ...fstate(), pose: currentPose(), ...patch });
      });
    });

    const drawerBtn = q('[data-act=toggleDrawer]');
    const help = q('[data-act=helpLight]');
    const guide = q('#light-guide');
    let scrollBeforeGuide = 0;
    let hoverPreview = false;
    let guideSelection = null;
    let guideScroll = 0;
    function showGuide(open, focus = true) {
      if (open && guide.hidden) scrollBeforeGuide = els.drawer.scrollTop;
      guide.hidden = !open;
      help.setAttribute('aria-expanded', String(open));
      els.drawer.scrollTop = open ? 0 : scrollBeforeGuide;
      if (focus) (open ? guide.querySelector('summary') : help).focus({preventScroll:true});
    }
    q('[data-act=openGuide]').addEventListener('click', () => {setLayer('instrument'); showGuide(true);});
    const readStudy=()=>acquirePhasonFromBodyField({...fstate(),pose:currentPose()}).sigmaActual.map(v=>v.toFixed(4)).join(', ');
    const studyReading=text=>{q('[data-el=study-reading]').textContent=text;};
    function beginStudy(){
      if(!wristStudy)wristStudy={state:cloneState({...fstate(),pose:currentPose()}),history:cloneState(undoStack),compare:cloneState(bookmarkedCompare),isolated:false,changed:false};
      setLayer('study');studyReading(wristStudy.isolated?'Study in progress · σ ('+readStudy()+')':'Choose a preparation, or explore manually.');
    }
    finishStudy=keep=>{
      if(!wristStudy)return;
      const saved=wristStudy;wristStudy=null;
      undoStack.splice(0,undoStack.length,...saved.history);bookmarkedCompare=saved.compare;
      const current={...fstate(),pose:currentPose()};
      if(keep){if(saved.changed)pushUndo(saved.state);updateField(saved.isolated?{...current,emitters:saved.state.emitters}:current,{pushHistory:false,resyncPhysics:true});}
      else updateField(saved.state,{pushHistory:false,resyncPhysics:true});
      setLayer(null);q('[data-act=tryWrists]').focus({preventScroll:true});
    };
    function approveStudyExit(){
      if(!wristStudy)return true;
      if(confirm('Keep this study before leaving Room III?')){finishStudy(true);return true;}
      if(confirm('Restore your previous light and leave Room III? Cancel stays here.')){finishStudy(false);return true;}
      return false;
    }
    controller.setFoundryExitGuard?.(approveStudyExit);
    q('[data-act=tryWrists]').addEventListener('click',beginStudy);
    q('[data-study=isolate]').addEventListener('click',()=>{
      if(!wristStudy)return;wristStudy.isolated=true;wristStudy.changed=true;
      updateField(isolateWristStudy({...fstate(),pose:currentPose()}),{pushHistory:false,resyncPhysics:true});
      studyReading('Wrists isolated · σ ('+readStudy()+')');
    });
    q('[data-study=pose]').addEventListener('click',()=>{
      if(fstate().silverHold){studyReading('Release Hold before changing the pose.');return;}
      const current={...fstate(),pose:currentPose()};
      const result=approachWristStudy(current);
      wristStudy.changed=true;
      updateField(result.state,{pushHistory:false,resyncPhysics:true});
      const after=wristSeparation({...fstate(),pose:currentPose()});
      studyReading((after+1e-6<result.before?'Wrists approached':'No closer reachable pose')+
        ' · separation '+result.before.toFixed(3)+' → '+after.toFixed(3)+' model units · σ ('+readStudy()+')');
    });
    q('[data-study=flip]').addEventListener('click',()=>{
      const before=readStudy(), current={...fstate(),pose:currentPose()};
      const sign=current.resonators.rWrist.polarity; wristStudy.changed=true;
      updateField(flipResonatorPolarity(current,'rWrist'),{pushHistory:false});
      studyReading('R Wrist '+(sign===1?'+ → −':'− → +')+' · separation '+
        wristSeparation({...fstate(),pose:currentPose()}).toFixed(3)+' model units · before σ ('+before+') · after σ ('+readStudy()+')');
    });
    q('[data-study=manual]').addEventListener('click',()=>setLayer('instrument'));
    root.querySelectorAll('[data-study=restore]').forEach(b=>b.addEventListener('click',()=>finishStudy(false)));
    q('[data-study=keep]').addEventListener('click',()=>finishStudy(true));
    guide.querySelectorAll('[data-guide-target]').forEach(b=>b.addEventListener('click',()=>{
      guideSelection=b;guideScroll=els.drawer.scrollTop;showGuide(false,false);
      q('[data-act=backToGuide]').hidden=false;
      const target=q(b.dataset.guideTarget);
      if(target){if(target.matches('pre'))target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}
    }));
    q('[data-act=backToGuide]').addEventListener('click',()=>{
      q('[data-act=backToGuide]').hidden=true;showGuide(true,false);els.drawer.scrollTop=guideScroll;guideSelection?.focus({preventScroll:true});
    });
    q('[data-act=openPlacement]').addEventListener('click', () => {setLayer('instrument'); q('[data-place]').focus();});
    q('[data-act=cancelPlacement]').addEventListener('click', () => {placementSign=0; placementMessage='Placement cancelled'; q('[data-el=placementPreview]').hidden=true; syncUI();});
    function armPlacement(sign) {
      if(fstate().emitters.length>=MAX_FREE_EMITTERS) { placementMessage='6/6 · Move or remove a light'; syncUI(); return; }
      placementSign=sign; placementMessage='Touch empty space to place '+(sign===1?'+':'−');
      setLayer(null); els.loomCanvas.focus({preventScroll:true}); syncUI();
    }
    root.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>armPlacement(Number(b.dataset.place))));
    q('[data-el=freeSelect]').addEventListener('change',e=>{selectedEmitter=Number(e.target.value); const em=fstate().emitters[selectedEmitter]; if(em){q('[data-el=freeX]').value=em.x;q('[data-el=freeY]').value=em.y;}});
    q('[data-act=flipFree]').addEventListener('click',()=>updateField(flipFreeEmitterPolarity({...fstate(),pose:currentPose()},selectedEmitter)));
    q('[data-act=removeFree]').addEventListener('click',()=>updateField(removeFreeEmitter({...fstate(),pose:currentPose()},selectedEmitter)));
    const coordinate=()=>{const x=q('[data-el=freeX]'), y=q('[data-el=freeY]');return x.value!==''&&y.value!==''&&x.checkValidity()&&y.checkValidity()?[Number(x.value),Number(y.value)]:null;};
    q('[data-act=placeAt]').addEventListener('click',()=>{
      const xy=coordinate(); const fs=fstate();
      if(!xy||fs.emitters.length>=MAX_FREE_EMITTERS) return;
      const {m,cx,cy,stageScale}=getProjectedViewportMetrics();
      const sx=cx+xy[0]*stageScale,sy=cy+xy[1]*stageScale;
      const hit=fs.showManikin?pickDynamicManikinAnchor(evaluateManikinFK(currentPose()),sx,sy,{viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height,hitRadius:18}):{kind:'NONE'};
      const sign=Number(q('[data-el=freeSign]').value);
      if(!canPlaceFreeLight({completed:true,sign,occupied:hit.kind!=='NONE'||findNearestEmitterIndex(fs,sx,sy,m)>=0,count:fs.emitters.length,x:xy[0],y:xy[1],inside:sx>=0&&sy>=0&&sx<=m.width&&sy<=m.height})){placementMessage='Choose clear space within the field';syncUI();return;}
      updateField(addFreeEmitter({...fs,pose:currentPose()},...xy,sign));
    });
    q('[data-act=moveAt]').addEventListener('click',()=>{const xy=coordinate();const fs=fstate();if(xy&&fs.emitters[selectedEmitter])updateField(moveFreeEmitter({...fs,pose:currentPose()},selectedEmitter,...xy));});
    help.addEventListener('pointerenter', ev => {
      if (ev.pointerType === 'mouse' && guide.hidden) {
        hoverPreview = true;
        showGuide(true, false);
      }
    });
    help.addEventListener('click', () => {
      showGuide(hoverPreview || guide.hidden);
      hoverPreview = false;
    });
    els.drawer.addEventListener('pointerleave', () => {
      if (hoverPreview && !guide.contains(document.activeElement)) showGuide(false, false);
      hoverPreview = false;
    });
    guide.addEventListener('pointerdown', () => { hoverPreview = false; });
    function setLayer(layer) {
      if(layer && placementSign){placementSign=0; placementMessage='Placement cancelled';q('[data-el=placementPreview]').hidden=true;}
      const instrument = layer === 'instrument';
      const wardrobe = layer === 'wardrobe';
      if(!guide.hidden)showGuide(false,false);
      hoverPreview=false; els.drawer.hidden=!instrument; els.wardrobeDrawer.hidden=!wardrobe;
      els.studio.hidden=layer!=='studio';studyFace.hidden=layer!=='study';
      root.dataset.face=layer||''; root.toggleAttribute('data-nested',!!layer);
      openingButtons.forEach(b=>b.setAttribute('aria-expanded',String((b===drawerBtn&&instrument)||(b===els.wardrobeBtn&&wardrobe)||(b===studioBtn&&layer==='studio'))));
      if(layer){
        if(layer!=='study')lightJewel(instrument?els.instrumentJewel:wardrobe?els.wardrobeJewel:els.studioJewel,controller.state.clock.snapshot());
        q(instrument?'[data-act=closeDrawer]':wardrobe?'[data-act=closeWardrobe]':layer==='studio'?'[data-act=closeStudio]':'[data-study=isolate]').focus({preventScroll:true});
      }
      syncUI();
    }
    function closeInstrument() {
      if (!guide.hidden) {
        hoverPreview = false;
        showGuide(false);
        return;
      }
      setLayer(null);
      drawerBtn.focus({ preventScroll:true });
    }
    function closeWardrobe() {
      setLayer(null);
      els.wardrobeBtn.focus({ preventScroll:true });
    }
    drawerBtn.addEventListener('click', () => setLayer(els.drawer.hidden ? 'instrument' : null));
    q('[data-act=closeDrawer]').addEventListener('click', () => {
      if (!guide.hidden) showGuide(false, false);
      closeInstrument();
    });
    els.wardrobeBtn.addEventListener('click', () => setLayer(els.wardrobeDrawer.hidden ? 'wardrobe' : null));
    q('[data-act=closeWardrobe]').addEventListener('click', closeWardrobe);
    closeLayer = () => {
      if (placementSign) { placementSign=0; placementMessage='Placement cancelled'; q('[data-el=placementPreview]').hidden=true; syncUI(); }
      else if (archiveOpen) toggleArchive(false);
      else if (!els.drawer.hidden) closeInstrument();
      else if (!els.wardrobeDrawer.hidden) closeWardrobe();
      else if (!els.studio.hidden) closeStudio();
      else if (!studyFace.hidden) finishStudy(false);
      else return false;
      return true;
    };

    const setWardrobePatch = (patch) => {
      const fs = fstate();
      const nextWardrobe = { ...(fs.wardrobe || DEFAULT_WARDROBE), ...patch };
      updateField({ ...fs, pose: currentPose(), wardrobe: nextWardrobe });
    };
    q('[data-act="wardrobeFull"]').addEventListener('click', () => setWardrobePatch({ bodice: true, skirt: true, sleeves: true, diadem: true, trails: true, floorRing: true }));
    q('[data-act="wardrobeGown"]').addEventListener('click', () => setWardrobePatch({ bodice: true, skirt: true, sleeves: false, diadem: false }));
    q('[data-act="wardrobeCrown"]').addEventListener('click', () => setWardrobePatch({ bodice: false, skirt: false, sleeves: false, diadem: true, trails: true, floorRing: true }));
    q('[data-act="wardrobeBare"]').addEventListener('click', () => setWardrobePatch({ bodice: false, skirt: false, sleeves: false, diadem: false, trails: false, floorRing: false }));
    for (const b of els.garmentBtns) {
      b.addEventListener('click', () => {
        const key = b.dataset.garment;
        const cur = (fstate().wardrobe || DEFAULT_WARDROBE)[key];
        setWardrobePatch({ [key]: !cur });
      });
    }
    for (const b of els.danceBtns) {
      b.addEventListener('click', () => setWardrobePatch({ choreography: b.dataset.dance === 'dancer' }));
    }
    const bindSlider = (el, key) => {
      el.addEventListener('input', () => {
        updateField({ ...fstate(), pose: currentPose(), [key]: Number(el.value) }, { pushHistory: false });
      });
    };
    els.ranges = [[els.gainSlider, 'gain'], [els.twistSlider, 'twist'], [els.dispSlider, 'dispersion'],
      [els.latSlider, 'latticeCoupling'], [els.acqSlider, 'acquisitionGain'],
      [els.yawSlider, 'viewYaw'], [els.pitchSlider, 'viewPitch']];
    for (const [slider,key] of els.ranges) bindSlider(slider, key);

    const toggleArchive = (open) => {
      archiveOpen = open;
      els.archiveOverlay.hidden = !open;
      q('[data-act="archive"]').setAttribute('aria-pressed', open ? 'true' : 'false');
      (open ? q('[data-act=closeArchive]') : q('[data-act=archive]')).focus({ preventScroll:true });
      if (open && !archFoundry) initArchiveFoundry();
    };
    q('[data-act="archive"]').addEventListener('click', () => toggleArchive(!archiveOpen));
    q('[data-act="closeArchive"]').addEventListener('click', () => toggleArchive(false));

    paintFrame(controller.state.clock.snapshot());
    syncUI();
  }

  function onState(_st, reason = '') {
    if (!root) return;
    const fs = fstate();
    if (reason === 'SPEC_APPLIED' || reason === 'JOURNEY_RESET') {
      // A restored realization supersedes all preceding gestures, pose and momentum.
      wristStudy=null;
      root.querySelectorAll('.reparative-face').forEach(p=>p.hidden=true);
      root.querySelectorAll('.reparative-openings [aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));
      root.dataset.face='';root.removeAttribute('data-nested');undoStack.length=0;
      bookmarkedCompare=null;
      lastAcquisition=null;
      placementSign=0; placementMessage=''; selectedEmitter=0;
      root.querySelector('[data-el=placementPreview]').hidden=true;
      preserveLivePhysicsOnState = false;
      dragTarget = null;
      activeDragPin = null;
      unreachableTarget = null;
      livePose = cloneState(fs.pose);
      physSim = createPhysicsSimulationState(livePose);
      resetCoutureDynamics(coutureDyn);
      lastCoutureTime = null;
      resetPhysicsClock();
    } else if (preserveLivePhysicsOnState) {
      preserveLivePhysicsOnState = false;
    } else if (!dragTarget && (!livePose || !physSim)) {
      livePose = cloneState(fs.pose);
      physSim = createPhysicsSimulationState(livePose);
      resetCoutureDynamics(coutureDyn);
      lastCoutureTime = null;
      resetPhysicsClock();
    }
    if (reason === 'REGISTER_CHANGED') syncShuffleGlyph(controller.state.clock.snapshot());
    paintFrame(controller.state.clock.snapshot());
    syncUI();
  }

  function onClock(snap, _state, reason = '') {
    if (!root) return;
    if (reason === 'MATHEMATICAL_UPDATE' || reason === 'EVENT_RECORDED' || reason === 'RESYNTHESIS') return;

    const fs = fstate();
    const grav = GRAVITY_ENVIRONMENTS[fs.gravityMode];
    const t = snap.domains.ambient;
    const frameDt = lastPhysicsTime === null ? 0 : Math.max(0, t - lastPhysicsTime);
    lastPhysicsTime = t;

    if (!snap.ambient_frozen && grav?.dynamic && !fs.silverHold && physSim) {
      const physicsStart=performance.now();
      const choreo = fs.wardrobe?.choreography !== false;
      const eligible=!laneDisabled&&!dragTarget&&!activeDragPin&&!physSim.sleeping&&fs.gravityMode!=='WEIGHTLESS';
      const mode=eligible?`${fs.gravityMode}:${choreo?'DANCE':'RAGDOLL'}`:null;
      if(mode!==laneMode){invalidatePhysicsLane();laneMode=mode;}
      // Never attempt a huge catch-up after GPU/CPU stalls or a suspended tab.
      // Admit up to four 120 Hz steps per delivered frame (30/60/120 Hz
      // grouping remains exact); discard overdue wall time, not physics state.
      const requested=physicsAccumulator+frameDt, admitted=Math.min(MAX_PHYSICS_STEPS*FIXED_PHYSICS_DT,requested);
      performanceStats.droppedSimulationSeconds+=Math.max(0,requested-admitted);
      physicsAccumulator=admitted;let steps=0;
      while (steps<MAX_PHYSICS_STEPS && physicsAccumulator >= FIXED_PHYSICS_DT - 1e-9) {
        simulationTime += FIXED_PHYSICS_DT;
        livePose = exactPhysicsStep({
          gravityMode: fs.gravityMode,
          silverHold: fs.silverHold,
          choreography: choreo,
          dtSec: FIXED_PHYSICS_DT,
          time: simulationTime,
          dragPin: activeDragPin ? {...activeDragPin,targetVelocity:(performance.now()-activeDragPin.sampleTimeMs>100?[0,0,0]:activeDragPin.targetVelocity)} : null
        },eligible);
        physicsAccumulator = Math.max(0,physicsAccumulator-FIXED_PHYSICS_DT);steps++;
      }
      performanceStats.physicsSteps+=steps;performanceStats.lastPhysicsMs=performance.now()-physicsStart;
      if(eligible&&!physSim.sleeping&&laneMode===mode)requestPhysicsPrefix(fs.gravityMode,choreo);
    } else {
      resetPhysicsClock(t);
    }

    syncShuffleGlyph(snap);
    paintFrame(snap,true);
    if (archiveOpen) paintArchiveFrame(snap);
  }

  function unmount() {
    stopWatching?.();
    closeLayer = null;
    archiveOpen = false;
    stopPhysicsLane();
    controller.setFoundryExitGuard?.(null);
    wristStudy=null;finishStudy=null;
    controller.setFoundryLiveProvider(null);
    if (resizePaintId) cancelAnimationFrame(resizePaintId);
    resizePaintId = 0;
    if(staticRetryId!==null){cancelAnimationFrame(staticRetryId);staticRetryId=null;}
    if (glPipe) { if(!glContextLost)glPipe.dispose(); glPipe = null; }
    if (glObs) { glObs.dispose(); glObs = null; }
    if (overlayObs) { overlayObs.dispose(); overlayObs = null; }
    if (archFoundry) { archFoundry.dispose(); archFoundry = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;cachedMeshGeo=null;cachedMeshPose=null;cachedCoutureGeo=null;resetCoutureDynamics(coutureDyn);lastCoutureTime=null;cachedSegBundle=null;cachedSegKey='';glContextLost=false;
  }

  function getRoomStatus() {
    const fs = fstate();
    const pose = currentPose();
    const fk = evaluateManikinFK(pose);
    const { m, vp } = getProjectedViewportMetrics();
    const camR = cameraTransformMatrix(fs.viewYaw, fs.viewPitch);
    const projectedJoints = {};
    for (const [id, pt3] of Object.entries(fk.joints)) {
      projectedJoints[id] = projectWorldPoint(pt3, camR, vp);
    }
    const sources = extractProjectedSources3D({ ...fs, pose }, fk);
    const inv = measureBoneLengthInvariantError(fk);
    return {
      schema: 'wildfield.same-floor.body-of-light-status/v2',
      activeJointId,
      lastDragResult,
      bookmarkedCompare,
      acquisition: lastAcquisition,
      engineParticipation: lastParticipation,
      gravityEnvironment: GRAVITY_ENVIRONMENTS[fs.gravityMode] || GRAVITY_ENVIRONMENTS.AETHER,
      silverHoldState: holdState(),
      physicsFinite: physSim ? Object.values(physSim.pos).every((v) => v.every(Number.isFinite)) && Object.values(physSim.prev).every((v) => v.every(Number.isFinite)) : true,
      activeDragPin: activeDragPin ? { ...activeDragPin } : null,
      physicsDiagnostics: physSim?.diagnostics || null,
      performance:{...performanceStats,renderer:glContextLost?'CONTEXT_LOST_FALLBACK':glPipe?.renderer||'2D_FALLBACK',gpu:glPipe?.getDiagnostics?.()||null},
      worldJoints: fk.joints,
      renderedGrabPoint: activeDragPin && physSim?.diagnostics?.grabWorld ? projectWorldPoint(physSim.diagnostics.grabWorld,camR,vp) : null,
      boneLengthInvariant: inv,
      quadratureReference: evaluateQuadratureReferenceCounterexample(),
      viewport: { width: m.width, height: m.height, cx: vp.cx, cy: vp.cy, stageScale: vp.stageScale },
      projectedJoints,
      projectedSources: sources,
      foundryState: { ...fs, pose }
    };
  }

  return { mount, onState, onClock, unmount, getRoomStatus, closeDrawer: () => closeLayer?.() };
}
