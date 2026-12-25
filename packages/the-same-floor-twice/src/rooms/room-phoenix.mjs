/**
 * Room IV · THE PHASONIC ORRERY — Full-Bleed 100vw × 100vh Celestial Harmonic Instrument
 * (Inheritance 2 · Antigravity Phoenix)
 *
 * Layered 10-fold quasicrystal interference observatory:
 *   - 5 concentric golden-ratio phase-echo harmonic shells (τ⁻ᵏ)
 *   - 10 volumetric radial caustic light shafts locked to Butlerian logarithmic spokes
 *   - Glowing live Z[τ] Penrose vertex core pulsing with H(u, γ)
 *   - 60 harmonic fairy-sparkler orbits + outer astronomical degree dial
 *   - Unaltered horizontal stave & Inquiry Lens preserved inside `Archive / Lens`
 */
import { renderPhasonicStaveSVG, classifyClauseSyntax } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/phasonic-stave.mjs';
import { computePhasonicInterference, analyzeSeedSemantics } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/design-grammar.mjs';
import { computeOrderAsymmetry, computeNullCollapseProbe, renderSensitivityDistributionSVG } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/inquiry-lens.mjs';
import { buildGrainCorpus, composeBiasGrain } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-grain.mjs';
import * as TG from '../tau-gate/index.mjs';
import { domEl, clearEl, sanitizeSvgMarkup } from '../app/safe-dom.mjs';
import { observeCanvasSize, createGlowSpriteBank, drawGlowSprite } from '../app/canvas-utils.mjs';

const FAIRY_HARMONICS = Array.from({ length: 64 }, (_, i) => ({
  u0: i / 64,
  speed: 0.015 + (i % 9) * 0.0048,
  radialBias: ((i * 37) % 100) / 100 - 0.5,
  ringLayer: i % 3,
  phase: i * 1.61803398875,
  spriteIdx: i % 3
}));

const PHOENIX_SPRITES_RGB = [
  [0, 245, 212],
  [255, 61, 154],
  [255, 224, 102]
];

const COSMIC_DUST = Array.from({ length: 75 }, (_, i) => ({
  x: ((i * 73.13 + 17) % 100) / 100,
  y: ((i * 41.79 + 29) % 100) / 100,
  r: 0.7 + (i % 3) * 0.65,
  ph: i * 2.13
}));

const CLAUSE_META = {
  SEMICOLON_EQUIPOLLENCE: { color: '#00f5d4', light: '#175c67', short: '; equipollence' },
  EM_DASH_SHEAR: { color: '#ff4d6d', light: '#a63420', short: '— shear' },
  COLON_SUSPENSION: { color: '#ffe066', light: '#9a6911', short: ': suspension' },
  PERIODIC_BASELINE: { color: '#9d6cff', light: '#5c6678', short: '· baseline' }
};

export function createPhoenixRoom(controller) {
  let root = null;
  let archiveOpen = false;
  let gamma = 0.92, phaseOffset = 0.14, slippage = 0.38, parataxis = 0.62;
  let lensWeight = 0.68, nullCheck = false;
  let coupleToFloor = true;
  let dragging = false;
  let els = {};
  let sizeObs = null;
  let coreCache=null;
  let bgCache=null;
  const fairySprites = createGlowSpriteBank(PHOENIX_SPRITES_RGB, 64);
  const goldSprites = createGlowSpriteBank([[228, 182, 83]], 64);

  function activeParams(st) {
    if (coupleToFloor) {
      const [sx, sy] = TG.sigmaActual(st.sigma);
      return {
        g: Math.min(1.75, 0.52 + Math.hypot(sx, sy) * 0.92),
        ph: (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI),
        sl: Math.min(1, st.cumulativeFlips / 900),
        px: st.floor.tieMode === 'APPROACH' ? 0.58 : 0.96
      };
    }
    return { g: gamma, ph: phaseOffset, sl: slippage, px: parataxis };
  }

  function styleStaveSvg(svg, reg) {
    if (reg === 'VELLUM_FOLIO') return svg;
    if (reg === 'OBSIDIAN_CAUSTIC') return svg
      .replace(/#182234|#111827/gi,'#c5cfdf').replace(/#b88628|#9e6d14/gi,'#d9bc7a')
      .replace(/#b5452e|#a63722/gi,'#bba4e8').replace(/#faf6ee|#ffffff/gi,'transparent');
    return svg
      .replace(/stroke="#182234"/gi, 'stroke="#00f5d4"')
      .replace(/stroke="#111827"/gi, 'stroke="#00f5d4"')
      .replace(/stroke="#b88628"/gi, 'stroke="#ffe066"')
      .replace(/stroke="#9e6d14"/gi, 'stroke="#ffe066"')
      .replace(/stroke="#b5452e"/gi, 'stroke="#ff3d9a"')
      .replace(/stroke="#a63722"/gi, 'stroke="#ff3d9a"')
      .replace(/fill="#faf6ee"/gi, 'fill="transparent"')
      .replace(/fill="#ffffff"/gi, 'fill="transparent"');
  }

  function paintOrrery(clockSnap) {
    const canvas = els.orreryCanvas;
    if (!canvas || !sizeObs) return;
    const { width: W, height: H, dpr } = sizeObs.get();
    const ctx = canvas.getContext('2d');
    const st = controller.state;
    const reg = st.register;
    const dark = reg !== 'VELLUM_FOLIO';
    const rave = reg === 'WILD_RAVE';
    const { g, ph, sl, px } = activeParams(st);
    const t = clockSnap.domains.ambient;
    const drift = t * 0.036;

    const cx = W > 960 ? W * 0.54 : W * 0.5;
    const cy = H * 0.49;
    const minDim = Math.min(W, H);
    const baseR = minDim * 0.30;
    const amp = minDim * 0.095;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Rich cosmic nebula ground & static astronomical degree bezel (cached per size/register)
    const outerDialR = baseR + amp * 1.48;
    const bgKey = `${W}|${H}|${dpr}|${reg}`;
    if (!bgCache || bgCache.key !== bgKey) {
      const bc = bgCache?.canvas || document.createElement('canvas');
      bc.width = Math.max(1, Math.round(W * dpr));
      bc.height = Math.max(1, Math.round(H * dpr));
      const bctx = bc.getContext('2d');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rave) {
        const bg = bctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(W, H) * 0.72);
        bg.addColorStop(0, '#2a1252');
        bg.addColorStop(0.32, '#110c2e');
        bg.addColorStop(0.68, '#060716');
        bg.addColorStop(1, '#020308');
        bctx.fillStyle = bg;
      } else if (dark) {
        const bg = bctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(W, H) * 0.72);
        bg.addColorStop(0, '#181f30');
        bg.addColorStop(0.5, '#090c14');
        bg.addColorStop(1, '#04060b');
        bctx.fillStyle = bg;
      } else {
        const bg = bctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.72);
        bg.addColorStop(0, '#faf6ee');
        bg.addColorStop(1, '#eae2d0');
        bctx.fillStyle = bg;
      }
      bctx.fillRect(0, 0, W, H);
      bctx.strokeStyle = dark ? 'rgba(255, 224, 102, 0.16)' : 'rgba(22, 32, 51, 0.14)';
      bctx.lineWidth = 0.9;
      bctx.beginPath(); bctx.arc(cx, cy, outerDialR, 0, Math.PI * 2); bctx.stroke();
      bctx.beginPath();
      for (let tick = 0; tick < 100; tick++) {
        const a = (tick / 100) * Math.PI * 2;
        const r0 = outerDialR - (tick % 10 === 0 ? 10 : 4);
        bctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        bctx.lineTo(cx + Math.cos(a) * outerDialR, cy + Math.sin(a) * outerDialR);
      }
      bctx.strokeStyle = dark ? 'rgba(255, 224, 102, 0.30)' : 'rgba(22, 32, 51, 0.24)';
      bctx.lineWidth = 0.9;
      bctx.stroke();
      if (dark) {
        bctx.beginPath();
        for (let i = 0; i < COSMIC_DUST.length; i++) {
          const s = COSMIC_DUST[i];
          const sx = s.x * W, sy = s.y * H;
          bctx.moveTo(sx + s.r, sy);
          bctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        }
        bctx.fillStyle = 'rgba(255, 240, 210, 0.28)';
        bctx.fill();
      }
      bgCache = { key: bgKey, canvas: bc };
    }
    ctx.drawImage(bgCache.canvas, 0, 0, W, H);

    // 2. Radiating 10-fold volumetric caustic light shafts (bezel & stardust cached in bgCache)
    for (const parity of [0, 1]) {
      ctx.beginPath();
      for (let n = parity; n < 10; n += 2) {
        const slipAng = sl * Math.log(1 + n) * 0.22;
        const a = (n * Math.PI * 2) / 10 - Math.PI / 2 + slipAng;
        const val = computePhasonicInterference(n / 10 + ph + drift, g);
        const beamLen = outerDialR + 55 + Math.abs(val.interference) * 90;
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, beamLen, a - 0.048, a + 0.048);
        ctx.closePath();
      }
      ctx.fillStyle = parity === 0
        ? (rave ? 'rgba(255, 61, 154, 0.10)' : 'rgba(228, 182, 83, 0.08)')
        : (rave ? 'rgba(0, 245, 212, 0.10)' : 'rgba(141, 155, 237, 0.08)');
      ctx.fill();
    }

    // 4. Illuminated Exact Z[τ] Penrose Heart (pre-rendered offscreen sprite)
    const floor = st.floor, verts = floor.vertices;
    const coreSc = (baseR * 0.68) / floor.radius;
    const coreKey = `${floor.digest}|${coreSc}|${dpr}|${reg}`;
    if (!coreCache || coreCache.key !== coreKey) {
      const halfCss = Math.ceil(baseR * 0.76 + 8);
      const sizeCss = halfCss * 2;
      const cc = coreCache?.canvas || document.createElement('canvas');
      cc.width = Math.max(1, Math.round(sizeCss * dpr));
      cc.height = Math.max(1, Math.round(sizeCss * dpr));
      const cctx = cc.getContext('2d');
      cctx.setTransform(dpr, 0, 0, dpr, halfCss * dpr, halfCss * dpr);
      cctx.clearRect(-halfCss, -halfCss, sizeCss, sizeCss);
      for (const isThick of [true, false]) {
        const path = new Path2D();
        for (const r of floor.rhombi) {
          if (Boolean(r.thick) !== isThick) continue;
          const p0 = verts.get(r.key), p1 = verts.get(r.k1), p2 = verts.get(r.k3), p3 = verts.get(r.k2);
          if (!p0 || !p1 || !p2 || !p3) continue;
          if (p0.x * p0.x + p0.y * p0.y > (floor.radius * 0.72) ** 2) continue;
          path.moveTo(p0.x * coreSc, -p0.y * coreSc);
          path.lineTo(p1.x * coreSc, -p1.y * coreSc);
          path.lineTo(p2.x * coreSc, -p2.y * coreSc);
          path.lineTo(p3.x * coreSc, -p3.y * coreSc);
          path.closePath();
        }
        cctx.fillStyle = isThick
          ? (rave ? 'rgba(157, 108, 255, 0.14)' : (dark ? 'rgba(228, 182, 83, 0.10)' : 'rgba(154, 105, 17, 0.08)'))
          : (rave ? 'rgba(0, 245, 212, 0.10)' : (dark ? 'rgba(141, 155, 237, 0.08)' : 'rgba(23, 92, 103, 0.06)'));
        cctx.fill(path);
        cctx.strokeStyle = isThick
          ? (rave ? 'rgba(0, 245, 212, 0.34)' : (dark ? 'rgba(228, 182, 83, 0.28)' : 'rgba(23, 92, 103, 0.26)'))
          : (rave ? 'rgba(255, 61, 154, 0.28)' : (dark ? 'rgba(141, 155, 237, 0.24)' : 'rgba(154, 105, 17, 0.22)'));
        cctx.lineWidth = 0.75;
        cctx.stroke(path);
      }
      coreCache = { key: coreKey, canvas: cc, halfCss, sizeCss };
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.06);
    if (dark) ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(coreCache.canvas, -coreCache.halfCss, -coreCache.halfCss, coreCache.sizeCss, coreCache.sizeCss);
    ctx.restore();

    // 5. Sedgwickian beside-ness rails + 10 engraved logarithmic citation spokes
    const railGap = 11 + px * 22;
    ctx.strokeStyle = dark ? 'rgba(246, 242, 255, 0.18)' : 'rgba(22, 32, 51, 0.20)';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, baseR - railGap, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = dark ? 'rgba(255, 224, 102, 0.34)' : 'rgba(154, 105, 17, 0.38)';
    ctx.beginPath(); ctx.arc(cx, cy, baseR + railGap, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    for (let n = 0; n < 10; n++) {
      const slipAng = sl * Math.log(1 + n) * 0.22;
      const a = (n * Math.PI * 2) / 10 - Math.PI / 2 + slipAng;
      const gold = n % 2 === 0;
      ctx.strokeStyle = gold
        ? (dark ? 'rgba(255, 224, 102, 0.56)' : 'rgba(154, 105, 17, 0.48)')
        : (dark ? 'rgba(157, 108, 255, 0.32)' : 'rgba(22, 32, 51, 0.24)');
      ctx.lineWidth = gold ? 1.25 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (baseR - railGap - 18), cy + Math.sin(a) * (baseR - railGap - 18));
      ctx.lineTo(cx + Math.cos(a) * (outerDialR - 4), cy + Math.sin(a) * (outerDialR - 4));
      ctx.stroke();
    }

    // 6. Five Golden-Ratio Harmonic Phase-Echo Shells + Three Primary Waves
    const N = 72;
    const samples=new Map();
    const buildCurve = (key, scaleF, radMul = 1, phDelta = 0) => {
      const out = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const ang = u * Math.PI * 2 - Math.PI / 2;
        let sample=samples.get(phDelta);if(!sample){sample=[];samples.set(phDelta,sample);}
        const s=sample[i]||(sample[i]=computePhasonicInterference(u + ph + drift + phDelta, g));
        const r = baseR * radMul + Math.max(-1.65, Math.min(1.65, s[key])) * amp * scaleF * radMul;
        out.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
      }
      return out;
    };

    const strokeCurve = (pts, color, width, glowAlpha = 0, closed = false) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      if (closed) ctx.closePath();
      if (dark && glowAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = glowAlpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = width * 3.1;
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    ctx.save();
    if (dark) ctx.globalCompositeOperation = 'lighter';

    // Harmonic echo shells radiating outward & inward
    for (const echo of [
      { mul: 1.28, dPh: 0.08, alpha: 0.24, col: rave ? '#9d6cff' : '#e4b653' },
      { mul: 1.14, dPh: 0.04, alpha: 0.34, col: rave ? '#00f5d4' : '#98aff2' },
      { mul: 0.84, dPh: -0.05, alpha: 0.26, col: rave ? '#ff3d9a' : '#b4a0fa' },
      { mul: 0.70, dPh: -0.10, alpha: 0.18, col: rave ? '#ffe066' : '#e4b653' }
    ]) {
      ctx.globalAlpha = dark ? echo.alpha : echo.alpha * 0.75;
      strokeCurve(buildCurve('interference', 0.86, echo.mul, echo.dPh), dark ? echo.col : '#175c67', 1.1, 0, false);
    }
    ctx.globalAlpha = 1;

    const ptsD3 = buildCurve('periodic_d3', 0.65);
    const ptsPhi = buildCurve('quasiperiodic_phi', 0.84 * Math.min(1.35, g / 0.82));
    const ptsInt = buildCurve('interference', 0.98);

    // Translucent aurora ribbon between φ and H(u)
    ctx.beginPath();
    ptsInt.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    for (let i = ptsPhi.length - 1; i >= 0; i--) ctx.lineTo(ptsPhi[i][0], ptsPhi[i][1]);
    ctx.closePath();
    ctx.fillStyle = rave
      ? 'rgba(255, 61, 154, 0.17)'
      : (dark ? 'rgba(228, 182, 83, 0.12)' : 'rgba(154, 105, 17, 0.12)');
    ctx.fill();

    strokeCurve(ptsD3, !rave && dark ? '#cad7ed' : dark ? 'rgba(0, 245, 212, 0.72)' : 'rgba(23, 92, 103, 0.72)', 1.4, rave ? 0.16 : 0, true);
    strokeCurve(ptsPhi, dark ? '#ffe066' : '#9a6911', 2.0, rave ? 0.18 : 0.08, false);
    strokeCurve(ptsInt, rave ? '#ff3d9a' : (dark ? '#b4a0fa' : '#a63420'), 2.8, rave ? 0.22 : 0.11, false);

    // Irrational φ incommensurability gap seam at 12 o'clock
    const p0 = ptsInt[0], p1 = ptsInt[ptsInt.length - 1];
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = dark ? 'rgba(255, 224, 102, 0.52)' : 'rgba(154, 105, 17, 0.52)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = dark ? '#ffffff' : '#a63420';
    ctx.beginPath(); ctx.arc(p0[0], p0[1], 3.5, 0, Math.PI * 2); ctx.arc(p1[0], p1[1], 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 7. 32 Fairy-Harmonic Sparklers using pre-baked glow sprites (strided + cached wave sample)
    if (dark && fairySprites.length > 0) {
      for (let fi = 0; fi < FAIRY_HARMONICS.length; fi += 2) {
        const f = FAIRY_HARMONICS[fi];
        const u = (f.u0 + t * f.speed) % 1;
        const ang = u * Math.PI * 2 - Math.PI / 2;
        const mul = f.ringLayer === 0 ? 1.0 : (f.ringLayer === 1 ? 1.16 : 0.84);
        const s = computePhasonicInterference(u + ph + drift, g);
        const r = baseR * mul + Math.max(-1.65, Math.min(1.65, s.interference)) * amp * 0.96 * mul + f.radialBias * 26;
        const fx = cx + Math.cos(ang) * r;
        const fy = cy + Math.sin(ang) * r;
        const tw = 0.45 + 0.55 * Math.sin(t * 3.1 + f.phase);
        const rad = 5 + tw * 10;
        const spr = rave ? fairySprites[f.spriteIdx] : goldSprites[0];
        drawGlowSprite(ctx, spr, fx, fy, rad, 0.34 + tw * 0.44);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 8. Perimeter 10-fold diamond clause-syntax beacons
    const rDot = outerDialR + 12;
    for (let s = 0; s < 10; s++) {
      const u = s / 10;
      const ang = u * Math.PI * 2 - Math.PI / 2;
      const val = computePhasonicInterference(u + ph + drift, g);
      const cl = classifyClauseSyntax(val.interference);
      const meta = CLAUSE_META[cl] || CLAUSE_META.PERIODIC_BASELINE;
      const col = dark ? meta.color : meta.light;
      const bx = cx + Math.cos(ang) * rDot;
      const by = cy + Math.sin(ang) * rDot;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang + Math.PI / 4);
      ctx.fillStyle = col;
      ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
      ctx.restore();

      if (W > 700 && s % 2 === 0) {
        const lx = cx + Math.cos(ang) * (rDot + 18);
        const ly = cy + Math.sin(ang) * (rDot + 18);
        ctx.fillStyle = dark ? 'rgba(218, 224, 248, 0.74)' : 'rgba(22, 32, 51, 0.72)';
        ctx.font = 'italic 13px "Cormorant Garamond", serif';
        ctx.textAlign = Math.cos(ang) > 0.25 ? 'left' : (Math.cos(ang) < -0.25 ? 'right' : 'center');
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.short, lx, ly);
      }
    }

    ctx.restore();
  }

  function renderData() {
    if (!root) return;
    const st = controller.state;
    const { g, ph, sl, px } = activeParams(st);

    const staveRaw = renderPhasonicStaveSVG({
      width: 620, height: 54, gamma: g, phaseOffset: ph, slippage: sl, parataxis: px
    });
    if (els.staveRibbon) els.staveRibbon.innerHTML = sanitizeSvgMarkup(styleStaveSvg(staveRaw, st.register));

    const sample = computePhasonicInterference(ph, g);
    const clause = classifyClauseSyntax(sample.interference);
    els.sealSub.textContent =
      `D₃ ${sample.periodic_d3.toFixed(3)} · φ ${sample.quasiperiodic_phi.toFixed(3)} · H(u) ${sample.interference.toFixed(3)} · ${clause}`;
    els.sealEcho.textContent = coupleToFloor
      ? 'Coupled live to Featured Floor σ · drag anywhere across the orrery to play'
      : `Manual harmonic harp · γ=${g.toFixed(2)} · u=${ph.toFixed(2)} · slip=${sl.toFixed(2)}`;

    if (!archiveOpen) return;

    els.archStave.innerHTML = sanitizeSvgMarkup(renderPhasonicStaveSVG({
      width: 680, height: 74, gamma: g, phaseOffset: ph, slippage: sl, parataxis: px
    }));

    const draft = st.spec.sourceDraft;
    let corp, idA, idB, lensLabel;
    if (draft?.plainText && draft?.compare?.plainText) {
      corp = buildGrainCorpus([
        { work_id: 'draft-a', title: draft.compare.label, file: 'draft/earlier', text: draft.compare.plainText },
        { work_id: 'draft-b', title: draft.title, file: 'draft/current', text: draft.plainText },
        { work_id: 'floor-ref', title: 'Floor Reference', file: 'tau-gate/origin.floor', text: TG.floorVocabularyText(st.startFloor) }
      ]);
      idA = 'draft-a'; idB = 'draft-b';
      lensLabel = `Live Copy-Draft Comparison: “${draft.compare.label}” → “${draft.title}”`;
    } else {
      const altFloor = st.floor.digest !== st.startFloor.digest
        ? st.floor
        : TG.generateFloor(st.field, { sigma: TG.SIGMA_CENTER, tieMode: 'INCLUDE_ALL' });
      corp = buildGrainCorpus([
        { work_id: 'origin', title: 'Origin Floor', file: 'tau-gate/origin.floor', text: TG.floorVocabularyText(st.startFloor) },
        { work_id: 'other', title: 'Compared Floor', file: 'tau-gate/compared.floor', text: TG.floorVocabularyText(altFloor) },
        { work_id: 'excluded', title: 'Excluded Void', file: 'tau-gate/exclude.floor', text: TG.floorVocabularyText(TG.generateFloor(st.field, { sigma: TG.SIGMA_CENTER, tieMode: 'EXCLUDE_ALL' })) }
      ]);
      idA = 'origin'; idB = 'other';
      lensLabel = 'Live Floor-to-Floor Vertex-Star Perturbation Lens';
    }

    const fwd = composeBiasGrain(corp, { workIdA: idA, workIdB: idB, lag: 24, carriers: 39 });
    const rev = composeBiasGrain(corp, { workIdA: idA, workIdB: idB, reversed: true, lag: 24, carriers: 39 });
    const snap = {
      tauLex: 24,
      tally: { joined: fwd.tally.JOINED, loose: fwd.tally.LOOSE, raw: fwd.tally.RAW },
      reverseTally: { joined: rev.tally.JOINED, loose: rev.tally.LOOSE, raw: rev.tally.RAW },
      threads: fwd.threads.map((t) => ({
        term: t.term, state: t.state, weight: t.weight,
        delta: t.delta === null ? 99 : Math.round(t.delta * 72)
      }))
    };
    const asym = computeOrderAsymmetry(snap);
    const probe = computeNullCollapseProbe(snap, { weight: lensWeight, nullCheckActive: nullCheck });

    els.lensLabel.textContent = lensLabel;
    els.lensSvg.innerHTML = sanitizeSvgMarkup(renderSensitivityDistributionSVG({
      width: 640, height: 64, probe, asymmetry: asym, nullCheckActive: nullCheck
    }));
    clearEl(els.lensSummary);
    els.lensSummary.append(
      domEl('div', null, domEl('strong', { textContent: 'Order Asymmetry: ' }), String(asym.summary)),
      domEl('div', null,
        domEl('strong', { textContent: 'Perturbation Probe: ' }),
        String(probe.summary),
        ' ',
        domEl('span', { className: 'mono', textContent: `(fragility: ${probe.fragility_status}, null threshold: ${probe.null_threshold})` })
      )
    );

    const sem = analyzeSeedSemantics(els.seedInput.value);
    const activeClusters = Object.entries(sem.detected_clusters || {})
      .filter(([, hits]) => Array.isArray(hits) && hits.length > 0)
      .map(([k, hits]) => `${k}(${hits.join(',')})`);
    els.seedOut.textContent =
      `words: ${sem.word_count ?? 0} · salient: ${(sem.salient_keywords || []).slice(0, 6).join(', ') || '—'} · clusters: ${activeClusters.join(' · ') || 'none'}`;
  }

  function scrubCanvas(ev) {
    const r = els.orreryCanvas.getBoundingClientRect();
    const cx = (r.width > 960 ? r.width * 0.54 : r.width * 0.5);
    const cy = r.height * 0.49;
    const dx = ev.clientX - r.left - cx;
    const dy = ev.clientY - r.top - cy;
    const dist = Math.hypot(dx, dy) / Math.max(120, Math.min(r.width, r.height) * 0.36);
    gamma = Math.max(0.05, Math.min(1.8, dist * 1.15));
    phaseOffset = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
    coupleToFloor = false;
    els.btnCouple.setAttribute('aria-pressed', 'false');
    els.inGamma.value = gamma.toFixed(2);
    els.inPhase.value = phaseOffset.toFixed(2);
    paintOrrery(controller.state.clock.snapshot());
    renderData();
  }

  let scrubPointer = null;
  const onWinUp = (e) => { if(e.pointerId!==scrubPointer)return; dragging=false; scrubPointer=null; };

  function mount(container) {
    const initialSeed = controller.state.spec.sourceDraft?.plainText?.slice(0, 260)
      || 'Walk a closed loop around the singular phason origin; return to the exact same Penrose floor while keeping every boundary flip legible.';
    root = document.createElement('section');
    root.className = 'fullbleed-room';
    root.innerHTML = `
      <canvas class="fullbleed-canvas" data-el="orreryCanvas" aria-label="Full-bleed 10-fold celestial radial Phasonic Orrery"></canvas>

      <div class="floating-seal">
        <div class="seal-title">The Phasonic Orrery · D₃ × φ × H(u)</div>
        <div class="seal-sub mono" data-el="sealSub"></div>
        <div class="seal-echo mono" data-el="sealEcho"></div>
      </div>

      <div class="orrery-stave-ribbon" data-el="staveRibbon" aria-hidden="true"></div>

      <div class="archive-overlay" data-el="archiveOverlay" hidden>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="micro-label" style="margin:0">Archived F5 · Horizontal Three-Wave Stave &amp; Perturbation Inquiry Lens</span>
          <button type="button" class="pill" data-act="closeArchive">Close ✕</button>
        </div>
        <div data-el="archStave"></div>
        <div>
          <div class="micro-label" data-el="lensLabel">Perturbation Sensitivity &amp; Null-Collapse Probe</div>
          <div data-el="lensSvg" style="margin-bottom:8px"></div>
          <div class="action-row" style="margin-bottom:8px">
            <label class="mono micro-sub" style="display:inline-flex;align-items:center;gap:6px">
              Lens Weight <input type="range" min="0.1" max="1.2" step="0.02" value="0.68" data-ctl="lensWeight">
            </label>
          </div>
          <div class="micro-sub" data-el="lensSummary"></div>
        </div>
        <div>
          <div class="micro-label">Live Seed / Spec Cadence Analyzer</div>
          <textarea class="seed-box" rows="2" data-el="seedInput"></textarea>
          <div class="mono micro-sub" style="margin-top:6px" data-el="seedOut"></div>
        </div>
      </div>

      <div class="center-dock">
        <button type="button" class="pill" data-act="couple" aria-pressed="true">Coupled to Floor</button>
        <span class="dock-divider"></span>
        <label>γ <input type="range" min="0" max="1.8" step="0.02" value="0.92" data-ctl="gamma"></label>
        <label>u <input type="range" min="0" max="1" step="0.01" value="0.14" data-ctl="phaseOffset"></label>
        <label>Slip <input type="range" min="0" max="1" step="0.02" value="0.38" data-ctl="slippage"></label>
        <span class="dock-divider"></span>
        <button type="button" class="pill" data-act="nullCheck" aria-pressed="false">Strict Null</button>
        <button type="button" class="pill pill-gold" data-act="archive" aria-pressed="false">Source Archive</button>
      </div>
    `;
    container.appendChild(root);

    const q = (s) => root.querySelector(s);
    els = {
      orreryCanvas: q('[data-el="orreryCanvas"]'),
      sealSub: q('[data-el="sealSub"]'),
      sealEcho: q('[data-el="sealEcho"]'),
      staveRibbon: q('[data-el="staveRibbon"]'),
      archiveOverlay: q('[data-el="archiveOverlay"]'),
      archStave: q('[data-el="archStave"]'),
      lensLabel: q('[data-el="lensLabel"]'),
      lensSvg: q('[data-el="lensSvg"]'),
      lensSummary: q('[data-el="lensSummary"]'),
      seedInput: q('[data-el="seedInput"]'),
      seedOut: q('[data-el="seedOut"]'),
      btnCouple: q('[data-act="couple"]'),
      inGamma: q('[data-ctl="gamma"]'),
      inPhase: q('[data-ctl="phaseOffset"]')
    };
    els.seedInput.value = initialSeed;
    sizeObs = observeCanvasSize(els.orreryCanvas, { maxDpr: 2, onResize: () => paintOrrery(controller.state.clock.snapshot()) });

    els.orreryCanvas.addEventListener('pointerdown', (e) => {
      if(scrubPointer!==null||e.button!==0)return;
      scrubPointer=e.pointerId;dragging=true;
      try{els.orreryCanvas.setPointerCapture(e.pointerId);}catch{}
      scrubCanvas(e);
    });
    els.orreryCanvas.addEventListener('pointermove', (e) => { if(dragging&&e.pointerId===scrubPointer)scrubCanvas(e); });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])els.orreryCanvas.addEventListener(name,onWinUp);

    const bind = (attr, setter) => {
      q(`[data-ctl="${attr}"]`).addEventListener('input', (e) => {
        setter(+e.target.value);
        if (attr !== 'lensWeight') {
          coupleToFloor = false;
          els.btnCouple.setAttribute('aria-pressed', 'false');
        }
        paintOrrery(controller.state.clock.snapshot());
        renderData();
      });
    };
    bind('gamma', (v) => { gamma = v; });
    bind('phaseOffset', (v) => { phaseOffset = v; });
    bind('slippage', (v) => { slippage = v; });
    bind('lensWeight', (v) => { lensWeight = v; });

    els.btnCouple.addEventListener('click', () => {
      coupleToFloor = !coupleToFloor;
      els.btnCouple.setAttribute('aria-pressed', coupleToFloor ? 'true' : 'false');
      paintOrrery(controller.state.clock.snapshot());
      renderData();
    });
    q('[data-act="nullCheck"]').addEventListener('click', (e) => {
      nullCheck = !nullCheck;
      e.currentTarget.setAttribute('aria-pressed', nullCheck ? 'true' : 'false');
      renderData();
    });
    const toggleArchive = (open) => {
      archiveOpen = open;
      els.archiveOverlay.hidden = !open;
      q('[data-act="archive"]').setAttribute('aria-pressed', open ? 'true' : 'false');
      if (open) renderData();
    };
    q('[data-act="archive"]').addEventListener('click', () => toggleArchive(!archiveOpen));
    q('[data-act="closeArchive"]').addEventListener('click', () => toggleArchive(false));
    els.seedInput.addEventListener('input', () => renderData());

    paintOrrery(controller.state.clock.snapshot());
    renderData();
  }

  function onState() {
    if (!root) return;
    paintOrrery(controller.state.clock.snapshot());
    renderData();
  }
  function onClock(clockSnap, state, reason = '') {
    if (!root) return;
    if (reason === 'AMBIENT_FRAME' || reason === 'AMBIENT_STEP' || reason === 'REST_STATE_CHANGED' || reason === 'REDUCED_MOTION_CHANGED' || !reason) {
      paintOrrery(clockSnap);
    }
  }
  function unmount() {
    dragging=false; scrubPointer=null;
    if (sizeObs) { sizeObs.dispose(); sizeObs = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  return { mount, onState, onClock, unmount };
}
