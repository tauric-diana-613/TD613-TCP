/**
 * ◆ V4 · THE ICOSAHEDRAL ASTRARIUM (`wildfield.same-floor.astrarium/v1`, `TSFT-23`)
 *
 * Futuristic cartographic navigation jewel for exploring 3D/6D icosahedral Cupola space:
 *   - Compact Jewel (default) + Expanded Cartographic Examination Sheet.
 *   - Live 12-vertex / 30-edge wireframe derived strictly from `B_PAR_RAW` (`cupola-6d.mjs`).
 *   - Live 5-fold / 3-fold / 2-fold symmetry alignment arcs & numeric angular deltas.
 *   - Displacement-proportional central orbital joystick with damped release arrest.
 *   - Interactive outer Roll ring (`Q/E` + drag), Zoom, Pan, Recenter, Trackball/Turntable.
 *   - 4 Saved Viewpoint slots + Return-to-Previous-Viewpoint navigation.
 *   - Explicitly separated `E⊥` Internal Mathematical Projection controls (`controller.setCupolaProjection`)
 *     never conflated with physical-space `E∥` camera orientation.
 */
import { getIcosahedralSymmetryAxes, measureSymmetryAlignment } from './camera-3d.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  return el;
}

function htmlEl(tag, opts = {}, ...children) {
  const el = document.createElement(tag);
  if (opts.className) el.className = opts.className;
  if (opts.textContent !== undefined) el.textContent = opts.textContent;
  if (opts.title) el.title = opts.title;
  if (opts.type) el.type = opts.type;
  if (opts.dataset) {
    for (const [k, v] of Object.entries(opts.dataset)) el.dataset[k] = String(v);
  }
  if (opts.attrs) {
    for (const [k, v] of Object.entries(opts.attrs)) el.setAttribute(k, String(v));
  }
  for (const ch of children) {
    if (typeof ch === 'string') el.appendChild(document.createTextNode(ch));
    else if (ch) el.appendChild(ch);
  }
  return el;
}

function arcPath(cx, cy, r, startDeg, sweepDeg) {
  const s = (startDeg - 90) * (Math.PI / 180);
  const clampedSweep = Math.max(4, Math.min(358, sweepDeg));
  const e = (startDeg + clampedSweep - 90) * (Math.PI / 180);
  const x0 = cx + r * Math.cos(s);
  const y0 = cy + r * Math.sin(s);
  const x1 = cx + r * Math.cos(e);
  const y1 = cy + r * Math.sin(e);
  const largeArc = clampedSweep > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

export function createIcosahedralAstrarium({
  mountEl,
  camera,
  controller,
  onCameraAction
} = {}) {
  if (!mountEl || !camera) return { sync: () => {}, dispose: () => {}, setExpanded: () => {}, getSavedViewpoints: () => [] };

  const axes = getIcosahedralSymmetryAxes();
  const savedSlots = [null, null, null, null];
  let expanded = false;
  let lastPaintSig = '';

  const wrap = htmlEl('aside', {
    className: 'astrarium-dock',
    attrs: { 'aria-label': 'Icosahedral Astrarium navigation instrument' }
  });

  // 1. Expanded Cartographic Examination Sheet (appears to the left of the compact jewel)
  const sheet = htmlEl('div', {
    className: 'astrarium-sheet',
    attrs: { role: 'region', 'aria-label': 'Astrarium Cartographic Controls', hidden: '' }
  });

  const sheetHeader = htmlEl('div', { className: 'astrarium-head' },
    htmlEl('span', { className: 'micro-label', textContent: 'Icosahedral Astrarium · E∥ Camera' }),
    htmlEl('button', {
      type: 'button',
      className: 'pill',
      textContent: 'Collapse ✕',
      dataset: { astrariumAct: 'collapse' },
      attrs: { 'aria-label': 'Collapse Astrarium panel' }
    })
  );

  const symReadout = htmlEl('div', { className: 'astrarium-sym-grid mono' });
  const c5Cell = htmlEl('div', { className: 'astrarium-sym-cell' }, htmlEl('span', { textContent: 'C5 Δ' }), htmlEl('strong', { textContent: '0°' }));
  const c3Cell = htmlEl('div', { className: 'astrarium-sym-cell' }, htmlEl('span', { textContent: 'C3 Δ' }), htmlEl('strong', { textContent: '0°' }));
  const c2Cell = htmlEl('div', { className: 'astrarium-sym-cell' }, htmlEl('span', { textContent: 'C2 Δ' }), htmlEl('strong', { textContent: '0°' }));
  const rollCell = htmlEl('div', { className: 'astrarium-sym-cell' }, htmlEl('span', { textContent: 'Roll / Zoom' }), htmlEl('strong', { textContent: '0° · 1.0×' }));
  symReadout.append(c5Cell, c3Cell, c2Cell, rollCell);

  const presetRow = htmlEl('div', { className: 'action-row' },
    ...[
      ['five_fold', '5-Fold'],
      ['three_fold', '3-Fold'],
      ['two_fold', '2-Fold'],
      ['oblique', 'Oblique'],
      ['underside', 'Underside'],
      ['stage', 'Stage']
    ].map(([id, lbl]) => htmlEl('button', {
      type: 'button',
      className: 'pill',
      textContent: lbl,
      dataset: { astrariumPreset: id }
    }))
  );

  const modeBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: 'Trackball', dataset: { astrariumAct: 'orbitMode' }, attrs: { 'aria-pressed': 'false' } });
  const driftBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: 'Ambient Drift', dataset: { astrariumAct: 'toggleDrift' }, attrs: { 'aria-pressed': 'true' } });
  const returnPrevBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: '↩ Return', dataset: { astrariumAct: 'returnPrev' }, title: 'Return to previous viewpoint' });

  const flightRow = htmlEl('div', { className: 'action-row' },
    modeBtn,
    driftBtn,
    htmlEl('button', { type: 'button', className: 'pill', textContent: 'Roll −', dataset: { astrariumAct: 'rollLeft' }, title: 'Roll counter-clockwise (Q)' }),
    htmlEl('button', { type: 'button', className: 'pill', textContent: 'Roll +', dataset: { astrariumAct: 'rollRight' }, title: 'Roll clockwise (E)' }),
    htmlEl('button', { type: 'button', className: 'pill', textContent: 'Zoom −', dataset: { astrariumAct: 'zoomOut' } }),
    htmlEl('button', { type: 'button', className: 'pill', textContent: 'Zoom +', dataset: { astrariumAct: 'zoomIn' } }),
    htmlEl('button', { type: 'button', className: 'pill', textContent: 'Recenter', dataset: { astrariumAct: 'recenter' } })
  );

  const panRow = htmlEl('div', { className: 'action-row', attrs: { style: 'justify-content:space-between' } },
    htmlEl('span', { className: 'mono micro-sub', textContent: 'Pan E∥' }),
    htmlEl('div', { style: '', className: 'action-row' },
      htmlEl('button', { type: 'button', className: 'pill', textContent: '←', dataset: { astrariumPan: 'left' }, attrs: { 'aria-label': 'Pan left' } }),
      htmlEl('button', { type: 'button', className: 'pill', textContent: '↑', dataset: { astrariumPan: 'up' }, attrs: { 'aria-label': 'Pan up' } }),
      htmlEl('button', { type: 'button', className: 'pill', textContent: '↓', dataset: { astrariumPan: 'down' }, attrs: { 'aria-label': 'Pan down' } }),
      htmlEl('button', { type: 'button', className: 'pill', textContent: '→', dataset: { astrariumPan: 'right' }, attrs: { 'aria-label': 'Pan right' } })
    )
  );

  const saveHeader = htmlEl('div', { className: 'action-row', attrs: { style: 'justify-content:space-between' } },
    htmlEl('span', { className: 'mono micro-sub', textContent: 'Saved Viewpoints' }),
    htmlEl('div', { className: 'action-row' },
      htmlEl('button', { type: 'button', className: 'pill pill-gold', textContent: '+ Save View', dataset: { astrariumAct: 'saveSlot' } }),
      returnPrevBtn
    )
  );
  const slotRow = htmlEl('div', { className: 'action-row' });
  const slotBtns = savedSlots.map((_, idx) => htmlEl('button', {
    type: 'button',
    className: 'pill mono',
    textContent: `V${idx + 1} · Empty`,
    dataset: { astrariumSlot: String(idx) }
  }));
  slotRow.append(...slotBtns);

  // Separated Internal Projection (E⊥) section inside expanded Astrarium (`TSFT-23`)
  const perpSection = htmlEl('div', { className: 'astrarium-perp-section' });
  const perpHead = htmlEl('div', { className: 'action-row', attrs: { style: 'justify-content:space-between' } },
    htmlEl('span', { className: 'micro-label text-teal', textContent: 'Internal Projection (E⊥) ≠ Camera' }),
    htmlEl('span', { className: 'mono micro-sub', textContent: '' })
  );
  const perpDigestEl = perpHead.lastChild;

  const mkSlider = (label, key, min, max, step, val) => {
    const inp = htmlEl('input', {
      type: 'range',
      dataset: { astPerp: key },
      attrs: { min, max, step, value: val }
    });
    const valSpan = htmlEl('span', { className: 'mono', textContent: Number(val).toFixed(2) });
    const row = htmlEl('label', { className: 'cupola-slider-lbl mono' },
      htmlEl('span', { textContent: label }),
      inp,
      valSpan
    );
    return { row, inp, valSpan };
  };

  const w1S = mkSlider('w₁', 'w1', '-1.4', '1.4', '0.02', '0.06');
  const w2S = mkSlider('w₂', 'w2', '-1.4', '1.4', '0.02', '-0.04');
  const w3S = mkSlider('w₃', 'w3', '-1.4', '1.4', '0.02', '0.03');
  const wrS = mkSlider('W', 'radius', '0.6', '1.8', '0.02', '1.24');

  const perpModeRow = htmlEl('div', { className: 'action-row' });
  const coupledAstBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: 'Coupled to Floor', dataset: { astPerpAct: 'coupled' }, attrs: { 'aria-pressed': 'false' } });
  const sphereAstBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: 'Sphere', dataset: { astPerpKind: 'SPHERE' }, attrs: { 'aria-pressed': 'true' } });
  const boxAstBtn = htmlEl('button', { type: 'button', className: 'pill', textContent: 'Custody Box', dataset: { astPerpKind: 'BOX' }, attrs: { 'aria-pressed': 'false' } });
  perpModeRow.append(coupledAstBtn, sphereAstBtn, boxAstBtn);

  const perpSliders = htmlEl('div', { className: 'cupola-sliders' }, w1S.row, w2S.row, w3S.row, wrS.row);
  perpSection.append(perpHead, perpModeRow, perpSliders);

  sheet.append(sheetHeader, symReadout, presetRow, flightRow, panRow, saveHeader, slotRow, perpSection);

  // 2. Compact Tactile SVG Jewel
  const jewelCard = htmlEl('div', { className: 'astrarium-jewel-card' });
  const roseWrap = htmlEl('div', { className: 'astrarium-rose-wrap' });
  const svg = svgEl('svg', {
    viewBox: '0 0 132 132',
    width: '132',
    height: '132',
    class: 'astrarium-svg',
    role: 'application',
    tabindex: '0',
    'aria-roledescription': 'orbital joystick and icosahedral orientation jewel',
    'aria-label': 'Icosahedral Astrarium: drag center orb to orbit continuously, drag outer rim to roll, arrow keys to steer, 5/3/2/u for symmetry presets'
  });

  // Outer roll ring + tick marks every 15 deg (pentagonal 72 deg major ticks)
  svg.appendChild(svgEl('circle', { cx: 66, cy: 66, r: 61, class: 'ast-outer-bezel' }));
  const ticksGroup = svgEl('g', { class: 'ast-roll-ticks' });
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg - 90) * (Math.PI / 180);
    const major = deg % 72 === 0;
    const r0 = major ? 54.5 : 57.5;
    const r1 = 61;
    ticksGroup.appendChild(svgEl('line', {
      x1: (66 + r0 * Math.cos(rad)).toFixed(2),
      y1: (66 + r0 * Math.sin(rad)).toFixed(2),
      x2: (66 + r1 * Math.cos(rad)).toFixed(2),
      y2: (66 + r1 * Math.sin(rad)).toFixed(2),
      class: major ? 'ast-tick-major' : 'ast-tick-minor'
    }));
  }
  svg.appendChild(ticksGroup);

  const rollMarker = svgEl('polygon', { points: '66,3 69,9 63,9', class: 'ast-roll-marker' });
  svg.appendChild(rollMarker);

  // Concentric live symmetry alignment arcs (5-Fold, 3-Fold, 2-Fold)
  const arcC5 = svgEl('path', { d: arcPath(66, 66, 50, 0, 45), class: 'ast-arc ast-arc-c5' });
  const arcC3 = svgEl('path', { d: arcPath(66, 66, 45, 120, 45), class: 'ast-arc ast-arc-c3' });
  const arcC2 = svgEl('path', { d: arcPath(66, 66, 40, 240, 45), class: 'ast-arc ast-arc-c2' });
  svg.append(arcC5, arcC3, arcC2);

  // Inner well + live rotating B_PAR_RAW icosahedral wireframe
  svg.appendChild(svgEl('circle', { cx: 66, cy: 66, r: 34, class: 'ast-well' }));
  const icoBackGroup = svgEl('g', { class: 'ast-ico-back' });
  const icoFrontGroup = svgEl('g', { class: 'ast-ico-front' });
  const backLines = axes.edges30.map(() => svgEl('line', { class: 'ast-edge-back' }));
  const frontLines = axes.edges30.map(() => svgEl('line', { class: 'ast-edge-front' }));
  icoBackGroup.append(...backLines);
  icoFrontGroup.append(...frontLines);
  const icoPoleDot = svgEl('circle', { cx: 66, cy: 66, r: 2.3, class: 'ast-pole-dot' });
  svg.append(icoBackGroup, icoFrontGroup, icoPoleDot);

  // Central tactile joystick puck + deflection tether
  const joyTether = svgEl('line', { x1: 66, y1: 66, x2: 66, y2: 66, class: 'ast-joy-tether' });
  const joyPuck = svgEl('circle', { cx: 66, cy: 66, r: 8.5, class: 'ast-joy-puck' });
  const joyCore = svgEl('circle', { cx: 66, cy: 66, r: 2.8, class: 'ast-joy-core' });
  svg.append(joyTether, joyPuck, joyCore);

  // TSFT-55: compact side controls fit the existing card's unused gutters.
  const shuffleBtn = htmlEl('button', {
    type: 'button', className: 'ast-side-button ast-shuffle',
    dataset: { astrariumAct: 'shuffleOrientation' }, title: 'Roll the Astrarium to a new viewpoint',
    attrs: { 'aria-label': 'Shuffle Astrarium camera orientation' }
  }, htmlEl('span', { className: 'foundry-shuffle-glyph', attrs: { 'aria-hidden': 'true' } },
    ...Array.from({ length: 4 }, () => htmlEl('span', { className: 'foundry-shuffle-stratum', textContent: '𝌋‌' }))));
  const compactZoom = htmlEl('div', { className: 'ast-compact-zoom', attrs: { role: 'group', 'aria-label': 'Astrarium zoom' } },
    htmlEl('button', { type: 'button', className: 'ast-side-button', textContent: '+', dataset: { astrariumAct: 'zoomIn' }, title: 'Zoom in', attrs: { 'aria-label': 'Zoom in' } }),
    htmlEl('button', { type: 'button', className: 'ast-side-button', textContent: '−', dataset: { astrariumAct: 'zoomOut' }, title: 'Zoom out', attrs: { 'aria-label': 'Zoom out' } }));
  roseWrap.append(shuffleBtn, svg, compactZoom);

  const symStatus = htmlEl('div', { className: 'astrarium-status mono' },
    htmlEl('span', { className: 'ast-slot ast-slot-dom', textContent: 'OBLIQUE' }),
    htmlEl('span', { className: 'ast-slot-sep', textContent: '·' }),
    htmlEl('span', { className: 'ast-slot ast-slot-ang', textContent: '0.0°' }),
    htmlEl('span', { className: 'ast-slot-sep', textContent: '·' }),
    htmlEl('span', { className: 'ast-slot ast-slot-hemi', textContent: 'UPPER' })
  );
  const compactBar = htmlEl('div', { className: 'astrarium-compact-bar' },
    htmlEl('button', { type: 'button', className: 'pill ast-mini-btn', textContent: '5f', dataset: { astrariumPreset: 'five_fold' }, title: 'Align exact 5-fold icosahedral axis' }),
    htmlEl('button', { type: 'button', className: 'pill ast-mini-btn', textContent: '3f', dataset: { astrariumPreset: 'three_fold' }, title: 'Align exact 3-fold face normal' }),
    htmlEl('button', { type: 'button', className: 'pill ast-mini-btn', textContent: '2f', dataset: { astrariumPreset: 'two_fold' }, title: 'Align exact 2-fold edge axis' }),
    htmlEl('button', { type: 'button', className: 'pill ast-mini-btn', textContent: '↓', dataset: { astrariumPreset: 'underside' }, title: 'Explore underside of Cupola' }),
    htmlEl('button', { type: 'button', className: 'pill ast-mini-btn', textContent: '⤢', dataset: { astrariumAct: 'toggleExpand' }, title: 'Expand Icosahedral Astrarium controls', attrs: { 'aria-expanded': 'false' } })
  );
  const expandBtn = compactBar.lastChild;

  jewelCard.append(roseWrap, symStatus, compactBar);
  wrap.append(sheet, jewelCard);
  mountEl.appendChild(wrap);

  const notifyAction = () => {
    if (typeof onCameraAction === 'function') onCameraAction(camera);
    sync(controller?.state);
  };

  function setExpanded(next) {
    expanded = Boolean(next);
    sheet.hidden = !expanded;
    expandBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    expandBtn.textContent = expanded ? '✕' : '⤢';
  }

  function updateSlotLabels() {
    slotBtns.forEach((btn, idx) => {
      const s = savedSlots[idx];
      const label=s ? `V${idx + 1} · ${s.tag}` : `V${idx + 1} · Empty`;if(btn.textContent!==label)btn.textContent=label;
      btn.classList.toggle('is-saved', Boolean(s));
    });
    returnPrevBtn.disabled = !camera.hasPreviousViewpoint();
  }

  function updatePuckVisual(dxNorm, dyNorm, active) {
    const px = 66 + dxNorm * 24;
    const py = 66 + dyNorm * 24;
    joyPuck.setAttribute('cx', px.toFixed(2));
    joyPuck.setAttribute('cy', py.toFixed(2));
    joyCore.setAttribute('cx', px.toFixed(2));
    joyCore.setAttribute('cy', py.toFixed(2));
    joyTether.setAttribute('x2', px.toFixed(2));
    joyTether.setAttribute('y2', py.toFixed(2));
    svg.classList.toggle('is-active', Boolean(active));
  }

  // Pointer interaction on the Astrarium jewel: inner well = continuous joystick velocity, outer rim = screen roll
  let dragMode = null; // 'joy' | 'roll'
  let dragPointerId = null;
  let lastRollAngle = 0;

  const clientToSvgCoords = (ev) => {
    const rect = svg.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 132;
    const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 132;
    return { x, y, dx: x - 66, dy: y - 66 };
  };

  const onSvgPointerDown = (ev) => {
    if (ev.button > 1) return;
    ev.preventDefault();
    const { dx, dy } = clientToSvgCoords(ev);
    const dist = Math.hypot(dx, dy);
    dragPointerId = ev.pointerId;
    try { svg.setPointerCapture(ev.pointerId); } catch {}
    camera.markManual();

    if (dist >= 37) {
      dragMode = 'roll';
      lastRollAngle = Math.atan2(dy, dx);
      svg.classList.add('is-rolling');
    } else {
      dragMode = 'joy';
      updateJoystickFromOffset(dx, dy);
    }
  };

  function updateJoystickFromOffset(dx, dy) {
    const maxR = 26;
    const rawR = Math.hypot(dx, dy);
    const clampedR = Math.min(maxR, rawR);
    const nx = rawR > 1e-4 ? (dx / rawR) * (clampedR / maxR) : 0;
    const ny = rawR > 1e-4 ? (dy / rawR) * (clampedR / maxR) : 0;
    const mag = Math.hypot(nx, ny);
    // Smooth nonlinear velocity: gentle precision near center, brisk flight at edge
    const speedGain = mag > 0.02 ? (0.38 + 1.38 * mag) : 0;
    camera.setJoystickVelocity(nx * speedGain, ny * speedGain);
    updatePuckVisual(nx, ny, mag > 0.02);
    notifyAction();
  }

  const onSvgPointerMove = (ev) => {
    if (ev.pointerId !== dragPointerId || !dragMode) return;
    const { dx, dy } = clientToSvgCoords(ev);
    if (dragMode === 'joy') {
      updateJoystickFromOffset(dx, dy);
    } else if (dragMode === 'roll') {
      const ang = Math.atan2(dy, dx);
      let delta = ang - lastRollAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      lastRollAngle = ang;
      camera.applyRoll(-delta);
      notifyAction();
    }
  };

  const releaseDrag = (ev) => {
    if (ev.pointerId !== dragPointerId) return;
    if (dragMode === 'joy') {
      camera.setJoystickVelocity(0, 0);
      updatePuckVisual(0, 0, false);
    }
    svg.classList.remove('is-rolling');
    dragMode = null;
    dragPointerId = null;
    try { if (svg.hasPointerCapture(ev.pointerId)) svg.releasePointerCapture(ev.pointerId); } catch {}
    notifyAction();
  };

  const onSvgKeyDown = (ev) => {
    const stepRot = 0.055;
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
    } else if (ev.key === 'q' || ev.key === 'Q') {
      camera.applyRoll(-0.22);
    } else if (ev.key === 'e' || ev.key === 'E') {
      camera.applyRoll(0.22);
    } else if (ev.key === '+' || ev.key === '=') {
      camera.nudgeZoom(1.14);
    } else if (ev.key === '-' || ev.key === '_') {
      camera.nudgeZoom(0.88);
    } else if (ev.key === 'Home') {
      camera.recenter({ zoom: controller?.state?.cupolaFocus ? 1.54 : 1.0, durationSec: 0.35 });
    } else if (ev.key === '5') {
      camera.applyPreset('five_fold', { pivotZ: controller?.state?.cupolaFocus ? 5.2 : 0 });
    } else if (ev.key === '3') {
      camera.applyPreset('three_fold', { pivotZ: controller?.state?.cupolaFocus ? 5.2 : 0 });
    } else if (ev.key === '2') {
      camera.applyPreset('two_fold', { pivotZ: controller?.state?.cupolaFocus ? 5.2 : 0 });
    } else if (ev.key === 'u' || ev.key === 'U') {
      camera.applyPreset('underside', { pivotZ: controller?.state?.cupolaFocus ? 5.2 : 0 });
    } else {
      handled = false;
    }
    if (handled) {
      ev.preventDefault();
      notifyAction();
    }
  };

  svg.addEventListener('pointerdown', onSvgPointerDown);
  svg.addEventListener('pointermove', onSvgPointerMove);
  svg.addEventListener('pointerup', releaseDrag);
  svg.addEventListener('pointercancel', releaseDrag);
  svg.addEventListener('lostpointercapture', releaseDrag);
  svg.addEventListener('keydown', onSvgKeyDown);

  let nextSaveIdx = 0;
  wrap.addEventListener('click', (ev) => {
    const presetBtn = ev.target.closest('[data-astrarium-preset]');
    if (presetBtn) {
      const pName = presetBtn.dataset.astrariumPreset;
      camera.applyPreset(pName, {
        pivotZ: controller?.state?.cupolaFocus ? 5.2 : 0,
        durationSec: 0.44
      });
      notifyAction();
      return;
    }
    const actBtn = ev.target.closest('[data-astrarium-act]');
    if (actBtn) {
      const act = actBtn.dataset.astrariumAct;
      if (act === 'toggleExpand') setExpanded(!expanded);
      else if (act === 'collapse') setExpanded(false);
      else if (act === 'orbitMode') camera.setOrbitMode(camera.getState().orbitMode === 'TURNTABLE' ? 'TRACKBALL' : 'TURNTABLE');
      else if (act === 'toggleDrift') camera.setAmbientDrift(!camera.ambientDrift);
      else if (act === 'rollLeft') camera.applyRoll(-Math.PI / 12);
      else if (act === 'rollRight') camera.applyRoll(Math.PI / 12);
      else if (act === 'shuffleOrientation') {
        // The wireframe and exhibition share this actual camera quaternion.
        // While ambient time is held or reduced, apply the orientation immediately.
        const clock = controller?.state?.clock;
        const still = clock?.reducedMotion || clock?.snapshot()?.ambient_frozen || !controller?.state?.layers?.tilt3d;
        if (!dragMode) camera.shuffleOrientation({ durationSec: still ? 0 : 0.65 });
      }
      else if (act === 'zoomIn') camera.nudgeZoom(1.16);
      else if (act === 'zoomOut') camera.nudgeZoom(0.86);
      else if (act === 'recenter') camera.recenter({ zoom: controller?.state?.cupolaFocus ? 1.54 : 1.0, durationSec: 0.34 });
      else if (act === 'saveSlot') {
        const idx = savedSlots.findIndex((s) => s === null);
        const slot = idx >= 0 ? idx : (nextSaveIdx++ % savedSlots.length);
        const sym = camera.getState().symmetry;
        const vp = camera.captureViewpoint(`V${slot + 1}`);
        savedSlots[slot] = { ...vp, tag: sym.dominant === 'OBLIQUE' ? sym.hemisphere.slice(0, 3) : sym.dominant };
        updateSlotLabels();
      } else if (act === 'returnPrev') {
        camera.returnToPreviousViewpoint({ durationSec: 0.46 });
      }
      notifyAction();
      return;
    }
    const panBtn = ev.target.closest('[data-astrarium-pan]');
    if (panBtn) {
      const dir = panBtn.dataset.astrariumPan;
      if (dir === 'left') camera.addPan(-0.06, 0);
      else if (dir === 'right') camera.addPan(0.06, 0);
      else if (dir === 'up') camera.addPan(0, -0.06);
      else if (dir === 'down') camera.addPan(0, 0.06);
      notifyAction();
      return;
    }
    const slotBtn = ev.target.closest('[data-astrarium-slot]');
    if (slotBtn) {
      const idx = Number(slotBtn.dataset.astrariumSlot);
      const vp = savedSlots[idx];
      if (vp) {
        camera.restoreViewpoint(vp, { durationSec: 0.46 });
        notifyAction();
      } else {
        const sym = camera.getState().symmetry;
        const captured = camera.captureViewpoint(`V${idx + 1}`);
        savedSlots[idx] = { ...captured, tag: sym.dominant === 'OBLIQUE' ? sym.hemisphere.slice(0, 3) : sym.dominant };
        updateSlotLabels();
      }
      return;
    }
    const perpKindBtn = ev.target.closest('[data-ast-perp-kind]');
    if (perpKindBtn && controller) {
      controller.setCupolaProjection({ windowKind: perpKindBtn.dataset.astPerpKind });
      return;
    }
    const perpAct = ev.target.closest('[data-ast-perp-act]');
    if (perpAct && controller) {
      controller.setCupolaProjection({ coupledToFloor: !(controller.state.cupolaControl?.coupledToFloor) });
    }
  });

  const pushPerp = () => {
    if (!controller) return;
    controller.setCupolaProjection({
      coupledToFloor: false,
      shift: [Number(w1S.inp.value), Number(w2S.inp.value), Number(w3S.inp.value)],
      windowRadius: Number(wrS.inp.value)
    });
  };
  for (const sl of [w1S, w2S, w3S, wrS]) {
    sl.inp.addEventListener('input', pushPerp);
  }

  const putAttr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
  const putText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  function sync(exhState = controller?.state) {
    const M = camera.matrix();
    const camState = camera.getState();
    const sym = camState.symmetry || measureSymmetryAlignment(M);

    // Project live 12 icosahedral vertices & 30 edges from B_PAR_RAW
    const proj = axes.vertices12.map((v) => ({
      x: 66 + (M[0] * v[0] + M[1] * v[1] + M[2] * v[2]) * 26.5,
      y: 66 - (M[3] * v[0] + M[4] * v[1] + M[5] * v[2]) * 26.5,
      z: M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    }));

    const sig = `${camState.quaternion.join(',')}|${sym.dominant}|${sym.hemisphere}|${camState.zoom}|${camState.orbitMode}|${camState.ambientDrift}|${exhState?.cupola?.digest || ''}`;
    if (sig !== lastPaintSig) {
      lastPaintSig = sig;
      let frontIdx = 0;
      let bestZ = Infinity;
      for (let i = 0; i < proj.length; i++) {
        if (proj[i].z < bestZ) { bestZ = proj[i].z; frontIdx = i; }
      }
      putAttr(icoPoleDot, 'cx', proj[frontIdx].x.toFixed(2));
      putAttr(icoPoleDot, 'cy', proj[frontIdx].y.toFixed(2));

      for (let i = 0; i < axes.edges30.length; i++) {
        const [a, b] = axes.edges30[i];
        const pa = proj[a], pb = proj[b];
        const isFront = (pa.z + pb.z) * 0.5 < 0;
        const fl = frontLines[i];
        const bl = backLines[i];
        if (isFront) {
          putAttr(fl, 'x1', pa.x.toFixed(1)); putAttr(fl, 'y1', pa.y.toFixed(1));
          putAttr(fl, 'x2', pb.x.toFixed(1)); putAttr(fl, 'y2', pb.y.toFixed(1));
          putAttr(fl, 'visibility', 'visible');
          putAttr(bl, 'visibility', 'hidden');
        } else {
          putAttr(bl, 'x1', pa.x.toFixed(1)); putAttr(bl, 'y1', pa.y.toFixed(1));
          putAttr(bl, 'x2', pb.x.toFixed(1)); putAttr(bl, 'y2', pb.y.toFixed(1));
          putAttr(bl, 'visibility', 'visible');
          putAttr(fl, 'visibility', 'hidden');
        }
      }

      // Live orientation-aware symmetry alignment arcs
      const c5Prox = Math.max(0, Math.min(1, (sym.c5.dot - 0.72) / 0.28));
      const c3Prox = Math.max(0, Math.min(1, (sym.c3.dot - 0.72) / 0.28));
      const c2Prox = Math.max(0, Math.min(1, (sym.c2.dot - 0.72) / 0.28));
      putAttr(arcC5, 'd', arcPath(66, 66, 50, -sym.rollDeg, 28 + c5Prox * 290));
      arcC5.style.opacity = (0.22 + c5Prox * 0.78).toFixed(2);
      arcC5.classList.toggle('is-aligned', sym.dominant === '5-FOLD');

      putAttr(arcC3, 'd', arcPath(66, 66, 45, 120 - sym.rollDeg, 24 + c3Prox * 260));
      arcC3.style.opacity = (0.20 + c3Prox * 0.80).toFixed(2);
      arcC3.classList.toggle('is-aligned', sym.dominant === '3-FOLD');

      putAttr(arcC2, 'd', arcPath(66, 66, 40, 240 - sym.rollDeg, 24 + c2Prox * 260));
      arcC2.style.opacity = (0.20 + c2Prox * 0.80).toFixed(2);
      arcC2.classList.toggle('is-aligned', sym.dominant === '2-FOLD');

      putAttr(rollMarker, 'transform', `rotate(${(-sym.rollDeg).toFixed(1)} 66 66)`);

      const alignAngle = sym.dominant === '5-FOLD'
        ? sym.c5.angleDeg
        : (sym.dominant === '3-FOLD' ? sym.c3.angleDeg : (sym.dominant === '2-FOLD' ? sym.c2.angleDeg : sym.c5.angleDeg));
      const [domSpan, , angSpan, , hemiSpan] = symStatus.children;
      if (domSpan && angSpan && hemiSpan) {
        putText(domSpan, sym.dominant);
        putText(angSpan, `${alignAngle.toFixed(1)}°`);
        putText(hemiSpan, sym.hemisphere);
      }
      symStatus.classList.toggle('is-aligned', sym.dominant !== 'OBLIQUE');

      putText(c5Cell.lastChild, `${sym.c5.angleDeg.toFixed(1)}°`);
      putText(c3Cell.lastChild, `${sym.c3.angleDeg.toFixed(1)}°`);
      putText(c2Cell.lastChild, `${sym.c2.angleDeg.toFixed(1)}°`);
      putText(rollCell.lastChild, `${sym.rollDeg.toFixed(0)}° · ${camState.zoom.toFixed(2)}×`);

      putText(modeBtn, camState.orbitMode === 'TURNTABLE' ? 'Turntable' : 'Trackball');
      putAttr(modeBtn, 'aria-pressed', camState.orbitMode === 'TURNTABLE' ? 'true' : 'false');
      putAttr(driftBtn, 'aria-pressed', camState.ambientDrift ? 'true' : 'false');
      updateSlotLabels();

      // Sync Internal Space E⊥ projection controls cleanly
      const cc = exhState?.cupolaControl || { shift: [0.06, -0.04, 0.03], windowRadius: 1.24, windowKind: 'SPHERE', coupledToFloor: false };
      w1S.inp.value = String(cc.shift[0]); putText(w1S.valSpan, cc.shift[0].toFixed(2));
      w2S.inp.value = String(cc.shift[1]); putText(w2S.valSpan, cc.shift[1].toFixed(2));
      w3S.inp.value = String(cc.shift[2]); putText(w3S.valSpan, cc.shift[2].toFixed(2));
      wrS.inp.value = String(cc.windowRadius); putText(wrS.valSpan, cc.windowRadius.toFixed(2));
      putAttr(coupledAstBtn, 'aria-pressed', cc.coupledToFloor ? 'true' : 'false');
      putAttr(sphereAstBtn, 'aria-pressed', cc.windowKind === 'SPHERE' ? 'true' : 'false');
      putAttr(boxAstBtn, 'aria-pressed', cc.windowKind === 'BOX' ? 'true' : 'false');
      const cupHash = exhState?.cupola?.digest ? exhState.cupola.digest.slice(0, 10) : 'n/a';
      const cupVerts = exhState?.cupola?.stats?.vertices ?? 0;
      putText(perpDigestEl, `${cupHash}… (${cupVerts}v)`);
    }
  }

  function dispose() {
    svg.removeEventListener('pointerdown', onSvgPointerDown);
    svg.removeEventListener('pointermove', onSvgPointerMove);
    svg.removeEventListener('pointerup', releaseDrag);
    svg.removeEventListener('pointercancel', releaseDrag);
    svg.removeEventListener('lostpointercapture', releaseDrag);
    svg.removeEventListener('keydown', onSvgKeyDown);
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
  }

  sync(controller?.state);
  return {
    sync,
    dispose,
    setExpanded,
    isExpanded: () => expanded,
    getSavedViewpoints: () => savedSlots.filter(Boolean).map((s) => ({ ...s })),
    getElement: () => wrap
  };
}
