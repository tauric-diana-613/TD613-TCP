/**
 * Room I · THE SAME FLOOR TWICE — Full-Bleed GPU-Resident 3D/6D Spatial Installation
 * (`TSFT-15`, `TSFT-16`)
 *
 * V3 Rehabilitations:
 *   - Dedicated GPU-resident WebGL2 underlight canvas (`<canvas class="fullbleed-gl-under">`)
 *     behind a transparent zero-readback 2D exhibition canvas.
 *   - Cupola 6D Focus Mode (`controller.setCupolaFocus`): smooth quaternion slerp & pivotZ
 *     flight to Cupola center, floating `.cupola-focus-bar` with crystallographic axis presets
 *     (`5-Fold`, `3-Fold`, `2-Fold`, `Under`), Trackball/Turntable toggle, & 6D vertex inspector.
 *   - Unobtrusive Performance tier selector (`Auto` / `Full` / `Fluid` / `Calm`) inside Instrument.
 */
import { renderPhasonicStaveSVG, classifyClauseSyntax } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/phasonic-stave.mjs';
import { computePhasonicInterference } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/design-grammar.mjs';
import * as TG from '../tau-gate/index.mjs';
import { createFloorCanvas } from '../app/floor-canvas.mjs';
import { createPhasonDial } from '../app/phason-dial.mjs';
import { createIcosahedralAstrarium } from '../app/astrarium.mjs';
import { clearEl, domEl, sanitizeSvgMarkup } from '../app/safe-dom.mjs';

export function createFeaturedRoom(controller, showReceipt) {
  let root = null;
  let floorView = null;
  let dialView = null;
  let astrarium = null;
  let els = {};
  let lastStaveSig = '';
  let lastStaveAt = 0;
  let lastFocusFlag = false;
  let selectedCupVertex = null;

  function syncCameraControls() {
    if (!root || !floorView?.camera) return;
    const camState = floorView.camera.getState();
    for (const spinBtn of root.querySelectorAll('[data-cam="autoSpin"]')) {
      spinBtn.setAttribute('aria-pressed', camState.autoRotate ? 'true' : 'false');
    }
    for (const modeBtn of root.querySelectorAll('[data-cam="orbitMode"]')) {
      modeBtn.textContent = camState.orbitMode === 'TURNTABLE' ? 'Turntable' : 'Trackball';
      modeBtn.setAttribute('aria-pressed', camState.orbitMode === 'TURNTABLE' ? 'true' : 'false');
    }
    if (els.camReadout) {
      const sym = camState.symmetry;
      const symTxt = sym ? ` · ${sym.dominant} (${sym.hemisphere.toLowerCase()})` : '';
      els.camReadout.textContent = `${camState.orbitMode === 'TURNTABLE' ? 'TT' : 'TB'} · ${camState.zoom.toFixed(2)}×${symTxt}`;
    }
    astrarium?.sync?.(controller.state);
  }

  function renderCupolaVertexReadout(state) {
    if (!els.cupVertexInfo) return;
    const v = selectedCupVertex || floorView?.getSelectedCupolaVertex?.() || null;
    const cc = state.cupolaControl || { shift: [0, 0, 0], windowRadius: 1.24, windowKind: 'SPHERE' };
    if (!v) {
      els.cupVertexInfo.textContent = `6D Cupola Focus · click any vertex for m ∈ Z⁶ · W=${cc.windowRadius.toFixed(2)} (${cc.windowKind})`;
      return;
    }
    const qx = v.qx + cc.shift[0], qy = v.qy + cc.shift[1], qz = v.qz + cc.shift[2];
    const perpNorm = cc.windowKind === 'BOX'
      ? Math.max(Math.abs(qx), Math.abs(qy), Math.abs(qz))
      : Math.hypot(qx, qy, qz);
    const margin = cc.windowRadius - perpNorm;
    els.cupVertexInfo.textContent = `m=[${v.m.join(',')}] · E∥=(${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}) · ‖E⊥+w‖=${perpNorm.toFixed(3)} · ΔW=${margin >= 0 ? '+' : ''}${margin.toFixed(3)}`;
  }

  function renderMetrics(state) {
    if (!root) return;
    const fl = state.floor;
    const st = fl.stats;
    const sameAsStart = fl.digest === state.startFloor.digest;
    const atCenter = TG.sigmaIsCenter(state.sigma);
    const rh = state.routeHistory || {};
    const exh = state.exhibitionHistory || {};
    const windingText = rh.exactWindingNumber !== null && rh.exactWindingNumber !== undefined
      ? `w=${rh.exactWindingNumber}`
      : (rh.windingStatus === 'UNDEFINED_INTERSECTS_ORIGIN' ? 'w=SINGULAR' : 'w=OPEN');

    if (sameAsStart && state.cumulativeFlips > 0) {
      els.seal.className = 'floating-seal seal-holonomy';
      els.sealTitle.textContent = 'The Same Floor Twice · History Retained';
      els.sealSub.textContent = `SHA-256 ${fl.digest.slice(0, 12)} · ${state.cumulativeFlips} flips · ${state.edgeScars.size} scars · ${windingText} · ${rh.returnDisposition || state.holonomyAudit.disposition}`;
    } else if (sameAsStart) {
      els.seal.className = 'floating-seal';
      els.sealTitle.textContent = state.spec.sourceDraft
        ? `“${state.spec.sourceDraft.title}”`
        : 'Origin Floor · Exact Z[τ]';
      els.sealSub.textContent = `${fl.digest.slice(0, 12)} · ${st.vertices} stones · 6D Cupola ${state.cupola?.stats?.vertices ?? 0}v/${state.cupola?.stats?.rhombic_faces ?? 0}f · drag space to orbit`;
    } else if (!state.integrity.valid_penrose_patch) {
      els.seal.className = 'floating-seal seal-impossible';
      els.sealTitle.textContent = fl.tieMode === 'INCLUDE_ALL'
        ? 'Impossible · Over-Tiled Supernova'
        : 'Impossible · Fractured Caustic Abyss';
      els.sealSub.textContent = fl.tieMode === 'INCLUDE_ALL'
        ? `Coverage ${st.coverage.toFixed(3)} · ${state.integrity.overlapping_tile_centroids} overlaps · ${state.integrity.outlier_vertices} illegal stars`
        : `Coverage ${st.coverage.toFixed(3)} · ${st.ties} stones refused — continuous field exposed`;
    } else {
      els.seal.className = 'floating-seal';
      els.sealTitle.textContent = atCenter ? 'Singular Center (0,0) · Limit Floor' : 'Live Phason Drift';
      els.sealSub.textContent = `${fl.digest.slice(0, 12)} · ${state.cumulativeFlips} flips · ${state.edgeScars.size} scars · ${windingText} · 6D ${state.cupola?.stats?.vertices ?? 0}v/${state.cupola?.stats?.rhombic_faces ?? 0}f`;
    }

    if (exh.returnedToOriginRoom) {
      els.selfEcho.hidden = false;
      els.selfEcho.textContent = `Exhibition return · ${exh.uniqueRoomsVisited} rooms · ${exh.transitionCount} room steps (distinct from ${windingText})`;
    } else if (state.realizationVerification && state.realizationVerification.status === 'DECLARED_VS_RECONSTRUCTED_MISMATCH') {
      els.selfEcho.hidden = false;
      els.selfEcho.textContent = `EXPLORATORY RECOVERY · Declared identity mismatch (${state.realizationVerification.disposition})`;
    } else if (state.realizationVerification && state.realizationVerification.status === 'IMPORTED_MISMATCHED_THEN_LOCALLY_MODIFIED') {
      els.selfEcho.hidden = false;
      els.selfEcho.textContent = `EXPLORATORY RECOVERY · Declared mismatch, then locally modified (unverified)`;
    } else if (state.realizationVerification && state.realizationVerification.status === 'IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED') {
      els.selfEcho.hidden = false;
      els.selfEcho.textContent = `Locally modified after verified import (live verification uncertified)`;
    } else if (state.realizationVerification && state.realizationVerification.status === 'VERIFIED_EXACT_MATCH') {
      els.selfEcho.hidden = false;
      els.selfEcho.textContent = `Realization Identity: VERIFIED_EXACT_MATCH (Floor + 6D Cupola)`;
    } else {
      els.selfEcho.hidden = true;
    }

    els.lastVerification.hidden = !state.lastSelfWitness;
    if (atCenter) {
      const mode = {APPROACH: 'Approach · directional limit', INCLUDE_ALL: 'Supernova · all ties admitted', EXCLUDE_ALL: 'Abyss · all ties refused'}[fl.tieMode];
      els.sealTitle.textContent = mode + (sameAsStart && state.cumulativeFlips ? ' · History retained' : '');
      const active = controller.centerSector();
      [...els.sectorGrid.children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === active)));
    }

    els.digest.textContent = fl.digest.slice(0, 16) + '…';
    els.vertices.textContent = `${st.vertices} / ${st.rhombi}`;
    els.flips.textContent = `${state.cumulativeFlips}`;
    els.ties.textContent = `${st.ties} ties · ${st.escalations} Z[τ]`;
    els.floatDis.textContent = `${st.phantoms} phantom · ${st.contested} lost`;
    els.coverage.textContent = `${st.coverage.toFixed(3)}`;
    els.sigmaText.textContent = TG.sigmaLabel(state.sigma);
    els.sectorBox.hidden = !(atCenter && fl.tieMode === 'APPROACH');

    for (const btn of els.tieBtns) btn.setAttribute('aria-pressed', btn.dataset.mode === fl.tieMode ? 'true' : 'false');
    for (const chip of els.layerChips) chip.setAttribute('aria-pressed', state.layers[chip.dataset.layer] ? 'true' : 'false');
    for (const pBtn of els.perfBtns) pBtn.setAttribute('aria-pressed', pBtn.dataset.perf === state.performanceTier ? 'true' : 'false');
    els.opticSelect.value = state.layers.underlightOptic;

    const cc = state.cupolaControl || { coupledToFloor: true, shift: [0, 0, 0], windowRadius: 1.24, windowKind: 'SPHERE' };
    if (els.cupolaCoupled) els.cupolaCoupled.setAttribute('aria-pressed', cc.coupledToFloor ? 'true' : 'false');
    if (els.w1Slider) {
      els.w1Slider.value = String(cc.shift[0]);
      els.w2Slider.value = String(cc.shift[1]);
      els.w3Slider.value = String(cc.shift[2]);
      els.wRadiusSlider.value = String(cc.windowRadius);
      els.cupolaVal.textContent = `w=(${cc.shift[0].toFixed(2)}, ${cc.shift[1].toFixed(2)}, ${cc.shift[2].toFixed(2)}) · W=${cc.windowRadius.toFixed(2)} · ${cc.windowKind}`;
    }
    for (const kb of els.windowKindBtns || []) {
      kb.setAttribute('aria-pressed', kb.dataset.windowKind === cc.windowKind ? 'true' : 'false');
    }

    const inFocus = Boolean(state.cupolaFocus);
    if (els.seal) els.seal.hidden = inFocus;
    if (els.focusBtn) {
      els.focusBtn.setAttribute('aria-pressed', inFocus ? 'true' : 'false');
      els.focusBtn.textContent = inFocus ? 'Stage 5D+6D' : 'Cupola 6D Focus';
    }
    if (els.focusBar) els.focusBar.hidden = !inFocus;
    if (inFocus !== lastFocusFlag) {
      lastFocusFlag = inFocus;
      floorView?.setFocusMode?.(inFocus);
    }
    renderCupolaVertexReadout(state);

    const [sx, sy] = TG.sigmaActual(state.sigma);
    const r = Math.hypot(sx, sy);
    const ang = (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI);
    const gamma = Math.min(1.4, 0.35 + r * 0.65);
    const slippage = Math.min(1.0, state.cumulativeFlips / 900);
    const parataxis = fl.tieMode === 'APPROACH' ? 0.48 : 0.92;
    const staveSig = `${ang.toFixed(2)}|${gamma.toFixed(2)}|${slippage.toFixed(2)}|${parataxis}`;
    const staveDue = atCenter || !lastStaveAt || (performance.now() - lastStaveAt) >= 500;
    if (staveSig !== lastStaveSig && staveDue) {
      lastStaveSig = staveSig;
      lastStaveAt = performance.now();
      const safeSvg = sanitizeSvgMarkup(renderPhasonicStaveSVG({
        width: 520, height: 34, gamma, phaseOffset: ang, slippage, parataxis
      }));
      clearEl(els.staveHost);
      if (typeof DOMParser !== 'undefined') {
        const parsed = new DOMParser().parseFromString(safeSvg, 'image/svg+xml');
        if (parsed?.documentElement && parsed.documentElement.nodeName.toLowerCase() === 'svg') {
          els.staveHost.appendChild(document.importNode(parsed.documentElement, true));
        }
      }
      const sample = computePhasonicInterference(ang, gamma);
      els.staveMeta.textContent = `H(u) ${sample.interference.toFixed(2)} · ${classifyClauseSyntax(sample.interference)}`;
    }
    syncCameraControls();
  }

  let hideTimer, fadeTimer;
  function clearResult() {
    clearTimeout(hideTimer);
    clearTimeout(fadeTimer);
    els.witnessToast.hidden = true;
    els.witnessToast.classList.remove('leaving');
  }
  function showResult(state) {
    clearResult();
    const w = state.lastSelfWitness;
    const detail = w.pass ? 'Exact floor recovered. Transformation history retained.'
      : w.unmet_checks.join(' · ');
    const toast = els.witnessToast;
    toast.hidden = false;
    toast.replaceChildren(domEl('strong', {className: w.pass ? 'text-teal' : 'text-rust',
      textContent: w.pass ? 'Self-Witness · PASS' : 'Self-Witness · HOLD'}), document.createTextNode(detail));
    hideTimer = setTimeout(() => {
      if (state.clock.snapshot().ambient_frozen) return clearResult();
      toast.classList.add('leaving');
      fadeTimer = setTimeout(clearResult, 500);
    }, 6000);
  }
  function setDrawer(open) {
    els.drawer.hidden = !open;
    els.drawerBtn.setAttribute('aria-expanded', String(open));
    els.drawerBtn.textContent = open ? 'Instrument ⌄' : 'Instrument ⌃';
    (open ? els.close : els.drawerBtn).focus({preventScroll:true});
  }
  function closeDrawer() {
    if (!root || els.drawer.hidden) return false;
    setDrawer(false);
    return true;
  }

  function mount(container) {
    root = document.createElement('section');
    root.className = 'fullbleed-room';
    root.innerHTML = `
      <canvas class="fullbleed-gl-under" data-el="glCanvas" aria-hidden="true"></canvas>
      <canvas class="fullbleed-canvas" data-el="floorCanvas" aria-label="Full-bleed 3D and 6D exact Z[tau] Penrose floor and icosahedral cupola"></canvas>

      <div class="floating-seal" data-el="seal">
        <div class="seal-title" data-el="sealTitle">Origin Floor · Exact Z[τ]</div>
        <div class="seal-sub mono" data-el="sealSub"></div>
        <div class="seal-echo mono" data-el="selfEcho" hidden></div>
      </div>

      <div class="witness-toast" role="status" aria-atomic="true" data-el="witnessToast" hidden></div>

      <div class="cupola-focus-bar" data-el="focusBar" hidden>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="mono micro-sub" data-el="cupVertexInfo">6D Cupola Focus · click any vertex for m ∈ Z⁶</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button type="button" class="pill" data-act="clearCupVertex">Unlock m</button>
            <button type="button" class="pill pill-gold" data-act="exitFocus">Stage 5D+6D</button>
          </div>
        </div>
      </div>

      <div class="floating-horizon">
        <div class="horizon-stave" data-el="staveHost"></div>
        <div class="floating-dock">
          <button type="button" class="pill pill-rave" data-act="burst">💥 Burst</button>
          <button type="button" class="pill pill-gold" data-act="loop">Loop</button>
          <button type="button" class="pill" data-act="selfTest" aria-description="Travel away and back to this floor, retaining journey history.">Verify Return</button>
          <span class="dock-divider"></span>
          <div class="center-actions" role="group" aria-label="Visit (0,0). Winding becomes undefined. Tap again to replay.">
          <button type="button" class="pill" data-mode="APPROACH" aria-pressed="true">Approach</button>
          <button type="button" class="pill" data-mode="INCLUDE_ALL" aria-pressed="false">Supernova</button>
          <button type="button" class="pill" data-mode="EXCLUDE_ALL" aria-pressed="false">Abyss</button>
          </div>
          <span class="dock-divider"></span>
          <button type="button" class="pill" data-act="toggleFocus" aria-pressed="false">Cupola 6D Focus</button>
          <button type="button" class="pill" data-act="toggleDrawer" aria-controls="collision-drawer" aria-expanded="false">Instrument ⌃</button>
        </div>
      </div>

      <div class="glass-drawer" id="collision-drawer" data-el="drawer" hidden>
        <div class="drawer-head">
          <span class="micro-label">5D/6D Collision Instrument</span>
          <button type="button" data-act="collapse" aria-label="Close instrument drawer">×</button>
          <span class="mono micro-sub" data-el="staveMeta"></span>
        </div>
        <div class="layer-grid">
          <button type="button" class="pill" data-layer="autoOrbit" aria-pressed="true">Phason Orbit</button>
          <button type="button" class="pill" data-layer="cupola6d" aria-pressed="true">6D Cupola</button>
          <button type="button" class="pill" data-layer="tilt3d" aria-pressed="true">3D Tilt</button>
          <button type="button" class="pill" data-layer="fairyLights" aria-pressed="true">Fairy Swarm</button>
          <button type="button" class="pill" data-layer="underlight" aria-pressed="true">Caustics</button>
          <button type="button" class="pill" data-layer="scars" aria-pressed="true">Kintsugi</button>
          <button type="button" class="pill" data-layer="beatGlints" aria-pressed="true">RGI15</button>
          <button type="button" class="pill pill-rust" data-layer="floatShadow" aria-pressed="false">Float64 Shadow</button>
        </div>

        <div class="action-row">
          <label class="mono micro-sub" style="display:flex;align-items:center;gap:8px;width:100%">
            <span>OPTIC</span>
            <select data-el="opticSelect" style="flex:1;background:var(--surface-solid);color:var(--gold);border:1px solid var(--hairline);border-radius:6px;padding:4px 8px;font-family:var(--font-mono);font-size:11px">
              <option value="GRADIENT_CAUSTIC">GRADIENT_CAUSTIC · ‖∇T−∇Q‖</option>
              <option value="FOLD_SEAM">FOLD_SEAM · |T − Q|</option>
              <option value="PHI_QUASI">PHI_QUASI · Tenfold φ</option>
              <option value="D3_MOIRE">D3_MOIRE · Triangular D₃</option>
              <option value="ALGEDONIC">ALGEDONIC · Lightning</option>
              <option value="FOURIER">FOURIER · Spectral Corset</option>
              <option value="HOLONOMY">HOLONOMY · Winding Field</option>
              <option value="COUTURE_111">COUTURE_111 · [111] Nullspace</option>
            </select>
          </label>
        </div>

        <div class="action-row" style="justify-content:space-between">
          <span class="mono micro-sub">PACE</span>
          <div style="display:flex;gap:4px">
            <button type="button" class="pill" data-perf="AUTO" aria-pressed="true">Auto</button>
            <button type="button" class="pill" data-perf="FULL" aria-pressed="false">Full</button>
            <button type="button" class="pill" data-perf="FLUID" aria-pressed="false">Fluid</button>
            <button type="button" class="pill" data-perf="CALM" aria-pressed="false">Calm</button>
          </div>
        </div>

        <div data-el="sectorBox" hidden>
          <div class="micro-label">Ten Valid Limit Floors Touching (0, 0)</div>
          <div class="sector-grid" data-el="sectorGrid"></div>
        </div>

        <dl class="ledger-grid">
          <div><dt>Floor SHA-256</dt><dd class="mono" data-el="digest"></dd></div>
          <div><dt>Stones / Rhombi</dt><dd class="mono" data-el="vertices"></dd></div>
          <div><dt>Cumulative Flips</dt><dd class="mono" data-el="flips"></dd></div>
          <div><dt>Tile Coverage</dt><dd class="mono" data-el="coverage"></dd></div>
          <div><dt>Exact Z[τ]</dt><dd class="mono" data-el="ties"></dd></div>
          <div><dt>Naive Float64</dt><dd class="mono" data-el="floatDis"></dd></div>
        </dl>
        <button type="button" class="pill" data-act="lastVerification" hidden>Last verification ↗</button>

        <div class="action-row" style="justify-content:space-between;padding-top:6px;border-top:1px solid var(--hairline)">
          <span class="micro-label" style="margin:0">3D Camera (E∥)</span>
          <span class="mono micro-sub" data-el="camReadout"></span>
        </div>
        <div class="action-row">
          <button type="button" class="pill" data-cam="reset" title="Reset 3D orientation, pan, and zoom (Home)">Reset View</button>
          <button type="button" class="pill" data-cam="recenter" title="Clear pan offset while keeping angle">Recenter</button>
          <button type="button" class="pill" data-cam="orbitMode" aria-pressed="false" title="Switch Trackball vs Turntable">Trackball</button>
          <button type="button" class="pill" data-cam="autoSpin" aria-pressed="true">Auto Spin</button>
          <button type="button" class="pill" data-cam="zoomIn" title="Zoom in (+)">Zoom +</button>
          <button type="button" class="pill" data-cam="zoomOut" title="Zoom out (−)">Zoom −</button>
        </div>

        <div class="drawer-cupola-box">
          <div class="action-row" style="justify-content:space-between;margin-bottom:4px">
            <span class="micro-label" style="margin:0">6D Internal Phason (E⊥)</span>
            <span class="mono micro-sub" data-el="cupolaVal"></span>
          </div>
          <div class="action-row" style="margin-bottom:6px">
            <button type="button" class="pill" data-el="cupolaCoupled" aria-pressed="true" title="Couple internal E⊥ shift to 5D Penrose floor">Coupled to Floor</button>
            <button type="button" class="pill" data-window-kind="SPHERE" aria-pressed="true">Sphere Window</button>
            <button type="button" class="pill" data-window-kind="BOX" aria-pressed="false">Custody Box</button>
          </div>
          <div class="cupola-sliders">
            <label class="cupola-slider-lbl mono">w₁ <input type="range" min="-1.4" max="1.4" step="0.02" value="0" data-cupola="w1"></label>
            <label class="cupola-slider-lbl mono">w₂ <input type="range" min="-1.4" max="1.4" step="0.02" value="0" data-cupola="w2"></label>
            <label class="cupola-slider-lbl mono">w₃ <input type="range" min="-1.4" max="1.4" step="0.02" value="0" data-cupola="w3"></label>
            <label class="cupola-slider-lbl mono">W <input type="range" min="0.6" max="1.8" step="0.02" value="1.24" data-cupola="radius"></label>
          </div>
        </div>

        <div class="action-row" style="justify-content:space-between;padding-top:6px;border-top:1px solid var(--hairline)">
          <span class="mono micro-sub" data-el="sigmaText"></span>
          <button type="button" class="pill" data-act="reset">Set New Home</button>
        </div>
      </div>

      <div class="floating-astrolabe">
        <div class="astrolabe-ring">
          <canvas class="dial-canvas" data-el="dialCanvas" width="186" height="186"></canvas>
        </div>
        <div class="astrolabe-actions">
          <button type="button" class="pill" data-act="center" title="Snap to singular center (0,0)">(0,0)</button>
          <button type="button" class="pill" data-act="return" title="Return to home coordinate">Home</button>
          <button type="button" class="pill" data-cam="reset" title="Reset 3D camera orientation">View ⟲</button>
          <button type="button" class="pill pill-gold" data-jump="chamber" title="Inspect Z[tau] proof">Proof →</button>
        </div>
      </div>
    `;
    container.appendChild(root);

    const q = (sel) => root.querySelector(sel);
    els = {
      seal: q('[data-el="seal"]'),
      sealTitle: q('[data-el="sealTitle"]'),
      sealSub: q('[data-el="sealSub"]'),
      selfEcho: q('[data-el="selfEcho"]'),
      witnessToast: q('[data-el="witnessToast"]'),
      glCanvas: q('[data-el="glCanvas"]'),
      floorCanvas: q('[data-el="floorCanvas"]'),
      dialCanvas: q('[data-el="dialCanvas"]'),
      staveHost: q('[data-el="staveHost"]'),
      staveMeta: q('[data-el="staveMeta"]'),
      drawer: q('[data-el="drawer"]'),
      focusBar: q('[data-el="focusBar"]'),
      cupVertexInfo: q('[data-el="cupVertexInfo"]'),
      focusBtn: q('[data-act="toggleFocus"]'),
      sigmaText: q('[data-el="sigmaText"]'),
      digest: q('[data-el="digest"]'),
      vertices: q('[data-el="vertices"]'),
      flips: q('[data-el="flips"]'),
      ties: q('[data-el="ties"]'),
      floatDis: q('[data-el="floatDis"]'),
      coverage: q('[data-el="coverage"]'),
      sectorBox: q('[data-el="sectorBox"]'),
      sectorGrid: q('[data-el="sectorGrid"]'),
      opticSelect: q('[data-el="opticSelect"]'),
      camReadout: q('[data-el="camReadout"]'),
      cupolaCoupled: q('[data-el="cupolaCoupled"]'),
      cupolaVal: q('[data-el="cupolaVal"]'),
      w1Slider: q('[data-cupola="w1"]'),
      w2Slider: q('[data-cupola="w2"]'),
      w3Slider: q('[data-cupola="w3"]'),
      wRadiusSlider: q('[data-cupola="radius"]'),
      windowKindBtns: Array.from(root.querySelectorAll('[data-window-kind]')),
      tieBtns: Array.from(root.querySelectorAll('[data-mode]')),
      layerChips: Array.from(root.querySelectorAll('[data-layer]')),
      perfBtns: Array.from(root.querySelectorAll('[data-perf]'))
    };

    for (let s = 0; s < 10; s++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sector-btn mono';
      b.textContent = `${s * 36}°`;
      b.addEventListener('click', () => controller.visitCenter('APPROACH', s));
      els.sectorGrid.appendChild(b);
    }

    lastStaveSig = '';
    lastFocusFlag = Boolean(controller.state.cupolaFocus);
    floorView = createFloorCanvas(els.floorCanvas, {
      glCanvas: els.glCanvas,
      onPickCandidate: (c) => controller.inspectCandidate(c.key, true),
      onPickCupolaVertex: (v) => {
        selectedCupVertex = v;
        renderCupolaVertexReadout(controller.state);
      },
      onCameraInteraction: () => syncCameraControls()
    });
    if (lastFocusFlag) floorView.setFocusMode(true, { durationSec: 0.01 });
    dialView = createPhasonDial(els.dialCanvas, controller);
    astrarium = createIcosahedralAstrarium({
      mountEl: root,
      camera: floorView.camera,
      controller,
      onCameraAction: () => {
        floorView.paintCameraOnly();
        syncCameraControls();
      }
    });

    els.drawerBtn = q('[data-act="toggleDrawer"]');
    els.close = q('[data-act="collapse"]');
    els.lastVerification = q('[data-act="lastVerification"]');
    els.drawerBtn.addEventListener('click', () => setDrawer(els.drawer.hidden));
    els.close.addEventListener('click', closeDrawer);
    els.lastVerification.addEventListener('click', showReceipt);
    q('[data-act="burst"]').addEventListener('click', () => controller.triggerSingularityBurst());
    q('[data-act="loop"]').addEventListener('click', () => controller.startClosedLoop());
    q('[data-act="selfTest"]').addEventListener('click', () => { closeDrawer(); controller.runSelfWitness(); });
    q('[data-act="center"]').addEventListener('click', () => controller.snapToCenter(0));
    q('[data-act="return"]').addEventListener('click', () => controller.returnToStartDirect());
    q('[data-act="reset"]').addEventListener('click', () => controller.resetJourney());
    q('[data-jump="chamber"]').addEventListener('click', () => controller.setRoom('chamber'));
    q('[data-act="toggleFocus"]').addEventListener('click', () => controller.setCupolaFocus(!controller.state.cupolaFocus));
    q('[data-act="exitFocus"]').addEventListener('click', () => controller.setCupolaFocus(false));
    q('[data-act="clearCupVertex"]').addEventListener('click', () => {
      selectedCupVertex = null;
      floorView?.clearSelectedCupolaVertex?.();
      renderCupolaVertexReadout(controller.state);
    });

    for (const pBtn of els.perfBtns) {
      pBtn.addEventListener('click', () => controller.setPerformanceTier(pBtn.dataset.perf));
    }

    for (const preBtn of root.querySelectorAll('[data-cam-preset]')) {
      preBtn.addEventListener('click', () => {
        floorView.camera.applyPreset(preBtn.dataset.camPreset, {
          pivotZ: controller.state.cupolaFocus ? 5.2 : 0,
          durationSec: 0.42
        });
        floorView.paintCameraOnly();
        syncCameraControls();
      });
    }

    for (const camBtn of root.querySelectorAll('[data-cam]')) {
      camBtn.addEventListener('click', () => {
        const act = camBtn.dataset.cam;
        if (act === 'reset') {
          floorView.camera.reset({
            pivotZ: controller.state.cupolaFocus ? 5.2 : 0,
            resumeAuto: !controller.state.cupolaFocus,
            durationSec: 0.36
          });
        } else if (act === 'recenter') {
          floorView.camera.recenter({ zoom: controller.state.cupolaFocus ? 1.55 : 1.0, durationSec: 0.28 });
        } else if (act === 'autoSpin') {
          floorView.camera.setAuto(!floorView.camera.getState().autoRotate);
        } else if (act === 'orbitMode') {
          const cur = floorView.camera.getState().orbitMode;
          floorView.camera.setOrbitMode(cur === 'TURNTABLE' ? 'TRACKBALL' : 'TURNTABLE');
        } else if (act === 'zoomIn') {
          floorView.camera.nudgeZoom(1.18);
        } else if (act === 'zoomOut') {
          floorView.camera.nudgeZoom(0.84);
        }
        floorView.paintCameraOnly();
        syncCameraControls();
      });
    }

    const pushCupola = (patch = {}) => {
      controller.setCupolaProjection({
        coupledToFloor: false,
        shift: [
          Number(els.w1Slider.value),
          Number(els.w2Slider.value),
          Number(els.w3Slider.value)
        ],
        windowRadius: Number(els.wRadiusSlider.value),
        ...patch
      });
    };
    els.w1Slider.addEventListener('input', () => pushCupola());
    els.w2Slider.addEventListener('input', () => pushCupola());
    els.w3Slider.addEventListener('input', () => pushCupola());
    els.wRadiusSlider.addEventListener('input', () => pushCupola());
    els.cupolaCoupled.addEventListener('click', () => {
      const nextCoupled = !(controller.state.cupolaControl?.coupledToFloor);
      controller.setCupolaProjection({ coupledToFloor: nextCoupled });
    });
    for (const kb of els.windowKindBtns) {
      kb.addEventListener('click', () => {
        controller.setCupolaProjection({ windowKind: kb.dataset.windowKind });
      });
    }

    for (const btn of els.tieBtns) btn.addEventListener('click', () => controller.visitCenter(btn.dataset.mode));
    for (const chip of els.layerChips) chip.addEventListener('click', () => controller.toggleLayer(chip.dataset.layer));
    els.opticSelect.addEventListener('change', () => controller.toggleLayer('underlightOptic', els.opticSelect.value));

    renderMetrics(controller.state);
    dialView.paint(controller.state);
    astrarium?.sync?.(controller.state);
    floorView.paint(controller.state, controller.state.clock.snapshot());
  }

  function onState(state, reason = '') {
    if (!root) return;
    if (reason === 'REGISTER_CHANGED') lastStaveAt = 0;
    if (reason === 'SELF_WITNESS_COMPLETED') showResult(state);
    if (reason === 'SPEC_APPLIED' || reason === 'JOURNEY_RESET') clearResult();
    if (reason === 'CENTER_ENTRANCE' || (reason.startsWith('BURST_') && reason !== 'BURST_STARTED') || reason === 'CLOSED_LOOP_RETURN') floorView.illuminate(state);
    renderMetrics(state);
    dialView.paint(state);
    astrarium?.sync?.(state);
    if (reason !== 'AMBIENT_ORBIT') {
      floorView.paint(state, state.clock.snapshot());
    }
  }

  function onClock(clockSnap, state, reason = '') {
    if (!root || !floorView) return;
    if (reason === 'MATHEMATICAL_UPDATE' || reason === 'EVENT_RECORDED' || reason === 'RESYNTHESIS') return;
    floorView.paint(state, clockSnap);
    astrarium?.sync?.(state);
  }

  function unmount() {
    clearResult();
    if (astrarium) { astrarium.dispose(); astrarium = null; }
    if (floorView) { floorView.dispose(); floorView = null; }
    dialView = null;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  return { mount, closeDrawer, onState, onClock, unmount, getFloorView: () => floorView, getAstrarium: () => astrarium };
}
