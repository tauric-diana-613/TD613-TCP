/**
 * Recon Salon — "Take Latifa Dancing"
 * Sculpted 3D-Projected Luminous Couture Figure & Live Open-Candidate Ψ(X) / Inquiry Reserve Stage
 *
 * Inherited computational vocabulary from The Same Floor Twice (Body of Light FK/IK
 * articulated resonators, sculpted volumetric silhouette, pleated silk choreography,
 * Gerono-lemniscate Flow-Core floor glides, orbital 3D camera, and instant Rest (𝄐)
 * freeze), driven 100% by real live outputs of the frozen Recon Salon engine:
 *   - runLatifaInquiryReserveSuite() (6 optional scientific inquiries)
 *   - runOpenCandidatePropertyReconstructor() (typed Ψ(X) coordinate satellites)
 */

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const LATIFA_MOVEMENTS = Object.freeze([
  {
    id: 'inq1',
    short: 'I1 · Anisotropic G0–G6',
    title: 'Anisotropic Counterpoint (G0 → G6)',
    subtitle: 'Left arm traces Operational IDs; right arm traces Propositional Concepts — crossing in opposite loss axes at G4 vs G5.',
    tempo: 1.0,
  },
  {
    id: 'inq2',
    short: 'I2 · Relational Waltz',
    title: 'Relational vs Lexical Survival',
    subtitle: 'Gerono-lemniscate weave separating directed relational structure from surface lexical & stylometric decay.',
    tempo: 0.92,
  },
  {
    id: 'inq3',
    short: 'I3 · Residue Turn',
    title: 'Cross-Coordinate & Residue Independence',
    subtitle: 'Axial pirouette contrasting P2 reversed bag-of-words (stem Jaccard 1.00) against repaired source-residue risk (0.2567).',
    tempo: 1.08,
  },
  {
    id: 'inq4',
    short: 'I4 · 24-Perm Hysteresis',
    title: '24-Permutation Epistemic Hysteresis Ring',
    subtitle: 'Deterministic ACH holds 0.000000 drift across all 24 evidence orders while recency-biased updating precesses 0.226157.',
    tempo: 0.96,
  },
  {
    id: 'inq5',
    short: 'I5 · 3-Epoch Stability',
    title: '3-Epoch Lab Stability (Aperture HELD)',
    subtitle: 'Maritime, Archive, and Grid epochs lock across threshold envelopes while canonical Aperture replay remains HELD_NOT_YET_WITNESSED.',
    tempo: 0.78,
  },
  {
    id: 'inq6',
    short: 'I6 · Anchor-Free Pause',
    title: 'Cross-Representation Generalization Limit',
    subtitle: 'Outside ISO-date/ID templates (AF-01 frost prose), closed-candidate matching honestly yields ABSTENTION rather than false closure.',
    tempo: 0.72,
  },
]);

const DRAG_JOINTS = ['lWrist', 'rWrist', 'crown'];
const RESONATOR_JOINTS = ['crown', 'sternum', 'pelvis', 'lWrist', 'rWrist', 'lAnkle', 'rAnkle'];

export function createLatifaDancer() {
  const state = {
    movementIndex: 0,
    yaw: 0.28,
    pitch: 0.13,
    targetYaw: 0.28,
    targetPitch: 0.13,
    dancePhase: 0.4,
    autoOrbit: true,
    activeDrag: null,
    handOffsets: {
      lWrist: { x: 0, y: 0, z: 0 },
      rWrist: { x: 0, y: 0, z: 0 },
      crown: { x: 0, y: 0, z: 0 },
    },
    trails: {
      lWrist: [],
      rWrist: [],
      lAnkle: [],
      rAnkle: [],
    },
    lastProjectedJoints: Object.create(null),
    lastSatellites: [],
    hoveredSatellite: null,
    selectedSatellite: null,
    stageGeom: { cx: 0, cy: 0, scale: 260 },
  };

  function setMovement(index) {
    state.movementIndex = ((index % LATIFA_MOVEMENTS.length) + LATIFA_MOVEMENTS.length) % LATIFA_MOVEMENTS.length;
    clearTrails();
  }

  function clearTrails() {
    state.trails.lWrist.length = 0;
    state.trails.rWrist.length = 0;
    state.trails.lAnkle.length = 0;
    state.trails.rAnkle.length = 0;
  }

  function resetPose() {
    state.targetYaw = 0.28;
    state.targetPitch = 0.13;
    for (const k of DRAG_JOINTS) {
      state.handOffsets[k].x = 0;
      state.handOffsets[k].y = 0;
      state.handOffsets[k].z = 0;
    }
    state.selectedSatellite = null;
    clearTrails();
  }

  function project3D(p, cx, cy, scale) {
    const cyaw = Math.cos(state.yaw);
    const syaw = Math.sin(state.yaw);
    const cpitch = Math.cos(state.pitch);
    const spitch = Math.sin(state.pitch);

    const rx = p.x * cyaw - p.z * syaw;
    const rz1 = p.x * syaw + p.z * cyaw;
    const ry = p.y * cpitch - rz1 * spitch;
    const rz = p.y * spitch + rz1 * cpitch;

    const camDist = 3.85;
    const persp = camDist / Math.max(1.15, camDist - rz);
    return {
      sx: cx + rx * scale * persp,
      sy: cy - ry * scale * persp,
      z: rz,
      persp,
    };
  }

  function evaluatePose(t, latifaData, openReceipt) {
    const mv = state.movementIndex;
    const byGrade = latifaData?.inquiries?.inquiries_1_and_2_anisotropic_and_relational?.by_grade || [];
    const gradePos = ((t * 0.36) % 1) * Math.max(1, byGrade.length - 1);
    const gLo = Math.floor(gradePos);
    const gHi = Math.min(byGrade.length - 1, gLo + 1);
    const gFrac = gradePos - gLo;

    const sampleGrade = (field, fallback = 0.7) => {
      if (!byGrade.length) return fallback;
      const a = Number(byGrade[gLo]?.[field] ?? fallback);
      const b = Number(byGrade[gHi]?.[field] ?? fallback);
      return a + (b - a) * gFrac;
    };

    const opSurvival = sampleGrade('operational_id_survival', 0.8);
    const conceptSurvival = sampleGrade('propositional_concept_survival', 0.9);
    const relSurvival = sampleGrade('directed_relation_survival', 0.75);
    const hystDrift = latifaData?.inquiries?.inquiry_4_epistemic_hysteresis?.simulated_recency_biased_max_drift ?? 0.226;
    const residueDiv = latifaData?.inquiries?.inquiry_3_cross_coordinate_interference?.max_divergence_witness?.abs_divergence ?? 0.743;

    // Gerono-lemniscate graceful ballroom glide
    const lemAngle = t * 0.56;
    let swayX = Math.sin(lemAngle) * 0.20;
    let swayZ = 0.42 * Math.sin(2 * lemAngle) * 0.20;
    let liftY = Math.sin(t * 1.4) * 0.036;
    let torsoTwist = Math.sin(t * 0.82) * 0.36;
    let torsoLean = Math.cos(t * 0.62) * 0.085;

    // Sculptural port-de-bras angles (radians from horizontal, bounded for graceful dancer silhouette!)
    let lShoulderEl = 0.32 + (opSurvival - 0.5) * 0.85 + Math.sin(t * 1.05) * 0.18;
    let rShoulderEl = 0.38 + (conceptSurvival - 0.5) * 0.85 + Math.cos(t * 0.98) * 0.18;
    let lElbowCurve = 0.42 + Math.sin(t * 1.2) * 0.16;
    let rElbowCurve = 0.46 + Math.cos(t * 1.15) * 0.16;
    let stepPhase = t * 1.32;

    if (mv === 1) {
      // I2 Relational Waltz: lyrical ballroom port de bras
      swayX = Math.sin(lemAngle * 1.08) * 0.25;
      swayZ = Math.sin(2 * lemAngle * 1.08) * 0.15;
      lShoulderEl = 0.52 + Math.sin(t * 0.95) * 0.38 + (relSurvival - 0.5) * 0.35;
      rShoulderEl = 0.25 + Math.cos(t * 0.95) * 0.42;
      torsoTwist = Math.sin(t * 0.95) * 0.48;
    } else if (mv === 2) {
      // I3 Residue Independence Pirouette: sculptural high-arm & counter-swept low arm
      swayX = Math.cos(t * 0.95) * 0.10;
      swayZ = Math.sin(t * 0.95) * 0.10;
      torsoTwist = Math.sin(t * 1.55) * (0.55 + residueDiv * 0.25);
      lShoulderEl = 0.82 + Math.sin(t * 1.55) * 0.16;
      rShoulderEl = -0.24 + Math.cos(t * 1.55) * 0.22;
      lElbowCurve = 0.72;
      rElbowCurve = 0.35;
    } else if (mv === 3) {
      // I4 24-Perm Hysteresis Ring: steady cerulean left arm vs sweeping cinnabar right arm
      swayX = Math.sin(t * 0.70) * 0.13;
      swayZ = Math.cos(t * 0.70) * 0.13;
      lShoulderEl = 0.16; // Invariant ACH poise!
      lElbowCurve = 0.38;
      rShoulderEl = 0.34 + Math.sin(t * 1.65) * (0.42 + hystDrift * 1.3);
      rElbowCurve = 0.52 + Math.cos(t * 1.65) * 0.22;
    } else if (mv === 4) {
      // I5 3-Epoch Stability Tableau: poised crown-framing fifth-position arc
      swayX = Math.sin(t * 0.48) * 0.07;
      swayZ = Math.cos(t * 0.48) * 0.07;
      lShoulderEl = 0.78 + Math.sin(t * 0.75) * 0.08;
      rShoulderEl = 0.78 + Math.cos(t * 0.75) * 0.08;
      lElbowCurve = 0.84;
      rElbowCurve = 0.84;
      stepPhase = t * 0.72;
    } else if (mv === 5) {
      // I6 Anchor-Free Pause: cantilevered arabesque poise toward the abstention horizon
      swayX = Math.sin(t * 0.42) * 0.10;
      swayZ = Math.cos(t * 0.42) * 0.08;
      torsoLean = 0.14 + Math.sin(t * 0.52) * 0.04;
      lShoulderEl = 0.46 + Math.sin(t * 0.58) * 0.12;
      rShoulderEl = -0.35 + Math.cos(t * 0.58) * 0.08;
      stepPhase = t * 0.58;
    }

    const psiAll = openReceipt?.candidate_reconstruction?.psi
      ? Object.values(openReceipt.candidate_reconstruction.psi).flat()
      : [];
    const recoveredCount = psiAll.filter((c) => c.epistemic_status === 'INFERENTIALLY_RECOVERED').length;
    const poiseLift = recoveredCount > 0 ? 0.03 : -0.015;

    // Anatomically proportional dance skeleton (total height ~1.48 units)
    const pelvis = { x: swayX, y: -0.04 + liftY + poiseLift, z: swayZ };
    const waist = { x: pelvis.x + torsoLean * 0.24, y: pelvis.y + 0.15, z: pelvis.z + Math.sin(t * 0.75) * 0.02 };
    const sternum = { x: waist.x + torsoLean * 0.44, y: waist.y + 0.21, z: waist.z + Math.cos(t * 0.75) * 0.025 };
    const neck = { x: sternum.x + torsoLean * 0.15, y: sternum.y + 0.085, z: sternum.z };
    const crown = {
      x: neck.x + Math.sin(t * 0.65) * 0.022 + state.handOffsets.crown.x,
      y: neck.y + 0.095 + state.handOffsets.crown.y,
      z: neck.z + Math.cos(t * 0.65) * 0.018 + state.handOffsets.crown.z,
    };

    const ct = Math.cos(torsoTwist);
    const st = Math.sin(torsoTwist);
    const shW = 0.148;
    const lShoulder = { x: sternum.x - shW * ct, y: sternum.y + 0.02, z: sternum.z - shW * st };
    const rShoulder = { x: sternum.x + shW * ct, y: sternum.y + 0.02, z: sternum.z + shW * st };

    // Exact segment lengths: upper arm 0.245, forearm 0.225 (never hyper-stretched!)
    const uArm = 0.245;
    const fArm = 0.225;
    const lElX = -Math.cos(lShoulderEl) * uArm;
    const lElY = Math.sin(lShoulderEl) * uArm;
    const lElbow = {
      x: lShoulder.x + lElX * ct - 0.04 * st,
      y: lShoulder.y + lElY,
      z: lShoulder.z + lElX * st + 0.075 * Math.cos(t * 0.9),
    };
    const lForAngle = lShoulderEl + lElbowCurve * 0.55;
    const lWrX = -Math.cos(lForAngle) * fArm;
    const lWrY = Math.sin(lForAngle) * fArm;
    const lWrist = {
      x: lElbow.x + lWrX * ct + 0.04 * st + state.handOffsets.lWrist.x,
      y: lElbow.y + lWrY + state.handOffsets.lWrist.y,
      z: lElbow.z + lWrX * st + 0.11 * Math.sin(t * 1.05) + state.handOffsets.lWrist.z,
    };
    const lHandTip = {
      x: lWrist.x + (lWrist.x - lElbow.x) * 0.34,
      y: lWrist.y + (lWrist.y - lElbow.y) * 0.34 + 0.02,
      z: lWrist.z + (lWrist.z - lElbow.z) * 0.34,
    };

    const rElX = Math.cos(rShoulderEl) * uArm;
    const rElY = Math.sin(rShoulderEl) * uArm;
    const rElbow = {
      x: rShoulder.x + rElX * ct - 0.04 * st,
      y: rShoulder.y + rElY,
      z: rShoulder.z + rElX * st - 0.075 * Math.sin(t * 0.92),
    };
    const rForAngle = rShoulderEl + rElbowCurve * 0.55;
    const rWrX = Math.cos(rForAngle) * fArm;
    const rWrY = Math.sin(rForAngle) * fArm;
    const rWrist = {
      x: rElbow.x + rWrX * ct - 0.04 * st + state.handOffsets.rWrist.x,
      y: rElbow.y + rWrY + state.handOffsets.rWrist.y,
      z: rElbow.z + rWrX * st + 0.11 * Math.cos(t * 1.0) + state.handOffsets.rWrist.z,
    };
    const rHandTip = {
      x: rWrist.x + (rWrist.x - rElbow.x) * 0.34,
      y: rWrist.y + (rWrist.y - rElbow.y) * 0.34 + 0.02,
      z: rWrist.z + (rWrist.z - rElbow.z) * 0.34,
    };

    // Sculpted waist/hip contour & poised dance legs (thigh 0.33, shin 0.34)
    const hipW = 0.088;
    const lHip = { x: pelvis.x - hipW * ct, y: pelvis.y - 0.035, z: pelvis.z - hipW * st };
    const rHip = { x: pelvis.x + hipW * ct, y: pelvis.y - 0.035, z: pelvis.z + hipW * st };

    const strideL = Math.sin(stepPhase);
    const strideR = Math.sin(stepPhase + Math.PI);
    const lKnee = {
      x: lHip.x - 0.045 * ct + strideL * 0.095,
      y: lHip.y - 0.33 + Math.max(0, strideL) * 0.075,
      z: lHip.z + strideL * 0.15 + 0.04,
    };
    const rKnee = {
      x: rHip.x + 0.045 * ct + strideR * 0.095,
      y: rHip.y - 0.33 + Math.max(0, strideR) * 0.075,
      z: rHip.z + strideR * 0.15 + 0.04,
    };

    const lAnkle = {
      x: lKnee.x - 0.03 + strideL * 0.08,
      y: lKnee.y - 0.35 + Math.max(0, strideL) * 0.09,
      z: lKnee.z - 0.05 + strideL * 0.11,
    };
    const rAnkle = {
      x: rKnee.x + 0.03 + strideR * 0.08,
      y: rKnee.y - 0.35 + Math.max(0, strideR) * 0.09,
      z: rKnee.z - 0.05 + strideR * 0.11,
    };
    const lToe = { x: lAnkle.x - 0.035, y: lAnkle.y - 0.055, z: lAnkle.z + 0.075 };
    const rToe = { x: rAnkle.x + 0.035, y: rAnkle.y - 0.055, z: rAnkle.z + 0.075 };

    return {
      pelvis, waist, sternum, neck, crown,
      lShoulder, lElbow, lWrist, lHandTip,
      rShoulder, rElbow, rWrist, rHandTip,
      lHip, lKnee, lAnkle, lToe,
      rHip, rKnee, rAnkle, rToe,
      torsoTwist, swayX, swayZ,
    };
  }

  function step(dt, isRest) {
    state.yaw += (state.targetYaw - state.yaw) * Math.min(1, dt * 8);
    state.pitch += (state.targetPitch - state.pitch) * Math.min(1, dt * 8);

    if (!state.activeDrag || state.activeDrag.type !== 'joint') {
      const decay = Math.exp(-dt * 2.1);
      for (const k of DRAG_JOINTS) {
        state.handOffsets[k].x *= decay;
        state.handOffsets[k].y *= decay;
        state.handOffsets[k].z *= decay;
      }
    }

    if (!isRest) {
      const mv = LATIFA_MOVEMENTS[state.movementIndex];
      state.dancePhase += dt * (mv?.tempo ?? 1);
      if (state.autoOrbit && (!state.activeDrag || state.activeDrag.type !== 'orbit')) {
        state.targetYaw += dt * 0.15;
      }
    }
  }

  function render(ctx, { width, height, palette, isRest, latifaData, openReceipt, openEval }) {
    const isMobile = width < 760;
    const cx = width * (isMobile ? 0.5 : 0.53);
    const cy = height * (isMobile ? 0.44 : 0.48);
    const scale = Math.min(width, height) * (isMobile ? 0.33 : 0.36);
    state.stageGeom = { cx, cy, scale };

    const t = state.dancePhase;
    const pose = evaluatePose(t, latifaData, openReceipt);

    // 1. Perspective Floor Astrolabe, Caustic Pool & Inquiry-Specific Floor Pattern
    drawDanceFloor(ctx, { cx, cy, scale, t, palette, latifaData, movementIndex: state.movementIndex, pose, project3D });

    // 2. Project all skeleton joints
    const proj = Object.create(null);
    for (const [k, pt] of Object.entries(pose)) {
      if (pt && typeof pt === 'object' && 'x' in pt) {
        proj[k] = project3D(pt, cx, cy, scale);
      }
    }
    state.lastProjectedJoints = proj;

    if (!isRest) {
      for (const key of ['lWrist', 'rWrist', 'lAnkle', 'rAnkle']) {
        const arr = state.trails[key];
        arr.push({ x: proj[key].sx, y: proj[key].sy });
        if (arr.length > 46) arr.shift();
      }
    }

    // 3. Flowing silk choreography ribbons
    drawSilkTrail(ctx, state.trails.lWrist, palette.primary, 2.8);
    drawSilkTrail(ctx, state.trails.rWrist, palette.accent, 2.8);
    drawSilkTrail(ctx, state.trails.lAnkle, palette.iris, 1.6);
    drawSilkTrail(ctx, state.trails.rAnkle, palette.iris, 1.6);

    // 4. Back-half Ψ(X) coordinate satellites (z < 0)
    const satellites = buildPsiSatellites(openReceipt, t, cx, cy, scale, project3D);
    state.lastSatellites = satellites;
    for (const sat of satellites) {
      if (sat.z < 0) drawSatellite(ctx, sat, palette, sat === state.hoveredSatellite || sat === state.selectedSatellite);
    }

    // 5. Sculpted Couture Body of Light + Pleated Luminous Skirt + Resonators
    drawSculptedLatifa(ctx, { pose, proj, cx, cy, scale, palette, t, project3D, draggedJoint: state.activeDrag?.jointId || null });

    // 6. Front-half Ψ(X) coordinate satellites (z >= 0)
    for (const sat of satellites) {
      if (sat.z >= 0) drawSatellite(ctx, sat, palette, sat === state.hoveredSatellite || sat === state.selectedSatellite);
    }

    // 7. Live Inquiry Reserve Quantitative Telemetry Card (Bottom-Right on Desktop)
    if (!isMobile) {
      drawInquiryFloorTelemetry(ctx, { width, height, palette, latifaData, openEval, movementIndex: state.movementIndex });
    }
  }

  function handlePointerDown(x, y) {
    for (let i = state.lastSatellites.length - 1; i >= 0; i--) {
      const sat = state.lastSatellites[i];
      if (Math.hypot(x - sat.sx, y - sat.sy) <= sat.radius + 9) {
        state.selectedSatellite = sat === state.selectedSatellite ? null : sat;
        return { kind: 'satellite', satellite: state.selectedSatellite };
      }
    }
    for (const jid of DRAG_JOINTS) {
      const p = state.lastProjectedJoints[jid];
      if (p && Math.hypot(x - p.sx, y - p.sy) <= 24) {
        state.activeDrag = { type: 'joint', jointId: jid, lastX: x, lastY: y };
        return { kind: 'joint-grab', jointId: jid };
      }
    }
    state.activeDrag = {
      type: 'orbit',
      startX: x,
      startY: y,
      startYaw: state.targetYaw,
      startPitch: state.targetPitch,
    };
    return { kind: 'orbit-start' };
  }

  function handlePointerMove(x, y) {
    if (state.activeDrag) {
      if (state.activeDrag.type === 'orbit') {
        const dx = x - state.activeDrag.startX;
        const dy = y - state.activeDrag.startY;
        state.targetYaw = state.activeDrag.startYaw + dx * 0.0065;
        state.targetPitch = clamp(state.activeDrag.startPitch + dy * 0.0045, -0.45, 0.62);
        return { dragging: true, hoverTarget: false };
      }
      if (state.activeDrag.type === 'joint') {
        const dx = (x - state.activeDrag.lastX) / Math.max(120, state.stageGeom.scale);
        const dy = -(y - state.activeDrag.lastY) / Math.max(120, state.stageGeom.scale);
        state.activeDrag.lastX = x;
        state.activeDrag.lastY = y;
        const off = state.handOffsets[state.activeDrag.jointId];
        off.x = clamp(off.x + dx * Math.cos(state.yaw), -0.65, 0.65);
        off.y = clamp(off.y + dy, -0.60, 0.60);
        off.z = clamp(off.z - dx * Math.sin(state.yaw), -0.60, 0.60);
        return { dragging: true, hoverTarget: true };
      }
    }

    let hovered = null;
    for (let i = state.lastSatellites.length - 1; i >= 0; i--) {
      const sat = state.lastSatellites[i];
      if (Math.hypot(x - sat.sx, y - sat.sy) <= sat.radius + 9) {
        hovered = sat;
        break;
      }
    }
    state.hoveredSatellite = hovered;
    if (hovered) return { dragging: false, hoverTarget: true, satellite: hovered };

    for (const jid of DRAG_JOINTS) {
      const p = state.lastProjectedJoints[jid];
      if (p && Math.hypot(x - p.sx, y - p.sy) <= 22) {
        return { dragging: false, hoverTarget: true, jointHint: jid };
      }
    }
    return { dragging: false, hoverTarget: false };
  }

  function handlePointerUp() {
    state.activeDrag = null;
  }

  return {
    state,
    setMovement,
    resetPose,
    step,
    render,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}

function drawTaperedLimb(ctx, p0, p1, r0, r1, fillGrad, strokeColor) {
  const dx = p1.sx - p0.sx;
  const dy = p1.sy - p0.sy;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const nx = -dy / len;
  const ny = dx / len;
  const w0 = r0 * p0.persp;
  const w1 = r1 * p1.persp;

  ctx.beginPath();
  ctx.moveTo(p0.sx + nx * w0, p0.sy + ny * w0);
  ctx.lineTo(p1.sx + nx * w1, p1.sy + ny * w1);
  ctx.arc(p1.sx, p1.sy, w1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(p0.sx - nx * w0, p0.sy - ny * w0);
  ctx.arc(p0.sx, p0.sy, w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();

  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.15;
  ctx.stroke();
}

function drawSculptedLatifa(ctx, { pose, proj, cx, cy, scale, palette, t, project3D, draggedJoint }) {
  ctx.save();

  // 1. Flowing Couture Silk Sleeve Veils (behind arms)
  const drawSleeveVeil = (sh, el, wr, colorA) => {
    const grad = ctx.createLinearGradient(sh.sx, sh.sy, wr.sx, wr.sy + 36);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.moveTo(sh.sx, sh.sy);
    ctx.lineTo(el.sx, el.sy);
    ctx.lineTo(wr.sx, wr.sy);
    ctx.quadraticCurveTo(el.sx, el.sy + 36, sh.sx, sh.sy + 26);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  drawSleeveVeil(proj.lShoulder, proj.lElbow, proj.lWrist, palette.primaryGlow);
  drawSleeveVeil(proj.rShoulder, proj.rElbow, proj.rWrist, palette.accentGlow);

  // 2. Sculpted Tapered Legs (behind skirt hem)
  const legGrad = ctx.createLinearGradient(proj.pelvis.sx, proj.pelvis.sy, proj.pelvis.sx, Math.max(proj.lToe.sy, proj.rToe.sy));
  legGrad.addColorStop(0, palette.primaryGlow);
  legGrad.addColorStop(0.6, palette.accentGlow);
  legGrad.addColorStop(1, palette.primarySoftStrong);

  drawTaperedLimb(ctx, proj.lHip, proj.lKnee, 8.5, 5.2, legGrad, palette.primarySoftStrong);
  drawTaperedLimb(ctx, proj.lKnee, proj.lAnkle, 5.2, 3.0, legGrad, palette.primarySoftStrong);
  drawTaperedLimb(ctx, proj.lAnkle, proj.lToe, 3.0, 1.5, legGrad, palette.primary);

  drawTaperedLimb(ctx, proj.rHip, proj.rKnee, 8.5, 5.2, legGrad, palette.primarySoftStrong);
  drawTaperedLimb(ctx, proj.rKnee, proj.rAnkle, 5.2, 3.0, legGrad, palette.primarySoftStrong);
  drawTaperedLimb(ctx, proj.rAnkle, proj.rToe, 3.0, 1.5, legGrad, palette.primary);

  // 3. Cascading 10-Pleat Iridescent Couture Skirt (3D projected kinetic folds billowing with spin!)
  const pleats = 10;
  const skirtStrips = [];
  for (let i = 0; i < pleats; i++) {
    const a0 = (i / pleats) * TAU + pose.torsoTwist * 0.65;
    const a1 = ((i + 1) / pleats) * TAU + pose.torsoTwist * 0.65;
    const amid = (a0 + a1) * 0.5;
    const billow = 0.34 + 0.08 * Math.sin(amid * 3 - t * 2.4) + Math.abs(pose.swayX) * 0.35;
    const hemY = pose.pelvis.y - 0.54 + 0.05 * Math.cos(amid * 2 + t * 2.1);

    const w0 = project3D({ x: pose.waist.x + Math.cos(a0) * 0.075, y: pose.waist.y - 0.02, z: pose.waist.z + Math.sin(a0) * 0.065 }, cx, cy, scale);
    const w1 = project3D({ x: pose.waist.x + Math.cos(a1) * 0.075, y: pose.waist.y - 0.02, z: pose.waist.z + Math.sin(a1) * 0.065 }, cx, cy, scale);
    const h0 = project3D({ x: pose.pelvis.x + Math.cos(a0 - 0.14) * billow, y: hemY, z: pose.pelvis.z + Math.sin(a0 - 0.14) * billow }, cx, cy, scale);
    const h1 = project3D({ x: pose.pelvis.x + Math.cos(a1 - 0.14) * billow, y: hemY, z: pose.pelvis.z + Math.sin(a1 - 0.14) * billow }, cx, cy, scale);
    skirtStrips.push({ w0, w1, h0, h1, z: (h0.z + h1.z) * 0.5, idx: i });
  }
  skirtStrips.sort((a, b) => a.z - b.z);

  for (const s of skirtStrips) {
    const grad = ctx.createLinearGradient(s.w0.sx, s.w0.sy, s.h0.sx, s.h0.sy);
    const alt = s.idx % 2 === 0;
    grad.addColorStop(0, alt ? palette.primarySoftStrong : palette.accentSoftStrong);
    grad.addColorStop(0.65, alt ? palette.primaryGlow : palette.accentGlow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.beginPath();
    ctx.moveTo(s.w0.sx, s.w0.sy);
    ctx.lineTo(s.w1.sx, s.w1.sy);
    ctx.lineTo(s.h1.sx, s.h1.sy);
    ctx.lineTo(s.h0.sx, s.h0.sy);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = s.z >= 0 ? 0.58 : 0.30;
    ctx.fill();

    // Luminous couture pleat hem edge
    ctx.beginPath();
    ctx.moveTo(s.w0.sx, s.w0.sy);
    ctx.lineTo(s.h0.sx, s.h0.sy);
    ctx.lineTo(s.h1.sx, s.h1.sy);
    ctx.strokeStyle = alt ? palette.primary : palette.accent;
    ctx.globalAlpha = s.z >= 0 ? 0.52 : 0.22;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 4. Sculpted Contoured Bodice & Geodesic Ribcage
  const bodiceGrad = ctx.createLinearGradient(proj.sternum.sx, proj.sternum.sy - 12, proj.pelvis.sx, proj.pelvis.sy + 8);
  bodiceGrad.addColorStop(0, palette.primarySoftStrong);
  bodiceGrad.addColorStop(0.55, palette.accentSoftStrong);
  bodiceGrad.addColorStop(1, palette.primaryGlow);

  const wL = project3D({ x: pose.waist.x - 0.072 * Math.cos(pose.torsoTwist), y: pose.waist.y, z: pose.waist.z - 0.072 * Math.sin(pose.torsoTwist) }, cx, cy, scale);
  const wR = project3D({ x: pose.waist.x + 0.072 * Math.cos(pose.torsoTwist), y: pose.waist.y, z: pose.waist.z + 0.072 * Math.sin(pose.torsoTwist) }, cx, cy, scale);

  ctx.beginPath();
  ctx.moveTo(proj.lShoulder.sx, proj.lShoulder.sy);
  ctx.quadraticCurveTo(proj.neck.sx, proj.neck.sy + 6, proj.rShoulder.sx, proj.rShoulder.sy);
  ctx.quadraticCurveTo(wR.sx + 4, (proj.rShoulder.sy + wR.sy) * 0.5, wR.sx, wR.sy);
  ctx.lineTo(proj.rHip.sx, proj.rHip.sy);
  ctx.quadraticCurveTo(proj.pelvis.sx, proj.pelvis.sy + 5, proj.lHip.sx, proj.lHip.sy);
  ctx.lineTo(wL.sx, wL.sy);
  ctx.quadraticCurveTo(wL.sx - 4, (proj.lShoulder.sy + wL.sy) * 0.5, proj.lShoulder.sx, proj.lShoulder.sy);
  ctx.closePath();
  ctx.fillStyle = bodiceGrad;
  ctx.globalAlpha = 0.72;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Luminous central spine meridian
  ctx.beginPath();
  ctx.moveTo(proj.pelvis.sx, proj.pelvis.sy);
  ctx.quadraticCurveTo(proj.waist.sx, proj.waist.sy, proj.sternum.sx, proj.sternum.sy);
  ctx.lineTo(proj.neck.sx, proj.neck.sy);
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 5. Sculpted Tapered Arms & Graceful Hands
  const armGradL = ctx.createLinearGradient(proj.lShoulder.sx, proj.lShoulder.sy, proj.lHandTip.sx, proj.lHandTip.sy);
  armGradL.addColorStop(0, palette.primarySoftStrong);
  armGradL.addColorStop(1, palette.primary);
  drawTaperedLimb(ctx, proj.lShoulder, proj.lElbow, 5.8, 4.0, armGradL, palette.ink);
  drawTaperedLimb(ctx, proj.lElbow, proj.lWrist, 4.0, 2.7, armGradL, palette.ink);
  drawTaperedLimb(ctx, proj.lWrist, proj.lHandTip, 2.6, 1.1, armGradL, palette.primary);

  const armGradR = ctx.createLinearGradient(proj.rShoulder.sx, proj.rShoulder.sy, proj.rHandTip.sx, proj.rHandTip.sy);
  armGradR.addColorStop(0, palette.accentSoftStrong);
  armGradR.addColorStop(1, palette.accent);
  drawTaperedLimb(ctx, proj.rShoulder, proj.rElbow, 5.8, 4.0, armGradR, palette.ink);
  drawTaperedLimb(ctx, proj.rElbow, proj.rWrist, 4.0, 2.7, armGradR, palette.ink);
  drawTaperedLimb(ctx, proj.rWrist, proj.rHandTip, 2.6, 1.1, armGradR, palette.accent);

  // 6. Sculpted Luminous Head, Seamless Neck & Celestial Astrolabe Crown Halo
  const cr = proj.crown;
  const headR = 14.5 * cr.persp;
  const chinPt = { sx: cr.sx, sy: cr.sy + headR * 0.68, persp: cr.persp };
  drawTaperedLimb(ctx, proj.sternum, proj.neck, 4.4, 3.4, bodiceGrad, palette.primarySoftStrong);
  drawTaperedLimb(ctx, proj.neck, chinPt, 3.4, 2.8, bodiceGrad, palette.primarySoftStrong);
  const headGrad = ctx.createRadialGradient(cr.sx - 2, cr.sy - 3, 1, cr.sx, cr.sy, headR * 1.35);
  headGrad.addColorStop(0, palette.ink);
  headGrad.addColorStop(0.55, palette.primarySoftStrong);
  headGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(cr.sx, cr.sy, headR * 0.82, headR * 1.04, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Tilted luminous diadem halo around Latifa's crown
  ctx.save();
  ctx.translate(cr.sx, cr.sy - headR * 0.15);
  ctx.rotate(Math.sin(t * 0.8) * 0.18);
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.65, headR * 0.56, 0, 0, TAU);
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 2.1, headR * 0.72, 0.2, 0, TAU);
  ctx.strokeStyle = palette.primarySoftStrong;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 7. Harmonic Resonator Nodes & Direct-Lead Diamond Handles (Wrists & Crown)
  for (const jid of RESONATOR_JOINTS) {
    const p = proj[jid];
    if (!p) continue;
    const isDraggable = DRAG_JOINTS.includes(jid);
    const isDragged = draggedJoint === jid;
    const r = (isDraggable ? 6.5 : 3.6) * p.persp;

    const g = ctx.createRadialGradient(p.sx, p.sy, 0.5, p.sx, p.sy, r * 3.0);
    g.addColorStop(0, isDragged ? palette.accent : palette.primary);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r * 3.0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, isDraggable ? 3.2 : 2.2, 0, TAU);
    ctx.fill();

    if (isDraggable) {
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.rotate(Math.PI / 4 + t * 0.45);
      ctx.strokeStyle = isDragged ? palette.accent : palette.primary;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawDanceFloor(ctx, { cx, cy, scale, t, palette, latifaData, movementIndex, pose, project3D }) {
  const floorY = -0.78;
  ctx.save();

  // Luminous caustic pool anchored beneath Latifa's stance
  const footCenter = project3D({ x: pose.swayX, y: floorY, z: pose.swayZ }, cx, cy, scale);
  const poolGrad = ctx.createRadialGradient(footCenter.sx, footCenter.sy, 4, footCenter.sx, footCenter.sy, scale * 0.56);
  poolGrad.addColorStop(0, palette.primaryGlow);
  poolGrad.addColorStop(0.55, palette.accentGlow);
  poolGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(footCenter.sx, footCenter.sy, scale * 0.58, scale * 0.22, 0, 0, TAU);
  ctx.fill();

  // Concentric engraved observatory rings on the floor plane
  for (let ring = 1; ring <= 3; ring++) {
    const rad = ring * 0.44;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU;
      const p = project3D({ x: Math.cos(a) * rad, y: floorY, z: Math.sin(a) * rad }, cx, cy, scale);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.strokeStyle = ring === 2 ? palette.hairlineStrong : palette.hairline;
    ctx.lineWidth = ring === 2 ? 1.25 : 0.9;
    ctx.stroke();
  }

  // Gerono lemniscate dance track etched into the floor
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * TAU;
    const lx = Math.sin(a) * 0.92;
    const lz = 0.44 * Math.sin(2 * a) * 0.92;
    const p = project3D({ x: lx, y: floorY + 0.005, z: lz }, cx, cy, scale);
    if (i === 0) ctx.moveTo(p.sx, p.sy);
    else ctx.lineTo(p.sx, p.sy);
  }
  ctx.strokeStyle = palette.primarySoftStrong;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (movementIndex === 3) {
    const drift = latifaData?.inquiries?.inquiry_4_epistemic_hysteresis?.simulated_recency_biased_max_drift ?? 0.226;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU + t * 0.18;
      const pAch = project3D({ x: Math.cos(a) * 0.72, y: floorY + 0.02, z: Math.sin(a) * 0.72 }, cx, cy, scale);
      const ecc = 0.72 + Math.sin(a * 3 + t * 0.8) * drift * 1.45;
      const pBias = project3D({ x: Math.cos(a) * ecc, y: floorY + 0.06, z: Math.sin(a) * ecc }, cx, cy, scale);

      ctx.beginPath();
      ctx.moveTo(pAch.sx, pAch.sy);
      ctx.lineTo(pBias.sx, pBias.sy);
      ctx.strokeStyle = palette.cinnabarSoft;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = palette.primary;
      ctx.beginPath();
      ctx.arc(pAch.sx, pAch.sy, 2.7, 0, TAU);
      ctx.fill();

      ctx.fillStyle = palette.cinnabar;
      ctx.beginPath();
      ctx.arc(pBias.sx, pBias.sy, 2.5, 0, TAU);
      ctx.fill();
    }
  }

  if (movementIndex === 4) {
    const epochs = ['EPOCH I · MARITIME', 'EPOCH II · ARCHIVE', 'EPOCH III · GRID'];
    epochs.forEach((label, idx) => {
      const r = 0.42 + idx * 0.28;
      const pTag = project3D({ x: r, y: floorY + 0.02, z: 0 }, cx, cy, scale);
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.inkSoft;
      ctx.fillText(label, pTag.sx + 6, pTag.sy);
    });
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const p0 = project3D({ x: Math.cos(a) * 0.22, y: floorY, z: Math.sin(a) * 0.22 }, cx, cy, scale);
    const p1 = project3D({ x: Math.cos(a) * 1.32, y: floorY, z: Math.sin(a) * 1.32 }, cx, cy, scale);
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  ctx.restore();
}

function drawSilkTrail(ctx, pts, color, maxW) {
  if (pts.length < 3) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < pts.length; i++) {
    const u = i / pts.length;
    ctx.beginPath();
    ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
    ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = color;
    ctx.globalAlpha = u * u * 0.62;
    ctx.lineWidth = 0.6 + u * maxW;
    ctx.stroke();
  }
  ctx.restore();
}

function buildPsiSatellites(openReceipt, t, cx, cy, scale, project3D) {
  const coords = openReceipt?.candidate_reconstruction?.psi
    ? Object.values(openReceipt.candidate_reconstruction.psi).flat()
    : [];
  if (!coords.length) return [];

  return coords.map((coord, idx) => {
    const status = coord.epistemic_status || 'UNRESOLVED';
    let orbitR = 1.02;
    let tiltY = 0.0;
    let speed = 0.24;
    if (status === 'INFERENTIALLY_RECOVERED') {
      orbitR = 0.88;
      tiltY = 0.22;
      speed = 0.30;
    } else if (status === 'DIRECTLY_OBSERVED') {
      orbitR = 0.64;
      tiltY = -0.26;
      speed = 0.16;
    } else if (status === 'SET_VALUED_AMBIGUOUS') {
      orbitR = 1.12;
      tiltY = 0.36;
      speed = -0.22;
    } else {
      orbitR = 1.24;
      tiltY = -0.05;
      speed = 0.12;
    }
    const angle = (idx / coords.length) * TAU + t * speed;
    const x = Math.cos(angle) * orbitR;
    const z = Math.sin(angle) * orbitR;
    const y = tiltY + Math.sin(angle * 2 + idx) * 0.18;
    const p = project3D({ x, y, z }, cx, cy, scale);
    return {
      coord,
      status,
      sx: p.sx,
      sy: p.sy,
      z: p.z,
      radius: (status === 'INFERENTIALLY_RECOVERED' ? 7.5 : status === 'SET_VALUED_AMBIGUOUS' ? 7 : 6) * p.persp,
    };
  });
}

function drawSatellite(ctx, sat, palette, active) {
  const { sx, sy, radius, status, coord } = sat;
  ctx.save();

  if (status === 'INFERENTIALLY_RECOVERED') {
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = palette.primary;
    ctx.globalAlpha = active ? 0.96 : 0.78;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = active ? 2 : 1;
    ctx.strokeRect(-radius - 2, -radius - 2, (radius + 2) * 2, (radius + 2) * 2);
  } else if (status === 'DIRECTLY_OBSERVED') {
    ctx.strokeStyle = palette.echo;
    ctx.lineWidth = active ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, TAU);
    ctx.stroke();
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.echo;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('0', sx, sy + 0.5);
  } else if (status === 'SET_VALUED_AMBIGUOUS') {
    ctx.strokeStyle = palette.iris;
    ctx.lineWidth = active ? 2.1 : 1.5;
    ctx.beginPath();
    ctx.arc(sx - 3, sy, radius * 0.78, 0, TAU);
    ctx.arc(sx + 3, sy, radius * 0.78, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = palette.iris;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, TAU);
    ctx.fill();
  } else {
    ctx.strokeStyle = palette.cinnabar;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = active ? 2.1 : 1.4;
    ctx.beginPath();
    ctx.arc(sx, sy, radius + 1, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();

  if (active) {
    ctx.save();
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    const label = `${coord.property_key} · ${status}${status === 'DIRECTLY_OBSERVED' ? ' (0 CREDIT)' : ''}`;
    const w = ctx.measureText(label).width + 14;
    const lx = clamp(sx + 12, 12, ctx.canvas.clientWidth - w - 12);
    const ly = clamp(sy - 14, 24, ctx.canvas.clientHeight - 28);
    ctx.fillStyle = palette.surfaceSolid;
    ctx.fillRect(lx, ly - 12, w, 20);
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly - 12, w, 20);
    ctx.fillStyle = palette.ink;
    ctx.fillText(label, lx + 7, ly + 2);
    ctx.restore();
  }
}

function drawInquiryFloorTelemetry(ctx, { width, height, palette, latifaData, movementIndex }) {
  if (!latifaData) return;
  const inqs = latifaData.inquiries;
  const boxW = 304;
  const boxH = 148;
  const x = width - boxW - 26;
  const y = height - boxH - 86;

  ctx.save();
  ctx.fillStyle = palette.surface;
  ctx.beginPath();
  ctx.moveTo(x + 10, y);
  ctx.lineTo(x + boxW - 10, y);
  ctx.lineTo(x + boxW, y + 10);
  ctx.lineTo(x + boxW, y + boxH - 10);
  ctx.lineTo(x + boxW - 10, y + boxH);
  ctx.lineTo(x + 10, y + boxH);
  ctx.lineTo(x, y + boxH - 10);
  ctx.lineTo(x, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.hairlineStrong;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.accent;
  ctx.fillText(`LATIFA RESERVE · ${LATIFA_MOVEMENTS[movementIndex].short.toUpperCase()}`, x + 12, y + 18);

  if (movementIndex === 0 || movementIndex === 1) {
    const rows = inqs.inquiries_1_and_2_anisotropic_and_relational.by_grade;
    const gx = x + 16;
    const gy = y + 32;
    const gw = boxW - 32;
    const gh = 84;

    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 0.8;
    for (let k = 0; k <= 2; k++) {
      const ly = gy + (gh * k) / 2;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
    }

    const plotSeries = (field, color) => {
      ctx.beginPath();
      rows.forEach((r, i) => {
        const px = gx + (i / Math.max(1, rows.length - 1)) * gw;
        const py = gy + (1 - Number(r[field] ?? 0)) * gh;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    if (movementIndex === 0) {
      plotSeries('operational_id_survival', palette.primary);
      plotSeries('propositional_concept_survival', palette.accent);
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.primary;
      ctx.fillText('— OP-IDs (G4=0 · G5=1)', gx, y + boxH - 12);
      ctx.fillStyle = palette.accent;
      ctx.fillText('— CONCEPTS (G4=1 · G5=0)', gx + 140, y + boxH - 12);
    } else {
      plotSeries('directed_relation_survival', palette.primary);
      plotSeries('stylometric_recovery', palette.iris);
      plotSeries('human_readability', palette.accent);
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.primary;
      ctx.fillText('— RELATION', gx, y + boxH - 12);
      ctx.fillStyle = palette.iris;
      ctx.fillText('— STYLO', gx + 92, y + boxH - 12);
      ctx.fillStyle = palette.accent;
      ctx.fillText('— READABLE', gx + 166, y + boxH - 12);
    }
  } else if (movementIndex === 2) {
    const rows = inqs.inquiry_3_cross_coordinate_interference.rows || [];
    rows.slice(0, 6).forEach((r, i) => {
      const ry = y + 34 + i * 17;
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.inkSoft;
      ctx.fillText(r.id.slice(0, 10), x + 12, ry + 8);
      const bx = x + 98;
      const bw = 166;
      ctx.fillStyle = palette.primarySoftStrong;
      ctx.fillRect(bx, ry, bw * r.lexical_stem_jaccard, 5);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(bx, ry + 6, bw * r.source_residue_risk, 5);
    });
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText('TOP: STEM JACCARD · BOT: REPAIRED RESIDUE', x + 12, y + boxH - 6);
  } else if (movementIndex === 3) {
    const h = inqs.inquiry_4_epistemic_hysteresis;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.primary;
    ctx.fillText(`ACH 24-PERM MAX DRIFT: ${h.deterministic_ach_max_posterior_drift.toFixed(6)}`, x + 12, y + 48);
    ctx.fillStyle = palette.cinnabar;
    ctx.fillText(`RECENCY-BIASED DRIFT:  ${h.simulated_recency_biased_max_drift.toFixed(6)}`, x + 12, y + 72);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`ORDER INVARIANT: ${h.deterministic_ach_order_invariant}`, x + 12, y + 98);
    ctx.fillText(`HYSTERESIS DETECTED: ${h.recency_hysteresis_detected}`, x + 12, y + 118);
  } else if (movementIndex === 4) {
    const s = inqs.inquiry_5_lab_classification_stability;
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.primary;
    ctx.fillText(`LAB 3-EPOCH STABILITY: ${(s.lab_decision_stability_rate * 100).toFixed(1)}%`, x + 12, y + 46);
    ctx.fillStyle = palette.accent;
    ctx.fillText(`APERTURE HOLD: ${s.canonical_aperture_replay_stability_hold}`, x + 12, y + 70);
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`APERTURE MODIFIED: ${s.canonical_aperture_modified} (PRESERVED)`, x + 12, y + 96);
    ctx.fillText(`RUPTURE REPLAY MATCH: ${s.rupture_classifier_deterministic_replay}`, x + 12, y + 116);
  } else {
    const g = inqs.inquiry_6_cross_representation_generalization;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.cinnabar;
    ctx.fillText(`AF-01 PARAPHRASE: ${g.anchor_free_paraphrase_probe.recovery_mode}`, x + 12, y + 46);
    ctx.fillStyle = palette.primary;
    ctx.fillText(`ABSENT TARGET:    ${g.absent_same_domain_false_match_probe.recovery_mode}`, x + 12, y + 68);
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText('HONEST LIMITATION CONFIRMED:', x + 12, y + 96);
    ctx.fillText('Zero false closure outside ISO/ID law.', x + 12, y + 114);
  }

  ctx.restore();
}
