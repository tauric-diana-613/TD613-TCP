/**
 * 𝌋 Vixen Cybernetics — La Répétition Générale (Interactive 12-Surface Dress Rehearsal).
 *
 * RP-04: Visual & interactive pre-authorization dress rehearsal in Composer closing.
 * Renders proposed changes across all 12 Opera surfaces (00–07, Podium, Share/Search),
 * displays dependency propagation when surfaces are held, binds authorization to the
 * exact recomputed SHA-256 payload digest, and exports self-contained zero-CDN HTML & JSON.
 *
 * Authority: OPERAHOUSE != OPERA != PERFORMER · empirical_replication_credit = 0 ·
 * human_closure_required = true · release_authority = false.
 */

import {
  EDITION_SURFACE_DEFS,
  OPERA_EDITION_SCHEMA,
  recomputePartialAcceptance,
  materializeAuthorizedEdition,
  rollbackToEdition,
  getActiveEdition,
  readEditionStore
} from './vixen-opera-edition.mjs';

export const REPETITION_GENERALE_SCHEMA = 'td613.vixen.repetition-generale/v1';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function summarizeSurfaceValue(surfaceId, val) {
  if (!val || typeof val !== 'object') return 'No change proposed';
  switch (surfaceId) {
    case '00_entrance':
      return `${val.headline || 'Entrance headline'} — Question: "${String(val.research_question || '').slice(0, 140)}"`;
    case '01_works_catalog':
      return `Spotlight: ${(val.spotlight_work_ids || []).join(', ') || 'default'} · Title advisories: ${val.apply_title_suggestions ? `${(val.flagged_titles || []).length} optional note(s)` : 'off'}`;
    case '01_works_analytics':
      return `Cluster focus: ${val.focus_cluster || 'ALL'} — ${val.note || ''}`;
    case '02_observatory':
      return `Focus lab: ${val.focus_lab_id || 'LAB_TCC-01'} · Order: ${(val.ranked_lab_ids || []).slice(0, 4).map((x) => x.replace(/^LAB_/, '')).join(' > ')}`;
    case '03_salon_leads':
      return `Lag τ=${val.lag_ticks ?? 36} · Works: ${(val.work_ids || []).join(' × ')} · Method: ${String(val.method || '').slice(0, 90)}`;
    case '03_salon_manifestos':
      return val.seeded_entry
        ? `Provisional seed: ${val.seeded_entry.title} (${val.seeded_entry.status})`
        : 'No new manifesto seed';
    case '04_folios':
      return `Facing pair: ${(val.pair_work_ids || []).join(' ↔ ') || 'default'}`;
    case '05_methods':
      return `Highlighted families: ${(val.highlighted_families || []).join(', ') || 'F1–F4'}`;
    case '06_gates':
      return `Focused gates: ${(val.focused_gate_nums || []).map((n) => 'G' + n).join(', ')} · Envelope ${(val.interval || []).join('..')}`;
    case '07_refusals':
      return String(val.claim_ceiling || 'E-00.1 BOUNDED_TIE · CREDIT=0');
    case 'podium_composer':
      return `Synthesis: ${val.synthesis_id || 'N/A'} · Visual: ${val.visual_id || 'N/A'} · Digest: ${String(val.score_sha256 || 'pending').slice(0, 16)}…`;
    case 'share_and_search':
      return `Priority query: ${val.priority_query || 'none'} · ${String(val.share_description || '').slice(0, 110)}`;
    default:
      return JSON.stringify(val);
  }
}

function buildSurfacePreviewSnippet(surfaceId, materializedEntry) {
  const s = materializedEntry?.surface || {};
  if (surfaceId === '02_observatory') {
    const labs = Array.isArray(s.ranked_lab_ids) ? s.ranked_lab_ids : [];
    return `<div class="rg-mini-preview rg-mini-obs" aria-hidden="true">` +
      labs.slice(0, 3).map((id, i) =>
        `<span class="rg-obs-chip${i === 0 ? ' is-lead' : ''}">${String(i + 1).padStart(2, '0')} ${esc(id.replace(/^LAB_/, ''))}</span>`
      ).join('') +
      `</div>`;
  }
  if (surfaceId === '03_salon_manifestos' && s.seeded_entry) {
    return `<div class="rg-mini-preview rg-mini-man"><strong>${esc(s.seeded_entry.title)}</strong><span>${esc(s.seeded_entry.relation || '')}</span></div>`;
  }
  if (surfaceId === '00_entrance') {
    return `<div class="rg-mini-preview rg-mini-ent"><strong>${esc(s.headline || '')}</strong></div>`;
  }
  return '';
}

export function renderRepetitionGeneraleHtml(candidateEdition) {
  const accepted = candidateEdition?.accepted_map || {};
  const deps = candidateEdition?.dependencies_triggered || [];
  const rows = EDITION_SURFACE_DEFS.map((def, idx) => {
    const isAccepted = accepted[def.id] !== false;
    const mat = candidateEdition?.materialized_surfaces?.[def.id];
    const beforeTxt = summarizeSurfaceValue(def.id, candidateEdition?.baseline_surfaces?.[def.id]);
    const afterTxt = summarizeSurfaceValue(def.id, mat?.surface || candidateEdition?.proposed_surfaces?.[def.id]);
    return `<article class="rg-card ${isAccepted ? 'is-accepted' : 'is-held'}">
      <div class="rg-card-top">
        <span class="rg-num">${String(idx + 1).padStart(2, '0')} · ${esc(def.room)}</span>
        <span class="rg-badge">${esc(mat?.decision || (isAccepted ? 'ACCEPTED' : 'HELD_BY_OPERATOR'))}</span>
      </div>
      <h3>${esc(def.label)}</h3>
      <p><strong>Prior:</strong> ${esc(beforeTxt)}</p>
      <p><strong>Materialized:</strong> ${esc(afterTxt)}</p>
    </article>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>La Répétition Générale · ${esc(candidateEdition?.edition_id || 'Candidate')}</title>
<style>
  :root{--bg:#0b0e12;--vellum:#f7f3eb;--pink:#ff91af;--gold:#fff2a9;--ink:#1b2126;--chrome:#c9ccd1}
  body{margin:0;padding:32px clamp(16px,4vw,52px);background:var(--bg);color:#f4f1ea;font:14px/1.55 Georgia,serif}
  .rg-doc-head{border-bottom:1px solid rgba(255,242,169,.4);padding-bottom:18px;margin-bottom:24px}
  .rg-kicker{font:700 10px/1.5 ui-monospace,monospace;letter-spacing:.16em;color:var(--pink);text-transform:uppercase;margin:0 0 8px}
  h1{font:400 clamp(28px,4vw,46px)/1.05 Georgia,serif;margin:0 0 10px;color:#fff8f3}
  .rg-meta{font:500 11px/1.6 ui-monospace,monospace;color:var(--gold);overflow-wrap:anywhere}
  .rg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
  .rg-card{padding:16px;border:1px solid rgba(255,242,169,.32);background:#13181f}
  .rg-card.is-held{border-color:rgba(201,204,209,.28);background:#0f1318;opacity:.82}
  .rg-card-top{display:flex;justify-content:space-between;gap:8px;font:700 10px/1.4 ui-monospace,monospace;color:var(--gold);margin-bottom:6px}
  .rg-badge{padding:2px 6px;border:1px solid rgba(255,145,175,.5);color:var(--pink)}
  h3{margin:0 0 8px;font:600 16px/1.25 Georgia,serif;color:#fff}
  p{margin:4px 0;font-size:12.5px;color:#d8dee4;overflow-wrap:anywhere}
  footer{margin-top:26px;padding-top:14px;border-top:1px solid rgba(255,242,169,.28);font:500 11px/1.5 ui-monospace,monospace;color:#b8c0c8}
</style>
</head>
<body>
  <header class="rg-doc-head">
    <p class="rg-kicker">VIXEN CYBERNETICS · LA RÉPÉTITION GÉNÉRALE · ZERO-CDN DRESS REHEARSAL</p>
    <h1>${esc(candidateEdition?.edition_id || 'Candidate Successor Edition')}</h1>
    <div class="rg-meta">
      PREDECESSOR: ${esc(candidateEdition?.predecessor_edition_id || 'none')} ·
      ACCEPTED: ${candidateEdition?.accepted_count ?? 0}/12 ·
      HELD: ${candidateEdition?.held_count ?? 0}/12 ·
      PAYLOAD SHA-256: ${esc(candidateEdition?.candidate_payload_sha256 || 'pending')} ·
      EMPIRICAL CREDIT: 0 · HUMAN CLOSURE REQUIRED
    </div>
    ${deps.length ? `<p class="rg-meta">Dependency recomputations: ${deps.map((d) => esc(d.surface + ' (' + d.reason + ')')).join(' | ')}</p>` : ''}
  </header>
  <main class="rg-grid">${rows}</main>
  <footer>Schema: ${REPETITION_GENERALE_SCHEMA} / ${OPERA_EDITION_SCHEMA} · Standalone read-only dress rehearsal artifact. Zero remote scripts, fonts, or release authority.</footer>
</body>
</html>`;
}

function triggerDownload(filename, content, mimeType) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
  const u = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const a = document.createElement('a');
  a.href = u;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 300);
  return true;
}

export function mountRepetitionGenerale(host, {
  corpus,
  candidateEdition,
  onMaterialized = null,
  onRollback = null
} = {}) {
  if (!host || !candidateEdition) return { mounted: false, reason: 'HOST_OR_CANDIDATE_MISSING' };

  let currentCandidate = candidateEdition;
  let acceptedMap = { ...(candidateEdition.accepted_map || {}) };
  let busy = false;
  let lastStatusMsg = 'Inspect all 12 Opera surfaces below. Toggle Accept / Hold before explicit human authorization.';

  const render = () => {
    const doc = host.ownerDocument;
    const deps = currentCandidate.dependencies_triggered || [];
    const store = readEditionStore(corpus);
    const activeEd = getActiveEdition(corpus);
    const priorEdition = store.editions.length > 1
      ? store.editions.find((e) => e.edition_id === activeEd.predecessor_edition_id) || store.editions[0]
      : null;

    host.className = 'vma-panel vma-repetition-generale';
    host.hidden = false;
    host.setAttribute('aria-label', 'La Répétition Générale interactive 12-surface dress rehearsal');

    const titleAdv = currentCandidate.title_convention_advisories;
    const cardsHtml = EDITION_SURFACE_DEFS.map((def, idx) => {
      const isAcc = acceptedMap[def.id] !== false;
      const mat = currentCandidate.materialized_surfaces?.[def.id];
      const beforeTxt = summarizeSurfaceValue(def.id, currentCandidate.baseline_surfaces?.[def.id]);
      const afterTxt = summarizeSurfaceValue(def.id, mat?.surface || currentCandidate.proposed_surfaces?.[def.id]);
      const preview = buildSurfacePreviewSnippet(def.id, mat);
      return `<article class="rg-surface-card ${isAcc ? 'is-accepted' : 'is-held'}" data-rg-surface="${esc(def.id)}">
        <div class="rg-surface-head">
          <span class="rg-surface-index">${String(idx + 1).padStart(2, '0')} · ${esc(def.room)}</span>
          <span class="rg-surface-decision">${esc(mat?.decision || (isAcc ? 'ACCEPTED' : 'HELD_BY_OPERATOR'))}</span>
        </div>
        <h5 class="rg-surface-title">${esc(def.label)}</h5>
        <div class="rg-diff-row">
          <div><span class="rg-diff-label">Prior</span><p>${esc(beforeTxt)}</p></div>
          <div><span class="rg-diff-label">${isAcc ? 'Proposed' : 'Retained (Held)'}</span><p>${esc(afterTxt)}</p></div>
        </div>
        ${preview}
        <div class="rg-toggle-row" role="group" aria-label="Authorization toggle for ${esc(def.label)}">
          <button type="button" class="vma-small ${isAcc ? 'vma-primary' : 'vma-quiet'}" data-rg-surface="${esc(def.id)}" data-rg-decision="accept" aria-pressed="${isAcc}">Accept surface</button>
          <button type="button" class="vma-small ${!isAcc ? 'vma-primary' : 'vma-quiet'}" data-rg-surface="${esc(def.id)}" data-rg-decision="hold" aria-pressed="${!isAcc}">Hold surface</button>
        </div>
      </article>`;
    }).join('');

    host.innerHTML = `
      <div class="rg-banner">
        <div>
          <span class="vma-kicker">LA RÉPÉTITION GÉNÉRALE · INTERACTIVE PRE-AUTHORIZATION DRESS REHEARSAL</span>
          <h4 class="vma-section-title" style="margin:4px 0">Successor Candidate Across All 12 Opera Surfaces</h4>
          <p class="vma-muted">Predecessor: <code>${esc(currentCandidate.predecessor_edition_id)}</code> → Candidate: <code>${esc(currentCandidate.edition_id)}</code> · Active in Opera: <code>${esc(activeEd.edition_id)}</code> · Empirical credit: <code>0</code></p>
        </div>
        <div class="rg-digest-box">
          <span>EXACT PAYLOAD SHA-256</span>
          <code id="rgPayloadSha">${esc(currentCandidate.candidate_payload_sha256)}</code>
          <small>${currentCandidate.accepted_count}/12 accepted · ${currentCandidate.held_count}/12 held</small>
        </div>
      </div>
      ${deps.length ? `<div class="rg-dep-notice" role="status"><strong>Dependency Recomputation:</strong> ${deps.map((d) => esc(d.surface + ': ' + d.reason)).join(' · ')}</div>` : ''}
      ${titleAdv?.flagged_count ? `<details class="rg-advisory-note"><summary>Title-convention notes paired with this rehearsal (${titleAdv.flagged_count} optional suggestion(s) · raw source untouched)</summary><p>Controlled via surface <code>01 Works</code> above. Original received filenames and declared titles stay unchanged.</p></details>` : ''}
      <div class="rg-surface-grid">${cardsHtml}</div>
      <div class="rg-actions">
        <button type="button" class="vma-small" id="rgAcceptAllBtn">Accept All 12</button>
        <button type="button" class="vma-small vma-quiet" id="rgHoldAllBtn">Hold All 12</button>
        <button type="button" class="vma-small vma-primary" id="rgMaterializeBtn" ${currentCandidate.accepted_count === 0 ? 'disabled' : ''}>Authorize &amp; Materialize Selected Edition →</button>
        ${priorEdition ? `<button type="button" class="vma-small vma-quiet" id="rgRollbackBtn" data-rollback-id="${esc(priorEdition.edition_id)}">Rollback to ${esc(priorEdition.edition_id)}</button>` : ''}
        <button type="button" class="vma-small vma-quiet" id="rgExportHtmlBtn">Export Rehearsal HTML ↓</button>
        <button type="button" class="vma-small vma-quiet" id="rgExportJsonBtn">Export Candidate JSON ↓</button>
      </div>
      <p class="rg-status" id="rgStatusLine" role="status" aria-live="polite">${esc(lastStatusMsg)}</p>
    `;

    host.querySelectorAll('button[data-rg-decision]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        try {
          const sid = btn.getAttribute('data-rg-surface');
          const dec = btn.getAttribute('data-rg-decision');
          acceptedMap[sid] = dec === 'accept';
          currentCandidate = await recomputePartialAcceptance(currentCandidate, acceptedMap);
          lastStatusMsg = `Updated ${sid} → ${dec.toUpperCase()}. Payload SHA-256 recomputed (${currentCandidate.candidate_payload_sha256.slice(0, 12)}…).`;
          render();
        } finally { busy = false; }
      });
    });

    doc.getElementById('rgAcceptAllBtn')?.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      try {
        for (const k of Object.keys(acceptedMap)) acceptedMap[k] = true;
        currentCandidate = await recomputePartialAcceptance(currentCandidate, acceptedMap);
        lastStatusMsg = 'All 12 surfaces staged as ACCEPTED. Exact payload SHA-256 refreshed.';
        render();
      } finally { busy = false; }
    });

    doc.getElementById('rgHoldAllBtn')?.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      try {
        for (const k of Object.keys(acceptedMap)) acceptedMap[k] = false;
        currentCandidate = await recomputePartialAcceptance(currentCandidate, acceptedMap);
        lastStatusMsg = 'All 12 surfaces held; authorization disabled until at least 1 surface is accepted.';
        render();
      } finally { busy = false; }
    });

    doc.getElementById('rgMaterializeBtn')?.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      try {
        const res = await materializeAuthorizedEdition(currentCandidate, {
          acceptedMap,
          expectedSha256: currentCandidate.candidate_payload_sha256,
          operatorGesture: true,
          corpus
        });
        if (res.status === 'MATERIALIZED') {
          lastStatusMsg = `AUTHORIZED & MATERIALIZED ${res.edition.edition_id} (${res.edition.accepted_count}/12 surfaces · SHA-256 ${res.edition.payload_sha256.slice(0, 12)}…). Prior edition preserved for rollback.`;
          render();
          if (typeof onMaterialized === 'function') onMaterialized(res);
        } else {
          lastStatusMsg = `Materialization held: ${res.status}`;
          render();
        }
      } finally { busy = false; }
    });

    doc.getElementById('rgRollbackBtn')?.addEventListener('click', () => {
      const targetId = doc.getElementById('rgRollbackBtn')?.getAttribute('data-rollback-id');
      if (!targetId) return;
      const res = rollbackToEdition(targetId, corpus);
      if (res.status === 'ROLLED_BACK') {
        lastStatusMsg = `Rolled back active Opera edition from ${res.previous_edition_id} to ${res.active_edition.edition_id}. Audit log preserved.`;
        render();
        if (typeof onRollback === 'function') onRollback(res);
      }
    });

    doc.getElementById('rgExportHtmlBtn')?.addEventListener('click', () => {
      const html = renderRepetitionGeneraleHtml(currentCandidate);
      triggerDownload(`vixen-repetition-generale-${currentCandidate.edition_id}.html`, html, 'text/html;charset=utf-8');
      lastStatusMsg = 'Exported self-contained La Répétition Générale HTML rehearsal (0 external CDN dependencies).';
      const sEl = doc.getElementById('rgStatusLine');
      if (sEl) sEl.textContent = lastStatusMsg;
    });

    doc.getElementById('rgExportJsonBtn')?.addEventListener('click', () => {
      triggerDownload(`vixen-edition-candidate-${currentCandidate.edition_id}.json`, JSON.stringify(currentCandidate, null, 2) + '\n', 'application/json;charset=utf-8');
      lastStatusMsg = 'Exported 12-surface candidate edition JSON bound to SHA-256.';
      const sEl = doc.getElementById('rgStatusLine');
      if (sEl) sEl.textContent = lastStatusMsg;
    });
  };

  render();
  return Object.freeze({
    mounted: true,
    schema: REPETITION_GENERALE_SCHEMA,
    getCandidate: () => currentCandidate,
    render
  });
}
