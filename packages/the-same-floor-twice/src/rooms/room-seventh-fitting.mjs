/**
 * Room VI · PROOF AGAINST FLOAT — Illuminated 3D Perspective Dual-Catastrophe Canyon
 * (Inheritance 4 · Kenough’s Seventh Fitting)
 *
 * Sculpted 3D perspective catastrophe landscape:
 *   - Golden algebraic Q rank = 2 skybridge spanning the entire scale horizon (1e-2 → 1e-16)
 *   - Float64 relative SVD terrace shearing off the 1e-9 cliff into a crimson wireframe abyss
 *   - Electric magenta Fibonacci F_{n+1} − F_n·τ crystal ridge collapsing at n ≈ 38
 *   - Interactive direct canvas scrubbing, open monumental Syne metrics, BigInt Z[τ] ladder,
 *     parNorm2 qualification witness, and four strictly orthogonal HostClockScheduler clocks.
 */
import { evaluateClaimRelativeV7 } from '../../antecedent/td613-rendering-apparatus-vi-v1/companions/atlas-goa/goa-v07-engine.mjs';
import { invertMatrixFloat } from '../../antecedent/td613-rendering-apparatus-vi-v1/companions/atlas-goa/atlas-math-runtime-successor.mjs';
import * as TG from '../tau-gate/index.mjs';
import { domEl, clearEl } from '../app/safe-dom.mjs';
import { observeCanvasSize } from '../app/canvas-utils.mjs';

export function createSeventhFittingRoom(controller) {
  let root = null;
  let epsExp = -13;
  let fibN = 45;
  let scrubbing = false;
  let els = {};
  let sizeObs = null;
  let cliffCache = { key: '', canvas: null };
  let clockCells = null;

  const goaCurve = [];
  for (let e = -2; e >= -16; e--) {
    const res = evaluateClaimRelativeV7([[1, 0], [0, Math.pow(10, e)]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
    goaCurve.push({
      e,
      qRank: res.stratum_1_exact_algebraic_Q.exact_full_operator_rank_Q,
      fRank: res.stratum_2_numerical_retention_and_truncation.relative_svd_float64.numerical_rank
    });
  }

  const fibCurve = [];
  let fa = 1n, fb = 1n;
  for (let n = 1; n <= 70; n++) {
    if (n >= 10) {
      const fVal = Math.abs(Number(fb) - Number(fa) * TG.TAU);
      const trueMag = Math.pow(TG.TAU, -n);
      const relErr = fVal === 0 ? 1 : Math.min(1, Math.abs(fVal - trueMag) / Math.max(1e-30, trueMag));
      fibCurve.push({ n, fVal, collapsed: fVal === 0 || n >= 38, relErr });
    }
    const nx = fa + fb; fa = fb; fb = nx;
  }

  function ensureCliffCache(W, H, dpr) {
    const reg = controller.state.register;
    const key = `${W}x${H}@${dpr}|${reg}|${fibN}`;
    if (cliffCache.key === key && cliffCache.canvas) return cliffCache.canvas;

    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(W * dpr));
    off.height = Math.max(1, Math.round(H * dpr));
    const ctx = off.getContext('2d');
    const dark = reg !== 'VELLUM_FOLIO';
    const rave = reg === 'WILD_RAVE';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep nocturnal horizon gradient
    if (rave) {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#090720');
      bg.addColorStop(0.5, '#170a32');
      bg.addColorStop(1, '#220718');
      ctx.fillStyle = bg;
    } else if (dark) {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#070812');
      bg.addColorStop(1, '#15142c');
      ctx.fillStyle = bg;
    } else {
      ctx.fillStyle = '#faf6ee';
    }
    ctx.fillRect(0, 0, W, H);

    const padL = 52, padR = 26, padT = 36, padB = 38;
    const pw = W - padL - padR, ph = H - padT - padB;
    const xOfE = (e) => padL + ((-2 - e) / 14) * pw;
    const yRank = (r) => padT + ph * (r === 2 ? 0.22 : 0.78);

    // 2. Perspective terrain floor
    const vanX = W * 0.52, vanY = padT + ph * 0.14;
    ctx.save();
    for (let row = 0; row <= 8; row++) {
      const f = Math.pow(row / 8, 1.55);
      const y = vanY + (H - padB - vanY) * f;
      ctx.strokeStyle = dark
        ? `rgba(${rave ? '157,108,255' : '228,182,83'}, ${(0.04 + f * 0.12).toFixed(3)})`
        : `rgba(22, 32, 51, ${(0.04 + f * 0.08).toFixed(3)})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }
    for (let e = -2; e >= -16; e--) {
      const xBot = xOfE(e);
      const xTop = vanX + (xBot - vanX) * 0.34;
      const major = e % 2 === 0;
      ctx.strokeStyle = dark
        ? (e <= -9 ? `rgba(255, 77, 109, ${major ? 0.24 : 0.09})` : `rgba(${rave ? '0,245,212' : '197,207,223'}, ${major ? 0.16 : 0.06})`)
        : `rgba(22, 32, 51, ${major ? 0.14 : 0.06})`;
      ctx.lineWidth = major ? 0.9 : 0.55;
      ctx.beginPath(); ctx.moveTo(xTop, vanY); ctx.lineTo(xBot, H - padB); ctx.stroke();

      if (major) {
        ctx.fillStyle = dark ? 'rgba(218, 224, 248, 0.62)' : 'rgba(22, 32, 51, 0.64)';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(`1e${e}`, xBot - 13, H - 14);
      }
    }
    ctx.restore();

    // 3. Truncation chasm
    const cliffX = xOfE(-9);
    const dangerGrad = ctx.createLinearGradient(cliffX, padT, W - padR, H - padB);
    dangerGrad.addColorStop(0, dark ? 'rgba(255, 77, 109, 0.04)' : 'rgba(166, 52, 32, 0.04)');
    dangerGrad.addColorStop(1, dark ? 'rgba(255, 77, 109, 0.28)' : 'rgba(166, 52, 32, 0.16)');
    ctx.fillStyle = dangerGrad;
    ctx.fillRect(cliffX, padT, W - padR - cliffX, ph);

    const goldCol = dark ? '#ffe066' : '#9a6911';
    const rustCol = dark ? '#ff4d6d' : '#a63420';
    const magCol = rave ? '#ff3d9a' : (dark ? '#b8a3f2' : '#175c67');

    const qGrad = ctx.createLinearGradient(0, yRank(2), 0, yRank(2) + 46);
    qGrad.addColorStop(0, dark ? 'rgba(255, 224, 102, 0.22)' : 'rgba(154, 105, 17, 0.14)');
    qGrad.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = qGrad;
    ctx.fillRect(padL, yRank(2), pw, 46);

    ctx.beginPath();
    ctx.moveTo(xOfE(-2), H - padB);
    goaCurve.forEach((pt) => ctx.lineTo(xOfE(pt.e), yRank(pt.fRank) + 5));
    ctx.lineTo(xOfE(-16), H - padB);
    ctx.closePath();
    const fGrad = ctx.createLinearGradient(0, yRank(2), 0, H - padB);
    fGrad.addColorStop(0, dark ? 'rgba(255, 77, 109, 0.20)' : 'rgba(166, 52, 32, 0.12)');
    fGrad.addColorStop(1, 'rgba(255, 77, 109, 0.02)');
    ctx.fillStyle = fGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(padL, H - padB);
    fibCurve.forEach((fp, i) => {
      const x = padL + (i / Math.max(1, fibCurve.length - 1)) * pw;
      const surv = fp.collapsed ? 0 : Math.max(0, 1 - fp.relErr);
      const y = padT + ph * (0.93 - surv * 0.54);
      ctx.lineTo(x, y);
    });
    ctx.lineTo(padL + pw, H - padB);
    ctx.closePath();
    const mGrad = ctx.createLinearGradient(0, padT + ph * 0.36, 0, H - padB);
    mGrad.addColorStop(0, dark ? 'rgba(255, 61, 154, 0.22)' : 'rgba(23, 92, 103, 0.12)');
    mGrad.addColorStop(1, 'rgba(255, 61, 154, 0.01)');
    ctx.fillStyle = mGrad;
    ctx.fill();

    // Primary ridges (double-stroke halo replacing shadowBlur)
    const strokeRidge = (buildPath, col, w) => {
      ctx.beginPath();
      buildPath();
      if (dark) {
        ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = col; ctx.lineWidth = w * 3; ctx.stroke(); ctx.restore();
      }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    strokeRidge(() => {
      goaCurve.forEach((pt, i) => { const x = xOfE(pt.e), y = yRank(pt.qRank); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    }, goldCol, 2.8);
    for (let e = -2; e >= -16; e -= 2) {
      const x = xOfE(e), y = yRank(2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = goldCol; ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }

    strokeRidge(() => {
      goaCurve.forEach((pt, i) => { const x = xOfE(pt.e), y = yRank(pt.fRank) + 5; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    }, rustCol, 2.4);

    strokeRidge(() => {
      fibCurve.forEach((fp, i) => {
        const x = padL + (i / Math.max(1, fibCurve.length - 1)) * pw;
        const surv = fp.collapsed ? 0 : Math.max(0, 1 - fp.relErr);
        const y = padT + ph * (0.93 - surv * 0.54);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
    }, magCol, 2.2);

    const fibFrac = Math.max(0, Math.min(1, (fibN - 10) / 60));
    const fibX = padL + fibFrac * pw;
    const fibPt = fibCurve[Math.min(fibCurve.length - 1, Math.max(0, fibN - 10))];
    const fibY = padT + ph * (0.93 - (fibPt?.collapsed ? 0 : Math.max(0, 1 - (fibPt?.relErr || 0))) * 0.54);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(fibX, fibY, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = magCol;
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`n=${fibN}`, Math.min(W - 64, fibX + 7), fibY - 7);

    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = goldCol;
    ctx.fillText(W<680?'Q · RANK 2':'EXACT ALGEBRAIC Q SKYBRIDGE · RANK = 2 (scale-invariant)', padL + 10, yRank(2) - 12);
    ctx.fillStyle = rustCol;
    ctx.fillText(W<680?'SVD · RANK 1':'FLOAT64 SVD CLIFF → TRUNCATED TO RANK 1', W<680?padL+10:Math.min(W - 310, cliffX + 14), yRank(1) - 12);
    ctx.fillStyle = magCol;
    ctx.fillText(W<680?'FIB · n ≈ 38':'FIBONACCI Fₙ₊₁ − Fₙ·τ FLOAT64 RIDGE → COLLAPSES AT n ≈ 38', padL + 10, padT + ph * 0.56);

    cliffCache = { key, canvas: off };
    return off;
  }

  function paintCliffCanvas(t = 0) {
    const canvas = els.cliffCanvas;
    if (!canvas || !sizeObs) return;
    const { width: W, dpr } = sizeObs.get();
    const H = 310;
    const legend=root.querySelector('[data-el=cliffLegend]'); if(legend && legend.hidden !== (W>=680)) legend.hidden=W>=680;
    const expectedBw = Math.round(W * dpr), expectedBh = Math.round(H * dpr);
    if (canvas.width !== expectedBw || canvas.height !== expectedBh) {
      canvas.width = expectedBw;
      canvas.height = expectedBh;
    }
    const ctx = canvas.getContext('2d');
    const reg = controller.state.register;
    const dark = reg !== 'VELLUM_FOLIO';
    const cached = ensureCliffCache(W, H, dpr);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(cached, 0, 0, W, H);

    const padL = 52, padR = 26, padT = 36, padB = 38;
    const pw = W - padL - padR, ph = H - padT - padB;
    const xOfE = (e) => padL + ((-2 - e) / 14) * pw;
    const yRank = (r) => padT + ph * (r === 2 ? 0.22 : 0.78);
    const tealCol = reg === 'OBSIDIAN_CAUSTIC' ? '#c5cfdf' : dark ? '#00f5d4' : '#175c67';
    const curX = xOfE(epsExp);

    ctx.strokeStyle = tealCol;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(curX, padT - 10); ctx.lineTo(curX, H - padB); ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(curX, yRank(epsExp <= -12 ? 1 : 2) + 5);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = tealCol;
    const pulseS = 4.2 + 0.8 * Math.sin(t * 3.2);
    ctx.fillRect(-pulseS, -pulseS, pulseS * 2, pulseS * 2);
    ctx.restore();

    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = tealCol;
    ctx.fillText(`ε = 1e${epsExp}`, Math.min(W - 88, curX + 8), padT + 8);
    ctx.restore();
  }

  function renderGoa() {
    if (!root) return;
    const eps = Math.pow(10, epsExp);
    const res = evaluateClaimRelativeV7([[1, 0], [0, eps]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
    const s1 = res.stratum_1_exact_algebraic_Q;
    const s2 = res.stratum_2_numerical_retention_and_truncation;
    const s3q = res.stratum_3_exact_claim_statistical_estimability?.exact_kkt_q_resolution;
    const inv = invertMatrixFloat([[eps, 0, 0], [0, eps, 0], [0, 0, eps]]);
    const invDiag = inv?.[0]?.[0];

    paintCliffCanvas(controller.state.clock.snapshot().domains.ambient);
    els.epsLabel.textContent = `ε = 10^(${epsExp}) = ${eps.toExponential(0)}`;
    const diverge = s1.exact_full_operator_rank_Q !== s2.relative_svd_float64.numerical_rank;
    clearEl(els.goaOut);
    els.goaOut.append(
      domEl('div', null,
        domEl('div', { className: 'micro-label', textContent: 'Exact Algebraic Q (Stratum 1 & 3)' }),
        domEl('div', { className: 'open-metric-num text-gold', textContent: `rank = ${s1.exact_full_operator_rank_Q}` }),
        domEl('div', { className: 'mono micro-sub' },
          `status: ${s1.status} · exact BLUE var(Q): `,
          domEl('b', { textContent: String(s3q?.exact_blue_variance_Q ?? '—') })
        )
      ),
      domEl('div', null,
        domEl('div', { className: 'micro-label', textContent: 'Float64 Relative SVD (Stratum 2)' }),
        domEl('div', { className: `open-metric-num ${diverge ? 'text-rust' : 'text-teal'}`, textContent: `rank = ${s2.relative_svd_float64.numerical_rank}` }),
        domEl('div', { className: 'mono micro-sub', textContent: `truncated dirs: ${s2.relative_svd_float64.truncated_direction_count_raw} · ${diverge ? '⚠ RANK TRUNCATED BY FLOAT' : 'agrees above tolerance'}` })
      ),
      domEl('div', null,
        domEl('div', { className: 'micro-label', textContent: 'Scale-Safe Inversion on ε·I₃ (κ = 1)' }),
        domEl('div', { className: 'open-metric-num text-teal', textContent: Number.isFinite(invDiag) ? invDiag.toExponential(2) : String(invDiag) }),
        domEl('div', { className: 'mono micro-sub', textContent: `Well-conditioned tiny scale ≠ singularity (expected ${(1 / eps).toExponential(2)})` })
      )
    );
  }

  function renderFibonacci() {
    if (!root) return;
    let a = 1n, b = 1n;
    for (let i = 1; i < fibN; i++) { const nx = a + b; a = b; b = nx; }
    const val = TG.zt.zt(b, -a);
    const tr = TG.zt.signTrace(val);
    const floatVal = Number(b) - Number(a) * TG.TAU;
    const exactSign = tr.sign;
    const floatSign = floatVal > 0 ? 1 : (floatVal < 0 ? -1 : 0);
    const failed = floatSign !== exactSign || Math.abs(floatVal) === 0;

    els.fibLabel.textContent = `n = ${fibN} · F_${fibN + 1} − F_${fibN}·τ`;
    clearEl(els.fibOut);
    els.fibOut.append(
      domEl('div', { className: `verdict-line ${failed ? 'verdict-disagree' : ''}` },
        domEl('strong', { textContent: `BigInt Z[τ]: ${TG.zt.show(val)}` }),
        domEl('span', { className: 'mono text-teal', textContent: `exact sign: ${exactSign > 0 ? '+1' : '−1'}` }),
        domEl('span', { className: `mono ${failed ? 'text-rust' : ''}`, textContent: `float64: ${floatVal.toExponential(6)} (${failed ? '⚠ COLLAPSED' : 'matches'})` })
      ),
      domEl('div', { className: 'mono micro-sub', textContent: String(tr.steps[1]) })
    );
    paintCliffCanvas(controller.state.clock.snapshot().domains.ambient);
  }

  function ensureClockCells() {
    if (clockCells || !els.clockGrid) return clockCells;
    clearEl(els.clockGrid);
    const makeCell = (title, ddCls, subInit) => {
      const dd = domEl('dd', { className: ddCls });
      const sub = domEl('div', { className: 'micro-sub', textContent: subInit });
      const wrap = domEl('div', null, domEl('dt', { textContent: title }), dd, sub);
      els.clockGrid.appendChild(wrap);
      return { dd, sub, lastVal: '', lastSub: subInit };
    };
    clockCells = {
      amb: makeCell('1 · ambient (τ_ambiance)', 'mono text-gold', 'host pump active'),
      math: makeCell('2 · mathematical (τ_theory)', 'mono text-teal', 'independent of ambient freeze'),
      evt: makeCell('3 · eventHistory (τ_event)', 'mono', 'last: —'),
      res: makeCell('4 · resynthesis (τ_resynth)', 'mono', 'last: —')
    };
    return clockCells;
  }

  function renderClocks(snap) {
    if (!root || !els.clockGrid) return;
    const c = ensureClockCells();
    if (!c) return;
    const d = snap.domains;
    const setCell = (cell, v, sub = null) => {
      if (cell.lastVal !== v) { cell.dd.textContent = v; cell.lastVal = v; }
      if (sub !== null && cell.lastSub !== sub) { cell.sub.textContent = sub; cell.lastSub = sub; }
    };
    setCell(c.amb, `${d.ambient.toFixed(2)} s`, snap.ambient_frozen ? 'FROZEN (Rest / Reduced Motion)' : 'host pump active');
    setCell(c.math, d.mathematical.toFixed(4));
    setCell(c.evt, String(d.eventHistory), `last: ${snap.lastEventTag || '—'}`);
    setCell(c.res, String(d.resynthesis), `last: ${snap.lastResynthesisTag || '—'}`);
  }

  const onWinUp = () => { scrubbing = false; };

  function mount(container) {
    root = document.createElement('section');
    root.className = 'editorial-room';
    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <div class="micro-label" style="margin-bottom:2px">VI · Proof Against Float · 3D Perspective Dual-Catastrophe Canyon (Drag directly across the cliff)</div>
        <div class="action-row">
          <span class="mono micro-sub text-teal" data-el="epsLabel"></span>
          <input type="range" min="-16" max="-2" step="1" value="-13" data-ctl="eps" style="width:168px" aria-label="Scale exponent log10 epsilon">
        </div>
      </div>

      <canvas class="cliff-canvas" data-el="cliffCanvas" aria-label="3D perspective exact Q vs Float64 SVD and Fibonacci collapse canyon"></canvas>

      <div class="cliff-legend mono" data-el="cliffLegend" hidden>
        <span><b>Q</b> · Exact algebraic Q skybridge — rank 2 (scale-invariant)</span>
        <span><b>SVD</b> · Float64 SVD cliff — truncated to rank 1</span>
        <span><b>FIB</b> · Fibonacci Fₙ₊₁ − Fₙ·τ Float64 ridge — collapses at n ≈ 38</span>
      </div>
      <div class="open-metrics" data-el="goaOut"></div>

      <div class="editorial-split" style="margin-top:26px">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
            <span class="micro-label" style="margin:0">Z[τ] Fibonacci Cancellation Ladder</span>
            <span class="mono micro-sub text-gold" data-el="fibLabel"></span>
          </div>
          <input type="range" min="10" max="75" step="1" value="45" data-ctl="fib" style="width:100%;margin-bottom:12px" aria-label="Fibonacci index n">
          <div data-el="fibOut"></div>

          <div style="margin-top:22px;padding-top:16px;border-top:1px solid var(--hairline)">
            <div class="micro-label">Exact arithmetic · regression comparison</div>
            <p class="micro-sub" style="margin:0;line-height:1.58">
              An earlier derivation omitted a factor of 2 in the cross terms (<span class="mono">1,510</span> disk discrepancies at <span class="mono">R = 11</span>).
              The successor repair reduces discrepancies to <strong class="text-teal">0</strong> (max float delta
              <span class="mono">8.53×10⁻¹⁴</span>), replaces BFS with exact Parseval sphere enumeration
              (recovering 20 missed boundary-halo points), and records zero discrepancies across 99,582 oracle tests.
              The original derivation and verification record are preserved in the companion archive.
            </p>
          </div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
            <span class="micro-label" style="margin:0">Four Orthogonal Clocks (<span class="mono">HostClockScheduler</span>)</span>
            <div class="action-row">
              <button type="button" class="pill" data-clk="step">+100ms</button>
              <button type="button" class="pill" data-clk="math">Math +0.1</button>
              <button type="button" class="pill" data-clk="evt">Event</button>
              <button type="button" class="pill pill-gold" data-clk="resynth">Resynth</button>
            </div>
          </div>
          <dl class="meta-strip" data-el="clockGrid"></dl>
          <p class="micro-sub mono" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--hairline)">
            Above n ≈ 38, IEEE-754 float64 exhausts its 53-bit significand on Fₙ₊₁ − Fₙ·τ; zt.mjs proves exact signs
            by comparing u² against 5b² in arbitrary-precision BigInt. All four clocks remain strictly orthogonal; Rest
            freezes ambient time without halting mathematical inspection or event recording.
          </p>
        </div>
      </div>
    `;
    container.appendChild(root);

    const q = (s) => root.querySelector(s);
    els = {
      cliffCanvas: q('[data-el="cliffCanvas"]'),
      epsLabel: q('[data-el="epsLabel"]'),
      goaOut: q('[data-el="goaOut"]'),
      fibLabel: q('[data-el="fibLabel"]'),
      fibOut: q('[data-el="fibOut"]'),
      clockGrid: q('[data-el="clockGrid"]')
    };

    const epsSlider = q('[data-ctl="eps"]');
    epsSlider.addEventListener('input', (e) => { epsExp = +e.target.value; renderGoa(); });

    const scrubCliff = (ev) => {
      const r = els.cliffCanvas.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (ev.clientX - r.left - 52) / Math.max(1, r.width - 78)));
      epsExp = Math.round(-2 - frac * 14);
      epsSlider.value = String(epsExp);
      renderGoa();
    };
    els.cliffCanvas.addEventListener('pointerdown', (e) => { scrubbing = true; scrubCliff(e); });
    els.cliffCanvas.addEventListener('pointermove', (e) => { if (scrubbing) scrubCliff(e); });
    window.addEventListener('pointerup', onWinUp);

    q('[data-ctl="fib"]').addEventListener('input', (e) => { fibN = +e.target.value; renderFibonacci(); });
    q('[data-clk="step"]').addEventListener('click', () => { controller.state.clock.step(100); renderClocks(controller.state.clock.snapshot()); });
    q('[data-clk="math"]').addEventListener('click', () => { controller.state.clock.advanceMathematical(0.1); renderClocks(controller.state.clock.snapshot()); });
    q('[data-clk="evt"]').addEventListener('click', () => { controller.state.clock.recordEvent('SEVENTH_FITTING_WITNESS'); renderClocks(controller.state.clock.snapshot()); });
    q('[data-clk="resynth"]').addEventListener('click', () => { controller.state.clock.markResynthesis('MANUAL_RESYNTHESIS'); renderClocks(controller.state.clock.snapshot()); });

    sizeObs = observeCanvasSize(els.cliffCanvas, { maxDpr: 2, minHeight: 310, onResize: () => paintCliffCanvas(controller.state.clock.snapshot().domains.ambient) });
    renderGoa();
    renderFibonacci();
    renderClocks(controller.state.clock.snapshot());
  }

  function onState(state) {
    if (!root) return;
    paintCliffCanvas(state.clock.snapshot().domains.ambient);
    renderClocks(state.clock.snapshot());
  }
  function onClock(snap) {
    if (!root) return;
    renderClocks(snap);
    paintCliffCanvas(snap.domains.ambient);
  }
  function unmount() {
    window.removeEventListener('pointerup', onWinUp);
    if (sizeObs) { sizeObs.dispose(); sizeObs = null; }
    cliffCache = { key: '', canvas: null };
    clockCells = null;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  return { mount, onState, onClock, unmount };
}
