/**
 * ◆ V4 · Calibrated 3D/6D Quaternion Camera & Exact Icosahedral Symmetry Transforms (`TSFT-16`, `TSFT-23`, `TSFT-24`)
 *
 * Features:
 *   1. Exact `B_PAR_RAW` Icosahedral Symmetry Axes (`6` 5-fold, `10` 3-fold, `15` 2-fold):
 *      - Derived directly from `src/tau-gate/cupola-6d.mjs` without decorative guesses.
 *      - `quaternionAligningAxisToViewer(axis3)` computes exact right-handed orientation mapping
 *        any symmetry axis cleanly onto the front camera ray (`-Z` in screen space).
 *      - `measureSymmetryAlignment(M)` computes live dot-product proximity & angular offset (deg)
 *        and roll angle from the live camera matrix `M`.
 *   2. Tactile Astrarium Flight & Non-Competing Ambient Drift:
 *      - Continuous displacement-proportional joystick orbital velocity + damped velvet arrest.
 *      - Dedicated screen-plane Roll (`applyRoll`), Zoom (`[0.45, 4.0]`), Pan (`[-0.55, 0.55]`).
 *      - Saved Viewpoint slots & prior-viewpoint return.
 *      - Smooth, non-competing quasiperiodic ambient drift that yields immediately to manual
 *        interaction and resumes smoothly around the current pose after release grace.
 */
import { B_PAR_RAW, TAU } from '../tau-gate/cupola-6d.mjs';

export function qNormalize(q) {
  const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

export function qMul(a, b) {
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
  ];
}

export function qAxisAngle(ax, ay, az, angle) {
  const half = angle * 0.5;
  const s = Math.sin(half);
  const len = Math.hypot(ax, ay, az) || 1;
  return [Math.cos(half), (ax / len) * s, (ay / len) * s, (az / len) * s];
}

export function qSlerp(qa, qb, t) {
  const u = Math.max(0, Math.min(1, t));
  let dot = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3];
  let b = qb;
  if (dot < 0) {
    dot = -dot;
    b = [-qb[0], -qb[1], -qb[2], -qb[3]];
  }
  if (dot > 0.9995) {
    return qNormalize([
      qa[0] + (b[0] - qa[0]) * u,
      qa[1] + (b[1] - qa[1]) * u,
      qa[2] + (b[2] - qa[2]) * u,
      qa[3] + (b[3] - qa[3]) * u
    ]);
  }
  const theta0 = Math.acos(Math.min(1, Math.max(-1, dot)));
  const sin0 = Math.sin(theta0);
  const theta = theta0 * u;
  const sinT = Math.sin(theta);
  const s0 = Math.cos(theta) - dot * (sinT / sin0);
  const s1 = sinT / sin0;
  return qNormalize([
    s0 * qa[0] + s1 * b[0],
    s0 * qa[1] + s1 * b[1],
    s0 * qa[2] + s1 * b[2],
    s0 * qa[3] + s1 * b[3]
  ]);
}

function initialOrientationQuat(tilted = true) {
  if (!tilted) return [1, 0, 0, 0];
  // Tilted ~35° forward with slight azimuth turn for dramatic 3D/6D depth
  const qYaw = qAxisAngle(0, 0, 1, 0.28);
  const qPitch = qAxisAngle(1, 0, 0, -0.96);
  return qNormalize(qMul(qPitch, qYaw));
}

function vecNorm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

let _cachedAxes = null;
/**
 * Derives exact normalized 5-fold (`6`), 3-fold (`10`), and 2-fold (`15`) icosahedral symmetry
 * axes + the 12 vertices and 30 edges directly from `B_PAR_RAW` in `cupola-6d.mjs`.
 */
export function getIcosahedralSymmetryAxes() {
  if (_cachedAxes) return _cachedAxes;
  const zFloat = ([a, b]) => Number(a) + Number(b) * TAU;
  const c5 = Array.from({ length: 6 }, (_, j) =>
    vecNorm([0, 1, 2].map((i) => zFloat(B_PAR_RAW[i][j])))
  );
  const vertices12 = [...c5, ...c5.map((v) => [-v[0], -v[1], -v[2]])];
  const edges30 = [];
  const adjDot = 1 / Math.sqrt(5);

  const c2Map = new Map();
  const c3Map = new Map();
  const addCanonical = (map, v) => {
    const n = vecNorm(v);
    const flip = n[2] < -1e-6 || (Math.abs(n[2]) <= 1e-6 && (n[1] < -1e-6 || (Math.abs(n[1]) <= 1e-6 && n[0] < 0)));
    const canon = flip ? [-n[0], -n[1], -n[2]] : n;
    const key = canon.map((x) => x.toFixed(5)).join(',');
    if (!map.has(key)) map.set(key, Object.freeze(canon));
  };

  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      if (Math.abs(vecDot(vertices12[i], vertices12[j]) - adjDot) < 1e-4) {
        edges30.push(Object.freeze([i, j]));
        addCanonical(c2Map, [
          vertices12[i][0] + vertices12[j][0],
          vertices12[i][1] + vertices12[j][1],
          vertices12[i][2] + vertices12[j][2]
        ]);
        for (let k = j + 1; k < 12; k++) {
          if (
            Math.abs(vecDot(vertices12[i], vertices12[k]) - adjDot) < 1e-4 &&
            Math.abs(vecDot(vertices12[j], vertices12[k]) - adjDot) < 1e-4
          ) {
            addCanonical(c3Map, [
              vertices12[i][0] + vertices12[j][0] + vertices12[k][0],
              vertices12[i][1] + vertices12[j][1] + vertices12[k][1],
              vertices12[i][2] + vertices12[j][2] + vertices12[k][2]
            ]);
          }
        }
      }
    }
  }

  _cachedAxes = Object.freeze({
    schema: 'wildfield.same-floor.icosahedral-axes/v1',
    c5: Object.freeze(c5.map((a) => Object.freeze(a))),
    c3: Object.freeze(Array.from(c3Map.values())),
    c2: Object.freeze(Array.from(c2Map.values())),
    vertices12: Object.freeze(vertices12.map((v) => Object.freeze(v))),
    edges30: Object.freeze(edges30)
  });
  return _cachedAxes;
}

function matrixToQuat(M) {
  const m00 = M[0], m01 = M[1], m02 = M[2];
  const m10 = M[3], m11 = M[4], m12 = M[5];
  const m20 = M[6], m21 = M[7], m22 = M[8];
  const tr = m00 + m11 + m22;
  let w, x, y, z;
  if (tr > 0) {
    const S = Math.sqrt(tr + 1.0) * 2;
    w = 0.25 * S;
    x = (m21 - m12) / S;
    y = (m02 - m20) / S;
    z = (m10 - m01) / S;
  } else if (m00 > m11 && m00 > m22) {
    const S = Math.sqrt(1.0 + m00 - m11 - m22) * 2;
    w = (m21 - m12) / S;
    x = 0.25 * S;
    y = (m01 + m10) / S;
    z = (m02 + m20) / S;
  } else if (m11 > m22) {
    const S = Math.sqrt(1.0 + m11 - m00 - m22) * 2;
    w = (m02 - m20) / S;
    x = (m01 + m10) / S;
    y = 0.25 * S;
    z = (m12 + m21) / S;
  } else {
    const S = Math.sqrt(1.0 + m22 - m00 - m11) * 2;
    w = (m10 - m01) / S;
    x = (m02 + m20) / S;
    y = (m12 + m21) / S;
    z = 0.25 * S;
  }
  return qNormalize([w, x, y, z]);
}

/**
 * Exact proper rotation quaternion orienting camera so `axis3` points directly at viewer (`-Z` in screen depth).
 */
export function quaternionAligningAxisToViewer(axis3) {
  const target = vecNorm(axis3);
  const row2 = [-target[0], -target[1], -target[2]];
  const ref = Math.abs(target[2]) < 0.92 ? [0, 0, 1] : [0, 1, 0];
  const row0 = vecNorm(vecCross(ref, row2));
  const row1 = vecNorm(vecCross(row2, row0));
  return matrixToQuat([
    row0[0], row0[1], row0[2],
    row1[0], row1[1], row1[2],
    row2[0], row2[1], row2[2]
  ]);
}

/**
 * Measures live dot-product alignment of camera view ray against all exact B_PAR_RAW symmetry axes.
 */
export function measureSymmetryAlignment(M) {
  const axes = getIcosahedralSymmetryAxes();
  const viewDir = vecNorm([-M[6], -M[7], -M[8]]);
  const bestFor = (list) => {
    let maxDot = 0;
    let bestIdx = 0;
    for (let i = 0; i < list.length; i++) {
      const d = Math.abs(vecDot(viewDir, list[i]));
      if (d > maxDot) { maxDot = d; bestIdx = i; }
    }
    const dotClamped = Math.min(1, Math.max(0, maxDot));
    return {
      index: bestIdx,
      dot: +dotClamped.toFixed(6),
      angleDeg: +(Math.acos(dotClamped) * (180 / Math.PI)).toFixed(2)
    };
  };
  const c5 = bestFor(axes.c5);
  const c3 = bestFor(axes.c3);
  const c2 = bestFor(axes.c2);
  let dominant = 'OBLIQUE';
  let minDeg = Math.min(c5.angleDeg, c3.angleDeg, c2.angleDeg);
  if (minDeg <= 6.5) {
    if (c5.angleDeg === minDeg) dominant = '5-FOLD';
    else if (c3.angleDeg === minDeg) dominant = '3-FOLD';
    else dominant = '2-FOLD';
  }
  const rollDeg = +(Math.atan2(M[1], M[0]) * (180 / Math.PI)).toFixed(1);
  return {
    viewDir: viewDir.map((x) => +x.toFixed(4)),
    c5,
    c3,
    c2,
    dominant,
    hemisphere: viewDir[2] >= 0 ? 'UPPER' : 'UNDERSIDE',
    rollDeg
  };
}

function quatToMatrix(quat) {
  const [w, x, y, z] = quat;
  const xx = x * x, yy = y * y, zz = z * z;
  const xy = x * y, xz = x * z, yz = y * z;
  const wx = w * x, wy = w * y, wz = w * z;
  return [
    1 - 2 * (yy + zz), 2 * (xy - wz),     2 * (xz + wy),
    2 * (xy + wz),     1 - 2 * (xx + zz), 2 * (yz - wx),
    2 * (xz - wy),     2 * (yz + wx),     1 - 2 * (xx + yy)
  ];
}

export function getViewPreset(name) {
  const axes = getIcosahedralSymmetryAxes();
  switch (String(name || 'stage').toLowerCase()) {
    case 'five_fold':
    case '5fold':
    case 'top':
      // Exact primary 5-fold vertex axis c5[2] = normalize([0, 1, tau]) from B_PAR_RAW
      return { q: quaternionAligningAxisToViewer(axes.c5[2]), zoom: 1.54, panX: 0, panY: 0 };
    case 'three_fold':
    case '3fold':
      // Exact 3-fold face-normal axis [1, 1, 1]/sqrt(3) from B_PAR_RAW
      return { q: quaternionAligningAxisToViewer([1, 1, 1]), zoom: 1.54, panX: 0, panY: 0 };
    case 'two_fold':
    case '2fold':
    case 'edge':
      // Exact 2-fold edge-midpoint axis [0, 0, 1] from B_PAR_RAW
      return { q: quaternionAligningAxisToViewer([0, 0, 1]), zoom: 1.54, panX: 0, panY: 0 };
    case 'oblique':
      return { q: quaternionAligningAxisToViewer([0.52, -0.62, 0.59]), zoom: 1.28, panX: 0, panY: 0 };
    case 'underside':
    case 'under':
      // Looking cleanly up through the floor / cupola underside
      return { q: quaternionAligningAxisToViewer([0.16, -0.56, -0.81]), zoom: 1.34, panX: 0, panY: 0 };
    case 'stage':
    default:
      return { q: initialOrientationQuat(true), zoom: 1.0, panX: 0, panY: 0 };
  }
}

export function createArcballCamera({
  autoRotate = true,
  ambientDrift = true,
  tilted = true,
  orbitMode = 'TRACKBALL',
  pivotZ = 0
} = {}) {
  let q = initialOrientationQuat(tilted);
  let zoom = 1.0;
  let panX = 0; // Normalized to min(W, H)
  let panY = 0;
  let curPivotZ = Number(pivotZ) || 0;
  let targetPivotZ = curPivotZ;
  let mode = orbitMode === 'TURNTABLE' ? 'TURNTABLE' : 'TRACKBALL';
  let autoActive = Boolean(autoRotate);
  let driftEnabled = Boolean(ambientDrift);
  let driftPhase = 0;
  let driftBlend = driftEnabled ? 1 : 0;
  let releaseCooldown = 0;
  let userManipulated = false;
  let lastDragDist = 0;
  let velVx = 0;
  let velVy = 0;
  let joyVx = 0;
  let joyVy = 0;
  let joyActive = false;
  let anim = null;
  let previousViewpoint = null;

  function matrix() {
    return quatToMatrix(q);
  }

  function applyLocalOrbit(dxNorm, dyNorm) {
    if (!dxNorm && !dyNorm) return;
    anim = null;
    const gain = 2.55;
    if (mode === 'TURNTABLE') {
      const M = quatToMatrix(q);
      // World +Z camera-space Y projection determines intuited turntable yaw sign even inverted
      const zUpScreenY = M[5];
      const yawSign = zUpScreenY >= -0.05 ? -1 : 1;
      const qWorldYaw = qAxisAngle(0, 0, 1, yawSign * dxNorm * gain);
      const qPitch = qAxisAngle(1, 0, 0, -dyNorm * gain);
      q = qNormalize(qMul(qPitch, qMul(q, qWorldYaw)));
      return;
    }
    // Single-axis screen-space trackball: zero order bias & calibrated so front wz<0 moves (+dx, +dy)
    const mag = Math.hypot(dxNorm, dyNorm);
    if (mag < 1e-9) return;
    const qRot = qAxisAngle(-dyNorm / mag, -dxNorm / mag, 0, mag * gain);
    q = qNormalize(qMul(qRot, q));
  }

  function applySpinAxisZ(angle) {
    q = qNormalize(qMul(q, qAxisAngle(0, 0, 1, angle)));
  }

  function applyRoll(deltaRad) {
    if (!Number.isFinite(deltaRad) || !deltaRad) return;
    anim = null;
    driftBlend = 0;
    releaseCooldown = 1.2;
    q = qNormalize(qMul(qAxisAngle(0, 0, 1, deltaRad), q));
  }

  function setJoystickVelocity(vxNormPerSec, vyNormPerSec) {
    const cap = 1.85;
    const vx = Math.max(-cap, Math.min(cap, Number(vxNormPerSec) || 0));
    const vy = Math.max(-cap, Math.min(cap, Number(vyNormPerSec) || 0));
    const activeNow = Math.hypot(vx, vy) > 1e-4;
    if (activeNow) {
      joyVx = vx;
      joyVy = vy;
      joyActive = true;
      autoActive = false;
      driftBlend = 0;
      releaseCooldown = 1.1;
      anim = null;
    } else if (joyActive) {
      // Smooth velvet arrest on release
      velVx = joyVx * 0.48;
      velVy = joyVy * 0.48;
      joyVx = 0;
      joyVy = 0;
      joyActive = false;
      releaseCooldown = 1.1;
    }
  }

  function setAmbientDrift(enabled) {
    driftEnabled = Boolean(enabled);
    if (!driftEnabled) driftBlend = 0;
  }

  function setAuto(enabled) {
    autoActive = Boolean(enabled);
    if (autoActive) userManipulated = false;
  }

  function setOrbitMode(nextMode) {
    mode = nextMode === 'TURNTABLE' ? 'TURNTABLE' : 'TRACKBALL';
    return mode;
  }

  function setPivotZ(z, { immediate = false } = {}) {
    const val = Number(z) || 0;
    targetPivotZ = val;
    if (immediate) curPivotZ = val;
  }

  function setInertia(vxNormPerSec, vyNormPerSec) {
    const cap = 2.4;
    velVx = Math.max(-cap, Math.min(cap, Number(vxNormPerSec) || 0));
    velVy = Math.max(-cap, Math.min(cap, Number(vyNormPerSec) || 0));
    driftBlend = 0;
    releaseCooldown = 1.15;
  }

  function clearInertia() {
    velVx = 0;
    velVy = 0;
  }

  function captureViewpoint(label = 'Saved') {
    return {
      label: String(label || 'Saved').slice(0, 32),
      q: [...q],
      zoom: +zoom.toFixed(4),
      panX: +panX.toFixed(4),
      panY: +panY.toFixed(4),
      pivotZ: +curPivotZ.toFixed(4)
    };
  }

  function restoreViewpoint(vp, { durationSec = 0.46 } = {}) {
    if (!vp || !Array.isArray(vp.q) || vp.q.length !== 4) return false;
    previousViewpoint = captureViewpoint('Previous');
    driftBlend = 0;
    releaseCooldown = 1.0;
    animateTo({
      q: vp.q,
      zoom: vp.zoom,
      panX: vp.panX,
      panY: vp.panY,
      pivotZ: vp.pivotZ !== undefined ? vp.pivotZ : targetPivotZ,
      autoRotate: false,
      durationSec
    });
    return true;
  }

  function returnToPreviousViewpoint({ durationSec = 0.46 } = {}) {
    if (!previousViewpoint) return false;
    const prev = previousViewpoint;
    previousViewpoint = captureViewpoint('Return');
    driftBlend = 0;
    releaseCooldown = 1.0;
    animateTo({
      q: prev.q,
      zoom: prev.zoom,
      panX: prev.panX,
      panY: prev.panY,
      pivotZ: prev.pivotZ,
      autoRotate: false,
      durationSec
    });
    return true;
  }

  function animateTo({ q: nextQ, zoom: nextZoom, panX: nextPanX, panY: nextPanY, pivotZ: nextPivotZ, autoRotate: nextAuto, durationSec = 0.42 } = {}) {
    clearInertia();
    if (durationSec !== undefined && Number(durationSec) <= 0) {
      anim = null;
      if (nextQ) q = qNormalize(nextQ);
      if (nextZoom !== undefined) zoom = Math.max(0.45, Math.min(4.0, nextZoom));
      if (nextPanX !== undefined) panX = Math.max(-0.55, Math.min(0.55, nextPanX));
      if (nextPanY !== undefined) panY = Math.max(-0.55, Math.min(0.55, nextPanY));
      if (nextPivotZ !== undefined) { curPivotZ = Number(nextPivotZ); targetPivotZ = curPivotZ; }
      if (typeof nextAuto === 'boolean') autoActive = nextAuto;
      return;
    }
    const dur = Math.max(0.01, Number(durationSec) || 0.42);
    anim = {
      elapsed: 0,
      duration: dur,
      fromQ: [...q],
      toQ: nextQ ? qNormalize(nextQ) : [...q],
      fromZoom: zoom,
      toZoom: nextZoom !== undefined ? Math.max(0.45, Math.min(4.0, nextZoom)) : zoom,
      fromPanX: panX,
      toPanX: nextPanX !== undefined ? Math.max(-0.55, Math.min(0.55, nextPanX)) : panX,
      fromPanY: panY,
      toPanY: nextPanY !== undefined ? Math.max(-0.55, Math.min(0.55, nextPanY)) : panY,
      fromPivotZ: curPivotZ,
      toPivotZ: nextPivotZ !== undefined ? Number(nextPivotZ) : targetPivotZ
    };
    if (nextPivotZ !== undefined) targetPivotZ = anim.toPivotZ;
    if (typeof nextAuto === 'boolean') autoActive = nextAuto;
  }

  function applyPreset(name, { durationSec = 0.42, pivotZ: nextPivotZ } = {}) {
    previousViewpoint = captureViewpoint('Before Preset');
    const preset = getViewPreset(name);
    userManipulated = true;
    autoActive = false;
    driftBlend = 0;
    releaseCooldown = 1.4;
    animateTo({
      ...preset,
      pivotZ: nextPivotZ !== undefined ? nextPivotZ : targetPivotZ,
      durationSec
    });
  }

  function step(dtSec) {
    const dt = Math.max(0, Math.min(0.1, Number(dtSec) || 0));
    if (dt <= 0) return false;
    let moved = false;
    driftPhase += dt;

    if (anim) {
      anim.elapsed += dt;
      const raw = Math.min(1, anim.elapsed / anim.duration);
      const ease = 1 - Math.pow(1 - raw, 3);
      q = qSlerp(anim.fromQ, anim.toQ, ease);
      zoom = anim.fromZoom + (anim.toZoom - anim.fromZoom) * ease;
      panX = anim.fromPanX + (anim.toPanX - anim.fromPanX) * ease;
      panY = anim.fromPanY + (anim.toPanY - anim.fromPanY) * ease;
      curPivotZ = anim.fromPivotZ + (anim.toPivotZ - anim.fromPivotZ) * ease;
      if (raw >= 1) anim = null;
      moved = true;
    } else if (Math.abs(targetPivotZ - curPivotZ) > 1e-4) {
      const k = 1 - Math.exp(-dt * 9);
      curPivotZ += (targetPivotZ - curPivotZ) * k;
      if (Math.abs(targetPivotZ - curPivotZ) <= 1e-4) curPivotZ = targetPivotZ;
      moved = true;
    }

    if (!anim && joyActive) {
      applyLocalOrbit(joyVx * dt, joyVy * dt);
      moved = true;
    } else if (!anim && (Math.abs(velVx) > 0.002 || Math.abs(velVy) > 0.002)) {
      applyLocalOrbit(velVx * dt, velVy * dt);
      const decay = Math.exp(-dt * 7.2);
      velVx *= decay;
      velVy *= decay;
      if (Math.hypot(velVx, velVy) < 0.003) clearInertia();
      moved = true;
    } else if (!anim && autoActive && !userManipulated) {
      applySpinAxisZ(dt * 0.19);
      moved = true;
    } else if (!anim && driftEnabled) {
      if (releaseCooldown > 0) {
        releaseCooldown = Math.max(0, releaseCooldown - dt);
      } else {
        driftBlend = Math.min(1, driftBlend + dt * 0.65);
        // Ultra-subtle quasiperiodic continuous drift around the active pose (zero jumps or resets!)
        const w1 = driftPhase * 0.23;
        const w2 = driftPhase * 0.14215; // 0.23 / phi
        const vx = Math.cos(w1) * 0.011 + Math.sin(w2) * 0.007;
        const vy = Math.sin(w1 * 0.7071) * 0.0085 + Math.cos(w2 * 1.15) * 0.0055;
        applyLocalOrbit(vx * dt * driftBlend, vy * dt * driftBlend);
        moved = true;
      }
    }
    return moved;
  }

  // TSFT-55: one camera-space tumble; orientation only, never E⊥ or zoom/pan.
  function shuffleOrientation({ durationSec = 0.65, random = Math.random } = {}) {
    const azimuth = random() * 2 * Math.PI;
    const z = (random() < 0.5 ? -1 : 1) * (0.35 + 0.45 * random());
    const xy = Math.sqrt(1 - z * z);
    const angle = (105 + 65 * random()) * Math.PI / 180;
    const target = qNormalize(qMul(qAxisAngle(xy * Math.cos(azimuth), xy * Math.sin(azimuth), z, angle), q));
    previousViewpoint = captureViewpoint('Before Astrarium shuffle');
    setJoystickVelocity(0, 0);
    userManipulated = true;
    autoActive = false;
    driftBlend = 0;
    releaseCooldown = 1.4;
    animateTo({ q: target, durationSec });
  }

  function nudgeZoom(factor) {
    anim = null;
    zoom = Math.max(0.45, Math.min(4.0, zoom * factor));
  }

  function addPan(dxNorm, dyNorm) {
    anim = null;
    panX = Math.max(-0.55, Math.min(0.55, panX + dxNorm));
    panY = Math.max(-0.55, Math.min(0.55, panY + dyNorm));
  }

  function reset({ tilted: nextTilted = true, resumeAuto = true, pivotZ: nextPivotZ = 0, durationSec = 0 } = {}) {
    clearInertia();
    const targetQ = initialOrientationQuat(nextTilted);
    userManipulated = false;
    autoActive = Boolean(resumeAuto);
    if (durationSec > 0) {
      animateTo({ q: targetQ, zoom: 1.0, panX: 0, panY: 0, pivotZ: nextPivotZ, autoRotate: autoActive, durationSec });
      return;
    }
    anim = null;
    q = targetQ;
    zoom = 1.0;
    panX = 0;
    panY = 0;
    curPivotZ = Number(nextPivotZ) || 0;
    targetPivotZ = curPivotZ;
  }

  function recenter({ zoom: nextZoom = 1.0, durationSec = 0.28 } = {}) {
    clearInertia();
    if (durationSec > 0) {
      animateTo({ panX: 0, panY: 0, zoom: nextZoom, durationSec });
      return;
    }
    anim = null;
    panX = 0;
    panY = 0;
    zoom = Math.max(0.45, Math.min(4.0, nextZoom));
  }

  return {
    matrix,
    applyLocalOrbit,
    applyRoll,
    setJoystickVelocity,
    setAmbientDrift,
    orbitDelta: (dx, dy, viewMin = 800) => applyLocalOrbit((dx / Math.max(200, viewMin)) * Math.PI, (dy / Math.max(200, viewMin)) * Math.PI),
    step,
    stepAuto: step,
    nudgeZoom,
    shuffleOrientation,
    zoomBy: nudgeZoom,
    addPan,
    reset,
    recenter,
    animateTo,
    applyPreset,
    captureViewpoint,
    restoreViewpoint,
    returnToPreviousViewpoint,
    resetInstrument() {
      previousViewpoint = null;
      setAmbientDrift(true);
      releaseCooldown = 0;
      driftBlend = 0;
      lastDragDist = 0;
      setJoystickVelocity(0, 0);
      setOrbitMode('TRACKBALL');
      reset();
    },
    hasPreviousViewpoint: () => Boolean(previousViewpoint),
    setAuto,
    setAutoSpin: setAuto,
    setOrbitMode,
    setPivotZ,
    setInertia,
    clearInertia,
    markManual: () => { userManipulated = true; autoActive = false; driftBlend = 0; releaseCooldown = 1.15; },
    getState: () => ({
      quaternion: q.map((n) => +n.toFixed(4)),
      zoom: +zoom.toFixed(3),
      panX: +panX.toFixed(4),
      panY: +panY.toFixed(4),
      pivotZ: +curPivotZ.toFixed(3),
      targetPivotZ: +targetPivotZ.toFixed(3),
      orbitMode: mode,
      autoRotate: autoActive,
      ambientDrift: driftEnabled,
      joystickActive: joyActive,
      userManipulated,
      animating: Boolean(anim),
      symmetry: measureSymmetryAlignment(matrix())
    }),
    setLastDragDist: (d) => { lastDragDist = d; },
    getLastDragDist: () => lastDragDist,
    get zoom() { return zoom; },
    get panX() { return panX; },
    get panY() { return panY; },
    get pivotZ() { return curPivotZ; },
    get orbitMode() { return mode; },
    get autoRotate() { return autoActive; },
    get ambientDrift() { return driftEnabled; },
    get joystickActive() { return joyActive; },
    get userManipulated() { return userManipulated; }
  };
}

/**
 * Attaches multi-pointer + trackpad/wheel + keyboard + double-click handlers
 * without breaking click-picking, using cached container metrics when possible.
 */
export function attachCameraInput(canvas, camera, {
  onCameraChange,
  onPickCandidate,
  onHover,
  onPointerTrail,
  onDoubleClick,
  is3DEnabled = () => true,
  isFrozen = () => false
} = {}) {
  const active = new Map();
  let primaryId = null;
  let downPos = null;
  let totalMoved = 0;
  let dragMode = 'orbit';
  let pinchState = null;
  let lastMoveTime = 0;
  let lastVelX = 0;
  let lastVelY = 0;

  const minDim = () => Math.max(240, Math.min(canvas.clientWidth || 720, canvas.clientHeight || 640));

  function computePinch() {
    const pts = Array.from(active.values());
    if (pts.length < 2) return null;
    const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y;
    return {
      dist: Math.max(10, Math.hypot(dx, dy)),
      cx: (pts[0].x + pts[1].x) * 0.5,
      cy: (pts[0].y + pts[1].y) * 0.5
    };
  }

  const notify = () => { if (typeof onCameraChange === 'function') onCameraChange(camera); };
  const onContextMenu = (ev) => { ev.preventDefault(); };

  const onPointerDown = (ev) => {
    if (ev.button > 2) return;
    camera.clearInertia();
    active.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    try { canvas.setPointerCapture(ev.pointerId); } catch {}

    if (active.size === 1) {
      primaryId = ev.pointerId;
      downPos = { x: ev.clientX, y: ev.clientY };
      totalMoved = 0;
      lastMoveTime = performance.now();
      lastVelX = 0;
      lastVelY = 0;
      dragMode = (ev.shiftKey || ev.button === 1 || ev.button === 2 || !is3DEnabled()) ? 'pan' : 'orbit';
      pinchState = null;
    } else if (active.size === 2) {
      pinchState = computePinch();
      totalMoved = 999;
      camera.markManual();
    }
  };

  const onPointerMove = (ev) => {
    if (typeof onPointerTrail === 'function' && !isFrozen()) {
      onPointerTrail(ev.clientX, ev.clientY, ev);
    }

    if (!active.has(ev.pointerId)) {
      if (typeof onHover === 'function') onHover(ev.clientX, ev.clientY);
      return;
    }

    const prev = active.get(ev.pointerId);
    const dx = ev.clientX - prev.x;
    const dy = ev.clientY - prev.y;
    active.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (active.size >= 2) {
      const nextPinch = computePinch();
      if (pinchState && nextPinch) {
        const md = minDim();
        camera.markManual();
        camera.nudgeZoom(nextPinch.dist / pinchState.dist);
        camera.addPan((nextPinch.cx - pinchState.cx) / md, (nextPinch.cy - pinchState.cy) / md);
        notify();
      }
      pinchState = nextPinch;
      return;
    }

    if (ev.pointerId === primaryId && downPos) {
      totalMoved = Math.max(totalMoved, Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y));
      if (totalMoved > 5) {
        const md = minDim();
        const now = performance.now();
        const dt = Math.max(0.004, Math.min(0.08, (now - lastMoveTime) / 1000));
        lastMoveTime = now;
        camera.markManual();
        if (dragMode === 'pan' || !is3DEnabled()) {
          camera.addPan(dx / md, dy / md);
          lastVelX = 0;
          lastVelY = 0;
        } else {
          camera.applyLocalOrbit(dx / md, dy / md);
          lastVelX = (dx / md) / dt;
          lastVelY = (dy / md) / dt;
        }
        notify();
      }
    }
  };

  const finishPointer = (ev, cancelled = false) => {
    const wasPrimary = (ev.pointerId === primaryId);
    const moved = totalMoved;
    active.delete(ev.pointerId);
    try { if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId); } catch {}

    if (active.size < 2) pinchState = null;
    if (wasPrimary) {
      if (!cancelled && moved <= 5 && active.size === 0 && typeof onPickCandidate === 'function') {
        onPickCandidate(ev.clientX, ev.clientY);
      } else if (!cancelled && moved > 6 && dragMode === 'orbit' && is3DEnabled() && !isFrozen()) {
        const stale = (performance.now() - lastMoveTime) > 75;
        if (!stale && Math.hypot(lastVelX, lastVelY) > 0.08) {
          camera.setInertia(lastVelX * 0.42, lastVelY * 0.42);
        }
      }
      primaryId = active.size ? active.keys().next().value : null;
      downPos = primaryId !== null ? { ...active.get(primaryId) } : null;
      totalMoved = active.size ? 999 : 0;
    }
  };

  const onPointerUp = (ev) => finishPointer(ev, false);
  const onPointerCancel = (ev) => finishPointer(ev, true);
  const onLostCapture = (ev) => {
    if (active.has(ev.pointerId)) finishPointer(ev, true);
  };
  const onPointerLeave = () => {
    if (active.size === 0 && typeof onHover === 'function') onHover(null, null);
  };

  const onDblClick = (ev) => {
    if (typeof onDoubleClick === 'function') {
      onDoubleClick(ev);
    } else {
      camera.recenter();
      notify();
    }
  };

  const onWheel = (ev) => {
    ev.preventDefault();
    const dyPx = ev.deltaMode === 1 ? ev.deltaY * 18 : (ev.deltaMode === 2 ? ev.deltaY * 120 : ev.deltaY);
    const clamped = Math.max(-140, Math.min(140, dyPx));
    const factor = Math.exp(-clamped * 0.0022);
    camera.markManual();
    camera.clearInertia();
    camera.nudgeZoom(factor);
    notify();
  };

  const onKeyDown = (ev) => {
    const stepRot = 0.05;
    const stepPan = 0.04;
    let handled = true;
    if (ev.key === 'ArrowLeft') {
      camera.markManual();
      if (ev.shiftKey) camera.addPan(-stepPan, 0); else camera.applyLocalOrbit(-stepRot, 0);
    } else if (ev.key === 'ArrowRight') {
      camera.markManual();
      if (ev.shiftKey) camera.addPan(stepPan, 0); else camera.applyLocalOrbit(stepRot, 0);
    } else if (ev.key === 'ArrowUp') {
      camera.markManual();
      if (ev.shiftKey) camera.addPan(0, -stepPan); else camera.applyLocalOrbit(0, -stepRot);
    } else if (ev.key === 'ArrowDown') {
      camera.markManual();
      if (ev.shiftKey) camera.addPan(0, stepPan); else camera.applyLocalOrbit(0, stepRot);
    } else if (ev.key === '+' || ev.key === '=') {
      camera.markManual(); camera.nudgeZoom(1.12);
    } else if (ev.key === '-' || ev.key === '_') {
      camera.markManual(); camera.nudgeZoom(0.89);
    } else if (ev.key === 'Home') {
      camera.reset({ tilted: is3DEnabled(), resumeAuto: false, durationSec: 0.35 });
    } else {
      handled = false;
    }
    if (handled) {
      ev.preventDefault();
      notify();
    }
  };

  if (typeof canvas?.addEventListener !== 'function') {
    return function detach() {};
  }

  canvas.addEventListener('contextmenu', onContextMenu);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('lostpointercapture', onLostCapture);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('dblclick', onDblClick);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('keydown', onKeyDown);

  return function detach() {
    canvas.removeEventListener('contextmenu', onContextMenu);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerCancel);
    canvas.removeEventListener('lostpointercapture', onLostCapture);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('dblclick', onDblClick);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('keydown', onKeyDown);
  };
}
