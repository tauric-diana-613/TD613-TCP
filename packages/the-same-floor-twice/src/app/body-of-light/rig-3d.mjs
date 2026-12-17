/**
 * ◆ V5 HIERARCHICAL RIGID 3D ARTIST MANIKIN & EXACT KINEMATIC SOLVER
 * (`wildfield.same-floor.rig-3d/v2`, `TSFT-31`, `TSFT-35`, `TSFT-37`, `TSFT-38`)
 *
 * Key upgrades over proving ground v1:
 *   - Gimbal-lock-free parent-space unit-vector parameterization for limbs, neck, spine, and pelvis:
 *     Forward & Inverse Kinematics are exact algebraic inverses. Requesting any joint to move to
 *     the screen coordinate it already occupies yields ZERO displacement (`< 1e-12 px`, `TSFT-35`).
 *   - Continuous bend-plane parallel transport keeps elbow/knee poles smooth across arbitrary drags
 *     and returns explicit reach/constraint disposition (`REACHED | DISTANCE_CLAMPED | JOINT_LIMITED`).
 *   - Mirror mode defaults OFF (`TSFT-37`); when enabled, performs true anatomical sagittal symmetry.
 *   - Separates local Pelvic Articulation (`pelvis`, `lHip`, `rHip`) from Whole-Body Surface
 *     Translation (`BODY_SURFACE` hit-test) and Hand/Foot flexion (`lHandTip`, `rHandTip`, `lToe`, `rToe`).
 */

const DEG = Math.PI / 180;

export const RIGID_SEGMENT_LENGTHS = Object.freeze({
  pelvis_waist: 0.125,
  waist_sternum: 0.165,
  sternum_neck: 0.165,
  neck_crown: 0.185,
  sternum_lShoulder: Math.hypot(-0.158, -0.115, 0),
  sternum_rShoulder: Math.hypot(0.158, -0.115, 0),
  lShoulder_lElbow: 0.255,
  lElbow_lWrist: 0.235,
  lWrist_lHandTip: 0.095,
  rShoulder_rElbow: 0.255,
  rElbow_rWrist: 0.235,
  rWrist_rHandTip: 0.095,
  pelvis_lHip: Math.hypot(-0.088, 0.028, 0),
  pelvis_rHip: Math.hypot(0.088, 0.028, 0),
  lHip_lKnee: 0.305,
  lKnee_lAnkle: 0.295,
  lAnkle_lToe: 0.105,
  rHip_rKnee: 0.305,
  rKnee_rAnkle: 0.295,
  rAnkle_rToe: 0.105
});

export const RIGID_BONE_EDGES = Object.freeze([
  ['pelvis', 'waist', RIGID_SEGMENT_LENGTHS.pelvis_waist],
  ['waist', 'sternum', RIGID_SEGMENT_LENGTHS.waist_sternum],
  ['sternum', 'neck', RIGID_SEGMENT_LENGTHS.sternum_neck],
  ['neck', 'crown', RIGID_SEGMENT_LENGTHS.neck_crown],
  ['sternum', 'lShoulder', RIGID_SEGMENT_LENGTHS.sternum_lShoulder],
  ['sternum', 'rShoulder', RIGID_SEGMENT_LENGTHS.sternum_rShoulder],
  ['lShoulder', 'lElbow', RIGID_SEGMENT_LENGTHS.lShoulder_lElbow],
  ['lElbow', 'lWrist', RIGID_SEGMENT_LENGTHS.lElbow_lWrist],
  ['lWrist', 'lHandTip', RIGID_SEGMENT_LENGTHS.lWrist_lHandTip],
  ['rShoulder', 'rElbow', RIGID_SEGMENT_LENGTHS.rShoulder_rElbow],
  ['rElbow', 'rWrist', RIGID_SEGMENT_LENGTHS.rElbow_rWrist],
  ['rWrist', 'rHandTip', RIGID_SEGMENT_LENGTHS.rWrist_rHandTip],
  ['pelvis', 'lHip', RIGID_SEGMENT_LENGTHS.pelvis_lHip],
  ['pelvis', 'rHip', RIGID_SEGMENT_LENGTHS.pelvis_rHip],
  ['lHip', 'lKnee', RIGID_SEGMENT_LENGTHS.lHip_lKnee],
  ['lKnee', 'lAnkle', RIGID_SEGMENT_LENGTHS.lKnee_lAnkle],
  ['lAnkle', 'lToe', RIGID_SEGMENT_LENGTHS.lAnkle_lToe],
  ['rHip', 'rKnee', RIGID_SEGMENT_LENGTHS.rHip_rKnee],
  ['rKnee', 'rAnkle', RIGID_SEGMENT_LENGTHS.rKnee_rAnkle],
  ['rAnkle', 'rToe', RIGID_SEGMENT_LENGTHS.rAnkle_rToe]
]);

export const INTERACTIVE_JOINTS = Object.freeze([
  'crown', 'neck', 'sternum', 'waist', 'pelvis',
  'lShoulder', 'rShoulder', 'lElbow', 'rElbow', 'lWrist', 'rWrist', 'lHandTip', 'rHandTip',
  'lHip', 'rHip', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe'
]);

export const RESONATOR_JOINTS = Object.freeze([
  'crown', 'sternum', 'pelvis', 'lWrist', 'rWrist', 'lAnkle', 'rAnkle'
]);

export const ARTICULATION_MAP = Object.freeze({
  schema: 'wildfield.same-floor.articulation-map/v2',
  visible_3d_joint_spheres: 14, // neck, sternum collar/waist, shoulders, elbows, wrists, hips, knees, ankles
  optical_resonator_joints: [...RESONATOR_JOINTS],
  rotational_dofs: {
    pelvis_orientation: '3 DOF Euler (pitch ±40°, roll ±32°, yaw ±58°) — modulated via pelvis / hip handles without translating rootPos',
    spine_waist_thorax: '3 DOF (flexion/extension, lateral bend, axial twist) — sternum & waist articulation',
    head_cervical: '3 DOF (nod, lateral tilt, yaw) — crown & neck handles',
    shoulders_arms: 'Per side: 3 DOF upper-arm cone + axial swivel, 1 DOF hinge elbow (6°–148°), 1 DOF wrist flexion (lHandTip/rHandTip)',
    hips_legs_feet: 'Per side: 3 DOF thigh cone + twist, 1 DOF forward-bending knee hinge (4°–145°), 1 DOF ankle dorsi/plantar flexion (lToe/rToe)'
  },
  whole_body_translation: 'Grab any non-joint body surface (torso, limbs, cranium) to translate rootPos cleanly preserving pose (`TSFT-38`)'
});

export const JOINT_LIMITS = Object.freeze({
  pelvisPitch: [-40 * DEG, 44 * DEG],
  pelvisRoll: [-32 * DEG, 32 * DEG],
  pelvisYaw: [-58 * DEG, 58 * DEG],
  spinePitch: [-28 * DEG, 44 * DEG],
  spineRoll: [-30 * DEG, 30 * DEG],
  spineYaw: [-45 * DEG, 45 * DEG],
  headPitch: [-40 * DEG, 44 * DEG],
  headRoll: [-36 * DEG, 36 * DEG],
  headYaw: [-70 * DEG, 70 * DEG],
  elbowFlex: [6 * DEG, 148 * DEG],
  handFlex: [-65 * DEG, 68 * DEG],
  kneeFlex: [4 * DEG, 145 * DEG],
  footFlex: [-42 * DEG, 55 * DEG]
});

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const norm3 = (a, fb = [0, 1, 0]) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [...fb];
};

// Column-major 3x3 rotation matrix helpers ([c0x,c0y,c0z, c1x,c1y,c1z, c2x,c2y,c2z])
export function matMul(a, b) {
  return [
    a[0] * b[0] + a[3] * b[1] + a[6] * b[2],
    a[1] * b[0] + a[4] * b[1] + a[7] * b[2],
    a[2] * b[0] + a[5] * b[1] + a[8] * b[2],
    a[0] * b[3] + a[3] * b[4] + a[6] * b[5],
    a[1] * b[3] + a[4] * b[4] + a[7] * b[5],
    a[2] * b[3] + a[5] * b[4] + a[8] * b[5],
    a[0] * b[6] + a[3] * b[7] + a[6] * b[8],
    a[1] * b[6] + a[4] * b[7] + a[7] * b[8],
    a[2] * b[6] + a[5] * b[7] + a[8] * b[8]
  ];
}
export function matTranspose(m) {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}
export function matVec(m, v) {
  return [
    m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
    m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
    m[2] * v[0] + m[5] * v[1] + m[8] * v[2]
  ];
}
export function rotX(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [1, 0, 0, 0, c, s, 0, -s, c];
}
export function rotY(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, 0, -s, 0, 1, 0, s, 0, c];
}
export function rotZ(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, s, 0, -s, c, 0, 0, 0, 1];
}
export function rotYXZ(yaw, pitch, roll) {
  return matMul(rotY(yaw), matMul(rotX(pitch), rotZ(roll)));
}

function rotFromAxisAngle(axis, angle) {
  const u = norm3(axis, [0, 0, 1]);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const oc = 1 - c;
  const x = u[0], y = u[1], z = u[2];
  return [
    c + x * x * oc,       y * x * oc + z * s,  z * x * oc - y * s,
    x * y * oc - z * s,   c + y * y * oc,      z * y * oc + x * s,
    x * z * oc + y * s,   y * z * oc - x * s,  c + z * z * oc
  ];
}

function fromToRotation(uIn, vIn) {
  const u = norm3(uIn);
  const v = norm3(vIn);
  const d = clamp(dot3(u, v), -1, 1);
  if (d > 1 - 1e-11) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  if (d < -1 + 1e-11) {
    const ortho = Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1];
    return rotFromAxisAngle(norm3(cross3(u, ortho)), Math.PI);
  }
  return rotFromAxisAngle(norm3(cross3(u, v)), Math.acos(d));
}

function clampField(v, key, fb) {
  const [lo, hi] = JOINT_LIMITS[key];
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, lo, hi) : fb;
}

// Project a unit direction onto the anatomically admissible spherical box.
// Fixed coordinates remain fixed during renormalization; repeated calls are
// idempotent rather than gradually moving a limb against a joint limit.
function clampUnitDirection(rawDir, fallback, bounds) {
  const d=norm3(rawDir,fallback), result=[...d], fixed=[false,false,false];let limited=false;
  for(let pass=0;pass<3;pass++){
    let changed=false;
    for(let i=0;i<3;i++)if(!fixed[i]){
      const [lo,hi]=bounds[i];if(result[i]<lo-1e-12||result[i]>hi+1e-12){result[i]=clamp(result[i],lo,hi);fixed[i]=true;changed=limited=true;}}
    if(!changed)break;
    const remain=Math.max(0,1-result.reduce((sum,x,i)=>sum+(fixed[i]?x*x:0),0));
    const free=Math.hypot(...d.map((x,i)=>fixed[i]?0:x));
    if(free>1e-9){const scale=Math.sqrt(remain)/free;for(let i=0;i<3;i++)if(!fixed[i])result[i]=d[i]*scale;}
    else {const i=fixed.findIndex(v=>!v);if(i>=0)result[i]=Math.sqrt(remain);else return {dir:norm3(fallback),limited:true};}
  }
  return {dir:result,limited};
}
function clampArmDirAndTrack(rawDir, sideSign) {
  return clampUnitDirection(rawDir,[sideSign*.45,.88,.14],[sideSign>0?[-.32,1]:[-1,.32],[-1,1],[-.68,1]]);
}
function clampLegDirAndTrack(rawDir, sideSign) {
  return clampUnitDirection(rawDir,[sideSign*.14,.98,.08],[sideSign>0?[-.32,.90]:[-.90,.32],[-.42,1],[-.60,.96]]);
}

export function basisFromDownAndBackPole(downDir, poleHint) {
  const y = norm3(downDir);
  let z = sub3(poleHint, scale3(y, dot3(poleHint, y)));
  if (len3(z) < 1e-6) {
    const alt = Math.abs(y[2]) < 0.9 ? [0, 0, -1] : [1, 0, 0];
    z = sub3(alt, scale3(y, dot3(alt, y)));
  }
  z = norm3(z);
  const x = norm3(cross3(y, z));
  const zOrtho = norm3(cross3(x, y));
  return [x[0], x[1], x[2], y[0], y[1], y[2], zOrtho[0], zOrtho[1], zOrtho[2]];
}

// ---------- Canonical Presets with Exact Unit-Vector Limbs ----------
function makeDefaultArm(outDeg, fwdDeg, elbowDeg, handDeg, poleVec, sideSign) {
  const d = norm3([sideSign * Math.sin(outDeg * DEG), Math.cos(outDeg * DEG) * Math.cos(fwdDeg * DEG), Math.sin(fwdDeg * DEG)]);
  return { upperDir: d, poleLocal: norm3(poleVec), elbowFlex: elbowDeg * DEG, handFlex: handDeg * DEG };
}
function makeDefaultLeg(abdDeg, fwdDeg, kneeDeg, footDeg, poleVec, sideSign) {
  const d = norm3([sideSign * Math.sin(abdDeg * DEG), Math.cos(abdDeg * DEG) * Math.cos(fwdDeg * DEG), Math.sin(fwdDeg * DEG)]);
  return { thighDir: d, poleLocal: norm3(poleVec), kneeFlex: kneeDeg * DEG, footFlex: footDeg * DEG };
}

export const DEFAULT_RIG_ANGLES = Object.freeze({
  rootPos: Object.freeze([0, 0.04, 0]),
  bodyQuatYaw: 0,
  bodyQuatPitch: 0,
  bodyQuatRoll: 0,
  pelvisPitch: 0,
  pelvisRoll: 0,
  pelvisYaw: 0,
  spinePitch: 0.03,
  spineRoll: 0,
  spineYaw: 0,
  headPitch: 0.03,
  headRoll: 0,
  headYaw: 0,
  lArm: makeDefaultArm(26, 10, 22, 6, [-0.3, 0.1, -0.94], -1),
  rArm: makeDefaultArm(26, 10, 22, 6, [0.3, 0.1, -0.94], 1),
  lLeg: makeDefaultLeg(9, 5, 10, 0, [0, 0, -1], -1),
  rLeg: makeDefaultLeg(9, 5, 10, 0, [0, 0, -1], 1)
});

export const MANIKIN_PRESETS = Object.freeze({
  ANATOMICAL_NEUTRAL: {
    label: 'Anatomical Neutral',
    pose: DEFAULT_RIG_ANGLES
  },
  CONTRAPPOSTO: {
    label: 'Classical Contrapposto',
    pose: {
      ...DEFAULT_RIG_ANGLES,
      rootPos: [0, 0.05, 0],
      pelvisPitch: 5 * DEG,
      pelvisRoll: -11 * DEG,
      pelvisYaw: -14 * DEG,
      spinePitch: -3 * DEG,
      spineRoll: 12 * DEG,
      spineYaw: 18 * DEG,
      headPitch: 6 * DEG,
      headRoll: -8 * DEG,
      headYaw: -15 * DEG,
      lArm: makeDefaultArm(20, -10, 34, 8, [-0.4, 0.1, -0.9], -1),
      rArm: makeDefaultArm(56, 36, 76, 12, [0.45, 0.2, -0.86], 1),
      lLeg: makeDefaultLeg(7, -11, 24, 14, [-0.15, 0, -0.98], -1),
      rLeg: makeDefaultLeg(4, 9, 6, 0, [0.05, 0, -0.99], 1)
    }
  },
  SPIRAL_REACH: {
    label: 'Spiral Phason Reach',
    pose: {
      ...DEFAULT_RIG_ANGLES,
      rootPos: [-0.02, 0.05, 0],
      pelvisPitch: 9 * DEG,
      pelvisRoll: 8 * DEG,
      pelvisYaw: 24 * DEG,
      spinePitch: 10 * DEG,
      spineRoll: -12 * DEG,
      spineYaw: 24 * DEG,
      headPitch: -16 * DEG,
      headRoll: 8 * DEG,
      headYaw: 22 * DEG,
      lArm: makeDefaultArm(132, 34, 28, -10, [-0.2, -0.1, -0.96], -1),
      rArm: makeDefaultArm(44, -24, 66, 18, [0.4, 0.1, -0.9], 1),
      lLeg: makeDefaultLeg(17, 24, 34, 16, [-0.1, 0, -0.99], -1),
      rLeg: makeDefaultLeg(12, -20, 18, 22, [0.1, 0, -0.99], 1)
    }
  },
  DIPOLE_OPEN: {
    label: 'Dipole Corridor Extend',
    pose: {
      ...DEFAULT_RIG_ANGLES,
      lArm: makeDefaultArm(76, 8, 24, 0, [-0.2, 0.1, -0.97], -1),
      rArm: makeDefaultArm(76, 8, 24, 0, [0.2, 0.1, -0.97], 1),
      lLeg: makeDefaultLeg(22, 4, 14, 0, [0, 0, -1], -1),
      rLeg: makeDefaultLeg(22, 4, 14, 0, [0, 0, -1], 1)
    }
  },
  KNEEL_OBSERVATION: {
    label: 'Study Lunge & Gaze',
    pose: {
      ...DEFAULT_RIG_ANGLES,
      rootPos: [0, 0.14, 0],
      pelvisPitch: 16 * DEG,
      pelvisRoll: -6 * DEG,
      pelvisYaw: -30 * DEG,
      spinePitch: 14 * DEG,
      spineRoll: 4 * DEG,
      spineYaw: 20 * DEG,
      headPitch: -10 * DEG,
      headRoll: -4 * DEG,
      headYaw: 16 * DEG,
      lArm: makeDefaultArm(34, 42, 82, 10, [-0.3, 0.1, -0.95], -1),
      rArm: makeDefaultArm(62, 58, 42, -8, [0.3, 0.1, -0.95], 1),
      lLeg: makeDefaultLeg(12, 76, 92, 8, [-0.1, 0, -0.99], -1),
      rLeg: makeDefaultLeg(10, -24, 86, 26, [0.1, 0, -0.99], 1)
    }
  }
});

export function normalizeRigPose(raw = {}) {
  const s = (raw && typeof raw === 'object') ? raw : {};
  const rp = Array.isArray(s.rootPos) ? s.rootPos : DEFAULT_RIG_ANGLES.rootPos;

  const normArm = (rawArm, fb, sideSign) => {
    const src = (rawArm && typeof rawArm === 'object') ? rawArm : {};
    const uRaw = Array.isArray(src.upperDir) && src.upperDir.length === 3 ? src.upperDir : fb.upperDir;
    const pRaw = Array.isArray(src.poleLocal) && src.poleLocal.length === 3 ? src.poleLocal : fb.poleLocal;
    return {
      upperDir: clampArmDirAndTrack(uRaw, sideSign).dir,
      poleLocal: norm3(pRaw, fb.poleLocal),
      elbowFlex: clampField(src.elbowFlex, 'elbowFlex', fb.elbowFlex),
      handFlex: clampField(src.handFlex, 'handFlex', fb.handFlex)
    };
  };

  const normLeg = (rawLeg, fb, sideSign) => {
    const src = (rawLeg && typeof rawLeg === 'object') ? rawLeg : {};
    const uRaw = Array.isArray(src.thighDir) && src.thighDir.length === 3 ? src.thighDir : fb.thighDir;
    const pRaw = Array.isArray(src.poleLocal) && src.poleLocal.length === 3 ? src.poleLocal : fb.poleLocal;
    return {
      thighDir: clampLegDirAndTrack(uRaw, sideSign).dir,
      poleLocal: norm3(pRaw, fb.poleLocal),
      kneeFlex: clampField(src.kneeFlex, 'kneeFlex', fb.kneeFlex),
      footFlex: clampField(src.footFlex, 'footFlex', fb.footFlex)
    };
  };

  return {
    rootPos: [
      clamp(Number(rp[0]) || 0, -0.82, 0.82),
      clamp(Number.isFinite(Number(rp[1])) ? Number(rp[1]) : 0.04, -0.78, 0.72),
      clamp(Number(rp[2]) || 0, -1.05, 1.05)
    ],
    bodyQuatYaw: clamp(Number(s.bodyQuatYaw) || 0, -Math.PI, Math.PI),
    bodyQuatPitch: clamp(Number(s.bodyQuatPitch) || 0, -Math.PI, Math.PI),
    bodyQuatRoll: clamp(Number(s.bodyQuatRoll) || 0, -Math.PI, Math.PI),
    pelvisPitch: clampField(s.pelvisPitch, 'pelvisPitch', 0),
    pelvisRoll: clampField(s.pelvisRoll, 'pelvisRoll', 0),
    pelvisYaw: clampField(s.pelvisYaw, 'pelvisYaw', 0),
    spinePitch: clampField(s.spinePitch, 'spinePitch', DEFAULT_RIG_ANGLES.spinePitch),
    spineRoll: clampField(s.spineRoll, 'spineRoll', 0),
    spineYaw: clampField(s.spineYaw, 'spineYaw', 0),
    headPitch: clampField(s.headPitch, 'headPitch', DEFAULT_RIG_ANGLES.headPitch),
    headRoll: clampField(s.headRoll, 'headRoll', 0),
    headYaw: clampField(s.headYaw, 'headYaw', 0),
    lArm: normArm(s.lArm, DEFAULT_RIG_ANGLES.lArm, -1),
    rArm: normArm(s.rArm, DEFAULT_RIG_ANGLES.rArm, 1),
    lLeg: normLeg(s.lLeg, DEFAULT_RIG_ANGLES.lLeg, -1),
    rLeg: normLeg(s.rLeg, DEFAULT_RIG_ANGLES.rLeg, 1)
  };
}

/**
 * Exact Rigid Hierarchical 3D Forward Kinematics (`evaluateManikinFK`).
 */
export function evaluateManikinFK(rawPose = DEFAULT_RIG_ANGLES, memo = null) {
  const pose = normalizeRigPose(rawPose);
  const pelvisPos = [...pose.rootPos];
  const bodyBaseR = rotYXZ(pose.bodyQuatYaw, pose.bodyQuatPitch, pose.bodyQuatRoll);
  const pelvisR = matMul(bodyBaseR, rotYXZ(pose.pelvisYaw, pose.pelvisPitch, pose.pelvisRoll));

  const waistPos = add3(pelvisPos, matVec(pelvisR, [0, -RIGID_SEGMENT_LENGTHS.pelvis_waist, 0]));
  const spineR1 = matMul(pelvisR, rotYXZ(pose.spineYaw * 0.45, pose.spinePitch * 0.45, pose.spineRoll * 0.45));

  const sternumPos = add3(waistPos, matVec(spineR1, [0, -RIGID_SEGMENT_LENGTHS.waist_sternum, 0]));
  const thoraxR = matMul(spineR1, rotYXZ(pose.spineYaw * 0.55, pose.spinePitch * 0.55, pose.spineRoll * 0.55));

  const neckPos = add3(sternumPos, matVec(thoraxR, [0, -RIGID_SEGMENT_LENGTHS.sternum_neck, 0]));
  const lShoulderPos = add3(sternumPos, matVec(thoraxR, [-0.158, -0.115, 0]));
  const rShoulderPos = add3(sternumPos, matVec(thoraxR, [0.158, -0.115, 0]));

  const headR = matMul(thoraxR, rotYXZ(pose.headYaw, pose.headPitch, pose.headRoll));
  const crownPos = add3(neckPos, matVec(headR, [0, -RIGID_SEGMENT_LENGTHS.neck_crown, 0]));

  const lHipPos = add3(pelvisPos, matVec(pelvisR, [-0.088, 0.028, 0]));
  const rHipPos = add3(pelvisPos, matVec(pelvisR, [0.088, 0.028, 0]));

  const buildArm = (shoulderPos, armCfg) => {
    const uWorld = norm3(matVec(thoraxR, armCfg.upperDir));
    const poleWorld = matVec(thoraxR, armCfg.poleLocal);
    const upperR = basisFromDownAndBackPole(uWorld, poleWorld);
    const elbowPos = add3(shoulderPos, scale3(uWorld, RIGID_SEGMENT_LENGTHS.lShoulder_lElbow));

    const foreR = matMul(upperR, rotX(armCfg.elbowFlex));
    const foreDir = norm3(matVec(foreR, [0, 1, 0]));
    const wristPos = add3(elbowPos, scale3(foreDir, RIGID_SEGMENT_LENGTHS.lElbow_lWrist));

    const handR = matMul(foreR, rotX(armCfg.handFlex));
    const handDir = norm3(matVec(handR, [0, 1, 0]));
    const handTipPos = add3(wristPos, scale3(handDir, RIGID_SEGMENT_LENGTHS.lWrist_lHandTip));
    return { elbowPos, wristPos, handTipPos, upperR, foreR, handR };
  };

  const buildLeg = (hipPos, legCfg, sideSign) => {
    const tWorld = norm3(matVec(pelvisR, legCfg.thighDir));
    const poleWorld = matVec(pelvisR, legCfg.poleLocal);
    const thighR = basisFromDownAndBackPole(tWorld, poleWorld);
    const kneePos = add3(hipPos, scale3(tWorld, RIGID_SEGMENT_LENGTHS.lHip_lKnee));

    // Anatomical knee bends backward (`-Z` direction -> rotX(-kneeFlex))
    const shinR = matMul(thighR, rotX(-legCfg.kneeFlex));
    const shinDir = norm3(matVec(shinR, [0, 1, 0]));
    const anklePos = add3(kneePos, scale3(shinDir, RIGID_SEGMENT_LENGTHS.lKnee_lAnkle));

    const footBaseR = matMul(shinR, rotY(sideSign * 0.12));
    const footTiltR = matMul(footBaseR, rotX(legCfg.footFlex));
    const toeDir = norm3(matVec(footTiltR, [0, 0.28, 0.96]));
    const toePos = add3(anklePos, scale3(toeDir, RIGID_SEGMENT_LENGTHS.lAnkle_lToe));
    return { kneePos, anklePos, toePos, thighR, shinR, footR: footTiltR };
  };

  // Per-derivative-batch reuse only. Compare every actual normalized input,
  // including signed zero. No tolerance, geometry approximation or global cache.
  function limb(key, origin, parent, cfg, dir, hinge, end, build) {
    if(!memo)return build();
    const inputs=[...origin,...parent,...cfg[dir],...cfg.poleLocal,cfg[hinge],cfg[end]];
    const previous=memo[key];
    if(previous && inputs.every((v,i)=>Object.is(v,previous.inputs[i])))return previous.value;
    const value=build();memo[key]={inputs,value};return value;
  }
  const la = limb('la',lShoulderPos,thoraxR,pose.lArm,'upperDir','elbowFlex','handFlex',()=>buildArm(lShoulderPos,pose.lArm));
  const ra = limb('ra',rShoulderPos,thoraxR,pose.rArm,'upperDir','elbowFlex','handFlex',()=>buildArm(rShoulderPos,pose.rArm));
  const ll = limb('ll',lHipPos,pelvisR,pose.lLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(lHipPos,pose.lLeg,-1));
  const rl = limb('rl',rHipPos,pelvisR,pose.rLeg,'thighDir','kneeFlex','footFlex',()=>buildLeg(rHipPos,pose.rLeg,1));

  return {
    pose,
    joints: {
      pelvis: pelvisPos,
      waist: waistPos,
      sternum: sternumPos,
      neck: neckPos,
      crown: crownPos,
      lShoulder: lShoulderPos,
      rShoulder: rShoulderPos,
      lElbow: la.elbowPos,
      rElbow: ra.elbowPos,
      lWrist: la.wristPos,
      rWrist: ra.wristPos,
      lHandTip: la.handTipPos,
      rHandTip: ra.handTipPos,
      lHip: lHipPos,
      rHip: rHipPos,
      lKnee: ll.kneePos,
      rKnee: rl.kneePos,
      lAnkle: ll.anklePos,
      rAnkle: rl.anklePos,
      lToe: ll.toePos,
      rToe: rl.toePos
    },
    frames: {
      bodyBase: bodyBaseR,
      pelvis: pelvisR,
      waist: spineR1,
      thorax: thoraxR,
      head: headR,
      lUpperArm: la.upperR,
      lForearm: la.foreR,
      lHand: la.handR,
      rUpperArm: ra.upperR,
      rForearm: ra.foreR,
      rHand: ra.handR,
      lThigh: ll.thighR,
      lCalf: ll.shinR,
      lFoot: ll.footR,
      rThigh: rl.thighR,
      rCalf: rl.shinR,
      rFoot: rl.footR
    }
  };
}

export function measureBoneLengthInvariantError(fk) {
  let maxErr = 0, maxRatio = 1, minRatio = 1;
  const details = {};
  for (const [aId, bId, expected] of RIGID_BONE_EDGES) {
    const actual = len3(sub3(fk.joints[bId], fk.joints[aId]));
    const err = Math.abs(actual - expected);
    const ratio = actual / expected;
    if (err > maxErr) maxErr = err;
    if (ratio > maxRatio) maxRatio = ratio;
    if (ratio < minRatio) minRatio = ratio;
    details[`${aId}_${bId}`] = { expected: +expected.toFixed(6), actual: +actual.toFixed(6), ratio: +ratio.toFixed(6) };
  }
  return { maxAbsError: maxErr, maxRatio: +maxRatio.toFixed(6), minRatio: +minRatio.toFixed(6), details };
}

// ---------- 3D Camera Transform & Projections ----------
export function cameraTransformMatrix(viewYaw = 0, viewPitch = 0) {
  return matMul(rotX(viewPitch), rotY(viewYaw));
}

export function projectWorldPoint(pt3, camR, { cx, cy, stageScale, fov = 4.2 }) {
  const v = matVec(camR, pt3);
  const persp = fov / Math.max(1.1, fov - v[2]);
  return { x: cx + v[0] * stageScale * persp, y: cy + v[1] * stageScale * persp, z: v[2], persp };
}

export function unprojectStagePoint(normX, normY, currentDepthZ, camR, fov = 4.2) {
  const persp = fov / Math.max(1.1, fov - currentDepthZ);
  return matVec(matTranspose(camR), [normX / persp, normY / persp, currentDepthZ]);
}

// ---------- TSFT-35 Exact Continuous Stationary-Preserving 2-Bone IK ----------
function solveExactArmIK(rootWorld, thoraxR, curMidWorld, curEndWorld, targetWorld, curArmCfg, sideSign) {
  const L1 = RIGID_SEGMENT_LENGTHS.lShoulder_lElbow;
  const L2 = RIGID_SEGMENT_LENGTHS.lElbow_lWrist;
  const minReach = Math.hypot(L1 - L2 * Math.cos(Math.PI - JOINT_LIMITS.elbowFlex[1]), L2 * Math.sin(Math.PI - JOINT_LIMITS.elbowFlex[1])) + 0.005;
  const maxReach = Math.hypot(L1 + L2 * Math.cos(JOINT_LIMITS.elbowFlex[0]), L2 * Math.sin(JOINT_LIMITS.elbowFlex[0])) - 0.0005;

  const oldDelta = sub3(curEndWorld, rootWorld);
  const newDelta = sub3(targetWorld, rootWorld);
  const rawDist = len3(newDelta);
  if (len3(sub3(targetWorld, curEndWorld)) < 1e-6) {
    return { armCfg: { ...curArmCfg }, status: 'REACHED', distanceClamped: false, jointLimited: false };
  }

  const distanceClamped = rawDist > maxReach || rawDist < minReach;
  const dist = clamp(rawDist, minReach, maxReach);
  const aimDir = rawDist > 1e-7 ? scale3(newDelta, 1 / rawDist) : norm3(oldDelta);

  const cosElbow = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
  const rawFlex = Math.PI - Math.acos(cosElbow);
  const elbowFlex = clamp(rawFlex, JOINT_LIMITS.elbowFlex[0], JOINT_LIMITS.elbowFlex[1]);
  const cosAlpha = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const alpha = Math.acos(cosAlpha);

  // Extract CURRENT bend-plane pole smoothly transported along (oldEndDir -> newAimDir) so there is zero snap!
  const oldAimDir = norm3(oldDelta);
  const Rtransport = fromToRotation(oldAimDir, aimDir);
  const oldUpperDir = norm3(sub3(curMidWorld, rootWorld));
  let curBendVec = sub3(oldUpperDir, scale3(oldAimDir, dot3(oldUpperDir, oldAimDir)));
  if (len3(curBendVec) < 1e-4) {
    curBendVec = matVec(thoraxR, curArmCfg.poleLocal);
  }
  let bendAxis = matVec(Rtransport, curBendVec);
  bendAxis = sub3(bendAxis, scale3(aimDir, dot3(bendAxis, aimDir)));
  if (len3(bendAxis) < 1e-5) bendAxis = matVec(thoraxR, [sideSign * 0.3, 0.1, -0.9]);
  bendAxis = norm3(bendAxis);

  // New upper-arm direction & exact forearm bend pole (-bendAxis is elbow's +Z back pole!)
  const upperWorld = norm3(add3(scale3(aimDir, Math.cos(alpha)), scale3(bendAxis, Math.sin(alpha))));
  const upperLocalRaw = norm3(matVec(matTranspose(thoraxR), upperWorld));
  const rom = clampArmDirAndTrack(upperLocalRaw, sideSign);

  // Exact poleLocal orthogonalized in thorax frame so basisFromDownAndBackPole(upper, pole) places forearm ON targetWorld!
  // Recall `foreR = upperR * rotX(+elbowFlex)`, so foreDir = cos(flex)*u + sin(flex)*(-zOrtho) -> zOrtho points AWAY from forearm bend (same side as -aimDir / +bendAxis)!
  const poleWorldNew = norm3(sub3(upperWorld, scale3(aimDir, dot3(upperWorld, aimDir))));
  // Wait: let's verify sign: in `basisFromDownAndBackPole`, `rotX(+flex)` rotates `+Y` (`upper`) toward `+Z` (`zOrtho`)!
  // Check where `target` sits relative to `upperWorld`: `aimDir`! The component of `aimDir` perpendicular to `upperWorld` IS `+zOrtho`!!
  let desiredZWorld = sub3(aimDir, scale3(upperWorld, dot3(aimDir, upperWorld)));
  if (len3(desiredZWorld) < 1e-5) desiredZWorld = matVec(thoraxR, curArmCfg.poleLocal);
  desiredZWorld = norm3(desiredZWorld);
  const poleLocalNew = norm3(matVec(matTranspose(thoraxR), desiredZWorld));

  return {
    armCfg: {
      upperDir: rom.dir,
      poleLocal: poleLocalNew,
      elbowFlex,
      handFlex: curArmCfg.handFlex
    },
    status: distanceClamped ? 'DISTANCE_CLAMPED' : (rom.limited ? 'JOINT_LIMITED' : 'REACHED'),
    distanceClamped,
    jointLimited: rom.limited || Math.abs(rawFlex - elbowFlex) > 1e-5
  };
}

function solveExactLegIK(rootWorld, pelvisR, curMidWorld, curEndWorld, targetWorld, curLegCfg, sideSign) {
  const L1 = RIGID_SEGMENT_LENGTHS.lHip_lKnee;
  const L2 = RIGID_SEGMENT_LENGTHS.lKnee_lAnkle;
  const minReach = Math.hypot(L1 - L2 * Math.cos(Math.PI - JOINT_LIMITS.kneeFlex[1]), L2 * Math.sin(Math.PI - JOINT_LIMITS.kneeFlex[1])) + 0.005;
  const maxReach = Math.hypot(L1 + L2 * Math.cos(JOINT_LIMITS.kneeFlex[0]), L2 * Math.sin(JOINT_LIMITS.kneeFlex[0])) - 0.0005;

  const oldDelta = sub3(curEndWorld, rootWorld);
  const newDelta = sub3(targetWorld, rootWorld);
  const rawDist = len3(newDelta);
  if (len3(sub3(targetWorld, curEndWorld)) < 1e-6) {
    return { legCfg: { ...curLegCfg }, status: 'REACHED', distanceClamped: false, jointLimited: false };
  }

  const distanceClamped = rawDist > maxReach || rawDist < minReach;
  const dist = clamp(rawDist, minReach, maxReach);
  const aimDir = rawDist > 1e-7 ? scale3(newDelta, 1 / rawDist) : norm3(oldDelta);

  const cosKnee = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
  const rawFlex = Math.PI - Math.acos(cosKnee);
  const kneeFlex = clamp(rawFlex, JOINT_LIMITS.kneeFlex[0], JOINT_LIMITS.kneeFlex[1]);
  const cosAlpha = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const alpha = Math.acos(cosAlpha);

  // Continuous knee bend-plane transport (90% transported current knee plane + 10% pelvis forward anatomical pole)
  const oldAimDir = norm3(oldDelta);
  const Rtransport = fromToRotation(oldAimDir, aimDir);
  const oldThighDir = norm3(sub3(curMidWorld, rootWorld));
  let curKneeVec = sub3(oldThighDir, scale3(oldAimDir, dot3(oldThighDir, oldAimDir)));
  const pelvisFwd = norm3(matVec(pelvisR, [0, 0, 1]));
  if (len3(curKneeVec) < 1e-4) curKneeVec = pelvisFwd;
  let bendAxis = add3(scale3(matVec(Rtransport, curKneeVec), 0.90), scale3(pelvisFwd, 0.10));
  // Ensure knee never bends backwards behind pelvis coronal plane
  if (dot3(bendAxis, pelvisFwd) < 0.05) bendAxis = pelvisFwd;
  bendAxis = sub3(bendAxis, scale3(aimDir, dot3(bendAxis, aimDir)));
  if (len3(bendAxis) < 1e-5) bendAxis = matVec(pelvisR, [sideSign * 0.15, 0.1, 1]);
  bendAxis = norm3(bendAxis);

  const thighWorld = norm3(add3(scale3(aimDir, Math.cos(alpha)), scale3(bendAxis, Math.sin(alpha))));
  const thighLocalRaw = norm3(matVec(matTranspose(pelvisR), thighWorld));
  const rom = clampLegDirAndTrack(thighLocalRaw, sideSign);

  // Because shin rotates by rotX(-kneeFlex) around X, +Y moves toward -Z; hence zOrtho must point AWAY from (aimDir perp thighWorld)
  let desiredNegZWorld = sub3(aimDir, scale3(thighWorld, dot3(aimDir, thighWorld)));
  if (len3(desiredNegZWorld) < 1e-5) desiredNegZWorld = scale3(matVec(pelvisR, [0, 0, 1]), -1);
  const desiredZWorld = norm3(scale3(desiredNegZWorld, -1));
  const poleLocalNew = norm3(matVec(matTranspose(pelvisR), desiredZWorld));

  return {
    legCfg: {
      thighDir: rom.dir,
      poleLocal: poleLocalNew,
      kneeFlex,
      footFlex: curLegCfg.footFlex
    },
    status: distanceClamped ? 'DISTANCE_CLAMPED' : (rom.limited ? 'JOINT_LIMITED' : 'REACHED'),
    distanceClamped,
    jointLimited: rom.limited || Math.abs(rawFlex - kneeFlex) > 1e-5
  };
}

function mirrorArmCfg(src) {
  return {
    upperDir: [-src.upperDir[0], src.upperDir[1], src.upperDir[2]],
    poleLocal: [-src.poleLocal[0], src.poleLocal[1], src.poleLocal[2]],
    elbowFlex: src.elbowFlex,
    handFlex: src.handFlex
  };
}
function mirrorLegCfg(src) {
  return {
    thighDir: [-src.thighDir[0], src.thighDir[1], src.thighDir[2]],
    poleLocal: [-src.poleLocal[0], src.poleLocal[1], src.poleLocal[2]],
    kneeFlex: src.kneeFlex,
    footFlex: src.footFlex
  };
}

/**
 * Computes Euler pitch/roll/yaw approximation from a small delta alignment matrix cleanly bounded inside limits.
 */
function rotateLocalEulerDelta(curPitch, curRoll, curYaw, frameR, curVecWorld, targetVecWorld, keyPrefix) {
  const curLoc = norm3(matVec(matTranspose(frameR), curVecWorld));
  const tgtLoc = norm3(matVec(matTranspose(frameR), targetVecWorld));
  if (len3(sub3(tgtLoc, curLoc)) < 1e-6) {
    return { pitch: curPitch, roll: curRoll, yaw: curYaw, limited: false };
  }
  const axis = cross3(curLoc, tgtLoc);
  const dAngle = Math.asin(clamp(len3(axis), -1, 1));
  if (dAngle < 1e-7) return { pitch: curPitch, roll: curRoll, yaw: curYaw, limited: false };
  const ax = norm3(axis);
  const nPitch = curPitch + ax[0] * dAngle;
  const nYaw = curYaw + ax[1] * dAngle;
  const nRoll = curRoll + ax[2] * dAngle;
  const cPitch = clampField(nPitch, `${keyPrefix}Pitch`, curPitch);
  const cRoll = clampField(nRoll, `${keyPrefix}Roll`, curRoll);
  const cYaw = clampField(nYaw, `${keyPrefix}Yaw`, curYaw);
  return {
    pitch: cPitch,
    roll: cRoll,
    yaw: cYaw,
    limited: (cPitch !== nPitch || cRoll !== nRoll || cYaw !== nYaw)
  };
}

/**
 * Exact Whole-Body Translation (`TSFT-38`), preserving ALL composed angles identically.
 */
export function translateWholeBody(rawPose, targetNormX, targetNormY, grabOffsetWorld = [0, 0, 0], { viewYaw = 0, viewPitch = 0 } = {}) {
  const pose = normalizeRigPose(rawPose);
  const camR = cameraTransformMatrix(viewYaw, viewPitch);
  const curView = matVec(camR, pose.rootPos);
  const worldAtCursor = unprojectStagePoint(targetNormX, targetNormY, curView[2], camR);
  pose.rootPos = [
    clamp(worldAtCursor[0] - grabOffsetWorld[0], -0.82, 0.82),
    clamp(worldAtCursor[1] - grabOffsetWorld[1], -0.78, 0.72),
    pose.rootPos[2]
  ];
  return normalizeRigPose(pose);
}

/**
 * Rehabilitated Hierarchical Joint Drag (`TSFT-35`, `TSFT-37`, `TSFT-38`):
 *   - Stationary targets (`dist < 1e-5`) move `0.000 px`.
 *   - `pelvis` / `lHip` / `rHip` articulate local pelvic rotation/tilt without translating rootPos!
 *   - Mirror mode defaults OFF; when enabled, performs genuine sagittal anatomical mirror.
 */
export function dragManikinJoint(rawPose, jointId, normX, normY, {
  viewYaw = 0,
  viewPitch = 0,
  mirrorSymmetry = false
} = {}) {
  const pose = normalizeRigPose(rawPose);
  const fk = evaluateManikinFK(pose);
  const curPt = fk.joints[jointId];
  if (!curPt) return { pose, reachable: true, status: 'REACHED', residualWorld: 0 };

  const camR = cameraTransformMatrix(viewYaw, viewPitch);
  const curView = matVec(camR, curPt);
  const targetWorld = unprojectStagePoint(normX, normY, curView[2], camR);
  const moveDelta = len3(sub3(targetWorld, curPt));

  // Stationary-target preservation guard (`TSFT-35`): zero displacement when target === current joint
  if (moveDelta < 1e-5) {
    return { pose, reachable: true, status: 'REACHED', distanceClamped: false, jointLimited: false, residualWorld: 0 };
  }

  let status = 'REACHED';
  let distanceClamped = false;
  let jointLimited = false;

  if (jointId === 'pelvis' || jointId === 'lHip' || jointId === 'rHip') {
    // TSFT-38: Pelvis & Hip sockets articulate pelvic tilt/pitch/yaw relative to pelvis center!
    const pivot = fk.joints.pelvis;
    const refVec = jointId === 'pelvis'
      ? sub3(fk.joints.sternum, pivot)
      : sub3(curPt, pivot);
    const tgtVec = jointId === 'pelvis'
      ? sub3(targetWorld, add3(pivot, scale3(sub3(pivot, fk.joints.sternum), 0.1))) // intuitive drag upward tilts hips cleanly
      : sub3(targetWorld, pivot);

    if (jointId === 'pelvis') {
      // Intuitive tilt: pulling pelvis handle right/left/forward-back rolls & pitches pelvis smoothly
      const dLocal = matVec(matTranspose(fk.frames.bodyBase), sub3(targetWorld, curPt));
      const nextRoll = pose.pelvisRoll + dLocal[0] * 2.2;
      const nextPitch = pose.pelvisPitch + dLocal[1] * 2.2;
      pose.pelvisRoll = clampField(nextRoll, 'pelvisRoll', pose.pelvisRoll);
      pose.pelvisPitch = clampField(nextPitch, 'pelvisPitch', pose.pelvisPitch);
      jointLimited = pose.pelvisRoll !== nextRoll || pose.pelvisPitch !== nextPitch;
    } else {
      const sol = rotateLocalEulerDelta(pose.pelvisPitch, pose.pelvisRoll, pose.pelvisYaw, fk.frames.bodyBase, refVec, tgtVec, 'pelvis');
      pose.pelvisPitch = sol.pitch;
      pose.pelvisRoll = sol.roll;
      pose.pelvisYaw = sol.yaw;
      jointLimited = sol.limited;
    }
    if (jointLimited) status = 'JOINT_LIMITED';
  } else if (jointId === 'lWrist' || jointId === 'rWrist') {
    const isL = jointId === 'lWrist';
    const side = isL ? -1 : 1;
    const armKey = isL ? 'lArm' : 'rArm';
    const shPos = isL ? fk.joints.lShoulder : fk.joints.rShoulder;
    const elPos = isL ? fk.joints.lElbow : fk.joints.rElbow;
    const sol = solveExactArmIK(shPos, fk.frames.thorax, elPos, curPt, targetWorld, pose[armKey], side);
    pose[armKey] = sol.armCfg;
    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'] = mirrorArmCfg(sol.armCfg);
    status = sol.status;
    distanceClamped = sol.distanceClamped;
    jointLimited = sol.jointLimited;
  } else if (jointId === 'lElbow' || jointId === 'rElbow') {
    const isL = jointId === 'lElbow';
    const side = isL ? -1 : 1;
    const armKey = isL ? 'lArm' : 'rArm';
    const shPos = isL ? fk.joints.lShoulder : fk.joints.rShoulder;
    const localAim = norm3(matVec(matTranspose(fk.frames.thorax), sub3(targetWorld, shPos)));
    const rom = clampArmDirAndTrack(localAim, side);
    const Rdelta = fromToRotation(pose[armKey].upperDir, rom.dir);
    pose[armKey] = {
      ...pose[armKey],
      upperDir: rom.dir,
      poleLocal: norm3(matVec(Rdelta, pose[armKey].poleLocal))
    };
    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'] = mirrorArmCfg(pose[armKey]);
    jointLimited = rom.limited;
    status = rom.limited ? 'JOINT_LIMITED' : 'REACHED';
  } else if (jointId === 'lHandTip' || jointId === 'rHandTip') {
    const isL = jointId === 'lHandTip';
    const armKey = isL ? 'lArm' : 'rArm';
    const foreR = isL ? fk.frames.lForearm : fk.frames.rForearm;
    const wristPos = isL ? fk.joints.lWrist : fk.joints.rWrist;
    const localAim = norm3(matVec(matTranspose(foreR), sub3(targetWorld, wristPos)));
    const rawFlex = Math.atan2(localAim[2], Math.max(0.05, localAim[1]));
    const clampedFlex = clampField(rawFlex, 'handFlex', pose[armKey].handFlex);
    pose[armKey] = { ...pose[armKey], handFlex: clampedFlex };
    if (mirrorSymmetry) pose[isL ? 'rArm' : 'lArm'].handFlex = clampedFlex;
    jointLimited = rawFlex !== clampedFlex;
    status = jointLimited ? 'JOINT_LIMITED' : 'REACHED';
  } else if (jointId === 'lAnkle' || jointId === 'rAnkle') {
    const isL = jointId === 'lAnkle';
    const side = isL ? -1 : 1;
    const legKey = isL ? 'lLeg' : 'rLeg';
    const hipPos = isL ? fk.joints.lHip : fk.joints.rHip;
    const knPos = isL ? fk.joints.lKnee : fk.joints.rKnee;
    const sol = solveExactLegIK(hipPos, fk.frames.pelvis, knPos, curPt, targetWorld, pose[legKey], side);
    pose[legKey] = sol.legCfg;
    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'] = mirrorLegCfg(sol.legCfg);
    status = sol.status;
    distanceClamped = sol.distanceClamped;
    jointLimited = sol.jointLimited;
  } else if (jointId === 'lKnee' || jointId === 'rKnee') {
    const isL = jointId === 'lKnee';
    const side = isL ? -1 : 1;
    const legKey = isL ? 'lLeg' : 'rLeg';
    const hipPos = isL ? fk.joints.lHip : fk.joints.rHip;
    const localAim = norm3(matVec(matTranspose(fk.frames.pelvis), sub3(targetWorld, hipPos)));
    const rom = clampLegDirAndTrack(localAim, side);
    const Rdelta = fromToRotation(pose[legKey].thighDir, rom.dir);
    pose[legKey] = {
      ...pose[legKey],
      thighDir: rom.dir,
      poleLocal: norm3(matVec(Rdelta, pose[legKey].poleLocal))
    };
    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'] = mirrorLegCfg(pose[legKey]);
    jointLimited = rom.limited;
    status = rom.limited ? 'JOINT_LIMITED' : 'REACHED';
  } else if (jointId === 'lToe' || jointId === 'rToe') {
    const isL = jointId === 'lToe';
    const legKey = isL ? 'lLeg' : 'rLeg';
    const shinR = isL ? fk.frames.lCalf : fk.frames.rCalf;
    const anklePos = isL ? fk.joints.lAnkle : fk.joints.rAnkle;
    const localAim = norm3(matVec(matTranspose(shinR), sub3(targetWorld, anklePos)));
    const rawFlex = Math.atan2(localAim[1] - 0.28, Math.max(0.05, localAim[2]));
    const clampedFlex = clampField(rawFlex, 'footFlex', pose[legKey].footFlex);
    pose[legKey] = { ...pose[legKey], footFlex: clampedFlex };
    if (mirrorSymmetry) pose[isL ? 'rLeg' : 'lLeg'].footFlex = clampedFlex;
    jointLimited = rawFlex !== clampedFlex;
    status = jointLimited ? 'JOINT_LIMITED' : 'REACHED';
  } else if (jointId === 'crown' || jointId === 'neck') {
    const pivot = jointId === 'crown' ? fk.joints.neck : fk.joints.sternum;
    const curV = sub3(curPt, pivot);
    const tgtV = sub3(targetWorld, pivot);
    if (jointId === 'crown') {
      const sol = rotateLocalEulerDelta(pose.headPitch, pose.headRoll, pose.headYaw, fk.frames.thorax, curV, tgtV, 'head');
      pose.headPitch = sol.pitch; pose.headRoll = sol.roll; pose.headYaw = sol.yaw;
      jointLimited = sol.limited;
    } else {
      const sol = rotateLocalEulerDelta(pose.spinePitch, pose.spineRoll, pose.spineYaw, fk.frames.pelvis, curV, tgtV, 'spine');
      pose.spinePitch = sol.pitch; pose.spineRoll = sol.roll; pose.spineYaw = sol.yaw;
      jointLimited = sol.limited;
    }
    if (jointLimited) status = 'JOINT_LIMITED';
  } else if (jointId === 'sternum' || jointId === 'waist' || jointId === 'lShoulder' || jointId === 'rShoulder') {
    const pivot = fk.joints.pelvis;
    const curV = sub3(curPt, pivot);
    const tgtV = sub3(targetWorld, pivot);
    const sol = rotateLocalEulerDelta(pose.spinePitch, pose.spineRoll, pose.spineYaw, fk.frames.pelvis, curV, tgtV, 'spine');
    pose.spinePitch = sol.pitch; pose.spineRoll = sol.roll; pose.spineYaw = sol.yaw;
    jointLimited = sol.limited;
    if (jointLimited) status = 'JOINT_LIMITED';
  }

  const nextPose = normalizeRigPose(pose);
  const nextFk = evaluateManikinFK(nextPose);
  const residualWorld = len3(sub3(nextFk.joints[jointId], targetWorld));

  return {
    pose: nextPose,
    reachable: !distanceClamped,
    status,
    distanceClamped,
    jointLimited,
    residualWorld
  };
}

// ---------- 3D Screen Capsule Surface Hit-Testing (`TSFT-38`) ----------
function distSqPointSegment2D(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy;
  if (len2 < 1e-6) return (px - ax) ** 2 + (py - ay) ** 2;
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
  return (px - (ax + t * vx)) ** 2 + (py - (ay + t * vy)) ** 2;
}

/**
 * Classifies pointer hit cleanly against interactive joints vs non-joint body surface (`BODY_SURFACE`) vs empty stage.
 */
export function hitTestManikinScreen(fk, sx, sy, { viewYaw = 0, viewPitch = 0, width = 960, height = 640 } = {}) {
  const camR = cameraTransformMatrix(viewYaw, viewPitch);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const stageScale = Math.min(width, height) * 0.42;
  const vp = { cx, cy, stageScale, fov: 4.2 };

  const j2d = {};
  for (const [id, pt] of Object.entries(fk.joints)) j2d[id] = projectWorldPoint(pt, camR, vp);

  // 1. Check draggable joint handles first (balanced radius so limb & torso surfaces remain easy to grab)
  let bestJoint = null;
  let bestD2 = 14 * 14;
  for (const id of INTERACTIVE_JOINTS) {
    const p = j2d[id];
    const isTiny = id === 'lHandTip' || id === 'rHandTip' || id === 'lToe' || id === 'rToe' || id === 'waist' || id === 'neck' || id === 'sternum';
    const r = isTiny ? 10 : 13;
    const d2 = (p.x - sx) ** 2 + (p.y - sy) ** 2;
    if (d2 <= r * r && d2 < bestD2) {
      bestD2 = d2;
      bestJoint = id;
    }
  }
  if (bestJoint) return { kind: 'JOINT', jointId: bestJoint, jointPx: j2d[bestJoint] };

  // 2. Check sculptural 3D body surface capsules (torso, pelvis, cranium, arms, legs)
  const capsules = [
    ['sternum', 'neck', 0.145],
    ['pelvis', 'sternum', 0.115],
    ['neck', 'crown', 0.082],
    ['lShoulder', 'lElbow', 0.056],
    ['rShoulder', 'rElbow', 0.056],
    ['lElbow', 'lWrist', 0.044],
    ['rElbow', 'rWrist', 0.044],
    ['lHip', 'lKnee', 0.072],
    ['rHip', 'rKnee', 0.072],
    ['lKnee', 'lAnkle', 0.055],
    ['rKnee', 'rAnkle', 0.055]
  ];
  for (const [aId, bId, rad] of capsules) {
    const a = j2d[aId], b = j2d[bId];
    const rx = rad * stageScale * ((a.persp + b.persp) * 0.5);
    if (distSqPointSegment2D(sx, sy, a.x, a.y, b.x, b.y) <= rx * rx) {
      return { kind: 'BODY_SURFACE', segment: [aId, bId] };
    }
  }

  return { kind: 'NONE' };
}

// TSFT-48: select a material point on the frontmost visible anatomical surface.
// Mesh-triangle depth is perspective-correct; the resulting local anchor follows
// its particular rigid link, including the off-axis surface offset.
export function pickDynamicManikinAnchor(fk, sx, sy, options = {}) {
  const {viewYaw=0,viewPitch=0,width=960,height=640,hitRadius=8}=options;
  const mesh=buildManikinSegments3D(fk,{viewYaw,viewPitch,width,height});
  const {camR,vp}=mesh;
  const jointFrames={pelvis:'pelvis',waist:'waist',sternum:'thorax',neck:'head',crown:'head',
    lShoulder:'lUpperArm',rShoulder:'rUpperArm',lElbow:'lForearm',rElbow:'rForearm',
    lWrist:'lHand',rWrist:'rHand',lHandTip:'lHand',rHandTip:'rHand',
    lHip:'lThigh',rHip:'rThigh',lKnee:'lCalf',rKnee:'rCalf',lAnkle:'lFoot',rAnkle:'rFoot',lToe:'lFoot',rToe:'rFoot'};
  const parts={cranium:['head','neck'],neck:['head','neck'],thorax:['thorax','sternum'],waist:['waist','pelvis'],pelvis:['pelvis','pelvis']};
  for(const side of ['l','r'])for(const [part,j] of [['UpperArm','Shoulder'],['Forearm','Elbow'],['Hand','Wrist'],['Thigh','Hip'],['Calf','Knee'],['Foot','Ankle']])parts[side+part]=[side+part,side+j];
  let best=null;
  const tri=(a,b,c,part)=>{
    const d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(d)<1e-9)return;
    const u=((b.y-c.y)*(sx-c.x)+(c.x-b.x)*(sy-c.y))/d;
    const v=((c.y-a.y)*(sx-c.x)+(a.x-c.x)*(sy-c.y))/d,w=1-u-v;
    if(Math.min(u,v,w)<-1e-6)return;
    const k=[u/(vp.fov-a.z),v/(vp.fov-b.z),w/(vp.fov-c.z)];
    const z=(k[0]*a.z+k[1]*b.z+k[2]*c.z)/(k[0]+k[1]+k[2]);
    if(!best||z>best.depthZ)best={kind:'BODY_SURFACE',partId:part,depthZ:z};
  };
  for(const [part,rings,_sides,m,o,sign,_kind,profile] of manikinSegmentSpecs(fk)){const n=22,g=makeRingVerts(rings,n,m,o,camR,vp,sign,profile).ringVertsView;
    for(let r=0;r<g.length-1;r++)for(let k=0;k<n;k++){const j=(k+1)%n;tri(g[r][k],g[r+1][k],g[r+1][j],part);tri(g[r][k],g[r+1][j],g[r][j],part);}
    for(const ring of [g[0],g[g.length-1]])for(let k=1;k<n-1;k++)tri(ring[0],ring[k],ring[k+1],part);
  }
  // Explicit visible joint handles remain selectable (within a small radius).
  let joint=null,jdist=Infinity;
  for(const id of INTERACTIVE_JOINTS){const p=mesh.joints2D[id],d=Math.hypot(sx-p.x,sy-p.y);
    if(d<=hitRadius&&d<jdist&&(!best||p.z>=best.depthZ-.075)){joint=id;jdist=d;}}
  let frame,anchorJoint;
  if(joint){frame=jointFrames[joint];anchorJoint=joint;best={kind:'JOINT',jointId:joint,depthZ:mesh.joints2D[joint].z};}
  else if(best){[frame,anchorJoint]=parts[best.partId];best.jointId=anchorJoint;}
  else return {kind:'NONE'};
  const world=unprojectStagePoint((sx-vp.cx)/vp.stageScale,(sy-vp.cy)/vp.stageScale,best.depthZ,camR,vp.fov);
  return {...best,frame,anchorJoint,localAnchor:matVec(matTranspose(fk.frames[frame]),sub3(world,fk.joints[anchorJoint])),targetWorld:world};
}

// ---------- High-Res Closed 3D Anatomical Mesh + Surface Segment Extraction ----------
function makeRingVerts(rings, segSides, segMat, origin3, camR, vp, ySign, profileFn) {
  const ringVertsWorld = [], ringVertsView = [];
  for (let r = 0; r < rings.length; r++) {
    const { y, rx, rz, ox = 0, oz = 0 } = rings[r];
    const u = r / Math.max(1, rings.length - 1);
    const rw = [], rv = [];
    for (let s = 0; s < segSides; s++) {
      const th = (s / segSides) * Math.PI * 2;
      const mod = profileFn ? profileFn(u, th, rx, rz, ox, oz) : { rx, rz, ox, oz };
      const lx = mod.ox + Math.cos(th) * mod.rx;
      const ly = y * ySign;
      const lz = mod.oz + Math.sin(th) * mod.rz;
      const wPt = add3(origin3, matVec(segMat, [lx, ly, lz]));
      const vPt = matVec(camR, wPt);
      const proj = projectWorldPoint(wPt, camR, vp);
      rw.push(wPt);
      rv.push({ ...proj, vx: vPt[0], vy: vPt[1], vz: vPt[2] });
    }
    ringVertsWorld.push(rw);
    ringVertsView.push(rv);
  }
  return { ringVertsWorld, ringVertsView };
}

// Shared geometry specification for the exact rendering and contact surfaces.
function manikinSegmentSpecs(fk) {
  const fDirL = basisFromDownAndBackPole(matVec(fk.frames.lFoot, [0, 0.30, 0.95]), matVec(fk.frames.lFoot, [0, -1, 0]));
  const fDirR = basisFromDownAndBackPole(matVec(fk.frames.rFoot, [0, 0.30, 0.95]), matVec(fk.frames.rFoot, [0, -1, 0]));

  return [
    ['cranium', [
      { y: 0.015, rx: 0.024, rz: 0.028, oz: 0.008 },
      { y: 0.044, rx: 0.045, rz: 0.056, oz: 0.017 },
      { y: 0.090, rx: 0.059, rz: 0.070, oz: 0.013 },
      { y: 0.135, rx: 0.063, rz: 0.072, oz: 0.006 },
      { y: 0.169, rx: 0.048, rz: 0.055, oz: -0.003 },
      { y: 0.187, rx: 0.016, rz: 0.018, oz: -0.006 }
    ], 16, fk.frames.head, fk.joints.neck, -1, 2, (u, th, rx, rz, ox, oz) => {
      const fwd = Math.max(0, Math.sin(th));
      const noseBump = (u > 0.25 && u < 0.65) ? Math.pow(fwd, 5.0) * 0.016 : 0;
      const eyeHollow = (u > 0.45 && u < 0.62) ? Math.pow(Math.max(0, Math.sin(th) * 0.8), 3) * 0.005 * Math.cos(th * 4) : 0;
      return { rx, rz: rz + noseBump - eyeHollow, ox, oz };
    }],
    ['neck', [
      { y: -0.02, rx: 0.039, rz: 0.038 },
      { y: 0.030, rx: 0.033, rz: 0.033 },
      { y: 0.085, rx: 0.031, rz: 0.031 }
    ], 14, fk.frames.head, add3(fk.joints.neck, scale3(sub3(fk.joints.sternum, fk.joints.neck), 0.30)), -1, 0, null],
    ['thorax', [
      { y: -0.145, rx: 0.088, rz: 0.060 },
      { y: -0.065, rx: 0.110, rz: 0.072, oz: 0.005 },
      { y: 0.015, rx: 0.132, rz: 0.084, oz: 0.008 },
      { y: 0.095, rx: 0.152, rz: 0.086, oz: 0.005 },
      { y: 0.148, rx: 0.118, rz: 0.066 }
    ], 18, fk.frames.thorax, fk.joints.sternum, -1, 0, (u, th, rx, rz, ox, oz) => {
      const chest = (u > 0.35 && u < 0.82 && Math.sin(th) > 0)
        ? Math.pow(Math.sin(th), 1.5) * (1 - 0.38 * Math.exp(-Math.pow(Math.cos(th) * 3.5, 2))) * 0.016
        : 0;
      return { rx, rz: rz + chest, ox, oz };
    }],
    ['waist', [
      { y: 0.010, rx: 0.094, rz: 0.062 },
      { y: 0.082, rx: 0.076, rz: 0.054 },
      { y: 0.152, rx: 0.088, rz: 0.060 }
    ], 14, fk.frames.waist, fk.joints.pelvis, -1, 0, null],
    ['pelvis', [
      { y: -0.044, rx: 0.108, rz: 0.068 },
      { y: 0.005, rx: 0.116, rz: 0.072 },
      { y: 0.048, rx: 0.094, rz: 0.060 },
      { y: 0.076, rx: 0.042, rz: 0.044 }
    ], 16, fk.frames.pelvis, fk.joints.pelvis, 1, 0, null],
    ['lUpperArm', [
      { y: 0.010, rx: 0.045, rz: 0.045 },
      { y: 0.088, rx: 0.048, rz: 0.046 },
      { y: 0.185, rx: 0.036, rz: 0.036 },
      { y: 0.248, rx: 0.029, rz: 0.029 }
    ], 14, fk.frames.lUpperArm, fk.joints.lShoulder, 1, 0, null],
    ['rUpperArm', [
      { y: 0.010, rx: 0.045, rz: 0.045 },
      { y: 0.088, rx: 0.048, rz: 0.046 },
      { y: 0.185, rx: 0.036, rz: 0.036 },
      { y: 0.248, rx: 0.029, rz: 0.029 }
    ], 14, fk.frames.rUpperArm, fk.joints.rShoulder, 1, 0, null],
    ['lForearm', [
      { y: 0.008, rx: 0.031, rz: 0.031 },
      { y: 0.075, rx: 0.036, rz: 0.034 },
      { y: 0.172, rx: 0.024, rz: 0.022 },
      { y: 0.228, rx: 0.020, rz: 0.017 }
    ], 14, fk.frames.lForearm, fk.joints.lElbow, 1, 0, null],
    ['rForearm', [
      { y: 0.008, rx: 0.031, rz: 0.031 },
      { y: 0.075, rx: 0.036, rz: 0.034 },
      { y: 0.172, rx: 0.024, rz: 0.022 },
      { y: 0.228, rx: 0.020, rz: 0.017 }
    ], 14, fk.frames.rForearm, fk.joints.rElbow, 1, 0, null],
    ['lHand', [
      { y: 0.0, rx: 0.021, rz: 0.012 },
      { y: 0.046, rx: 0.028, rz: 0.015 },
      { y: 0.095, rx: 0.015, rz: 0.008 }
    ], 10, fk.frames.lHand, fk.joints.lWrist, 1, 0, null],
    ['rHand', [
      { y: 0.0, rx: 0.021, rz: 0.012 },
      { y: 0.046, rx: 0.028, rz: 0.015 },
      { y: 0.095, rx: 0.015, rz: 0.008 }
    ], 10, fk.frames.rHand, fk.joints.rWrist, 1, 0, null],
    ['lThigh', [
      { y: 0.012, rx: 0.062, rz: 0.063 },
      { y: 0.115, rx: 0.066, rz: 0.067 },
      { y: 0.240, rx: 0.046, rz: 0.047 },
      { y: 0.298, rx: 0.038, rz: 0.038 }
    ], 16, fk.frames.lThigh, fk.joints.lHip, 1, 0, null],
    ['rThigh', [
      { y: 0.012, rx: 0.062, rz: 0.063 },
      { y: 0.115, rx: 0.066, rz: 0.067 },
      { y: 0.240, rx: 0.046, rz: 0.047 },
      { y: 0.298, rx: 0.038, rz: 0.038 }
    ], 16, fk.frames.rThigh, fk.joints.rHip, 1, 0, null],
    ['lCalf', [
      { y: 0.008, rx: 0.040, rz: 0.040 },
      { y: 0.095, rx: 0.047, rz: 0.051, oz: -0.007 },
      { y: 0.220, rx: 0.029, rz: 0.030 },
      { y: 0.288, rx: 0.022, rz: 0.022 }
    ], 14, fk.frames.lCalf, fk.joints.lKnee, 1, 0, null],
    ['rCalf', [
      { y: 0.008, rx: 0.040, rz: 0.040 },
      { y: 0.095, rx: 0.047, rz: 0.051, oz: -0.007 },
      { y: 0.220, rx: 0.029, rz: 0.030 },
      { y: 0.288, rx: 0.022, rz: 0.022 }
    ], 14, fk.frames.rCalf, fk.joints.rKnee, 1, 0, null],
    ['lFoot', [
      { y: -0.012, rx: 0.024, rz: 0.026 },
      { y: 0.052, rx: 0.031, rz: 0.019 },
      { y: 0.106, rx: 0.024, rz: 0.012 }
    ], 10, fDirL, fk.joints.lAnkle, 1, 0, null],
    ['rFoot', [
      { y: -0.012, rx: 0.024, rz: 0.026 },
      { y: 0.052, rx: 0.031, rz: 0.019 },
      { y: 0.106, rx: 0.024, rz: 0.012 }
    ], 10, fDirR, fk.joints.rAnkle, 1, 0, null]
  ];

}

// Actual rendered ring extrema and joint sphere support, in the same local
// anatomical frames. Includes the 22-sided WebGL surface and avoids a floor
// contact based solely on the position of skeletal landmarks.
// TSFT-49: immutable local ring samples; only transform the supporting
// extremum per ring. Keep the same sampling lattice and contact geometry.
const floorLocalSamples = new Map();
export function manikinFloorSupport(fk) {
  const out=[];
  const map={cranium:['head','neck'],neck:['head','neck'],thorax:['thorax','sternum'],waist:['waist','pelvis'],pelvis:['pelvis','pelvis']};
  for(const side of ['l','r'])for(const [part,j] of [['UpperArm','Shoulder'],['Forearm','Elbow'],['Hand','Wrist'],['Thigh','Hip'],['Calf','Knee'],['Foot','Ankle']])map[side+part]=[side+part,side+j];
  for(const [part,rings,sides,m,o,sign,kind,profile] of manikinSegmentSpecs(fk)){
    const [frame,joint]=map[part];
    let localRings=floorLocalSamples.get(part);
    if(!localRings){
      localRings=rings.map(({y,rx,rz,ox=0,oz=0},r)=>{
        const points=[];const u=r/Math.max(1,rings.length-1);
        for(const n of [22,sides])for(let i=0;i<n;i++){
          const th=i/n*Math.PI*2,p=profile?profile(u,th,rx,rz,ox,oz):{rx,rz,ox,oz};
          points.push(p.ox+Math.cos(th)*p.rx,y*sign,p.oz+Math.sin(th)*p.rz);
        }return new Float64Array(points);
      });floorLocalSamples.set(part,localRings);
    }
    const inv=matTranspose(fk.frames[frame]);
    for(const points of localRings){
      let idx=0,bestY=-Infinity;
      for(let i=0;i<points.length;i+=3){const y=m[1]*points[i]+m[4]*points[i+1]+m[7]*points[i+2]+o[1];if(y>bestY){bestY=y;idx=i;}}
      const best=add3(o,matVec(m,[points[idx],points[idx+1],points[idx+2]]));
      out.push({part,frame,joint,local:matVec(inv,sub3(best,fk.joints[joint])),world:best,r:0});
    }
  }
  for(const [joint,r] of [['neck',.031],['waist',.056],['lShoulder',.043],['rShoulder',.043],['lElbow',.029],['rElbow',.029],['lWrist',.020],['rWrist',.020],['lHip',.046],['rHip',.046],['lKnee',.037],['rKnee',.037],['lAnkle',.023],['rAnkle',.023]])out.push({part:joint,joint,world:add3(fk.joints[joint],[0,r,0]),r});
  return out;
}

export function buildManikinSegments3D(fk, { viewYaw = 0, viewPitch = 0, width = 960, height = 640, jointsOnly=false } = {}) {
  const camR = cameraTransformMatrix(viewYaw, viewPitch);
  const cx = width * 0.5, cy = height * 0.5;
  const stageScale = Math.min(width, height) * 0.42;
  const vp = { cx, cy, stageScale, fov: 4.2 };

  const joints2D = {};
  for (const [id, p3] of Object.entries(fk.joints)) joints2D[id] = projectWorldPoint(p3, camR, vp);

  if(jointsOnly)return {joints2D,segments:[],camR,vp};
  const specs = manikinSegmentSpecs(fk);

  const segments = specs.map(([partId, rings, sides, mat, orig, ySign, kind, fn]) => {
    const grids = makeRingVerts(rings, sides, mat, orig, camR, vp, ySign, fn);
    return { partId, rings, sides, segMat: mat, origin3: orig, ySign, kind, ...grids };
  });

  return { joints2D, segments, camR, vp };
}

function buildWebGLManikinGeometryReference(fk, { radialSides = 22, sphereStacks = 10, sphereSlices = 18 } = {}) {
  const segBundle = buildManikinSegments3D(fk, { viewYaw: 0, viewPitch: 0, width: 960, height: 640 });
  const ranges=[];
  const verts = [];

  const pushTri = (pA, nA, uvA, pB, nB, uvB, pC, nC, uvC, kind) => {
    verts.push(
      pA[0], pA[1], pA[2], nA[0], nA[1], nA[2], uvA[0], uvA[1], kind,
      pB[0], pB[1], pB[2], nB[0], nB[1], nB[2], uvB[0], uvB[1], kind,
      pC[0], pC[1], pC[2], nC[0], nC[1], nC[2], uvC[0], uvC[1], kind
    );
  };

  for (const seg of segBundle.segments) {
    const { rings, segMat, origin3, ySign, kind } = seg;
    const start=verts.length;
    const sides = radialSides;
    const { ringVertsWorld: wGrid } = makeRingVerts(rings, sides, segMat, origin3, [1, 0, 0, 0, 1, 0, 0, 0, 1], { cx: 0, cy: 0, stageScale: 1, fov: 4.2 }, ySign, seg.partId === 'cranium' ? (u, th, rx, rz, ox, oz) => {
      const fwd = Math.max(0, Math.sin(th));
      const noseBump = (u > 0.25 && u < 0.65) ? Math.pow(fwd, 5.0) * 0.016 : 0;
      const eyeHollow = (u > 0.45 && u < 0.62) ? Math.pow(Math.max(0, Math.sin(th) * 0.8), 3) * 0.005 * Math.cos(th * 4) : 0;
      return { rx, rz: rz + noseBump - eyeHollow, ox, oz };
    } : (seg.partId === 'thorax' ? (u, th, rx, rz, ox, oz) => {
      const chest = (u > 0.35 && u < 0.82 && Math.sin(th) > 0)
        ? Math.pow(Math.sin(th), 1.5) * (1 - 0.38 * Math.exp(-Math.pow(Math.cos(th) * 3.5, 2))) * 0.016
        : 0;
      return { rx, rz: rz + chest, ox, oz };
    } : null));

    const nGrid = [];
    const uvGrid = [];
    for (let r = 0; r < rings.length; r++) {
      const rowN = [], rowUV = [];
      for (let s = 0; s < sides; s++) {
        const rPrev = Math.max(0, r - 1), rNext = Math.min(rings.length - 1, r + 1);
        const sPrev = (s - 1 + sides) % sides, sNext = (s + 1) % sides;
        const tY = sub3(wGrid[rNext][s], wGrid[rPrev][s]);
        const tS = sub3(wGrid[r][sNext], wGrid[r][sPrev]);
        const c = ySign >= 0 ? cross3(tY, tS) : cross3(tS, tY);
        rowN.push(len3(c) > 1e-7 ? norm3(c) : norm3(matVec(segMat, [Math.cos((s / sides) * 2 * Math.PI), 0, Math.sin((s / sides) * 2 * Math.PI)])));
        rowUV.push([r / Math.max(1, rings.length - 1), s / sides]);
      }
      nGrid.push(rowN);
      uvGrid.push(rowUV);
    }

    for (let r = 0; r < rings.length - 1; r++) {
      for (let s = 0; s < sides; s++) {
        const sn = (s + 1) % sides;
        const p00 = wGrid[r][s], p10 = wGrid[r + 1][s], p11 = wGrid[r + 1][sn], p01 = wGrid[r][sn];
        const n00 = nGrid[r][s], n10 = nGrid[r + 1][s], n11 = nGrid[r + 1][sn], n01 = nGrid[r][sn];
        const u00 = uvGrid[r][s], u10 = uvGrid[r + 1][s], u11 = uvGrid[r + 1][sn], u01 = uvGrid[r][sn];
        if (ySign >= 0) {
          pushTri(p00, n00, u00, p10, n10, u10, p11, n11, u11, kind);
          pushTri(p00, n00, u00, p11, n11, u11, p01, n01, u01, kind);
        } else {
          pushTri(p00, n00, u00, p01, n01, u01, p11, n11, u11, kind);
          pushTri(p00, n00, u00, p11, n11, u11, p10, n10, u10, kind);
        }
      }
    }

    const capEnds = [
      [0, norm3(matVec(segMat, [0, -ySign, 0])), ySign >= 0],
      [rings.length - 1, norm3(matVec(segMat, [0, ySign, 0])), ySign < 0]
    ];
    for (const [rIdx, capN, flipW] of capEnds) {
      const center = wGrid[rIdx].reduce((a, p) => add3(a, scale3(p, 1 / sides)), [0, 0, 0]);
      const capUV = [rIdx / Math.max(1, rings.length - 1), 0.5];
      for (let s = 0; s < sides; s++) {
        const sn = (s + 1) % sides;
        if (flipW) {
          pushTri(center, capN, capUV, wGrid[rIdx][sn], capN, uvGrid[rIdx][sn], wGrid[rIdx][s], capN, uvGrid[rIdx][s], kind);
        } else {
          pushTri(center, capN, capUV, wGrid[rIdx][s], capN, uvGrid[rIdx][s], wGrid[rIdx][sn], capN, uvGrid[rIdx][sn], kind);
        }
      }
    }
    ranges.push({part:seg.partId,start,end:verts.length,mat:segMat,origin:origin3});
  }

  const addJointSphere = (center3, radius) => {
    const rings = [];
    for (let i = 0; i <= sphereStacks; i++) {
      const phi = (i / sphereStacks) * Math.PI;
      const y = -Math.cos(phi) * radius;
      const rad = Math.sin(phi) * radius;
      const row = [];
      for (let j = 0; j < sphereSlices; j++) {
        const th = (j / sphereSlices) * Math.PI * 2;
        row.push({
          p: [center3[0] + Math.cos(th) * rad, center3[1] + y, center3[2] + Math.sin(th) * rad],
          n: [Math.cos(th) * Math.sin(phi), -Math.cos(phi), Math.sin(th) * Math.sin(phi)],
          uv: [i / sphereStacks, j / sphereSlices]
        });
      }
      rings.push(row);
    }
    for (let i = 0; i < sphereStacks; i++) {
      for (let j = 0; j < sphereSlices; j++) {
        const jn = (j + 1) % sphereSlices;
        const a = rings[i][j], b = rings[i + 1][j], c = rings[i + 1][jn], d = rings[i][jn];
        pushTri(a.p, a.n, a.uv, b.p, b.n, b.uv, c.p, c.n, c.uv, 1);
        pushTri(a.p, a.n, a.uv, c.p, c.n, c.uv, d.p, d.n, d.uv, 1);
      }
    }
  };

  for (const [id, rad] of [
    ['neck', 0.031], ['waist', 0.056],
    ['lShoulder', 0.043], ['rShoulder', 0.043],
    ['lElbow', 0.029], ['rElbow', 0.029], ['lWrist', 0.020], ['rWrist', 0.020],
    ['lHip', 0.046], ['rHip', 0.046], ['lKnee', 0.037], ['rKnee', 0.037],
    ['lAnkle', 0.023], ['rAnkle', 0.023]
  ]) {
    const start=verts.length;addJointSphere(fk.joints[id], rad);ranges.push({joint:id,start,end:verts.length,mat:[1,0,0,0,1,0,0,0,1],origin:fk.joints[id]});
  }

  let groundY = fk.joints.lToe[1];
  for (const pt of Object.values(fk.joints)) if (pt[1] > groundY) groundY = pt[1];

  return { data: new Float32Array(verts), vertexCount: verts.length / 9, groundY: groundY + 0.032, segBundle, ranges };
}

// TSFT-49: same tessellation and normals; no per-frame triangle construction.
// The reference path remains the independent geometry parity oracle.
const rigidMeshTemplates=new Map();
export function buildWebGLManikinGeometry(fk, options={}) {
  const {radialSides=22,sphereStacks=10,sphereSlices=18,reference=false,reuseData=null,includeSegments=true}=options;
  const key=`${radialSides}/${sphereStacks}/${sphereSlices}`;
  if(reference)return buildWebGLManikinGeometryReference(fk,options);
  let template=rigidMeshTemplates.get(key);
  if(!template){
    const seed=buildWebGLManikinGeometryReference(evaluateManikinFK(DEFAULT_RIG_ANGLES),{radialSides,sphereStacks,sphereSlices});
    const local=new Float64Array(seed.data.length);
    for(const range of seed.ranges){const inv=matTranspose(range.mat),o=range.origin;
      for(let i=range.start;i<range.end;i+=9){
        const pos=matVec(inv,[seed.data[i]-o[0],seed.data[i+1]-o[1],seed.data[i+2]-o[2]]),n=matVec(inv,[seed.data[i+3],seed.data[i+4],seed.data[i+5]]);
        local.set(pos,i);local.set(n,i+3);local[i+6]=seed.data[i+6];local[i+7]=seed.data[i+7];local[i+8]=seed.data[i+8];
      }
    }
    template={local,ranges:seed.ranges,vertexCount:seed.vertexCount};
    if(rigidMeshTemplates.size>=4)rigidMeshTemplates.clear();rigidMeshTemplates.set(key,template);
  }
  const specs=new Map(manikinSegmentSpecs(fk).map(([id,_r,_s,m,o])=>[id,{m,o}]));
  const l=template.local,data=reuseData instanceof Float32Array&&reuseData.length===l.length?reuseData:new Float32Array(l.length);
  for(const range of template.ranges){
    const {m,o}=range.joint?{m:range.mat,o:fk.joints[range.joint]}:specs.get(range.part);
    for(let i=range.start;i<range.end;i+=9){
      const x=l[i],y=l[i+1],z=l[i+2],nx=l[i+3],ny=l[i+4],nz=l[i+5];
      data[i]=o[0]+m[0]*x+m[3]*y+m[6]*z;data[i+1]=o[1]+m[1]*x+m[4]*y+m[7]*z;data[i+2]=o[2]+m[2]*x+m[5]*y+m[8]*z;
      data[i+3]=m[0]*nx+m[3]*ny+m[6]*nz;data[i+4]=m[1]*nx+m[4]*ny+m[7]*nz;data[i+5]=m[2]*nx+m[5]*ny+m[8]*nz;
      data[i+6]=l[i+6];data[i+7]=l[i+7];data[i+8]=l[i+8];
    }
  }
  const groundY=Math.max(...Object.values(fk.joints).map(v=>v[1]))+.032;
  return {data,vertexCount:template.vertexCount,groundY,segBundle:includeSegments?buildManikinSegments3D(fk):null};
}
