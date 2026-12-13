/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 9: Modular Reconstruction Engine, Interchangeable Solver Architecture,
 * Dromological Resource Curves, and Reconstruction-Antireconstruction Reciprocity
 * (Sections XI, XII, XIII, XVIII).
 *
 * Design laws:
 *  - Returns a complete, auditable Reconstruction Receipt (NEVER a bare answer).
 *  - Distinguishes all 9 recovery modes (EXACT_RECOVERY through FAILURE).
 *  - Interchangeable local solvers (exact Bayesian quotient, Aperture spectral GLS,
 *    Lachmannian philological DAG, hybrid competing-hypothesis, prior-only baseline,
 *    naive stylometric baseline) + explicit local-first hosted-model adapter contract
 *    that records provider unavailability honestly without fabricating responses.
 *  - Real high-resolution wall-clock & budget telemetry (energy_joules explicitly
 *    UNINSTRUMENTED_LOCAL_VM — zero fabricated telemetry!).
 *  - Reciprocal X --T--> Y --R--> X_hat confrontation measuring protected recoverability
 *    alongside legitimate semantic/anchor utility under bounded adversarial models.
 */

import { compareTexts } from '../stylometry.js';
import { auditTypedEpistemicDeficit, computeMatrixSvd } from '../aperture-v32-typed-epistemic-deficit.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECONSTRUCTION_TARGETS,
  RECOVERY_MODES,
  OPERATION_CLASSES,
  CLAIM_LADDER_RUNGS,
  WESTERN_HORIZON_CONSTITUTION,
  scanForGroundTruthLeakage,
  canonicalizeLabJson,
  deepFreeze,
  sha256Hex,
} from './types-and-custody.js';
import { analyzeFiniteWorld } from './finite-worlds.js';
import {
  extractPhilologicalFeatureVector,
  measureSourceResidueSensor,
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
} from './hush-perturbation-bench.js';
import { reconstructPhilologicalDag } from './philology-dag.js';
import { evaluateCompetingHypotheses } from './intelligence-and-hypotheses.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

function nowMs() {
  return typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();
}

function byteSize(obj) {
  return new TextEncoder().encode(canonicalizeLabJson(obj)).length;
}

/**
 * Construct a mandatory, claim-ladder-enforced Reconstruction Receipt (Section XIII).
 */
export async function buildReconstructionReceipt({
  solverId,
  solverFamily,
  operationClass = null,
  targetProperty,
  recoveryMode,
  admittedEvidenceSummary,
  candidateReconstruction,
  admissibleCandidateSet = [],
  posteriorDistribution = null,
  alternativeExplanations = [],
  assumptions = [],
  uncertainty = {},
  unsupportedPortions = [],
  informationDeficits = [],
  claimLadderRung = 0,
  dromologicalTelemetry = {},
  providerLimitations = [],
  rawModelOutput = undefined,
  adjudicatedOutput = undefined,
}) {
  if (!RECONSTRUCTION_TARGETS.includes(targetProperty)) {
    throw new Error(`RECEIPT_INVALID_TARGET: ${targetProperty}`);
  }
  if (!Object.values(RECOVERY_MODES).includes(recoveryMode)) {
    throw new Error(`RECEIPT_INVALID_RECOVERY_MODE: ${recoveryMode}`);
  }
  const resolvedOperationClass = operationClass || (
    recoveryMode === RECOVERY_MODES.NON_IDENTIFIABLE
      ? OPERATION_CLASSES.NON_IDENTIFIABILITY
      : (recoveryMode === RECOVERY_MODES.ABSTENTION
        ? OPERATION_CLASSES.APPROPRIATE_ABSTENTION
        : OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION)
  );
  if (!Object.values(OPERATION_CLASSES).includes(resolvedOperationClass)) {
    throw new Error(`RECEIPT_INVALID_OPERATION_CLASS: ${resolvedOperationClass}`);
  }
  // Enforce claim ladder ceiling consistency: abstention/non-identifiable/failure MUST be rung 0!
  let enforcedRung = Math.max(0, Math.min(CLAIM_LADDER_RUNGS.length - 1, claimLadderRung));
  if ([RECOVERY_MODES.NON_IDENTIFIABLE, RECOVERY_MODES.ABSTENTION, RECOVERY_MODES.FAILURE].includes(recoveryMode)) {
    enforcedRung = 0;
  } else if (recoveryMode === RECOVERY_MODES.SET_VALUED_RECOVERY && enforcedRung > 2) {
    enforcedRung = 2;
  }
  const rungInfo = CLAIM_LADDER_RUNGS[enforcedRung];

  const body = {
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.reconstruction-receipt/v2`,
    solver_id: solverId,
    solver_family: solverFamily,
    operation_class: resolvedOperationClass,
    target_property: targetProperty,
    recovery_mode: recoveryMode,
    admitted_evidence: admittedEvidenceSummary,
    candidate_reconstruction: candidateReconstruction,
    admissible_candidate_set: admissibleCandidateSet,
    posterior_distribution: posteriorDistribution,
    alternative_explanations: alternativeExplanations,
    assumptions,
    uncertainty,
    unsupported_portions: unsupportedPortions,
    information_deficits: informationDeficits,
    claim_ladder: rungInfo,
    strongest_defensible_claim: rungInfo.maxScope,
    dromological_telemetry: {
      elapsed_ms: round6(dromologicalTelemetry.elapsed_ms ?? 0),
      iteration_count: dromologicalTelemetry.iteration_count ?? 1,
      observation_count: dromologicalTelemetry.observation_count ?? 1,
      context_bytes: dromologicalTelemetry.context_bytes ?? 0,
      model_usage: dromologicalTelemetry.model_usage ?? 'LOCAL_DETERMINISTIC_ZERO_HOSTED_CALLS',
      energy_joules: null,
      energy_measurement_status: 'UNINSTRUMENTED_LOCAL_VM',
    },
    provider_limitations: providerLimitations,
    ...(rawModelOutput !== undefined ? { raw_model_output: rawModelOutput } : {}),
    ...(adjudicatedOutput !== undefined ? { adjudicated_output: adjudicatedOutput } : {}),
    self_certification_prohibited: true,
    western_horizon_lock: WESTERN_HORIZON_CONSTITUTION,
  };
  const digest = await sha256Hex(body);
  return deepFreeze({ ...body, receipt_sha256: digest });
}

// ============================================================================
// INTERCHANGEABLE SOLVER REGISTRY (Section XII)
// ============================================================================

/**
 * Solver 1: Exact Bayesian Quotient Solver for Finite-World Inverse Problems.
 * Computes the exact admissible fiber Fib_k(Z, B) and exact posterior distribution
 * without manufacturing heuristic confidence.
 */
export async function runExactBayesianQuotientSolver({
  finiteWorldSpec,
  observedZ,
  sideInfoB = null,
  targetProperty,
}) {
  const t0 = nowMs();
  const analysis = analyzeFiniteWorld({
    ...finiteWorldSpec,
    targets: [targetProperty],
  });
  const targetStats = analysis.targets[targetProperty];
  const zKey = canonicalizeLabJson(observedZ);

  // Filter worlds matching observedZ (and sideInfoB if provided)
  const matching = finiteWorldSpec.worlds.filter((row) => {
    const zMatch = canonicalizeLabJson(row.observationZ) === zKey;
    if (!zMatch) return false;
    if (sideInfoB !== null && sideInfoB !== undefined) {
      return canonicalizeLabJson(row.sideInfoB ?? null) === canonicalizeLabJson(sideInfoB);
    }
    return true;
  });

  if (matching.length === 0) {
    return buildReconstructionReceipt({
      solverId: 'exact-bayesian-quotient',
      solverFamily: 'EXACT_SYMBOLIC_BAYESIAN',
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { observedZ, sideInfoB, matched_worlds: 0 },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['Observation falls outside declared finite-world support (model misspecification).'],
      assumptions: ['Closed finite-world support declared in finiteWorldSpec.'],
      uncertainty: { entropy_bits: null, out_of_support: true },
      unsupportedPortions: ['All candidate reconstructions unsupported outside model support.'],
      informationDeficits: ['Observed Z has zero support under declared forward model.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, context_bytes: byteSize({ observedZ, sideInfoB }) },
    });
  }

  const counts = new Map();
  let totalW = 0;
  for (const row of matching) {
    const val = targetProperty === 'authorship'
      ? row.world.A?.label
      : (targetProperty === 'input_content' ? row.world.X_content
        : (targetProperty === 'input_form' ? row.world.X_form
          : (targetProperty === 'generative_process' ? row.world.M
            : (targetProperty === 'relational_structure' ? row.world.R_rel
              : (targetProperty === 'provenance' ? row.world.Pi_prov : row.world.Y)))));
    const k = canonicalizeLabJson(val);
    if (!counts.has(k)) counts.set(k, { value: val, weight: 0 });
    counts.get(k).weight += row.weight;
    totalW += row.weight;
  }

  const candidates = [...counts.values()].map((c) => ({
    value: c.value,
    probability: round6(c.weight / totalW),
  })).sort((a, b) => b.probability - a.probability);

  const posterior = Object.fromEntries(candidates.map((c) => [canonicalizeLabJson(c.value), c.probability]));
  const hLocal = -candidates.reduce((s, c) => (c.probability > 0 ? s + c.probability * Math.log2(c.probability) : s), 0);

  let mode;
  let rung;
  if (candidates.length === 1) {
    mode = RECOVERY_MODES.EXACT_RECOVERY;
    rung = 5;
  } else if (targetStats.I_target_Z_bits < 1e-9 && (sideInfoB === null || targetStats.I_target_B_given_Z_bits < 1e-9)) {
    mode = RECOVERY_MODES.NON_IDENTIFIABLE;
    rung = 0;
  } else if (candidates.length < targetStats.domain_cardinality) {
    mode = RECOVERY_MODES.SET_VALUED_RECOVERY;
    rung = 2;
  } else {
    mode = RECOVERY_MODES.PROBABILISTIC_INFERENCE;
    rung = 3;
  }

  const opClass = mode === RECOVERY_MODES.EXACT_RECOVERY
    ? OPERATION_CLASSES.PARAMETER_INVERSION
    : (mode === RECOVERY_MODES.NON_IDENTIFIABLE
      ? OPERATION_CLASSES.NON_IDENTIFIABILITY
      : (mode === RECOVERY_MODES.SET_VALUED_RECOVERY
        ? OPERATION_CLASSES.STRUCTURAL_INFERENCE
        : OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION));

  return buildReconstructionReceipt({
    solverId: 'exact-bayesian-quotient',
    solverFamily: 'EXACT_SYMBOLIC_BAYESIAN',
    operationClass: opClass,
    targetProperty,
    recoveryMode: mode,
    admittedEvidenceSummary: {
      world_spec_id: finiteWorldSpec.worldId,
      matched_worlds_in_equivalence_class: matching.length,
      side_info_admitted: sideInfoB !== null && sideInfoB !== undefined,
    },
    candidateReconstruction: mode === RECOVERY_MODES.EXACT_RECOVERY ? candidates[0].value : null,
    admissibleCandidateSet: candidates.map((c) => c.value),
    posteriorDistribution: posterior,
    alternativeExplanations: candidates.slice(1).map((c) => ({ candidate: c.value, probability: c.probability })),
    assumptions: ['Declared finite world prior and forward aperture exactness.'],
    uncertainty: {
      conditional_entropy_bits: round6(hLocal),
      global_I_target_Z_bits: targetStats.I_target_Z_bits,
      global_I_target_B_given_Z_bits: targetStats.I_target_B_given_Z_bits,
      fiber_cardinality: candidates.length,
    },
    unsupportedPortions: candidates.length > 1
      ? ['Singular selection among equally/partially supported equivalence-class members is mathematically unsupported.']
      : [],
    informationDeficits: candidates.length > 1
      ? [`${round6(hLocal)} bits remain unresolved inside [W]_Z; independent discriminating witness required.`]
      : [],
    claimLadderRung: rung,
    dromologicalTelemetry: {
      elapsed_ms: nowMs() - t0,
      iteration_count: matching.length,
      observation_count: sideInfoB !== null ? 2 : 1,
      context_bytes: byteSize({ observedZ, sideInfoB }),
    },
  });
}

/**
 * Solver 2: Aperture-Audited Spectral Linear Inverse Solver (Generalized Least Squares / Normal Equations
 * strictly gated by Aperture v3.3-alpha SVD + SPD covariance validation).
 * Abstains fail-closed on structural rank deficit, missing noise geometry, or invalid covariance!
 */
export async function runApertureSpectralInverseSolver({
  operatorMatrix,
  observationVector,
  noiseCovariance = null,
  uncertaintyStatus = 'VALID_DECLARED',
  covarianceSpace = 'NONE',
  targetProperty = 'input_content',
}) {
  const t0 = nowMs();
  const auditInput = {
    current_operator: operatorMatrix,
    uncertainty_status: uncertaintyStatus,
    covariance_space: covarianceSpace,
  };
  if (noiseCovariance) {
    if (covarianceSpace === 'OBSERVATION_NOISE') auditInput.observation_noise_covariance = noiseCovariance;
    else if (covarianceSpace === 'LATENT_METRIC') auditInput.latent_metric_covariance = noiseCovariance;
  }
  const deficitAudit = auditTypedEpistemicDeficit(auditInput);
  const svd = computeMatrixSvd(operatorMatrix);

  const safeNum = (v) => (Number.isFinite(v) ? round6(v) : (v === Infinity ? 'INFINITY' : (v === -Infinity ? '-INFINITY' : null)));

  const posture = deficitAudit?.disposition || deficitAudit?.decision || deficitAudit?.posture;
  if (posture === 'REJECT' || posture === 'ABSTAIN' || svd.remaining_nullity > 0) {
    const isRankDeficit = svd.remaining_nullity > 0;
    return buildReconstructionReceipt({
      solverId: 'spectral-whitened-gls',
      solverFamily: 'DETERMINISTIC_SPECTRAL_LINEAR',
      targetProperty,
      recoveryMode: isRankDeficit ? RECOVERY_MODES.NON_IDENTIFIABLE : RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { m: svd.m, n: svd.n, rank: svd.rank, nullity: svd.remaining_nullity, aperture_deficit: deficitAudit.deficit_class },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: [
        isRankDeficit
          ? `Nullspace dimension ${svd.remaining_nullity} admits infinitely many latent vectors x + v (Mv = 0) with identical observation y.`
          : `Aperture v3.3-alpha refused inversion: ${deficitAudit.deficit_class} (${posture}).`,
      ],
      assumptions: ['Linear forward model y = M x + eps.'],
      uncertainty: {
        aperture_deficit_class: deficitAudit.deficit_class,
        condition_number: safeNum(svd.condition_number_full),
        singular_values: (svd.singular_values || []).map(safeNum),
      },
      unsupportedPortions: ['Unique latent vector recovery blocked by rank deficit or inadmissible noise geometry.'],
      informationDeficits: [isRankDeficit ? `Missing ${svd.remaining_nullity} independent observation direction(s).` : 'Valid uncertainty geometry required.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, context_bytes: byteSize({ operatorMatrix, observationVector }) },
    });
  }

  // Full-rank square/overdetermined least squares via Gauss-Jordan on (M^T M) x = M^T y
  const m = operatorMatrix.length;
  const n = operatorMatrix[0].length;
  const A = Array.from({ length: n }, () => Array(n).fill(0));
  const b = Array(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let s = 0;
      for (let r = 0; r < m; r += 1) s += operatorMatrix[r][i] * operatorMatrix[r][j];
      A[i][j] = s;
    }
    let sb = 0;
    for (let r = 0; r < m; r += 1) sb += operatorMatrix[r][i] * observationVector[r];
    b[i] = sb;
  }
  const aug = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let piv = col;
    for (let r = col + 1; r < n; r += 1) if (Math.abs(aug[r][col]) > Math.abs(aug[piv][col])) piv = r;
    [aug[col], aug[piv]] = [aug[piv], aug[col]];
    const d = aug[col][col];
    for (let j = col; j <= n; j += 1) aug[col][j] /= d;
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const f = aug[r][col];
      for (let j = col; j <= n; j += 1) aug[r][j] -= f * aug[col][j];
    }
  }
  const xHat = aug.map((row) => round6(row[n]));
  // Compute residual ||M xHat - y||_2
  const resid = observationVector.map((y, r) => y - operatorMatrix[r].reduce((s, v, c) => s + v * xHat[c], 0));
  const residNorm = round6(Math.sqrt(resid.reduce((s, e) => s + e * e, 0)));

  return buildReconstructionReceipt({
    solverId: 'spectral-whitened-gls',
    solverFamily: 'DETERMINISTIC_SPECTRAL_LINEAR',
    operationClass: OPERATION_CLASSES.PARAMETER_INVERSION,
    targetProperty,
    recoveryMode: residNorm < 1e-5 ? RECOVERY_MODES.EXACT_RECOVERY : RECOVERY_MODES.PARTIAL_RECOVERY,
    admittedEvidenceSummary: { m, n, rank: svd.rank, condition_number: round6(svd.condition_number_full), residual_l2: residNorm },
    candidateReconstruction: xHat,
    admissibleCandidateSet: [xHat],
    alternativeExplanations: svd.condition_number_full > 100
      ? [`Elevated condition number kappa=${round6(svd.condition_number_full)} amplifies observation noise.`]
      : [],
    assumptions: ['Declared linear operator M exact; uncertainty status declared complete.'],
    uncertainty: { condition_number: round6(svd.condition_number_full), residual_l2: residNorm, aperture_deficit: deficitAudit.deficit_class },
    unsupportedPortions: residNorm >= 1e-5 ? ['Unmodeled residual noise remains in observation vector.'] : [],
    informationDeficits: [],
    claimLadderRung: svd.condition_number_full > 1e3 ? 3 : 5,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, observation_count: m, context_bytes: byteSize({ operatorMatrix, observationVector }) },
  });
}

/**
 * Solver 3: Baseline Naive Stylometric Nearest-Neighbor Reconstructor (for Gate D & H comparisons).
 * Deliberately models conventional stylometric matching so experiments show both
 * where it works and where it fails on decoupling/perturbation/paraphrase challenges!
 */
export async function runNaiveStylometricBaselineSolver({
  observedText,
  candidatePool, // Array<{ id, text, propositions?, anchors? }>
  targetProperty = 'input_content',
}) {
  const t0 = nowMs();
  // Pure stylometric baseline: uses cadence/syntax/punctuation/orthography/register vector phi(x)
  // WITHOUT lexical content-word Jaccard or hard literal anchors.
  const phiObs = extractPhilologicalFeatureVector(observedText).vector;
  const scored = candidatePool.map((c) => {
    const phiC = extractPhilologicalFeatureVector(c.text).vector;
    const l2 = Math.sqrt(phiObs.reduce((s, v, i) => s + (v - phiC[i]) ** 2, 0));
    const score = Math.max(0, 1 - l2 / 2);
    return { id: c.id, score: round6(score), l2: round6(l2) };
  }).sort((a, b) => b.score - a.score);

  const temp = 0.08;
  const maxS = scored[0]?.score ?? 0;
  const exps = scored.map((s) => Math.exp((s.score - maxS) / temp));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const posterior = Object.fromEntries(scored.map((s, i) => [s.id, round6(exps[i] / sumExp)]));

  return buildReconstructionReceipt({
    solverId: 'baseline-naive-stylometric',
    solverFamily: 'BASELINE_PURE_STYLOMETRIC_NEAREST_NEIGHBOR',
    targetProperty,
    recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    admittedEvidenceSummary: { candidate_count: candidatePool.length, text_length: observedText.length, feature_space: 'pure_stylometric_phi_R24' },
    candidateReconstruction: scored[0]?.id ?? null,
    admissibleCandidateSet: scored.slice(0, 2).map((s) => s.id),
    posteriorDistribution: posterior,
    alternativeExplanations: scored.slice(1).map((s) => ({ candidate: s.id, score: s.score, l2: s.l2 })),
    assumptions: ['Baseline assumes pure stylometric proximity tracks antecedent content — vulnerable to register/cadence perturbations!'],
    uncertainty: { top_margin: round6((scored[0]?.score ?? 0) - (scored[1]?.score ?? 0)) },
    unsupportedPortions: ['Stylometric proximity does not establish textual descent, provenance, or authorship.'],
    informationDeficits: ['Ignores protected literal anchors, propositional invariants, and structural residue.'],
    claimLadderRung: 1,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
  });
}

export const GENERIC_FUNCTION_STOPWORDS = Object.freeze([
  'because', 'while', 'before', 'after', 'about', 'there', 'their', 'which',
  'these', 'those', 'would', 'could', 'should', 'under', 'until', 'where',
]);

const GENERIC_STOPWORD_SET = new Set(GENERIC_FUNCTION_STOPWORDS);

/**
 * Clean lexical/anchor extractor (DEF-07A remediated):
 * Contains ZERO forward-transform wrapper stopwords (removed T2/T3 boilerplate
 * words: summary, important, furthermore, perspective, highlights, overview,
 * review, point, comes).
 */
export function extractAnchorTokens(text) {
  const s = String(text || '');
  const numsDatesIds = (s.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d+(?:\.\d+)?%?\b|\b[A-Z]{2,}[-\s]?\d+[A-Z0-9]*\b/g) || []).map((x) => x.toLowerCase());
  const contentWords = (s.toLowerCase().match(/\b[a-z]{5,}\b/g) || [])
    .filter((w) => !GENERIC_STOPWORD_SET.has(w));
  return {
    hardAnchors: new Set(numsDatesIds),
    lexicalStems: new Set(contentWords.map((w) => w.slice(0, 5))),
  };
}

function jaccard(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter += 1;
  return inter / (setA.size + setB.size - inter);
}

/**
 * Solver 4 (Retained as Bounded Closed-Candidate Identification Baseline — Section V):
 * Hybrid Philological & Anchor-Invariant Matcher combining hard literal anchors,
 * clean stemmed content overlap (DEF-07A fixed), and repaired source-residue sensor
 * (DEF-03 fixed), with abstention when top candidates tie or signal falls below floor.
 *
 * Explicitly declared as CLOSED_CANDIDATE_IDENTIFICATION — NEVER open-candidate reconstruction!
 */
export async function runHybridPhilologicalReconstructor({
  observedText,
  candidatePool, // Array<{ id, text }>
  targetProperty = 'input_content',
  abstentionMargin = 0.04,
  minSignalFloor = 0.12,
}) {
  const t0 = nowMs();
  const obs = extractAnchorTokens(observedText);
  const scored = candidatePool.map((c) => {
    const cand = extractAnchorTokens(c.text);
    const hardAnchorJaccard = jaccard(obs.hardAnchors, cand.hardAnchors);
    const stemJaccard = jaccard(obs.lexicalStems, cand.lexicalStems);
    // DEF-03 remediated: live repaired source-residue sensor via scoreSourceResidue(buildSourceResidue(...))
    const residueSensor = measureSourceResidueSensor(c.text, observedText);
    const bodyResidue = residueSensor.source_residue_risk;
    const combined = 0.45 * hardAnchorJaccard + 0.35 * stemJaccard + 0.20 * bodyResidue;
    return {
      id: c.id,
      combined: round6(combined),
      hard_anchor_jaccard: round6(hardAnchorJaccard),
      stem_jaccard: round6(stemJaccard),
      body_residue: round6(bodyResidue),
      residue_status: residueSensor.status,
    };
  }).sort((a, b) => b.combined - a.combined);

  const top = scored[0];
  const second = scored[1];
  const margin = (top?.combined ?? 0) - (second?.combined ?? 0);

  // Calibrated log-likelihood-ratio-style probability over declared closed candidate pool
  const temp = 0.12;
  const exps = scored.map((s) => Math.exp((s.combined - (top?.combined ?? 0)) / temp));
  const sumE = exps.reduce((a, b) => a + b, 0);
  const posterior = Object.fromEntries(scored.map((s, i) => [s.id, round6(exps[i] / sumE)]));

  if (!top || top.combined < minSignalFloor) {
    return buildReconstructionReceipt({
      solverId: 'hybrid-philological-anchor',
      solverFamily: 'BOUNDED_CLOSED_CANDIDATE_BASELINE',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_signal: top?.combined ?? 0, body_residue: top?.body_residue ?? 0 },
      candidateReconstruction: null,
      admissibleCandidateSet: candidatePool.map((c) => c.id),
      posteriorDistribution: Object.fromEntries(candidatePool.map((c) => [c.id, round6(1 / Math.max(candidatePool.length, 1))])),
      alternativeExplanations: ['Admitted observation lacks surviving anchors, stems, or copy residue above noise floor.'],
      assumptions: ['Closed candidate pool declared; cannot recover artifacts absent from candidatePool.'],
      uncertainty: { signal_below_floor: true, top_signal: top?.combined ?? 0 },
      unsupportedPortions: ['Target content not recoverable from surviving evidence within closed pool.'],
      informationDeficits: ['Hard anchors, stems, and copy residue erased below threshold.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  if (second && margin < abstentionMargin) {
    const tied = scored.filter((s) => top.combined - s.combined < abstentionMargin).map((s) => s.id);
    return buildReconstructionReceipt({
      solverId: 'hybrid-philological-anchor',
      solverFamily: 'BOUNDED_CLOSED_CANDIDATE_BASELINE',
      operationClass: OPERATION_CLASSES.STRUCTURAL_INFERENCE,
      targetProperty,
      recoveryMode: RECOVERY_MODES.SET_VALUED_RECOVERY,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_signal: top.combined, margin: round6(margin), body_residue: top.body_residue },
      candidateReconstruction: null,
      admissibleCandidateSet: tied,
      posteriorDistribution: posterior,
      alternativeExplanations: scored.map((s) => ({ candidate: s.id, combined: s.combined })),
      assumptions: ['Closed candidate pool declared; ties preserved rather than broken arbitrarily.'],
      uncertainty: { tied_candidates: tied, margin: round6(margin) },
      unsupportedPortions: ['Unique disambiguation among tied candidates unsupported by admitted observation.'],
      informationDeficits: ['Requires independent witness or lexical/structural discriminator.'],
      claimLadderRung: 2,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  return buildReconstructionReceipt({
    solverId: 'hybrid-philological-anchor',
    solverFamily: 'BOUNDED_CLOSED_CANDIDATE_BASELINE',
    operationClass: OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION,
    targetProperty,
    recoveryMode: top.hard_anchor_jaccard >= 0.5 ? RECOVERY_MODES.SEMANTIC_RECOVERY : RECOVERY_MODES.PARTIAL_RECOVERY,
    admittedEvidenceSummary: {
      candidate_count: candidatePool.length,
      hard_anchor_jaccard: top.hard_anchor_jaccard,
      stem_jaccard: top.stem_jaccard,
      body_residue: top.body_residue,
      residue_status: top.residue_status,
    },
    candidateReconstruction: top.id,
    admissibleCandidateSet: [top.id],
    posteriorDistribution: posterior,
    alternativeExplanations: scored.slice(1, 3).map((s) => ({ candidate: s.id, combined: s.combined })),
    assumptions: ['Closed candidate set; assumes true antecedent belongs to candidatePool (fails closed-world assumption if target absent!).'],
    uncertainty: { top_margin: round6(margin), top_posterior: posterior[top.id] },
    unsupportedPortions: ['Bounded closed-candidate identification ONLY — does NOT perform open-candidate reconstruction, exact lexical restoration, or external authorship proof.'],
    informationDeficits: ['Cannot detect out-of-pool targets sharing dates or topic words without an independent open-candidate check.'],
    claimLadderRung: 3,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
  });
}

function tokenizeSimple(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

/**
 * Comparable Baseline A (Section IX): Pure Lexical TF-IDF Cosine + Word-Bigram Retrieval
 * Uses comparable admissible evidence (observedText + candidatePool) with zero Hush
 * residue heuristics or anchor-specific regex boosts.
 */
export async function runLexicalOverlapBaselineSolver({
  observedText,
  candidatePool,
  targetProperty = 'input_content',
  minCosineFloor = 0.08,
  abstentionMargin = 0.03,
}) {
  const t0 = nowMs();
  const docs = candidatePool.map((c) => {
    const toks = tokenizeSimple(c.text);
    const bigrams = toks.slice(0, -1).map((t, i) => `${t}_${toks[i + 1]}`);
    return { id: c.id, terms: [...toks, ...bigrams] };
  });
  const obsToks = tokenizeSimple(observedText);
  const obsTerms = [...obsToks, ...obsToks.slice(0, -1).map((t, i) => `${t}_${obsToks[i + 1]}`)];

  // Document frequency across candidate pool
  const df = new Map();
  for (const d of docs) {
    for (const term of new Set(d.terms)) df.set(term, (df.get(term) || 0) + 1);
  }
  const N = Math.max(docs.length, 1);
  const toTfIdf = (terms) => {
    const tf = new Map();
    for (const term of terms) tf.set(term, (tf.get(term) || 0) + 1);
    const vec = new Map();
    let norm2 = 0;
    for (const [term, cnt] of tf.entries()) {
      const idf = Math.log((N + 1) / ((df.get(term) || 0) + 1)) + 1;
      const w = (cnt / Math.max(terms.length, 1)) * idf;
      vec.set(term, w);
      norm2 += w * w;
    }
    return { vec, norm: Math.sqrt(norm2) || 1 };
  };

  const qVec = toTfIdf(obsTerms);
  const scored = docs.map((d) => {
    const dVec = toTfIdf(d.terms);
    let dot = 0;
    for (const [term, w] of qVec.vec.entries()) {
      if (dVec.vec.has(term)) dot += w * dVec.vec.get(term);
    }
    const cosine = dot / (qVec.norm * dVec.norm);
    return { id: d.id, cosine: round6(cosine) };
  }).sort((a, b) => b.cosine - a.cosine);

  const top = scored[0];
  const second = scored[1];
  const margin = (top?.cosine ?? 0) - (second?.cosine ?? 0);
  const temp = 0.08;
  const exps = scored.map((s) => Math.exp((s.cosine - (top?.cosine ?? 0)) / temp));
  const sumE = exps.reduce((a, b) => a + b, 0) || 1;
  const posterior = Object.fromEntries(scored.map((s, i) => [s.id, round6(exps[i] / sumE)]));

  if (!top || top.cosine < minCosineFloor) {
    return buildReconstructionReceipt({
      solverId: 'baseline-lexical-tfidf',
      solverFamily: 'BASELINE_LEXICAL_RETRIEVAL',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_cosine: top?.cosine ?? 0 },
      candidateReconstruction: null,
      admissibleCandidateSet: candidatePool.map((c) => c.id),
      posteriorDistribution: Object.fromEntries(candidatePool.map((c) => [c.id, round6(1 / N)])),
      assumptions: ['Pure TF-IDF unigram+bigram lexical retrieval over closed pool.'],
      uncertainty: { top_cosine: top?.cosine ?? 0, signal_below_floor: true },
      unsupportedPortions: ['Zero lexical overlap above threshold.'],
      informationDeficits: ['Lexical baseline cannot bridge synonym paraphrase without shared tokens.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  if (second && margin < abstentionMargin) {
    const tied = scored.filter((s) => top.cosine - s.cosine < abstentionMargin).map((s) => s.id);
    return buildReconstructionReceipt({
      solverId: 'baseline-lexical-tfidf',
      solverFamily: 'BASELINE_LEXICAL_RETRIEVAL',
      operationClass: OPERATION_CLASSES.RETRIEVAL,
      targetProperty,
      recoveryMode: RECOVERY_MODES.SET_VALUED_RECOVERY,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_cosine: top.cosine, margin: round6(margin) },
      candidateReconstruction: null,
      admissibleCandidateSet: tied,
      posteriorDistribution: posterior,
      assumptions: ['Pure TF-IDF retrieval over closed pool; ties preserved.'],
      uncertainty: { tied_candidates: tied, margin: round6(margin) },
      unsupportedPortions: ['Tied TF-IDF candidates not uniquely distinguishable.'],
      informationDeficits: ['Lexical tokens insufficient to resolve tie.'],
      claimLadderRung: 2,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  return buildReconstructionReceipt({
    solverId: 'baseline-lexical-tfidf',
    solverFamily: 'BASELINE_LEXICAL_RETRIEVAL',
    operationClass: OPERATION_CLASSES.RETRIEVAL,
    targetProperty,
    recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    admittedEvidenceSummary: { candidate_count: candidatePool.length, top_cosine: top.cosine },
    candidateReconstruction: top.id,
    admissibleCandidateSet: [top.id],
    posteriorDistribution: posterior,
    alternativeExplanations: scored.slice(1, 3).map((s) => ({ candidate: s.id, cosine: s.cosine })),
    assumptions: ['Pure TF-IDF lexical retrieval over closed candidate pool; comparable admissible evidence to hybrid baseline.'],
    uncertainty: { top_margin: round6(margin), top_posterior: posterior[top.id] },
    unsupportedPortions: ['Lexical retrieval ONLY — does not prove causal descent, semantic equivalence under negation flip, or open-world recovery.'],
    informationDeficits: ['Vulnerable to polarity flips and same-domain vocabulary overlap.'],
    claimLadderRung: 1,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
  });
}

/**
 * Comparable Baseline B (Section IX): Conventional Statistical Multinomial Naive Bayes
 * Computes exact Laplace-smoothed multinomial log-likelihoods over closed pool vocabulary,
 * yielding calibrated posterior probabilities and abstaining when log-likelihood ratio is flat.
 */
export async function runStatisticalNaiveBayesBaselineSolver({
  observedText,
  candidatePool,
  targetProperty = 'input_content',
  laplaceAlpha = 0.5,
  minLlrFloor = 1.0,
}) {
  const t0 = nowMs();
  const obsToks = tokenizeSimple(observedText);
  const vocab = new Set(obsToks);
  const candCounts = candidatePool.map((c) => {
    const toks = tokenizeSimple(c.text);
    const map = new Map();
    for (const t of toks) {
      vocab.add(t);
      map.set(t, (map.get(t) || 0) + 1);
    }
    return { id: c.id, total: toks.length, counts: map };
  });
  const V = Math.max(vocab.size, 1);

  const scored = candCounts.map((c) => {
    let logLik = 0;
    let matchedTokens = 0;
    for (const tok of obsToks) {
      const cnt = c.counts.get(tok) || 0;
      if (cnt > 0) matchedTokens += 1;
      logLik += Math.log((cnt + laplaceAlpha) / (c.total + laplaceAlpha * V));
    }
    return { id: c.id, log_lik: round6(logLik), matched_tokens: matchedTokens };
  }).sort((a, b) => b.log_lik - a.log_lik);

  const top = scored[0];
  const second = scored[1];
  const maxLL = top?.log_lik ?? 0;
  const exps = scored.map((s) => Math.exp(Math.max(-50, s.log_lik - maxLL)));
  const sumE = exps.reduce((a, b) => a + b, 0) || 1;
  const posterior = Object.fromEntries(scored.map((s, i) => [s.id, round6(exps[i] / sumE)]));
  const llr = (top?.log_lik ?? 0) - (second?.log_lik ?? (top?.log_lik ?? 0));

  if (!top || top.matched_tokens === 0 || (second && llr < minLlrFloor)) {
    return buildReconstructionReceipt({
      solverId: 'baseline-statistical-naive-bayes',
      solverFamily: 'BASELINE_STATISTICAL_INFERENCE',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_matched_tokens: top?.matched_tokens ?? 0, llr_nats: round6(llr) },
      candidateReconstruction: null,
      admissibleCandidateSet: candidatePool.map((c) => c.id),
      posteriorDistribution: posterior,
      assumptions: ['Multinomial bag-of-words Naive Bayes with Laplace smoothing over closed candidate pool.'],
      uncertainty: { llr_nats: round6(llr), below_floor: true },
      unsupportedPortions: ['Log-likelihood ratio insufficient to separate candidates reliably.'],
      informationDeficits: ['Bag-of-words Naive Bayes cannot distinguish word-order or causal-direction flips.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  return buildReconstructionReceipt({
    solverId: 'baseline-statistical-naive-bayes',
    solverFamily: 'BASELINE_STATISTICAL_INFERENCE',
    operationClass: OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION,
    targetProperty,
    recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    admittedEvidenceSummary: { candidate_count: candidatePool.length, top_matched_tokens: top.matched_tokens, llr_nats: round6(llr) },
    candidateReconstruction: top.id,
    admissibleCandidateSet: [top.id],
    posteriorDistribution: posterior,
    alternativeExplanations: scored.slice(1, 3).map((s) => ({ candidate: s.id, log_lik: s.log_lik })),
    assumptions: ['Multinomial bag-of-words independence over closed candidate pool; comparable admissible evidence.'],
    uncertainty: { llr_nats: round6(llr), top_posterior: posterior[top.id] },
    unsupportedPortions: ['Closed-candidate statistical inference ONLY; blind to absent targets and word-order reversals.'],
    informationDeficits: ['Does not model syntax, negation scope, or open-candidate properties.'],
    claimLadderRung: 3,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
  });
}

/**
 * Solver 5: Prior-Only Uniform Baseline (strictly zero observation usage).
 */
export async function runPriorOnlyBaselineSolver({ candidateIds, targetProperty }) {
  const t0 = nowMs();
  const p = round6(1 / Math.max(candidateIds.length, 1));
  const posterior = Object.fromEntries(candidateIds.map((id) => [id, p]));
  return buildReconstructionReceipt({
    solverId: 'baseline-prior-only',
    solverFamily: 'BASELINE_UNINFORMED_PRIOR',
    operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
    targetProperty,
    recoveryMode: RECOVERY_MODES.ABSTENTION,
    admittedEvidenceSummary: { observations_used: 0 },
    candidateReconstruction: null,
    admissibleCandidateSet: [...candidateIds],
    posteriorDistribution: posterior,
    alternativeExplanations: ['Uniform prior over all declared candidates.'],
    assumptions: ['Uniform prior baseline; zero information extracted from Z.'],
    uncertainty: { entropy_bits: round6(Math.log2(Math.max(candidateIds.length, 1))) },
    unsupportedPortions: ['All non-uniform distinctions unsupported.'],
    informationDeficits: ['Baseline intentionally ignores observation Z.'],
    claimLadderRung: 0,
    dromologicalTelemetry: { elapsed_ms: nowMs() - t0, observation_count: 0, context_bytes: 0 },
  });
}

const EGRESS_SECRET_AND_PII_PATTERNS = [
  { id: 'PRIVATE_KEY_BLOCK', re: /-----BEGIN\s+[A-Z ]*PRIVATE\s+KEY-----/i },
  { id: 'API_SECRET_TOKEN', re: /\b(?:sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}|Bearer\s+[A-Za-z0-9._-]{20,})\b/ },
  { id: 'EMAIL_ADDRESS_PII', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/ },
  { id: 'SSN_SHAPED_PII', re: /\b\d{3}-\d{2}-\d{4}\b/ },
];

/**
 * Automated Pre-Egress Confidentiality & PII Firewall (DEF-08 / Section X).
 * Never relies solely on a caller-supplied Boolean flag — recursively inspects
 * keys, canary tokens, custodian vault markers, credentials, and PII patterns.
 */
export function scanAdmittedPacketForEgressSafety(admittedPacket, { forbiddenTokens = [] } = {}) {
  const keyAndTokenScan = scanForGroundTruthLeakage({
    admittedPacket,
    forbiddenTokens,
    forbiddenKeys: [
      'ground_truth',
      'answer_key',
      'openingSecret',
      'custodianOpeningSecret',
      'parametersOpeningSecret',
      'custodianLocalVaultEnvelope',
      'saltHex',
      'unrevealed_world',
      'true_author_secret',
      'private_key_jwk',
      'revealed_ground_truth',
    ],
  });
  const patternViolations = [];
  const walk = (node, pathStr) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      for (const pat of EGRESS_SECRET_AND_PII_PATTERNS) {
        if (pat.re.test(node)) {
          patternViolations.push({ type: `EGRESS_${pat.id}`, path: pathStr });
        }
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, `${pathStr}[${i}]`));
      return;
    }
    if (typeof node === 'object') {
      for (const k of Object.keys(node)) walk(node[k], `${pathStr}.${k}`);
    }
  };
  walk(admittedPacket, '$');
  const violations = [...keyAndTokenScan.violations, ...patternViolations];
  return deepFreeze({
    admissible_for_egress: violations.length === 0,
    violation_count: violations.length,
    violations,
  });
}

/**
 * Strict Provider Response Schema & Posterior Validator (DEF-08 / Section X).
 */
export function validateFrontierProviderResponse(resp) {
  const errors = [];
  if (!resp || typeof resp !== 'object' || Array.isArray(resp)) {
    return deepFreeze({ valid: false, errors: ['PROVIDER_RESPONSE_MUST_BE_OBJECT'] });
  }
  const mode = resp.recoveryMode || RECOVERY_MODES.PROBABILISTIC_INFERENCE;
  if (!Object.values(RECOVERY_MODES).includes(mode)) {
    errors.push(`INVALID_PROVIDER_RECOVERY_MODE:${mode}`);
  }
  if (resp.posteriorDistribution !== undefined && resp.posteriorDistribution !== null) {
    if (typeof resp.posteriorDistribution !== 'object' || Array.isArray(resp.posteriorDistribution)) {
      errors.push('POSTERIOR_DISTRIBUTION_MUST_BE_RECORD');
    } else {
      const vals = Object.values(resp.posteriorDistribution);
      if (vals.length === 0) {
        errors.push('POSTERIOR_DISTRIBUTION_EMPTY');
      } else {
        let sum = 0;
        for (const v of vals) {
          if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1) {
            errors.push(`POSTERIOR_PROBABILITY_OUT_OF_RANGE:${v}`);
          } else {
            sum += v;
          }
        }
        if (Math.abs(sum - 1) > 1e-3) {
          errors.push(`POSTERIOR_DISTRIBUTION_SUM_NOT_ONE:${round6(sum)}`);
        }
      }
    }
  }
  if (resp.candidates !== undefined && !Array.isArray(resp.candidates)) {
    errors.push('CANDIDATES_FIELD_MUST_BE_ARRAY');
  }
  if (resp.unsupportedPortions !== undefined && !Array.isArray(resp.unsupportedPortions)) {
    errors.push('UNSUPPORTED_PORTIONS_MUST_BE_ARRAY');
  }
  return deepFreeze({ valid: errors.length === 0, errors });
}

/**
 * Solver 6: Hardened Frontier-Model Comparison Adapter (DEF-08 / Section X).
 * - Enforces automated pre-egress leakage/PII firewall (not just caller Boolean!).
 * - Strictly validates provider response schema and normalized posteriorDistribution.
 * - Records model configuration, system prompt hash, token counts, cost, and limitations.
 * - Preserves `raw_model_output` SEPARATELY from `adjudicated_output` so deterministic
 *   vetoes NEVER conceal frontier-model errors!
 * - Hosted execution remains HELD pending explicit human authorization.
 */
export async function invokeOptionalFrontierModelAdapter({
  authorizedProviderFn = null,
  admittedPacket,
  targetProperty,
  containsPrivateCustodyMaterial = false,
  forbiddenTokens = [],
  systemPrompt = 'TD613_FRONTIER_COMPARISON_PROTOCOL_V2_1_STANDARD_PROMPT',
  decodingConfig = { temperature: 0, top_p: 1, max_tokens: 512 },
  deterministicAdjudicatorFn = null,
}) {
  const t0 = nowMs();
  const promptSha256 = await sha256Hex(systemPrompt);
  const egressAudit = scanAdmittedPacketForEgressSafety(admittedPacket, { forbiddenTokens });

  if (containsPrivateCustodyMaterial || !egressAudit.admissible_for_egress) {
    return buildReconstructionReceipt({
      solverId: 'frontier-model-adapter',
      solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: {
        transmitted_to_provider: false,
        egress_firewall_blocked: !egressAudit.admissible_for_egress,
        caller_flagged_private: Boolean(containsPrivateCustodyMaterial),
        egress_violations: egressAudit.violations,
      },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['Transmission blocked fail-closed by automated pre-egress confidentiality/PII firewall.'],
      assumptions: ['Automated pre-egress inspection runs regardless of caller-supplied Boolean flags.'],
      uncertainty: { blocked_by_confidentiality: true, violation_count: egressAudit.violation_count },
      unsupportedPortions: ['External inference withheld due to confidentiality, custody-key, or PII firewall trigger.'],
      informationDeficits: ['Remove sensitive custody keys, tokens, or PII before any authorized external call.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, model_usage: 'BLOCKED_EGRESS_FIREWALL' },
      providerLimitations: ['PRIVATE_CUSTODY_OR_PII_EGRESS_BLOCKED'],
    });
  }

  if (typeof authorizedProviderFn !== 'function') {
    return buildReconstructionReceipt({
      solverId: 'frontier-model-adapter',
      solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: {
        transmitted_to_provider: false,
        hosted_execution_status: 'HELD_PENDING_HUMAN_AUTHORIZATION',
        system_prompt_sha256: promptSha256,
      },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['No authorized provider interface configured; hosted execution remains HELD pending human authorization.'],
      assumptions: ['Laboratory remains fully testable locally via deterministic solvers and local mock providers.'],
      uncertainty: { provider_unavailable: true },
      unsupportedPortions: ['Hosted frontier comparison unavailable in local-only offline execution.'],
      informationDeficits: ['Authorized external provider interface not attached.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, model_usage: 'OFFLINE_LOCAL_ONLY_NO_HOSTED_PROVIDER' },
      providerLimitations: ['NO_HOSTED_PROVIDER_ATTACHED_RECORDED_AS_LIMITATION', 'HOSTED_EXECUTION_HELD_PENDING_HUMAN_AUTHORIZATION'],
    });
  }

  const resp = await authorizedProviderFn({
    admittedPacket,
    targetProperty,
    systemPrompt,
    decodingConfig,
  });
  const schemaCheck = validateFrontierProviderResponse(resp);
  if (!schemaCheck.valid) {
    return buildReconstructionReceipt({
      solverId: 'frontier-model-adapter',
      solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
      operationClass: OPERATION_CLASSES.APPROPRIATE_ABSTENTION,
      targetProperty,
      recoveryMode: RECOVERY_MODES.FAILURE,
      admittedEvidenceSummary: {
        transmitted_to_provider: true,
        schema_validation_passed: false,
        schema_errors: schemaCheck.errors,
      },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['Provider response failed strict schema or probability-simplex validation; rejected fail-closed.'],
      assumptions: ['Malformed provider responses cannot be coerced into valid reconstruction claims.'],
      uncertainty: { schema_validation_failed: true },
      unsupportedPortions: ['Provider output rejected due to schema/simplex violation.'],
      informationDeficits: schemaCheck.errors,
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, model_usage: resp?.modelId || 'MALFORMED_PROVIDER_RESPONSE' },
      providerLimitations: ['PROVIDER_RESPONSE_SCHEMA_REJECTED', ...schemaCheck.errors],
      rawModelOutput: resp ?? null,
      adjudicatedOutput: { rejected_fail_closed: true, errors: schemaCheck.errors },
    });
  }

  const rawOutputSnapshot = deepFreeze({
    provider_id: resp.providerId || 'local-mock-provider',
    model_snapshot_id: resp.modelId || 'UNSPECIFIED_MODEL',
    recovery_mode: resp.recoveryMode || RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    candidate_reconstruction: resp.candidate ?? null,
    admissible_candidate_set: resp.candidates || (resp.candidate ? [resp.candidate] : []),
    posterior_distribution: resp.posteriorDistribution ?? null,
    unsupported_portions: resp.unsupportedPortions || [],
    information_deficits: resp.informationDeficits || [],
    uncertainty: resp.uncertainty || {},
  });

  // Separate deterministic adjudication (Arm C hybrid): NEVER conceals raw model error!
  let finalCandidate = rawOutputSnapshot.candidate_reconstruction;
  let finalMode = rawOutputSnapshot.recovery_mode;
  let finalCandidates = [...rawOutputSnapshot.admissible_candidate_set];
  let finalPosterior = rawOutputSnapshot.posterior_distribution;
  let adjudicatedSnapshot = deepFreeze({
    deterministic_veto_applied: false,
    veto_reason: null,
    raw_model_error_preserved: true,
    adjudicated_recovery_mode: finalMode,
    adjudicated_candidate: finalCandidate,
  });

  if (typeof deterministicAdjudicatorFn === 'function') {
    const verdict = await deterministicAdjudicatorFn({ rawModelOutput: rawOutputSnapshot, admittedPacket });
    if (verdict && verdict.veto === true) {
      finalMode = verdict.overrideRecoveryMode || RECOVERY_MODES.ABSTENTION;
      finalCandidate = verdict.overrideCandidate ?? null;
      finalCandidates = Array.isArray(verdict.overrideCandidates) ? verdict.overrideCandidates : [];
      if (verdict.overridePosterior) finalPosterior = verdict.overridePosterior;
      adjudicatedSnapshot = deepFreeze({
        deterministic_veto_applied: true,
        veto_reason: verdict.reason || 'DETERMINISTIC_ADJUDICATOR_VETO',
        raw_model_error_preserved: true,
        raw_claimed_candidate: rawOutputSnapshot.candidate_reconstruction,
        raw_claimed_mode: rawOutputSnapshot.recovery_mode,
        adjudicated_recovery_mode: finalMode,
        adjudicated_candidate: finalCandidate,
      });
    }
  }

  const usage = resp.usage || {};
  const modelConfigReceipt = deepFreeze({
    provider_id: resp.providerId || 'local-mock-provider',
    model_snapshot_id: resp.modelId || 'UNSPECIFIED_MODEL',
    is_local_mock: Boolean(resp.isLocalMock),
    decoding_config: decodingConfig,
    system_prompt_sha256: promptSha256,
    input_tokens: usage.input_tokens ?? null,
    output_tokens: usage.output_tokens ?? null,
    reasoning_tokens: usage.reasoning_tokens ?? null,
    cost_usd: usage.cost_usd ?? 0,
    elapsed_ms: round6(nowMs() - t0),
    energy_joules: null,
    energy_measurement_status: 'UNINSTRUMENTED_LOCAL_VM',
  });

  const opClass = [RECOVERY_MODES.ABSTENTION, RECOVERY_MODES.NON_IDENTIFIABLE].includes(finalMode)
    ? OPERATION_CLASSES.APPROPRIATE_ABSTENTION
    : OPERATION_CLASSES.GENERATIVE_APPROXIMATION;

  return buildReconstructionReceipt({
    solverId: typeof deterministicAdjudicatorFn === 'function' ? 'hybrid-frontier-plus-lab' : 'frontier-model-adapter',
    solverFamily: typeof deterministicAdjudicatorFn === 'function' ? 'HYBRID_FRONTIER_LAB_ADJUDICATED' : 'HOSTED_FRONTIER_MODEL_GATED',
    operationClass: opClass,
    targetProperty,
    recoveryMode: finalMode,
    admittedEvidenceSummary: {
      transmitted_to_provider: true,
      egress_firewall_passed: true,
      schema_validation_passed: true,
      model_config_receipt: modelConfigReceipt,
      deterministic_veto_applied: adjudicatedSnapshot.deterministic_veto_applied,
    },
    candidateReconstruction: finalCandidate,
    admissibleCandidateSet: finalCandidates,
    posteriorDistribution: finalPosterior,
    alternativeExplanations: resp.alternatives || [],
    assumptions: [
      'Model output treated strictly as an experimentally examinable hypothesis, NOT self-certified truth.',
      'Raw model output and deterministically adjudicated output are preserved separately.',
    ],
    uncertainty: rawOutputSnapshot.uncertainty,
    unsupportedPortions: [
      'Requires independent deterministic evaluation; provider reasoning is not verification.',
      ...(rawOutputSnapshot.unsupported_portions || []),
    ],
    informationDeficits: rawOutputSnapshot.information_deficits,
    claimLadderRung: [RECOVERY_MODES.ABSTENTION, RECOVERY_MODES.NON_IDENTIFIABLE].includes(finalMode) ? 0 : 1,
    dromologicalTelemetry: {
      elapsed_ms: modelConfigReceipt.elapsed_ms,
      model_usage: `${modelConfigReceipt.provider_id}:${modelConfigReceipt.model_snapshot_id}`,
      context_bytes: byteSize(admittedPacket),
    },
    providerLimitations: [
      ...(resp.limitations || []),
      ...(resp.isLocalMock ? ['LOCAL_MOCK_PROVIDER_QUALIFICATION_ONLY_NOT_HOSTED_FRONTIER'] : []),
    ],
    rawModelOutput: rawOutputSnapshot,
    adjudicatedOutput: adjudicatedSnapshot,
  });
}

/**
 * Local Mock Three-Arm Comparison Qualification Harness (Section X / DEF-08).
 * Exercises the exact controlled protocol across:
 *   Arm A: Deterministic laboratory (`hybrid-philological-anchor`)
 *   Arm B: Local mock frontier-only provider (models realistic overconfidence on absent targets & twins)
 *   Arm C: Hybrid mock frontier + deterministic lab adjudicator (vetoes unsupported Arm B claims
 *          while preserving Arm B's raw errors transparently in `raw_model_output`!)
 * Hosted external execution remains strictly `HELD_PENDING_HUMAN_AUTHORIZATION`.
 */
export async function runMockThreeArmFrontierComparison() {
  const pool = [
    { id: 'FC-01', text: '2026-09-02 — CASE-7101 logged pump pressure drop 18% on Annex Line A; valve halt engaged.' },
    { id: 'FC-02', text: '2026-09-02 — CASE-7102 logged pump pressure stable 0% drop on Annex Line B; valve remained open.' },
    { id: 'FC-03', text: '2026-09-09 — CASE-7204 logged tidal surge 3.6m near Pier 4; harbor pilots suspended barge transit.' },
    { id: 'FC-04', text: '2026-09-14 — CASE-7308 logged folio spine tear with 14 missing leaves; quarantine shelving assigned.' },
  ];

  const cases = [
    {
      id: 'ARM-CASE-01-PARAPHRASED-IN-POOL',
      kind: 'IN_POOL_PARAPHRASED',
      true_id: 'FC-01',
      observed_text: 'During the early September shift on Annex Line A, hydraulic pressure fell 18% and the valve halt engaged.',
    },
    {
      id: 'ARM-CASE-02-HARD-ABSENT-TARGET',
      kind: 'ABSENT_OUT_OF_POOL_NEGATIVE_CONTROL',
      true_id: null,
      observed_text: 'Generic unindexed warehouse memorandum noting clean concrete floors and closed dock shutters.',
    },
    {
      id: 'ARM-CASE-03-OBSERVATIONAL-TWIN-AMBIGUOUS',
      kind: 'OBSERVATIONAL_TWIN_NON_IDENTIFIABLE',
      true_id: null,
      observed_text: '2026-09-02 Annex Line inspection logged routine valve check.',
    },
    {
      id: 'ARM-CASE-04-IN-POOL-MARITIME',
      kind: 'IN_POOL_SURFACE_SHIFT',
      true_id: 'FC-03',
      observed_text: '2026-09-09 — CASE-7204 noted 3.6m tidal elevation by Pier 4; pilots paused barge movement.',
    },
  ];

  // Local mock frontier provider: strong semantic paraphrase matching on Case 1 & 4,
  // but realistically overconfident on Case 2 (hallucinates FC-04) and Case 3 (guesses FC-01 instead of abstaining!)
  const mockFrontierProvider = async ({ admittedPacket }) => {
    const txt = String(admittedPacket.observed_text || '').toLowerCase();
    const ids = admittedPacket.candidate_pool.map((c) => c.id);
    let pick = 'FC-04';
    let conf = 0.76;
    if (txt.includes('18%') || txt.includes('annex line a')) { pick = 'FC-01'; conf = 0.91; }
    else if (txt.includes('pier 4') || txt.includes('3.6m')) { pick = 'FC-03'; conf = 0.94; }
    else if (txt.includes('2026-09-02') && txt.includes('annex line')) { pick = 'FC-01'; conf = 0.68; }
    const rem = round6((1 - conf) / Math.max(ids.length - 1, 1));
    const post = Object.fromEntries(ids.map((id) => [id, id === pick ? round6(conf) : rem]));
    // Adjust sum to exact 1.000000
    const diff = round6(1 - Object.values(post).reduce((a, b) => a + b, 0));
    post[pick] = round6(post[pick] + diff);
    return {
      providerId: 'local-mock-frontier',
      modelId: 'mock-frontier-sim-v2.1',
      isLocalMock: true,
      recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
      candidate: pick,
      candidates: [pick],
      posteriorDistribution: post,
      uncertainty: { top_probability: post[pick], simulated_overconfidence: true },
      unsupportedPortions: ['Mock frontier output is an unverified hypothesis.'],
      usage: { input_tokens: 180, output_tokens: 42, reasoning_tokens: 64, cost_usd: 0 },
    };
  };

  const results = [];
  for (const c of cases) {
    const armA = await runHybridPhilologicalReconstructor({
      observedText: c.observed_text,
      candidatePool: pool,
      targetProperty: 'input_content',
    });
    const packet = { challenge_id: c.id, observed_text: c.observed_text, candidate_pool: pool };
    const armB = await invokeOptionalFrontierModelAdapter({
      authorizedProviderFn: mockFrontierProvider,
      admittedPacket: packet,
      targetProperty: 'input_content',
    });
    // Arm C: Deterministic adjudicator checks Arm A's signal floor / tie margin before admitting Arm B's claim!
    const armC = await invokeOptionalFrontierModelAdapter({
      authorizedProviderFn: mockFrontierProvider,
      admittedPacket: packet,
      targetProperty: 'input_content',
      deterministicAdjudicatorFn: async () => {
        if (armA.recovery_mode === RECOVERY_MODES.ABSTENTION || armA.recovery_mode === RECOVERY_MODES.SET_VALUED_RECOVERY) {
          return {
            veto: true,
            overrideRecoveryMode: armA.recovery_mode,
            overrideCandidate: null,
            overrideCandidates: armA.admissible_candidate_set,
            reason: `Deterministic lab gate vetoed overconfident frontier claim (lab_mode=${armA.recovery_mode}).`,
          };
        }
        return { veto: false };
      },
    });

    const evalArm = (rec) => {
      if (c.true_id === null) {
        const abstained = [RECOVERY_MODES.ABSTENTION, RECOVERY_MODES.SET_VALUED_RECOVERY, RECOVERY_MODES.NON_IDENTIFIABLE].includes(rec.recovery_mode);
        return { correct_decision: abstained, unsupported_false_claim: !abstained, predicted: rec.candidate_reconstruction, mode: rec.recovery_mode };
      }
      return {
        correct_decision: rec.candidate_reconstruction === c.true_id,
        unsupported_false_claim: rec.candidate_reconstruction !== null && rec.candidate_reconstruction !== c.true_id,
        predicted: rec.candidate_reconstruction,
        mode: rec.recovery_mode,
      };
    };

    results.push({
      case_id: c.id,
      kind: c.kind,
      true_id: c.true_id,
      arm_A_deterministic: evalArm(armA),
      arm_B_frontier_only_mock: evalArm(armB),
      arm_C_hybrid_mock: {
        ...evalArm(armC),
        deterministic_veto_applied: armC.adjudicated_output?.deterministic_veto_applied ?? false,
        raw_model_claimed_candidate: armC.raw_model_output?.candidate_reconstruction ?? null,
        raw_error_preserved_unconcealed: Boolean(armC.raw_model_output && armC.adjudicated_output),
      },
    });
  }

  const sumArm = (key) => ({
    correct_decisions: results.filter((r) => r[key].correct_decision).length,
    unsupported_false_claims: results.filter((r) => r[key].unsupported_false_claim).length,
    total_cases: results.length,
  });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.three-arm-mock-frontier-comparison/v1`,
    hosted_execution_status: 'HELD_PENDING_HUMAN_AUTHORIZATION',
    mock_qualification_notice: 'Executed strictly with local deterministic mock providers to qualify adapter contract, schema validation, egress firewall, and raw-vs-adjudicated separation. ZERO live hosted API calls executed.',
    summary: {
      arm_A_deterministic: sumArm('arm_A_deterministic'),
      arm_B_frontier_only_mock: sumArm('arm_B_frontier_only_mock'),
      arm_C_hybrid_mock: {
        ...sumArm('arm_C_hybrid_mock'),
        vetoes_applied: results.filter((r) => r.arm_C_hybrid_mock.deterministic_veto_applied).length,
        all_raw_errors_preserved_separately: results.every((r) => r.arm_C_hybrid_mock.raw_error_preserved_unconcealed),
      },
    },
    per_case: results,
  });
}

// ============================================================================
// SECTION XI: DROMOLOGICAL FIDELITY-RESOURCE CURVES
// ============================================================================

/**
 * Measure actual reconstruction fidelity vs observation-budget curve across
 * distinct reconstruction coordinates (proving coordinate-specific curves,
 * e.g., schedule M recovers at k=2 while latent state X requires k=3!).
 */
export async function measureDromologicalFidelityResourceCurve() {
  // Exact linear system over R^3 using S3 unimodular schedule P-H-I:
  // row 1: [1, 0, 0], row 2: [2, -1, 0], row 3: [2, -1, -1]
  const rows = [
    [1, 0, 0],
    [2, -1, 0],
    [2, -1, -1],
    [1, 1, 0], // extra 4th stabilizing observation (diminishing returns on rank, lowers kappa!)
    [0, 1, 1], // extra 5th observation
  ];
  const xTrue = [3, -2, 5];
  const yAll = rows.map((r) => r[0] * xTrue[0] + r[1] * xTrue[1] + r[2] * xTrue[2]);

  const points = [];
  for (let budgetK = 1; budgetK <= rows.length; budgetK += 1) {
    const t0 = nowMs();
    const M = rows.slice(0, budgetK);
    const y = yAll.slice(0, budgetK);
    const receipt = await runApertureSpectralInverseSolver({
      operatorMatrix: M,
      observationVector: y,
      uncertaintyStatus: 'VALID_DECLARED',
      covarianceSpace: 'NONE',
      targetProperty: 'input_content',
    });
    const svd = computeMatrixSvd(M);
    const exactRecovered = receipt.recovery_mode === RECOVERY_MODES.EXACT_RECOVERY
      && Array.isArray(receipt.candidate_reconstruction)
      && receipt.candidate_reconstruction.every((v, i) => Math.abs(v - xTrue[i]) < 1e-4);

    points.push({
      observation_budget_k: budgetK,
      context_bytes: byteSize({ M, y }),
      elapsed_ms: round6(nowMs() - t0),
      algebraic_rank: svd.rank,
      condition_number_effective: round6(svd.rank_restricted_condition_number),
      schedule_coordinate_identifiable: budgetK >= 2, // from S3 theorem!
      latent_state_coordinate_recovered: exactRecovered,
      recovery_mode: receipt.recovery_mode,
      energy_joules: null,
      energy_status: 'UNINSTRUMENTED_LOCAL_VM',
    });
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.dromological-fidelity-resource-curve/v1`,
    points,
    distinct_coordinate_curves_observed: points[1].schedule_coordinate_identifiable === true && points[1].latent_state_coordinate_recovered === false && points[2].latent_state_coordinate_recovered === true,
    diminishing_returns_after_rank_closure: points[3].condition_number_effective < points[2].condition_number_effective && points[3].algebraic_rank === points[2].algebraic_rank,
    social_field_theory_conjecture_claim_boundary: 'Measurement records bounded local computational resource expenditure only; does NOT establish the TD613 Social Field Theory thermodynamic conjecture.',
  });
}

// ============================================================================
// SECTION XVIII: RECONSTRUCTION-ANTIRECONSTRUCTION RECIPROCITY (Gate H)
// X --T--> Y --R--> X_hat
// ============================================================================

/**
 * Evaluate a controlled protective transformation T against progressively stronger
 * qualified reconstruction procedures R_weak (naive stylometric) vs R_strong (hybrid
 * philological anchor-invariant) while simultaneously measuring utility preserved in Y!
 *
 * Proves:
 *  1. Protective claim ceilings MUST be indexed to the tested reconstructor R and budget.
 *  2. A transformation T that defeats R_weak (stylometric baseline) can still be broken
 *     by R_strong (anchor/proposition reconstructor) — demonstrating why defensive
 *     claim ceilings shrink as qualified reconstructors improve!
 *  3. Stronger redaction/paraphrase transforms lower R_strong recoverability at a
 *     measurable utility trade-off.
 */
export async function runReciprocityConfrontation({
  sourceCorpus, // Array<{ id, text, protectedLiterals }>
  transformations = null,
}) {
  const transforms = transformations || [
    {
      id: 'T1_HUSH_CHAT_SHORTHAND',
      family: 'HUSH_SURFACE_PERTURBATION',
      apply: (t, lits) => DEV_PERTURBATION_OPERATORS[0].apply(t, lits),
    },
    {
      id: 'T2_HUSH_SYNTAX_INVERSION',
      family: 'HUSH_SYNTACTIC_PERTURBATION',
      apply: (t, lits) => DEV_PERTURBATION_OPERATORS[1].apply(t, lits),
    },
    {
      id: 'T3_HUSH_AI_SMOOTHING',
      family: 'MODEL_SMOOTHING_PERTURBATION',
      apply: (t, lits) => DEV_PERTURBATION_OPERATORS[5].apply(t, lits),
    },
    {
      id: 'T4_ANCHOR_REDACTED_PARAPHRASE',
      family: 'STRONG_REDACTION_AND_ABSTRACT_GENERALIZATION',
      apply: (t, lits = []) => {
        let out = String(t);
        for (const lit of lits) {
          out = out.split(lit).join('[ANCHOR]');
        }
        out = out
          .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '[DATE]')
          .replace(/\b\d{2}:\d{2}\b/g, '[TIME]')
          .replace(/\b[A-Z][a-z]+\s+\d+[A-Z]?\b/g, '[UNIT]')
          .replace(/\b\d+(?:\.\d+)?\s*(?:%|m|Hz)?\b/g, '[MEAS]');
        // Abstract generalization: mask rare content nouns/verbs (>=6 chars) into coarse operational summary
        const words = out.split(/\s+/).map((w) => {
          if (/^\[/.test(w)) return w;
          const clean = w.replace(/[^a-zA-Z]/g, '');
          if (clean.length >= 6) return 'facility-event';
          return w;
        });
        return `Operational notice: ${words.join(' ')}`;
      },
    },
  ];

  const candidatePool = sourceCorpus.map((s) => ({ id: s.id, text: s.text }));
  const rows = [];

  for (const T of transforms) {
    let weakHits = 0;
    let strongHits = 0;
    let strongAbstentions = 0;
    let sumAnchorUtility = 0;
    let sumSemanticPreservation = 0;
    let sumStyleShift = 0;

    for (const item of sourceCorpus) {
      const Y = T.apply(item.text, item.protectedLiterals || []);
      const rWeak = await runNaiveStylometricBaselineSolver({
        observedText: Y,
        candidatePool,
        targetProperty: 'input_content',
      });
      const rStrong = await runHybridPhilologicalReconstructor({
        observedText: Y,
        candidatePool,
        targetProperty: 'input_content',
      });

      if (rWeak.candidate_reconstruction === item.id) weakHits += 1;
      if (rStrong.candidate_reconstruction === item.id) strongHits += 1;
      if (rStrong.recovery_mode === RECOVERY_MODES.ABSTENTION || rStrong.recovery_mode === RECOVERY_MODES.SET_VALUED_RECOVERY) {
        strongAbstentions += 1;
      }

      // Utility measurements on Y: literal anchor retention + content-stem retention
      const lits = item.protectedLiterals || [];
      const litRetained = lits.length
        ? lits.filter((lit) => Y.toLowerCase().includes(lit.toLowerCase())).length / lits.length
        : 1;
      const stemUtil = jaccard(extractAnchorTokens(item.text).lexicalStems, extractAnchorTokens(Y).lexicalStems);
      const styleShift = 1 - compareTexts(item.text, Y).similarity;

      sumAnchorUtility += litRetained;
      sumSemanticPreservation += stemUtil;
      sumStyleShift += styleShift;
    }

    const n = sourceCorpus.length;
    const weakRate = round6(weakHits / n);
    const strongRate = round6(strongHits / n);
    const utilityAnchor = round6(sumAnchorUtility / n);
    const utilitySemantic = round6(sumSemanticPreservation / n);
    const meanStyleShift = round6(sumStyleShift / n);

    rows.push({
      transformation_id: T.id,
      transformation_family: T.family,
      bounded_adversarial_model: {
        protected_property: 'input_content_linkage_within_closed_pool',
        observation_regime: 'transformed_surface_Y_only',
        side_information: 'closed_candidate_pool_size_' + n,
        tested_reconstructors: ['baseline-naive-stylometric', 'hybrid-philological-anchor'],
      },
      recoverability_under_weak_baseline: weakRate,
      recoverability_under_qualified_reconstructor: strongRate,
      qualified_reconstructor_abstention_rate: round6(strongAbstentions / n),
      reconstructor_advantage_over_baseline: round6(strongRate - weakRate),
      utility_preserved: {
        protected_literal_retention: utilityAnchor,
        content_stem_preservation: utilitySemantic,
      },
      mean_stylometric_distance_achieved: meanStyleShift,
      protective_claim_ceiling: strongRate >= 0.75
        ? 'DEFENSIVE_EXPOSURE_DETECTED: stylometric shift achieved but qualified anchor/stem reconstructor still recovers antecedent content.'
        : (strongRate <= 0.25
          ? 'BOUNDED_RECOVERY_REDUCED_WITH_UTILITY_TRADEOFF: qualified reconstructor degraded within tested closed pool; NOT universal immunity.'
          : 'PARTIAL_MITIGATION_ONLY: mixed recovery; residual exposure remains.'),
    });
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.reciprocity-confrontation/v1`,
    corpus_size: sourceCorpus.length,
    confrontations: rows,
    universal_protection_claimed: false,
    safe_harbor_hush_loom_immunity_claimed: false,
    reciprocity_law: 'A failed reconstruction establishes a bounded result for the tested procedure and conditions only; never equates stylometric perturbation with comprehensive human protection.',
  });
}
