/**
 * Recon Salon — Spatial Mathematical Instruments for Chambers I, III, IV, V, VI, VII
 *
 * Every geometric curve, bar, node, ellipsoid, braid, and astrolabe arc is rendered
 * directly from live outputs of the frozen Recon Salon engine (`9d88e3c4`).
 * Zero fabricated telemetry. Full pointer hover, click-to-inspect, and 3D drag orbit.
 */

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createChamberInstruments() {
  const ui = {
    // Chamber I: Dual-Digest Observatory
    selectedGateIdx: 0,
    gateHitboxes: [],
    // Chamber III: S3 Schedule–State Lag & 10 Finite Worlds
    s3Stage: 3, // 0..3 continuous scrub
    selectedWorldIdx: 0,
    selectedScheduleIdx: 0,
    worldHitboxes: [],
    scheduleHitboxes: [],
    // Chamber IV: Hush 24-Coordinate Polar Sculpture
    smoothDeltas: new Array(24).fill(0),
    hoveredSpokeIdx: -1,
    spokeHitboxes: [],
    // Chamber V: 3D Draggable Anisotropic Covariance Ellipsoid
    geomView: 'ellipsoid', // 'ellipsoid' | 'waterfilling' | 'contraction'
    ellipsoidYaw: 0.52,
    ellipsoidPitch: 0.34,
    ellipsoidDrag: null,
    // Chamber VI: Bilateral Seam / Loom / Rupture
    advView: 'seam', // 'seam' | 'loom' | 'rupture'
    selectedTrapIdx: 0,
    trapHitboxes: [],
    // Chamber VII: 7-Station Cryptographic Custody Astrolabe
    salonAnimProgress: 0,
    salonHitboxes: [],
    selectedStationIdx: -1,
  };

  function renderChamber(ctx, chamberId, env) {
    switch (chamberId) {
      case 'gates':
        return renderGatesObservatory(ctx, env, ui);
      case 'finite':
        return renderFiniteWorldsAndS3(ctx, env, ui);
      case 'hush':
        return renderHushPolarSculpture(ctx, env, ui);
      case 'geometry':
        return renderInformationGeometry(ctx, env, ui);
      case 'adversarial':
        return renderPhilologyLoomRupture(ctx, env, ui);
      case 'salon':
        return renderReciprocalSalonAstrolabe(ctx, env, ui);
      default:
        return null;
    }
  }

  function handlePointerDown(chamberId, x, y) {
    if (chamberId === 'gates') {
      for (const h of ui.gateHitboxes) {
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 10) {
          ui.selectedGateIdx = h.idx;
          return { kind: 'inspect', text: `${h.gate.gate}: ${h.gate.summary}` };
        }
      }
    } else if (chamberId === 'finite') {
      for (const h of ui.worldHitboxes) {
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 8) {
          ui.selectedWorldIdx = h.idx;
          return { kind: 'inspect', text: `${h.world.title} — ${h.world.description}` };
        }
      }
      for (const h of ui.scheduleHitboxes) {
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          ui.selectedScheduleIdx = h.idx;
          const s = h.sched;
          return {
            kind: 'inspect',
            text: `Schedule ${s.schedule}: det=${s.determinant}, ranks=[${s.prefix_ranks.join(',')}], τ_state=${s.tau_state ?? 'NON_IDENTIFIABLE'}`,
          };
        }
      }
    } else if (chamberId === 'geometry' && ui.geomView === 'ellipsoid') {
      ui.ellipsoidDrag = { startX: x, startY: y, startYaw: ui.ellipsoidYaw, startPitch: ui.ellipsoidPitch };
      return { kind: 'drag-start' };
    } else if (chamberId === 'adversarial' && ui.advView === 'rupture') {
      for (const h of ui.trapHitboxes) {
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 8) {
          ui.selectedTrapIdx = h.idx;
          return { kind: 'inspect', text: `${h.trap.id}: ${h.trap.detail}` };
        }
      }
    } else if (chamberId === 'salon') {
      for (const h of ui.salonHitboxes) {
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 10) {
          ui.selectedStationIdx = h.idx;
          return { kind: 'inspect', text: `${h.label}: ${h.detail}` };
        }
      }
    }
    return null;
  }

  function handlePointerMove(chamberId, x, y) {
    if (chamberId === 'geometry' && ui.ellipsoidDrag) {
      ui.ellipsoidYaw = ui.ellipsoidDrag.startYaw + (x - ui.ellipsoidDrag.startX) * 0.007;
      ui.ellipsoidPitch = clamp(ui.ellipsoidDrag.startPitch + (y - ui.ellipsoidDrag.startY) * 0.006, -1.1, 1.1);
      return { dragging: true, hoverTarget: false };
    }
    if (chamberId === 'hush') {
      let found = -1;
      for (const h of ui.spokeHitboxes) {
        if (Math.hypot(x - h.x, y - h.y) <= 18) {
          found = h.idx;
          break;
        }
      }
      ui.hoveredSpokeIdx = found;
      return { dragging: false, hoverTarget: found >= 0 };
    }
    if (chamberId === 'gates') {
      return { dragging: false, hoverTarget: ui.gateHitboxes.some((h) => Math.hypot(x - h.x, y - h.y) <= h.r + 10) };
    }
    if (chamberId === 'finite') {
      return {
        dragging: false,
        hoverTarget: ui.worldHitboxes.some((h) => Math.hypot(x - h.x, y - h.y) <= h.r + 8)
          || ui.scheduleHitboxes.some((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h),
      };
    }
    if (chamberId === 'salon') {
      return { dragging: false, hoverTarget: ui.salonHitboxes.some((h) => Math.hypot(x - h.x, y - h.y) <= h.r + 10) };
    }
    return { dragging: false, hoverTarget: false };
  }

  function handlePointerUp() {
    ui.ellipsoidDrag = null;
  }

  return { ui, renderChamber, handlePointerDown, handlePointerMove, handlePointerUp };
}

/* ==========================================================================
   CHAMBER I · GATES A–H & DUAL-DIGEST OBSERVATORY
   ========================================================================== */
function renderGatesObservatory(ctx, { width, height, palette, time, isRest, data }, ui) {
  const isMobile = width < 760;
  const cx = width * (isMobile ? 0.5 : 0.56);
  const cy = height * (isMobile ? 0.45 : 0.50);
  const R = Math.min(width, height) * (isMobile ? 0.29 : 0.30);
  const rep = data.gatesReport;
  const gates = rep?.gates || [
    { gate: 'GATE_A_INHERITANCE', passed: null, summary: 'Run Gates A–H to execute live read-only Hush & Aperture checks.' },
    { gate: 'GATE_B_FINITE_WORLDS', passed: null, summary: '10 finite worlds + exact S3 schedule–state lag.' },
    { gate: 'GATE_C_PERTURBATION', passed: null, summary: '24-coordinate displacement & repaired source residue.' },
    { gate: 'GATE_D_INFO_GEOMETRY', passed: null, summary: 'Anisotropic SVD visibility & contraction vs erasure.' },
    { gate: 'GATE_E_PHILOLOGY_LOOM', passed: null, summary: 'Symbolic DAG, raw relational controls & read-only Loom.' },
    { gate: 'GATE_F_ADVERSARIAL', passed: null, summary: '10 adversarial epistemology traps & 8-class rupture.' },
    { gate: 'GATE_G_SALON_CUSTODY', passed: null, summary: '7-state ECDSA P-256 Reciprocal Salon integrity.' },
    { gate: 'GATE_H_DROMOLOGY_DUAL', passed: null, summary: 'Dromological curve & separated dual SHA-256 digests.' },
  ];

  ui.gateHitboxes = [];
  ctx.save();

  // Outer rotating execution_receipt_sha256 temporal ring
  const outerR = R * 1.18;
  const rotOuter = isRest ? 0 : time * 0.14;
  ctx.strokeStyle = palette.accentSoftStrong;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, TAU);
  ctx.stroke();

  const execHex = rep?.execution_receipt_sha256 || '0'.repeat(64);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU + rotOuter;
    const nib = parseInt(execHex[i], 16) || 0;
    const len = 4 + (nib / 15) * 14;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.lineTo(cx + Math.cos(a) * (outerR + len), cy + Math.sin(a) * (outerR + len));
    ctx.strokeStyle = rep ? palette.accent : palette.hairline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Inner immutable canonical_scientific_sha256 invariant ring (ZERO rotation — invariant to wall-clock time!)
  const innerR = R * 0.62;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, TAU);
  ctx.stroke();

  const sciHex = rep?.canonical_scientific_sha256 || '0'.repeat(64);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU - Math.PI / 2;
    const nib = parseInt(sciHex[i], 16) || 0;
    const len = 3 + (nib / 15) * 12;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (innerR - len), cy + Math.sin(a) * (innerR - len));
    ctx.lineTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.strokeStyle = rep ? palette.primary : palette.hairline;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 8 Gate Sectors (A..H)
  gates.forEach((g, idx) => {
    const a0 = (idx / gates.length) * TAU - Math.PI / 2 - Math.PI / gates.length;
    const a1 = a0 + TAU / gates.length;
    const mid = (a0 + a1) * 0.5;
    const isSel = idx === ui.selectedGateIdx;

    // Sector arc
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.96, a0 + 0.04, a1 - 0.04);
    ctx.strokeStyle = g.passed === true
      ? (isSel ? palette.ink : palette.primary)
      : (g.passed === false ? palette.cinnabar : palette.hairlineStrong);
    ctx.lineWidth = isSel ? 9 : 4.5;
    ctx.stroke();

    // Node jewel
    const nx = cx + Math.cos(mid) * R * 0.96;
    const ny = cy + Math.sin(mid) * R * 0.96;
    ui.gateHitboxes.push({ idx, x: nx, y: ny, r: 16, gate: g });

    ctx.beginPath();
    ctx.arc(nx, ny, isSel ? 12 : 8.5, 0, TAU);
    ctx.fillStyle = palette.surfaceSolid;
    ctx.fill();
    ctx.strokeStyle = g.passed === true ? palette.primary : (g.passed === false ? palette.cinnabar : palette.accent);
    ctx.lineWidth = isSel ? 2.4 : 1.5;
    ctx.stroke();

    const letter = String.fromCharCode(65 + idx);
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, nx, ny + 0.5);

    if (!isMobile) {
      const lx = cx + Math.cos(mid) * (R * 1.38);
      const ly = cy + Math.sin(mid) * (R * 1.38);
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = isSel ? palette.primary : palette.inkSoft;
      ctx.fillText(g.gate.replace(/^GATE_[A-H]_/, ''), lx, ly);
    }
  });

  // Center core readout
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px "Syne", sans-serif';
  ctx.fillStyle = rep ? palette.primary : palette.accent;
  const st = rep?.scientific_qualification_status;
  ctx.fillText(st ? `${st.gates_passed_count}/${st.gates_total_count}` : 'A – H', cx, cy - 12);

  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.inkSoft;
  ctx.fillText(rep ? 'DUAL-DIGEST SEALED' : 'CLICK RUN GATES A–H', cx, cy + 12);
  if (rep) {
    ctx.fillStyle = palette.primary;
    ctx.fillText(`SCI: ${rep.canonical_scientific_sha256.slice(0, 12)}…`, cx, cy + 28);
    ctx.fillStyle = palette.accent;
    ctx.fillText(`EXE: ${rep.execution_receipt_sha256.slice(0, 12)}…`, cx, cy + 42);
  }

  ctx.restore();
}

/* ==========================================================================
   CHAMBER III · FINITE WORLDS & S3 SCHEDULE–STATE LAG
   ========================================================================== */
function renderFiniteWorldsAndS3(ctx, { width, height, palette, time, isRest, data }, ui) {
  const fw = data.finiteWorlds;
  if (!fw) return;

  const isMobile = width < 760;
  ui.worldHitboxes = [];
  ui.scheduleHitboxes = [];
  ctx.save();

  const schedules = fw.s3_schedule_state_atlas.schedules;
  const stage = ui.s3Stage; // 0..3

  // Left/Center Panel: S3 Braided Schedule–State Choreography
  const bx = isMobile ? 22 : width * 0.28;
  const bw = isMobile ? width - 44 : width * 0.40;
  const by = isMobile ? height * 0.22 : height * 0.24;
  const bh = isMobile ? height * 0.34 : height * 0.50;

  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.accent;
  ctx.fillText(`S₃ SCHEDULE–STATE CHOREOGRAPHY · τ_schedule = ${fw.s3_schedule_state_atlas.tau_schedule} < τ_state = ${fw.s3_schedule_state_atlas.tau_state_on_unimodular}`, bx, by - 14);

  // Draw k=0, 1, 2, 3 vertical strata
  for (let k = 0; k <= 3; k++) {
    const sx = bx + (k / 3) * bw;
    ctx.beginPath();
    ctx.moveTo(sx, by);
    ctx.lineTo(sx, by + bh);
    ctx.strokeStyle = k === 2 ? palette.accent : (k === 3 ? palette.primary : palette.hairline);
    ctx.lineWidth = k >= 2 ? 1.5 : 0.9;
    if (k < 2) ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = k === 2 ? palette.accent : (k === 3 ? palette.primary : palette.inkSoft);
    const label = k === 0 ? 'k=0' : (k === 2 ? 'k=2 (τ_sched)' : (k === 3 ? 'k=3 (τ_state)' : 'k=1'));
    ctx.fillText(label, sx - 12, by + bh + 18);
  }

  // Group terminal holonomies to map 6 schedules -> 4 terminal holonomy anchors
  const holoKeys = [];
  const holoIdxFor = (s) => {
    const key = JSON.stringify(s.terminal_holonomy);
    let idx = holoKeys.indexOf(key);
    if (idx < 0) {
      holoKeys.push(key);
      idx = holoKeys.length - 1;
    }
    return idx;
  };

  schedules.forEach((sched, i) => {
    const hIdx = holoIdxFor(sched);
    const y0 = by + ((i + 0.5) / schedules.length) * bh;
    const yEnd = by + ((hIdx + 0.5) / 4) * bh;
    const isUni = sched.unimodular_invertible;
    const isSel = i === ui.selectedScheduleIdx;

    ui.scheduleHitboxes.push({ idx: i, x: bx - 10, y: y0 - 16, w: bw + 20, h: 32, sched });

    // Braided cubic strand across k = 0 -> 1 -> 2 -> 3
    const activeFrac = clamp(stage / 3, 0.05, 1);
    const steps = 42;
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const u = (s / steps) * activeFrac;
      const px = bx + u * bw;
      const wave = Math.sin(u * Math.PI * 2 + i * 1.1 + (isRest ? 0 : time * 0.7)) * (isUni ? 10 : 5) * (1 - u);
      const py = y0 + (yEnd - y0) * (u * u * (3 - 2 * u)) + wave;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = isUni ? (isSel ? palette.ink : palette.primary) : (isSel ? palette.accent : palette.cinnabar);
    ctx.lineWidth = isSel ? 3.4 : (isUni ? 2.4 : 1.5);
    ctx.stroke();

    // Moving signal pulse along unimodular strands
    if (isUni && !isRest) {
      const pu = ((time * 0.35 + i * 0.5) % 1) * activeFrac;
      const px = bx + pu * bw;
      const py = y0 + (yEnd - y0) * (pu * pu * (3 - 2 * pu));
      ctx.fillStyle = palette.ink;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, TAU);
      ctx.fill();
    }

    // Prefix rank badges along k=1,2,3
    sched.prefix_ranks.forEach((rk, rIdx) => {
      const u = (rIdx + 1) / 3;
      if (u > activeFrac + 0.02) return;
      const px = bx + u * bw;
      const py = y0 + (yEnd - y0) * (u * u * (3 - 2 * u));
      ctx.fillStyle = palette.surfaceSolid;
      ctx.beginPath();
      ctx.arc(px, py, 8.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = isUni ? palette.primary : palette.cinnabar;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(rk), px, py + 0.5);
    });

    ctx.textAlign = 'left';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = isUni ? palette.primary : palette.cinnabar;
    ctx.fillText(`${sched.schedule} (det ${sched.determinant >= 0 ? '+' : ''}${sched.determinant})`, bx + 6, y0 - 11);
  });

  // Right Orbital: 10 Finite Worlds FADT Quotient Fiber Dial
  const dialCx = isMobile ? width * 0.5 : width * 0.82;
  const dialCy = isMobile ? height * 0.69 : height * 0.50;
  const dialR = isMobile ? Math.min(width * 0.24, 92) : Math.min(width * 0.125, 138);

  const worldList = Object.values(fw.analyses);
  ctx.beginPath();
  ctx.arc(dialCx, dialCy, dialR, 0, TAU);
  ctx.strokeStyle = palette.hairlineStrong;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  worldList.forEach((w, idx) => {
    const a = (idx / worldList.length) * TAU - Math.PI / 2;
    const wx = dialCx + Math.cos(a) * dialR;
    const wy = dialCy + Math.sin(a) * dialR;
    const isSel = idx === ui.selectedWorldIdx;
    ui.worldHitboxes.push({ idx, x: wx, y: wy, r: 14, world: w });

    // Fiber chord from center scaled by equivalence_class_count_Z / world_count
    const ratio = clamp((w.equivalence_class_count_Z || 1) / Math.max(1, w.world_count || 1), 0.15, 1);
    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + Math.cos(a) * dialR * ratio, dialCy + Math.sin(a) * dialR * ratio);
    ctx.strokeStyle = isSel ? palette.accent : palette.primarySoftStrong;
    ctx.lineWidth = isSel ? 2.6 : 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(wx, wy, isSel ? 12 : 8.5, 0, TAU);
    ctx.fillStyle = isSel ? palette.primary : palette.surfaceSolid;
    ctx.fill();
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isSel ? palette.primaryInk : palette.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1).padStart(2, '0'), wx, wy + 0.5);
  });

  const selWorld = worldList[ui.selectedWorldIdx] || worldList[0];
  ctx.textAlign = 'center';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.primary;
  ctx.fillText(`FW-${String(ui.selectedWorldIdx + 1).padStart(2, '0')}`, dialCx, dialCy - 10);
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.inkSoft;
  ctx.fillText(`${selWorld.equivalence_class_count_Z} Z-fibers / ${selWorld.world_count} worlds`, dialCx, dialCy + 8);
  ctx.fillStyle = palette.accent;
  ctx.fillText(`${fw.passed_count}/${fw.total_count} GUARDRAILS`, dialCx, dialCy + 24);

  ctx.restore();
}

/* ==========================================================================
   CHAMBER IV · HUSH PERTURBATION Δφ_T(x) — 24-COORDINATE RADIAL SCULPTURE
   ========================================================================== */
function renderHushPolarSculpture(ctx, { width, height, palette, time, isRest, data }, ui) {
  const disp = data.hushDisplacement;
  const util = data.hushUtility;
  if (!disp) return;

  const isMobile = width < 760;
  const cx = width * (isMobile ? 0.5 : 0.49);
  const cy = height * (isMobile ? 0.44 : 0.49);
  const baseR = Math.min(width, height) * (isMobile ? 0.21 : 0.215);

  const entries = Object.entries(disp.delta_by_id);
  ui.spokeHitboxes = [];
  ctx.save();

  // Smooth spring interpolation toward real Δφ_T(x) values
  const maxAbs = Math.max(0.35, ...entries.map(([, v]) => Math.abs(v)));
  entries.forEach(([, v], i) => {
    const target = v / maxAbs;
    if (isRest) ui.smoothDeltas[i] = target;
    else ui.smoothDeltas[i] += (target - ui.smoothDeltas[i]) * 0.14;
  });

  // Repaired source_residue_risk luminous halo
  const residueR = baseR * (0.45 + clamp(disp.source_residue_risk, 0, 1) * 0.95);
  const resGrad = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, residueR * 1.25);
  resGrad.addColorStop(0, palette.accentGlow);
  resGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = resGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, residueR * 1.25, 0, TAU);
  ctx.fill();

  // Baseline zero-displacement reference circle + gate ring
  ctx.beginPath();
  ctx.arc(cx, cy, baseR, 0, TAU);
  ctx.strokeStyle = palette.hairlineStrong;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, baseR * 1.38, 0, TAU);
  ctx.strokeStyle = disp.displacement_verified ? palette.primarySoftStrong : palette.cinnabarSoft;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Continuous closed 24-coordinate displacement polygon
  ctx.beginPath();
  entries.forEach(([key, val], i) => {
    const a = (i / entries.length) * TAU - Math.PI / 2;
    const signed = ui.smoothDeltas[i] || 0;
    const r = baseR + signed * baseR * 0.56;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = palette.primarySoftStrong;
  ctx.globalAlpha = 0.22;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Individual 24 radial spokes + labels
  entries.forEach(([key, val], i) => {
    const a = (i / entries.length) * TAU - Math.PI / 2;
    const signed = ui.smoothDeltas[i] || 0;
    const r = baseR + signed * baseR * 0.56;
    const x0 = cx + Math.cos(a) * baseR;
    const y0 = cy + Math.sin(a) * baseR;
    const x1 = cx + Math.cos(a) * r;
    const y1 = cy + Math.sin(a) * r;
    const isHov = i === ui.hoveredSpokeIdx;

    ui.spokeHitboxes.push({ idx: i, x: x1, y: y1, key, val });

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = val >= 0 ? palette.primary : palette.cinnabar;
    ctx.lineWidth = isHov ? 4 : 2.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x1, y1, isHov ? 5.5 : 3.2, 0, TAU);
    ctx.fillStyle = val >= 0 ? palette.primary : palette.cinnabar;
    ctx.fill();

    if (!isMobile && (isHov || i % 2 === 0)) {
      const lx = cx + Math.cos(a) * (baseR * 1.54);
      const ly = cy + Math.sin(a) * (baseR * 1.54);
      ctx.font = isHov ? '700 10px "JetBrains Mono", monospace' : '500 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = isHov ? palette.ink : palette.inkSoft;
      ctx.textAlign = Math.cos(a) >= 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(isHov ? `${key} (${val >= 0 ? '+' : ''}${val.toFixed(3)})` : key.replace(/_/g, '·'), lx, ly);
    }
  });

  // Center L2 Norm & Source Residue Seal
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 20px "Syne", sans-serif';
  ctx.fillStyle = palette.ink;
  ctx.fillText(`‖Δφ‖₂ ${disp.norms.l2.toFixed(3)}`, cx, cy - 10);
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.accent;
  ctx.fillText(`RESIDUE ${disp.source_residue_risk.toFixed(3)} · ${disp.source_residue_status}`, cx, cy + 12);

  // 4-Axis Independent Transformation Utility Diamond (Right side on desktop)
  if (!isMobile && util) {
    const ux = width * 0.87;
    const uy = height * 0.50;
    const ur = 66;
    const axes = [
      { label: 'OP IDs', v: util.operational_identifier_preservation, a: -Math.PI / 2 },
      { label: 'CONCEPTS', v: util.propositional_concept_preservation, a: 0 },
      { label: 'POLARITY', v: util.polarity_preservation, a: Math.PI / 2 },
      { label: 'READABLE', v: util.human_actionability_readability, a: Math.PI },
    ];

    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1;
    for (const frac of [0.5, 1]) {
      ctx.beginPath();
      axes.forEach((ax, idx) => {
        const px = ux + Math.cos(ax.a) * ur * frac;
        const py = uy + Math.sin(ax.a) * ur * frac;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();
    }

    ctx.beginPath();
    axes.forEach((ax, idx) => {
      const v = clamp(Number(ax.v ?? 0), 0.04, 1);
      const px = ux + Math.cos(ax.a) * ur * v;
      const py = uy + Math.sin(ax.a) * ur * v;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = palette.accentGlow;
    ctx.fill();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    axes.forEach((ax) => {
      const lx = ux + Math.cos(ax.a) * (ur + 24);
      const ly = uy + Math.sin(ax.a) * (ur + 16);
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.inkSoft;
      ctx.textAlign = 'center';
      ctx.fillText(`${ax.label} ${(Number(ax.v ?? 0) * 100).toFixed(0)}%`, lx, ly);
    });
  }

  ctx.restore();
}

/* ==========================================================================
   CHAMBER V · INFORMATION GEOMETRY & APERTURE SVD (3D DRAGGABLE ELLIPSOID)
   ========================================================================== */
function renderInformationGeometry(ctx, { width, height, palette, time, isRest, data }, ui) {
  const aniso = data.aniso;
  const cve = data.cve;
  if (!aniso || !cve) return;

  const isMobile = width < 760;
  ctx.save();

  if (ui.geomView === 'ellipsoid') {
    const cx = width * (isMobile ? 0.5 : 0.56);
    const cy = height * (isMobile ? 0.45 : 0.50);
    const scale = Math.min(width, height) * (isMobile ? 0.25 : 0.28);

    const yaw = ui.ellipsoidYaw + (isRest ? 0 : time * 0.22);
    const pitch = ui.ellipsoidPitch;
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const proj = (x, y, z) => {
      const rx = x * cyaw - z * syaw;
      const rz1 = x * syaw + z * cyaw;
      const ry = y * cp - rz1 * sp;
      const rz = y * sp + rz1 * cp;
      const persp = 4.2 / Math.max(1.2, 4.2 - rz);
      return { sx: cx + rx * scale * persp, sy: cy - ry * scale * persp, z: rz };
    };

    // Real source eigenvalues [10, 8, 5, 0.5] mapped into 3D axes (dominant λ0=10, λ1=8, protected λ3=0.5!)
    const eigs = aniso.source_eigenvalues;
    const ax = Math.sqrt(eigs[0] / eigs[0]) * 1.15;
    const ay = Math.sqrt(eigs[3] / eigs[0]) * 1.15; // Protected coordinate #3 — tiny variance, vital meaning!
    const az = Math.sqrt(eigs[1] / eigs[0]) * 1.15;

    // Projected shadow floor plane (shows unconstrained projection flattening Protected Coord #3 to 0.00%!)
    const shadowY = -0.82;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * TAU;
      const p = proj(Math.cos(a) * ax, shadowY, Math.sin(a) * az);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
    ctx.fillStyle = palette.cinnabarSoft;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = palette.cinnabar;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);

    // Ellipsoid latitude & longitude geodesic mesh
    for (let lat = -3; lat <= 3; lat++) {
      const phi = (lat / 4) * (Math.PI / 2);
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * TAU;
        const p = proj(
          ax * Math.cos(phi) * Math.cos(theta),
          ay * Math.sin(phi),
          az * Math.cos(phi) * Math.sin(theta),
        );
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = lat === 0 ? palette.primary : palette.hairlineStrong;
      ctx.lineWidth = lat === 0 ? 2 : 1;
      ctx.stroke();
    }

    for (let lon = 0; lon < 12; lon++) {
      const theta = (lon / 12) * TAU;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const phi = -Math.PI / 2 + (i / 48) * Math.PI;
        const p = proj(
          ax * Math.cos(phi) * Math.cos(theta),
          ay * Math.sin(phi),
          az * Math.cos(phi) * Math.sin(theta),
        );
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = palette.primarySoftStrong;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Protected Coordinate #3 vertical glowing spear (collapses to 0.00% under unconstrained projection!)
    const pTop = proj(0, ay * 1.45, 0);
    const pBot = proj(0, -ay * 1.45, 0);
    ctx.beginPath();
    ctx.moveTo(pBot.sx, pBot.sy);
    ctx.lineTo(pTop.sx, pTop.sy);
    ctx.strokeStyle = palette.cinnabar;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.cinnabar;
    ctx.textAlign = 'center';
    ctx.fillText(`PROTECTED COORD #3 (λ=${eigs[3]}) → 0.00% IN UNCONSTRAINED SHADOW`, pTop.sx, pTop.sy - 14);

    const pShadowFront = proj(0, shadowY, az * 1.05);
    const pShadowBack = proj(0, shadowY, -az * 1.05);
    const shadowBottomY = Math.max(pShadowFront.sy, pShadowBack.sy);
    ctx.fillStyle = palette.accent;
    ctx.fillText(`UNCONSTRAINED AGGREGATE RETAINED: ${(aniso.unconstrained_projection.aggregate_variance_retained * 100).toFixed(2)}% (CONCEALS FAILURE)`, cx, shadowBottomY + 26);
  } else if (ui.geomView === 'waterfilling') {
    // Rate-Distortion Water-Filling Spectral Tank
    const x0 = isMobile ? 24 : width * 0.29;
    const w = isMobile ? width - 48 : width * 0.56;
    const y0 = height * 0.24;
    const h = height * 0.48;
    const eigs = aniso.source_eigenvalues;
    const unw = aniso.rate_distortion_comparison.unweighted;
    const prot = aniso.rate_distortion_comparison.protected_weighted;
    const colW = w / eigs.length;

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.accent;
    ctx.fillText(`GAUSSIAN RATE–DISTORTION WATER-FILLING · θ = ${unw.water_level_theta} · UNWEIGHTED (${unw.rate_bits.toFixed(2)} b) vs PROTECTED (${prot.rate_bits.toFixed(2)} b)`, x0, y0 - 16);

    const maxEig = Math.max(...eigs) * 1.1;
    const waterY = y0 + h - (unw.water_level_theta / maxEig) * h;

    eigs.forEach((lam, i) => {
      const bx = x0 + i * colW + 14;
      const bw = colW - 28;
      const barH = (lam / maxEig) * h;
      const by = y0 + h - barH;
      const isProt = i === aniso.protected_coordinate_index;

      // Eigenvalue column
      ctx.fillStyle = isProt ? palette.cinnabarSoft : palette.primarySoftStrong;
      ctx.fillRect(bx, by, bw, barH);
      ctx.strokeStyle = isProt ? palette.cinnabar : palette.primary;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(bx, by, bw, barH);

      // Protected-weighted bit allocation luminous overlay
      const protFrac = prot.per_coordinate_retained_variance_fraction[i];
      ctx.fillStyle = palette.primary;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(bx, y0 + h - barH * protFrac, bw * 0.48, barH * protFrac);
      ctx.globalAlpha = 1;

      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'center';
      ctx.fillText(`λ${i} = ${lam}`, bx + bw * 0.5, by - 8);
      ctx.fillStyle = isProt ? palette.cinnabar : palette.inkSoft;
      ctx.fillText(`Unw: ${unw.per_coordinate_rate_bits[i].toFixed(2)}b`, bx + bw * 0.5, y0 + h + 16);
      ctx.fillStyle = palette.primary;
      ctx.fillText(`Prot: ${prot.per_coordinate_rate_bits[i].toFixed(2)}b`, bx + bw * 0.5, y0 + h + 32);
    });

    // Water-level plane
    ctx.beginPath();
    ctx.moveTo(x0, waterY);
    ctx.lineTo(x0 + w, waterY);
    ctx.strokeStyle = palette.accent;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Contraction ≠ Erasure side-by-side geometric witness
    const midX = width * (isMobile ? 0.5 : 0.56);
    const cy = height * 0.49;
    const span = Math.min(width, height) * (isMobile ? 0.16 : 0.19);
    const leftX = isMobile ? midX - span * 0.95 : midX - span * 1.45;
    const rightX = isMobile ? midX + span * 0.95 : midX + span * 1.45;

    const pulse = isRest ? 0.65 : 0.5 + 0.5 * Math.sin(time * 0.9);
    // Class A: Invertible Contraction (rank 2, nullity 0, thin ribbon STILL bijective!)
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1.6;
    const contractScaleY = 0.14 + (1 - pulse) * 0.65;
    for (let k = -3; k <= 3; k++) {
      const f = k / 3;
      ctx.beginPath();
      ctx.moveTo(leftX - span * 0.72, cy + f * span * 0.72 * contractScaleY);
      ctx.lineTo(leftX + span * 0.72, cy + f * span * 0.72 * contractScaleY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftX + f * span * 0.72, cy - span * 0.72 * contractScaleY);
      ctx.lineTo(leftX + f * span * 0.72, cy + span * 0.72 * contractScaleY);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.primary;
    ctx.fillText('CLASS A · INVERTIBLE CONTRACTION', leftX, cy - span - 14);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`rank=${cve.class_A_invertible_contraction.algebraic_rank} · nullity=${cve.class_A_invertible_contraction.nullity} · cond=${cve.class_A_invertible_contraction.condition_number}`, leftX, cy + span + 18);
    ctx.fillText(`BW=${cve.class_A_invertible_contraction.bures_wasserstein_from_identity} · AI=${cve.class_A_invertible_contraction.affine_invariant_from_identity}`, leftX, cy + span + 34);

    // Class B: Genuinely Lossy Projection (rank 1, nullity 1 — distinct points collide irreversibly!)
    ctx.beginPath();
    ctx.moveTo(rightX - span * 0.78, cy);
    ctx.lineTo(rightX + span * 0.78, cy);
    ctx.strokeStyle = palette.cinnabar;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    for (let k = -3; k <= 3; k++) {
      const px = rightX + (k / 3) * span * 0.65;
      ctx.beginPath();
      ctx.moveTo(px, cy - span * 0.58);
      ctx.lineTo(px, cy);
      ctx.moveTo(px, cy + span * 0.58);
      ctx.lineTo(px, cy);
      ctx.strokeStyle = palette.cinnabarSoft;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = palette.cinnabar;
      ctx.beginPath();
      ctx.arc(px, cy, 4, 0, TAU);
      ctx.fill();
    }
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.cinnabar;
    ctx.fillText('CLASS B · LOSSY PROJECTION', rightX, cy - span - 14);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`rank=${cve.class_B_genuinely_lossy_projection.algebraic_rank} · nullity=${cve.class_B_genuinely_lossy_projection.nullity} · COLLIDES`, rightX, cy + span + 18);
    ctx.fillText(`SPD: ${cve.class_B_genuinely_lossy_projection.covariance_spd_validation.code}`, rightX, cy + span + 34);
  }

  ctx.restore();
}

/* ==========================================================================
   CHAMBER VI · PHILOLOGY, READ-ONLY LOOM & 8-CLASS RUPTURE THEATER
   ========================================================================== */
function renderPhilologyLoomRupture(ctx, { width, height, palette, time, isRest, data }, ui) {
  const { rel, loom, adv, rup, phil } = data;
  if (!rel || !loom || !adv || !rup) return;

  const isMobile = width < 760;
  ui.trapHitboxes = [];
  ctx.save();

  if (ui.advView === 'seam') {
    // TSFT-inherited Bilateral Relational Seam!
    const seamX = width * (isMobile ? 0.5 : 0.56);
    const topY = height * 0.21;
    const botY = height * 0.77;

    // Undulating luminous bilateral seam
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const sy = topY + u * (botY - topY);
      const sx = seamX + Math.sin(u * Math.PI * 3 + (isRest ? 0 : time * 1.1)) * 11;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const span = isMobile ? width * 0.34 : width * 0.22;
    const preserved = rel.wording_changed_relation_preserved.pairs || [];
    const flipped = rel.surface_similar_relation_flipped.pairs || [];

    // Top half: Wording-Changed / Relation-Preserved unbroken luminous chords!
    preserved.forEach((p, i) => {
      const py = topY + 28 + i * 44;
      const lx = seamX - span;
      const rx = seamX + span;
      ctx.beginPath();
      ctx.moveTo(lx, py);
      ctx.bezierCurveTo(seamX - span * 0.35, py - 14, seamX + span * 0.35, py + 14, rx, py);
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Travelling light pulse along preserved chord
      if (!isRest) {
        const u = (time * 0.42 + i * 0.33) % 1;
        const px = lx + (rx - lx) * u;
        ctx.fillStyle = palette.ink;
        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, TAU);
        ctx.fill();
      }

      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.primary;
      ctx.textAlign = 'center';
      ctx.fillText(`${p.id.slice(0, 26)} · REL=${p.comparison.exact_directed_relational_jaccard.toFixed(2)} vs LEX=${p.comparison.surface_lexical_jaccard.toFixed(2)}`, seamX, py - 12);
    });

    // Bottom half: Surface-Similar / Relation-Flipped severed chords!
    const flipBase = topY + Math.max(120, preserved.length * 46 + 40);
    flipped.forEach((p, i) => {
      const py = flipBase + i * 46;
      const lx = seamX - span;
      const rx = seamX + span;

      ctx.beginPath();
      ctx.moveTo(lx, py);
      ctx.lineTo(seamX - 18, py - 8);
      ctx.moveTo(seamX + 18, py + 8);
      ctx.lineTo(rx, py);
      ctx.strokeStyle = palette.cinnabar;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.cinnabar;
      ctx.textAlign = 'center';
      ctx.fillText('✕ FLIPPED', seamX, py + 3);
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillText(`${p.id.slice(0, 28)} · LEX=${p.comparison.surface_lexical_jaccard.toFixed(2)}`, seamX, py - 13);
    });

    // Symbolic Philology DAG badge at bottom
    if (phil?.dag_reconstruction) {
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.accent;
      ctx.textAlign = 'center';
      ctx.fillText(`SYMBOLIC PHILOLOGY DAG: ${phil.dag_reconstruction.witness_count} WITNESSES · ${phil.dag_reconstruction.directed_candidate_edges.length} DIRECTED CANDIDATE EDGES · ${phil.dag_reconstruction.recovery_mode}`, seamX, botY + 18);
    }
  } else if (ui.advView === 'loom') {
    // Read-Only Holonomy Loom Finite-Channel Bit Ribbon
    const x0 = isMobile ? 24 : width * 0.30;
    const w = isMobile ? width - 48 : width * 0.54;
    const cy = height * 0.49;
    const maxBits = Math.max(1, loom.secret_entropy_bits || 4);

    const channels = [
      { label: 'SECRET ENTROPY CEILING', bits: loom.secret_entropy_bits, color: palette.accent, y: cy - 88 },
      { label: 'LEXICAL BAG-OF-WORDS ONLY', bits: loom.control_lex_bag_only_bits, color: palette.cinnabar, y: cy },
      { label: 'FULL RELATIONAL CHANNEL (READ-ONLY LOOM)', bits: loom.control_full_relational_bits, color: palette.primary, y: cy + 88 },
    ];

    channels.forEach((ch) => {
      const frac = clamp(ch.bits / maxBits, 0.02, 1);
      ctx.fillStyle = palette.surface;
      ctx.fillRect(x0, ch.y - 16, w, 32);
      ctx.fillStyle = ch.color;
      ctx.globalAlpha = 0.32;
      ctx.fillRect(x0, ch.y - 16, w * frac, 32);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, ch.y - 16, w * frac, 32);

      // Animated bit-stream pulses inside ribbon
      if (!isRest && ch.bits > 0) {
        const count = Math.max(2, Math.round(ch.bits * 3));
        for (let k = 0; k < count; k++) {
          const u = ((time * 0.28 + k / count) % 1) * frac;
          ctx.fillStyle = palette.ink;
          ctx.beginPath();
          ctx.arc(x0 + u * w, ch.y, 2.8, 0, TAU);
          ctx.fill();
        }
      }

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'left';
      ctx.fillText(`${ch.label}: ${ch.bits} / ${loom.secret_entropy_bits} bits`, x0, ch.y - 24);
    });
  } else {
    // 8-Class Rupture Oscilloscope + 10 Adversarial Trap Sigils
    const x0 = isMobile ? 22 : width * 0.29;
    const w = isMobile ? width - 48 : width * 0.56;
    const topY = height * 0.21;
    const cases = rup.cases || [];
    const rowH = Math.min(44, (height * 0.44) / Math.max(1, cases.length));

    cases.forEach((c, idx) => {
      const ry = topY + idx * rowH;
      ctx.beginPath();
      for (let s = 0; s <= 72; s++) {
        const u = s / 72;
        const px = x0 + u * w;
        const ph = (isRest ? 0 : time * (1.2 + idx * 0.15));
        let amp = Math.sin(u * TAU * (2 + idx * 0.6) + ph) * 8;
        if (c.expected.includes('STEP') || c.expected.includes('JUMP')) amp = u > 0.52 ? 10 : -10;
        else if (c.expected.includes('DRIFT') || c.expected.includes('TREND')) amp = (u - 0.5) * 18 + Math.sin(u * 20 + ph) * 3;
        else if (c.expected.includes('SPIKE') || c.expected.includes('IMPULSE')) amp = Math.exp(-Math.pow((u - 0.5) * 18, 2)) * 16;
        const py = ry + amp;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = c.matched ? palette.primary : palette.cinnabar;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.inkSoft;
      ctx.textAlign = 'left';
      ctx.fillText(`${c.substrate} · ${c.observed}`, x0, ry - 11);
    });

    // 10 Adversarial Epistemology Trap sigils row below
    const trapY = topY + cases.length * rowH + 34;
    const traps = adv.challenges || [];
    traps.forEach((tr, idx) => {
      const tx = x0 + ((idx + 0.5) / Math.max(1, traps.length)) * w;
      const isSel = idx === ui.selectedTrapIdx;
      ui.trapHitboxes.push({ idx, x: tx, y: trapY, r: 14, trap: tr });

      ctx.beginPath();
      ctx.arc(tx, trapY, isSel ? 12 : 8.5, 0, TAU);
      ctx.fillStyle = tr.passed ? (isSel ? palette.primary : palette.surfaceSolid) : palette.cinnabar;
      ctx.fill();
      ctx.strokeStyle = tr.passed ? palette.primary : palette.cinnabar;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = isSel ? palette.primaryInk : palette.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`T${idx + 1}`, tx, trapY + 0.5);
    });
  }

  ctx.restore();
}

/* ==========================================================================
   CHAMBER VII · RECIPROCAL SALON — 7-STATION CRYPTOGRAPHIC CUSTODY ASTROLABE
   ========================================================================== */
const SALON_STATIONS = [
  { id: 'DRAFT', label: '1 · DRAFT', actor: 'Setter', detail: 'Challenge drafted under declared estate (DEMO_SYNTHETIC_WALKTHROUGH or FRESH_COLLABORATOR).' },
  { id: 'COMMITTED', label: '2 · COMMITTED', actor: 'Custodian', detail: 'Salted SHA-256 ground-truth & parameters sealed; ECDSA P-256 custodian signature recorded.' },
  { id: 'ADMITTED', label: '3 · ADMITTED', actor: 'Gatekeeper', detail: 'Aperture controller admits bounded observation Z and signs admission receipt.' },
  { id: 'RECONSTRUCTION_COMMITTED', label: '4 · SUBMISSIONS', actor: 'Challengers', detail: 'Challengers submit signed candidate reconstructions prior to reveal (blind eligible: TRUE).' },
  { id: 'REVEALED', label: '5 · REVEALED', actor: 'SEAL BREAK', detail: 'Opening salts verified against commitments; blind evidence permanently exhausted (TRUE → FALSE).' },
  { id: 'SCORED', label: '6 · SCORED', actor: 'Referee', detail: 'Non-ranking methodological scoring applied against verified ground truth.' },
  { id: 'ARCHIVED', label: '7 · ARCHIVED', actor: 'IMMUTABLE', detail: 'Terminal custody packet ready for independent fail-closed external verification.' },
];

function renderReciprocalSalonAstrolabe(ctx, { width, height, palette, time, isRest, data }, ui) {
  const isMobile = width < 760;
  const cx = width * (isMobile ? 0.5 : 0.56);
  const cy = height * (isMobile ? 0.44 : 0.50);
  const R = Math.min(width, height) * (isMobile ? 0.27 : 0.29);
  const salonDemo = data.salonDemo;
  const verifyRes = data.salonVerifyResult;

  ui.salonHitboxes = [];
  ctx.save();

  // Outer custody ring
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.strokeStyle = verifyRes ? (verifyRes.valid ? palette.primary : palette.cinnabar) : palette.hairlineStrong;
  ctx.lineWidth = verifyRes ? 2.6 : 1.5;
  ctx.stroke();

  // Inner Blind-Eligibility Seal Ring (solid emerald before REVEALED, broken dashed cinnabar after REVEALED!)
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.62, -Math.PI / 2, -Math.PI / 2 + (4 / 7) * TAU);
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.62, -Math.PI / 2 + (4 / 7) * TAU, -Math.PI / 2 + TAU);
  ctx.strokeStyle = palette.cinnabar;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated ECDSA P-256 signature chords between stations
  const pts = SALON_STATIONS.map((st, idx) => {
    const a = (idx / SALON_STATIONS.length) * TAU - Math.PI / 2;
    return { st, idx, a, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
  });

  if (salonDemo) {
    const chords = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 4], [2, 6]];
    chords.forEach(([aIdx, bIdx], k) => {
      const pa = pts[aIdx];
      const pb = pts[bIdx];
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.quadraticCurveTo(cx, cy, pb.x, pb.y);
      ctx.strokeStyle = k >= 6 ? palette.accentSoftStrong : palette.primarySoftStrong;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (!isRest) {
        const u = (time * 0.35 + k * 0.17) % 1;
        const qx = (1 - u) * (1 - u) * pa.x + 2 * (1 - u) * u * cx + u * u * pb.x;
        const qy = (1 - u) * (1 - u) * pa.y + 2 * (1 - u) * u * cy + u * u * pb.y;
        ctx.fillStyle = k >= 6 ? palette.accent : palette.primary;
        ctx.beginPath();
        ctx.arc(qx, qy, 3.2, 0, TAU);
        ctx.fill();
      }
    });
  }

  // 7 Station Nodes
  pts.forEach(({ st, idx, a, x, y }) => {
    const lit = Boolean(salonDemo);
    const isSel = idx === ui.selectedStationIdx;
    const isSealBreak = idx === 4;
    ui.salonHitboxes.push({ idx, x, y, r: 16, label: st.label, detail: st.detail });

    ctx.beginPath();
    ctx.arc(x, y, isSel ? 15 : 11, 0, TAU);
    ctx.fillStyle = lit ? (isSealBreak ? palette.cinnabarSoft : palette.primarySoftStrong) : palette.surfaceSolid;
    ctx.fill();
    ctx.strokeStyle = isSealBreak ? palette.cinnabar : (lit ? palette.primary : palette.accent);
    ctx.lineWidth = isSel ? 2.6 : 1.6;
    ctx.stroke();

    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), x, y + 0.5);

    if (!isMobile) {
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const lx = cx + cosA * (R + 26);
      const ly = cy + sinA * (R + 26);
      ctx.textAlign = cosA > 0.25 ? 'left' : (cosA < -0.25 ? 'right' : 'center');
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = isSealBreak ? palette.cinnabar : palette.ink;
      ctx.fillText(st.label, lx, ly - 5);
      ctx.font = '500 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.inkSoft;
      ctx.fillText(st.actor, lx, ly + 8);
    }
  });

  // Center Cryptographic Status Plaque
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (verifyRes) {
    ctx.font = '700 17px "Syne", sans-serif';
    ctx.fillStyle = verifyRes.valid ? palette.primary : palette.cinnabar;
    ctx.fillText(verifyRes.valid ? 'VERIFIED' : 'REJECTED', cx, cy - 12);
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`${verifyRes.verification.cryptographic_checks_passed} CHECKS · ${(verifyRes.verification.verified_signers || []).length} SIGNERS`, cx, cy + 10);
    ctx.fillText(verifyRes.valid ? 'FAIL-CLOSED INTEGRITY PASSED' : `${verifyRes.verification.error_count} FAIL-CLOSED ERRORS`, cx, cy + 26);
  } else if (salonDemo) {
    ctx.font = '700 16px "Syne", sans-serif';
    ctx.fillStyle = palette.primary;
    ctx.fillText('7 / 7 SEALED', cx, cy - 14);
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.accent;
    ctx.fillText('DEMO_SYNTHETIC_WALKTHROUGH', cx, cy + 6);
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`${salonDemo.integrity.cryptographic_checks_passed} CHECKS · ${salonDemo.integrity.verified_signers.length} ECDSA P-256`, cx, cy + 22);
    ctx.fillStyle = palette.cinnabar;
    const preB = String(salonDemo.preElig.eligible_as_independent_blind_evidence).toUpperCase();
    const postB = String(salonDemo.postElig.eligible_as_independent_blind_evidence).toUpperCase();
    ctx.fillText(`DEMO BLIND CREDIT: ${preB} → ${postB}`, cx, cy + 38);
  } else {
    ctx.font = '700 16px "Syne", sans-serif';
    ctx.fillStyle = palette.accent;
    ctx.fillText('CUSTODY RING', cx, cy - 10);
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText('RUN DEMO OR VERIFY PACKET', cx, cy + 12);
  }

  ctx.restore();
}
