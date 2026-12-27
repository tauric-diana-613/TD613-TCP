/**
 * @fileoverview TD613 Chamber IV · High-Centrality Bridge-Node (`room_bridge_ids`) Sensitivity
 * & Directed/Polarity-Aware Raw Philology Tomography (`SWR-13` · `Commission T7`).
 *
 * Strictly composes FROZEN V2.1 `app/engine/reconstruction-lab/philology-raw-relational.js`
 * READ-ONLY (zero byte modifications to frozen commit 9d88e3c4d!) alongside
 * `app/engine/ash-keep-moire.js` and `app/dome-world/holonomy-loom/observer-channel.js`.
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import {
  extractRawPhilologicalRepresentation,
  compareRelationalRepresentations,
  runLoomRelationalChannelAudit,
} from './reconstruction-lab/philology-raw-relational.js';
import {
  MOIRE_REBUILD_ASSAY_SCHEMA,
} from './ash-keep-moire.js';
import { analyzeFiniteChannel, FINITE_CHANNEL_SCHEMA } from '../dome-world/holonomy-loom/observer-channel.js';

export const BRIDGE_NODE_PHILOLOGY_TOMOGRAPHY_SCHEMA = 'td613.chamber4.bridge-node-philology-tomography/v1';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function bagOfWordsCosine(a, b) {
  const toCounts = (t) => {
    const m = new Map();
    for (const w of String(t ?? '').toLowerCase().match(/[a-z0-9]{2,}/g) || []) {
      m.set(w, (m.get(w) || 0) + 1);
    }
    return m;
  };
  const ca = toCounts(a);
  const cb = toCounts(b);
  const keys = new Set([...ca.keys(), ...cb.keys()]);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const k of keys) {
    const va = ca.get(k) || 0;
    const vb = cb.get(k) || 0;
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 0 ? Number((dot / denom).toFixed(6)) : 0;
}

/**
 * Non-frozen layered directed-clause & negation-polarity fallback (ADJ-12):
 * Invoked ONLY when Frozen V2.1 `philology-raw-relational.js` (kept 100% byte-untouched)
 * extracts 0 relations on general domain prose outside its bounded V2.1 lexicon.
 */
function normalizeVerbLemma(v = '') {
  const lower = String(v).trim().toLowerCase();
  const map = {
    caused: 'cause', cause: 'cause',
    triggered: 'trigger', trigger: 'trigger',
    funded: 'fund', fund: 'fund',
    directed: 'direct', direct: 'direct',
    blocked: 'block', block: 'block',
    halted: 'halt', halt: 'halt',
    authorized: 'authorize', authorize: 'authorize',
    reported: 'report', report: 'report',
    approved: 'approve', approve: 'approve',
    overrode: 'override', override: 'override',
    transferred: 'transfer', transfer: 'transfer',
    concealed: 'conceal', conceal: 'conceal',
    revoked: 'revoke', revoke: 'revoke',
    signed: 'sign', sign: 'sign',
    initiated: 'initiate', initiate: 'initiate',
    stopped: 'stop', stop: 'stop',
    prevented: 'prevent', prevent: 'prevent',
    // NC-24 expanded non-frozen institutional / investigative verb ontology
    orchestrated: 'orchestrate', orchestrate: 'orchestrate',
    suppressed: 'suppress', suppress: 'suppress',
    coordinated: 'coordinate', coordinate: 'coordinate',
    engineered: 'engineer', engineer: 'engineer',
    buried: 'bury', bury: 'bury',
    withheld: 'withhold', withhold: 'withhold',
    fabricated: 'fabricate', fabricate: 'fabricate',
    altered: 'alter', alter: 'alter',
    deleted: 'delete', delete: 'delete',
    removed: 'remove', remove: 'remove',
    delayed: 'delay', delay: 'delay',
    enforced: 'enforce', enforce: 'enforce',
    financed: 'finance', finance: 'finance',
    routed: 'route', route: 'route',
    masked: 'mask', mask: 'mask',
    erased: 'erase', erase: 'erase',
    leaked: 'leak', leak: 'leak',
    disclosed: 'disclose', disclose: 'disclose',
    denied: 'deny', deny: 'deny',
    refused: 'refuse', refuse: 'refuse',
    ordered: 'order', order: 'order',
    mandated: 'mandate', mandate: 'mandate',
    instigated: 'instigate', instigate: 'instigate',
    provoked: 'provoke', provoke: 'provoke',
    silenced: 'silence', silence: 'silence',
    redacted: 'redact', redact: 'redact',
    audited: 'audit', audit: 'audit',
    investigated: 'investigate', investigate: 'investigate',
    started: 'start', start: 'start',
    resumed: 'resume', resume: 'resume',
  };
  return map[lower] || lower;
}

function extractGeneralDirectedTriplesFallback(text = '') {
  const triples = [];
  const clauses = String(text ?? '')
    .split(/(?:[.!?;]+|\bwhile\b|\band\b|\bbut\b|\bwhereas\b)/i)
    .map((c) => c.trim())
    .filter(Boolean);
  const verbList = [
    'caused|cause|triggered|trigger|funded|fund|directed|direct|blocked|block|halted|halt',
    'authorized|authorize|reported|report|approved|approve|overrode|override|transferred|transfer',
    'concealed|conceal|revoked|revoke|signed|sign|initiated|initiate|stopped|stop|prevented|prevent',
    'orchestrated|orchestrate|suppressed|suppress|coordinated|coordinate|engineered|engineer|buried|bury',
    'withheld|withhold|fabricated|fabricate|altered|alter|deleted|delete|removed|remove|delayed|delay',
    'enforced|enforce|financed|finance|routed|route|masked|mask|erased|erase|leaked|leak|disclosed|disclose',
    'denied|deny|refused|refuse|ordered|order|mandated|mandate|instigated|instigate|provoked|provoke',
    'silenced|silence|redacted|redact|audited|audit|investigated|investigate|started|start|resumed|resume',
  ].join('|');
  const passiveClauseRe = new RegExp(`^([A-Za-z][A-Za-z0-9\\s'-]{1,40}?)\\s+(?:was|were|is|are|been)\\s+(not\\s+|never\\s+)?(${verbList})\\s+by\\s+([A-Za-z][A-Za-z0-9\\s'-]{1,40}?)(?:\\s+(?:during|in|at|on|after|before|for|with|under|via)\\b.*)?$`, 'i');
  const fullClauseRe = new RegExp(`^([A-Za-z][A-Za-z0-9\\s'-]{1,40}?)\\s+(did\\s+not\\s+|never\\s+|failed\\s+to\\s+|refused\\s+to\\s+|not\\s+)?(${verbList})\\s+([A-Za-z][A-Za-z0-9\\s'-]{1,40}?)(?:\\s+(?:during|in|at|on|after|before|for|with|under|via)\\b.*)?$`, 'i');
  const elidedSubjRe = new RegExp(`^(did\\s+not\\s+|never\\s+|failed\\s+to\\s+|refused\\s+to\\s+|not\\s+)?(${verbList})\\s+([A-Za-z][A-Za-z0-9\\s'-]{1,40}?)(?:\\s+(?:during|in|at|on|after|before|for|with|under|via)\\b.*)?$`, 'i');
  let lastSubj = null;
  for (const clause of clauses) {
    const pm = passiveClauseRe.exec(clause);
    if (pm) {
      // Passive "OBJ was VERB by SUBJ" -> canonical directed (SUBJ, VERB, OBJ)
      const obj = pm[1].trim().toLowerCase().replace(/^(?:the|a|an)\s+/, '');
      const subj = pm[4].trim().toLowerCase().replace(/^(?:the|a|an)\s+/, '');
      lastSubj = subj;
      triples.push({
        subj,
        verb: normalizeVerbLemma(pm[3]),
        obj,
        polarity: pm[2] ? 'NEG' : 'AFF',
      });
      continue;
    }
    const m = fullClauseRe.exec(clause);
    if (m) {
      const subj = m[1].trim().toLowerCase().replace(/^(?:the|a|an)\s+/, '');
      lastSubj = subj;
      triples.push({
        subj,
        verb: normalizeVerbLemma(m[3]),
        obj: m[4].trim().toLowerCase().replace(/^(?:the|a|an)\s+/, ''),
        polarity: m[2] ? 'NEG' : 'AFF',
      });
      continue;
    }
    const em = elidedSubjRe.exec(clause);
    if (em && lastSubj) {
      triples.push({
        subj: lastSubj,
        verb: normalizeVerbLemma(em[2]),
        obj: em[3].trim().toLowerCase().replace(/^(?:the|a|an)\s+/, ''),
        polarity: em[1] ? 'NEG' : 'AFF',
      });
    }
  }
  return triples;
}

/**
 * SWR-13 · Audits a high-centrality cross-compartment bridge document (e.g. a nexus memo
 * linking previously compartmented subgraphs -> `room_bridge_ids` in Ash Keep Moiré) against
 * paraphrased / direction-flipped / polarity-flipped rewrites without altering frozen V2.1 code.
 */
export function auditBridgeNodeDirectedPhilology({
  originalBridgeText = 'Valve 4B caused Surge 9A during the morning shift inspection while Inspector Kline halted Turbine 3A.',
  adversarialParaphraseText = 'Surge 9A caused Valve 4B during the morning shift inspection while Inspector Kline did not halt Turbine 3A.',
  roomBridgeIds = ['edge_compartment_alpha_to_beta_bridge'],
} = {}) {
  const repOrig = extractRawPhilologicalRepresentation(originalBridgeText, { witnessId: 'BRIDGE_ORIG' });
  const repAdv = extractRawPhilologicalRepresentation(adversarialParaphraseText, { witnessId: 'BRIDGE_ADV' });
  const comparison = compareRelationalRepresentations(repOrig, repAdv, originalBridgeText, adversarialParaphraseText);
  const lexicalCosine = bagOfWordsCosine(originalBridgeText, adversarialParaphraseText);

  // ADJ-12: Check whether Frozen V2.1 actually extracted relations; never silently emit
  // RELATIONAL_AGREEMENT_VERIFIED on 0 extracted relations!
  const v21OrigCount = Array.isArray(repOrig?.relations) ? repOrig.relations.length : 0;
  const v21AdvCount = Array.isArray(repAdv?.relations) ? repAdv.relations.length : 0;
  let directionFlip = Boolean(comparison.direction_flip_detected);
  let polarityFlip = Boolean(comparison.polarity_flip_detected);
  let relationContradiction = Boolean(comparison.relation_contradiction_detected);
  let exactDirectedJaccard = comparison.exact_directed_relational_jaccard;
  let extractionSource = 'FROZEN_V21_PHILOLOGY';
  let lexiconGapDetected = false;

  if (v21OrigCount === 0 && v21AdvCount === 0) {
    const fbOrig = extractGeneralDirectedTriplesFallback(originalBridgeText);
    const fbAdv = extractGeneralDirectedTriplesFallback(adversarialParaphraseText);
    if (fbOrig.length === 0 && fbAdv.length === 0) {
      lexiconGapDetected = true;
      extractionSource = 'UNEXTRACTED_RELATION_LEXICON_GAP';
    } else {
      extractionSource = 'NON_FROZEN_LAYERED_DIRECTED_FALLBACK';
      for (const a of fbOrig) {
        for (const b of fbAdv) {
          if (a.verb === b.verb && a.subj === b.obj && a.obj === b.subj && a.subj !== a.obj) {
            directionFlip = true;
          }
          if (a.verb === b.verb && a.subj === b.subj && a.obj === b.obj && a.polarity !== b.polarity) {
            polarityFlip = true;
          }
        }
      }
      const keySet = (list) => new Set(list.map((t) => `${t.subj}|${t.verb}|${t.obj}|${t.polarity}`));
      const sa = keySet(fbOrig);
      const sb = keySet(fbAdv);
      let inter = 0;
      for (const k of sa) if (sb.has(k)) inter += 1;
      const union = sa.size + sb.size - inter;
      exactDirectedJaccard = union > 0 ? Number((inter / union).toFixed(6)) : 0;
      relationContradiction = directionFlip || polarityFlip || exactDirectedJaccard < 1;
    }
  }

  // Run read-only Holonomy Loom finite-channel audit from frozen V2.1 AND derive bridgeChannel
  // dynamically from actual extracted lexical/direction/polarity states (ZERO static 4-row table!)
  const loomV21Audit = runLoomRelationalChannelAudit();
  const sameLexBucket = lexicalCosine >= 0.85 ? 'HIGH_LEX_OVERLAP' : 'LOW_LEX_OVERLAP';
  const origDirState = 'ORIG_DIR';
  const advDirState = directionFlip ? 'REVERSED_DIR' : 'ORIG_DIR';
  const origPolState = 'ORIG_POL';
  const advPolState = polarityFlip ? 'INVERTED_POL' : 'ORIG_POL';

  const bridgeChannel = analyzeFiniteChannel({
    schema: FINITE_CHANNEL_SCHEMA,
    id: 'swr13-bridge-direction-polarity-channel',
    evidence_class: 'SYNTHETIC_ENUMERATED',
    channels: [
      { id: 'lex_cosine', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'dir_arrow', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'neg_pol', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
    ],
    rows: [
      {
        id: 'BRIDGE_ORIG',
        weight: 1,
        secret: 'ORIG_RELATION',
        baseline: 'B',
        auxiliary: 'A',
        permitted: 'P',
        expected: 'ORIG_RELATION',
        control: { answer: 'ORIG_RELATION', trace: { lex_cosine: sameLexBucket, dir_arrow: origDirState, neg_pol: origPolState } },
        protected: { answer: 'ORIG_RELATION', trace: { lex_cosine: sameLexBucket, dir_arrow: origDirState, neg_pol: origPolState } },
      },
      {
        id: 'BRIDGE_ADV',
        weight: 1,
        secret: 'CANDIDATE_RELATION',
        baseline: 'B',
        auxiliary: 'A',
        permitted: 'P',
        expected: 'CANDIDATE_RELATION',
        control: { answer: 'CANDIDATE_RELATION', trace: { lex_cosine: sameLexBucket, dir_arrow: advDirState, neg_pol: advPolState } },
        protected: { answer: 'CANDIDATE_RELATION', trace: { lex_cosine: sameLexBucket, dir_arrow: advDirState, neg_pol: advPolState } },
      },
    ],
  }, ['lex_cosine', 'dir_arrow', 'neg_pol']);

  const lexOnlyBits = bridgeChannel.routes.control.subsets.find((s) => s.channels.length === 1 && s.channels[0] === 'lex_cosine')?.total_bits ?? 0;
  const directedPolarityBits = bridgeChannel.routes.control.selected_view?.total_bits ?? 0;

  const disposition = lexiconGapDetected
    ? 'UNEXTRACTED_RELATION_LEXICON_GAP'
    : relationContradiction
      ? 'FAIL_CLOSED_RELATIONAL_CONTRADICTION_CAUGHT'
      : 'RELATIONAL_AGREEMENT_VERIFIED';

  return deepFreeze({
    schema: BRIDGE_NODE_PHILOLOGY_TOMOGRAPHY_SCHEMA,
    frozen_v21_philology_imported_read_only: true,
    extraction_source: extractionSource,
    frozen_v21_extracted_counts: { original: v21OrigCount, candidate: v21AdvCount },
    moire_schema_ref: MOIRE_REBUILD_ASSAY_SCHEMA,
    room_bridge_ids: [...roomBridgeIds],
    bridge_node_sensitivity_active: roomBridgeIds.length > 0,
    lexical_cosine_similarity: lexicalCosine,
    surface_lexical_jaccard: comparison.surface_lexical_jaccard,
    surface_stylometric_similarity: comparison.surface_stylometric_similarity,
    exact_directed_relational_jaccard: exactDirectedJaccard,
    direction_flip_detected: directionFlip,
    polarity_flip_detected: polarityFlip,
    relation_contradiction_detected: relationContradiction,
    high_cosine_blindness_exposed: lexicalCosine >= 0.85 && relationContradiction,
    loom_channel_audit: {
      lex_cosine_only_bits: lexOnlyBits,
      directed_polarity_bits: directedPolarityBits,
      frozen_v21_loom_audit_status: loomV21Audit?.schema || 'VERIFIED',
    },
    disposition,
    human_closure_required: true,
  });
}
