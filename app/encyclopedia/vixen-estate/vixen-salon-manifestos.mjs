/**
 * 𝌋 Vixen Cybernetics — Salon Cross-Work Manifestos & Flagship Entrance Engine.
 *
 * RP-05:
 *   - Restores durable browser storage (`vixen.salon_manifestos_collection.v1`) for
 *     cross-Work Manifestos uniting >= 2 unique canonical Works (no min-12 or max-size cap).
 *   - Deduplicates .md/.pdf source_file_id and work_id references by canonical work_id so two
 *     manifestations of the same Work count strictly as 1 unique Work.
 *   - Evaluates 10 explicit, interpretable component axes (sum of weights = 1.00).
 *   - Renders an honest empty/provisional state when unratified; never fabricates human
 *     manifestos. Only explicitly human-ratified Manifestos may surface on 00 Entrance.
 *
 * Authority: OPERAHOUSE != OPERA != PERFORMER · empirical_replication_credit = 0 ·
 * human_closure_required = true · release_authority = false.
 */

export const SALON_MANIFESTO_SCHEMA = 'td613.vixen.salon-manifesto/v2';
export const MANIFESTO_COLLECTION_STORAGE_KEY = 'vixen.salon_manifestos_collection.v1';

export const MANIFESTO_SCORE_COMPONENTS = Object.freeze([
  Object.freeze({ id: 'work_diversity', label: 'Unique Work Diversity (≥ 2)', weight: 0.14 }),
  Object.freeze({ id: 'question_specificity', label: 'Question Specificity', weight: 0.12 }),
  Object.freeze({ id: 'falsifiability_rigor', label: 'Falsifiability / Kill-Switch', weight: 0.12 }),
  Object.freeze({ id: 'constitutive_coupling', label: 'Plane Separation (S ≠ W ≠ A)', weight: 0.10 }),
  Object.freeze({ id: 'manifestation_honesty', label: 'Manifestation Boundary Integrity', weight: 0.10 }),
  Object.freeze({ id: 'clock_awareness', label: 'Five-Clock / Vernier Awareness', weight: 0.09 }),
  Object.freeze({ id: 'evidence_boundary', label: 'Zero Empirical Inflation', weight: 0.10 }),
  Object.freeze({ id: 'observatory_alignment', label: 'Observatory Operator Linkage', weight: 0.08 }),
  Object.freeze({ id: 'portable_traceability', label: 'Canonical Source Traceability', weight: 0.08 }),
  Object.freeze({ id: 'entrance_clarity', label: 'Entrance Flagship Clarity', weight: 0.07 })
]);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const memStoreFallback = new Map();

function getStorage() {
  try {
    if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
  } catch (_) {}
  return {
    getItem: (k) => (memStoreFallback.has(k) ? memStoreFallback.get(k) : null),
    setItem: (k, v) => { memStoreFallback.set(k, String(v)); },
    removeItem: (k) => { memStoreFallback.delete(k); }
  };
}

export function deduplicateWorkIds(workOrSourceIds, corpus) {
  const works = Array.isArray(corpus?.works) ? corpus.works : [];
  const sourceToWork = new Map();
  const workById = new Map();
  for (const w of works) {
    workById.set(w.work_id, w);
    for (const s of (w.linked_sources || [])) {
      if (s?.source_file_id) sourceToWork.set(s.source_file_id, w.work_id);
    }
  }
  const uniqueIds = [];
  const seen = new Set();
  for (const rawId of (Array.isArray(workOrSourceIds) ? workOrSourceIds : [])) {
    const id = String(rawId || '').trim();
    if (!id) continue;
    const resolvedWorkId = workById.has(id) ? id : (sourceToWork.get(id) || null);
    if (!resolvedWorkId || seen.has(resolvedWorkId)) continue;
    seen.add(resolvedWorkId);
    uniqueIds.push(resolvedWorkId);
  }
  return {
    unique_work_ids: uniqueIds,
    unique_work_count: uniqueIds.length,
    resolved_works: uniqueIds.map((id) => workById.get(id)).filter(Boolean)
  };
}

export function scoreSalonManifesto(manifesto = {}, corpus = null) {
  const rawRefs = manifesto.work_ids || manifesto.source_ids || [];
  const dedup = corpus
    ? deduplicateWorkIds(rawRefs, corpus)
    : (() => {
        const ids = [...new Set((Array.isArray(rawRefs) ? rawRefs : []).map(String).filter(Boolean))];
        return { unique_work_ids: ids, unique_work_count: ids.length, resolved_works: [] };
      })();

  const q = String(manifesto.question || '').trim();
  const rel = String(manifesto.relation || manifesto.method || '').trim();
  const cf = String(manifesto.counterfactual || manifesto.falsifier || '').trim();
  const title = String(manifesto.title || '').trim();
  const combined = `${title} ${q} ${rel} ${cf}`.toLowerCase();

  if (dedup.unique_work_count < 2) {
    return {
      schema: SALON_MANIFESTO_SCHEMA,
      eligible: false,
      status: 'HELD_INSUFFICIENT_UNIQUE_WORKS',
      reason: 'Select at least 2 distinct canonical Works (.md/.pdf manifestations of the same Work count as 1 Work).',
      unique_work_ids: dedup.unique_work_ids,
      unique_work_count: dedup.unique_work_count,
      components: Object.fromEntries(MANIFESTO_SCORE_COMPONENTS.map((c) => [c.id, 0])),
      total_score: 0,
      flagship_eligible: false
    };
  }

  const clusters = new Set(dedup.resolved_works.map((w) => w.cluster).filter(Boolean));
  const spanFactor = Math.min(1, 0.55 + Math.min(4, Math.max(0, dedup.unique_work_count - 2)) * 0.08 + (clusters.size >= 2 ? 0.22 : 0));

  const components = {
    work_diversity: Number(spanFactor.toFixed(3)),
    question_specificity: Number(Math.min(1, 0.35 + (q.length >= 24 ? 0.35 : q.length / 70) + (/\?/.test(q) ? 0.3 : 0.1)).toFixed(3)),
    falsifiability_rigor: Number((cf.length >= 16 ? (/falsif|break|fail|rank|hold|counter|null/i.test(cf) ? 0.94 : 0.76) : 0.3).toFixed(3)),
    constitutive_coupling: Number((/(s\s*≠\s*w|s\s*!=\s*w|constitut|plane|hypervisor|algedonic|transduc|coupling|quotient)/i.test(combined) ? 0.92 : 0.58).toFixed(3)),
    manifestation_honesty: Number((manifesto.preserves_manifestation_split !== false ? 0.92 : 0.4).toFixed(3)),
    clock_awareness: Number((/(clock|vernier|lag|τ|tau|48\s*khz|sample|tick|cadence|order)/i.test(combined) || Number.isFinite(Number(manifesto.lag_ticks)) ? 0.86 : 0.52).toFixed(3)),
    evidence_boundary: Number((manifesto.empirical_replication_credit === 0 || manifesto.empirical_replication_credit === undefined ? 0.96 : 0).toFixed(3)),
    observatory_alignment: Number((/(svd|111|xor|rank|mirror|observatory|kernel|lattice|phasonic)/i.test(combined) ? 0.88 : 0.6).toFixed(3)),
    portable_traceability: Number((dedup.resolved_works.length === dedup.unique_work_count || !corpus ? 0.95 : 0.65).toFixed(3)),
    entrance_clarity: Number((title.length >= 8 && q.length >= 18 ? 0.9 : 0.58).toFixed(3))
  };

  let weighted = 0;
  for (const def of MANIFESTO_SCORE_COMPONENTS) {
    weighted += (components[def.id] || 0) * def.weight;
  }
  const totalScore = Math.round(weighted * 1000) / 10;

  return {
    schema: SALON_MANIFESTO_SCHEMA,
    eligible: true,
    status: manifesto.ratified ? 'LOCAL_HUMAN_RATIFIED' : 'PROVISIONAL_UNRATIFIED',
    unique_work_ids: dedup.unique_work_ids,
    unique_work_count: dedup.unique_work_count,
    cluster_span: [...clusters],
    components,
    total_score: totalScore,
    flagship_eligible: totalScore >= 52 && dedup.unique_work_count >= 2,
    empirical_replication_credit: 0,
    release_authority: false
  };
}

export function readManifestoStore() {
  try {
    const raw = getStorage().getItem(MANIFESTO_COLLECTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeManifestoStore(list) {
  try {
    getStorage().setItem(MANIFESTO_COLLECTION_STORAGE_KEY, JSON.stringify(list));
  } catch (_) {}
  if (typeof globalThis.window !== 'undefined' && typeof globalThis.CustomEvent === 'function') {
    try {
      globalThis.window.dispatchEvent(new globalThis.CustomEvent('vixen:manifestos-updated', { detail: { count: list.length } }));
    } catch (_) {}
  }
  return list;
}

export function saveSalonManifesto(entry, corpus = null) {
  const scored = scoreSalonManifesto(entry, corpus);
  if (!scored.eligible) {
    return { saved: false, ...scored };
  }
  const list = readManifestoStore();
  const id = String(entry.manifesto_id || `man-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`);
  const record = {
    schema: SALON_MANIFESTO_SCHEMA,
    manifesto_id: id,
    title: String(entry.title || `Cross-Work Proposition (${scored.unique_work_count} Works)`).trim(),
    question: String(entry.question || '').trim(),
    relation: String(entry.relation || entry.method || '').trim(),
    counterfactual: String(entry.counterfactual || entry.falsifier || '').trim(),
    lag_ticks: Number.isFinite(Number(entry.lag_ticks)) ? Number(entry.lag_ticks) : 36,
    work_ids: scored.unique_work_ids,
    unique_work_count: scored.unique_work_count,
    ratified: false,
    status: 'PROVISIONAL_UNRATIFIED',
    empirical_replication_credit: 0,
    release_authority: false,
    human_closure_required: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    score: scored
  };
  const next = [record, ...list.filter((x) => x.manifesto_id !== id)];
  writeManifestoStore(next);
  return { saved: true, record, score: scored };
}

export function setManifestoRatification(manifestoId, ratified, corpus = null) {
  const list = readManifestoStore();
  let updated = null;
  const next = list.map((item) => {
    if (item.manifesto_id !== manifestoId) return item;
    const candidate = { ...item, ratified: Boolean(ratified) };
    const scored = scoreSalonManifesto(candidate, corpus);
    updated = {
      ...candidate,
      status: Boolean(ratified) && scored.eligible ? 'LOCAL_HUMAN_RATIFIED' : 'PROVISIONAL_UNRATIFIED',
      updated_at: new Date().toISOString(),
      score: scored
    };
    return updated;
  });
  if (!updated) return { updated: false, reason: 'MANIFESTO_NOT_FOUND' };
  writeManifestoStore(next);
  return { updated: true, record: updated };
}

export function deleteSalonManifesto(manifestoId) {
  const list = readManifestoStore();
  const next = list.filter((x) => x.manifesto_id !== manifestoId);
  writeManifestoStore(next);
  return { deleted: next.length !== list.length, remaining: next.length };
}

export function selectFlagshipEntranceManifesto(list = readManifestoStore(), corpus = null) {
  const eligible = (Array.isArray(list) ? list : [])
    .filter((item) => item && item.ratified === true)
    .map((item) => ({ item, score: scoreSalonManifesto(item, corpus) }))
    .filter((x) => x.score.eligible && x.score.flagship_eligible);
  if (!eligible.length) return null;
  eligible.sort((a, b) => (b.score.total_score - a.score.total_score));
  return { ...eligible[0].item, score: eligible[0].score };
}

export function renderEntranceFlagshipManifesto(host, corpus) {
  if (!host) return null;
  const flagship = selectFlagshipEntranceManifesto(readManifestoStore(), corpus);
  if (!flagship) {
    host.hidden = true;
    host.replaceChildren();
    return null;
  }
  host.hidden = false;
  const workTitles = flagship.work_ids.map((id) => {
    const w = corpus?.works?.find((x) => x.work_id === id);
    return w?.display_title || w?.declared_title || id;
  });
  host.innerHTML = `
    <div class="vix-flagship-inner">
      <div class="vix-flagship-top">
        <span class="eyebrow">FLAGSHIP SALON MANIFESTO · LOCAL HUMAN RATIFIED · CREDIT 0</span>
        <span class="tag gold">SCORE ${flagship.score.total_score.toFixed(1)}/100 · ${flagship.unique_work_count} UNIQUE WORKS</span>
      </div>
      <h3>${esc(flagship.title)}</h3>
      <p class="vix-flagship-q">“${esc(flagship.question)}”</p>
      <p class="vix-flagship-works"><strong>United Works:</strong> ${workTitles.map(esc).join(' · ')}</p>
      <div class="vix-flagship-actions">
        <button type="button" class="secondary-btn" data-nav-manifestos="true">Inspect in Salon Manifestos →</button>
      </div>
    </div>
  `;
  return flagship;
}

export function mountSalonManifestoCollection(host, { corpus, entranceHost = null } = {}) {
  if (!host || !corpus) return { mounted: false };

  const syncEntrance = () => {
    const ent = entranceHost || host.ownerDocument?.getElementById('vixenEntranceFlagshipManifesto');
    if (ent) renderEntranceFlagshipManifesto(ent, corpus);
  };

  let statusMessage = 'Compose or gather at least 2 unique Works to save a provisional Manifesto.';

  const gatherCandidateRefs = () => {
    const doc = host.ownerDocument;
    const refs = [];
    doc.querySelectorAll('#vixenSynthesisSalon .vs-source-card select.vs-select').forEach((sel) => {
      if (sel.value) refs.push(sel.value);
    });
    const cartIds = typeof globalThis.window?.VIXEN_STUDY_TRAY?.list === 'function'
      ? globalThis.window.VIXEN_STUDY_TRAY.list()
      : [];
    for (const id of cartIds) refs.push(id);
    const extraChecks = [...host.querySelectorAll('input[data-manifesto-work]:checked')].map((i) => i.value);
    for (const id of extraChecks) refs.push(id);
    return deduplicateWorkIds(refs, corpus);
  };

  const render = () => {
    const list = readManifestoStore();
    const doc = host.ownerDocument;
    const activeQ = doc.getElementById('ciQuestionInput')?.value?.trim() ||
      doc.querySelector('#salonManifestoPanel .salon-manifesto-body')?.textContent?.trim()?.slice(0, 180) ||
      '';
    const activeMethod = doc.getElementById('ciMethodInput')?.value?.trim() || 'S ≠ W ≠ A bilateral verification';
    const currentPair = [];
    doc.querySelectorAll('#vixenSynthesisSalon .vs-source-card select.vs-select').forEach((sel) => {
      if (sel.value) currentPair.push(sel.value);
    });
    const cartIds = typeof globalThis.window?.VIXEN_STUDY_TRAY?.list === 'function'
      ? globalThis.window.VIXEN_STUDY_TRAY.list()
      : [];
    const preChecked = new Set([...currentPair, ...cartIds]);
    const works = Array.isArray(corpus.works) ? corpus.works : [];

    const cardsHtml = list.length
      ? list.map((item) => {
          const sc = scoreSalonManifesto(item, corpus);
          const compsHtml = MANIFESTO_SCORE_COMPONENTS.map((c) => {
            const v = Math.round((sc.components?.[c.id] || 0) * 100);
            return `<div class="sm-comp-row"><span>${esc(c.label)}</span><div class="sm-bar"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
          }).join('');
          const wNames = item.work_ids.map((id) => {
            const w = works.find((x) => x.work_id === id);
            return w?.display_title || w?.declared_title || id;
          });
          return `<article class="sm-card ${item.ratified ? 'is-ratified' : 'is-provisional'}" data-manifesto-id="${esc(item.manifesto_id)}">
            <div class="sm-card-head">
              <span class="sm-status">${item.ratified ? 'LOCAL HUMAN RATIFIED (ENTRANCE ELIGIBLE)' : 'PROVISIONAL DRAFT · UNRATIFIED'}</span>
              <span class="sm-score">${sc.total_score.toFixed(1)} / 100 · ${sc.unique_work_count} Unique Works</span>
            </div>
            <h4>${esc(item.title)}</h4>
            <p class="sm-question">${esc(item.question || 'No explicit question recorded.')}</p>
            <p class="sm-works"><strong>Unique Works:</strong> ${wNames.map(esc).join(' · ')}</p>
            ${item.counterfactual ? `<p class="sm-falsifier"><strong>Falsifier:</strong> ${esc(item.counterfactual)}</p>` : ''}
            <details class="sm-scorecard"><summary>10-Component Structural Scorecard (${sc.total_score.toFixed(1)}/100)</summary><div class="sm-comp-grid">${compsHtml}</div></details>
            <div class="sm-actions">
              <button type="button" class="ci-btn ${item.ratified ? '' : 'primary'}" data-sm-ratify="${esc(item.manifesto_id)}">${item.ratified ? 'Unratify Flagship' : 'Ratify Locally for Entrance'}</button>
              <button type="button" class="ci-btn" data-sm-export-md="${esc(item.manifesto_id)}">Export MD ↓</button>
              <button type="button" class="ci-btn" data-sm-delete="${esc(item.manifesto_id)}">Remove</button>
            </div>
          </article>`;
        }).join('')
      : `<div class="sm-empty" data-state="HONEST_EMPTY">
          <strong>No multi-Work Manifestos saved yet.</strong>
          <p>Unratified drafts never masquerade as completed human scholarship. Select at least 2 distinct Works below (from any cluster — up to all ${works.length}) and save a provisional Manifesto when a cross-Work question earns scrutiny.</p>
        </div>`;

    const pickerHtml = works.slice(0, works.length).map((w) => {
      const checked = preChecked.has(w.work_id) ? 'checked' : '';
      return `<label class="sm-work-pick"><input type="checkbox" data-manifesto-work="${esc(w.work_id)}" value="${esc(w.work_id)}" ${checked}><span>${esc(w.display_title || w.declared_title)} <small>[${esc(w.cluster)}]</small></span></label>`;
    }).join('');

    host.innerHTML = `
      <div class="sm-header">
        <div>
          <span class="salon-panel-kicker">IV · SALON CROSS-WORK MANIFESTOS · DEDUPLICATED BY CANONICAL WORK ID</span>
          <h3>Saved &amp; Provisional Multi-Work Manifestos</h3>
          <p class="sm-dek">Unite any 2 or more unique canonical Works (.md/.pdf pairs belonging to one Work count as 1). Score 10 structural dimensions; ratify locally only after human verification (empirical credit remains 0).</p>
        </div>
        <span class="tag gold">${list.filter((x) => x.ratified).length} Ratified · ${list.length} Saved</span>
      </div>
      <div class="sm-composer">
        <div class="sm-composer-fields">
          <label>Manifesto Title<input type="text" id="smTitleInput" placeholder="e.g. Cross-Clock Algedonic Preemption Manifesto" value=""></label>
          <label>Proposed Question<input type="text" id="smQuestionInput" placeholder="Enter a falsifiable cross-Work question..." value="${esc(activeQ)}"></label>
          <label>Falsifier / Method<input type="text" id="smFalsifierInput" placeholder="What breaks this proposition?" value="${esc(activeMethod)}"></label>
        </div>
        <details class="sm-picker-details">
          <summary>Select Unique Works (Active Salon pair + Cart pre-checked · supports 2 to ${works.length} Works)</summary>
          <div class="sm-work-picker-grid">${pickerHtml}</div>
        </details>
        <div class="sm-composer-actions">
          <button type="button" class="ci-btn primary" id="smSaveBtn">Save Provisional Manifesto</button>
          <span class="sm-status-line" id="smStatusLine" role="status" aria-live="polite">${esc(statusMessage)}</span>
        </div>
      </div>
      <div class="sm-collection-list">${cardsHtml}</div>
    `;

    doc.getElementById('smSaveBtn')?.addEventListener('click', () => {
      const dedup = gatherCandidateRefs();
      const title = doc.getElementById('smTitleInput')?.value?.trim() ||
        `Salon Manifesto (${dedup.unique_work_count} Works)`;
      const question = doc.getElementById('smQuestionInput')?.value?.trim() || activeQ;
      const counterfactual = doc.getElementById('smFalsifierInput')?.value?.trim() || activeMethod;
      const res = saveSalonManifesto({
        title,
        question,
        relation: activeMethod,
        counterfactual,
        work_ids: dedup.unique_work_ids
      }, corpus);
      if (!res.saved) {
        statusMessage = `Held (${res.status}): ${res.reason}`;
      } else {
        statusMessage = `Saved provisional Manifesto (${res.score.total_score.toFixed(1)}/100 across ${res.score.unique_work_count} unique Works).`;
      }
      render();
      syncEntrance();
    });

    host.querySelectorAll('button[data-sm-ratify]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-sm-ratify');
        const existing = readManifestoStore().find((x) => x.manifesto_id === id);
        if (!existing) return;
        const nextState = !existing.ratified;
        const r = setManifestoRatification(id, nextState, corpus);
        statusMessage = r.updated
          ? (nextState ? `Locally ratified "${r.record.title}" (eligible for 00 Entrance flagship).` : `Returned "${r.record.title}" to provisional unratified status.`)
          : 'Could not update Manifesto.';
        render();
        syncEntrance();
      });
    });

    host.querySelectorAll('button[data-sm-export-md]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-sm-export-md');
        const item = readManifestoStore().find((x) => x.manifesto_id === id);
        if (!item) return;
        const md = [
          `# ${item.title}`,
          '',
          `- **Status:** ${item.status} (empirical_replication_credit: 0, release_authority: false)`,
          `- **Score:** ${item.score?.total_score ?? 'N/A'} / 100`,
          `- **Unique Work IDs (${item.unique_work_count}):** ${item.work_ids.join(', ')}`,
          '',
          `## Question`,
          item.question || '(none)',
          '',
          `## Falsifier / Method`,
          item.counterfactual || '(none)',
          ''
        ].join('\n');
        if (typeof URL !== 'undefined') {
          const u = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
          const a = doc.createElement('a');
          a.href = u;
          a.download = `${item.manifesto_id}.md`;
          doc.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(u), 300);
        }
        statusMessage = `Exported ${item.manifesto_id}.md`;
        const sl = doc.getElementById('smStatusLine');
        if (sl) sl.textContent = statusMessage;
      });
    });

    host.querySelectorAll('button[data-sm-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteSalonManifesto(btn.getAttribute('data-sm-delete'));
        statusMessage = 'Removed saved Manifesto from local collection.';
        render();
        syncEntrance();
      });
    });
  };

  render();
  syncEntrance();

  return Object.freeze({
    mounted: true,
    schema: SALON_MANIFESTO_SCHEMA,
    render,
    save: (entry) => { const r = saveSalonManifesto(entry, corpus); render(); syncEntrance(); return r; },
    ratify: (id, flag = true) => { const r = setManifestoRatification(id, flag, corpus); render(); syncEntrance(); return r; },
    list: () => readManifestoStore(),
    flagship: () => selectFlagshipEntranceManifesto(readManifestoStore(), corpus)
  });
}
