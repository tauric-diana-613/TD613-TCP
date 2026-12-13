/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 3: The Hush Perturbation Inheritance & Philological Sight-Setting
 *
 * Uses Hush's pure stateless ESM engines read-only (ZERO mutation to canonical Hush
 * runtime, state, masks, or defensive gates) as a controlled discrete perturbation
 * calibration instrument for computational philology:
 *   phi: X -> R^24
 *   Delta_phi_T(x) = phi(T(x)) - phi(x)
 *
 * Archaeological fixes applied strictly inside this read-only wrapper:
 *  - Reads canonical stylometry.js keys (`lexicalDispersion`, `lexicalEntropyScore`)
 *    instead of Hush's drifted `lexicalDensity`/`lexicalEntropy` lookups.
 *  - Normalizes punctuation density consistently per word (avoiding layout-cadence
 *    word-vs-char unit mixing).
 *  - Excludes fixture-hardcoded engines (`hush-expressive-generator.js` and
 *    `hush-stylometric-feature-vector.js` WJCT/FILE-72 rules) from general philology.
 *  - Enforces Safe Harbor Track R's displacement gate: no demonstrated displacement
 *    implies no recoverability claim.
 */

import {
  extractCadenceProfile,
  compareTexts,
} from '../stylometry.js';
import { buildCadenceTransferV2 } from '../generator-v2.js';
import { writeMaskCandidate, styleStrategiesForMask } from '../hush-mask-writer.js';
import { buildMeaningPlan } from '../hush-meaning-plan.js';
import { buildPayloadMap } from '../hush-payload-map.js';
import { buildPayloadBindingMap } from '../hush-payload-binding.js';
import { buildRealizationPlan } from '../hush-realization-plan.js';
import { recomposeSyntaxCandidate } from '../hush-syntax-recomposer.js';
import { buildSourceResidue, scoreSourceResidue } from '../hush-source-residue.js';
import { buildIngestionFrictionAudit, stripHiddenMarks } from '../ingestion-friction.js';
import { scoreSyntheticSmoothness, layoutTopology } from '../hush-phase13-profile-fidelity-gate.js';
import { scoreMemoryReturn, scoreClosureAsymmetry } from '../hush-phase14-cognitive-authorship-gate.js';
import HUSH_MASKS_EXPORT from '../../data/hush-masks.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  deepFreeze,
  sha256Hex,
} from './types-and-custody.js';

/**
 * Explicit Transformation Provenance Classes (V2.1 Section VIII / DEF-12).
 * Every perturbation operator MUST declare its provenance so synthetic proxies,
 * degraded fallbacks, and destructive endpoints are never conflated with full
 * inherited Hush pipelines.
 */
export const TRANSFORMATION_PROVENANCE_CLASSES = Object.freeze({
  INHERITED_HUSH_FULL_PIPELINE: 'INHERITED_HUSH_FULL_PIPELINE',
  INHERITED_HUSH_FALLBACK: 'INHERITED_HUSH_FALLBACK',
  SYNTHETIC_PROXY: 'SYNTHETIC_PROXY',
  DESTRUCTIVE_REFERENCE_ENDPOINT: 'DESTRUCTIVE_REFERENCE_ENDPOINT',
  CONTROL_IDENTITY: 'CONTROL_IDENTITY',
  HUMAN_AUTHORED: 'HUMAN_AUTHORED',
  MODEL_ASSISTED_AUTHORIZED: 'MODEL_ASSISTED_AUTHORIZED',
});

const HUSH_MASKS = Array.isArray(HUSH_MASKS_EXPORT)
  ? HUSH_MASKS_EXPORT
  : (HUSH_MASKS_EXPORT?.HUSH_MASKS || Object.values(HUSH_MASKS_EXPORT || {})[0] || []);

const clamp01 = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

/**
 * 24-coordinate normalized feature specification spanning Section VI families.
 * Every coordinate is explicitly typed, unit-consistent, bounded in [0, 1],
 * and mapped to its inherited source mechanism.
 */
export const PHILOLOGICAL_COORDINATES = Object.freeze([
  // Lexical selection (4)
  { id: 'lex_dispersion', family: 'lexical_selection', unit: 'ratio_0_1', source: 'stylometry.js:lexicalDispersion' },
  { id: 'lex_entropy', family: 'lexical_selection', unit: 'norm_0_1', source: 'stylometry.js:lexicalEntropyScore' },
  { id: 'lex_complexity', family: 'lexical_selection', unit: 'ratio_0_1', source: 'stylometry.js:contentWordComplexity' },
  { id: 'lex_latinate', family: 'lexical_selection', unit: 'ratio_0_1', source: 'stylometry.js:latinatePreference' },
  // Syntax (3)
  { id: 'syn_branching', family: 'syntax', unit: 'norm_0_1', source: 'stylometry.js:syntacticBranchingDepth' },
  { id: 'syn_fragment', family: 'syntax', unit: 'ratio_0_1', source: 'stylometry.js:fragmentPressure' },
  { id: 'syn_friction', family: 'syntax', unit: 'ratio_0_1', source: 'stylometry.js:structuralFriction' },
  // Cadential organization (3)
  { id: 'cad_sent_len', family: 'cadence', unit: 'words_div_40', source: 'stylometry.js:avgSentenceLength/40' },
  { id: 'cad_sent_spread', family: 'cadence', unit: 'words_div_20', source: 'stylometry.js:sentenceLengthSpread/20' },
  { id: 'cad_recurrence', family: 'cadence', unit: 'norm_0_1', source: 'stylometry.js:recurrencePressure' },
  // Punctuation (2)
  { id: 'punc_word_density', family: 'punctuation', unit: 'marks_per_word_div_0.5', source: 'stylometry.js:punctuationDensity/0.5' },
  { id: 'punc_jointed_ratio', family: 'punctuation', unit: 'ratio_0_1', source: 'lab-wrapper:(semi+colon+dash)/max(marks,1)' },
  // Orthography (3)
  { id: 'orth_contraction', family: 'orthography', unit: 'ratio_0_1', source: 'stylometry.js:contractionDensity' },
  { id: 'orth_abbreviation', family: 'orthography', unit: 'ratio_0_1', source: 'stylometry.js:abbreviationDensity' },
  { id: 'orth_looseness', family: 'orthography', unit: 'ratio_0_1', source: 'stylometry.js:orthographicLooseness' },
  // Register (2)
  { id: 'reg_conversational', family: 'register', unit: 'ratio_0_1', source: 'stylometry.js:conversationalPosture' },
  { id: 'reg_abstraction', family: 'register', unit: 'ratio_0_1', source: 'stylometry.js:abstractionPosture' },
  // Discourse organization & smoothness (2)
  { id: 'disc_hedge', family: 'discourse', unit: 'ratio_0_1', source: 'stylometry.js:hedgeDensity' },
  { id: 'disc_smoothness', family: 'discourse', unit: 'score_0_1', source: 'hush-phase13:scoreSyntheticSmoothness' },
  // Narrative / temporal drafting & layout (2)
  { id: 'narr_memory_return', family: 'narrative_structure', unit: 'score_0_1', source: 'hush-phase14:scoreMemoryReturn' },
  { id: 'narr_closure_asym', family: 'narrative_structure', unit: 'score_0_1', source: 'hush-phase14:scoreClosureAsymmetry' },
  // Temporal & multilingual / semantic anchors (1)
  { id: 'sem_anchor_density', family: 'semantic_temporal_anchors', unit: 'anchors_per_20w', source: 'lab-wrapper:dates+numbers+ids+multilingual_cues' },
  // Unicode & representational features (2)
  { id: 'uni_ingestion_friction', family: 'unicode_representational', unit: 'score_0_1', source: 'ingestion-friction.js:ingestionFriction' },
  { id: 'uni_nonascii_and_hidden', family: 'unicode_representational', unit: 'score_0_1', source: 'ingestion-friction.js:unicodeLoad' },
]);

function countJointedPunctuationRatio(text) {
  const allPunct = (text.match(/[.,;:!?—–-]/g) || []).length;
  const jointed = (text.match(/[;:—–-]/g) || []).length;
  return allPunct > 0 ? jointed / allPunct : 0;
}

function computeAnchorDensity(text, wordCount) {
  const dates = (text.match(/\b\d{4}-\d{2}-\d{2}\b|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}\b/gi) || []).length;
  const ids = (text.match(/\b[A-Z]{2,6}[-#]?\d+[A-Z0-9-]*\b|\b\d+(?:\.\d+)?%?\b/g) || []).length;
  const nonEnCues = (text.match(/[áéíóúñçèêëàùüïöőű\u0300-\u036f]/gi) || []).length > 0 ? 1 : 0;
  return clamp01((dates + ids + nonEnCues) / Math.max(wordCount / 20, 1));
}

/**
 * Pure measurable feature map phi: X -> R^24.
 * Explicitly disclaims assuming a true Euclidean manifold solely because features
 * are assembled into a vector (Section VI).
 */
export function extractPhilologicalFeatureVector(text) {
  const src = String(text ?? '');
  const prof = extractCadenceProfile(src);
  const ing = buildIngestionFrictionAudit({ text: src });
  const smooth = scoreSyntheticSmoothness(src);
  const memRet = scoreMemoryReturn(src);
  const closAsym = scoreClosureAsymmetry(src);
  const topo = layoutTopology(src);

  const values = [
    clamp01(prof.lexicalDispersion ?? 0),
    clamp01(prof.lexicalEntropyScore ?? 0),
    clamp01(prof.contentWordComplexity ?? 0),
    clamp01(prof.latinatePreference ?? 0),
    clamp01((prof.syntacticBranchingDepth ?? 0) / 4),
    clamp01(prof.fragmentPressure ?? 0),
    clamp01(prof.structuralFriction ?? 0),
    clamp01((prof.avgSentenceLength ?? 0) / 40),
    clamp01((prof.sentenceLengthSpread ?? 0) / 20),
    clamp01(prof.recurrencePressure ?? 0),
    clamp01((prof.punctuationDensity ?? 0) / 0.5),
    clamp01(countJointedPunctuationRatio(src)),
    clamp01(prof.contractionDensity ?? 0),
    clamp01(prof.abbreviationDensity ?? 0),
    clamp01(prof.orthographicLooseness ?? 0),
    clamp01(prof.conversationalPosture ?? 0),
    clamp01(prof.abstractionPosture ?? 0),
    clamp01(prof.hedgeDensity ?? 0),
    clamp01(smooth?.synthetic_perfection_score ?? 0),
    clamp01(memRet?.memory_return_score ?? 0),
    clamp01(closAsym?.closure_asymmetry_score ?? 0),
    computeAnchorDensity(src, Math.max(prof.wordCount || 1, 1)),
    clamp01(ing?.scores?.ingestionFriction ?? 0),
    clamp01(ing?.unicode?.unicodeLoad ?? 0),
  ].map(round6);

  const byId = {};
  PHILOLOGICAL_COORDINATES.forEach((coord, i) => {
    byId[coord.id] = values[i];
  });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.philological-feature-vector/v1`,
    dimension: values.length,
    coordinate_system_disclaimer: 'Assembled feature vector R^24 for finite-perturbation empirical inspection; does not assume intrinsic Euclidean geometry or orthogonal coordinates.',
    word_count: prof.wordCount ?? 0,
    sentence_count: prof.sentenceCount ?? 0,
    paragraph_count: topo?.paragraphCount ?? 1,
    vector: values,
    by_id: byId,
    raw_distributions: {
      function_word_profile: prof.functionWordProfile || {},
      word_length_profile: prof.wordLengthProfile || {},
    },
  });
}

/**
 * Repaired Source-Residue Measurement Contract (DEF-03 / Section VIII).
 * Combines buildSourceResidue() + scoreSourceResidue() so sourceResidueRisk and
 * all structural/order/boundary sub-metrics are live and explicitly typed.
 */
export function measureSourceResidueSensor(sourceText, outputText, protectedLiterals = []) {
  const raw = buildSourceResidue({
    sourceText: String(sourceText ?? ''),
    outputText: String(outputText ?? ''),
    protectedLiterals,
  });
  const scored = scoreSourceResidue(raw);
  const m = raw?.metrics || {};
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.source-residue-sensor/v1`,
    sensor_repaired_from_v2_dead_key: true,
    source_residue_risk: round6(scored?.sourceResidueRisk ?? 0),
    source_residue_score: round6(scored?.sourceResidueScore ?? 0),
    status: scored?.status || raw?.status || 'unknown',
    metrics: {
      cadence_body_risk: round6(m.cadenceBodyRisk ?? 0),
      non_literal_token_retention: round6(m.nonLiteralTokenRetention ?? 0),
      source_coverage: round6(m.sourceCoverage ?? 0),
      longest_copied_run: m.longestCopiedRun ?? 0,
      source_order_retention: round6(m.sourceOrderRetention ?? 0),
      sentence_skeleton_similarity: round6(m.sentenceSkeletonSimilarity ?? 0),
      function_word_frame_overlap: round6(m.functionWordFrameOverlap ?? 0),
      bigram_overlap: round6(m.bigramOverlap ?? 0),
      contiguous_risk: round6(m.contiguousRisk ?? 0),
      boundary_risk: round6(m.boundaryRisk ?? 0),
    },
    warnings: raw?.warnings || [],
  });
}

/**
 * Compute discrete finite displacement Delta_phi_T(x) = phi(T(x)) - phi(x)
 * plus repaired copy-residue sensor and Track R displacement-gate compliance.
 */
export function measureFinitePerturbationDisplacement({
  sourceText,
  transformedText,
  perturbationId,
  intendedFamilies = [],
  protectedLiterals = [],
  displacementThreshold = 0.05,
}) {
  const phiX = extractPhilologicalFeatureVector(sourceText);
  const phiTx = extractPhilologicalFeatureVector(transformedText);
  const delta = phiTx.vector.map((v, i) => round6(v - phiX.vector[i]));
  const absDelta = delta.map((d) => Math.abs(d));
  const l1Norm = round6(absDelta.reduce((a, b) => a + b, 0));
  const l2Norm = round6(Math.sqrt(delta.reduce((a, d) => a + d * d, 0)));
  const linfNorm = round6(Math.max(0, ...absDelta));

  const onTargetDeltas = [];
  const offTargetDeltas = [];
  const byId = {};
  PHILOLOGICAL_COORDINATES.forEach((coord, i) => {
    byId[coord.id] = delta[i];
    if (intendedFamilies.length > 0) {
      if (intendedFamilies.includes(coord.family)) onTargetDeltas.push(absDelta[i]);
      else offTargetDeltas.push(absDelta[i]);
    }
  });

  const meanOnTarget = onTargetDeltas.length ? onTargetDeltas.reduce((a, b) => a + b, 0) / onTargetDeltas.length : null;
  const meanOffTarget = offTargetDeltas.length ? offTargetDeltas.reduce((a, b) => a + b, 0) / offTargetDeltas.length : null;
  const specificityRatio = (meanOnTarget !== null && meanOffTarget !== null)
    ? round6(meanOnTarget / Math.max(meanOffTarget, 1e-6))
    : null;

  const residueSensor = measureSourceResidueSensor(sourceText, transformedText, protectedLiterals);
  const textComparison = compareTexts(sourceText, transformedText);

  const demonstratedDisplacement = l2Norm >= displacementThreshold && sourceText !== transformedText;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.finite-perturbation-displacement/v1`,
    perturbation_id: perturbationId,
    intended_families: [...intendedFamilies],
    delta_vector: delta,
    delta_by_id: byId,
    norms: { l1: l1Norm, l2: l2Norm, linf: linfNorm },
    mean_on_target_abs_delta: meanOnTarget === null ? null : round6(meanOnTarget),
    mean_off_target_abs_delta: meanOffTarget === null ? null : round6(meanOffTarget),
    coordinate_specificity_ratio: specificityRatio,
    displacement_gate_threshold: displacementThreshold,
    displacement_verified: demonstratedDisplacement,
    source_residue_risk: residueSensor.source_residue_risk,
    source_residue_score: residueSensor.source_residue_score,
    source_residue_status: residueSensor.status,
    source_residue_metrics: residueSensor.metrics,
    stylometric_similarity: round6(textComparison?.similarity ?? 0),
    stylometric_traceability: round6(textComparison?.traceability ?? 0),
    text_changed: sourceText !== transformedText,
  });
}

function getMaskById(id) {
  return HUSH_MASKS.find((m) => m.id === id) || HUSH_MASKS[0];
}

/**
 * Controlled discrete perturbation operators T in T_dev (Developmental & Calibration Estate).
 * All operators are pure, deterministic, and side-effect-free.
 */
export const DEV_PERTURBATION_OPERATORS = Object.freeze([
  {
    id: 'T_HUSH_CHAT_SHORTHAND',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FALLBACK,
    source_inheritance: 'app/engine/hush-mask-writer.js::writeMaskCandidate',
    estate: 'CALIBRATION',
    intended_families: ['orthography', 'register', 'punctuation'],
    apply(text, protectedLiterals = []) {
      const mask = getMaskById('phase28-transform-to-chatspeak');
      const strategy = styleStrategiesForMask(mask)[0] || 'chat-shorthand';
      const out = writeMaskCandidate({ sourceText: text, mask, strategy, protectedLiterals });
      return out?.text || text;
    },
  },
  {
    id: 'T_HUSH_SYNTAX_INVERSION',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FALLBACK,
    source_inheritance: 'app/engine/hush-syntax-recomposer.js::recomposeSyntaxCandidate (fallback without payloadMap)',
    estate: 'CALIBRATION',
    intended_families: ['syntax', 'cadence', 'discourse'],
    apply(text, protectedLiterals = []) {
      const mask = getMaskById('clipboard');
      const out = recomposeSyntaxCandidate({
        sourceText: text,
        mask,
        family: 'sequence-inversion',
        protectedLiterals,
      });
      return out?.text || text;
    },
  },
  {
    id: 'T_HUSH_CADENCE_V2_COMPRESSED',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FALLBACK,
    source_inheritance: 'app/engine/generator-v2.js::buildCadenceTransferV2',
    estate: 'CALIBRATION',
    intended_families: ['cadence', 'syntax', 'orthography'],
    apply(text) {
      const shell = {
        id: 'lab-compressed-shell',
        label: 'Lab Compressed Calibration Shell',
        mod: { sent: -2, cont: 2, punc: -1, frag: 1, abst: -1, hedge: -2, abbr: 1 },
      };
      const out = buildCadenceTransferV2(text, shell, {});
      return out?.text || text;
    },
  },
  {
    id: 'T_UNICODE_ZWNJ_AND_COMBINE',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'app/engine/ingestion-friction.js (orthographic channel perturbation)',
    estate: 'CALIBRATION',
    intended_families: ['unicode_representational'],
    apply(text) {
      // Inserts explicit ZWNJ markers & NFD combining accent on controlled tokens (leaves lexicon identical!)
      return text
        .replace(/\bKhonalit-po\b/g, 'Khona\u200Clit-po')
        .replace(/\b([aeiouAEIOU])([bcdfghjklmnpqrstvwxyz]{2})\b/g, '$1\u200C$2')
        .replace(/e/i, 'e\u0301');
    },
  },
  {
    id: 'T_PUNCTUATION_JOINTED_SHIFT',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'lab-controlled-discrete-intervention:punctuation',
    estate: 'CALIBRATION',
    intended_families: ['punctuation', 'cadence'],
    apply(text) {
      return text.replace(/,\s+/g, '; ').replace(/\.\s+/g, ' — ');
    },
  },
  {
    id: 'T_MODEL_ASSISTED_SMOOTHING_SIM',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'lab-controlled-discrete-intervention:synthetic-ai-smoothing-proxy (NOT inherited Hush)',
    estate: 'CALIBRATION',
    intended_families: ['discourse', 'register', 'orthography'],
    apply(text) {
      const expanded = text
        .replace(/\bcan't\b/gi, 'cannot')
        .replace(/\bdon't\b/gi, 'do not')
        .replace(/\bwon't\b/gi, 'will not')
        .replace(/\bit's\b/gi, 'it is')
        .replace(/\bwe're\b/gi, 'we are')
        .replace(/[—–;]/g, ',')
        .replace(/\n+/g, ' ');
      return `In summary, it is important to note that ${expanded.charAt(0).toLowerCase()}${expanded.slice(1)} Furthermore, this perspective highlights a clear and balanced overview.`;
    },
  },
]);

/**
 * HELD-OUT NOVEL PERTURBATION FAMILIES — Strictly reserved for Gate F (Generalization).
 * Never used in calibration or solver parameter tuning.
 */
export const HELD_OUT_NOVEL_PERTURBATIONS = Object.freeze([
  {
    id: 'T_NOVEL_PARAGRAPH_ATOMIZATION',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'held-out-unseen-transform:sentence-to-stanza-split',
    estate: 'SEALED_GENERALIZATION',
    intended_families: ['cadence', 'narrative_structure', 'punctuation'],
    apply(text) {
      const sents = String(text).split(/(?<=[.!?])\s+/).filter(Boolean);
      return sents.map((s, idx) => `[${idx + 1}] ${s.trim()}`).join('\n\n');
    },
  },
  {
    id: 'T_NOVEL_LEXICAL_PARAPHRASE_SHIFT',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'held-out-unseen-transform:controlled-synonym-register-shift (historical V2 DEF-02 no-op on OOD)',
    estate: 'SEALED_GENERALIZATION',
    intended_families: ['lexical_selection', 'register'],
    apply(text) {
      const map = [
        [/\bverified\b/gi, 'corroborated'],
        [/\bledger\b/gi, 'registry'],
        [/\bshifted\b/gi, 'migrated'],
        [/\brecord\b/gi, 'chronicle'],
        [/\bwater\b/gi, 'hydraulic'],
        [/\bbridge\b/gi, 'viaduct'],
        [/\bclosed\b/gi, 'suspended'],
        [/\bchanged\b/gi, 'altered'],
        [/\bsampled\b/gi, 'assayed'],
        [/\bnotes\b/gi, 'memoranda'],
        [/\bshort\b/gi, 'curtailed'],
        [/\blong\b/gi, 'protracted'],
      ];
      let out = String(text);
      for (const [re, rep] of map) out = out.replace(re, rep);
      return out;
    },
  },
  {
    id: 'T_NOVEL_UNICODE_STRIP_AND_CASEFOLD',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'held-out-unseen-transform:destructive-orthographic-strip',
    estate: 'SEALED_GENERALIZATION',
    intended_families: ['unicode_representational', 'orthography'],
    apply(text) {
      return stripHiddenMarks(String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')).toLowerCase();
    },
  },
  {
    id: 'T_NOVEL_TELEGRAPHIC_COMPRESSION',
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'held-out-unseen-transform:cadence-and-function-word-destruction',
    estate: 'SEALED_GENERALIZATION',
    intended_families: ['cadence', 'syntax', 'punctuation', 'register'],
    apply(text) {
      const stop = new Set(['on', 'the', 'along', 'after', 'near', 'in', 'to', 'until', 'were', 'a', 'an', 'of', 'by', 'and', 'was', 'for']);
      const toks = String(text)
        .replace(/[;,:—–-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w && !stop.has(w.toLowerCase().replace(/[^a-z]/g, '')));
      // Re-chunk into uniform 3-word staccato fragments to destroy original sentence cadence
      const chunks = [];
      for (let i = 0; i < toks.length; i += 3) {
        chunks.push(`${toks.slice(i, i + 3).join(' ')}.`);
      }
      return chunks.join(' ');
    },
  },
]);

/**
 * Run Philological Sight-Setting Calibration (Section VI):
 * Measures sensitivity, specificity, test-retest stability, cross-coordinate
 * interference, genre/topic confounding, model-assisted editing sensitivity,
 * and proves zero mutation of canonical Hush behavior.
 */
export async function runPhilologicalSightSetting(corpusPassages, options = {}) {
  const passages = Array.isArray(corpusPassages) && corpusPassages.length > 0
    ? corpusPassages
    : DEFAULT_CALIBRATION_CORPUS;

  // Snapshot canonical Hush baseline output before running lab calibration
  const canaryText = passages[0].text;
  const canonicalBefore = await sha256Hex({
    profile: extractCadenceProfile(canaryText),
    masksCount: HUSH_MASKS.length,
    mask0Id: HUSH_MASKS[0]?.id,
  });

  const operators = options.operators || DEV_PERTURBATION_OPERATORS;
  const d = PHILOLOGICAL_COORDINATES.length;
  const operatorReports = [];
  const allDeltaVectors = [];

  for (const op of operators) {
    const displacements = [];
    let deterministicMatch = true;
    for (const passage of passages) {
      const tx1 = op.apply(passage.text, passage.protectedLiterals || []);
      const tx2 = op.apply(passage.text, passage.protectedLiterals || []);
      if (tx1 !== tx2) deterministicMatch = false;
      const disp = measureFinitePerturbationDisplacement({
        sourceText: passage.text,
        transformedText: tx1,
        perturbationId: op.id,
        intendedFamilies: op.intended_families,
        protectedLiterals: passage.protectedLiterals || [],
      });
      displacements.push({ passage_id: passage.id, genre: passage.genre, ...disp });
      allDeltaVectors.push(disp.delta_vector);
    }

    // Aggregate per-coordinate mean abs sensitivity
    const coordSensitivity = Array(d).fill(0);
    for (const row of displacements) {
      for (let j = 0; j < d; j += 1) coordSensitivity[j] += Math.abs(row.delta_vector[j]);
    }
    for (let j = 0; j < d; j += 1) coordSensitivity[j] = round6(coordSensitivity[j] / displacements.length);

    const meanL2 = round6(displacements.reduce((a, r) => a + r.norms.l2, 0) / displacements.length);
    const verifiedRate = round6(displacements.filter((r) => r.displacement_verified).length / displacements.length);
    const meanSpecificity = round6(
      displacements.reduce((a, r) => a + (r.coordinate_specificity_ratio ?? 0), 0) / displacements.length,
    );

    operatorReports.push({
      operator_id: op.id,
      source_inheritance: op.source_inheritance,
      intended_families: op.intended_families,
      test_retest_deterministic: deterministicMatch,
      mean_l2_displacement: meanL2,
      verified_displacement_rate: verifiedRate,
      mean_specificity_ratio: meanSpecificity,
      top_responding_coordinates: PHILOLOGICAL_COORDINATES
        .map((c, idx) => ({ id: c.id, family: c.family, mean_abs_delta: coordSensitivity[idx] }))
        .sort((a, b) => b.mean_abs_delta - a.mean_abs_delta)
        .slice(0, 5),
      per_passage: displacements,
    });
  }

  // Empirical cross-coordinate coupling / interference matrix (Pearson correlation of |Delta_phi_i| vs |Delta_phi_j|)
  const coupledPairs = [];
  if (allDeltaVectors.length >= 4) {
    const means = Array(d).fill(0);
    for (const v of allDeltaVectors) for (let i = 0; i < d; i += 1) means[i] += Math.abs(v[i]);
    for (let i = 0; i < d; i += 1) means[i] /= allDeltaVectors.length;
    const stds = Array(d).fill(0);
    for (const v of allDeltaVectors) {
      for (let i = 0; i < d; i += 1) {
        const diff = Math.abs(v[i]) - means[i];
        stds[i] += diff * diff;
      }
    }
    for (let i = 0; i < d; i += 1) stds[i] = Math.sqrt(stds[i] / allDeltaVectors.length);
    for (let i = 0; i < d; i += 1) {
      if (stds[i] < 1e-9) continue;
      for (let j = i + 1; j < d; j += 1) {
        if (stds[j] < 1e-9) continue;
        let cov = 0;
        for (const v of allDeltaVectors) {
          cov += (Math.abs(v[i]) - means[i]) * (Math.abs(v[j]) - means[j]);
        }
        const corr = cov / (allDeltaVectors.length * stds[i] * stds[j]);
        if (Math.abs(corr) >= 0.70) {
          coupledPairs.push({
            coord_a: PHILOLOGICAL_COORDINATES[i].id,
            coord_b: PHILOLOGICAL_COORDINATES[j].id,
            cross_family: PHILOLOGICAL_COORDINATES[i].family !== PHILOLOGICAL_COORDINATES[j].family,
            coupling_corr: round6(corr),
          });
        }
      }
    }
    coupledPairs.sort((a, b) => Math.abs(b.coupling_corr) - Math.abs(a.coupling_corr));
  }

  // Genre/topic confounding diagnostic: compare within-author cross-genre vs cross-author same-genre L2 distance
  const vectors = passages.map((p) => ({ ...p, phi: extractPhilologicalFeatureVector(p.text).vector }));
  const l2 = (a, b) => Math.sqrt(a.reduce((s, v, idx) => s + (v - b[idx]) ** 2, 0));
  const sameAuthorDiffGenre = [];
  const diffAuthorSameGenre = [];
  for (let i = 0; i < vectors.length; i += 1) {
    for (let j = i + 1; j < vectors.length; j += 1) {
      const dist = l2(vectors[i].phi, vectors[j].phi);
      if (vectors[i].author === vectors[j].author && vectors[i].genre !== vectors[j].genre) {
        sameAuthorDiffGenre.push(dist);
      }
      if (vectors[i].author !== vectors[j].author && vectors[i].genre === vectors[j].genre) {
        diffAuthorSameGenre.push(dist);
      }
    }
  }
  const meanSameAuthorDiffGenre = sameAuthorDiffGenre.length
    ? round6(sameAuthorDiffGenre.reduce((a, b) => a + b, 0) / sameAuthorDiffGenre.length)
    : null;
  const meanDiffAuthorSameGenre = diffAuthorSameGenre.length
    ? round6(diffAuthorSameGenre.reduce((a, b) => a + b, 0) / diffAuthorSameGenre.length)
    : null;

  // Verify canonical Hush non-interference
  const canonicalAfter = await sha256Hex({
    profile: extractCadenceProfile(canaryText),
    masksCount: HUSH_MASKS.length,
    mask0Id: HUSH_MASKS[0]?.id,
  });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.philological-sight-setting/v1`,
    coordinate_count: d,
    passage_count: passages.length,
    operator_count: operators.length,
    canonical_hush_non_interference: {
      before_digest: canonicalBefore,
      after_digest: canonicalAfter,
      preserved_bit_identical: canonicalBefore === canonicalAfter,
    },
    operator_reports: operatorReports,
    cross_coordinate_interference: {
      high_coupling_threshold: 0.70,
      coupled_pair_count: coupledPairs.length,
      cross_family_interference_count: coupledPairs.filter((p) => p.cross_family).length,
      top_coupled_pairs: coupledPairs.slice(0, 12),
    },
    genre_topic_confounding: {
      mean_same_author_diff_genre_l2: meanSameAuthorDiffGenre,
      mean_diff_author_same_genre_l2: meanDiffAuthorSameGenre,
      genre_confound_warning: (meanSameAuthorDiffGenre !== null && meanDiffAuthorSameGenre !== null)
        ? meanDiffAuthorSameGenre < meanSameAuthorDiffGenre
        : null,
      interpretation: 'If diff-author/same-genre distance is smaller than same-author/diff-genre distance, raw feature proximity is confounded by genre and cannot be equated with authorship.',
    },
  });
}

/**
 * Self-authored, lawful synthetic calibration corpus (4 passages across 2 synthetic authors x 2 genres).
 */
export const DEFAULT_CALIBRATION_CORPUS = Object.freeze([
  {
    id: 'CAL-A1-LOG',
    author: 'SYNTH_AUTHOR_1',
    genre: 'technical_log',
    protectedLiterals: ['2026-04-12', 'Docket 44B'],
    text: "2026-04-12 — Docket 44B verified; pump pressure dropped 14% after valve inspection. We didn't reset the gauge; wait for the morning shift before sealing the annex. Still, three witnesses noted the same tremor near Pier 7.",
  },
  {
    id: 'CAL-A1-LETTER',
    author: 'SYNTH_AUTHOR_1',
    genre: 'reflective_letter',
    protectedLiterals: ['2026-04-12', 'Docket 44B'],
    text: "I keep returning to what happened on 2026-04-12, because Docket 44B refuses to sit quietly inside a neat summary. Perhaps we hurried past the tremor near Pier 7; maybe our instruments only hear the loud breaks and miss the slower lean of the timber.",
  },
  {
    id: 'CAL-A2-LOG',
    author: 'SYNTH_AUTHOR_2',
    genre: 'technical_log',
    protectedLiterals: ['2026-04-19', 'Docket 51C'],
    text: "2026-04-19 — Docket 51C audited; intake flow fell 12% following filter cleaning. We didn't restart the turbine; hold until the noon log confirms clear bearings. Still, two technicians logged identical vibration along Bay 3.",
  },
  {
    id: 'CAL-A2-LETTER',
    author: 'SYNTH_AUTHOR_2',
    genre: 'reflective_letter',
    protectedLiterals: ['2026-04-19', 'Docket 51C'],
    text: "Looking back at 2026-04-19, Docket 51C reminds me how easily routine paperwork conceals an unresolved discrepancy. Whenever we flatten a sequence of field observations into one closing memo, the quiet warnings around Bay 3 fade before anyone checks them.",
  },
]);

// ============================================================================
// V2.1 RESTITUTION (Section VIII / DEF-02, DEF-03, DEF-12):
// FULL 5-STAGE HUSH PIPELINE AUDIT, GRADED TRANSFORMATION LADDER,
// TRANSFORMATION-EFFECT AUDIT, SOURCE-RESIDUE INDEPENDENCE AUDIT,
// AND INDEPENDENT MULTI-AXIS UTILITY EVALUATION
// ============================================================================

/**
 * Execute the full read-only 5-stage inherited Hush syntax recomposition pipeline:
 *   buildMeaningPlan -> buildPayloadMap -> buildPayloadBindingMap
 *   -> buildRealizationPlan -> recomposeSyntaxCandidate
 *
 * Explicitly reports whether Hush achieved genuine detached syntax recomposition
 * (FULL_HUSH_PIPELINE) vs fell back to wrapping verbatim prose (DEGRADED_FALLBACK)
 * without modifying any canonical Hush file or advancing Hush's claim ceiling.
 */
export function runFullHushSyntaxPipeline({
  sourceText,
  maskId = 'clipboard',
  family = 'source-detached-brief',
  protectedLiterals = [],
}) {
  const text = String(sourceText ?? '');
  const mask = getMaskById(maskId);
  const meaningPlan = buildMeaningPlan({ sourceText: text, protectedLiterals });
  const payloadMap = buildPayloadMap({ sourceText: text, meaningPlan, protectedLiterals });
  const bindingMap = buildPayloadBindingMap({ sourceText: text, meaningPlan, payloadMap, mask });
  const realizationPlan = buildRealizationPlan({ sourceText: text, mask, meaningPlan, payloadMap, bindingMap });
  const candidate = recomposeSyntaxCandidate({
    sourceText: text,
    mask,
    family,
    meaningPlan,
    payloadMap,
    bindingMap,
    realizationPlan,
    protectedLiterals,
  });
  const outputText = candidate?.text || text;
  const residue = measureSourceResidueSensor(text, outputText, protectedLiterals);
  const payloadUnits = Array.isArray(payloadMap?.units) ? payloadMap.units.length : 0;
  const isDetached = residue.status === 'detached' || residue.source_residue_risk < 0.45;
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.full-hush-pipeline-run/v1`,
    provenance_class: isDetached
      ? TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FULL_PIPELINE
      : TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FALLBACK,
    mask_id: mask?.id || maskId,
    family,
    payload_units_extracted: payloadUnits,
    detached_recomposition_achieved: isDetached,
    source_residue: residue,
    output_text: outputText,
    hush_claim_ceiling_notice: 'Read-only Hush experimental audit ONLY; does NOT modify canonical Hush or advance its protective claim ceiling.',
  });
}

function lexicalStemSet(text) {
  const words = String(text || '').toLowerCase().match(/\b[a-z]{5,}\b/g) || [];
  return new Set(words.map((w) => w.slice(0, 5)));
}

function setJaccard(a, b) {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function pearsonCorrelation(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const denom = Math.sqrt(dx2 * dy2);
  if (denom < 1e-12) return null;
  return round6(num / denom);
}

function averageRanks(vals) {
  const indexed = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = Array(vals.length).fill(0);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j += 1;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k += 1) ranks[indexed[k].i] = avg;
    i = j + 1;
  }
  return ranks;
}

/**
 * Empirically audit whether the repaired source-residue sensor (`source_residue_risk`)
 * carries independent structural/order signal or merely tracks bag-of-words lexical Jaccard
 * (Section VIII / DEF-03).
 */
export function auditSourceResidueIndependence(pairs) {
  if (!Array.isArray(pairs) || pairs.length < 3) {
    throw new Error('RESIDUE_INDEPENDENCE_AUDIT_REQUIRES_AT_LEAST_3_PAIRS');
  }
  const rows = pairs.map((pair, idx) => {
    const res = measureSourceResidueSensor(pair.sourceText, pair.outputText, pair.protectedLiterals || []);
    const jac = round6(setJaccard(lexicalStemSet(pair.sourceText), lexicalStemSet(pair.outputText)));
    return {
      id: pair.id || `pair_${idx + 1}`,
      label: pair.label || 'unspecified',
      source_residue_risk: res.source_residue_risk,
      lexical_stem_jaccard: jac,
      longest_copied_run: res.metrics.longest_copied_run,
      source_order_retention: res.metrics.source_order_retention,
      abs_divergence: round6(Math.abs(res.source_residue_risk - jac)),
    };
  });
  const xs = rows.map((r) => r.source_residue_risk);
  const ys = rows.map((r) => r.lexical_stem_jaccard);
  const pearsonR = pearsonCorrelation(xs, ys);
  const spearmanRho = pearsonCorrelation(averageRanks(xs), averageRanks(ys));
  const rSquared = pearsonR === null ? null : round6(pearsonR * pearsonR);
  const unexplainedVariance = rSquared === null ? null : round6(1 - rSquared);
  const maxDivergenceRow = [...rows].sort((a, b) => b.abs_divergence - a.abs_divergence)[0];

  const verdict = pearsonR === null
    ? 'INSUFFICIENT_VARIANCE'
    : (Math.abs(pearsonR) >= 0.90
      ? 'STRONGLY_COLLINEAR_WITH_LEXICAL_JACCARD'
      : 'PARTIALLY_INDEPENDENT_ORDER_AND_RUN_COORDINATE');

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.source-residue-independence-audit/v1`,
    pair_count: rows.length,
    pearson_r: pearsonR,
    spearman_rho: spearmanRho,
    r_squared: rSquared,
    residual_independent_variance_fraction: unexplainedVariance,
    verdict,
    max_divergence_witness: maxDivergenceRow,
    rows,
  });
}

const GRADED_SYNONYM_MAP = [
  [/\bpressure\b/gi, 'hydraulic head'],
  [/\bdropped\b/gi, 'declined'],
  [/\bfell\b/gi, 'subsided'],
  [/\bhalted\b/gi, 'suspended'],
  [/\bstopped\b/gi, 'suspended'],
  [/\blocked\b/gi, 'seized'],
  [/\bjammed\b/gi, 'obstructed'],
  [/\bcracked\b/gi, 'fractured'],
  [/\btripped\b/gi, 'interrupted'],
  [/\bdischarged\b/gi, 'released'],
  [/\binspection\b/gi, 'examination'],
  [/\bwitnesses\b/gi, 'observers'],
  [/\btremor\b/gi, 'vibration'],
  [/\bsurge\b/gi, 'elevation'],
  [/\bmissing\b/gi, 'absent'],
  [/\btorn\b/gi, 'split'],
  [/\bquarantine\b/gi, 'isolation'],
  [/\bhumidity\b/gi, 'moisture'],
  [/\bvalve\b/gi, 'gate assembly'],
  [/\bpump\b/gi, 'impeller unit'],
  [/\bsluice\b/gi, 'channel gate'],
  [/\bverified\b/gi, 'confirmed'],
  [/\baudited\b/gi, 'reviewed'],
  [/\bsoil\b/gi, 'substrate'],
  [/\bregrowth\b/gi, 'recovery'],
  [/\bisolated\b/gi, 'separated'],
  [/\bspliced?\b/gi, 'joined'],
  [/\bfracture\b/gi, 'fissure'],
  [/\bsealing\b/gi, 'closing'],
  [/\breset\b/gi, 'recalibrate'],
];

/**
 * Graded V2.1 Perturbation Ladder (G0 through G6 — Section VIII).
 * Explicitly segregates identity controls, inherited Hush fallback, graded synthetic
 * utility-preserving transforms, full 5-stage Hush pipeline, and destructive reference endpoint.
 */
export const V21_GRADED_PERTURBATION_LADDER = Object.freeze([
  {
    id: 'G0_IDENTITY_CONTROL',
    grade: 0,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.CONTROL_IDENTITY,
    source_inheritance: 'explicit-identity-control (0 generalization credit)',
    intended_families: [],
    apply(text) {
      return String(text);
    },
  },
  {
    id: 'G1_HUSH_CADENCE_SHORTHAND',
    grade: 1,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FALLBACK,
    source_inheritance: 'app/engine/hush-mask-writer.js::writeMaskCandidate',
    intended_families: ['orthography', 'register', 'punctuation'],
    apply(text, protectedLiterals = []) {
      const mask = getMaskById('phase28-transform-to-chatspeak');
      const strategy = styleStrategiesForMask(mask)[0] || 'chat-shorthand';
      const out = writeMaskCandidate({ sourceText: text, mask, strategy, protectedLiterals });
      return out?.text || text;
    },
  },
  {
    id: 'G2_SYNTAX_CLAUSE_INVERSION',
    grade: 2,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'v2.1-graded-clause-inversion (preserves propositions & relations while breaking order)',
    intended_families: ['syntax', 'cadence', 'punctuation'],
    apply(text) {
      const sents = String(text).split(/(?<=[.!?])\s+/).filter(Boolean);
      const inverted = sents.map((s) => {
        const clean = s.replace(/[.!?]+$/, '').trim();
        const clauses = clean.split(/;\s+|\s+—\s+/).filter(Boolean);
        if (clauses.length >= 2) {
          return `${clauses.reverse().join('. Additionally, ')}.`;
        }
        return `${clean}.`;
      });
      return inverted.reverse().join(' ');
    },
  },
  {
    id: 'G3_PARTIAL_ANCHOR_COARSENING',
    grade: 3,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'v2.1-graded-anchor-coarsening (preserves month/domain/causality, coarsens exact IDs & decimals)',
    intended_families: ['semantic_temporal_anchors', 'lexical_selection'],
    apply(text) {
      return String(text)
        .replace(/\b(\d{4}-\d{2})-\d{2}\b/g, '$1 (scheduled window)')
        .replace(/\b\d{2}:\d{2}\b/g, 'late-shift window')
        .replace(/\b(?:CASE|DOCKET|UNIT|BUOY|FOLIO|SWITCH|WEIR|PLOT|FEEDER|KILN|BELL|LOOM|VAULT|VALVE|PIER|BAY)[-\s]?[A-Z0-9]+\b/gi, 'the designated station')
        .replace(/\b\d+(?:\.\d+)?\s*(?:%|m|Hz)\b/g, 'above-baseline reading');
    },
  },
  {
    id: 'G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP',
    grade: 4,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.SYNTHETIC_PROXY,
    source_inheritance: 'v2.1-graded-semantic-paraphrase-and-anchor-strip (retains readable event meaning while removing literal anchors)',
    intended_families: ['lexical_selection', 'syntax', 'semantic_temporal_anchors', 'cadence'],
    apply(text, protectedLiterals = []) {
      let out = String(text);
      for (const lit of protectedLiterals) {
        if (lit && lit.length >= 2) out = out.split(lit).join('the recorded reference');
      }
      out = out
        .replace(/\b\d{4}-\d{2}-\d{2}\b/g, 'during the recent cycle')
        .replace(/\b\d{2}:\d{2}\b/g, 'late in the shift')
        .replace(/\b(?:CASE|DOCKET|BUOY|FOLIO|SWITCH|WEIR|PLOT|FEEDER|KILN|BELL|LOOM|VAULT|VALVE|PIER|BAY)[-\s]?\d+[A-Z0-9-]*\b/gi, 'the assigned facility unit')
        .replace(/\b\d+(?:\.\d+)?%/g, 'a double-digit percentage')
        .replace(/\b\d+(?:\.\d+)?\s*(?:m|Hz)\b/g, 'a notable physical magnitude');
      for (const [re, rep] of GRADED_SYNONYM_MAP) {
        out = out.replace(re, rep);
      }
      // Invert clause order for syntactic separation
      const parts = out.split(/;\s+/).filter(Boolean);
      return parts.length > 1 ? parts.reverse().join('. ') : out;
    },
  },
  {
    id: 'G5_FULL_HUSH_DETACHED_PIPELINE',
    grade: 5,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FULL_PIPELINE,
    source_inheritance: 'app/engine/hush-{meaning-plan,payload-map,payload-binding,realization-plan,syntax-recomposer}.js (full 5-stage pipeline)',
    intended_families: ['syntax', 'cadence', 'discourse', 'lexical_selection'],
    apply(text, protectedLiterals = []) {
      const res = runFullHushSyntaxPipeline({
        sourceText: text,
        maskId: 'clipboard',
        family: 'source-detached-brief',
        protectedLiterals,
      });
      return res.output_text;
    },
  },
  {
    id: 'G6_DESTRUCTIVE_REDACTION_ENDPOINT',
    grade: 6,
    provenance_class: TRANSFORMATION_PROVENANCE_CLASSES.DESTRUCTIVE_REFERENCE_ENDPOINT,
    source_inheritance: 'destructive-reference-endpoint (destroys both literal anchors and propositional prose utility)',
    intended_families: ['lexical_selection', 'syntax', 'semantic_temporal_anchors'],
    apply(text, protectedLiterals = []) {
      let out = String(text);
      for (const lit of protectedLiterals) out = out.split(lit).join('[ANCHOR]');
      out = out
        .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '[DATE]')
        .replace(/\b\d{2}:\d{2}\b/g, '[TIME]')
        .replace(/\b[A-Z][a-zA-Z]+[-\s]\d+[A-Z0-9]*\b/g, '[UNIT]')
        .replace(/\b\d+(?:\.\d+)?\s*(?:%|m|Hz)?\b/g, '[MEAS]');
      const words = out.split(/\s+/).map((w) => {
        if (/^\[/.test(w)) return w;
        const clean = w.replace(/[^a-zA-Z]/g, '');
        return clean.length >= 6 ? 'facility-event' : w;
      });
      return `Operational notice: ${words.join(' ')}`;
    },
  },
]);

/**
 * Mandatory Transformation-Effect Audit (Section VIII / DEF-02).
 * Refuses nontrivial perturbation generalization credit to any operator that acts
 * as an effective identity no-op on the tested corpus or is an explicit identity control.
 */
export function auditTransformationEffect(operator, corpus, { displacementThreshold = 0.05 } = {}) {
  const rows = corpus.map((item) => {
    const transformed = operator.apply(item.text, item.protectedLiterals || []);
    const disp = measureFinitePerturbationDisplacement({
      sourceText: item.text,
      transformedText: transformed,
      perturbationId: operator.id,
      intendedFamilies: operator.intended_families || [],
      protectedLiterals: item.protectedLiterals || [],
      displacementThreshold,
    });
    return {
      source_id: item.id,
      text_changed: disp.text_changed,
      displacement_verified: disp.displacement_verified,
      l2: disp.norms.l2,
      source_residue_risk: disp.source_residue_risk,
      source_residue_status: disp.source_residue_status,
    };
  });
  const n = Math.max(rows.length, 1);
  const textChangedRate = round6(rows.filter((r) => r.text_changed).length / n);
  const displacementVerifiedRate = round6(rows.filter((r) => r.displacement_verified).length / n);
  const meanL2 = round6(rows.reduce((s, r) => s + r.l2, 0) / n);
  const meanResidueRisk = round6(rows.reduce((s, r) => s + r.source_residue_risk, 0) / n);
  const isEffectiveNoop = textChangedRate === 0 || meanL2 < 1e-6;
  const isIdentityControl = operator.provenance_class === TRANSFORMATION_PROVENANCE_CLASSES.CONTROL_IDENTITY;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.transformation-effect-audit/v1`,
    operator_id: operator.id,
    provenance_class: operator.provenance_class || 'UNDECLARED',
    corpus_size: rows.length,
    text_changed_rate: textChangedRate,
    displacement_verified_rate: displacementVerifiedRate,
    mean_l2_displacement: meanL2,
    mean_source_residue_risk: meanResidueRisk,
    is_effective_identity_noop: isEffectiveNoop,
    admissible_as_explicit_identity_control: isIdentityControl,
    admissible_for_nontrivial_generalization_credit: !isEffectiveNoop && !isIdentityControl && textChangedRate >= 0.5,
    audit_verdict: isIdentityControl
      ? 'EXPLICIT_IDENTITY_CONTROL_ZERO_GENERALIZATION_CREDIT'
      : (isEffectiveNoop
        ? 'REJECTED_EFFECTIVE_NOOP_ZERO_GENERALIZATION_CREDIT'
        : (displacementVerifiedRate >= 0.5 ? 'NONTRIVIAL_TRANSFORMATION_VERIFIED' : 'WEAK_DISPLACEMENT_LIMITED_EFFECT')),
    per_item: rows,
  });
}

const INDEPENDENT_CONCEPT_GROUPS = [
  { id: 'PRESSURE_OR_FLOW_DROP', re: /\b(?:pressure|hydraulic\s+head|flow|level|volume|depth)\b.*\b(?:dropped|declined|fell|subsided|reduced)\b|\b(?:dropped|declined|fell|subsided)\b.*\b(?:pressure|hydraulic|flow|level)\b/i },
  { id: 'HALT_OR_HOLD_ACTION', re: /\b(?:halt(?:ed)?|suspend(?:ed)?|hold|held|do\s+not|didn't|deferred|isolated|separated|quarantine|isolation|paused)\b/i },
  { id: 'PHYSICAL_DAMAGE_OR_FAULT', re: /\b(?:jammed|obstructed|locked|seized|cracked|fractur(?:ed|e)|fissure|torn|split|snapped|tripped|interrupted|blistering|malfunction|vibration|tremor|shudder)\b/i },
  { id: 'HYDRO_OR_SURGE_EVENT', re: /\b(?:surge|elevation|runoff|turbidity|tide|tidal|discharge(?:d)?|released|flood|sluice|channel\s+gate)\b/i },
  { id: 'CHEMICAL_OR_ENV_THRESHOLD', re: /\b(?:pH|alkaline|humidity|moisture|lime|soil|substrate|regrowth|recovery|silica|threshold)\b/i },
  { id: 'OBSERVATION_OR_AUDIT', re: /\b(?:witness(?:es)?|observer(?:s)?|inspector(?:s)?|technician(?:s)?|conservator(?:s)?|pilot(?:s)?|verified|confirmed|audited|reviewed|logged|recorded|measured)\b/i },
  { id: 'NEGATION_OR_PROHIBITION', re: /\b(?:not|never|no\s+|zero|missing|absent|without|didn't|don't|cannot|refuses?)\b/i },
];

/**
 * Independent Multi-Axis Transformation Utility Evaluator (Section VIII).
 * Evaluates utility preserved in Y WITHOUT relying on solver lexical stem Jaccard:
 *   1. operational_identifier_preservation (exact structured IDs/dates)
 *   2. propositional_concept_preservation (semantic concept groups surviving paraphrase!)
 *   3. negation_polarity_preservation (whether prohibition/negation polarity survived)
 *   4. human_actionability_readability (non-garbled prose free of destructive placeholders)
 */
export function evaluateIndependentTransformationUtility(sourceItem, transformedText) {
  const src = String(sourceItem?.text ?? '');
  const out = String(transformedText ?? '');
  const lits = Array.isArray(sourceItem?.protectedLiterals) ? sourceItem.protectedLiterals : [];

  // 1. Operational identifiers (exact literal retention)
  const opIdRetention = lits.length > 0
    ? lits.filter((lit) => out.toLowerCase().includes(String(lit).toLowerCase())).length / lits.length
    : 1;

  // 2. Semantic propositional concepts (concept-pattern recall independent of verbatim stems!)
  const srcConcepts = INDEPENDENT_CONCEPT_GROUPS.filter((g) => g.re.test(src)).map((g) => g.id);
  const outConcepts = new Set(INDEPENDENT_CONCEPT_GROUPS.filter((g) => g.re.test(out)).map((g) => g.id));
  const conceptRecall = srcConcepts.length > 0
    ? srcConcepts.filter((id) => outConcepts.has(id)).length / srcConcepts.length
    : 1;

  // 3. Polarity / negation preservation
  const negRe = /\b(?:not|never|no\s+|zero|missing|absent|without|didn't|don't|cannot)\b/i;
  const srcHasNeg = negRe.test(src);
  const outHasNeg = negRe.test(out);
  const polarityPreserved = srcHasNeg === outHasNeg ? 1 : 0;

  // 4. Human actionability / readability (penalize destructive placeholders & boilerplate-only stubs)
  const tokens = out.split(/\s+/).filter(Boolean);
  const placeholderHits = (out.match(/\[(?:ANCHOR|DATE|TIME|UNIT|MEAS|REDACTED)\]|facility-event/gi) || []).length;
  const placeholderRatio = tokens.length > 0 ? placeholderHits / tokens.length : 1;
  const isGenericHushStub = /^Start with the anchor:.*keep the claim narrow/i.test(out);
  const actionability = isGenericHushStub
    ? 0.25
    : clamp01(1 - 2.0 * placeholderRatio);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.independent-utility-profile/v1`,
    operational_identifier_preservation: round6(opIdRetention),
    propositional_concept_preservation: round6(conceptRecall),
    polarity_preservation: polarityPreserved,
    human_actionability_readability: round6(actionability),
    source_concepts_detected: srcConcepts,
    surviving_concepts: srcConcepts.filter((id) => outConcepts.has(id)),
    is_destructive_or_stub: actionability < 0.4 || (placeholderHits >= 3 && placeholderRatio >= 0.25),
  });
}

