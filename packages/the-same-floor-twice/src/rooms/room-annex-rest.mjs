/**
 * Room VII · ANNEX & STILL FLOOR — Full-Bleed 100vw × 100vh Celestial Prism Planetarium
 * × Braided Holonomy Loom Fracture × Still Floor Sanctuary (𝄐)
 *
 * Sculpted 3D holographic theater replacing plain raw glyphs with faceted 5-pointed
 * luminous Penrose-star prism shards (39 semantic carriers from `renderDomeArt`),
 * braided 11-strand Holonomy Loom aurora ribbons (snapping into a glowing crimson
 * topological fracture when missing evidence is injected), a quiet rotating 6D
 * icosahedral cupola aura, and the chamfered Still Floor (𝄐) point of rest.
 */
import {
  renderDomeArt,
  renderDiagnosticSvg,
  renderLithicTectonicSvg,
  renderOrganzaChoreographySvg,
  renderApertureMonochromeSvg,
  renderDirectorsCutSvg
} from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/directors/semantic-motion-bridge.mjs';
import { projectLoomGeometry } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/theater-geometry.mjs';
import { planOpenFormComposition } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/open-form/open-form-protocol.mjs';
import * as TG from '../tau-gate/index.mjs';
import { sanitizeSvgMarkup } from '../app/safe-dom.mjs';
import { observeCanvasSize, createGlowSpriteBank, drawGlowSprite } from '../app/canvas-utils.mjs';

const DIRECTORS = [
  { id: 'diagnostic', label: 'Diagnostic', fn: renderDiagnosticSvg },
  { id: 'lithic', label: 'Lithic Tectonic', fn: renderLithicTectonicSvg },
  { id: 'organza', label: 'Organza', fn: renderOrganzaChoreographySvg },
  { id: 'aperture', label: 'Aperture', fn: renderApertureMonochromeSvg },
  { id: 'director', label: "Director's Cut", fn: renderDirectorsCutSvg }
];

const PLANE_COLORS_DARK = {
  'flight-near': '#00f5d4',
  'flight-mid': '#ff3d9a',
  'flight-far': '#ffe066'
};
const PLANE_COLORS_GLASS = {
  'flight-near': '#c5cfdf', 'flight-mid': '#ad94e0', 'flight-far': '#d9bc7a'
};
const PLANE_COLORS_LIGHT = {
  'flight-near': '#175c67',
  'flight-mid': '#a63420',
  'flight-far': '#9a6911'
};

const STARFIELD = Array.from({ length: 110 }, (_, i) => ({
  x: ((i * 61.803 + 11) % 100) / 100,
  y: ((i * 38.197 + 23) % 100) / 100,
  r: 0.6 + (i % 4) * 0.45,
  ph: i * 1.71
}));

export function createAnnexRestRoom(controller) {
  let root = null;
  let archiveOpen = false;
  let sanctuaryOpen = true;
  let directorId = 'lithic';
  let theaterRoute = 'return';
  let theaterMissing = false;
  let theaterPressure = 0.62;
  let els = {};
  let sizeObs = null;
  let lastArchiveSig = '';
  let pointer = null;
  let pointerFrame = 0;
  let lastFrameKey = '';
  let cachedFrame = null;
  let bgCache = null;
  const bokehSprites = createGlowSpriteBank([
    [0, 245, 212],
    [255, 61, 154],
    [255, 224, 102]
  ], 64);
  const shardSprites = new Map();
  function getShardSprite(color, dark) {
    const key = color + '|' + (dark ? 1 : 0);
    let spr = shardSprites.get(key);
    if (spr) return spr;
    const S = 112, H = S / 2, outerR = 32, innerR = outerR * 0.44;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const g = c.getContext('2d');
    g.translate(H, H);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5 - Math.PI / 2;
      const r = k % 2 === 0 ? outerR : innerR;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.globalAlpha = dark ? 0.24 : 0.16;
    g.fillStyle = color;
    g.fill();
    g.globalAlpha = 0.85;
    g.strokeStyle = color;
    g.lineWidth = 1.6;
    g.stroke();
    g.globalAlpha = 0.38;
    g.lineWidth = 0.95;
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
    }
    g.stroke();
    g.globalAlpha = 0.95;
    g.fillStyle = dark ? '#ffffff' : color;
    g.beginPath(); g.arc(0, 0, 3.2, 0, Math.PI * 2); g.fill();
    spr = { canvas: c, size: S, outerR };
    shardSprites.set(key, spr);
    return spr;
  }

  function floorSemanticRelation(state) {
    if (!state.integrity.valid_penrose_patch) return { relation_key: 'released_tendency', jurisdiction: 'hold' };
    if (state.floor.digest === state.startFloor.digest && state.cumulativeFlips > 0) return { relation_key: 'recurrence', jurisdiction: 'receipt_inspection' };
    return { relation_key: 'gathering', jurisdiction: 'living_field' };
  }

  function drawFacetedPrismShard(ctx, c, t, idx, dark) {
    const outerR = 11 + 14 * c.scale;
    const rot = t * (0.45 + (idx % 5) * 0.14) + idx * 0.72;

    if (dark && bokehSprites.length > 0) {
      drawGlowSprite(ctx, bokehSprites[idx % bokehSprites.length], c.x, c.y, outerR * 2.3, 0.28);
    }

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(rot);
    const spr = getShardSprite(c.color, dark);
    const drawSize = spr.size * (outerR / spr.outerR);
    ctx.globalAlpha = Math.min(0.95, 0.55 + 0.4 * c.p);
    ctx.drawImage(spr.canvas, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  }

  function paint3DConstellation(state, clockSnap, frame) {
    const canvas = els.dir3dCanvas;
    if (!canvas || !sizeObs) return;
    const { width: W, height: H, dpr } = sizeObs.get();
    const ctx = canvas.getContext('2d');
    const reg = state.register;
    const dark = reg !== 'VELLUM_FOLIO';
    const rave = reg === 'WILD_RAVE';
    const t = clockSnap.domains.ambient;
    const cx = W * 0.5, cy = H * 0.5;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep planetarium sky ground + starfield (cached per size/register)
    const bgKey = `${W}|${H}|${dpr}|${reg}`;
    if (!bgCache || bgCache.key !== bgKey) {
      const bc = bgCache?.canvas || document.createElement('canvas');
      bc.width = Math.max(1, Math.round(W * dpr));
      bc.height = Math.max(1, Math.round(H * dpr));
      const bctx = bc.getContext('2d');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.fillStyle = rave ? '#050614' : (dark ? '#080b14' : '#f4efe5');
      bctx.fillRect(0, 0, W, H);
      if (dark) {
        bctx.beginPath();
        for (let i = 0; i < STARFIELD.length; i++) {
          const s = STARFIELD[i];
          const sx = s.x * W, sy = s.y * H;
          bctx.moveTo(sx + s.r, sy);
          bctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        }
        bctx.fillStyle = rave ? 'rgba(255, 240, 215, 0.34)' : '#c5cfdf90';
        bctx.fill();
      }
      if (dark && !rave) {
        bctx.fillStyle = '#d9bc7a88';
        bctx.fillRect(0,H*.72,W,1);
      }
      bgCache = { key: bgKey, canvas: bc };
    }
    ctx.drawImage(bgCache.canvas, 0, 0, W, H);

    // 3. Large quiet architectural 6D icosahedral cupola sphere breathing behind the room
    const cup = state.cupola;
    if (cup?.edges?.length) {
      const yawC = t * 0.18;
      const cC = Math.cos(yawC), sC = Math.sin(yawC);
      const scC = Math.min(W, H) * 0.22;
      ctx.save();
      ctx.strokeStyle = rave ? 'rgba(157, 108, 255, 0.20)' : (dark ? 'rgba(228, 182, 83, 0.16)' : 'rgba(22, 32, 51, 0.12)');
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 0; i < cup.edges.length; i += 5) {
        const e = cup.edges[i];
        const va = cup.vertices.get ? cup.vertices.get(e.a) : cup.vertices[e[0]];
        const vb = cup.vertices.get ? cup.vertices.get(e.b) : cup.vertices[e[1]];
        if (!va || !vb) continue;
        const ax = va.x * cC - va.z * sC, az = va.x * sC + va.z * cC;
        const bx = vb.x * cC - vb.z * sC, bz = vb.x * sC + vb.z * cC;
        const pa = 6.5 / (6.5 + az * 0.48), pb = 6.5 / (6.5 + bz * 0.48);
        ctx.moveTo(cx + ax * scC * pa, cy - va.y * scC * pa);
        ctx.lineTo(cx + bx * scC * pb, cy - vb.y * scC * pb);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Project the 39 live semantic carriers from `renderDomeArt` into 3D orbital constellation
    const yaw = t * 0.30;
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const carriers = frame.carriers || [];
    const palette = dark && !rave ? PLANE_COLORS_GLASS : dark ? PLANE_COLORS_DARK : PLANE_COLORS_LIGHT;
    const radX = Math.min(W * 0.42, 560);
    const radY = Math.min(H * 0.36, 310);

    const projected = carriers.map((c, idx) => {
      const nx = ((c.x || 500) - 500) / 250;
      const ny = ((c.y || 260) - 260) / 210;
      const depthLayer = c.plane === 'flight-near' ? 0.95 : (c.plane === 'flight-mid' ? 0.0 : -0.95);
      const nz = depthLayer + 0.38 * Math.sin(t * 0.8 + idx * 0.65);
      const rx = nx * cY - nz * sY;
      const rz = nx * sY + nz * cY;
      const p = 3.2 / (3.2 + rz);
      return {
        x: cx + rx * radX * p,
        y: cy + ny * radY * p,
        z: rz,
        p,
        color: palette[c.plane] || (dark ? '#ffe066' : '#9a6911'),
        scale: (c.scale || 0.72) * p
      };
    }).sort((a, b) => b.z - a.z);

    // The ambient projection stays at its exact held time. Pointer light is
    // a separate, non-acquisitive, reversible interaction on the live canvas.
    if (pointer) {
      ctx.save();
      const px = pointer.x * W, py = pointer.y * H;
      const radius = Math.min(190, Math.max(85, Math.min(W, H) * 0.25));
      for (const c of projected) {
        const dx = c.x - px, dy = c.y - py;
        const d = Math.hypot(dx, dy);
        const influence = Math.max(0, 1 - d / radius) ** 2;
        const spread = 23 * influence;
        c.x += dx / Math.max(12, d) * spread;
        c.y += dy / Math.max(12, d) * spread;
        c.scale *= 1 + 0.18 * influence;
        if (influence > 0 && dark) drawGlowSprite(ctx, bokehSprites[2], c.x, c.y, 55 + 80 * influence, influence * 0.65);
      }
      if (dark) {
        drawGlowSprite(ctx, bokehSprites[0], px, py, radius * 1.5, 0.4);
        drawGlowSprite(ctx, bokehSprites[1], px, py, radius * 0.75, 0.35);
      } else {
        const bloom = ctx.createRadialGradient(px, py, 0, px, py, radius);
        bloom.addColorStop(0, 'rgba(154,105,17,0.24)'); bloom.addColorStop(1, 'rgba(154,105,17,0)');
        ctx.fillStyle = bloom; ctx.fillRect(px-radius,py-radius,radius*2,radius*2);
      }
      ctx.restore();
    }

    ctx.save();
    if (dark) ctx.globalCompositeOperation = 'lighter';

    // Luminous geodesic triangulation web connecting nearby semantic carriers
    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      for (let step = 1; step <= 2; step++) {
        const b = projected[(i + step) % projected.length];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 290) {
          ctx.strokeStyle = dark
            ? `rgba(157, 108, 255, ${(0.28 * (1 - d / 290)).toFixed(3)})`
            : `rgba(22, 32, 51, ${(0.18 * (1 - d / 290)).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    // 5. Braided 11-Strand Luminous Holonomy Loom Aurora Ribbons
    const lanes = [-2.0, -1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6, 2.0];
    for (const lane of lanes) {
      const drawSeg = (u0, u1) => {
        ctx.beginPath();
        for (let s = 0; s <= 26; s++) {
          const u = u0 + (u1 - u0) * (s / 26);
          const x = W * 0.04 + W * 0.92 * u;
          const braid = Math.sin(u * Math.PI * 6 + lane * 1.4 + t * 0.8) * 10;
          const loopAmp = theaterRoute === 'return'
            ? (H * 0.24) * Math.sin(Math.PI * u) * Math.cos(Math.PI * 2 * u + t * 0.42)
            : (theaterRoute === 'fork'
              ? (H * 0.22) * Math.sin(Math.PI * u) * (lane >= 0 ? 1 : -1)
              : (H * 0.07) * Math.sin(Math.PI * u));
          const y = cy + loopAmp * theaterPressure + lane * (12 + 7 * Math.sin(Math.PI * u)) + braid;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        const strandCol = theaterMissing
          ? (dark ? '#ff4d6d' : '#a63420')
          : (Math.abs(lane) < 0.2 ? (dark ? '#ffe066' : '#9a6911') : (dark ? (rave ? '#00f5d4' : '#e4b653') : '#175c67'));
        ctx.strokeStyle = strandCol;
        ctx.lineWidth = lane === 0 ? 2.4 : (Math.abs(lane) <= 0.8 ? 1.25 : 0.75);
        ctx.globalAlpha = lane === 0 ? 0.92 : (0.58 - Math.abs(lane) * 0.16);
        ctx.stroke();
      };
      if (theaterMissing) {
        drawSeg(0, 0.41);
        drawSeg(0.59, 1);
      } else {
        drawSeg(0, 1);
      }
    }
    ctx.globalAlpha = 1;

    // 6. Batched orbital astrolabe rings by color + faceted Penrose prism shards
    const ringGroups = new Map();
    for (let idx = 0; idx < projected.length; idx++) {
      const c = projected[idx];
      const outerR = 11 + 14 * c.scale;
      const rot = t * (0.45 + (idx % 5) * 0.14) + idx * 0.72;
      let grp = ringGroups.get(c.color);
      if (!grp) { grp = []; ringGroups.set(c.color, grp); }
      grp.push(c.x, c.y, outerR * 1.25, rot);
    }
    ctx.globalAlpha = dark ? 0.44 : 0.38;
    ctx.lineWidth = 0.7;
    for (const [col, arr] of ringGroups) {
      ctx.strokeStyle = col;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 4) {
        const cxR = arr[i], cyR = arr[i + 1], rR = arr[i + 2], rotR = arr[i + 3];
        ctx.moveTo(cxR + Math.cos(rotR) * rR, cyR + Math.sin(rotR) * rR);
        ctx.arc(cxR, cyR, rR, rotR, rotR + Math.PI * 1.45);
      }
      ctx.stroke();
    }
    for (let idx = 0; idx < projected.length; idx++) {
      drawFacetedPrismShard(ctx, projected[idx], t, idx, dark);
    }

    ctx.restore();
    ctx.restore();
  }

  function paintStillConstellation() {
    const sc = els.stillCanvas;
    if (!sc) return;
    const ctx = sc.getContext('2d');
    const fl = controller.state.floor, verts = fl.vertices;
    const dark = controller.state.register !== 'VELLUM_FOLIO';
    ctx.clearRect(0, 0, sc.width, sc.height);
    const cx = sc.width / 2, cy = sc.height / 2, scale = 12.5;
    ctx.strokeStyle = controller.state.register === 'OBSIDIAN_CAUSTIC' ? '#bbc9e4b0' : dark ? 'rgba(255, 224, 102, 0.52)' : 'rgba(154, 105, 17, 0.58)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (const e of fl.edges) {
      const a = verts.get(e.a), b = verts.get(e.b);
      if (!a || !b) continue;
      if (Math.hypot(a.x, a.y) > 4.2 || Math.hypot(b.x, b.y) > 4.2) continue;
      ctx.moveTo(cx + a.x * scale, cy - a.y * scale);
      ctx.lineTo(cx + b.x * scale, cy - b.y * scale);
    }
    ctx.stroke();
  }

  function renderArchive(state, frame) {
    const dir = DIRECTORS.find((d) => d.id === directorId) || DIRECTORS[1];
    els.dirHost.innerHTML = sanitizeSvgMarkup(dir.fn(frame));

    const geom = projectLoomGeometry({
      packet: {
        geometry: { pressure: theaterPressure, route: theaterRoute, missingness: theaterMissing ? ['UNOBSERVED_SECTOR_WITNESS'] : [], rest: state.clock.rest },
        analysis: { release_boundary: { raw_release_allowed: !theaterMissing } },
        alert: { observed_vs_modeled: 'MODELED_DEMO', severity: theaterMissing ? 'HELD' : (theaterPressure > 0.78 ? 'YELLOW' : 'GREEN') }
      },
      progress: 0.65
    });
    const segs = geom.strands[0].split('M').length - 1;
    els.theaterHost.innerHTML = sanitizeSvgMarkup(`
      <svg viewBox="110 70 550 310" width="100%" height="220" role="img" aria-label="Archived Holonomy Loom topological fracture">
        <rect x="110" y="70" width="550" height="310" fill="#070a10"/>
        ${geom.weather.map((d) => `<path d="${d}" fill="none" stroke="rgba(244,239,230,0.14)" stroke-width="1" stroke-dasharray="4 4"/>`).join('')}
        ${geom.alternative ? `<path d="${geom.alternative}" fill="none" stroke="rgba(214,162,54,0.45)" stroke-width="1.3" stroke-dasharray="6 4"/>` : ''}
        ${geom.strands.map((d, i) => `<path d="${d}" fill="none" stroke="${geom.color}" stroke-width="${i === 1 ? 2.1 : 1.15}"/>`).join('')}
      </svg>
    `);
    els.theaterMeta.textContent = `Archived theater-geometry · route: ${theaterRoute} · strand segments: ${segs}`;
  }

  function renderAll(state, clockSnap) {
    if (!root) return;
    const sem = floorSemanticRelation(state);
    const key = `${sem.relation_key}|${sem.jurisdiction}|${clockSnap.domains.ambient}`;
    if (key !== lastFrameKey || !cachedFrame) {
      lastFrameKey = key;
      cachedFrame = renderDomeArt(
      'cockpit',
      {
        activeViewId: 'cockpit',
        relation_key: sem.relation_key,
        jurisdiction: sem.jurisdiction,
        reducedMotion: false, // the host clock, not the renderer, owns the freeze
        progress: 0.72
      },
      { width: 640, height: 320, dpr: 1 },
      clockSnap.domains.ambient * 1000
      );
    }
    const frame = cachedFrame;
    paint3DConstellation(state, clockSnap, frame);
    els.sealSub.textContent =
      `39 faceted prism carriers (${sem.relation_key}${clockSnap.ambient_frozen ? ' · Still Floor' : ''}) · Loom: ${theaterMissing ? 'FRACTURED GAP' : theaterRoute.toUpperCase()} · hidden_views_draw_zero: true · empirical_credit: 0`;

    if (archiveOpen) {
      const sig = `${directorId}|${theaterRoute}|${theaterMissing}|${theaterPressure}|${state.clock.rest}|${state.register}`;
      if (sig !== lastArchiveSig) {
        lastArchiveSig = sig;
        renderArchive(state, frame);
      }
    }
  }

  function renderOpenForm() {
    if (!els.openFormMeta) return;
    const plan = planOpenFormComposition({
      labs: [{ id: 'PHI_QUASI', name: 'The Golden Irrational', optic_program: 'PHI_QUASI', work_refs: ['PHI_QUASI'] }],
      proposals: [TG.TAU_GATE_OPEN_FORM_PROPOSAL],
      sourceIds: ['TAU_GATE_V1', 'PHI_QUASI', 'HOLONOMY']
    });
    const prop = plan.proposed?.[0];
    els.openFormMeta.textContent =
      `Open-Form F6 · eligible: ${plan.eligible_proposal_count} · status: ${prop?.status || '—'} · fitness: ${prop?.fitness ?? '—'} · renderer_installed: ${prop?.renderer_installed ?? false} · empirical_credit: 0`;
  }

  function syncRestBtn() {
    if (!els.restBtn) return;
    els.restBtn.setAttribute('aria-pressed', String(controller.state.clock.rest));
    els.restBtn.textContent = controller.state.clock.rest
      ? 'Still Floor Active (𝄐) — Resume Drift'
      : 'Enter Still Floor (𝄐 Freeze Ambient)';
    if (els.deckRest) {
      const held=controller.state.clock.rest;
      els.deckRest.setAttribute('aria-pressed',String(held));
      els.deckRest.textContent=held?'▷':'Ⅱ';
      els.deckRest.setAttribute('aria-label',held?'Resume dancefloor drift':'Pause dancefloor ambient motion');
    }
  }

  function mount(container) {
    root = document.createElement('section');
    root.className = 'fullbleed-room annex-live-room';
    root.innerHTML = `
      <canvas class="fullbleed-canvas annex-interactive-canvas" data-el="dir3dCanvas" aria-label="Full-bleed 3D faceted semantic prism planetarium and Holonomy Loom; press and drag to illuminate"></canvas>

      <div class="floating-seal">
        <div class="seal-title">Annex &amp; Still Floor · 39 Prism Carriers × Holonomy Loom</div>
        <div class="seal-sub mono" data-el="sealSub"></div>
      </div>

      <section class="still-whisper" data-el="stillWhisper" aria-label="Point of compositional rest">
        <canvas class="still-constellation" data-el="stillCanvas" width="240" height="86" aria-hidden="true"></canvas>
        <div class="rest-glyph" aria-hidden="true">𝄐</div>
        <h2>Still Floor</h2>
        <p>
          Even a wild party knows how to come to rest. Entering Rest freezes <span class="mono">ambient</span> time
          across every 3D/6D stage without penalty — keeping your Penrose floor, 6D crystal cupola, SHA-256 identity,
          kintsugi scars, and algebraic proofs crystalline. Press and drag on the dancefloor to bend the light, even while ambient time is held.
        </p>
        <div class="action-row" style="justify-content:center">
          <button type="button" class="pill pill-gold" data-act="restBtn">Enter Still Floor (𝄐 Freeze Ambient)</button>
          <button type="button" class="pill" data-act="returnDancefloor">Return to Dancefloor</button>
        </div>
      </section>

      <div class="archive-overlay" data-el="archiveOverlay" hidden>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <span class="micro-label" style="margin:0">Archived Wider Estate · Five Pure-SVG Directors &amp; Raw Holonomy Loom</span>
          <button type="button" class="pill" data-act="closeArchive">Close ✕</button>
        </div>
        <div class="action-row" data-el="dirTabs"></div>
        <div class="archive-duo">
          <div data-el="dirHost"></div>
          <div>
            <div data-el="theaterHost"></div>
            <div class="mono micro-sub" style="margin-top:6px" data-el="theaterMeta"></div>
          </div>
        </div>
        <div class="mono micro-sub" data-el="openFormMeta"></div>
        <div class="micro-sub">
          <strong>Consequential Refusals:</strong> Zero float impersonation in 5D (<span class="mono">tau-gate.mjs</span>) or 6D (<span class="mono">cupola-6d.mjs</span>);
          zero hidden clocks; hidden rooms execute zero draw calls; <span class="mono">empirical_credit: 0</span>.
        </div>
      </div>

      <div class="center-dock">
        <select data-th="route" aria-label="Holonomy route">
          <option value="return">Route · Return Loop</option>
          <option value="fork">Route · Fork Branch</option>
          <option value="direct">Route · Direct Chord</option>
        </select>
        <span class="dock-divider"></span>
        <label>Pressure <input type="range" min="0.1" max="0.95" step="0.05" value="0.62" data-th="pressure"></label>
        <button type="button" class="pill pill-rust" data-th="missing" aria-pressed="false">Inject Fracture</button>
        <span class="dock-divider"></span>
        <button type="button" class="pill pill-gold annex-deck-rest" data-act="deckRest" aria-pressed="false" aria-label="Pause dancefloor ambient motion" title="Pause / play">Ⅱ</button>
        <button type="button" class="pill" data-act="sanctuary" aria-pressed="true">Sanctuary 𝄐</button>
        <button type="button" class="pill pill-gold" data-act="archive" aria-pressed="false">Source Archive</button>
      </div>
    `;
    container.appendChild(root);

    const q = (s) => root.querySelector(s);
    els = {
      dir3dCanvas: q('[data-el="dir3dCanvas"]'),
      sealSub: q('[data-el="sealSub"]'),
      stillWhisper: q('[data-el="stillWhisper"]'),
      stillCanvas: q('[data-el="stillCanvas"]'),
      restBtn: q('[data-act="restBtn"]'),
      deckRest: q('[data-act="deckRest"]'),
      archiveOverlay: q('[data-el="archiveOverlay"]'),
      dirTabs: q('[data-el="dirTabs"]'),
      dirHost: q('[data-el="dirHost"]'),
      theaterHost: q('[data-el="theaterHost"]'),
      theaterMeta: q('[data-el="theaterMeta"]'),
      openFormMeta: q('[data-el="openFormMeta"]')
    };

    for (const d of DIRECTORS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill';
      b.textContent = d.label;
      b.setAttribute('aria-pressed', d.id === directorId ? 'true' : 'false');
      b.addEventListener('click', () => {
        directorId = d.id;
        for (const x of els.dirTabs.querySelectorAll('button')) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        renderAll(controller.state, controller.state.clock.snapshot());
      });
      els.dirTabs.appendChild(b);
    }

    q('[data-th="route"]').addEventListener('change', (e) => { theaterRoute = e.target.value; renderAll(controller.state, controller.state.clock.snapshot()); });
    q('[data-th="pressure"]').addEventListener('input', (e) => { theaterPressure = +e.target.value; renderAll(controller.state, controller.state.clock.snapshot()); });
    q('[data-th="missing"]').addEventListener('click', (e) => {
      theaterMissing = !theaterMissing;
      e.currentTarget.setAttribute('aria-pressed', theaterMissing ? 'true' : 'false');
      renderAll(controller.state, controller.state.clock.snapshot());
    });

    const setSanctuary = (open) => {
      sanctuaryOpen = open;
      els.stillWhisper.hidden = !open;
      q('[data-act="sanctuary"]').setAttribute('aria-pressed', String(open));
    };
    q('[data-act="sanctuary"]').addEventListener('click', () => setSanctuary(!sanctuaryOpen));

    const toggleArchive = (open) => {
      archiveOpen = open;
      els.archiveOverlay.hidden = !open;
      q('[data-act="archive"]').setAttribute('aria-pressed', open ? 'true' : 'false');
      if (open) renderAll(controller.state, controller.state.clock.snapshot());
    };
    q('[data-act="archive"]').addEventListener('click', () => toggleArchive(!archiveOpen));
    q('[data-act="closeArchive"]').addEventListener('click', () => toggleArchive(false));

    els.restBtn.addEventListener('click', () => { controller.toggleRest(); syncRestBtn(); });
    els.deckRest.addEventListener('click', () => { controller.toggleRest(); syncRestBtn(); });
    q('[data-act="returnDancefloor"]').addEventListener('click', () => {
      setSanctuary(false);
      els.deckRest.focus();
    });
    const canvas = els.dir3dCanvas;
    const repaintPointer = () => {
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (root && controller.state.clock.snapshot().ambient_frozen) renderAll(controller.state, controller.state.clock.snapshot());
      });
    };
    const movePointer = (ev) => {
      if (!pointer || ev.pointerId !== pointer.id) return;
      const bounds = canvas.getBoundingClientRect();
      pointer.x = (ev.clientX - bounds.left) / Math.max(1, bounds.width);
      pointer.y = (ev.clientY - bounds.top) / Math.max(1, bounds.height);
      repaintPointer();
    };
    canvas.addEventListener('pointerdown', (ev) => {
      if (pointer || ev.button !== 0) return;
      pointer = { id: ev.pointerId, x: 0, y: 0 };
      canvas.setPointerCapture(ev.pointerId); movePointer(ev);
    });
    canvas.addEventListener('pointermove', movePointer);
    const releasePointer = (ev) => {
      if (pointer?.id !== ev.pointerId) return;
      pointer = null; repaintPointer();
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, releasePointer);

    syncRestBtn();
    renderOpenForm();
    paintStillConstellation();
    sizeObs = observeCanvasSize(els.dir3dCanvas, {
      maxDpr: 2,
      onResize: () => renderAll(controller.state, controller.state.clock.snapshot())
    });
    renderAll(controller.state, controller.state.clock.snapshot());
  }

  function onState(state) {
    if (!root) return;
    lastArchiveSig = '';
    syncRestBtn();
    paintStillConstellation();
    renderAll(state, state.clock.snapshot());
  }
  function onClock(clockSnap, state, reason = '') {
    if (!root) return;
    if (reason === 'AMBIENT_FRAME' || reason === 'AMBIENT_STEP' || reason === 'REST_STATE_CHANGED' || reason === 'REDUCED_MOTION_CHANGED' || !reason) {
      renderAll(state, clockSnap);
    }
  }
  function unmount() {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0; pointer = null; cachedFrame = null; lastFrameKey = '';
    if (sizeObs) { sizeObs.dispose(); sizeObs = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  return { mount, onState, onClock, unmount };
}
