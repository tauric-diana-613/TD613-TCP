/**
 * 𝌋 Vixen Cybernetics — Live Corpus Metrics & Evolving 12-Surface Opera Edition Engine.
 *
 * Unifies:
 *   - RP-02: Live corpus derivation so contemporary counts on 00 Entrance, 01 Works,
 *     05 Methods, 06 Gates, and Share metadata track #vixen-corpus-bundle accurately,
 *     while historical 32-Work / 53-manifestation / 87-intake baseline notes remain
 *     explicitly labeled as historical records.
 *   - RP-03: 12-surface successor edition graph computed from Composer outputs,
 *     supporting full or partial human authorization bound by exact SHA-256 payload digest,
 *     non-destructive predecessor preservation, and one-click rollback.
 *
 * Authority: OPERAHOUSE != OPERA != PERFORMER. No automatic release, no source mutation,
 * empirical_replication_credit = 0, release_authority = false, human_closure_required = true.
 */

import { describeVixenShare } from './vixen-share-metadata.mjs';
import { inspectTitleConventionFlags } from '../reference/vixen-podium.mjs';

export const OPERA_EDITION_SCHEMA = 'td613.vixen.opera-edition/v1';
export const EDITION_STORAGE_KEY = 'vixen.opera_editions.v1';

export const EDITION_SURFACE_DEFS = Object.freeze([
  Object.freeze({ id: '00_entrance', room: '00 Entrance', label: 'Overture Threshold & Active Inquiry Banner', dependsOn: ['03_salon_leads', 'podium_composer'] }),
  Object.freeze({ id: '01_works_catalog', room: '01 Works', label: 'Works Spotlight Order & Optional Display Titles', dependsOn: ['share_and_search'] }),
  Object.freeze({ id: '01_works_analytics', room: '01 Works', label: 'Analytical Estate Cluster Emphasis', dependsOn: ['01_works_catalog'] }),
  Object.freeze({ id: '02_observatory', room: '02 Observatory', label: 'Electric Foundry Exhibit Ranking & Initial Lab', dependsOn: ['podium_composer'] }),
  Object.freeze({ id: '03_salon_leads', room: '03 Salon', label: 'Active Research Inquiry, Vernier Lag & Lead Priority', dependsOn: [] }),
  Object.freeze({ id: '03_salon_manifestos', room: '03 Salon', label: 'Seeded Multi-Work Provisional Manifesto Entry', dependsOn: ['03_salon_leads'] }),
  Object.freeze({ id: '04_folios', room: '04 Folios', label: 'Facing-Folio Default Cross-Manifestation Pair', dependsOn: ['01_works_catalog'] }),
  Object.freeze({ id: '05_methods', room: '05 Methods', label: 'Documentary Apparatus Instrument Highlighting', dependsOn: ['03_salon_leads'] }),
  Object.freeze({ id: '06_gates', room: '06 Gates', label: 'Split-Plane Gate Focus & Interval Context', dependsOn: ['06_gates'] }),
  Object.freeze({ id: '07_refusals', room: '07 Refusals', label: 'Competent-Null Claim Ceiling & Deficit Register', dependsOn: ['podium_composer'] }),
  Object.freeze({ id: 'podium_composer', room: 'Podium', label: 'Composer Score Digest & Visual Architecture Selection', dependsOn: [] }),
  Object.freeze({ id: 'share_and_search', room: 'Share / Search', label: 'Corpus Share Metadata & Search Priority Seed', dependsOn: ['01_works_catalog'] })
]);

export const EDITION_SURFACE_IDS = Object.freeze(EDITION_SURFACE_DEFS.map((d) => d.id));

const LAB_ORDER_DEFAULT = Object.freeze([
  'LAB_TCC-01', 'LAB_TCC-04', 'LAB_TCC-05', 'LAB_TCC-06', 'LAB_TCC-03', 'LAB_TCC-07'
]);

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

function stableSortValue(v) {
  if (Array.isArray(v)) return v.map(stableSortValue);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = stableSortValue(v[k]);
    return out;
  }
  return v;
}

export function canonicalEditionJson(value) {
  return JSON.stringify(stableSortValue(value));
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  if (globalThis.crypto?.subtle?.digest) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(bytes).digest('hex');
}

export function deriveCorpusMetrics(corpus) {
  const works = Array.isArray(corpus?.works) ? corpus.works : [];
  const gates = Array.isArray(corpus?.human_gates) ? corpus.human_gates : [];
  const instruments = Array.isArray(corpus?.instruments) ? corpus.instruments : [];

  let manifestationCount = 0;
  let baselineWorkCount = 0;
  let baselineManifestationCount = 0;
  let batchBWorkCount = 0;
  let batchBManifestationCount = 0;
  let markdownFiles = 0;
  let pdfFiles = 0;
  let dualWorks = 0;
  let mdOnlyWorks = 0;
  let pdfOnlyWorks = 0;
  const clusterCounts = {};

  for (const w of works) {
    const srcs = Array.isArray(w?.linked_sources) ? w.linked_sources : [];
    manifestationCount += srcs.length;
    const isBatchB = w?.identity_status === 'ADMITTED_BATCH_B_ORIGINAL_SCHOLARSHIP';
    if (isBatchB) {
      batchBWorkCount += 1;
      batchBManifestationCount += srcs.length;
    } else {
      baselineWorkCount += 1;
      baselineManifestationCount += srcs.length;
    }
    const c = w?.cluster || 'UNCLUSTERED';
    clusterCounts[c] = (clusterCounts[c] || 0) + 1;

    let hasMd = false;
    let hasPdf = false;
    for (const s of srcs) {
      const mt = String(s?.media_type || s?.original_filename || '').toLowerCase();
      if (mt.includes('pdf')) { pdfFiles += 1; hasPdf = true; }
      else { markdownFiles += 1; hasMd = true; }
    }
    if (hasMd && hasPdf) dualWorks += 1;
    else if (hasMd) mdOnlyWorks += 1;
    else if (hasPdf) pdfOnlyWorks += 1;
  }

  const workCount = works.length;
  const gateCount = gates.length;
  const intervalLow = workCount;
  const intervalHigh = workCount + gateCount;
  const partitionStates = gateCount >= 0 && gateCount <= 20 ? Math.pow(2, gateCount) : null;

  return Object.freeze({
    workCount,
    manifestationCount,
    gateCount,
    intervalLow,
    intervalHigh,
    partitionStates,
    methodCount: instruments.length,
    baselineWorkCount,
    baselineManifestationCount,
    batchBWorkCount,
    batchBManifestationCount,
    clusterCounts: Object.freeze(clusterCounts),
    formatCounts: Object.freeze({
      markdownFiles,
      pdfFiles,
      dualWorks,
      mdOnlyWorks,
      pdfOnlyWorks
    })
  });
}

export function hydrateLiveCorpusCopy(doc, corpus) {
  if (!doc || !corpus) return null;
  const m = deriveCorpusMetrics(corpus);
  const share = describeVixenShare(corpus);

  const setText = (selector, value) => {
    doc.querySelectorAll(selector).forEach((el) => {
      if (el.closest('[data-historical-baseline]')) return;
      el.textContent = value;
    });
  };

  setText('[data-live-metric="work-count"]', String(m.workCount));
  setText('[data-live-metric="manifestation-count"]', String(m.manifestationCount));
  setText('[data-live-metric="gate-interval"]', `[${m.intervalLow}, ${m.intervalHigh}]`);
  setText('[data-live-metric="method-count"]', String(m.methodCount));
  setText('[data-live-metric="baseline-batchb-breakdown"]',
    `${m.baselineWorkCount} historical baseline + ${m.batchBWorkCount} Batch-B = ${m.workCount} Works · ${m.manifestationCount} manifestations`);
  setText('[data-live-metric="works-guide-summary"]', `Archive guide · ${m.workCount} / ${m.manifestationCount}`);
  setText('[data-live-metric="works-guide-kicker"]',
    `${m.workCount} WORKS · ${m.manifestationCount} MANIFESTATIONS · FIVE RESEARCH CLUSTERS`);
  setText('[data-live-metric="gates-eyebrow"]',
    `06 · MANIFESTATION IDENTITY SENSITIVITY · [${m.intervalLow}, ${m.intervalHigh}] ENVELOPE (2⁸ = ${m.partitionStates} STATES)`);
  setText('[data-live-metric="gates-title-note"]',
    `[${m.intervalLow}, ${m.intervalHigh}] · human identity gates remain unadjudicated`);
  setText('[data-live-metric="methods-work-binding"]',
    `Binds ${m.workCount} Works (${m.baselineWorkCount} baseline + ${m.batchBWorkCount} Batch-B) & ${m.gateCount} UNADJUDICATED_PAIR gates`);

  if (typeof doc.querySelector === 'function') {
    for (const [attr, key] of [
      ['name', 'description'],
      ['property', 'og:description'],
      ['name', 'twitter:description']
    ]) {
      const meta = doc.querySelector(`meta[${attr}="${key}"]`);
      if (meta) meta.setAttribute('content', share.description);
    }
  }
  return m;
}

export function createBaselineEdition(corpus) {
  const m = deriveCorpusMetrics(corpus);
  const works = Array.isArray(corpus?.works) ? corpus.works : [];
  const defaultPair = works.length >= 2 ? [works[0].work_id, works[1].work_id] : works.map((w) => w.work_id);
  return Object.freeze({
    schema: OPERA_EDITION_SCHEMA,
    edition_id: 'edition-0000-baseline',
    seq: 0,
    predecessor_edition_id: null,
    status: 'BASELINE',
    empirical_replication_credit: 0,
    release_authority: false,
    human_closure_required: true,
    corpus_snapshot: {
      works: m.workCount,
      manifestations: m.manifestationCount,
      gates: m.gateCount,
      interval: [m.intervalLow, m.intervalHigh],
      methods: m.methodCount
    },
    surfaces: {
      '00_entrance': {
        headline: 'Typed Constitutive Control, Clock Custody & Real-Time Signals',
        research_question: 'Across non-collapsing cybernetic works spanning five non-commutative clocks (C3 exact on {A, W}), what physical invariant survives two crossed probes when single-beam visibility mistakes mirror glare for structural depth?',
        featured_work_ids: defaultPair
      },
      '01_works_catalog': { spotlight_work_ids: defaultPair, apply_title_suggestions: false, flagged_titles: [] },
      '01_works_analytics': { focus_cluster: 'ALL', note: `${m.workCount} Works / ${m.manifestationCount} manifestations open for empirical-free structural audit.` },
      '02_observatory': { ranked_lab_ids: LAB_ORDER_DEFAULT.slice(), focus_lab_id: 'LAB_TCC-01', preset_model: null },
      '03_salon_leads': { question: '', method: 'Non-collapsing S != W != A bilateral probe', lag_ticks: 36, work_ids: defaultPair },
      '03_salon_manifestos': { seeded_entry: null },
      '04_folios': { pair_work_ids: defaultPair },
      '05_methods': { highlighted_families: ['F1', 'F2', 'F3', 'F4'] },
      '06_gates': { focused_gate_nums: [1, 2, 3, 4, 5, 6, 7, 8], interval: [m.intervalLow, m.intervalHigh] },
      '07_refusals': { claim_ceiling: 'E-00.1 BOUNDED_TIE · EMPIRICAL_CREDIT_0 · HUMAN_CLOSURE_RESERVED' },
      podium_composer: { score_sha256: null, synthesis_id: null, visual_id: null },
      share_and_search: { share_description: describeVixenShare(corpus).description, priority_query: '' }
    }
  });
}

function chooseRankedLabsFromQuestion(question, currentLabs) {
  const q = String(question || '').toLowerCase();
  const base = Array.isArray(currentLabs) && currentLabs.length ? [...currentLabs] : [...LAB_ORDER_DEFAULT];
  let preferred = 'LAB_TCC-01';
  if (/clock|vernier|tick|48\s*khz|audio|lag/.test(q)) preferred = 'LAB_TCC-04';
  else if (/algedonic|hypervisor|spike|ema|pain|smooth/.test(q)) preferred = 'LAB_TCC-05';
  else if (/glare|mirror|111|capacitive|svd|rank|probe/.test(q)) preferred = 'LAB_TCC-06';
  else if (/witness|recursive|setpoint|unreceived/.test(q)) preferred = 'LAB_TCC-03';
  else if (/residue|chorus|contradiction|promotion/.test(q)) preferred = 'LAB_TCC-07';
  return [preferred, ...base.filter((id) => id !== preferred)];
}

export async function computeCandidateSuccessorEdition(corpus, currentEdition, composerOutput = {}) {
  const baseline = currentEdition || createBaselineEdition(corpus);
  const works = Array.isArray(corpus?.works) ? corpus.works : [];
  const metrics = deriveCorpusMetrics(corpus);
  const workIds = Array.isArray(composerOutput.work_ids) && composerOutput.work_ids.length >= 2
    ? composerOutput.work_ids.filter((id) => works.some((w) => w.work_id === id))
    : (composerOutput.plan?.work_ids?.filter((id) => works.some((w) => w.work_id === id)) || baseline.surfaces['00_entrance'].featured_work_ids);
  const uniqueWorkIds = [...new Set(workIds)];
  const fallbackPair = uniqueWorkIds.length >= 2
    ? uniqueWorkIds
    : works.slice(0, 2).map((w) => w.work_id);

  const selectedWorks = fallbackPair.map((id) => works.find((w) => w.work_id === id)).filter(Boolean);
  const clusters = [...new Set(selectedWorks.map((w) => w.cluster).filter(Boolean))];
  const titleReport = inspectTitleConventionFlags(works);
  const question = String(
    composerOutput.question ||
    composerOutput.plan?.question ||
    composerOutput.score?.research_question ||
    'Across non-collapsed cybernetic Works, which constitutive invariant persists under encounter-order reversal?'
  ).trim();
  const method = String(
    composerOutput.method ||
    composerOutput.plan?.suggested_theoretical_relation ||
    composerOutput.score?.synthesis?.selected?.title ||
    'S != W != A bilateral composition with Vernier lag perturbation'
  ).trim();
  const counterfactual = String(
    composerOutput.counterworld ||
    composerOutput.plan?.counterfactual ||
    'Candidate hypothesis is falsified if rank < 2 or gate state collapses without human review.'
  ).trim();
  const lagTicks = Number.isFinite(Number(composerOutput.lag_ticks))
    ? Number(composerOutput.lag_ticks)
    : Number(composerOutput.plan?.lag_ticks || 36);

  const rankedLabs = chooseRankedLabsFromQuestion(question + ' ' + method, baseline.surfaces['02_observatory']?.ranked_lab_ids);
  const focusLabId = rankedLabs[0] || 'LAB_TCC-01';
  const focusGates = selectedWorks.filter((w) => w.human_gate_required && w.gate_num).map((w) => w.gate_num);
  const nextSeq = (Number(baseline.seq) || 0) + 1;
  const candidateId = `edition-${String(nextSeq).padStart(4, '0')}-candidate`;

  const proposedSurfaces = {
    '00_entrance': {
      headline: `Candidate Inquiry · ${selectedWorks.map((w) => w.display_title || w.declared_title).slice(0, 2).join(' ⊕ ')}`,
      research_question: question,
      featured_work_ids: fallbackPair
    },
    '01_works_catalog': {
      spotlight_work_ids: fallbackPair,
      apply_title_suggestions: titleReport.flagged_count > 0,
      flagged_titles: titleReport.flags.slice(0, 8)
    },
    '01_works_analytics': {
      focus_cluster: clusters[0] || 'ALL',
      note: `Candidate inquiry focuses on cluster(s) ${clusters.join(', ') || 'C1–C5'} across ${metrics.workCount} Works (${metrics.manifestationCount} manifestations).`
    },
    '02_observatory': {
      ranked_lab_ids: rankedLabs,
      focus_lab_id: focusLabId,
      preset_model: {
        gain: 0.78,
        witness: 0.84,
        voltage: 0.72,
        twist: Math.max(0.2, Math.min(0.92, lagTicks / 72))
      }
    },
    '03_salon_leads': {
      question,
      method,
      counterfactual,
      lag_ticks: lagTicks,
      work_ids: fallbackPair
    },
    '03_salon_manifestos': {
      seeded_entry: {
        title: `Composer Proposition · ${selectedWorks.map((w) => w.display_title || w.declared_title).slice(0, 2).join(' × ')}`,
        question,
        relation: method,
        counterfactual,
        work_ids: fallbackPair,
        lag_ticks: lagTicks,
        status: 'PROVISIONAL_COMPOSER_CANDIDATE'
      }
    },
    '04_folios': {
      pair_work_ids: fallbackPair.slice(0, 2)
    },
    '05_methods': {
      highlighted_families: clusters.includes('C3') ? ['F2', 'F4'] : ['F1', 'F2', 'F3']
    },
    '06_gates': {
      focused_gate_nums: focusGates.length ? focusGates : [1, 2],
      interval: [metrics.intervalLow, metrics.intervalHigh]
    },
    '07_refusals': {
      claim_ceiling: `CANDIDATE ${candidateId} · E-00.1 BOUNDED_TIE · CREDIT=0 · HUMAN_CLOSURE_REQUIRED`
    },
    podium_composer: {
      score_sha256: composerOutput.score_sha256 || null,
      synthesis_id: composerOutput.score?.synthesis?.selected?.id || 'S_COMPOSER_BILATERAL',
      visual_id: composerOutput.score?.visuals?.selected?.id || focusLabId
    },
    share_and_search: {
      share_description: describeVixenShare(corpus).description,
      priority_query: selectedWorks[0]?.declared_title || question.slice(0, 64)
    }
  };

  const acceptedMap = Object.fromEntries(EDITION_SURFACE_IDS.map((id) => [id, true]));
  const rawCandidate = {
    schema: OPERA_EDITION_SCHEMA,
    edition_id: candidateId,
    seq: nextSeq,
    predecessor_edition_id: baseline.edition_id,
    status: 'CANDIDATE_AWAITING_HUMAN_AUTHORIZATION',
    empirical_replication_credit: 0,
    release_authority: false,
    human_closure_required: true,
    corpus_snapshot: baseline.corpus_snapshot,
    baseline_surfaces: baseline.surfaces,
    proposed_surfaces: proposedSurfaces,
    title_convention_advisories: titleReport
  };
  return recomputePartialAcceptance(rawCandidate, acceptedMap);
}

export async function recomputePartialAcceptance(candidateEdition, acceptedMap = {}) {
  const effectiveMap = {};
  for (const def of EDITION_SURFACE_DEFS) {
    effectiveMap[def.id] = acceptedMap[def.id] !== false;
  }

  const dependenciesTriggered = [];
  const materializedSurfaces = {};

  for (const def of EDITION_SURFACE_DEFS) {
    const id = def.id;
    const baseVal = candidateEdition.baseline_surfaces?.[id] ?? {};
    const propVal = candidateEdition.proposed_surfaces?.[id] ?? {};
    const parentHeld = def.dependsOn.some((dep) => dep !== id && !effectiveMap[dep]);

    if (!effectiveMap[id]) {
      materializedSurfaces[id] = { decision: 'HELD_BY_OPERATOR', surface: baseVal };
      continue;
    }

    if (parentHeld) {
      // Upstream dependency held: recompute downstream surface to stay consistent
      const recomputed = structuredClone(propVal);
      if (id === '00_entrance' && !effectiveMap['03_salon_leads']) {
        recomputed.research_question = baseVal.research_question;
        dependenciesTriggered.push({ surface: id, reason: '03_salon_leads held -> retained prior Entrance research_question' });
      } else if (id === '03_salon_manifestos' && !effectiveMap['03_salon_leads']) {
        recomputed.seeded_entry = { ...recomputed.seeded_entry, note: 'Dependent Salon lead held; manifesto retained as unlinked draft.' };
        dependenciesTriggered.push({ surface: id, reason: '03_salon_leads held -> marked manifesto entry unlinked draft' });
      } else if (id === '01_works_analytics' && !effectiveMap['01_works_catalog']) {
        recomputed.focus_cluster = baseVal.focus_cluster;
        dependenciesTriggered.push({ surface: id, reason: '01_works_catalog held -> restored catalog-neutral cluster focus' });
      } else if (id === 'share_and_search' && !effectiveMap['01_works_catalog']) {
        recomputed.priority_query = baseVal.priority_query;
        dependenciesTriggered.push({ surface: id, reason: '01_works_catalog held -> cleared catalog spotlight query' });
      } else if (id === '02_observatory' && !effectiveMap['podium_composer']) {
        recomputed.preset_model = baseVal.preset_model || null;
        dependenciesTriggered.push({ surface: id, reason: 'podium_composer held -> cleared Composer preset model seed' });
      }
      materializedSurfaces[id] = { decision: 'ACCEPTED_WITH_DEPENDENCY_RECOMPUTE', surface: recomputed };
    } else {
      materializedSurfaces[id] = { decision: 'ACCEPTED', surface: propVal };
    }
  }

  const payloadForHash = {
    schema: OPERA_EDITION_SCHEMA,
    predecessor_edition_id: candidateEdition.predecessor_edition_id,
    seq: candidateEdition.seq,
    accepted_map: effectiveMap,
    materialized_surfaces: Object.fromEntries(
      EDITION_SURFACE_IDS.map((id) => [id, materializedSurfaces[id].surface])
    )
  };
  const payloadSha = await sha256Hex(canonicalEditionJson(payloadForHash));

  return {
    ...candidateEdition,
    accepted_map: effectiveMap,
    dependencies_triggered: dependenciesTriggered,
    materialized_surfaces: materializedSurfaces,
    accepted_count: Object.values(effectiveMap).filter(Boolean).length,
    held_count: Object.values(effectiveMap).filter((v) => !v).length,
    candidate_payload_sha256: payloadSha
  };
}

export function readEditionStore(corpus = null) {
  const storage = getStorage();
  try {
    const raw = storage.getItem(EDITION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.editions) && parsed.editions.length > 0) {
        return parsed;
      }
    }
  } catch (_) {}
  const base = corpus ? createBaselineEdition(corpus) : null;
  return {
    schema: OPERA_EDITION_SCHEMA,
    active_edition_id: base ? base.edition_id : 'edition-0000-baseline',
    editions: base ? [base] : [],
    audit_log: []
  };
}

function writeEditionStore(store) {
  try {
    getStorage().setItem(EDITION_STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
  return store;
}

export function getActiveEdition(corpus) {
  const store = readEditionStore(corpus);
  return store.editions.find((e) => e.edition_id === store.active_edition_id) ||
    store.editions[store.editions.length - 1] ||
    createBaselineEdition(corpus);
}

export async function materializeAuthorizedEdition(candidateEdition, {
  acceptedMap = null,
  expectedSha256,
  operatorGesture = false,
  corpus = null
} = {}) {
  if (operatorGesture !== true) {
    return Object.freeze({ status: 'HELD_OPERATOR_GESTURE_REQUIRED', release_authority: false, empirical_replication_credit: 0 });
  }
  const recomputed = acceptedMap
    ? await recomputePartialAcceptance(candidateEdition, acceptedMap)
    : candidateEdition;
  if (!expectedSha256 || expectedSha256 !== recomputed.candidate_payload_sha256) {
    return Object.freeze({
      status: 'HELD_PAYLOAD_DIGEST_MISMATCH',
      expected: expectedSha256 || null,
      computed: recomputed.candidate_payload_sha256,
      release_authority: false,
      empirical_replication_credit: 0
    });
  }
  if (recomputed.accepted_count === 0) {
    return Object.freeze({ status: 'HELD_NO_SURFACES_ACCEPTED', release_authority: false, empirical_replication_credit: 0 });
  }

  const store = readEditionStore(corpus);
  const finalizedId = `edition-${String(recomputed.seq).padStart(4, '0')}-${recomputed.candidate_payload_sha256.slice(0, 8)}`;
  const surfaces = Object.fromEntries(
    EDITION_SURFACE_IDS.map((id) => [id, recomputed.materialized_surfaces[id].surface])
  );

  const materializedRecord = {
    schema: OPERA_EDITION_SCHEMA,
    edition_id: finalizedId,
    seq: recomputed.seq,
    predecessor_edition_id: recomputed.predecessor_edition_id,
    status: 'LOCAL_HUMAN_MATERIALIZED',
    authorized_at: new Date().toISOString(),
    accepted_map: recomputed.accepted_map,
    accepted_count: recomputed.accepted_count,
    held_count: recomputed.held_count,
    payload_sha256: recomputed.candidate_payload_sha256,
    corpus_snapshot: recomputed.corpus_snapshot,
    empirical_replication_credit: 0,
    release_authority: false,
    human_closure_required: true,
    surfaces
  };

  store.editions.push(materializedRecord);
  store.active_edition_id = finalizedId;
  store.audit_log.push({
    action: 'MATERIALIZE',
    edition_id: finalizedId,
    predecessor_edition_id: recomputed.predecessor_edition_id,
    payload_sha256: recomputed.candidate_payload_sha256,
    at: materializedRecord.authorized_at
  });
  writeEditionStore(store);

  if (typeof globalThis.window !== 'undefined' && typeof globalThis.CustomEvent === 'function') {
    try {
      globalThis.window.dispatchEvent(new globalThis.CustomEvent('vixen:edition-materialized', { detail: materializedRecord }));
    } catch (_) {}
  }

  return Object.freeze({
    status: 'MATERIALIZED',
    edition: materializedRecord,
    store_count: store.editions.length,
    release_authority: false,
    empirical_replication_credit: 0
  });
}

export function rollbackToEdition(editionId, corpus = null) {
  const store = readEditionStore(corpus);
  const target = store.editions.find((e) => e.edition_id === editionId);
  if (!target) {
    return Object.freeze({ status: 'HELD_EDITION_NOT_FOUND', edition_id: editionId });
  }
  const previousActive = store.active_edition_id;
  store.active_edition_id = target.edition_id;
  store.audit_log.push({
    action: 'ROLLBACK',
    from_edition_id: previousActive,
    to_edition_id: target.edition_id,
    at: new Date().toISOString()
  });
  writeEditionStore(store);

  if (typeof globalThis.window !== 'undefined' && typeof globalThis.CustomEvent === 'function') {
    try {
      globalThis.window.dispatchEvent(new globalThis.CustomEvent('vixen:edition-materialized', { detail: target }));
    } catch (_) {}
  }

  return Object.freeze({
    status: 'ROLLED_BACK',
    previous_edition_id: previousActive,
    active_edition: target,
    release_authority: false
  });
}

export function applyEditionToOperaDom(edition, doc = globalThis.document, win = globalThis.window) {
  if (!edition?.surfaces || !doc) return { applied: false };
  const s = edition.surfaces;
  const ent = s['00_entrance'];
  if (ent) {
    const qEl = doc.getElementById('synthResearchQuestion');
    if (qEl && ent.research_question) qEl.textContent = `“${ent.research_question}”`;
    const metaEl = doc.getElementById('synthResearchQuestionMeta');
    if (metaEl && edition.seq > 0) {
      metaEl.textContent = `EDITION ${edition.edition_id.toUpperCase()} · LOCAL HUMAN AUTHORIZED · EMPIRICAL_CREDIT: 0`;
    }
  }
  const obs = s['02_observatory'];
  if (obs && win?.VIXEN_ELECTRIC_FOUNDRY) {
    if (edition.seq > 0 && typeof win.VIXEN_ELECTRIC_FOUNDRY.applyEditionProposal === 'function') {
      win.VIXEN_ELECTRIC_FOUNDRY.applyEditionProposal({
        edition_id: edition.edition_id,
        headline: ent?.headline || `Edition ${edition.edition_id}`,
        ranked_lab_ids: obs.ranked_lab_ids,
        focus_lab_id: obs.focus_lab_id,
        preset_model: obs.preset_model
      });
    } else if (edition.seq === 0 && typeof win.VIXEN_ELECTRIC_FOUNDRY.clearEditionProposal === 'function') {
      win.VIXEN_ELECTRIC_FOUNDRY.clearEditionProposal();
    }
  }
  return { applied: true, edition_id: edition.edition_id, seq: edition.seq };
}

export function mountVixenOperaEdition({ document: doc = globalThis.document, window: win = globalThis.window } = {}) {
  if (!doc || !win) return Object.freeze({ mounted: false });
  let corpus = null;
  try {
    corpus = JSON.parse(doc.getElementById('vixen-corpus-bundle')?.textContent || 'null');
  } catch (_) {}
  if (!corpus) return Object.freeze({ mounted: false, reason: 'NO_CORPUS' });

  const metrics = hydrateLiveCorpusCopy(doc, corpus);
  const active = getActiveEdition(corpus);
  if (active && active.seq > 0) {
    applyEditionToOperaDom(active, doc, win);
  }
  win.addEventListener('vixen:edition-materialized', (ev) => {
    if (ev?.detail) applyEditionToOperaDom(ev.detail, doc, win);
  });

  const api = Object.freeze({
    mounted: true,
    schema: OPERA_EDITION_SCHEMA,
    metrics,
    getActiveEdition: () => getActiveEdition(corpus),
    readEditionStore: () => readEditionStore(corpus),
    computeCandidateSuccessorEdition: (out) => computeCandidateSuccessorEdition(corpus, getActiveEdition(corpus), out),
    recomputePartialAcceptance,
    materializeAuthorizedEdition: (cand, opts) => materializeAuthorizedEdition(cand, { ...opts, corpus }),
    rollbackToEdition: (id) => rollbackToEdition(id, corpus),
    applyEditionToOperaDom: (ed) => applyEditionToOperaDom(ed, doc, win)
  });
  try {
    Object.defineProperty(win, 'VIXEN_OPERA_EDITION', { value: api, configurable: true });
  } catch (_) {
    win.VIXEN_OPERA_EDITION = api;
  }
  return api;
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const init = () => {
    try { mountVixenOperaEdition({ document, window }); } catch (_) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}
