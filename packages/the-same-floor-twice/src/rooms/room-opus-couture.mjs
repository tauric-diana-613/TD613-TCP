/**
 * Room V · THE BILATERAL SEAM — Full-Bleed 100vw × 100vh Split-World Penrose Cut
 * (Inheritance 3 · Opus Couture)
 *
 * Slices TWO full-height exact Z[τ] Penrose worlds (or two ingested written specs /
 * HTML copy drafts) edge-to-edge down the viewport with Opus Couture's blazing
 * undulating signed T − Q seam — stitched by luminous Bias Grain chords (`JOINED`,
 * `LOOSE`, `RAW`) carrying travelling light pulses. Unaltered `renderBiasDraftSVG`
 * and `renderBiasGrainSVG` looms live inside the `Source Archive` overlay.
 */
import { composeBiasDraft, renderBiasDraftSVG } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-draft.mjs';
import { buildGrainCorpus, composeBiasGrain, renderBiasGrainSVG } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-grain.mjs';
import * as TG from '../tau-gate/index.mjs';
import { sanitizeSvgMarkup } from '../app/safe-dom.mjs';
import { observeCanvasSize, createGlowSpriteBank, drawGlowSprite } from '../app/canvas-utils.mjs';

const PROSE_WORKS = [
  {
    work_id: 'exact-cut',
    title: 'Cut and Project in Z[τ]',
    file: 'tau-gate/cut-and-project.txt',
    text: 'lattice projection window boundary acceptance exact integer golden ratio pentagon boundary acceptance vertex configuration lattice projection window exact integer singular boundary acceptance floor digest'
  },
  {
    work_id: 'holonomy-return',
    title: 'Holonomy and Return',
    file: 'atlas/holonomy-return.txt',
    text: 'holonomy winding return history ledger endpoint floor digest parity history ledger boundary flip winding return exact floor digest parity non-erased passage endpoint history'
  },
  {
    work_id: 'reflexive-identical',
    title: 'Identical Periodic Twin (A)',
    file: 'reflexivity/twin-a.txt',
    text: 'stone-alpha stone-gamma stone-delta stone-theta stone-alpha stone-gamma stone-delta stone-theta'
  },
  {
    work_id: 'reflexive-twin-b',
    title: 'Identical Periodic Twin (B)',
    file: 'reflexivity/twin-b.txt',
    text: 'stone-alpha stone-gamma stone-delta stone-theta stone-alpha stone-gamma stone-delta stone-theta'
  }
];

export function createOpusCoutureRoom(controller) {
  let root = null;
  let archiveOpen = false;
  let idxA = 1, idxB = 5, lag = 28, reversed = false;
  let grainMode = 'floors'; // 'floors' | 'drafts' | 'prose' | 'reflexive'
  let cachedPair = null;
  let els = {};
  let sizeObs = null;
  let halfFloorCache = { key: '', leftCanvas: null, rightCanvas: null };
  const sparkSprites = createGlowSpriteBank([[255, 61, 154], [255, 224, 102]], 48);

  function resolvePair() {
    const st = controller.state;
    const floorInc = TG.generateFloor(st.field, { sigma: TG.SIGMA_CENTER, tieMode: 'INCLUDE_ALL' });
    const floorExc = TG.generateFloor(st.field, { sigma: TG.SIGMA_CENTER, tieMode: 'EXCLUDE_ALL' });
    const currentDiffers = st.floor.digest !== st.startFloor.digest;
    const leftFloor = st.startFloor;
    const rightFloor = currentDiffers ? st.floor : floorInc;

    const draft = st.spec.sourceDraft;
    let corpus, idA, idB, note, leftLabel, rightLabel;

    if (grainMode === 'drafts' && draft?.plainText) {
      const cmpText = draft.compare?.plainText || PROSE_WORKS[1].text;
      const cmpTitle = draft.compare?.label || 'Baseline Reference';
      corpus = buildGrainCorpus([
        { work_id: 'draft-a', title: cmpTitle, file: 'draft/antecedent', text: cmpText },
        { work_id: 'draft-b', title: draft.title, file: 'draft/current', text: draft.plainText },
        { work_id: 'floor-anchor', title: 'Origin Floor', file: 'tau-gate/origin.floor', text: TG.floorVocabularyText(leftFloor) }
      ]);
      idA = 'draft-a'; idB = 'draft-b';
      leftLabel = cmpTitle; rightLabel = draft.title;
      note = draft.compare
        ? `Ingested Draft Seam · exact text match: ${draft.compare.exactTextMatch}`
        : 'Ingested spec/HTML draft vs baseline · load a second draft in Spec / Draft Studio to diff revisions.';
    } else if (grainMode === 'reflexive') {
      corpus = buildGrainCorpus(PROSE_WORKS);
      idA = 'reflexive-identical'; idB = 'reflexive-twin-b';
      leftLabel = 'Periodic Twin A'; rightLabel = 'Periodic Twin B';
      note = 'Reflexivity Limit: two byte-identical periodic texts (even count=2); at lag ≤ 14 interpolated median yields nonzero self-distance (s[k]−s[k−1])/2 = 0.25.';
    } else if (grainMode === 'prose') {
      corpus = buildGrainCorpus(PROSE_WORKS);
      idA = 'exact-cut'; idB = 'holonomy-return';
      leftLabel = 'Cut & Project'; rightLabel = 'Holonomy Return';
      note = 'Directional TF-IDF couture seam · toggle Reverse (B → A) to inspect bilateral asymmetry.';
    } else {
      const works = [
        { work_id: 'start-floor', title: `Origin (${leftFloor.digest.slice(0, 8)})`, file: 'tau-gate/origin.floor', text: TG.floorVocabularyText(leftFloor) },
        { work_id: 'active-floor', title: currentDiffers ? `Active (${rightFloor.digest.slice(0, 8)})` : `Supernova INCLUDE_ALL (${floorInc.digest.slice(0, 8)})`, file: currentDiffers ? 'tau-gate/active.floor' : 'tau-gate/include-all.floor', text: TG.floorVocabularyText(rightFloor) },
        { work_id: 'excluded-floor', title: `Abyss EXCLUDE_ALL (${floorExc.digest.slice(0, 8)})`, file: 'tau-gate/exclude-all.floor', text: TG.floorVocabularyText(floorExc) }
      ];
      corpus = buildGrainCorpus(works);
      idA = 'start-floor'; idB = 'active-floor';
      leftLabel = works[0].title; rightLabel = works[1].title;
      note = currentDiffers
        ? 'Origin Floor (left) stitched to Active Floor (right) by canonical Penrose vertex-star chords.'
        : 'Origin Floor (left) stitched to Impossible Over-Tiled INCLUDE_ALL (right) across signed T − Q.';
    }

    const grain = composeBiasGrain(corpus, { workIdA: idA, workIdB: idB, lag, reversed, carriers: 39 });
    return {
      grain, leftFloor, rightFloor,
      leftLabel: reversed ? rightLabel : leftLabel,
      rightLabel: reversed ? leftLabel : rightLabel,
      note
    };
  }

  function ensureHalfFloorBitmaps(pair, W, H, dpr) {
    const [lf, rf] = reversed ? [pair.rightFloor, pair.leftFloor] : [pair.leftFloor, pair.rightFloor];
    const reg = controller.state.register;
    const dark = reg !== 'VELLUM_FOLIO';
    const rave = reg === 'WILD_RAVE';
    const key = `${W}x${H}@${dpr}|${reg}|${lf.digest}|${rf.digest}`;
    if (halfFloorCache.key === key && halfFloorCache.leftCanvas && halfFloorCache.rightCanvas) {
      return halfFloorCache;
    }

    const renderHalf = (floor, side) => {
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(W * dpr));
      off.height = Math.max(1, Math.round(H * dpr));
      const octx = off.getContext('2d');
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = side === 'left' ? W * 0.29 : W * 0.71;
      const cy = H * 0.51;
      const bg = octx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.62);
      if (rave) {
        if (side === 'left') { bg.addColorStop(0, '#141538'); bg.addColorStop(1, '#04050d'); }
        else { bg.addColorStop(0, '#2a0d2a'); bg.addColorStop(1, '#06040d'); }
      } else if (dark) {
        if (side === 'left') { bg.addColorStop(0, '#171a38'); bg.addColorStop(1, '#06080f'); }
        else { bg.addColorStop(0, '#261b39'); bg.addColorStop(1, '#07060b'); }
      } else {
        if (side === 'left') { bg.addColorStop(0, '#faf6ee'); bg.addColorStop(1, '#ece4d2'); }
        else { bg.addColorStop(0, '#f4ecea'); bg.addColorStop(1, '#e5d9d4'); }
      }
      octx.fillStyle = bg;
      octx.fillRect(0, 0, W, H);

      const verts = floor.vertices;
      const sc = (Math.min(W * 0.54, H * 0.62)) / floor.radius;
      octx.lineWidth = 0.85;
      for (const isThick of [true, false]) {
        octx.beginPath();
        for (const r of floor.rhombi) {
          if (Boolean(r.thick) !== isThick) continue;
          const p0 = verts.get(r.key), p1 = verts.get(r.k1), p2 = verts.get(r.k3), p3 = verts.get(r.k2);
          if (!p0 || !p1 || !p2 || !p3) continue;
          octx.moveTo(cx + p0.x * sc, cy - p0.y * sc);
          octx.lineTo(cx + p1.x * sc, cy - p1.y * sc);
          octx.lineTo(cx + p2.x * sc, cy - p2.y * sc);
          octx.lineTo(cx + p3.x * sc, cy - p3.y * sc);
          octx.closePath();
        }
        if (dark) {
          if (side === 'left') {
            octx.fillStyle = isThick ? (rave ? 'rgba(255, 224, 102, 0.14)' : 'rgba(224, 179, 84, 0.12)') : (rave ? 'rgba(0, 245, 212, 0.08)' : 'rgba(130, 152, 184, 0.07)');
            octx.strokeStyle = rave ? 'rgba(255, 224, 102, 0.34)' : 'rgba(224, 179, 84, 0.28)';
          } else {
            octx.fillStyle = isThick ? (rave ? 'rgba(255, 61, 154, 0.16)' : 'rgba(229, 93, 71, 0.14)') : (rave ? 'rgba(157, 108, 255, 0.10)' : 'rgba(79, 209, 197, 0.08)');
            octx.strokeStyle = rave ? 'rgba(255, 77, 109, 0.38)' : 'rgba(166, 146, 233, 0.30)';
          }
        } else {
          if (side === 'left') {
            octx.fillStyle = isThick ? 'rgba(158, 109, 20, 0.12)' : 'rgba(29, 94, 105, 0.06)';
            octx.strokeStyle = 'rgba(158, 109, 20, 0.32)';
          } else {
            octx.fillStyle = isThick ? 'rgba(166, 55, 34, 0.12)' : 'rgba(24, 34, 52, 0.06)';
            octx.strokeStyle = 'rgba(166, 55, 34, 0.32)';
          }
        }
        octx.fill();
        octx.stroke();
      }
      return off;
    };

    halfFloorCache = {
      key,
      leftCanvas: renderHalf(lf, 'left'),
      rightCanvas: renderHalf(rf, 'right')
    };
    return halfFloorCache;
  }

  function paintSplitWorld(pair, t) {
    const canvas = els.splitCanvas;
    if (!canvas || !pair || !sizeObs) return;
    const { width: W, height: H, dpr } = sizeObs.get();
    const ctx = canvas.getContext('2d');
    const reg = controller.state.register;
    const dark = reg !== 'VELLUM_FOLIO';
    const rave = reg === 'WILD_RAVE';
    const bitmaps = ensureHalfFloorBitmaps(pair, W, H, dpr);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Undulating signed T − Q couture curve x(y)
    const seamX = (y) => {
      const u = y / H;
      const bow = (pair.grain.reach?.asymmetry || 0) * Math.min(84, W * 0.08);
      return W * 0.5 + bow * Math.sin(Math.PI * u)
        + 36 * Math.sin(u * Math.PI * 3 + idxA * 0.6 + t * 0.35)
        + 16 * Math.cos(u * Math.PI * 5 * 1.618 + idxB * 0.4 - t * 0.22);
    };

    const blitHalf = (bitmap, side) => {
      ctx.save();
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(0, 0);
        for (let y = 0; y <= H; y += 8) ctx.lineTo(seamX(y) - 1, y);
        ctx.lineTo(0, H);
      } else {
        ctx.moveTo(W, 0);
        for (let y = 0; y <= H; y += 8) ctx.lineTo(seamX(y) + 1, y);
        ctx.lineTo(W, H);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(bitmap, 0, 0, W, H);
      ctx.restore();
    };

    blitHalf(bitmaps.leftCanvas, 'left');
    blitHalf(bitmaps.rightCanvas, 'right');

    // Luminous Bias Grain bridge chords stitching edge-to-edge (cleanly below top HUD)
    const topSafe = 178, botSafe = H - 104;
    const spanH = Math.max(120, botSafe - topSafe);
    const threads = pair.grain.threads.slice(0, 26);
    const occupiedLabelYs = [];

    ctx.save();
    if (dark) ctx.globalCompositeOperation = 'lighter';
    threads.forEach((th, i) => {
      const spread = i / Math.max(1, threads.length - 1);
      const yL = topSafe + (0.62 * (th.posLead ?? spread) + 0.38 * spread) * spanH;
      const yR = th.posAnswer !== null ? topSafe + (0.62 * th.posAnswer + 0.38 * spread) * spanH : yL;
      const midY = (yL + yR) * 0.5;
      const sx = seamX(midY);

      ctx.beginPath();
      if (th.state === 'RAW') {
        ctx.moveTo(28, yL);
        ctx.quadraticCurveTo(sx * 0.55, yL, sx - 16, yL);
        ctx.strokeStyle = dark ? 'rgba(255, 77, 109, 0.52)' : 'rgba(166, 55, 34, 0.55)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.15;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const joined = th.state === 'JOINED';
        ctx.moveTo(28, yL);
        ctx.bezierCurveTo(sx - 64, yL, sx + 64, yR, W - 28, yR);
        ctx.strokeStyle = joined
          ? (dark ? 'rgba(255, 224, 102, 0.78)' : 'rgba(158, 109, 20, 0.78)')
          : (dark && !rave ? '#b6c9ff99' : dark ? 'rgba(0, 245, 212, 0.52)' : 'rgba(29, 94, 105, 0.55)');
        ctx.lineWidth = joined ? 1.65 : 1.05;
        ctx.stroke();

        // Seam jewel node
        ctx.fillStyle = joined ? (dark ? '#ffe066' : '#9e6d14') : (dark && !rave ? '#c5cfdf' : dark ? '#00f5d4' : '#1d5e69');
        ctx.beginPath(); ctx.arc(sx, midY, joined ? 3.8 : 2.5, 0, Math.PI * 2); ctx.fill();

        // Traveling fairy spark along JOINED chords via pre-baked sprite
        if (dark && joined && sparkSprites.length > 0) {
          const u = (t * 0.28 + i * 0.13) % 1;
          const omt = 1 - u;
          const x1 = 28, c1x = sx - 64, c2x = sx + 64, x2 = W - 28;
          const px = omt ** 3 * x1 + 3 * omt ** 2 * u * c1x + 3 * omt * u ** 2 * c2x + u ** 3 * x2;
          const py = omt ** 3 * yL + 3 * omt ** 2 * u * yL + 3 * omt * u ** 2 * yR + u ** 3 * yR;
          drawGlowSprite(ctx, rave ? sparkSprites[0] : sparkSprites[1], px, py, 8, 0.88);
          ctx.globalAlpha = 1;
        }
      }

      if (W > 640 && i < 14 && occupiedLabelYs.every(y => Math.abs(yL-y)>=18)) {
        occupiedLabelYs.push(yL);
        ctx.fillStyle = dark
          ? (th.state === 'JOINED' ? '#f6f2ff' : (th.state === 'LOOSE' ? '#7cf7e4' : '#ff8ca1'))
          : (th.state === 'JOINED' ? '#182234' : (th.state === 'LOOSE' ? '#1d5e69' : '#a63722'));
        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        ctx.fillText(th.term, 36, yL - 4);
      }
    });
    ctx.restore();

    // Blazing golden undulating couture seam down the center (fast double-pass halo without shadowBlur)
    ctx.save();
    ctx.beginPath();
    for (let y = 0; y <= H; y += 6) {
      const x = seamX(y);
      if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    if (dark) {
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = rave ? '#ffe066' : '#e0b354';
      ctx.lineWidth = 8.0;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = dark ? '#ffe066' : '#9e6d14';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Quiet bottom-corner hemisphere labels cleanly above center-dock
    if (W > 900 && H > 560) {
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = dark ? 'rgba(255, 224, 102, 0.85)' : '#9e6d14';
      ctx.fillText(`LEAD I · ${pair.leftLabel}`, 24, H - 30);
      const rTxt = `ANSWER II · ${pair.rightLabel}`;
      ctx.fillStyle = dark ? 'rgba(255, 110, 148, 0.88)' : '#a63722';
      ctx.fillText(rTxt, W - ctx.measureText(rTxt).width - 24, H - 30);
    }

    ctx.restore();
  }

  function render() {
    if (!root) return;
    cachedPair = resolvePair();
    const pair = cachedPair;
    paintSplitWorld(pair, controller.state.clock.snapshot().domains.ambient);

    els.sealSub.querySelector('.seam-pair').textContent = `${pair.grain.lead.title} → ${pair.grain.answer.title}`;
    els.sealSub.querySelector('.seam-desktop-tally').textContent = ` · JOINED ${pair.grain.tally.JOINED} · LOOSE ${pair.grain.tally.LOOSE} · RAW ${pair.grain.tally.RAW} · tol ${pair.grain.tolerance.toFixed(3)}`;
    const description = grainMode === "prose" ? "Directional TF-IDF couture seam · "+(reversed?"return to A → B":"reverse B → A")+" to inspect bilateral asymmetry." : grainMode === "floors" ? pair.leftLabel+" (left) stitched to "+pair.rightLabel+" (right)." : pair.note;
    els.sealEcho.textContent = description;
    els.leftIdentity.textContent="Lead I · "+pair.leftLabel;
    els.rightIdentity.textContent="Answer II · "+pair.rightLabel;
    els.mobileTally.textContent="JOINED "+pair.grain.tally.JOINED+" · LOOSE "+pair.grain.tally.LOOSE+" · RAW "+pair.grain.tally.RAW+" · tol "+pair.grain.tolerance.toFixed(3);
    els.mobileNote.textContent=description;
    root.querySelector("[data-act=rev]").textContent=reversed?"Return to A → B":"Reverse B → A";
    els.sealSub.dataset.pair=pair.grain.lead.title+" → "+pair.grain.answer.title;

    if (archiveOpen) {
      const draftModel = composeBiasDraft({
        width: 960, height: 320, indexA: idxA, indexB: idxB, lag, reversed,
        labelA: pair.leftLabel, labelB: pair.rightLabel, workIdA: `W-${idxA}`, workIdB: `W-${idxB}`
      });
      els.draftHost.innerHTML = sanitizeSvgMarkup(renderBiasDraftSVG(draftModel, { title: 'Archived Bias Draft · Signed T − Q Seam' }));
      els.grainHost.innerHTML = sanitizeSvgMarkup(renderBiasGrainSVG(pair.grain, { width: 960, height: 320 }));
      // Keep the inherited renderer intact; present its two exact footer captions
      // as wrapping text outside the SVG rather than colliding on a fixed baseline.
      const captions = [...els.grainHost.querySelectorAll('svg > text')].filter(n =>
        n.textContent.includes('lexical co-occurrence, not influence') ||
        n.textContent.includes('top of cloth = opening of each argument'));
      els.grainCaption.replaceChildren();
      for (const caption of captions) {
        const line = document.createElement('p');
        line.textContent = caption.textContent;
        caption.setAttribute('data-archive-caption', '');
        caption.setAttribute('aria-hidden', 'true');
        els.grainCaption.append(line);
      }
    }
  }

  function mount(container) {
    if (controller.state.spec.sourceDraft?.plainText) grainMode = 'drafts';
    root = document.createElement('section');
    root.className = 'fullbleed-room seam-room';
    root.innerHTML = `
      <canvas class="fullbleed-canvas" data-el="splitCanvas" aria-label="Full-bleed split-world Penrose floor stitched by Bias Grain chords"></canvas>

      <div class="floating-seal">
        <div class="seal-title">The Bilateral Seam · Signed T − Q × Bias Grain</div>
        <div class="seal-sub mono" data-el="sealSub"><span class="seam-pair"></span><span class="seam-desktop-tally"></span></div>
        <div class="seal-echo mono" data-el="sealEcho"></div>
      </div>

      <div class="archive-overlay" data-el="archiveOverlay" hidden>
        <div class="seam-archive-header">
          <span class="micro-label" style="margin:0">Archived F4 · Bias Draft &amp; Bias Grain SVG Looms</span>
          <div class="action-row">
            <label class="mono micro-sub">Index A <input type="range" min="1" max="15" step="1" value="1" data-c="idxA"></label>
            <label class="mono micro-sub">Index B <input type="range" min="1" max="15" step="1" value="5" data-c="idxB"></label>
            <button type="button" class="pill" data-act="closeArchive">Close ✕</button>
          </div>
        </div>
        <div data-el="draftHost"></div>
        <div data-el="grainHost"></div>
        <div class="seam-archive-caption mono" data-el="grainCaption" aria-label="Bias Grain archive captions"></div>
      </div>

      <div class="center-dock"><div class="seam-mobile-caption"><div class="seam-identities"><span data-el="leftIdentity"></span><span data-el="rightIdentity"></span></div><div class="mono" data-el="mobileTally"></div><details><summary>How this seam reads</summary><p data-el="mobileNote"></p></details></div>
        <button type="button" class="pill" data-gmode="floors" aria-pressed="${grainMode === 'floors'}">Live Floors</button>
        <button type="button" class="pill" data-gmode="drafts" aria-pressed="${grainMode === 'drafts'}">Ingested Drafts</button>
        <button type="button" class="pill" data-gmode="prose" aria-pressed="false">Prose</button>
        <button type="button" class="pill" data-gmode="reflexive" aria-pressed="false">Reflexivity</button>
        <span class="dock-divider"></span>
        <button type="button" class="pill" data-act="rev" aria-pressed="false">Reverse B→A</button>
        <label>Lag <input type="range" min="4" max="72" step="1" value="28" data-c="lag"></label>
        <span class="dock-divider"></span>
        <button type="button" class="pill pill-gold" data-act="archive" aria-pressed="false">Source Archive</button>
      </div>
    `;
    container.appendChild(root);

    const q = (s) => root.querySelector(s);
    els = {
      splitCanvas: q('[data-el="splitCanvas"]'),
      sealSub: q('[data-el="sealSub"]'),
      sealEcho: q('[data-el="sealEcho"]'),
      leftIdentity:q('[data-el="leftIdentity"]'),rightIdentity:q('[data-el="rightIdentity"]'),mobileTally:q('[data-el="mobileTally"]'),mobileNote:q('[data-el="mobileNote"]'),
      archiveOverlay: q('[data-el="archiveOverlay"]'),
      draftHost: q('[data-el="draftHost"]'),
      grainHost: q('[data-el="grainHost"]'),
      grainCaption: q('[data-el="grainCaption"]')
    };

    for (const b of root.querySelectorAll('[data-gmode]')) {
      b.addEventListener('click', () => {
        grainMode = b.dataset.gmode;
        if (grainMode === 'reflexive') { lag = 10; q('[data-c="lag"]').value = '10'; }
        for (const x of root.querySelectorAll('[data-gmode]')) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        render();
      });
    }
    q('[data-c="lag"]').addEventListener('input', (e) => { lag = +e.target.value; render(); });
    q('[data-c="idxA"]').addEventListener('input', (e) => { idxA = +e.target.value; render(); });
    q('[data-c="idxB"]').addEventListener('input', (e) => { idxB = +e.target.value; render(); });
    q('[data-act="rev"]').addEventListener('click', (e) => {
      reversed = !reversed;
      e.currentTarget.setAttribute('aria-pressed', reversed ? 'true' : 'false');
      render();
    });
    const toggleArchive = (open) => {
      archiveOpen = open;
      els.archiveOverlay.hidden = !open;
      q('[data-act="archive"]').setAttribute('aria-pressed', open ? 'true' : 'false');
      if (open) {
        render();
        q('[data-act="closeArchive"]').focus({preventScroll:true});
      } else q('[data-act="archive"]').focus({preventScroll:true});
    };
    q('[data-act="archive"]').addEventListener('click', () => toggleArchive(!archiveOpen));
    q('[data-act="closeArchive"]').addEventListener('click', () => toggleArchive(false));

    sizeObs = observeCanvasSize(els.splitCanvas, {
      maxDpr: 2,
      onResize: () => { if (cachedPair) paintSplitWorld(cachedPair, controller.state.clock.snapshot().domains.ambient); }
    });
    render();
  }

  function onState() {
    if (!root) return;
    if (controller.state.spec.sourceDraft?.plainText) {
      grainMode = 'drafts';
      for (const x of root.querySelectorAll('[data-gmode]')) x.setAttribute('aria-pressed', x.dataset.gmode === 'drafts' ? 'true' : 'false');
    }
    render();
  }
  function onClock(snap, state, reason = '') {
    if (!root || !cachedPair) return;
    if (reason === 'AMBIENT_FRAME' || reason === 'AMBIENT_STEP' || reason === 'REST_STATE_CHANGED' || reason === 'REDUCED_MOTION_CHANGED' || !reason) {
      paintSplitWorld(cachedPair, snap.domains.ambient);
    }
  }
  function unmount() {
    if (sizeObs) { sizeObs.dispose(); sizeObs = null; }
    halfFloorCache = { key: '', leftCanvas: null, rightCanvas: null };
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  return { mount, onState, onClock, unmount };
}
