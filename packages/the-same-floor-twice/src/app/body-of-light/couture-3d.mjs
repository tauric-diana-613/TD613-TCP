/**
 * ◆ TRUE 3D HAUTE-COUTURE SILHOUETTE, CLOTH INERTIA & ASTROLABE DIADEM (`TSFT-COUTURE-3D`)
 *
 * Synthesizes articulated 3D geometry strictly anchored to `evaluateManikinFK(pose)` in Y-down
 * world space (`crown` ≈ -0.60, `pelvis` ≈ +0.02, `FLOOR` = +0.78):
 *   - Contoured geodesic bodice with raised spine/sternum meridian & beveled waist sash (`kind = 2.5 / 5.0`)
 *   - 3D tilted double-diadem astrolabe crown halo with 4 octahedral star finials (`kind = 3.0`)
 *   - Kinetic 12-pleat accordion couture skirt with 2nd-order cloth inertia, centrifugal twist flare,
 *     tulip hem wave & real-time 3D leg clearance push (`kind = 2.0`)
 *   - Flowing 3D sleeve veils along shoulder→elbow→wrist→handTip with wrist velocity lag (`kind = 4.0`)
 *   - True 3D world-space wrist/ankle silk trails & samplers for Mesh ribbons and 39-Swarm starlight quanta.
 */

import { matVec } from './rig-3d.mjs';

const TAU = Math.PI * 2;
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
const norm3 = (a, fb = [0, 1, 0]) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-8 ? [a[0] / l, a[1] / l, a[2] / l] : [...fb];
};
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const TRAIL_JOINTS = ['lWrist', 'rWrist', 'lAnkle', 'rAnkle'];
const MAX_TRAIL_PTS = 42;

export function createCoutureDynamicsState() {
  return {
    initialized: false,
    prevPelvis: [0, 0, 0],
    pelvisVel: [0, 0, 0],
    skirtLag: [0, 0, 0],
    skirtVel: [0, 0, 0],
    prevYaw: 0,
    yawRate: 0,
    twistLag: 0,
    twistVel: 0,
    prevLWrist: [0, 0, 0],
    lWristVel: [0, 0, 0],
    prevRWrist: [0, 0, 0],
    rWristVel: [0, 0, 0],
    trails: { lWrist: [], rWrist: [], lAnkle: [], rAnkle: [] }
  };
}

export function resetCoutureDynamics(dyn) {
  if (!dyn) return;
  dyn.initialized = false;
  dyn.pelvisVel.fill(0);
  dyn.skirtLag.fill(0);
  dyn.skirtVel.fill(0);
  dyn.yawRate = 0;
  dyn.twistLag = 0;
  dyn.twistVel = 0;
  dyn.lWristVel.fill(0);
  dyn.rWristVel.fill(0);
  for (const id of TRAIL_JOINTS) dyn.trails[id].length = 0;
}

function yawFromMatrix(m) {
  // Forward axis of pelvis frame is column 2 (+Z): [m[6], m[7], m[8]]
  return Math.atan2(m[6], m[8]);
}

function wrapAngleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

export function stepCoutureDynamics(dyn, fk, dtSec = 1 / 60, frozen = false) {
  if (!dyn || !fk?.joints) return dyn;
  const pelvis = fk.joints.pelvis;
  const lw = fk.joints.lWrist;
  const rw = fk.joints.rWrist;
  const yaw = yawFromMatrix(fk.frames.pelvis);

  if (!dyn.initialized) {
    dyn.prevPelvis = [...pelvis];
    dyn.prevLWrist = [...lw];
    dyn.prevRWrist = [...rw];
    dyn.prevYaw = yaw;
    dyn.initialized = true;
    for (const id of TRAIL_JOINTS) dyn.trails[id] = [{ p3: [...fk.joints[id]], speed: 0 }];
    return dyn;
  }

  if (frozen || dtSec <= 1e-6) return dyn;
  const dt = clamp(dtSec, 1 / 240, 0.05);
  const alphaVel = 1 - Math.exp(-10 * dt);

  const instVel = (cur, prev, out) => {
    for (let i = 0; i < 3; i++) {
      const v = clamp((cur[i] - prev[i]) / dt, -2.5, 2.5);
      out[i] += (v - out[i]) * alphaVel;
      prev[i] = cur[i];
    }
  };
  instVel(pelvis, dyn.prevPelvis, dyn.pelvisVel);
  instVel(lw, dyn.prevLWrist, dyn.lWristVel);
  instVel(rw, dyn.prevRWrist, dyn.rWristVel);

  const instYawRate = clamp(wrapAngleDelta(yaw, dyn.prevYaw) / dt, -6, 6);
  dyn.yawRate += (instYawRate - dyn.yawRate) * alphaVel;
  dyn.prevYaw = yaw;

  // Critically-damped 2nd-order cloth inertia trailing opposite pelvis velocity (bounded safely)
  const kSpring = 26.0;
  const kDamp = 9.2;
  for (let i = 0; i < 3; i++) {
    const target = clamp(-dyn.pelvisVel[i] * (i === 1 ? 0.12 : 0.22), -0.14, 0.14);
    const acc = kSpring * (target - dyn.skirtLag[i]) - kDamp * dyn.skirtVel[i];
    dyn.skirtVel[i] += acc * dt;
    dyn.skirtLag[i] = clamp(dyn.skirtLag[i] + dyn.skirtVel[i] * dt, -0.16, 0.16);
  }
  const twistTarget = clamp(-dyn.yawRate * 0.20, -0.55, 0.55);
  const twistAcc = 22.0 * (twistTarget - dyn.twistLag) - 8.4 * dyn.twistVel;
  dyn.twistVel += twistAcc * dt;
  dyn.twistLag = clamp(dyn.twistLag + dyn.twistVel * dt, -0.65, 0.65);

  // Record 3D world-space wrist and ankle silk trails
  for (const id of TRAIL_JOINTS) {
    const pt = fk.joints[id];
    const arr = dyn.trails[id];
    const last = arr[arr.length - 1];
    const dist = last ? Math.hypot(pt[0] - last.p3[0], pt[1] - last.p3[1], pt[2] - last.p3[2]) : 1;
    if (dist > 0.003 || arr.length === 0) {
      arr.push({ p3: [pt[0], pt[1], pt[2]], speed: clamp(dist / dt, 0, 2.5) });
      if (arr.length > MAX_TRAIL_PTS) arr.shift();
    }
  }
  return dyn;
}

function closestPointOnSegment3(p, a, b) {
  const ab = sub3(b, a);
  const ap = sub3(p, a);
  const denom = dot3(ab, ab);
  const t = denom > 1e-9 ? clamp(dot3(ap, ab) / denom, 0, 1) : 0;
  return add3(a, scale3(ab, t));
}

function rotFromEulerLocal(ax, ay, az) {
  const cx = Math.cos(ax), sx = Math.sin(ax);
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const cz = Math.cos(az), sz = Math.sin(az);
  return [
    cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz,
    -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz,
    sy * cx, -sx, cy * cx
  ];
}

function pushGridQuadTriangles(verts, grid, closedU, kind, normalSign = 1, uSpanMax = 1, vSpanMax = 1) {
  const rows = grid.length;
  const cols = grid[0].length;
  const uMax = closedU ? cols : cols - 1;

  // Analytical central-difference normals across parametric grid
  const normals = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const cPrev = closedU ? (c - 1 + cols) % cols : Math.max(0, c - 1);
      const cNext = closedU ? (c + 1) % cols : Math.min(cols - 1, c + 1);
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(rows - 1, r + 1);
      const dpdu = sub3(grid[r][cNext], grid[r][cPrev]);
      const dpdv = sub3(grid[rNext][c], grid[rPrev][c]);
      return norm3(scale3(cross3(dpdu, dpdv), normalSign), [0, 0, 1]);
    })
  );

  const pushV = (p, n, u, v) => {
    verts.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, kind);
  };

  for (let r = 0; r < rows - 1; r++) {
    const v0 = (r / (rows - 1)) * vSpanMax;
    const v1 = ((r + 1) / (rows - 1)) * vSpanMax;
    for (let c = 0; c < uMax; c++) {
      const cn = (c + 1) % cols;
      const u0 = (c / Math.max(1, uMax)) * uSpanMax;
      const u1 = ((c + 1) / Math.max(1, uMax)) * uSpanMax;
      const a = grid[r][c], b = grid[r + 1][c], d = grid[r][cn], e = grid[r + 1][cn];
      const na = normals[r][c], nb = normals[r + 1][c], nd = normals[r][cn], ne = normals[r + 1][cn];
      pushV(a, na, u0, v0); pushV(b, nb, u0, v1); pushV(e, ne, u1, v1);
      pushV(a, na, u0, v0); pushV(e, ne, u1, v1); pushV(d, nd, u1, v0);
    }
  }
}

function appendTorusArc(verts, center3, frameR, rx, rz, tubeR, uSegs, vSegs, startAng, endAng, kind) {
  const closed = Math.abs(endAng - startAng - TAU) < 1e-4;
  const grid = [];
  for (let i = 0; i < vSegs; i++) {
    const phi = (i / vSegs) * TAU;
    const cp = Math.cos(phi), sp = Math.sin(phi);
    const row = [];
    for (let j = 0; j < uSegs; j++) {
      const frac = closed ? (j / uSegs) : (j / (uSegs - 1));
      const th = startAng + frac * (endAng - startAng);
      const ct = Math.cos(th), st = Math.sin(th);
      // Local XZ plane in frameR, vertical normal along frameR Y
      const radial = norm3([ct / Math.max(1e-4, rx), 0, st / Math.max(1e-4, rz)]);
      const lp = [
        ct * rx + radial[0] * cp * tubeR,
        sp * tubeR,
        st * rz + radial[2] * cp * tubeR
      ];
      row.push(add3(center3, matVec(frameR, lp)));
    }
    grid.push(row);
  }
  // Close v loop cleanly by appending row 0
  grid.push(grid[0]);
  pushGridQuadTriangles(verts, grid, closed, kind, -1);
}

function appendOctahedronFinial(verts, center3, frameR, rHoriz, rVert, kind) {
  const top = add3(center3, matVec(frameR, [0, -rVert, 0]));
  const bot = add3(center3, matVec(frameR, [0, rVert, 0]));
  const ring = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    ring.push(add3(center3, matVec(frameR, [Math.cos(a) * rHoriz, 0, Math.sin(a) * rHoriz])));
  }
  const pushTri = (a, b, c, u0) => {
    const n = norm3(cross3(sub3(b, a), sub3(c, a)), [0, 1, 0]);
    verts.push(
      a[0], a[1], a[2], n[0], n[1], n[2], u0, 0.2, kind,
      b[0], b[1], b[2], n[0], n[1], n[2], u0, 0.5, kind,
      c[0], c[1], c[2], n[0], n[1], n[2], u0, 0.8, kind
    );
  };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    pushTri(top, ring[j], ring[i], i / 4);
    pushTri(bot, ring[i], ring[j], i / 4);
  }
}

/**
 * Evaluates clean 12-pleat couture skirt grid in world space so BOTH WebGL triangles
 * and Mesh/Swarm samplers share the exact same silhouette & leg-clearance geometry.
 */
function buildSkirtGrid(fk, dyn, time, twist, gain) {
  const rows = 9;
  const cols = 48; // 12 accordion pleats * 4 samples per pleat
  const pleats = 12;
  const waistCenter = lerp3(fk.joints.pelvis, fk.joints.waist, 0.72);
  const pelvR = fk.frames.pelvis;

  const legBones = [
    [fk.joints.lHip, fk.joints.lKnee],
    [fk.joints.lKnee, fk.joints.lAnkle],
    [fk.joints.rHip, fk.joints.rKnee],
    [fk.joints.rKnee, fk.joints.rAnkle]
  ];

  const lag = dyn ? dyn.skirtLag : [0, 0, 0];
  const twistLag = dyn ? dyn.twistLag : 0;
  const speedSq = dyn ? dot3(dyn.pelvisVel, dyn.pelvisVel) : 0;
  const spinFlare = Math.min(0.11, Math.abs(dyn?.yawRate || 0) * 0.032 + Math.sqrt(speedSq) * 0.045);

  const grid = [];
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    const vFlare = Math.pow(v, 0.84);
    const vLag = Math.pow(v, 1.48);
    const row = [];
    for (let c = 0; c < cols; c++) {
      const th = (c / cols) * TAU;
      const pleatPhase = pleats * th + twistLag * v * 1.15;
      const pleatWave = Math.cos(pleatPhase);
      // Gently tulip-lifted center front (+Z: sin(th) > 0) for leg grace & back train sweep
      const frontLift = Math.pow(Math.max(0, Math.sin(th)), 2.2) * 0.075 * v;
      const hemWave = 0.020 * Math.sin(3 * th - time * 1.9 + twist * Math.PI) * v;
      const lenDown = (0.56 - frontLift + hemWave) * v;

      const bellRx = 0.088 + (0.245 + spinFlare) * vFlare;
      const bellRz = 0.064 + (0.232 + spinFlare) * vFlare;
      const pleatAmp = (0.004 + 0.036 * Math.pow(v, 1.05)) * (0.85 + 0.25 * gain);

      const lx = Math.cos(th) * (bellRx + pleatAmp * pleatWave);
      const ly = lenDown;
      const lz = Math.sin(th) * (bellRz + pleatAmp * pleatWave);

      let wp = add3(waistCenter, matVec(pelvR, [lx, ly, lz]));
      // Apply smooth cloth velocity lag + centrifugal outward billow
      wp = add3(wp, scale3(lag, vLag));
      // Floor clamp guard so gown hem sweeps above floor plane (`FLOOR = 0.78`)
      if (wp[1] > 0.745) wp[1] = 0.745;

      // Soft 3D leg clearance push for lower skirt panels (`v > 0.24`)
      if (v > 0.24) {
        for (const [la, lb] of legBones) {
          const cp = closestPointOnSegment3(wp, la, lb);
          const diff = sub3(wp, cp);
          const dist = Math.hypot(diff[0], diff[1], diff[2]);
          const minClear = 0.084;
          if (dist < minClear && dist > 1e-5) {
            const push = (minClear - dist) * (0.65 + 0.35 * v);
            const dir = scale3(diff, 1 / dist);
            // Bias slightly outward from pelvis axis so cloth wraps cleanly around striding leg
            const radial = norm3([wp[0] - waistCenter[0], 0, wp[2] - waistCenter[2]], dir);
            const pushDir = norm3(add3(dir, scale3(radial, 0.65)), dir);
            wp = add3(wp, scale3(pushDir, push));
          }
        }
      }
      row.push(wp);
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Evaluates sculpted bodice rings surrounding anatomical spine (`pelvis` -> `waist` -> `thorax` collar).
 */
function buildBodiceGrid(fk) {
  const cols = 32;
  const specs = [
    { origin: fk.joints.pelvis, frame: fk.frames.pelvis, offY: 0.012, rx: 0.122, rz: 0.078, sweet: 0.0 },
    { origin: fk.joints.pelvis, frame: fk.frames.pelvis, offY: -0.048, rx: 0.112, rz: 0.072, sweet: 0.0 },
    { origin: fk.joints.waist, frame: fk.frames.waist, offY: -0.015, rx: 0.090, rz: 0.064, sweet: 0.0 },
    { origin: fk.joints.waist, frame: fk.frames.thorax, offY: -0.095, rx: 0.122, rz: 0.084, sweet: 0.008 },
    { origin: fk.joints.sternum, frame: fk.frames.thorax, offY: -0.018, rx: 0.158, rz: 0.104, sweet: 0.018 },
    { origin: fk.joints.sternum, frame: fk.frames.thorax, offY: -0.072, rx: 0.146, rz: 0.092, sweet: 0.024 }
  ];
  const grid = [];
  for (let r = 0; r < specs.length; r++) {
    const sp = specs[r];
    const v = r / (specs.length - 1);
    const row = [];
    for (let c = 0; c < cols; c++) {
      const th = (c / cols) * TAU;
      const fwd = Math.max(0, Math.sin(th));
      const chestShape = Math.pow(fwd, 1.5) * (1 - 0.35 * Math.exp(-Math.pow(Math.cos(th) * 3.4, 2))) * sp.sweet;
      const spineFlute = 0.006 * Math.pow(Math.abs(Math.sin(th)), 8.0);
      // Sculpted sweetheart front neckline dip on top collar ring
      const necklineDip = r === specs.length - 1 ? Math.pow(fwd, 2.5) * 0.052 : 0;
      const lp = [
        Math.cos(th) * sp.rx,
        sp.offY + necklineDip,
        Math.sin(th) * (sp.rz + chestShape + spineFlute * (fwd > 0 ? 1 : -1))
      ];
      row.push(add3(sp.origin, matVec(sp.frame, lp)));
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Evaluates flowing sleeve veil grid for one arm (`l` or `r`).
 */
function buildSleeveVeilGrid(fk, dyn, time, isLeft) {
  const sh = isLeft ? fk.joints.lShoulder : fk.joints.rShoulder;
  const el = isLeft ? fk.joints.lElbow : fk.joints.rElbow;
  const wr = isLeft ? fk.joints.lWrist : fk.joints.rWrist;
  const ht = isLeft ? fk.joints.lHandTip : fk.joints.rHandTip;
  const wristVel = dyn ? (isLeft ? dyn.lWristVel : dyn.rWristVel) : [0, 0, 0];

  const ctrlPts = [
    lerp3(sh, el, 0.12),
    lerp3(sh, el, 0.45),
    el,
    lerp3(el, wr, 0.35),
    lerp3(el, wr, 0.72),
    wr,
    lerp3(wr, ht, 0.55)
  ];

  const rows = 5;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    const vDrape = Math.pow(v, 1.15);
    const row = [];
    for (let c = 0; c < ctrlPts.length; c++) {
      const u = c / (ctrlPts.length - 1);
      // Bell-shaped sheer silk wing deepest near forearm-wrist crest (`u ≈ 0.74`)
      const profile = Math.sin(Math.pow(u, 0.85) * Math.PI);
      const dropLen = (0.04 + 0.165 * profile) * vDrape;
      const flutter = Math.sin(u * 6.5 - time * 2.8 + (isLeft ? 0 : 1.7) + v * 1.4) * 0.016 * vDrape;
      const outwardDir = norm3(sub3(ctrlPts[c], fk.joints.sternum), [isLeft ? -1 : 1, 0, 0]);
      const drapePt = [
        ctrlPts[c][0] + outwardDir[0] * (0.025 * vDrape) - wristVel[0] * (0.14 * vDrape * u) + flutter,
        ctrlPts[c][1] + dropLen + (0.028 * vDrape) - wristVel[1] * (0.08 * vDrape * u),
        ctrlPts[c][2] + outwardDir[2] * (0.025 * vDrape) - wristVel[2] * (0.14 * vDrape * u) + flutter * 0.7
      ];
      row.push(drapePt);
    }
    grid.push(row);
  }
  return grid;
}

function getDiademFrames(fk, time) {
  const center = add3(fk.joints.crown, matVec(fk.frames.head, [0, -0.026, -0.004]));
  const tilt1 = rotFromEulerLocal(0.24 + Math.sin(time * 0.65) * 0.09, time * 0.22, 0.16 * Math.cos(time * 0.52));
  const tilt2 = rotFromEulerLocal(-0.20 + Math.cos(time * 0.58) * 0.09, -time * 0.16, -0.19 * Math.sin(time * 0.48));
  const mul = (a, b) => [
    a[0] * b[0] + a[3] * b[1] + a[6] * b[2], a[1] * b[0] + a[4] * b[1] + a[7] * b[2], a[2] * b[0] + a[5] * b[1] + a[8] * b[2],
    a[0] * b[3] + a[3] * b[4] + a[6] * b[5], a[1] * b[3] + a[4] * b[4] + a[7] * b[5], a[2] * b[3] + a[5] * b[4] + a[8] * b[5],
    a[0] * b[6] + a[3] * b[7] + a[6] * b[8], a[1] * b[6] + a[4] * b[7] + a[7] * b[8], a[2] * b[6] + a[5] * b[7] + a[8] * b[8]
  ];
  return {
    center,
    innerR: mul(fk.frames.head, tilt1),
    outerR: mul(fk.frames.head, tilt2)
  };
}

/**
 * Builds packed WebGL2 3D couture buffer (`stride = 9`: `[px, py, pz, nx, ny, nz, u, v, kind]`)
 * partitioned into 3 contiguous slices gated by `wardrobe`:
 *   1) `diademVerts` (`0..diademVerts`): 3D tilted double-diadem halo + 4 octahedral star finials
 *   2) `gownStart..gownStart+gownVerts`: sculpted bodice + sash/meridians/hem piping + 12-pleat skirt
 *   3) `veilStart..veilStart+veilVerts`: flowing 3D sleeve veils
 */
export function buildCouture3DGeometry(fk, options = {}) {
  const { dyn = null, time = 0, twist = 0.46, gain = 0.82, wardrobe = {}, reuseData = null } = options;
  const wBodice = Boolean(wardrobe.bodice);
  const wSkirt = Boolean(wardrobe.skirt);
  const wSleeves = Boolean(wardrobe.sleeves);
  const wDiadem = Boolean(wardrobe.diadem);
  const verts = [];

  // --- SLICE 1: DIADEM HARDWARE ---
  let diadem = null;
  if (wDiadem) {
    diadem = getDiademFrames(fk, time);
    appendTorusArc(verts, diadem.center, diadem.innerR, 0.132, 0.104, 0.0048, 40, 6, 0, TAU, 3.0);
    const segCount = 8;
    const segSpan = (TAU / segCount) * 0.72;
    for (let s = 0; s < segCount; s++) {
      const a0 = (s / segCount) * TAU;
      appendTorusArc(verts, diadem.center, diadem.outerR, 0.174, 0.138, 0.0038, 7, 6, a0, a0 + segSpan, 3.0);
    }
    for (const [lx, lz] of [[0.174, 0], [-0.174, 0], [0, 0.138], [0, -0.138]]) {
      const fp = add3(diadem.center, matVec(diadem.outerR, [lx, 0, lz]));
      appendOctahedronFinial(verts, fp, diadem.outerR, 0.011, 0.017, 3.0);
    }
  }
  const diademVerts = verts.length / 9;

  // --- SLICE 2: GOWN (bodice, sash/meridians, skirt, hem trim) ---
  const bodiceGrid = (wBodice || wSkirt) ? buildBodiceGrid(fk) : null;
  if (wBodice && bodiceGrid) {
    pushGridQuadTriangles(verts, bodiceGrid, true, 2.5, 1);
    const appendMeridian = (colCenter, signZ) => {
      const cL = (colCenter - 1 + 32) % 32;
      const cR = (colCenter + 1) % 32;
      const strip = bodiceGrid.map((ring) => {
        const pL = lerp3(ring[colCenter], ring[cL], 0.34);
        const pR = lerp3(ring[colCenter], ring[cR], 0.34);
        const mid = add3(ring[colCenter], matVec(fk.frames.thorax, [0, 0, signZ * 0.006]));
        return [pL, mid, pR];
      });
      pushGridQuadTriangles(verts, strip, false, 5.0, 1);
    };
    appendMeridian(8, 1);
    appendMeridian(24, -1);
  }
  if ((wBodice || wSkirt) && bodiceGrid) {
    const sashGrid = [
      bodiceGrid[2].map((p, c) => add3(p, matVec(fk.frames.waist, [Math.cos((c / 32) * TAU) * 0.005, -0.005, Math.sin((c / 32) * TAU) * 0.005]))),
      bodiceGrid[2].map((p, c) => add3(p, matVec(fk.frames.waist, [Math.cos((c / 32) * TAU) * 0.009, 0.001, Math.sin((c / 32) * TAU) * 0.009]))),
      bodiceGrid[2].map((p, c) => add3(p, matVec(fk.frames.waist, [Math.cos((c / 32) * TAU) * 0.005, 0.007, Math.sin((c / 32) * TAU) * 0.005])))
    ];
    pushGridQuadTriangles(verts, sashGrid, true, 5.0, -1);
  }

  let skirtGrid = null;
  if (wSkirt) {
    skirtGrid = buildSkirtGrid(fk, dyn, time, twist, gain);
    const hemRing = skirtGrid[skirtGrid.length - 1];
    const waistCenter = fk.joints.waist;
    const hemBand = [
      hemRing.map((p) => {
        const rad = norm3([p[0] - waistCenter[0], 0, p[2] - waistCenter[2]]);
        return add3(p, [rad[0] * 0.002, -0.006, rad[2] * 0.002]);
      }),
      hemRing.map((p) => {
        const rad = norm3([p[0] - waistCenter[0], 0, p[2] - waistCenter[2]]);
        return add3(p, [rad[0] * 0.005, 0.002, rad[2] * 0.005]);
      })
    ];
    pushGridQuadTriangles(verts, hemBand, true, 5.0, -1);
    pushGridQuadTriangles(verts, skirtGrid, true, 2.0, -1);
  }

  const gownEnd = verts.length / 9;
  const gownVerts = gownEnd - diademVerts;

  // --- SLICE 3: FLOWING 3D SLEEVE VEILS ---
  if (wSleeves) {
    pushGridQuadTriangles(verts, buildSleeveVeilGrid(fk, dyn, time, true), false, 4.0, 1);
    pushGridQuadTriangles(verts, buildSleeveVeilGrid(fk, dyn, time, false), false, 4.0, -1);
  }

  const totalVerts = verts.length / 9;
  const veilVerts = totalVerts - gownEnd;
  const data = (reuseData instanceof Float32Array && reuseData.length === verts.length)
    ? reuseData
    : new Float32Array(verts.length);
  if (verts.length > 0) data.set(verts);

  return {
    data,
    vertexCount: totalVerts,
    diademVerts,
    gownStart: diademVerts,
    gownVerts,
    veilStart: gownEnd,
    veilVerts,
    skirtGrid,
    bodiceGrid,
    diadem
  };
}

/**
 * Emits 3D luminous couture fibers (`Mesh` mode) strictly for active `wardrobe` pieces.
 */
export function sampleCoutureMeshRibbons(fk, dyn, time, viewDirWorld, isSilver, extrudeFn, outVerts, wardrobe = {}) {
  const cyanCol = isSilver ? [0.90, 0.94, 1.0] : [0.06, 0.96, 0.86];
  const goldCol = isSilver ? [0.95, 0.97, 1.0] : [1.0, 0.78, 0.36];
  const roseCol = isSilver ? [0.88, 0.92, 0.98] : [1.0, 0.36, 0.68];

  if (wardrobe.skirt) {
    const skirt = buildSkirtGrid(fk, dyn, time, 0.46, 0.85);
    for (let c = 0; c < skirt[0].length; c += 4) {
      const ridgePts = skirt.map((row) => row[c]);
      extrudeFn(outVerts, ridgePts, 0.0026, viewDirWorld, (c / 4) % 2 === 0 ? cyanCol : roseCol, 0.66);
    }
    for (const rIdx of [0, 4, skirt.length - 1]) {
      const loop = [...skirt[rIdx], skirt[rIdx][0]];
      extrudeFn(outVerts, loop, rIdx === skirt.length - 1 ? 0.0038 : 0.0024, viewDirWorld, rIdx === skirt.length - 1 ? goldCol : cyanCol, 0.78);
    }
  }
  if (wardrobe.sleeves) {
    for (const isLeft of [true, false]) {
      const sleeve = buildSleeveVeilGrid(fk, dyn, time, isLeft);
      extrudeFn(outVerts, sleeve[sleeve.length - 1], 0.0028, viewDirWorld, isLeft ? cyanCol : roseCol, 0.64);
    }
  }
  if (wardrobe.bodice) {
    const bodice = buildBodiceGrid(fk);
    for (const colIdx of [4, 8, 12, 20, 24, 28]) {
      extrudeFn(outVerts, bodice.map((ring) => ring[colIdx]), colIdx % 8 === 0 ? 0.0024 : 0.0017, viewDirWorld, colIdx === 8 ? goldCol : cyanCol, 0.72);
    }
    const collar = [...bodice[bodice.length - 1], bodice[bodice.length - 1][0]];
    extrudeFn(outVerts, collar, 0.0026, viewDirWorld, goldCol, 0.78);
  }
  if (wardrobe.diadem) {
    const diadem = getDiademFrames(fk, time);
    const haloPts = [];
    for (let i = 0; i <= 36; i++) {
      const th = (i / 36) * TAU;
      haloPts.push(add3(diadem.center, matVec(diadem.innerR, [Math.cos(th) * 0.132, 0, Math.sin(th) * 0.104])));
    }
    extrudeFn(outVerts, haloPts, 0.0032, viewDirWorld, goldCol, 0.88);
    for (let s = 0; s < 8; s++) {
      const segPts = [];
      for (let k = 0; k <= 6; k++) {
        const th = (s / 8 + (k / 6) * 0.09) * TAU;
        segPts.push(add3(diadem.center, matVec(diadem.outerR, [Math.cos(th) * 0.174, 0, Math.sin(th) * 0.138])));
      }
      extrudeFn(outVerts, segPts, 0.0024, viewDirWorld, cyanCol, 0.74);
    }
  }
}

/**
 * Seeds shimmering 3D couture starlight glitter quanta strictly for active `state.wardrobe` pieces (`39-Swarm`).
 * Emits 0 extra points when bare so TSFT's original iconic glitter body remains intact.
 */
export function sampleCoutureSwarmPoints(fk, dyn, time, state, outVerts) {
  const w = state.wardrobe || {};
  if (!w.bodice && !w.skirt && !w.sleeves && !w.diadem) return;
  const isSilver = Boolean(state.silverHold);

  if (w.bodice) {
    const bodice = buildBodiceGrid(fk);
    for (let r = 0; r < bodice.length; r++) {
      const isWaist = r === 2;
      const isCollar = r === bodice.length - 1;
      for (let c = 0; c < bodice[r].length; c += (isWaist || isCollar) ? 1 : 2) {
        const p = bodice[r][c];
        const isSpine = c === 8 || c === 24;
        const pulse = 0.5 + 0.5 * Math.sin(c * 0.55 + r * 0.9 - time * 2.6);
        const rc = isSilver ? 0.94 : (isWaist || isCollar || isSpine ? 1.0 : (c < 16 ? 0.16 : 0.98));
        const gc = isSilver ? 0.97 : (isWaist || isCollar || isSpine ? 0.88 : (c < 16 ? 0.96 : 0.52));
        const bc = isSilver ? 1.0 : (isWaist || isCollar || isSpine ? 0.56 : (c < 16 ? 0.92 : 0.78));
        outVerts.push(
          p[0], p[1], p[2],
          rc, gc, bc,
          isWaist || isCollar || isSpine ? 0.86 : (0.52 + 0.34 * pulse),
          (isWaist || isSpine ? 4.8 : 3.2) + pulse * 2.2
        );
      }
    }
  }

  if (w.skirt) {
    const skirt = buildSkirtGrid(fk, dyn, time, state.twist, state.gain);
    const rows = skirt.length;
    const cols = skirt[0].length;
    for (let r = 1; r < rows; r++) {
      const isHem = r === rows - 1;
      const step = isHem ? 1 : 2;
      const v = r / (rows - 1);
      for (let c = 0; c < cols; c += step) {
        const isCrest = c % 4 === 0;
        const p = skirt[r][c];
        const pulse = 0.5 + 0.5 * Math.sin(c * 0.65 - time * 2.5 + v * 4.2);
        const isPearl = ((c + r * 3) % 7 === 0);
        const rc = isSilver ? 0.94 : (isHem ? 1.0 : (isPearl ? 0.98 : (isCrest ? 0.18 : 0.98)));
        const gc = isSilver ? 0.97 : (isHem ? 0.86 : (isPearl ? 0.98 : (isCrest ? 0.97 : 0.46)));
        const bc = isSilver ? 1.0 : (isHem ? 0.48 : (isPearl ? 1.0 : (isCrest ? 0.92 : 0.78)));
        outVerts.push(
          p[0], p[1], p[2],
          rc, gc, bc,
          isHem ? (isCrest ? 0.94 : 0.78) : (0.46 + 0.38 * pulse),
          (isHem ? (isCrest ? 6.2 : 4.8) : (isCrest ? 4.8 : 3.4)) + pulse * 2.4
        );
      }
    }
  }

  if (w.sleeves) {
    for (const isLeft of [true, false]) {
      const sleeve = buildSleeveVeilGrid(fk, dyn, time, isLeft);
      for (let r = 2; r < sleeve.length; r++) {
        for (let c = 1; c < sleeve[r].length; c++) {
          const p = sleeve[r][c];
          const edge = r === sleeve.length - 1;
          outVerts.push(
            p[0], p[1], p[2],
            isSilver ? 0.94 : (isLeft ? 0.18 : 1.0),
            isSilver ? 0.97 : (isLeft ? 0.96 : 0.54),
            isSilver ? 1.0 : (isLeft ? 0.92 : 0.80),
            edge ? 0.76 : 0.42,
            edge ? 4.8 : 3.2
          );
        }
      }
    }
  }

  if (w.diadem) {
    const diadem = getDiademFrames(fk, time);
    for (let i = 0; i < 40; i++) {
      const th = (i / 40) * TAU + time * 0.14;
      const isOuter = i % 2 === 1;
      const R = isOuter ? diadem.outerR : diadem.innerR;
      const rx = isOuter ? 0.174 : 0.132;
      const rz = isOuter ? 0.138 : 0.104;
      const p = add3(diadem.center, matVec(R, [Math.cos(th) * rx, 0, Math.sin(th) * rz]));
      outVerts.push(p[0], p[1], p[2], isSilver ? 0.96 : 1.0, isSilver ? 0.98 : 0.90, isSilver ? 1.0 : 0.54, 0.92, isOuter ? 4.6 : 4.0);
    }
    for (const [lx, lz] of [[0.174, 0], [-0.174, 0], [0, 0.138], [0, -0.138]]) {
      const fp = add3(diadem.center, matVec(diadem.outerR, [lx, 0, lz]));
      outVerts.push(fp[0], fp[1], fp[2], 1.0, 0.98, 0.82, 1.0, 7.6);
    }
  }
}
