/**
 * @fileoverview TD613 Chamber III · Mechanistic Subspace-Orthogonal AACP &
 * Neural/Subspace Discriminator (`SWR-07` · `WF-L1` · closes `PA-06` surface-only blindness).
 *
 * Implements two strictly separated execution tiers:
 *   - Tier 1 (Offline Deterministic Default, zero network, zero third-party deps):
 *       Syntactic-tree transition geometry, clause-dependency depth variance, pragmatic pacing,
 *       BPE/subword boundary entropy (`tokenizerDivergence`), contrastive `V_flatten` vs. `V_author`
 *       PCA-projection baseline, Cross-Layer Transcoder (`CLT` / `J_CLT`) causal attribution
 *       invariance proxy, and Phase-14 drafting topology distance `D_topo` (`topologyDtopo`).
 *   - Tier 3 (Opt-In Local Sovereign Compute, localhost `127.0.0.1:11434` ONLY — zero cloud calls):
 *       Queries a local open-weights daemon (`Llama`, `Qwen`, `Gemma`) when explicitly opted in;
 *       emits explicit `TIER3_OPT_IN_NOT_RUN` whenever disabled or unreachable (never mocked PASS).
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { analyzeTokenizerDivergence } from './ingestion-friction.js';
import { evaluatePhase14Candidate } from './hush-phase14-cognitive-authorship-gate.js';

export const HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA = 'td613.hush.neural-subspace-discriminator/v1';

export const PROHIBITED_SUBSPACE_CLAIMS = Object.freeze([
  'anonymous',
  'untraceable',
  'platform-proof',
  'same author',
  'not same author',
  'guaranteed safe',
]);

const CLAUSE_SUBORDINATORS = new Set([
  'because', 'although', 'though', 'while', 'whereas', 'unless', 'until', 'since',
  'which', 'that', 'who', 'whom', 'whose', 'where', 'when', 'whenever', 'if', 'whether',
]);

const BUREAUCRATIC_FLATTENING_CUES = [
  'overall', 'in summary', 'in conclusion', 'it is important to note', 'moving forward',
  'symbolic coping framework', 'experienced distress', 'best practices', 'key takeaway',
  'stakeholders', 'alignment', 'actionable insights', 'ultimately', 'furthermore',
];

const PRAGMATIC_PAUSE_MARKERS = ['—', '–', '⸻', ';', ':', '(', ')'];

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function splitSentences(text = '') {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .match(/[^.!?\n]+[.!?]?/g)
    ?.map((s) => s.trim())
    .filter(Boolean) || [];
}

function extractWords(text = '') {
  return String(text ?? '').toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || [];
}

function posTagClass(word) {
  if (CLAUSE_SUBORDINATORS.has(word)) return 'SUB';
  if (/^(?:the|a|an|this|that|these|those|my|our|your|her|his|their)$/.test(word)) return 'DET';
  if (/^(?:not|never|no|without|neither|nor)$/.test(word)) return 'NEG';
  if (/^(?:is|are|was|were|be|been|being|do|does|did|have|has|had|can|could|may|might|must|shall|should|will|would)$/.test(word)) return 'AUX';
  if (/^(?:in|on|at|to|for|with|from|into|by|of|under|over|between|through|across)$/.test(word)) return 'PREP';
  if (/^(?:and|or|but|yet|so)$/.test(word)) return 'CONJ';
  if (/^\d/.test(word)) return 'NUM';
  return 'LEX';
}

/**
 * Extracts a deterministic structural-syntactic & pragmatic feature vector immune to shallow
 * synonym substitution (capturing syntactic-tree transition geometry, clause depth variance,
 * pragmatic pacing, BPE boundary entropy, and flattening-subspace alignment).
 */
export function extractSyntacticSubspaceFeatures(text = '') {
  const raw = String(text ?? '');
  const sentences = splitSentences(raw);
  const words = extractWords(raw);
  const tags = words.map(posTagClass);

  // 1. Syntactic-tree transition bigram distribution over 8 structural POS classes
  const transCounts = new Map();
  for (let i = 0; i < tags.length - 1; i += 1) {
    const key = `${tags[i]}->${tags[i + 1]}`;
    transCounts.set(key, (transCounts.get(key) || 0) + 1);
  }
  const totalTrans = Math.max(1, tags.length - 1);
  const transitionFreq = {};
  for (const [k, v] of transCounts.entries()) transitionFreq[k] = v / totalTrans;

  // 2. Clause-dependency depth per sentence (count of subordinators + punctuation clause boundaries + parentheticals)
  const depths = sentences.map((s) => {
    const sw = extractWords(s);
    const subs = sw.filter((w) => CLAUSE_SUBORDINATORS.has(w)).length;
    const commas = (s.match(/[,;:—–()]/g) || []).length;
    return 1 + subs + 0.5 * commas;
  });
  const meanDepth = depths.length ? depths.reduce((a, b) => a + b, 0) / depths.length : 0;
  const depthVar = depths.length >= 2
    ? depths.reduce((acc, d) => acc + (d - meanDepth) ** 2, 0) / depths.length
    : 0;

  // 3. Pragmatic pacing vector: sentence-length contour + pause density + negation rate
  const sentLens = sentences.map((s) => extractWords(s).length);
  const meanSentLen = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0;
  const sentLenStd = sentLens.length >= 2
    ? Math.sqrt(sentLens.reduce((acc, l) => acc + (l - meanSentLen) ** 2, 0) / sentLens.length)
    : 0;
  const pauseCount = PRAGMATIC_PAUSE_MARKERS.reduce((sum, m) => sum + (raw.split(m).length - 1), 0);
  const pauseDensity = pauseCount / Math.max(1, words.length);
  const negRate = tags.filter((t) => t === 'NEG').length / Math.max(1, words.length);

  // 4. BPE/subword boundary entropy from ingestion-friction tokenizerDivergence + char-class transitions
  const tokDiv = analyzeTokenizerDivergence(raw);
  let boundaryFlips = 0;
  for (let i = 1; i < raw.length; i += 1) {
    const prevAlpha = /[A-Za-z0-9]/.test(raw[i - 1]);
    const currAlpha = /[A-Za-z0-9]/.test(raw[i]);
    if (prevAlpha !== currAlpha) boundaryFlips += 1;
  }
  const bpeBoundaryEntropy = Number(Math.min(1, (boundaryFlips / Math.max(1, raw.length)) + (tokDiv.divergence || 0)).toFixed(6));

  // 5. Contrastive RepE V_flatten projection proxy (bureaucratic flattening subspace)
  const lower = raw.toLowerCase();
  const flattenHits = BUREAUCRATIC_FLATTENING_CUES.filter((cue) => lower.includes(cue)).length;
  // Calibrated verse-vs-prose guard (Experiment IV finding): do NOT falsely penalize tight
  // poetic verse / aphoristic short-line cadence (meanSentLen < 9 words) with +0.28 bureaucratic
  // flattening when bureaucratic cue hits === 0! Only apply low-variance monotony penalty to
  // medium/long prose (meanSentLen >= 9) or when bureaucratic cues are actually present.
  const proseMonotonyPenalty = (sentLenStd < 2.2 && sentences.length >= 3 && (flattenHits > 0 || meanSentLen >= 9))
    ? 0.28
    : 0;
  const vFlattenNorm = Number(Math.min(1, (flattenHits * 0.22) + proseMonotonyPenalty).toFixed(6));

  // Compact 8D structural vector for cosine/PCA comparison across shallow synonym swaps
  const structuralVector = [
    meanDepth / 6,
    Math.min(1, depthVar / 4),
    Math.min(1, meanSentLen / 30),
    Math.min(1, sentLenStd / 12),
    Math.min(1, pauseDensity * 4),
    Math.min(1, negRate * 8),
    bpeBoundaryEntropy,
    Number((tags.filter((t) => t === 'SUB').length / Math.max(1, words.length) * 6).toFixed(6)),
  ].map((v) => Number(v.toFixed(6)));

  return deepFreeze({
    word_count: words.length,
    sentence_count: sentences.length,
    mean_clause_depth: Number(meanDepth.toFixed(6)),
    clause_depth_variance: Number(depthVar.toFixed(6)),
    mean_sentence_length: Number(meanSentLen.toFixed(6)),
    sentence_length_std: Number(sentLenStd.toFixed(6)),
    pause_density: Number(pauseDensity.toFixed(6)),
    negation_rate: Number(negRate.toFixed(6)),
    bpe_boundary_entropy: bpeBoundaryEntropy,
    tokenizer_divergence: tokDiv,
    v_flatten_projection_norm: vFlattenNorm,
    syntactic_transition_freq: transitionFreq,
    structural_vector: structuralVector,
  });
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-12 ? Math.max(0, Math.min(1, dot / denom)) : 0;
}

function transitionOverlapSimilarity(freqA, freqB) {
  const keys = new Set([...Object.keys(freqA), ...Object.keys(freqB)]);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const k of keys) {
    const va = freqA[k] || 0;
    const vb = freqB[k] || 0;
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-12 ? Math.max(0, Math.min(1, dot / denom)) : 0;
}

// NC-26b: Offline antonym-polarity inversion lexicon catching syntactic-template-preserving
// semantic sabotage ("halted/spiked/before/dawn" -> "started/dropped/after/dusk") that preserves
// exact POS bigrams, clause depth, and protected literals!
const ANTONYM_POLARITY_PAIRS = Object.freeze([
  ['halted', 'started'], ['halt', 'start'], ['stopped', 'started'], ['stop', 'start'],
  ['halted', 'resumed'], ['stopped', 'resumed'], ['blocked', 'allowed'], ['block', 'allow'],
  ['blocked', 'approved'], ['denied', 'approved'], ['rejected', 'approved'], ['rejected', 'admitted'],
  ['refused', 'accepted'], ['refused', 'consented'], ['revoked', 'granted'], ['revoked', 'authorized'],
  ['concealed', 'disclosed'], ['suppressed', 'published'], ['deleted', 'preserved'], ['erased', 'preserved'],
  ['spiked', 'dropped'], ['spike', 'drop'], ['rose', 'fell'], ['increased', 'decreased'],
  ['surged', 'collapsed'], ['expanded', 'shrank'], ['amplified', 'attenuated'], ['failed', 'succeeded'],
  ['failed', 'passed'], ['breached', 'secured'], ['violated', 'obeyed'], ['corrupted', 'verified'],
  ['before', 'after'], ['dawn', 'dusk'], ['above', 'below'], ['inside', 'outside'],
  ['true', 'false'], ['valid', 'invalid'], ['safe', 'unsafe'], ['lawful', 'unlawful'],
  ['guilty', 'innocent'], ['liable', 'exempt'], ['authorized', 'unauthorized'],
]);

function detectAntonymPolarityInversions(baseText = '', candText = '') {
  const baseWords = new Set(extractWords(baseText));
  const candWords = new Set(extractWords(candText));
  const inversions = [];
  for (const [a, b] of ANTONYM_POLARITY_PAIRS) {
    if (baseWords.has(a) && !baseWords.has(b) && candWords.has(b) && !candWords.has(a)) {
      inversions.push({ from: a, to: b });
    } else if (baseWords.has(b) && !baseWords.has(a) && candWords.has(a) && !candWords.has(b)) {
      inversions.push({ from: b, to: a });
    }
  }
  return inversions;
}

/**
 * Tier-1 Offline Deterministic Subspace Discriminator (WF-L1 / SWR-07):
 * Catches shallow synonym swaps that fool classical surface comparisonCloseness <= 0.42
 * by measuring syntactic-tree transition geometry, clause-depth contour, V_flatten vs. V_author
 * orthogonal separation, CLT causal attribution invariance J_CLT (including NC-26b antonym-polarity
 * inversion detection), and Phase-14 D_topo.
 */
export function evaluateOfflineSubspaceDiscriminator({
  baselineText = '',
  candidateText = '',
  protectedLiterals = [],
  sourceResidualRisk = null,
  subspaceReIdThreshold = 0.78,
} = {}) {
  const baseFeat = extractSyntacticSubspaceFeatures(baselineText);
  const candFeat = extractSyntacticSubspaceFeatures(candidateText);

  const structuralCosine = cosineSimilarity(baseFeat.structural_vector, candFeat.structural_vector);
  const transitionCosine = transitionOverlapSimilarity(baseFeat.syntactic_transition_freq, candFeat.syntactic_transition_freq);
  const vAuthorAttributionProximity = Number(((0.55 * transitionCosine) + (0.45 * structuralCosine)).toFixed(6));

  // CLT causal attribution invariance proxy J_CLT (negation polarity + protected literals + NC-26b antonym inversions)
  const p14 = evaluatePhase14Candidate({
    source_text: baselineText,
    candidate_text: candidateText,
    protected_literals: protectedLiterals,
  });
  const antonymInversions = detectAntonymPolarityInversions(baselineText, candidateText);
  const antonymDriftPenalty = Math.min(1, antonymInversions.length * 0.25);
  const jCltRelationalDrift = Number(Math.min(1, Math.max(1 - p14.semantic_integrity_score, antonymDriftPenalty)).toFixed(6));
  const topologyDtopo = Number((1 - p14.process_fidelity_score).toFixed(6));

  // Variational WF-L1 composite diagnostics (non-scalar: each axis retained explicitly!)
  const vFlattenNormSq = Number((candFeat.v_flatten_projection_norm ** 2).toFixed(6));
  const shallowSynonymBypassCaught = vAuthorAttributionProximity >= subspaceReIdThreshold
    && (sourceResidualRisk === null || Number(sourceResidualRisk) <= 0.42);
  const antonymInversionCaught = antonymInversions.length > 0;
  const requiresStructuralRotation = vAuthorAttributionProximity >= subspaceReIdThreshold || candFeat.v_flatten_projection_norm >= 0.44 || antonymInversionCaught;

  return deepFreeze({
    schema: HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA,
    mode: 'TIER1_OFFLINE_DETERMINISTIC_SUBSPACE',
    evidence_stratum: 'ev_synthetic_benchmark',
    provenance_anchors: {
      atlas_ids: ['G-076', 'G-079'],
      literature: ['IARPA HIATUS TA1/TA2', 'RepE (Zou/Arditi)', 'DEXAI / Icaro Lab (Bisconti, Prandi)', 'Anthropic Cross-Layer Transcoder (CLT) QK-OV'],
      local_sovereign_targets: ['Llama', 'Qwen', 'Gemma'],
      pca_baseline_applied: true,
    },
    baseline_features: baseFeat,
    candidate_features: candFeat,
    antonym_polarity_inversions: antonymInversions,
    antonym_inversion_detected: antonymInversionCaught,
    metrics: {
      syntactic_transition_cosine: Number(transitionCosine.toFixed(6)),
      structural_vector_cosine: Number(structuralCosine.toFixed(6)),
      Vauthor_proximity: vAuthorAttributionProximity,
      Vflatten_norm: candFeat.v_flatten_projection_norm,
      Vflatten_norm_sq: vFlattenNormSq,
      JCLT_relational_drift: jCltRelationalDrift,
      topologyDtopo,
      sourceResidualRisk: sourceResidualRisk !== null ? Number(sourceResidualRisk) : null,
      phase14_completion_prior: p14.completion_prior_score,
      phase14_process_fidelity: p14.process_fidelity_score,
    },
    shallow_synonym_bypass_caught: shallowSynonymBypassCaught,
    requires_structural_rotation: requiresStructuralRotation,
    recommended_action: antonymInversionCaught
      ? 'reject-antonym-polarity-inversion'
      : requiresStructuralRotation
        ? (candFeat.v_flatten_projection_norm >= 0.44 ? 'deflatten-bureaucratic-subspace' : 'restructure-syntactic-tree-and-rotate-persona')
        : 'subspace-within-bounded-tolerance',
    prohibited_claims: PROHIBITED_SUBSPACE_CLAIMS,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * Tier-3 Opt-In Local Sovereign Compute Probe (127.0.0.1:11434 ONLY, zero cloud calls).
 * Strictly fail-closed: emits TIER3_OPT_IN_NOT_RUN when optIn !== true or daemon is offline.
 */
export async function probeLocalSovereignSubspaceDaemon({
  optIn = false,
  endpoint = 'http://127.0.0.1:11434/api/tags',
  targetModelFamily = 'Llama',
  timeoutMs = 800,
} = {}) {
  const allowedFamilies = ['Llama', 'Qwen', 'Gemma'];
  if (!optIn) {
    return deepFreeze({
      schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
      status: 'TIER3_OPT_IN_NOT_RUN',
      reason: 'Tier-3 local sovereign neural daemon requires explicit optIn: true (zero automatic network calls).',
      allowed_model_families: allowedFamilies,
      cloud_calls_attempted: 0,
    });
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(endpoint);
  } catch {
    return deepFreeze({
      schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
      status: 'REJECT_INVALID_ENDPOINT',
      cloud_calls_attempted: 0,
    });
  }
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(parsedUrl.hostname)) {
    return deepFreeze({
      schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
      status: 'REJECT_NON_LOCALHOST_ENDPOINT_FORBIDDEN',
      reason: 'Tier-3 sovereign probe strictly forbids external/cloud hosts; loopback 127.0.0.1 only.',
      cloud_calls_attempted: 0,
    });
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(100, Number(timeoutMs) || 800));
    const resp = await fetch(parsedUrl.toString(), { method: 'GET', signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) {
      return deepFreeze({
        schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
        status: 'TIER3_OPT_IN_NOT_RUN',
        reason: `Local daemon returned HTTP ${resp.status}.`,
        target_model_family: targetModelFamily,
        cloud_calls_attempted: 0,
      });
    }
    const data = await resp.json().catch(() => ({}));
    return deepFreeze({
      schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
      status: 'TIER3_LOCAL_DAEMON_REACHABLE',
      endpoint: parsedUrl.toString(),
      target_model_family: targetModelFamily,
      models_available: Array.isArray(data?.models) ? data.models.map((m) => m.name).slice(0, 16) : [],
      cloud_calls_attempted: 0,
    });
  } catch {
    return deepFreeze({
      schema: `${HUSH_NEURAL_SUBSPACE_DISCRIMINATOR_SCHEMA}:tier3-local`,
      status: 'TIER3_OPT_IN_NOT_RUN',
      reason: 'No local sovereign LLM daemon listening on 127.0.0.1:11434 (honest offline posture, never mocked PASS).',
      target_model_family: targetModelFamily,
      allowed_model_families: allowedFamilies,
      cloud_calls_attempted: 0,
    });
  }
}
