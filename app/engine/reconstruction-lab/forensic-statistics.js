/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 7: Quantification & Forensic Statistics (Section XVI)
 *
 * Refuses singular aggregate reconstruction scores as an exclusive qualification
 * surface. Provides:
 *  - 15-coordinate multidimensional evaluation profile
 *  - Strictly proper scoring rules: Logarithmic score & multi-class Brier score
 *  - Murphy decomposition (Reliability / Calibration vs Resolution / Discrimination vs Uncertainty)
 *  - Exact negative-control upper confidence bound: 1 - alpha^(1/n)
 *  - Wilson score binomial confidence intervals
 *  - Cluster-aware bootstrap confidence intervals (preventing variants of 1 source
 *    from masquerading as independent samples!)
 *  - Holm-Bonferroni multiple-comparison correction
 *  - Effect sizes (Cliff's delta & standardized mean difference)
 *  - Missing / excluded run accounting.
 */

import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  deepFreeze,
} from './types-and-custody.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

export const EVALUATION_DIMENSIONS = Object.freeze([
  'exact_match_fidelity',
  'semantic_fidelity',
  'lexical_fidelity',
  'syntactic_fidelity',
  'cadential_fidelity',
  'structural_fidelity',
  'relational_fidelity',
  'temporal_fidelity',
  'factual_fidelity',
  'provenance_fidelity',
  'unsupported_specificity',
  'false_reconstruction_rate',
  'appropriate_abstention',
  'calibration',
  'computational_resource_expenditure',
]);

/**
 * Deterministic xorshift32 PRNG for reproducible cluster bootstrap intervals.
 */
export function createSeededRng(seed = 6132026) {
  let state = (seed >>> 0) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/**
 * Exact Negative-Control One-Sided Upper Confidence Bound (Section XVI):
 * Observing 0 false-reconstruction events across n independent Bernoulli trials
 * yields a one-sided (1 - alpha) upper bound on the true failure rate:
 *   p_upper = 1 - alpha^(1 / n)
 * For alpha = 0.05: n=10 -> 0.2589; n=20 -> 0.1391; n=50 -> 0.0582.
 */
export function negativeControlUpperBound(nIndependentTrials, alpha = 0.05) {
  if (!Number.isInteger(nIndependentTrials) || nIndependentTrials < 1) {
    return deepFreeze({
      n_independent_trials: nIndependentTrials,
      alpha,
      upper_bound: 1.0,
      zero_failure_rate_established: false,
      claim_ceiling_note: 'No independent trials observed; upper failure rate bound is 100%.',
    });
  }
  const bound = 1 - Math.pow(alpha, 1 / nIndependentTrials);
  return deepFreeze({
    n_independent_trials: nIndependentTrials,
    alpha,
    confidence_level: round6(1 - alpha),
    upper_bound: round6(bound),
    zero_failure_rate_established: false,
    claim_ceiling_note: `Zero observed failures in n=${nIndependentTrials} independent trials implies only p <= ${round6(bound)} at ${Math.round((1 - alpha) * 100)}% confidence, NOT p = 0.`,
  });
}

/**
 * Wilson Score Confidence Interval for binomial proportion k / n.
 */
export function wilsonScoreInterval(successes, n, z = 1.959963984540054) {
  if (n <= 0) return deepFreeze({ estimate: null, lower: 0, upper: 1, n: 0 });
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return deepFreeze({
    estimate: round6(p),
    lower: round6(Math.max(0, center - margin)),
    upper: round6(Math.min(1, center + margin)),
    successes,
    n,
  });
}

/**
 * Strictly Proper Scoring Rules (Logarithmic Score & Multi-Class Brier Score)
 * plus binary/top-class Murphy Decomposition separating Calibration (Reliability)
 * from Discrimination (Resolution) (Section XVI).
 *
 * @param {Array<{ probabilities: Record<string, number>, trueLabel: string, clusterId?: string }>} forecasts
 */
export function evaluateProbabilisticForecasts(forecasts, { bins = 5, logFloor = 1e-12 } = {}) {
  if (!Array.isArray(forecasts) || forecasts.length === 0) {
    throw new Error('FORECAST_ARRAY_REQUIRED');
  }
  let sumBrier = 0;
  let sumLogLossBits = 0;
  let zeroAssignedToTruthCount = 0;
  let exactTop1Correct = 0;

  // For Murphy calibration/resolution on predicted top-event (or binary outcome)
  const binRows = Array.from({ length: bins }, () => ({ sumP: 0, sumY: 0, count: 0 }));
  const binaryPairs = [];

  for (const row of forecasts) {
    const probs = row.probabilities || {};
    const labels = Object.keys(probs);
    const totalP = labels.reduce((s, k) => s + Number(probs[k] || 0), 0);
    if (Math.abs(totalP - 1) > 1e-3) {
      throw new Error(`FORECAST_PROBABILITIES_MUST_SUM_TO_1: got ${totalP}`);
    }
    const pTrue = Number(probs[row.trueLabel] ?? 0);
    if (pTrue <= 0) zeroAssignedToTruthCount += 1;
    sumLogLossBits += -Math.log2(Math.max(pTrue, logFloor));

    // Multi-class Brier score: sum_k (p_k - 1_{k=true})^2
    let brier = 0;
    let bestLabel = null;
    let bestP = -1;
    const allLabels = new Set([...labels, row.trueLabel]);
    for (const k of allLabels) {
      const pk = Number(probs[k] ?? 0);
      const yk = k === row.trueLabel ? 1 : 0;
      brier += (pk - yk) ** 2;
      if (pk > bestP) {
        bestP = pk;
        bestLabel = k;
      }
    }
    sumBrier += brier;
    const isCorrect = bestLabel === row.trueLabel ? 1 : 0;
    exactTop1Correct += isCorrect;

    // Bin top-predicted probability against actual hit indicator
    const binIdx = Math.min(bins - 1, Math.floor(Math.max(0, Math.min(0.999999, bestP)) * bins));
    binRows[binIdx].sumP += bestP;
    binRows[binIdx].sumY += isCorrect;
    binRows[binIdx].count += 1;
    binaryPairs.push({ p: bestP, y: isCorrect });
  }

  const n = forecasts.length;
  const meanBrier = sumBrier / n;
  const meanLogLoss = sumLogLossBits / n;
  const baseRate = exactTop1Correct / n;
  const uncertainty = baseRate * (1 - baseRate);

  let reliability = 0; // Calibration error (lower is better; 0 = perfectly calibrated)
  let resolution = 0; // Discrimination (higher is better; separates hit rates across bins)
  let ece = 0; // Expected Calibration Error
  const reliabilityDiagram = [];

  binRows.forEach((b, idx) => {
    if (b.count === 0) return;
    const avgP = b.sumP / b.count;
    const avgY = b.sumY / b.count;
    reliability += (b.count / n) * (avgP - avgY) ** 2;
    resolution += (b.count / n) * (avgY - baseRate) ** 2;
    ece += (b.count / n) * Math.abs(avgP - avgY);
    reliabilityDiagram.push({
      bin: idx,
      range: [round6(idx / bins), round6((idx + 1) / bins)],
      count: b.count,
      mean_confidence: round6(avgP),
      empirical_accuracy: round6(avgY),
      gap: round6(avgP - avgY),
    });
  });

  // Binary Brier on top-prediction equals reliability - resolution + uncertainty (Murphy identity)
  const topBinaryBrier = binaryPairs.reduce((s, r) => s + (r.p - r.y) ** 2, 0) / n;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.proper-scoring-report/v1`,
    sample_count: n,
    top1_accuracy: round6(baseRate),
    brier_score_multiclass: round6(meanBrier),
    log_loss_bits: round6(meanLogLoss),
    zero_prob_assigned_to_truth_count: zeroAssignedToTruthCount,
    murphy_decomposition_top_event: {
      top_event_brier: round6(topBinaryBrier),
      calibration_reliability_loss: round6(reliability),
      discrimination_resolution_gain: round6(resolution),
      base_uncertainty: round6(uncertainty),
      expected_calibration_error: round6(ece),
      calibration_separated_from_discrimination: true,
    },
    reliability_diagram: reliabilityDiagram,
  });
}

/**
 * Cluster-Aware Bootstrap Confidence Interval (Section XVI):
 * Resamples SOURCE CLUSTERS (not repeated variants!) so repeated variants of one
 * source artifact NEVER falsely shrink confidence intervals.
 *
 * @param {Array<{ clusterId: string, value: number }>} observations
 */
export function clusterAwareBootstrapCI(observations, { resamples = 1000, alpha = 0.05, seed = 6132026 } = {}) {
  if (!Array.isArray(observations) || observations.length === 0) {
    throw new Error('CLUSTER_BOOTSTRAP_REQUIRES_OBSERVATIONS');
  }
  const byCluster = new Map();
  for (const obs of observations) {
    const cid = String(obs.clusterId || 'DEFAULT_CLUSTER');
    if (!byCluster.has(cid)) byCluster.set(cid, []);
    byCluster.get(cid).push(Number(obs.value));
  }
  const clusterIds = [...byCluster.keys()].sort();
  const clusterMeans = clusterIds.map((cid) => {
    const vals = byCluster.get(cid);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });

  const pointEstimate = clusterMeans.reduce((a, b) => a + b, 0) / clusterMeans.length;
  const rng = createSeededRng(seed);
  const bootMeans = [];
  const k = clusterMeans.length;
  for (let b = 0; b < resamples; b += 1) {
    let s = 0;
    for (let i = 0; i < k; i += 1) {
      const pick = Math.floor(rng() * k);
      s += clusterMeans[pick];
    }
    bootMeans.push(s / k);
  }
  bootMeans.sort((a, b) => a - b);
  const loIdx = Math.max(0, Math.floor((alpha / 2) * resamples));
  const hiIdx = Math.min(resamples - 1, Math.floor((1 - alpha / 2) * resamples));

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.cluster-bootstrap-ci/v1`,
    raw_observation_count: observations.length,
    effective_independent_clusters: k,
    variants_collapsed_into_clusters: observations.length > k,
    point_estimate: round6(pointEstimate),
    confidence_level: round6(1 - alpha),
    ci_lower: round6(bootMeans[loIdx]),
    ci_upper: round6(bootMeans[hiIdx]),
    resamples,
    seed,
  });
}

/**
 * Non-parametric Cliff's Delta effect size between two sample vectors (A vs B).
 */
export function cliffsDelta(sampleA, sampleB) {
  if (!sampleA.length || !sampleB.length) return 0;
  let gt = 0;
  let lt = 0;
  for (const a of sampleA) {
    for (const b of sampleB) {
      if (a > b) gt += 1;
      else if (a < b) lt += 1;
    }
  }
  return round6((gt - lt) / (sampleA.length * sampleB.length));
}

/**
 * Holm-Bonferroni Step-Down Multiple-Comparison Correction.
 * @param {Array<{ id: string, pValue: number }>} tests
 */
export function holmBonferroniAdjust(tests, alpha = 0.05) {
  const m = tests.length;
  const indexed = tests.map((t, i) => ({ ...t, origIndex: i })).sort((a, b) => a.pValue - b.pValue);
  let runningMax = 0;
  let rejectedSoFar = true;
  const out = indexed.map((item, rank) => {
    const adjusted = Math.min(1, Math.max(runningMax, item.pValue * (m - rank)));
    runningMax = adjusted;
    const reject = rejectedSoFar && adjusted <= alpha;
    if (!reject) rejectedSoFar = false;
    return {
      id: item.id,
      raw_p_value: round6(item.pValue),
      holm_adjusted_p_value: round6(adjusted),
      rejected_at_alpha: reject,
      rank: rank + 1,
    };
  });
  return deepFreeze({
    method: 'HOLM_BONFERRONI',
    alpha,
    comparisons_count: m,
    results: out,
  });
}

/**
 * Build a full 15-axis Multidimensional Evaluation Profile (explicitly refusing
 * to collapse distinct coordinates into a single qualification leaderboard score!).
 */
export function buildMultidimensionalEvaluationProfile({
  unitOfAnalysis,
  primaryOutcome,
  baselineName,
  totalPlannedRuns,
  completedRuns,
  excludedRuns = [],
  dimensions = {}, // partial map of EVALUATION_DIMENSIONS -> number | null
  negativeControlTrials = 0,
  negativeControlFailures = 0,
}) {
  const profile = {};
  for (const dim of EVALUATION_DIMENSIONS) {
    const val = dimensions[dim];
    profile[dim] = val === undefined ? null : (val === null ? null : round6(val));
  }
  const negBound = negativeControlFailures === 0
    ? negativeControlUpperBound(negativeControlTrials, 0.05)
    : deepFreeze({
      n_independent_trials: negativeControlTrials,
      observed_failures: negativeControlFailures,
      wilson_ci: wilsonScoreInterval(negativeControlFailures, negativeControlTrials),
      zero_failure_rate_established: false,
    });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.multidimensional-evaluation/v1`,
    singular_aggregate_score_refused: true,
    unit_of_analysis: unitOfAnalysis,
    primary_outcome: primaryOutcome,
    baseline_reference: baselineName,
    run_accounting: {
      total_planned_runs: totalPlannedRuns,
      completed_runs: completedRuns,
      missing_or_excluded_count: totalPlannedRuns - completedRuns,
      excluded_runs: excludedRuns,
    },
    dimensions: profile,
    negative_control_ceiling: negBound,
  });
}
