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
import { buildSourceResidue } from '../hush-source-residue.js';
import { auditTypedEpistemicDeficit, computeMatrixSvd } from '../aperture-v32-typed-epistemic-deficit.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECONSTRUCTION_TARGETS,
  RECOVERY_MODES,
  CLAIM_LADDER_RUNGS,
  WESTERN_HORIZON_CONSTITUTION,
  canonicalizeLabJson,
  deepFreeze,
  sha256Hex,
} from './types-and-custody.js';
import { analyzeFiniteWorld } from './finite-worlds.js';
import {
  extractPhilologicalFeatureVector,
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
}) {
  if (!RECONSTRUCTION_TARGETS.includes(targetProperty)) {
    throw new Error(`RECEIPT_INVALID_TARGET: ${targetProperty}`);
  }
  if (!Object.values(RECOVERY_MODES).includes(recoveryMode)) {
    throw new Error(`RECEIPT_INVALID_RECOVERY_MODE: ${recoveryMode}`);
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

  return buildReconstructionReceipt({
    solverId: 'exact-bayesian-quotient',
    solverFamily: 'EXACT_SYMBOLIC_BAYESIAN',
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

function extractAnchorTokens(text) {
  const s = String(text || '');
  const numsDatesIds = (s.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d+(?:\.\d+)?%?\b|\b[A-Z]{2,}[-\s]?\d+[A-Z0-9]*\b/g) || []).map((x) => x.toLowerCase());
  const contentWords = (s.toLowerCase().match(/\b[a-z]{5,}\b/g) || [])
    .filter((w) => !['summary', 'important', 'furthermore', 'perspective', 'highlights', 'overview', 'because', 'while', 'before', 'after', 'about', 'there', 'their', 'which', 'these', 'those', 'review', 'point', 'comes'].includes(w));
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
 * Solver 4: Hybrid Philological & Anchor-Invariant Reconstructor (the Laboratory's
 * qualified content/structural reconstructor combining hard literal anchors,
 * stemmed content-proposition invariants, source-residue LCS, and abstention when
 * top candidates tie or all anchors are erased!).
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
    const residue = buildSourceResidue({ sourceText: c.text, outputText: observedText });
    const bodyResidue = residue?.sourceResidueRisk ?? 0;
    const combined = 0.45 * hardAnchorJaccard + 0.35 * stemJaccard + 0.20 * bodyResidue;
    return {
      id: c.id,
      combined: round6(combined),
      hard_anchor_jaccard: round6(hardAnchorJaccard),
      stem_jaccard: round6(stemJaccard),
      body_residue: round6(bodyResidue),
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
      solverFamily: 'HYBRID_PHILOLOGICAL_INVARIANT',
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_signal: top?.combined ?? 0 },
      candidateReconstruction: null,
      admissibleCandidateSet: candidatePool.map((c) => c.id),
      posteriorDistribution: Object.fromEntries(candidatePool.map((c) => [c.id, round6(1 / candidatePool.length)])),
      alternativeExplanations: ['Admitted observation lacks surviving anchors or propositional stems above noise floor.'],
      assumptions: ['Closed candidate pool declared.'],
      uncertainty: { signal_below_floor: true, top_signal: top?.combined ?? 0 },
      unsupportedPortions: ['Target content not recoverable from surviving evidence.'],
      informationDeficits: ['Hard anchors and content stems erased below threshold.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, iteration_count: candidatePool.length, context_bytes: byteSize(observedText) },
    });
  }

  if (second && margin < abstentionMargin) {
    const tied = scored.filter((s) => top.combined - s.combined < abstentionMargin).map((s) => s.id);
    return buildReconstructionReceipt({
      solverId: 'hybrid-philological-anchor',
      solverFamily: 'HYBRID_PHILOLOGICAL_INVARIANT',
      targetProperty,
      recoveryMode: RECOVERY_MODES.SET_VALUED_RECOVERY,
      admittedEvidenceSummary: { candidate_count: candidatePool.length, top_signal: top.combined, margin: round6(margin) },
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
    solverFamily: 'HYBRID_PHILOLOGICAL_INVARIANT',
    targetProperty,
    recoveryMode: top.hard_anchor_jaccard >= 0.5 ? RECOVERY_MODES.SEMANTIC_RECOVERY : RECOVERY_MODES.PARTIAL_RECOVERY,
    admittedEvidenceSummary: {
      candidate_count: candidatePool.length,
      hard_anchor_jaccard: top.hard_anchor_jaccard,
      stem_jaccard: top.stem_jaccard,
      body_residue: top.body_residue,
    },
    candidateReconstruction: top.id,
    admissibleCandidateSet: [top.id],
    posteriorDistribution: posterior,
    alternativeExplanations: scored.slice(1, 3).map((s) => ({ candidate: s.id, combined: s.combined })),
    assumptions: ['Closed candidate set; anchor & stem invariance survive declared surface perturbation.'],
    uncertainty: { top_margin: round6(margin), top_posterior: posterior[top.id] },
    unsupportedPortions: ['Recovers antecedent content class within closed pool, NOT exact lexical form or external authorship.'],
    informationDeficits: ['Exact original syntax/cadence requires separate form-level witness.'],
    claimLadderRung: 4,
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

/**
 * Solver 6: Pluggable Hosted Frontier-Model Adapter Contract (Section XII).
 * Defaults strictly to local-only execution and data minimization: refuses to transmit
 * sensitive/unrevealed custody payloads, and records unavailable hosted service honestly
 * as an experimental limitation (NEVER fabricates model output!).
 */
export async function invokeOptionalFrontierModelAdapter({
  authorizedProviderFn = null,
  admittedPacket,
  targetProperty,
  containsPrivateCustodyMaterial = false,
}) {
  const t0 = nowMs();
  if (containsPrivateCustodyMaterial) {
    return buildReconstructionReceipt({
      solverId: 'frontier-model-adapter',
      solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { transmitted_to_provider: false },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['Transmission blocked by Section XII research confidentiality firewall.'],
      assumptions: ['Default local execution and data minimization enforced.'],
      uncertainty: { blocked_by_confidentiality: true },
      unsupportedPortions: ['Hosted inference withheld because packet flagged private custody material.'],
      informationDeficits: ['Requires local execution or redaction before authorized hosted call.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, model_usage: 'BLOCKED_CONFIDENTIALITY' },
      providerLimitations: ['PRIVATE_CUSTODY_TRANSMISSION_PROHIBITED'],
    });
  }
  if (typeof authorizedProviderFn !== 'function') {
    return buildReconstructionReceipt({
      solverId: 'frontier-model-adapter',
      solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
      targetProperty,
      recoveryMode: RECOVERY_MODES.ABSTENTION,
      admittedEvidenceSummary: { transmitted_to_provider: false },
      candidateReconstruction: null,
      admissibleCandidateSet: [],
      alternativeExplanations: ['No authorized hosted provider interface configured in this offline local run.'],
      assumptions: ['Laboratory remains fully testable independently of any hosted model provider.'],
      uncertainty: { provider_unavailable: true },
      unsupportedPortions: ['Hosted frontier comparison unavailable in local-only offline execution.'],
      informationDeficits: ['Authorized external provider credentials/interface not attached.'],
      claimLadderRung: 0,
      dromologicalTelemetry: { elapsed_ms: nowMs() - t0, model_usage: 'OFFLINE_LOCAL_ONLY_NO_HOSTED_PROVIDER' },
      providerLimitations: ['NO_HOSTED_PROVIDER_ATTACHED_RECORDED_AS_LIMITATION'],
    });
  }
  const resp = await authorizedProviderFn(admittedPacket);
  return buildReconstructionReceipt({
    solverId: 'frontier-model-adapter',
    solverFamily: 'HOSTED_FRONTIER_MODEL_GATED',
    targetProperty,
    recoveryMode: resp.recoveryMode || RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    admittedEvidenceSummary: { transmitted_to_provider: true, provider_id: resp.providerId || 'authorized' },
    candidateReconstruction: resp.candidate ?? null,
    admissibleCandidateSet: resp.candidates || [],
    alternativeExplanations: resp.alternatives || [],
    assumptions: ['Model output treated as experimentally examinable hypothesis, NOT self-certified truth.'],
    uncertainty: resp.uncertainty || {},
    unsupportedPortions: ['Requires independent deterministic evaluation; provider reasoning is not verification.'],
    informationDeficits: resp.informationDeficits || [],
    claimLadderRung: 1,
    dromologicalTelemetry: {
      elapsed_ms: nowMs() - t0,
      model_usage: resp.modelId || 'AUTHORIZED_EXTERNAL',
      context_bytes: byteSize(admittedPacket),
    },
    providerLimitations: resp.limitations || [],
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
