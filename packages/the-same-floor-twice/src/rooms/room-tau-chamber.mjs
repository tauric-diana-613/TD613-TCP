/**
 * Room II · THE τ-CHAMBER — Interactive Dual-Canvas Z[τ] Acceptance-Window Workbench
 * (`TSFT-17`, `TSFT-15`)
 *
 * Interactive consequential operations:
 *   1. Left Canvas (`winCanvas`, E⊥ Acceptance Window W_k):
 *      - Draws the exact pentagon W_k, all layer-k candidate projections q⊥(n),
 *        the active candidate point, draggable phason coordinate σ, and rotatable gold
 *        Approach Sector handle (`0..9`). Double-click snaps cleanly to `(0, 0)`.
 *   2. Right Canvas (`patchCanvas`, Physical E∥ Penrose Neighborhood):
 *      - Draws local rhombi & edges around the origin and highlights the active lattice
 *        point `n ∈ Z⁵`; clicking any stone picks its exact 5D vector `n`.
 *   3. 5D Lattice Vector Sculptor (`n₀..n₄` steppers) + Algorithmic Boundary Hunters:
 *      - `Hunt Boundary Tie` sweeps layer candidates onto a genuine ∂W_k boundary tie.
 *      - `Hunt Float64 Phantom` places σ onto an IEEE-754 disagreement pocket.
 *      - `Commit σ & Mode → Room I` persists `chamberState` & navigates live to Room I.
 */
import * as Z from '../tau-gate/zt.mjs';
import * as TG from '../tau-gate/index.mjs';
import { clearEl, domEl } from '../app/safe-dom.mjs';
import { observeCanvasSize } from '../app/canvas-utils.mjs';

function buildAdhocCandidate(n) {
  const k = n[0] + n[1] + n[2] + n[3] + n[4];
  let xa = 0, xb = 0, ya = 0, yb = 0;
  let px = 0, py = 0;
  for (let j = 0; j < 5; j++) {
    xa += n[j] * TG.PERP2[j].x[0]; xb += n[j] * TG.PERP2[j].x[1];
    ya += n[j] * TG.PERP2[j].y[0]; yb += n[j] * TG.PERP2[j].y[1];
    px += n[j] * TG.E_PAR[j][0];
    py += n[j] * TG.E_PAR[j][1];
  }
  const p2 = { x: [xa, xb], y: [ya, yb] };
  return {
    key: TG.encodeKey(n),
    n: n.slice(),
    k,
    x: px,
    y: py,
    p2,
    p2xf: Z.toFloat([BigInt(xa), BigInt(xb)]),
    p2yf: Z.toFloat([BigInt(ya), BigInt(yb)])
  };
}

export function createTauChamberRoom(controller) {
  let root = null;
  let winCanvas = null, patchCanvas = null;
  let winObs = null, patchObs = null;
  let els = {};
  let winProjCache = [];
  let patchProjCache = [];
  let activeDrag = null; // 'sigma' | 'approach' | null
  let lastDomSig = '';
  let lastHuntMsg = '';

  function resolveCandidate(state) {
    if (state.inspectedKey !== null && state.field.byKey.has(state.inspectedKey)) {
      return state.field.byKey.get(state.inspectedKey);
    }
    const chN = state.chamberState?.candidateN;
    if (Array.isArray(chN) && chN.length === 5) {
      try {
        const key = TG.encodeKey(chN);
        return state.field.byKey.get(key) || buildAdhocCandidate(chN);
      } catch {}
    }
    const firstKey = state.floor.keys[Math.min(18, state.floor.keys.length - 1)] ?? state.floor.keys[0];
    return state.field.byKey.get(firstKey) || buildAdhocCandidate([1, 0, 0, 0, 0]);
  }

  function selectCandidateN(nextN, { syncInspect = true } = {}) {
    const clamped = nextN.map((v) => Math.max(-8, Math.min(8, Math.trunc(v))));
    controller.updateChamberState({ candidateN: clamped });
    if (syncInspect) {
      try {
        const key = TG.encodeKey(clamped);
        if (controller.state.field.byKey.has(key)) controller.inspectCandidate(key, false);
        else controller.state.inspectedKey = null;
      } catch {}
    }
  }

  function huntBoundaryTie() {
    const state = controller.state;
    const fl = state.floor;
    const candList = state.field.list;
    // Try candidate edge bisectors across layer k = 1..4 inside phasonDomainRadius
    const maxR = Math.min(1.42, state.field.phasonDomainRadius - 0.04);
    for (let i = 0; i < candList.length; i += 3) {
      const c = candList[i];
      const W = TG.WINDOWS[c.k];
      if (!W || W.point || !W.edges?.length) continue;
      for (let eIdx = 0; eIdx < W.edges.length; eIdx++) {
        const v = W.edges[eIdx].from;
        // Exact σ = π⊥(n) − vertex(W_k) places n directly on a window corner/edge!
        const sigX = c.p2xf * 0.5 - v.xf;
        const sigY = (c.p2yf * 0.5 - v.yf) * TG.SIN72;
        const rad = Math.hypot(sigX, sigY);
        if (rad > 0.01 && rad <= maxR) {
          // Use exact Z[τ]/1 rational σ via sigmaExact or exact perp offset so sign==0 triggers genuinely!
          const sxZ = Z.sub(c.p2.x.map(BigInt), Z.scale(v.X2, 1n));
          const syZ = Z.sub(c.p2.y.map(BigInt), Z.scale(v.Y2, 1n));
          const exSig = TG.sigmaExact(sxZ, syZ, 2n);
          const testFl = TG.generateFloor(state.field, { sigma: exSig, tieMode: state.tieMode });
          if (testFl.stats.ties > 0) {
            const firstTie = testFl.ties[0];
            if (firstTie) controller.updateChamberState({ candidateN: firstTie.n.slice() }, { silent: true });
            controller.state.inspectedKey = firstTie ? firstTie.key : c.key;
            lastHuntMsg = `Exact ∂W_k tie locked: ${testFl.stats.ties} stone(s) on boundary`;
            controller.moveSigma(exSig, { tag: 'CHAMBER_HUNT_TIE' });
            return;
          }
        }
      }
    }
    // Fallback guaranteed singular center (0,0) which has exact geometric boundary ties
    lastHuntMsg = 'Exact center (0,0) tie constellation active';
    controller.snapToCenter(state.chamberState?.approachSector ?? 0);
  }

  function huntFloatPhantom() {
    const state = controller.state;
    const fl = state.floor;
    if (fl.phantoms.length > 0 || fl.contested.length > 0) {
      const target = fl.phantoms[0] || fl.contested[0];
      controller.updateChamberState({ candidateN: target.n.slice() }, { silent: true });
      controller.state.inspectedKey = target.key;
      if (!state.layers.floatShadow) controller.toggleLayer('floatShadow', true);
      lastHuntMsg = `Float64 phantom highlighted: n=[${target.n.join(',')}]`;
      paintAll(state);
      return;
    }
    // Perturb σ cleanly by micro-ULPs near an exact boundary tie to provoke certified Float64 discrepancy
    const candList = state.field.list;
    for (let i = 0; i < candList.length; i += 4) {
      const c = candList[i];
      const W = TG.WINDOWS[c.k];
      if (!W || W.point || !W.edges?.length) continue;
      const v = W.edges[0].from;
      const sx = c.p2xf * 0.5 - v.xf;
      const sy = (c.p2yf * 0.5 - v.yf) * TG.SIN72;
      if (Math.hypot(sx, sy) > 1.38) continue;
      for (const eps of [1e-14, -1e-14, 4e-14]) {
        const probe = TG.sigmaFromActual(sx + eps, sy - eps);
        const testFl = TG.generateFloor(state.field, { sigma: probe, tieMode: state.tieMode });
        if (testFl.stats.phantoms > 0 || testFl.stats.contested > 0) {
          const target = testFl.phantoms[0] || testFl.contested[0];
          if (target) controller.updateChamberState({ candidateN: target.n.slice() }, { silent: true });
          controller.state.inspectedKey = target ? target.key : c.key;
          if (!state.layers.floatShadow) controller.toggleLayer('floatShadow', true);
          lastHuntMsg = `Float64 discrepancy provoked (${testFl.stats.phantoms} phantom, ${testFl.stats.contested} lost)`;
          controller.moveSigma(probe, { tag: 'CHAMBER_HUNT_PHANTOM' });
          return;
        }
      }
    }
    lastHuntMsg = 'Enable Float64 Shadow on current singular floor to compare boundaries';
    if (!state.layers.floatShadow) controller.toggleLayer('floatShadow', true);
    renderDetails(controller.state);
  }

  function paintWindowCanvas(state, cand) {
    if (!winCanvas || !winObs) return;
    const { width: W, height: H, dpr } = winObs.get();
    const ctx = winCanvas.getContext('2d');
    const rave = state.register === 'WILD_RAVE';
    const vellum = state.register === 'VELLUM_FOLIO';
    const cx = W * 0.5, cy = H * 0.5;
    const scale = Math.min(W, H) * 0.25;
    const [sigX, sigY] = TG.sigmaActual(state.sigma);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = vellum ? '#f4efe5' : (rave ? '#080b18' : '#050611');
    ctx.fillRect(0, 0, W, H);

    // Subtle phason domain ring (1.53 Parseval boundary)
    ctx.beginPath();
    ctx.arc(cx, cy, state.field.phasonDomainRadius * scale, 0, Math.PI * 2);
    ctx.strokeStyle = vellum ? 'rgba(26,37,56,0.16)' : 'rgba(224,179,84,0.18)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes in E_perp
    ctx.strokeStyle = vellum ? 'rgba(26,37,56,0.15)' : rave ? 'rgba(255,255,255,0.08)' : '#c5cfdf80';
    ctx.beginPath();
    ctx.moveTo(16, cy); ctx.lineTo(W - 16, cy);
    ctx.moveTo(cx, 16); ctx.lineTo(cx, H - 16);
    ctx.stroke();

    // Acceptance window W_k (centered at σ in internal E_perp)
    const wkIdx = Math.max(0, Math.min(5, cand.k));
    const Wobj = TG.WINDOWS[wkIdx];
    const sigCx = cx + sigX * scale;
    const sigCy = cy - sigY * scale;

    if (Wobj && !Wobj.point && Wobj.edges?.length) {
      ctx.beginPath();
      Wobj.edges.forEach((e, idx) => {
        const vx = sigCx + e.from.xf * scale;
        const vy = sigCy - (e.from.yf * TG.SIN72) * scale;
        if (idx === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fillStyle = rave ? 'rgba(0, 245, 212, 0.14)' : vellum ? 'rgba(224, 179, 84, 0.13)' : '#44367880';
      ctx.fill();
      ctx.strokeStyle = rave ? '#00f5d4' : '#e0b354';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (Wobj?.point) {
      ctx.strokeStyle = '#ff5c47';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sigCx, sigCy, 8, 0, Math.PI * 2); ctx.stroke();
    }

    // Plot same-layer k candidates around window W_k
    winProjCache = [];
    const list = state.field.list;
    const accSet = state.floor.accepted;
    const insidePts = [], outsidePts = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.k !== cand.k) continue;
      const sx = cx + (item.p2xf * 0.5) * scale;
      const sy = cy - (item.p2yf * 0.5 * TG.SIN72) * scale;
      winProjCache.push({ item, sx, sy });
      if (accSet.has(item.key)) insidePts.push(sx, sy);
      else outsidePts.push(sx, sy);
    }

    ctx.fillStyle = vellum ? 'rgba(26,37,56,0.22)' : 'rgba(130, 146, 175, 0.25)';
    ctx.beginPath();
    for (let i = 0; i < outsidePts.length; i += 2) {
      ctx.moveTo(outsidePts[i] + 1.5, outsidePts[i + 1]);
      ctx.arc(outsidePts[i], outsidePts[i + 1], 1.5, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = rave ? 'rgba(0, 245, 212, 0.72)' : vellum ? 'rgba(79, 209, 197, 0.72)' : '#9ebafb';
    ctx.beginPath();
    for (let i = 0; i < insidePts.length; i += 2) {
      ctx.moveTo(insidePts[i] + 2.2, insidePts[i + 1]);
      ctx.arc(insidePts[i], insidePts[i + 1], 2.2, 0, Math.PI * 2);
    }
    ctx.fill();

    // Approach sector handle radiating from σ (rotatable even off-center so user sets limit sector!)
    const sector = state.chamberState?.approachSector ?? 0;
    const appAngle = (sector * Math.PI) / 5;
    const appLen = 0.78 * scale;
    const appHx = sigCx + Math.cos(appAngle) * appLen;
    const appHy = sigCy - Math.sin(appAngle) * appLen;
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(sigCx, sigCy); ctx.lineTo(appHx, appHy); ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(appHx, appHy, 5.5, 0, Math.PI * 2); ctx.fill();

    // Active selected candidate projection π⊥(n)
    const cSx = cx + (cand.p2xf * 0.5) * scale;
    const cSy = cy - (cand.p2yf * 0.5 * TG.SIN72) * scale;
    ctx.strokeStyle = !rave && !vellum ? '#e2bcff' : '#ff3d9a';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cSx, cSy, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = !rave && !vellum ? '#e2bcff' : '#ff3d9a';
    ctx.beginPath(); ctx.arc(cSx, cSy, 3.2, 0, Math.PI * 2); ctx.fill();

    // Draggable σ center handle
    ctx.fillStyle = rave ? '#00f5d4' : '#e0b354';
    ctx.beginPath(); ctx.arc(sigCx, sigCy, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(sigCx, sigCy, 9.5, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = vellum ? '#1a2538' : '#efe9dc';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(`E⊥ W_${cand.k} · drag σ or ray (${sector * 36}°)`, 14, 20);
    ctx.fillText(`σ=(${sigX.toFixed(3)}, ${sigY.toFixed(3)})`, 14, H - 12);
    ctx.restore();
  }

  function paintPatchCanvas(state, cand) {
    if (!patchCanvas || !patchObs) return;
    const { width: W, height: H, dpr } = patchObs.get();
    const ctx = patchCanvas.getContext('2d');
    const rave = state.register === 'WILD_RAVE';
    const vellum = state.register === 'VELLUM_FOLIO';
    const cx = W * 0.5, cy = H * 0.5;
    const fl = state.floor;
    const scale = Math.min(W, H) * 0.42 / Math.max(8, fl.radius);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = vellum ? '#efe8da' : (rave ? '#070a15' : '#0e0e21');
    ctx.fillRect(0, 0, W, H);

    // Physical Penrose rhombi
    ctx.beginPath();
    for (const r of fl.rhombi) {
      const v0 = fl.vertices.get(r.key), v1 = fl.vertices.get(r.k1), v2 = fl.vertices.get(r.k3), v3 = fl.vertices.get(r.k2);
      if (!v0 || !v1 || !v2 || !v3) continue;
      ctx.moveTo(cx + v0.x * scale, cy - v0.y * scale);
      ctx.lineTo(cx + v1.x * scale, cy - v1.y * scale);
      ctx.lineTo(cx + v2.x * scale, cy - v2.y * scale);
      ctx.lineTo(cx + v3.x * scale, cy - v3.y * scale);
      ctx.closePath();
    }
    ctx.fillStyle = rave ? 'rgba(0, 245, 212, 0.08)' : (vellum ? 'rgba(26,37,56,0.06)' : 'rgba(224,179,84,0.08)');
    ctx.strokeStyle = rave ? 'rgba(157, 108, 255, 0.36)' : (vellum ? 'rgba(26,37,56,0.28)' : 'rgba(224,179,84,0.32)');
    ctx.lineWidth = 0.85;
    ctx.fill();
    ctx.stroke();

    // Accepted vertices clickable map
    patchProjCache = [];
    ctx.fillStyle = rave ? 'rgba(255, 224, 102, 0.72)' : (vellum ? '#1a2538' : 'rgba(239, 233, 220, 0.7)');
    ctx.beginPath();
    for (const c of fl.vertices.values()) {
      const sx = cx + c.x * scale;
      const sy = cy - c.y * scale;
      patchProjCache.push({ item: c, sx, sy });
      ctx.moveTo(sx + 2.1, sy);
      ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
    }
    ctx.fill();

    // Boundary ties (gold) & Float64 phantoms (crimson)
    if (fl.ties.length) {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      for (const t of fl.ties) {
        const sx = cx + t.x * scale, sy = cy - t.y * scale;
        ctx.moveTo(sx + 4.2, sy);
        ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    if (fl.phantoms.length) {
      ctx.strokeStyle = !rave && !vellum ? '#e2bcff' : '#ff3d9a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const p of fl.phantoms) {
        const sx = cx + p.x * scale, sy = cy - p.y * scale;
        patchProjCache.push({ item: p, sx, sy });
        ctx.moveTo(sx + 6, sy);
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      }
      ctx.stroke();
    }

    // Selected 5D candidate reticle in E_parallel
    const cSx = cx + cand.x * scale;
    const cSy = cy - cand.y * scale;
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cSx, cSy, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#00f5d4';
    ctx.beginPath(); ctx.arc(cSx, cSy, 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = vellum ? '#1a2538' : '#efe9dc';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(`E∥ Patch · click any stone to inspect`, 14, 20);
    ctx.fillText(`n=[${cand.n.join(',')}] · k=${cand.k}`, 14, H - 12);
    ctx.restore();
  }

  function renderDetails(state) {
    if (!root) return;
    const cand = resolveCandidate(state);
    const trace = [];
    const mask = TG.decide(cand, state.sigma, state.approach, state.tieMode, trace);
    const inside = (mask & 1) !== 0;
    const onTie = (mask & 2) !== 0;
    const esc = (mask & 4) !== 0;
    const naiveIn = (mask & 8) !== 0;

    const fl = state.floor;
    const nKey = cand.n.join(',');
    const domSig = `${fl.digest}|${fl.tieMode}|${nKey}|${mask}|${fl.stats.ties}|${fl.stats.phantoms}|${fl.stats.contested}|${state.chamberState?.approachSector}|${lastHuntMsg}`;

    for (const btn of els.tieBtns) btn.setAttribute('aria-pressed', btn.dataset.mode === fl.tieMode ? 'true' : 'false');
    for (let j = 0; j < 5; j++) {
      if (els.nVals[j]) els.nVals[j].textContent = String(cand.n[j]);
    }

    if (domSig !== lastDomSig) {
      lastDomSig = domSig;
      els.candTitle.textContent = `n = [${nKey}] · layer k = ${cand.k} · E∥(${cand.x.toFixed(3)}, ${cand.y.toFixed(3)})`;
      els.candVerdict.textContent = `Exact Z[τ]: ${inside ? 'ACCEPT' : 'REJECT'}${onTie ? ' · ∂W_k TIE' : ''}${esc ? ' · ESCALATED' : ''} | Float64: ${naiveIn ? 'ACCEPT' : 'REJECT'}${naiveIn !== inside ? ' (DISAGREEMENT!)' : ''}`;
      els.huntStatus.textContent = lastHuntMsg || `Floor ${fl.digest.slice(0, 14)}… · ${fl.stats.vertices} stones · ${fl.stats.ties} ties · ${fl.stats.phantoms} phantoms`;

      clearEl(els.traceBody);
      trace.forEach((tr, idx) => {
        const badgeClass = tr.tie ? 'text-gold' : (tr.s > 0 ? 'text-teal' : 'text-rust');
        const exText = tr.exact
          ? `a=${tr.exact[0]} b=${tr.exact[1]} (sign ${tr.rawSign})`
          : (tr.certified ? `float=${tr.cf?.toExponential(2)} > bound=${tr.bound?.toExponential(2)}` : `s=${tr.s}`);
        els.traceBody.appendChild(domEl('div', { className: 'trace-row mono' },
          domEl('span', { textContent: tr.point ? 'Point W_k' : `Edge ${idx}` }),
          domEl('span', { className: badgeClass, textContent: tr.tie ? `TIE → ${tr.rule}` : (tr.s > 0 ? 'INSIDE' : 'OUTSIDE') }),
          domEl('span', { textContent: exText })
        ));
      });
    }
    paintWindowCanvas(state, cand);
    paintPatchCanvas(state, cand);
  }

  function paintAll(state) {
    if (!root) return;
    renderDetails(state);
  }

  function mount(container) {
    root = document.createElement('section');
    root.className = 'chamber-room chamber-stage';
    root.innerHTML = `
      <div class="chamber-head">
        <div>
          <span class="micro-label">Room II · Exact Z[τ] Cut-and-Project Proof Workbench</span>
          <h2 class="chamber-title mono" data-el="candTitle">n = [1,0,0,0,0]</h2>
          <p class="mono micro-sub" data-el="candVerdict" style="margin:4px 0 0"></p>
        </div>
        <div class="action-row">
          <button type="button" class="pill" data-mode="APPROACH" aria-pressed="true">APPROACH</button>
          <button type="button" class="pill" data-mode="INCLUDE_ALL" aria-pressed="false">INCLUDE_ALL</button>
          <button type="button" class="pill" data-mode="EXCLUDE_ALL" aria-pressed="false">EXCLUDE_ALL</button>
          <button type="button" class="pill" data-act="center">(0, 0)</button>
          <button type="button" class="pill pill-gold" data-act="huntTie">Hunt Tie</button>
          <button type="button" class="pill pill-rave" data-act="huntPhantom">Hunt Phantom</button>
          <button type="button" class="pill pill-gold" data-act="commitRoom1">Commit → Room I</button>
        </div>
      </div>

      <div class="chamber-canvases">
        <div class="chamber-canvas-card">
          <canvas data-el="winCanvas" style="width:100%;height:300px;display:block;border-radius:10px;cursor:grab" aria-label="Interactive E-perp acceptance window W_k"></canvas>
        </div>
        <div class="chamber-canvas-card">
          <canvas data-el="patchCanvas" style="width:100%;height:300px;display:block;border-radius:10px;cursor:crosshair" aria-label="Interactive E-parallel Penrose patch stone picker"></canvas>
        </div>
      </div>

      <div class="chamber-sculpt">
        <div class="sculpt-row">
          <span class="micro-label" style="margin:0">5D Lattice Vector n ∈ Z⁵</span>
          <div class="sculpt-axes" data-el="sculptAxes"></div>
        </div>
        <div class="mono micro-sub" data-el="huntStatus" style="margin-top:6px"></div>
      </div>

      <div class="chamber-trace">
        <div class="micro-label">Certified Float64 Bound vs Exact BigInt Z[τ] Sign Proof</div>
        <div class="trace-list" data-el="traceBody"></div>
      </div>
    `;
    container.appendChild(root);

    const q = (sel) => root.querySelector(sel);
    winCanvas = q('[data-el="winCanvas"]');
    patchCanvas = q('[data-el="patchCanvas"]');
    els = {
      candTitle: q('[data-el="candTitle"]'),
      candVerdict: q('[data-el="candVerdict"]'),
      huntStatus: q('[data-el="huntStatus"]'),
      traceBody: q('[data-el="traceBody"]'),
      sculptAxes: q('[data-el="sculptAxes"]'),
      tieBtns: Array.from(root.querySelectorAll('[data-mode]')),
      nVals: []
    };

    for (let j = 0; j < 5; j++) {
      const minus = domEl('button', { type: 'button', className: 'pill mono', textContent: '−', title: `Decrement n[${j}]` });
      const val = domEl('span', { className: 'mono', style: 'min-width:22px;text-align:center', textContent: '0' });
      const plus = domEl('button', { type: 'button', className: 'pill mono', textContent: '+', title: `Increment n[${j}]` });
      minus.addEventListener('click', () => {
        const cur = resolveCandidate(controller.state).n.slice();
        cur[j] -= 1;
        selectCandidateN(cur);
      });
      plus.addEventListener('click', () => {
        const cur = resolveCandidate(controller.state).n.slice();
        cur[j] += 1;
        selectCandidateN(cur);
      });
      els.nVals.push(val);
      els.sculptAxes.appendChild(domEl('div', { className: 'sculpt-axis' },
        domEl('span', { className: 'mono micro-sub', textContent: `n${j}` }),
        minus,
        val,
        plus
      ));
    }

    winObs = observeCanvasSize(winCanvas, { maxDpr: 2, minWidth: 260, minHeight: 240, onResize: () => paintAll(controller.state) });
    patchObs = observeCanvasSize(patchCanvas, { maxDpr: 2, minWidth: 260, minHeight: 240, onResize: () => paintAll(controller.state) });

    // Left canvas interaction: drag σ in E_perp OR drag yellow approach ray handle
    const winToInternal = (ev) => {
      const rect = winCanvas.getBoundingClientRect();
      const m = winObs.get();
      const cx = m.width * 0.5, cy = m.height * 0.5;
      const scale = Math.min(m.width, m.height) * 0.25;
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      return {
        sx, sy,
        x: (sx - cx) / scale,
        y: (cy - sy) / scale,
        cx, cy, scale
      };
    };

    winCanvas.addEventListener('pointerdown', (ev) => {
      const p = winToInternal(ev);
      const [sigX, sigY] = TG.sigmaActual(controller.state.sigma);
      const sector = controller.state.chamberState?.approachSector ?? 0;
      const appAng = (sector * Math.PI) / 5;
      const appX = p.cx + (sigX + Math.cos(appAng) * 0.78) * p.scale;
      const appY = p.cy - (sigY + Math.sin(appAng) * 0.78) * p.scale;
      if (Math.hypot(p.sx - appX, p.sy - appY) <= 18) {
        activeDrag = 'approach';
      } else {
        activeDrag = 'sigma';
        // Clicking near a dual candidate picks it if not dragging σ
        let best = null, bestD2 = 10 * 10;
        for (const item of winProjCache) {
          const d2 = (item.sx - p.sx) ** 2 + (item.sy - p.sy) ** 2;
          if (d2 < bestD2) { bestD2 = d2; best = item.item; }
        }
        const sigCx = p.cx + sigX * p.scale, sigCy = p.cy - sigY * p.scale;
        if (best && Math.hypot(p.sx - sigCx, p.sy - sigCy) > 18) {
          selectCandidateN(best.n);
          activeDrag = null;
          return;
        }
      }
      try { winCanvas.setPointerCapture(ev.pointerId); } catch {}
    });

    winCanvas.addEventListener('pointermove', (ev) => {
      if (!activeDrag) return;
      const p = winToInternal(ev);
      if (activeDrag === 'approach') {
        const [sigX, sigY] = TG.sigmaActual(controller.state.sigma);
        let ang = Math.atan2(p.y - sigY, p.x - sigX);
        if (ang < 0) ang += Math.PI * 2;
        const sector = Math.round((ang / (Math.PI * 2)) * 10) % 10;
        controller.updateChamberState({ approachSector: sector }, { silent: true });
        if (TG.sigmaIsCenter(controller.state.sigma)) controller.snapToCenter(sector);
        else paintAll(controller.state);
      } else {
        const maxR = Math.min(1.42, controller.state.field.phasonDomainRadius - 0.04);
        let nx = p.x, ny = p.y;
        const r = Math.hypot(nx, ny);
        if (r > maxR) { nx = (nx / r) * maxR; ny = (ny / r) * maxR; }
        lastHuntMsg = `Live E⊥ phason σ=(${nx.toFixed(3)}, ${ny.toFixed(3)})`;
        controller.moveSigma(TG.sigmaFromActual(nx, ny), { tag: 'CHAMBER_WIN_DRAG' });
      }
    });
    const endWinDrag = (ev) => {
      activeDrag = null;
      try { if (winCanvas.hasPointerCapture(ev.pointerId)) winCanvas.releasePointerCapture(ev.pointerId); } catch {}
    };
    winCanvas.addEventListener('pointerup', endWinDrag);
    winCanvas.addEventListener('pointercancel', endWinDrag);
    winCanvas.addEventListener('dblclick', () => controller.snapToCenter(controller.state.chamberState?.approachSector ?? 0));

    // Right canvas interaction: click any Penrose vertex to pick n ∈ Z^5
    patchCanvas.addEventListener('pointerdown', (ev) => {
      const rect = patchCanvas.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      let best = null, bestD2 = 16 * 16;
      for (const entry of patchProjCache) {
        const d2 = (entry.sx - sx) ** 2 + (entry.sy - sy) ** 2;
        if (d2 < bestD2) { bestD2 = d2; best = entry.item; }
      }
      if (best) {
        lastHuntMsg = `Picked physical stone n=[${best.n.join(',')}] (k=${best.k})`;
        selectCandidateN(best.n);
      }
    });

    for (const btn of els.tieBtns) {
      btn.addEventListener('click', () => {
        controller.updateChamberState({ tieMode: btn.dataset.mode }, { silent: true });
        controller.setTieMode(btn.dataset.mode);
      });
    }
    q('[data-act="center"]').addEventListener('click', () => {
      const sector = controller.state.chamberState?.approachSector ?? 0;
      controller.snapToCenter(sector);
    });
    q('[data-act="huntTie"]').addEventListener('click', huntBoundaryTie);
    q('[data-act="huntPhantom"]').addEventListener('click', huntFloatPhantom);
    q('[data-act="commitRoom1"]').addEventListener('click', () => {
      const cand = resolveCandidate(controller.state);
      controller.updateChamberState({
        candidateN: cand.n.slice(),
        tieMode: controller.state.tieMode
      }, { silent: true });
      controller.setRoom('featured');
    });

    lastDomSig = '';
    lastHuntMsg = '';
    paintAll(controller.state);
  }

  function onState(state) {
    paintAll(state);
  }

  function onClock(clockSnap, state, reason = '') {
    if (!root) return;
    if (reason === 'MATHEMATICAL_UPDATE' || reason === 'EVENT_RECORDED' || reason === 'RESYNTHESIS') return;
    // Repaint canvases only when phason is auto-orbiting/animating; DOM checks dirty sig cleanly
    if (state.layers.autoOrbit || state.loopPlayback.active || state.burstPlayback.active) {
      paintAll(state);
    }
  }

  function unmount() {
    if (winObs) { winObs.dispose(); winObs = null; }
    if (patchObs) { patchObs.dispose(); patchObs = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  return { mount, onState, onClock, unmount };
}
