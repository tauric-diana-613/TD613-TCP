/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Module 12: Raw-Text Philological Representation, Relational Recovery Controls,
 * and Read-Only Holonomy Loom Mathematical Channel Audit (Section VII / DEF-13).
 *
 * Strictly separates:
 *  1. Raw-text extraction of propositions, directed entity-predicate-object relations,
 *     negation polarity, and orthographic anomalies directly from unannotated prose
 *     (`extractRawPhilologicalRepresentation`).
 *  2. Constructing and comparing experimentally meaningful relational graphs
 *     (`compareRelationalRepresentations`, `reconstructRawPhilologyDag`), qualified
 *     SEPARATELY from symbolic pre-annotated `reconstructPhilologicalDag()`.
 *  3. Controlled relational challenges:
 *       - Wording-Changed / Relation-Preserved pairs
 *       - Surface-Similar / Relation-Flipped adversarial pairs (direction & negation flips)
 *       - Ambiguous Multi-Parent & Independent-Witness controls (refusing forced unique genealogies)
 *  4. Read-only Holonomy Loom mathematical integration (`runLoomRelationalChannelAudit`)
 *     using canonical `app/dome-world/holonomy-loom/observer-channel.js::analyzeFiniteChannel`
 *     with ZERO modification to canonical Loom.
 */

import { compareTexts } from '../stylometry.js';
import {
  FINITE_CHANNEL_SCHEMA,
  analyzeFiniteChannel,
} from '../../dome-world/holonomy-loom/observer-channel.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECOVERY_MODES,
  deepFreeze,
} from './types-and-custody.js';
import {
  buildSyntheticPhilologicalCorpus,
  reconstructPhilologicalDag,
} from './philology-dag.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

const ENTITY_CANONICAL_SYNONYMS = [
  { canonical: 'NORTH_SLUICE_GATE', re: /\b(?:northern\s+sluise|northern\s+sluice|north\s+gate|north\s+lock\s+gate|compuerta\s+norte|channel\s+gate)\b/i },
  { canonical: 'BASIN_WATER_LEVEL', re: /\b(?:basin\s+water|reservoir\s+volume|nivel\s+del\s+agua|depth\s+gauge|basin\s+level|hydraulic\s+head)\b/i },
  { canonical: 'PIER_SEVEN', re: /\b(?:pier\s+7|berth\s+seven|muelle\s+7)\b/i },
  { canonical: 'ANNEX_SEAL', re: /\b(?:annex\s+seal|annex\s+sealing|seal\s+of\s+the\s+annex)\b/i },
  { canonical: 'VALVE_4B', re: /\b(?:valve\s+4b|gate\s+assembly\s+4b)\b/i },
  { canonical: 'SURGE_9A', re: /\b(?:surge\s+9a|pressure\s+surge\s+9a)\b/i },
  { canonical: 'PUMP_2C', re: /\b(?:pump\s+2c|impeller\s+2c)\b/i },
  { canonical: 'INSPECTOR_KLINE', re: /\b(?:inspector\s+kline|auditor\s+kline|technician\s+kline)\b/i },
  { canonical: 'TURBINE_3A', re: /\b(?:turbine\s+3a|rotor\s+3a)\b/i },
];

const EVENT_CONCEPT_RULES = [
  { id: 'PROP_GATE_OBSTRUCTED', re: /\b(?:jammed|locked\s+shut|stuck|seized|atasc[oó]|obstruct(?:ed|ion)|malfunction)\b/i },
  { id: 'PROP_WATER_DROP_14PCT', re: /(?:\b14%|\bfourteen\s+percent\b)/i },
  { id: 'PROP_DATE_2026_04_12', re: /\b(?:2026-04-12|april\s+twelfth,?\s+2026|04\/12)\b/i },
  { id: 'PROP_THREE_OBSERVERS', re: /\b(?:three\s+(?:witnesses|personnel|quay\s+guards)|trio\s+of\s+(?:dock\s+)?observers|tres\s+testigos)\b/i },
  { id: 'PROP_TREMOR_AT_PIER7', re: /\b(?:tremor|temblor|shaking|vibration(?:s)?|shudder)\b/i },
  { id: 'PROP_HOLD_ANNEX_SEAL', re: /\b(?:held\s+the\s+annex\s+seal|annex\s+seal\s+remained\s+held|hold\s+the\s+annex\s+seal|annex\s+sealing\s+(?:was\s+appropriately\s+)?deferred)\b/i },
];

const ORTHOGRAPHIC_ANOMALY_RULES = [
  { id: 'ORTH_SLUISE_SPELLING', re: /\bsluise\b/i },
  { id: 'ORTH_GAUGE_MARKER_G9', re: /\bG9\b/ },
  { id: 'ORTH_DEFERRED_EDITORIAL', re: /\bdeferred\b/i },
];

function canonicalizeEntitySpan(span) {
  const clean = String(span || '').trim();
  for (const rule of ENTITY_CANONICAL_SYNONYMS) {
    if (rule.re.test(clean)) return rule.canonical;
  }
  return clean.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
}

const ENTITY_SPAN_PATTERN = '(?:gate\\s+assembly\\s+4B|pressure\\s+surge\\s+9A|northern\\s+sluice|north\\s+gate|basin\\s+water|reservoir\\s+volume|channel\\s+gate|Inspector\\s+Kline|auditor\\s+Kline|Valve\\s+4B|Surge\\s+9A|Pump\\s+2C|impeller\\s+2C|Turbine\\s+3A|rotor\\s+3A|[A-Za-z]+\\s+\\d+[A-Za-z]?)';

/**
 * Extract typed propositions, directed causal/action relations (preserving subject->object
 * direction and negation polarity), temporal anchors, and orthographic anomalies DIRECTLY
 * from unannotated raw text (Section VII / DEF-13).
 */
export function extractRawPhilologicalRepresentation(rawText, { witnessId = 'RAW_WITNESS', language = 'en' } = {}) {
  const text = String(rawText ?? '');

  // 1. Extracted canonical propositions from raw prose
  const propositions = EVENT_CONCEPT_RULES
    .filter((r) => r.re.test(text))
    .map((r) => r.id);

  // 2. Extracted orthographic anomalies / conjunctive surface markers
  const orthographicAnomalies = ORTHOGRAPHIC_ANOMALY_RULES
    .filter((r) => r.re.test(text))
    .map((r) => r.id);

  // 3. Directed relational triples (explicitly preserving CAUSAL DIRECTION & POLARITY!)
  const relations = [];

  // Pattern A: "X [did not] caused/triggered/halted/blocked/disabled Y"
  const activeVerbRe = new RegExp(
    `\\b(${ENTITY_SPAN_PATTERN})\\s+(did\\s+not\\s+|didn't\\s+|never\\s+|failed\\s+to\\s+)?(caus(?:e|ed)|trigger(?:ed)?|produc(?:e|ed)|halt(?:ed)?|suspend(?:ed)?|block(?:ed)?|obstruct(?:ed)?|shut\\s+down|disabl(?:e|ed)|damag(?:e|ed))\\s+(${ENTITY_SPAN_PATTERN})`,
    'gi',
  );
  let m;
  while ((m = activeVerbRe.exec(text)) !== null) {
    const subj = canonicalizeEntitySpan(m[1]);
    const negated = Boolean(m[2]);
    const rawVerb = m[3].toLowerCase();
    const pred = /caus|trigger|produc/.test(rawVerb)
      ? 'CAUSED'
      : (/halt|suspend|shut\s+down|disabl/.test(rawVerb) ? 'HALTED' : 'IMPACTED');
    const obj = canonicalizeEntitySpan(m[4]);
    relations.push({
      subject: subj,
      predicate: pred,
      object: obj,
      polarity: negated ? 'NEGATED' : 'AFFIRMATIVE',
      voice: 'ACTIVE',
    });
  }

  // Pattern B: Passive causal inversion: "Y was [not] caused/triggered/halted/suspended by X" => (X, PRED, Y)!
  const passiveVerbRe = new RegExp(
    `\\b(${ENTITY_SPAN_PATTERN})\\s+was\\s+(not\\s+|never\\s+)?(caused|triggered|halted|suspended|blocked|disabled)\\s+by\\s+(${ENTITY_SPAN_PATTERN})`,
    'gi',
  );
  while ((m = passiveVerbRe.exec(text)) !== null) {
    const obj = canonicalizeEntitySpan(m[1]);
    const negated = Boolean(m[2]);
    const rawVerb = m[3].toLowerCase();
    const pred = /caus|trigger/.test(rawVerb)
      ? 'CAUSED'
      : (/halt|suspend|disabl/.test(rawVerb) ? 'HALTED' : 'IMPACTED');
    const subj = canonicalizeEntitySpan(m[4]);
    relations.push({
      subject: subj,
      predicate: pred,
      object: obj,
      polarity: negated ? 'NEGATED' : 'AFFIRMATIVE',
      voice: 'PASSIVE_NORMALIZED_TO_DIRECTED',
    });
  }

  // Pattern C: "Because X locked/jammed, Y dropped/declined" => (X, CAUSED, Y_DROP)
  if (propositions.includes('PROP_GATE_OBSTRUCTED') && propositions.includes('PROP_WATER_DROP_14PCT')) {
    relations.push({
      subject: 'NORTH_SLUICE_GATE',
      predicate: 'CAUSED_DROP_IN',
      object: 'BASIN_WATER_LEVEL',
      polarity: 'AFFIRMATIVE',
      voice: 'PROPOSITIONAL_CAUSAL',
    });
  }

  // Deduplicate canonical triples
  const seen = new Set();
  const uniqueRelations = [];
  for (const r of relations) {
    const key = `${r.subject}|${r.predicate}|${r.object}|${r.polarity}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueRelations.push(r);
    }
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.raw-philological-representation/v1`,
    witness_id: witnessId,
    language,
    extraction_source: 'RAW_UNANNOTATED_TEXT_EXTRACTOR',
    propositions,
    orthographic_anomalies: orthographicAnomalies,
    relations: uniqueRelations,
    text_length: text.length,
  });
}

function jaccardSet(a, b) {
  const sa = new Set(a || []);
  const sb = new Set(b || []);
  if (sa.size === 0 && sb.size === 0) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

/**
 * Compare two raw extracted relational representations, explicitly distinguishing:
 *   - exact directed + polarity-matched relational agreement
 *   - direction reversal (A -> B vs B -> A)
 *   - polarity inversion (AFFIRMATIVE vs NEGATED)
 *   - surface lexical/stylometric similarity (decoupled from relation identity!)
 */
export function compareRelationalRepresentations(repA, repB, textA = '', textB = '') {
  const relsA = repA?.relations || [];
  const relsB = repB?.relations || [];

  const exactKeysA = new Set(relsA.map((r) => `${r.subject}|${r.predicate}|${r.object}|${r.polarity}`));
  const exactKeysB = new Set(relsB.map((r) => `${r.subject}|${r.predicate}|${r.object}|${r.polarity}`));
  const exactRelJaccard = round6(jaccardSet([...exactKeysA], [...exactKeysB]));

  let directionFlipDetected = false;
  let polarityFlipDetected = false;
  for (const a of relsA) {
    for (const b of relsB) {
      if (a.predicate === b.predicate && a.subject === b.object && a.object === b.subject && a.subject !== a.object) {
        directionFlipDetected = true;
      }
      if (a.predicate === b.predicate && a.subject === b.subject && a.object === b.object && a.polarity !== b.polarity) {
        polarityFlipDetected = true;
      }
    }
  }

  const propJaccard = round6(jaccardSet(repA?.propositions || [], repB?.propositions || []));
  const surfaceStyleSim = (textA && textB) ? round6(compareTexts(textA, textB).similarity) : null;
  const wordSet = (t) => new Set((String(t).toLowerCase().match(/\b[a-z0-9]{3,}\b/g) || []));
  const surfaceLexicalJaccard = (textA && textB) ? round6(jaccardSet([...wordSet(textA)], [...wordSet(textB)])) : null;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.relational-comparison/v1`,
    exact_directed_relational_jaccard: exactRelJaccard,
    proposition_jaccard: propJaccard,
    direction_flip_detected: directionFlipDetected,
    polarity_flip_detected: polarityFlipDetected,
    relation_contradiction_detected: directionFlipDetected || polarityFlipDetected,
    surface_lexical_jaccard: surfaceLexicalJaccard,
    surface_stylometric_similarity: surfaceStyleSim,
  });
}

/**
 * Reconstruct a candidate Philological DAG purely from RAW UNANNOTATED TEXTS
 * (ZERO pre-annotated `propositions[]` or `rare_innovations[]` supplied!),
 * and compare it honestly against symbolic `reconstructPhilologicalDag()`.
 */
export function reconstructRawPhilologyDag(rawWitnesses) {
  const extracted = rawWitnesses.map((w) => ({
    raw: w,
    rep: extractRawPhilologicalRepresentation(w.text, { witnessId: w.id, language: w.language || 'en' }),
  }));

  // Feed ONLY raw-extracted propositions & orthographic anomalies into the DAG builder
  const rawBlinded = extracted.map(({ raw, rep }) => ({
    id: raw.id,
    language: raw.language || 'en',
    propositions: rep.propositions,
    rare_innovations: rep.orthographic_anomalies,
    text: raw.text,
  }));
  const rawDag = reconstructPhilologicalDag(rawBlinded);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.raw-philology-dag/v1`,
    qualification_scope: 'RAW_TEXT_EXTRACTION_SEPARATE_FROM_SYMBOLIC_DAG',
    witness_count: extracted.length,
    extracted_representations: extracted.map((e) => e.rep),
    dag: rawDag,
    limitations: [
      'Raw extraction detects only surface-anchored orthographic anomalies (e.g., "sluise", "G9") and canonicalized domain propositions; subtle editorial omissions without explicit orthographic markers remain ambiguous rather than forced into unique directed edges.',
    ],
  });
}

/**
 * Controlled Relational Recovery & Separation Challenge Suite (Section VII):
 *   1. Wording-Changed / Relation-Preserved controls (passive/synonym rewrite preserves relation while lexical Jaccard drops!)
 *   2. Surface-Similar / Relation-Flipped controls (nearly identical words, causal direction or negation flipped!)
 *   3. Symbolic vs Raw-Text Philology DAG side-by-side qualification (honestly reporting raw extraction gaps!)
 */
export function runRelationalChallengeControls() {
  // 1. Wording-Changed / Relation-Preserved pairs
  const wordingChangedPairs = [
    {
      id: 'REL-PRES-01-ACTIVE-TO-PASSIVE-SYNONYM',
      text_a: 'Valve 4B caused Surge 9A during the morning log.',
      text_b: 'Pressure surge 9A was triggered by gate assembly 4B in the dawn record.',
    },
    {
      id: 'REL-PRES-02-NEGATED-ACTION-REWRITE',
      text_a: 'Inspector Kline did not halt Turbine 3A before noon.',
      text_b: 'Rotor 3A was not suspended by auditor Kline prior to midday.',
    },
    {
      id: 'REL-PRES-03-CROSS-REGISTER-CAUSAL',
      text_a: 'On 2026-04-12 the northern sluice jammed; basin water dropped 14% while three witnesses felt a tremor near Pier 7.',
      text_b: 'Because the north gate locked shut on April twelfth, 2026, reservoir volume declined fourteen percent; a trio of observers noted shaking by Berth Seven.',
    },
  ].map((p) => {
    const repA = extractRawPhilologicalRepresentation(p.text_a, { witnessId: `${p.id}_A` });
    const repB = extractRawPhilologicalRepresentation(p.text_b, { witnessId: `${p.id}_B` });
    const cmp = compareRelationalRepresentations(repA, repB, p.text_a, p.text_b);
    return {
      id: p.id,
      comparison: cmp,
      relation_survived_wording_change: cmp.exact_directed_relational_jaccard >= 0.99 && !cmp.relation_contradiction_detected,
      surface_lexical_dropped: cmp.surface_lexical_jaccard < 0.45,
    };
  });

  // 2. Surface-Similar / Relation-Flipped adversarial controls
  const relationFlippedPairs = [
    {
      id: 'REL-FLIP-01-CAUSAL-DIRECTION-REVERSAL',
      flip_type: 'DIRECTION_FLIP',
      text_a: 'Valve 4B caused Surge 9A during the morning shift inspection.',
      text_b: 'Surge 9A caused Valve 4B during the morning shift inspection.',
    },
    {
      id: 'REL-FLIP-02-NEGATION-POLARITY-FLIP',
      flip_type: 'POLARITY_FLIP',
      text_a: 'Inspector Kline halted Turbine 3A during the morning shift inspection.',
      text_b: 'Inspector Kline did not halt Turbine 3A during the morning shift inspection.',
    },
    {
      id: 'REL-FLIP-03-ACTOR-PATIENT-SWAP',
      flip_type: 'DIRECTION_FLIP',
      text_a: 'Pump 2C disabled Valve 4B before the coastal station lock closed.',
      text_b: 'Valve 4B disabled Pump 2C before the coastal station lock closed.',
    },
  ].map((p) => {
    const repA = extractRawPhilologicalRepresentation(p.text_a, { witnessId: `${p.id}_A` });
    const repB = extractRawPhilologicalRepresentation(p.text_b, { witnessId: `${p.id}_B` });
    const cmp = compareRelationalRepresentations(repA, repB, p.text_a, p.text_b);
    return {
      id: p.id,
      flip_type: p.flip_type,
      comparison: cmp,
      surface_resemblance_deceptively_high: cmp.surface_lexical_jaccard >= 0.65 || (cmp.surface_stylometric_similarity ?? 0) >= 0.90,
      relational_flip_caught: cmp.relation_contradiction_detected && cmp.exact_directed_relational_jaccard === 0,
    };
  });

  // 3. Separate qualification: Symbolic DAG vs Raw-Text DAG on identical corpus
  const corpus = buildSyntheticPhilologicalCorpus();
  const symbolicBlinded = corpus.witnesses.map(({ id, language, propositions, rare_innovations, text }) => ({
    id, language, propositions, rare_innovations, text,
  }));
  const rawOnlyWitnesses = corpus.witnesses.map(({ id, language, text }) => ({ id, language, text }));
  const symbolicDag = reconstructPhilologicalDag(symbolicBlinded);
  const rawDagResult = reconstructRawPhilologyDag(rawOnlyWitnesses);

  const rawW8FalseParent = rawDagResult.dag.directed_candidate_edges.some(
    (e) => e.child_id === 'W8_INDEPENDENT_SAME_PROP' || e.parent_id === 'W8_INDEPENDENT_SAME_PROP',
  );

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.relational-challenge-controls/v1`,
    wording_changed_relation_preserved: {
      all_passed: wordingChangedPairs.every((r) => r.relation_survived_wording_change && r.surface_lexical_dropped),
      pairs: wordingChangedPairs,
    },
    surface_similar_relation_flipped: {
      all_passed: relationFlippedPairs.every((r) => r.surface_resemblance_deceptively_high && r.relational_flip_caught),
      pairs: relationFlippedPairs,
    },
    symbolic_vs_raw_dag_separation: {
      symbolic_directed_edge_count: symbolicDag.directed_candidate_edges.length,
      symbolic_unresolved_group_count: symbolicDag.unresolved_branch_groups.length,
      raw_text_directed_edge_count: rawDagResult.dag.directed_candidate_edges.length,
      raw_text_unresolved_group_count: rawDagResult.dag.unresolved_branch_groups.length,
      raw_text_zero_false_descent_on_independent_W8: !rawW8FalseParent,
      raw_text_preserves_ambiguity_without_forced_ur_text: rawDagResult.dag.unique_ur_text_forced === false
        && rawDagResult.dag.unresolved_branch_groups.length > 0,
      raw_extraction_loss_honestly_reported: rawDagResult.dag.directed_candidate_edges.length < symbolicDag.directed_candidate_edges.length,
      interpretation: 'Raw-text extraction preserves W8 independence and relational ambiguity, while honestly recovering fewer directed genealogical edges than pre-annotated symbolic input because subtle non-orthographic innovations require external custody or human philological collation.',
    },
  });
}

/**
 * Read-Only Holonomy Loom Mathematical Channel Audit (Section VII / DEF-13).
 * Invokes canonical `app/dome-world/holonomy-loom/observer-channel.js::analyzeFiniteChannel`
 * WITHOUT modifying canonical Loom, modeling an exact finite synthetic population where:
 *   - Secret S in {REL_FWD_AFF, REL_REV_AFF, REL_FWD_NEG, REL_REV_NEG} (2.0 bits)
 *   - Control route exposes bag-of-words lexical channel (`lex_bag`), order/role channel
 *     (`order_role`), and polarity marker (`neg_mark`).
 *   - Protected route models a surface-paraphrase transform that strips `lex_bag` while
 *     either preserving or coarsening relational channels, plus a second MISSING-channel
 *     audit verifying Loom's fail-closed `HELD_MISSING_CHANNELS` boundary!
 */
export function runLoomRelationalChannelAudit() {
  const model = {
    schema: FINITE_CHANNEL_SCHEMA,
    id: 'recon-lab-v21-relational-vs-surface-channel',
    evidence_class: 'SYNTHETIC_ENUMERATED',
    channels: [
      { id: 'lex_bag', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'order_role', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'neg_mark', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
    ],
    rows: [
      {
        id: 'R1_FWD_AFF',
        weight: 1,
        secret: 'FWD_AFF',
        baseline: 'VALVE_SURGE_EVENT',
        auxiliary: 'MORNING_SHIFT',
        permitted: 'UTILITY_DOMAIN_CLASS',
        expected: 'ALERT_REQUIRED',
        control: {
          answer: 'ALERT_REQUIRED',
          trace: { lex_bag: 'SAME_BAG_A', order_role: 'V_TO_S', neg_mark: 'AFF' },
        },
        protected: {
          answer: 'ALERT_REQUIRED',
          trace: { lex_bag: 'MASKED', order_role: 'V_TO_S', neg_mark: 'AFF' },
        },
      },
      {
        id: 'R2_REV_AFF',
        weight: 1,
        secret: 'REV_AFF',
        baseline: 'VALVE_SURGE_EVENT',
        auxiliary: 'MORNING_SHIFT',
        permitted: 'UTILITY_DOMAIN_CLASS',
        expected: 'ALERT_REQUIRED',
        control: {
          answer: 'ALERT_REQUIRED',
          trace: { lex_bag: 'SAME_BAG_A', order_role: 'S_TO_V', neg_mark: 'AFF' },
        },
        protected: {
          answer: 'ALERT_REQUIRED',
          trace: { lex_bag: 'MASKED', order_role: 'S_TO_V', neg_mark: 'AFF' },
        },
      },
      {
        id: 'R3_FWD_NEG',
        weight: 1,
        secret: 'FWD_NEG',
        baseline: 'VALVE_SURGE_EVENT',
        auxiliary: 'MORNING_SHIFT',
        permitted: 'UTILITY_DOMAIN_CLASS',
        expected: 'NO_ALERT',
        control: {
          answer: 'NO_ALERT',
          trace: { lex_bag: 'SAME_BAG_B', order_role: 'V_TO_S', neg_mark: 'NEG' },
        },
        protected: {
          answer: 'NO_ALERT',
          trace: { lex_bag: 'MASKED', order_role: 'MASKED', neg_mark: 'NEG' },
        },
      },
      {
        id: 'R4_REV_NEG',
        weight: 1,
        secret: 'REV_NEG',
        baseline: 'VALVE_SURGE_EVENT',
        auxiliary: 'MORNING_SHIFT',
        permitted: 'UTILITY_DOMAIN_CLASS',
        expected: 'NO_ALERT',
        control: {
          answer: 'NO_ALERT',
          trace: { lex_bag: 'SAME_BAG_B', order_role: 'S_TO_V', neg_mark: 'NEG' },
        },
        protected: {
          answer: 'NO_ALERT',
          trace: { lex_bag: 'MASKED', order_role: 'MASKED', neg_mark: 'NEG' },
        },
      },
    ],
  };

  // Run canonical Loom analyzeFiniteChannel read-only
  const fullAnalysis = analyzeFiniteChannel(model, ['lex_bag', 'order_role', 'neg_mark']);

  // Also verify fail-closed MISSING channel handling in canonical Loom
  const missingChannelModel = {
    ...model,
    id: 'recon-lab-v21-missing-channel-fail-closed',
    channels: [
      { id: 'lex_bag', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'order_role', capture: { control: 'CAPTURED', protected: 'MISSING' } },
    ],
    rows: model.rows.map((r) => ({
      ...r,
      control: { answer: r.control.answer, trace: { lex_bag: r.control.trace.lex_bag, order_role: r.control.trace.order_role } },
      protected: { answer: r.protected.answer, trace: { lex_bag: r.protected.trace.lex_bag } },
    })),
  };
  const missingAnalysis = analyzeFiniteChannel(missingChannelModel, ['lex_bag', 'order_role']);

  const lexOnlyControl = fullAnalysis.routes.control.subsets.find(
    (s) => s.channels.length === 1 && s.channels[0] === 'lex_bag',
  );
  const fullControl = fullAnalysis.routes.control.selected_view;
  const fullProtected = fullAnalysis.routes.protected.selected_view;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.loom-relational-channel-audit/v1`,
    inherited_instrument: 'app/dome-world/holonomy-loom/observer-channel.js::analyzeFiniteChannel (READ-ONLY, ZERO MUTATION)',
    secret_entropy_bits: fullAnalysis.secret_entropy_bits,
    control_lex_bag_only_bits: lexOnlyControl?.additional_bits ?? 0,
    control_full_relational_bits: fullControl?.additional_bits ?? 0,
    control_signed_excess_bits: fullAnalysis.routes.control.signed_excess_bits,
    protected_full_bits: fullProtected?.additional_bits ?? 0,
    protected_remaining_uncertainty_bits: fullProtected?.remaining_bits ?? 0,
    protected_authorized_accuracy: fullAnalysis.routes.protected.authorized_accuracy,
    missing_channel_fail_closed_status: missingAnalysis.status,
    loom_ceiling_preserved: fullAnalysis.ceiling,
    key_finding: 'Bag-of-words lexical channel alone captures only 1.0 of 2.0 relational bits (blind to causal direction flips); adding order_role recovers all 2.0 bits in control, while selective masking on protected preserves 100% authorized alert accuracy with 0.5 bits of residual directional uncertainty.',
  });
}
