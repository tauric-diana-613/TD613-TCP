// TD613 · The House of Many Addresses — Finite Descent, Minimal Unsat Core & Pareto Acquisition (Room 4)
//
// Directly couples to TD613 FADT (`computeFadtFiberBounds`, `evaluateFadtCoordinateRecovery`)
// and Aperture v3.3-alpha (`auditTypedEpistemicDeficit`):
// - Let H be a declared finite hypothesis class, O admitted observations, H(O) consistent worlds.
// - Exact identification of target g holds iff H(O) is nonempty and g is constant over H(O).
// - H(O) = empty -> MODEL_CONFLICT_UNSAT + exact Minimal Unsatisfiable Subset (MUS).
// - |g(H(O))| >= 2 -> explicit counterworld pair (h1, h2) agreeing on O & disagreeing on g,
//   plus smallest separating observation set.
// - Compares direct finite enumeration vs incremental constraint propagation (Experiment 1).
// - Multi-objective Pareto adaptive acquisition over 4D cost vector (worst-case partition size,
//   expected information gain under declared prior, compute/time cost, disclosure/external cost),
//   explicitly testing uniform, adversarial, and misspecified priors against random & greedy baselines.

import {
  computeFadtFiberBounds,
  evaluateFadtCoordinateRecovery,
} from '../../dollhouse-fadt-reparative-assistance.js';
import { auditTypedEpistemicDeficit } from '../../aperture-v32-typed-epistemic-deficit.js';

export const FINITE_DESCENT_SCHEMA = 'td613.hma.finite-descent/v2';

function entropyBits(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let h = 0;
  for (const c of counts) {
    if (c > 0) {
      const p = c / total;
      h -= p * Math.log2(p);
    }
  }
  return h;
}

function weightedEntropyBits(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let h = 0;
  for (const w of weights) {
    if (w > 0) {
      const p = w / total;
      h -= p * Math.log2(p);
    }
  }
  return h;
}

/**
 * Evaluates H(O) via direct finite enumeration and couples exact FADT fiber bounds.
 */
export function evaluateFiniteDescent({
  hypotheses = [],
  admittedObservations = [], // [{ feature, value }]
  targetKey = 'target',
  candidateFeatures = [],
} = {}) {
  const obsList = Array.isArray(admittedObservations) ? admittedObservations : [];
  let enumerationSteps = 0;

  const surviving = [];
  for (const h of hypotheses) {
    let ok = true;
    for (const obs of obsList) {
      enumerationSteps += 1;
      if (h.features?.[obs.feature] !== obs.value) {
        ok = false;
        break;
      }
    }
    if (ok) surviving.push(h);
  }

  // Case 1: Model conflict / misspecification (H(O) = empty) -> compute Minimal Contradictory Subset (MUS)
  if (surviving.length === 0) {
    const mus = computeMinimalContradictorySubset(hypotheses, obsList);
    return Object.freeze({
      schema: FINITE_DESCENT_SCHEMA,
      status: 'MODEL_CONFLICT_UNSAT',
      exact_identified: false,
      surviving_count: 0,
      surviving_ids: Object.freeze([]),
      surviving_targets: Object.freeze([]),
      minimal_contradictory_subset: mus,
      counterworld_pair: null,
      smallest_separating_observations: null,
      fadt_fiber: null,
      enumeration_steps: enumerationSteps,
      empty_set_is_success: false,
      western_horizon_empirical_credit: 0,
    });
  }

  // Couple directly to TD613 FADT occupied-fiber bounds
  const fadtRows = surviving.map((h) => ({
    id: h.id,
    support: [String(h[targetKey])],
    coordinates: h.features || {},
  }));
  const fadtFiber = computeFadtFiberBounds(fadtRows);
  const survivingTargets = [...new Set(surviving.map((h) => String(h[targetKey])))].sort();
  const exactIdentified = fadtFiber.exact_descent_exists && survivingTargets.length === 1;

  // Case 2: Underdetermined -> extract explicit counterworld pair + smallest separating observation set
  let counterworldPair = null;
  let smallestSeparating = null;

  if (!exactIdentified && survivingTargets.length >= 2) {
    const first = surviving[0];
    const rival = surviving.find((h) => String(h[targetKey]) !== String(first[targetKey]));
    if (rival) {
      const differingFeatures = Object.keys(first.features || {}).filter(
        (k) => first.features[k] !== rival.features?.[k],
      );
      counterworldPair = Object.freeze({
        world_a: Object.freeze({ id: first.id, target: first[targetKey], features: first.features }),
        world_b: Object.freeze({ id: rival.id, target: rival[targetKey], features: rival.features }),
        agree_on_all_admitted_observations: true,
        disagree_on_target: true,
        differing_unobserved_features: Object.freeze(differingFeatures),
      });
    }

    const obsFeatures = new Set(obsList.map((o) => o.feature));
    const availableFeatures = (candidateFeatures.length > 0
      ? candidateFeatures
      : Object.keys(surviving[0].features || {})
    ).filter((f) => !obsFeatures.has(f));

    if (availableFeatures.length > 0 && availableFeatures.length <= 13) {
      const recovery = evaluateFadtCoordinateRecovery(fadtRows, availableFeatures);
      smallestSeparating = Object.freeze({
        status: recovery.status,
        best_extension: recovery.best_extension || null,
        best_extension_size: recovery.best_extension_size ?? null,
        minimal_resolving_sets: recovery.minimal_resolving_sets || Object.freeze([]),
        evaluations_run: recovery.total_evaluations ?? recovery.evaluations_run ?? 0,
      });
    } else if (availableFeatures.length > 13) {
      smallestSeparating = Object.freeze({
        status: 'UNSUPPORTED_SEARCH_SIZE',
        best_extension: null,
        best_extension_size: null,
        minimal_resolving_sets: Object.freeze([]),
        evaluations_run: 0,
      });
    }
  }

  return Object.freeze({
    schema: FINITE_DESCENT_SCHEMA,
    status: exactIdentified ? 'EXACT_IDENTIFICATION_ACHIEVED' : 'UNDERDETERMINED_EQUIVALENCE_CLASS',
    exact_identified: exactIdentified,
    identified_target: exactIdentified ? survivingTargets[0] : null,
    surviving_count: surviving.length,
    surviving_ids: Object.freeze(surviving.map((h) => h.id)),
    surviving_targets: Object.freeze(survivingTargets),
    minimal_contradictory_subset: null,
    counterworld_pair: counterworldPair,
    smallest_separating_observations: smallestSeparating,
    fadt_fiber: fadtFiber,
    enumeration_steps: enumerationSteps,
    western_horizon_empirical_credit: 0,
  });
}

/**
 * Computes an exact Minimal Contradictory Subset (MUS) via deletion-based shrinking
 * when H(O) is empty.
 */
export function computeMinimalContradictorySubset(hypotheses, observations) {
  const isConsistent = (subset) => hypotheses.some(
    (h) => subset.every((obs) => h.features?.[obs.feature] === obs.value),
  );
  if (isConsistent(observations)) return Object.freeze([]);
  let current = [...observations];
  for (let i = current.length - 1; i >= 0; i -= 1) {
    const candidate = current.filter((_, idx) => idx !== i);
    if (!isConsistent(candidate)) {
      current = candidate;
    }
  }
  return Object.freeze(current.map((o) => Object.freeze({ ...o })));
}

/**
 * Incremental Constraint-Propagation Solver (indexed bitset / inverted domain index)
 * for direct head-to-head benchmarking against naive finite enumeration (Experiment 1).
 */
export function createIncrementalConstraintSolver(hypotheses, targetKey = 'target') {
  const n = hypotheses.length;
  // Build inverted index: feature -> value -> Set of hypothesis indices
  const invertedIndex = new Map();
  for (let i = 0; i < n; i += 1) {
    const feats = hypotheses[i].features || {};
    for (const [k, v] of Object.entries(feats)) {
      if (!invertedIndex.has(k)) invertedIndex.set(k, new Map());
      const vMap = invertedIndex.get(k);
      if (!vMap.has(v)) vMap.set(v, []);
      vMap.get(v).push(i);
    }
  }

  let activeIndices = Array.from({ length: n }, (_, i) => i);
  const applied = [];
  let propagationOps = 0;

  function addConstraint(feature, value) {
    applied.push({ feature, value });
    const matching = invertedIndex.get(feature)?.get(value);
    if (!matching || matching.length === 0) {
      activeIndices = [];
      propagationOps += 1;
      return status();
    }
    const matchSet = new Set(matching);
    const next = [];
    // Iterate over the smaller set for O(min(|active|, |match|)) intersection
    if (activeIndices.length <= matching.length) {
      for (const idx of activeIndices) {
        propagationOps += 1;
        if (matchSet.has(idx)) next.push(idx);
      }
    } else {
      const actSet = new Set(activeIndices);
      for (const idx of matching) {
        propagationOps += 1;
        if (actSet.has(idx)) next.push(idx);
      }
    }
    activeIndices = next;
    return status();
  }

  function status() {
    const surviving = activeIndices.map((i) => hypotheses[i]);
    const targets = [...new Set(surviving.map((h) => String(h[targetKey])))].sort();
    return Object.freeze({
      surviving_count: surviving.length,
      surviving_ids: Object.freeze(surviving.map((h) => h.id)),
      surviving_targets: Object.freeze(targets),
      exact_identified: surviving.length > 0 && targets.length === 1,
      unsat: surviving.length === 0,
      propagation_ops: propagationOps,
      constraints_applied: applied.length,
    });
  }

  return Object.freeze({ addConstraint, status });
}

/**
 * Multi-Objective Pareto Adaptive Acquisition:
 * Evaluates candidate probes across a 4D vector WITHOUT collapsing into a hidden scalar:
 *   1. worst_case_partition_size (lower is better; minimax)
 *   2. expected_info_gain_bits under explicit declared prior (higher is better)
 *   3. compute_time_cost (lower is better)
 *   4. disclosure_external_cost (lower is better)
 * Computes exact Pareto frontier + explicit operator-weighted option + Aperture SVD audit.
 */
export function evaluateParetoAdaptiveAcquisition({
  survivingHypotheses = [],
  candidateProbes = [], // [{ id, feature, computeCost, disclosureCost }]
  targetKey = 'target',
  priorMode = 'UNIFORM', // 'UNIFORM' | 'ADVERSARIAL' | 'MISSPECIFIED'
  customPriorWeights = null,
  operatorWeights = null, // optional explicit { partition, eig, compute, disclosure }
} = {}) {
  if (survivingHypotheses.length === 0 || candidateProbes.length === 0) {
    return Object.freeze({
      schema: 'td613.hma.pareto-acquisition/v2',
      prior_mode: priorMode,
      evaluations: Object.freeze([]),
      pareto_frontier_ids: Object.freeze([]),
      minimax_best_ids: Object.freeze([]),
      eig_best_ids: Object.freeze([]),
      operator_weighted_best_id: null,
      aperture_conditioning_audit: null,
    });
  }

  // Construct explicit declared prior over surviving hypotheses
  const weights = survivingHypotheses.map((h, idx) => {
    if (customPriorWeights && Number.isFinite(customPriorWeights[h.id])) return Math.max(0, customPriorWeights[h.id]);
    if (priorMode === 'ADVERSARIAL') {
      // Concentrate prior mass on hardest-to-separate majority target cluster
      const targetCount = survivingHypotheses.filter((x) => x[targetKey] === h[targetKey]).length;
      return targetCount;
    }
    if (priorMode === 'MISSPECIFIED') {
      // Deliberately skewed 95/5 prior putting tiny weight on the rare true branch
      return idx === 0 ? 0.95 : 0.05 / Math.max(1, survivingHypotheses.length - 1);
    }
    return 1 / survivingHypotheses.length;
  });
  const wSum = weights.reduce((a, b) => a + b, 0) || 1;
  const normWeights = weights.map((w) => w / wSum);

  // Prior target entropy H(g)
  const targetWeightMap = new Map();
  survivingHypotheses.forEach((h, i) => {
    const t = String(h[targetKey]);
    targetWeightMap.set(t, (targetWeightMap.get(t) || 0) + normWeights[i]);
  });
  const priorTargetEntropy = weightedEntropyBits([...targetWeightMap.values()]);

  const evaluations = candidateProbes.map((probe) => {
    const buckets = new Map();
    survivingHypotheses.forEach((h, i) => {
      const obsVal = String(h.features?.[probe.feature] ?? 'MISSING');
      if (!buckets.has(obsVal)) buckets.set(obsVal, []);
      buckets.get(obsVal).push({ h, w: normWeights[i] });
    });

    let worstCaseTargetAmbiguity = 0;
    let worstCasePartitionSize = 0;
    let conditionalTargetEntropy = 0;

    for (const entries of buckets.values()) {
      const pBucket = entries.reduce((a, e) => a + e.w, 0);
      const distinctTargets = new Set(entries.map((e) => String(e.h[targetKey]))).size;
      if (distinctTargets > worstCaseTargetAmbiguity) worstCaseTargetAmbiguity = distinctTargets;
      if (entries.length > worstCasePartitionSize) worstCasePartitionSize = entries.length;

      const tWeights = new Map();
      for (const e of entries) {
        const t = String(e.h[targetKey]);
        tWeights.set(t, (tWeights.get(t) || 0) + e.w);
      }
      conditionalTargetEntropy += pBucket * weightedEntropyBits([...tWeights.values()]);
    }

    const eigBits = Math.max(0, Number((priorTargetEntropy - conditionalTargetEntropy).toFixed(6)));
    const computeCost = Number(probe.computeCost ?? 1);
    const disclosureCost = Number(probe.disclosureCost ?? 0);

    return Object.freeze({
      probe_id: probe.id,
      feature: probe.feature,
      outcome_branch_count: buckets.size,
      worst_case_partition_size: worstCasePartitionSize,
      worst_case_target_ambiguity: worstCaseTargetAmbiguity,
      expected_info_gain_bits: eigBits,
      compute_time_cost: computeCost,
      disclosure_external_cost: disclosureCost,
      resolves_target_in_worst_case: worstCaseTargetAmbiguity === 1,
    });
  });

  // Pareto dominance (minimizing worst_case_target_ambiguity, worst_case_partition_size,
  // compute_time_cost, disclosure_external_cost; maximizing expected_info_gain_bits)
  const dominates = (a, b) => {
    const noWorse = a.worst_case_target_ambiguity <= b.worst_case_target_ambiguity
      && a.worst_case_partition_size <= b.worst_case_partition_size
      && a.expected_info_gain_bits >= b.expected_info_gain_bits
      && a.compute_time_cost <= b.compute_time_cost
      && a.disclosure_external_cost <= b.disclosure_external_cost;
    const strictlyBetter = a.worst_case_target_ambiguity < b.worst_case_target_ambiguity
      || a.worst_case_partition_size < b.worst_case_partition_size
      || a.expected_info_gain_bits > b.expected_info_gain_bits
      || a.compute_time_cost < b.compute_time_cost
      || a.disclosure_external_cost < b.disclosure_external_cost;
    return noWorse && strictlyBetter;
  };

  const paretoFrontier = evaluations.filter(
    (cand) => !evaluations.some((other) => other.probe_id !== cand.probe_id && dominates(other, cand)),
  );

  // Minimax ties preserved explicitly
  const minWorst = Math.min(...evaluations.map((e) => e.worst_case_target_ambiguity));
  const minimaxBest = evaluations.filter((e) => e.worst_case_target_ambiguity === minWorst);
  const maxEig = Math.max(...evaluations.map((e) => e.expected_info_gain_bits));
  const eigBest = evaluations.filter((e) => Math.abs(e.expected_info_gain_bits - maxEig) < 1e-9);

  // Optional operator-declared explicit weighting
  let operatorWeightedBest = null;
  if (operatorWeights) {
    const wP = Number(operatorWeights.partition ?? 1);
    const wE = Number(operatorWeights.eig ?? 1);
    const wC = Number(operatorWeights.compute ?? 0.5);
    const wD = Number(operatorWeights.disclosure ?? 2);
    const scored = evaluations.map((e) => ({
      probe_id: e.probe_id,
      score: wE * e.expected_info_gain_bits - wP * e.worst_case_target_ambiguity - wC * e.compute_time_cost - wD * e.disclosure_external_cost,
    })).sort((a, b) => b.score - a.score);
    operatorWeightedBest = scored[0]?.probe_id || null;
  }

  // Linearized numeric feature matrix audited by Aperture v3.3-alpha (strict SPD identity covariance declared)
  const numericMatrix = candidateProbes.map((probe) => survivingHypotheses.map((h) => {
    const v = h.features?.[probe.feature];
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    let hash = 0;
    const s = String(v ?? '');
    for (let i = 0; i < s.length; i += 1) hash = (hash * 31 + s.charCodeAt(i)) % 17;
    return hash / 17;
  }));
  const m = numericMatrix.length;
  const identCov = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));
  const apertureAudit = auditTypedEpistemicDeficit({
    current_operator: numericMatrix,
    uncertainty_status: 'VALID_DECLARED',
    covariance_space: 'OBSERVATION_NOISE',
    observation_noise_covariance: identCov,
  });

  return Object.freeze({
    schema: 'td613.hma.pareto-acquisition/v2',
    prior_mode: priorMode,
    prior_target_entropy_bits: Number(priorTargetEntropy.toFixed(6)),
    prior_is_measured_confidence: false,
    cost_vector_collapsed_silently: false,
    evaluations: Object.freeze(evaluations),
    pareto_frontier_ids: Object.freeze(paretoFrontier.map((e) => e.probe_id)),
    minimax_best_ids: Object.freeze(minimaxBest.map((e) => e.probe_id)),
    minimax_tie_detected: minimaxBest.length > 1,
    eig_best_ids: Object.freeze(eigBest.map((e) => e.probe_id)),
    operator_weighted_best_id: operatorWeightedBest,
    aperture_conditioning_audit: Object.freeze({
      disposition: apertureAudit.disposition,
      deficit_class: apertureAudit.deficit_class,
      operator_rank: apertureAudit.operator_svd?.rank ?? null,
      remaining_nullity: apertureAudit.operator_svd?.remaining_nullity ?? null,
      classification_replay_stability: apertureAudit.classification_replay_stability,
    }),
  });
}
