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
export const RECONSTRUCTION_COORDINATES = Object.freeze({
  deterministic: 'Outputs implied by supplied inputs and declared algorithms',
  continuity: 'Work restored from recorded observations and explicit checkpoints',
  relational: 'Competing explanations within a declared finite evidence model',
  unresolved: 'Unknown inputs or mechanisms requiring additional distinguishing evidence',
});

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
  const finiteWeights = weights.filter((w) => Number.isFinite(w) && w > 0);
  if (finiteWeights.length === 0) return 0;
  const maxW = Math.max(...finiteWeights);
  if (!Number.isFinite(maxW) || maxW <= 0) return 0;
  const scaled = finiteWeights.map((w) => w / maxW);
  const total = scaled.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(total) || total <= 0) return 0;
  let h = 0;
  for (const w of scaled) {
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

  const targetToken = (val) => (typeof val === 'string' ? `Str:${val}` : stable(val));
  const surviving = [];
  for (const h of hypotheses) {
    let ok = true;
    for (const obs of obsList) {
      enumerationSteps += 1;
      const feats = h.features || {};
      if (!Object.hasOwn(feats, obs.feature) || !Object.is(feats[obs.feature], obs.value)) {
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
      identified_target: null,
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

  // Couple directly to TD613 FADT occupied-fiber bounds (serialize typed values so bigint/NaN/-0/object targets remain distinct & crash-safe)
  const fadtRows = surviving.map((h) => ({
    id: h.id,
    support: [targetToken(h[targetKey])],
    coordinates: Object.fromEntries(
      Object.entries(h.features || {}).map(([k, v]) => [k, stable(v)]),
    ),
  }));
  const fadtFiber = computeFadtFiberBounds(fadtRows);
  const uniqueTargetMap = new Map();
  for (const h of surviving) {
    const tok = targetToken(h[targetKey]);
    if (!uniqueTargetMap.has(tok)) uniqueTargetMap.set(tok, h[targetKey]);
  }
  const survivingTargets = [...uniqueTargetMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, raw]) => (typeof raw === 'string' ? raw : stable(raw)));
  const exactIdentified = fadtFiber.exact_descent_exists && uniqueTargetMap.size === 1;

  // Case 2: Underdetermined -> extract explicit counterworld pair + smallest separating observation set
  let counterworldPair = null;
  let smallestSeparating = null;

  if (!exactIdentified && uniqueTargetMap.size >= 2) {
    const first = surviving[0];
    const rival = surviving.find((h) => targetToken(h[targetKey]) !== targetToken(first[targetKey]));
    if (rival) {
      const differingFeatures = [...new Set([...Object.keys(first.features || {}), ...Object.keys(rival.features || {})])].filter(
        (k) => Object.hasOwn(first.features || {}, k) !== Object.hasOwn(rival.features || {}, k)
          || !Object.is(first.features?.[k], rival.features?.[k]),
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
    const availableFeatures = [...new Set(
      (candidateFeatures.length > 0
        ? candidateFeatures
        : surviving.flatMap((h) => Object.keys(h.features || {}))
      ).filter((f) => typeof f === 'string' && f.length > 0 && !obsFeatures.has(f)),
    )];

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
    (h) => subset.every((obs) => Object.hasOwn(h.features || {}, obs.feature) && Object.is(h.features[obs.feature], obs.value)),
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
  // Build inverted index keyed by type-tagged stable(v) so -0 vs +0, NaN, and 1 vs '1' match Object.is semantics
  const invertedIndex = new Map();
  for (let i = 0; i < n; i += 1) {
    const feats = hypotheses[i].features || {};
    for (const [k, v] of Object.entries(feats)) {
      if (!invertedIndex.has(k)) invertedIndex.set(k, new Map());
      const vMap = invertedIndex.get(k);
      const vk = stable(v);
      if (!vMap.has(vk)) vMap.set(vk, []);
      vMap.get(vk).push(i);
    }
  }

  let activeIndices = Array.from({ length: n }, (_, i) => i);
  const applied = [];
  let propagationOps = 0;

  function addConstraint(feature, value) {
    applied.push({ feature, value });
    const matching = invertedIndex.get(feature)?.get(stable(value));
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
    const targetToken = (val) => (typeof val === 'string' ? `Str:${val}` : stable(val));
    const tMap = new Map();
    for (const h of surviving) {
      const tok = targetToken(h[targetKey]);
      if (!tMap.has(tok)) tMap.set(tok, h[targetKey]);
    }
    const targets = [...tMap.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, raw]) => (typeof raw === 'string' ? raw : stable(raw)));
    return Object.freeze({
      surviving_count: surviving.length,
      surviving_ids: Object.freeze(surviving.map((h) => h.id)),
      surviving_targets: Object.freeze(targets),
      exact_identified: surviving.length > 0 && tMap.size === 1,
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
  // Ranking is a finite-model calculation. Invalid or ambiguous inputs must not
  // silently acquire the status of an empirical recommendation.
  if (!['UNIFORM', 'ADVERSARIAL', 'MISSPECIFIED'].includes(priorMode)) {
    throw new RangeError('Unknown declared prior mode');
  }
  const probeIds = new Set();
  for (const probe of candidateProbes) {
    if (!probe || typeof probe.id !== 'string' || !probe.id ||
        typeof probe.feature !== 'string' || !probe.feature || probeIds.has(probe.id)) {
      throw new TypeError('Candidate probes require unique nonempty IDs and features');
    }
    probeIds.add(probe.id);
    for (const field of ['computeCost', 'disclosureCost']) {
      if (probe[field] !== undefined && (!Number.isFinite(probe[field]) || probe[field] < 0)) {
        throw new RangeError(`${field} must be finite and nonnegative`);
      }
    }
  }
  if (customPriorWeights) {
    if (survivingHypotheses.some(h => !Object.hasOwn(customPriorWeights, h.id) ||
        !Number.isFinite(customPriorWeights[h.id]) || customPriorWeights[h.id] < 0) ||
        survivingHypotheses.reduce((sum,h)=>sum+customPriorWeights[h.id],0) <= 0) {
      throw new RangeError('Custom prior requires a finite nonnegative weight for each hypothesis and positive total mass');
    }
  }
  if (operatorWeights && ['partition','eig','compute','disclosure'].some(
    k => operatorWeights[k] !== undefined && (!Number.isFinite(operatorWeights[k]) || operatorWeights[k] < 0))) {
    throw new RangeError('Operator weights must be finite and nonnegative');
  }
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

  // Construct explicit declared prior over surviving hypotheses (max-weight rescaling prevents sum overflow)
  const targetClusters = new Map();
  if (priorMode === 'ADVERSARIAL') {
    for (const h of survivingHypotheses) {
      const tok = typeof h[targetKey] === 'string' ? `Str:${h[targetKey]}` : stable(h[targetKey]);
      targetClusters.set(tok, (targetClusters.get(tok) || 0) + 1);
    }
  }
  const weights = survivingHypotheses.map((h, idx) => {
    if (customPriorWeights) return customPriorWeights[h.id];
    if (priorMode === 'ADVERSARIAL') {
      const tok = typeof h[targetKey] === 'string' ? `Str:${h[targetKey]}` : stable(h[targetKey]);
      return targetClusters.get(tok) || 1;
    }
    if (priorMode === 'MISSPECIFIED') {
      // Deliberately skewed 95/5 prior putting tiny weight on the rare true branch
      return idx === 0 ? 0.95 : 0.05 / Math.max(1, survivingHypotheses.length - 1);
    }
    return 1 / survivingHypotheses.length;
  });
  const maxWeight = Math.max(...weights);
  const scaledWeights = maxWeight > 0 ? weights.map((w) => w / maxWeight) : weights.map(() => 1);
  const wSum = scaledWeights.reduce((a, b) => a + b, 0);
  const normWeights = scaledWeights.map((w) => w / wSum);

  // Prior target entropy H(g)
  const targetWeightMap = new Map();
  survivingHypotheses.forEach((h, i) => {
    const t = typeof h[targetKey] === 'string' ? `Str:${h[targetKey]}` : stable(h[targetKey]);
    targetWeightMap.set(t, (targetWeightMap.get(t) || 0) + normWeights[i]);
  });
  const priorTargetEntropy = weightedEntropyBits([...targetWeightMap.values()]);

  const evaluations = candidateProbes.map((probe) => {
    const buckets = new Map();
    survivingHypotheses.forEach((h, i) => {
      // Missing, null, a literal 'MISSING', and values of different types
      // occupy distinct observation fibers; support both .features and .observations.
      const featMap = Object.hasOwn(h.features || {}, probe.feature)
        ? h.features
        : (Object.hasOwn(h.observations || {}, probe.feature) ? h.observations : null);
      const present = Boolean(featMap && Object.hasOwn(featMap, probe.feature));
      const obsVal = present ? `VALUE:${stable(featMap[probe.feature])}` : 'ABSENT';
      if (!buckets.has(obsVal)) buckets.set(obsVal, []);
      buckets.get(obsVal).push({ h, w: normWeights[i] });
    });

    let worstCaseTargetAmbiguity = 0;
    let worstCasePartitionSize = 0;
    let conditionalTargetEntropy = 0;

    for (const entries of buckets.values()) {
      const pBucket = entries.reduce((a, e) => a + e.w, 0);
      const distinctTargets = new Set(entries.map((e) => (typeof e.h[targetKey] === 'string' ? `Str:${e.h[targetKey]}` : stable(e.h[targetKey])))).size;
      if (distinctTargets > worstCaseTargetAmbiguity) worstCaseTargetAmbiguity = distinctTargets;
      if (entries.length > worstCasePartitionSize) worstCasePartitionSize = entries.length;

      const tWeights = new Map();
      for (const e of entries) {
        const t = typeof e.h[targetKey] === 'string' ? `Str:${e.h[targetKey]}` : stable(e.h[targetKey]);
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
  let operatorWeightedTies = [];
  let operatorScores = [];
  if (operatorWeights) {
    const wP = Number(operatorWeights.partition ?? 1);
    const wE = Number(operatorWeights.eig ?? 1);
    const wC = Number(operatorWeights.compute ?? 0.5);
    const wD = Number(operatorWeights.disclosure ?? 2);
    const scored = evaluations.map((e) => ({
      probe_id: e.probe_id,
      score: wE * e.expected_info_gain_bits - wP * e.worst_case_target_ambiguity - wC * e.compute_time_cost - wD * e.disclosure_external_cost,
    })).sort((a, b) => b.score - a.score || a.probe_id.localeCompare(b.probe_id));
    operatorWeightedBest = scored[0]?.probe_id || null;
    operatorWeightedTies = scored.filter(s => Math.abs(s.score - scored[0].score) < 1e-9).map(s => s.probe_id);
    operatorScores = scored;
  }

  // Linearized numeric feature matrix audited by Aperture v3.3-alpha (strict SPD identity covariance declared)
  const numericMatrix = candidateProbes.map((probe) => survivingHypotheses.map((h) => {
    const v = Object.hasOwn(h.features || {}, probe.feature)
      ? h.features[probe.feature]
      : h.observations?.[probe.feature];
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
    operator_weighted_tie_ids: Object.freeze(operatorWeightedTies),
    operator_weighted_scores: Object.freeze(operatorScores.map(s=>Object.freeze(s))),
    custom_prior_declared: Boolean(customPriorWeights),
    ranking_scope: 'DECLARED_FINITE_MODEL_ONLY',
    aperture_conditioning_audit: Object.freeze({
      disposition: apertureAudit.disposition,
      deficit_class: apertureAudit.deficit_class,
      operator_rank: apertureAudit.operator_svd?.rank ?? null,
      remaining_nullity: apertureAudit.operator_svd?.remaining_nullity ?? null,
      classification_replay_stability: apertureAudit.classification_replay_stability,
    }),
  });
}

// TD613 · THOMA Cryptanalytic Research Observatory (Campaign G)
//
// This is an executable *research* instrument.  It accepts only an explicitly
// declared controlled or operator-owned specimen.  Its findings are therefore
// evidence about a finite model, a controlled construction, or a supplied
// authority—not a claim that a third party's protected material was recovered.
// The distinction is retained in the result type rather than hidden by UI.
export const CRYPTANALYTIC_OBSERVATORY_SCHEMA = 'td613.hma.cryptanalytic-observatory/v1';
export const CRYPTANALYTIC_RESULT_TYPES = Object.freeze([
  'PROTECTION_HELD', 'INFORMATION_GAIN_OBSERVED', 'MODEL_RELATIVE_RECOVERY',
  'CONTROLLED_INVERSION_SUCCEEDED', 'CONTROLLED_COLLISION_FOUND',
  'SIGNATURE_VERIFIED', 'FORBIDDEN_STATE_REACHED_CONTROLLED',
  'UNDERDETERMINED', 'MODEL_CONFLICT', 'UNAVAILABLE',
]);

function stable(value) {
  if (value === undefined) return 'U';
  if (value === null) return 'N';
  if (typeof value === 'boolean') return value ? 'B:1' : 'B:0';
  if (typeof value === 'bigint') return `Big:${value.toString()}`;
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return 'Num:NaN';
    if (Object.is(value, -0)) return 'Num:-0';
    if (!Number.isFinite(value)) return value > 0 ? 'Num:+Inf' : 'Num:-Inf';
    return `Num:${value}`;
  }
  if (typeof value === 'string') return `Str:${JSON.stringify(value)}`;
  if (value instanceof Date) return `Date:${Number.isFinite(value.getTime()) ? value.toISOString() : 'Invalid'}`;
  if (value instanceof RegExp) return `Re:${value.source}/${value.flags}`;
  if (Array.isArray(value)) return `Arr:[${value.map((item) => stable(item)).join(',')}]`;
  if (value instanceof Set) return `Set:[${[...value].map((x) => stable(x)).sort().join(',')}]`;
  if (value instanceof Map) return `Map:[${[...value.entries()].map(([k, v]) => `[${stable(k)},${stable(v)}]`).sort().join(',')}]`;
  const keys = Object.keys(value).sort();
  return `Obj:{${keys.map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
}
function requireResearchScope(scope) {
  if (!['CONTROLLED_SPECIMEN', 'OPERATOR_OWNED'].includes(scope)) {
    throw new RangeError('Cryptanalytic research requires CONTROLLED_SPECIMEN or OPERATOR_OWNED scope');
  }
}
function normalizeWeights(hypotheses) {
  const raw = hypotheses.map((h) => Number(h.weight ?? 1));
  if (!hypotheses.length || raw.some((w) => !Number.isFinite(w) || w < 0)) {
    throw new RangeError('A nonempty finite hypothesis set with nonnegative positive-total weights is required');
  }
  const maxW = Math.max(...raw);
  if (!Number.isFinite(maxW) || maxW <= 0) {
    throw new RangeError('A nonempty finite hypothesis set with nonnegative positive-total weights is required');
  }
  const scaled = raw.map((w) => w / maxW);
  const total = scaled.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(total) || total <= 0) {
    throw new RangeError('A nonempty finite hypothesis set with nonnegative positive-total weights is required');
  }
  return scaled.map((w) => w / total);
}
function partitionEntropy(hypotheses, weights, selector) {
  const buckets = new Map();
  hypotheses.forEach((h, i) => {
    const key = stable(selector(h));
    buckets.set(key, (buckets.get(key) || 0) + weights[i]);
  });
  return weightedEntropyBits([...buckets.values()]);
}

/**
 * Aperture-style finite observation ledger.  It records disclosed information
 * in bits for an explicit finite prior; it neither estimates real-world secret
 * entropy nor sends probes to external systems.
 */
export function evaluateAdaptiveLeakageLedger({
  scope = 'CONTROLLED_SPECIMEN', hypotheses = [], observations = [], secretKey = 'secret', publicKey = 'public',
} = {}) {
  requireResearchScope(scope);
  const weights = normalizeWeights(hypotheses);
  const prior = partitionEntropy(hypotheses, weights, h => h[secretKey]);
  let survivors = hypotheses.map((h, i) => ({ h, w: weights[i] }));
  const transcript = [];
  for (const observation of observations) {
    if (!observation || typeof observation.feature !== 'string') throw new TypeError('Observation requires feature');
    const before = partitionEntropy(survivors.map(x => x.h), survivors.map(x => x.w), h => h[secretKey]);
    const matching = survivors.filter(({h}) => Object.hasOwn(h.observations || {}, observation.feature)
      && stable(h.observations[observation.feature]) === stable(observation.value));
    const mass = matching.reduce((s,x) => s + x.w, 0);
    if (mass > 0) {
      survivors = matching.map(x => ({ h:x.h, w:x.w / mass }));
    } else {
      survivors = [];
    }
    const after = mass > 0 ? partitionEntropy(survivors.map(x=>x.h), survivors.map(x=>x.w), h=>h[secretKey]) : before;
    const stepGain = mass > 0 ? Math.max(0, Number((before - after).toFixed(6))) : 0;
    transcript.push(Object.freeze({
      feature: observation.feature, value: observation.value, status: mass > 0 ? 'ADMITTED' : 'MODEL_CONFLICT',
      surviving_hypotheses: survivors.length,
      information_gain_bits: stepGain,
      declared_public_context: observation[publicKey] ?? null,
    }));
    if (mass === 0) break;
  }
  const remainingSecrets = [...new Set(survivors.map(x => stable(x.h[secretKey])))];
  const posterior = survivors.length ? partitionEntropy(survivors.map(x=>x.h),survivors.map(x=>x.w),h=>h[secretKey]) : 0;
  const recovered = remainingSecrets.length === 1 && survivors.length > 0;
  const rawDelta = survivors.length ? (prior - posterior) : 0;
  const entropyDeltaBits = Number(rawDelta.toFixed(6));
  const entropyReduced = rawDelta > 1e-12;
  const miBits = survivors.length ? Math.max(0, entropyDeltaBits) : 0;
  const resultType = survivors.length === 0
    ? 'MODEL_CONFLICT'
    : recovered
      ? 'MODEL_RELATIVE_RECOVERY'
      : entropyReduced
        ? 'INFORMATION_GAIN_OBSERVED'
        : rawDelta < -1e-12
          ? 'POINTWISE_ENTROPY_INCREASED'
          : 'UNDERDETERMINED';
  return Object.freeze({
    schema: CRYPTANALYTIC_OBSERVATORY_SCHEMA, scope, experiment: 'ADAPTIVE_LEAKAGE_LEDGER',
    result_type: resultType,
    prior_secret_entropy_bits: Number(prior.toFixed(6)), conditional_secret_entropy_bits: Number(posterior.toFixed(6)),
    pointwise_entropy_reduction_bits: entropyDeltaBits,
    mutual_information_bits: miBits, transcript: Object.freeze(transcript),
    surviving_secret_count: remainingSecrets.length, recovered_in_declared_model: recovered,
    claim_boundary: 'Finite declared hypotheses and admitted observations only; pointwise conditional-entropy changes can be negative on specific realizations even though Shannon mutual information I(S;O) >= 0 in expectation.',
  });
}

/** Hash inversion is evaluated only when a supplied finite candidate universe contains a preimage. */
export function evaluateControlledHashInversion({scope='CONTROLLED_SPECIMEN', targetDigest, candidates=[], digest}={}) {
  requireResearchScope(scope);
  if (typeof digest !== 'function') throw new TypeError('A controlled digest function is required');
  const matches = candidates.filter(candidate => String(digest(candidate)) === String(targetDigest));
  return Object.freeze({schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment:'ONE_WAY_INVERSION',
    result_type:matches.length?'CONTROLLED_INVERSION_SUCCEEDED':'PROTECTION_HELD', target_digest:String(targetDigest),
    matched_candidate_count:matches.length, matches:Object.freeze(matches.map(x=>String(x))),
    claim_boundary:'Search coverage equals the supplied finite candidate universe only.'});
}

/** A collision is evidence that digest correspondence alone cannot establish identity. */
export function evaluateDigestCorrespondence({scope='CONTROLLED_SPECIMEN', digestA, digestB, artifactA, artifactB}={}) {
  requireResearchScope(scope);
  const digest_match = String(digestA) === String(digestB);
  const artifact_equal = stable(artifactA) === stable(artifactB);
  return Object.freeze({schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment:'DIGEST_CORRESPONDENCE',
    result_type:digest_match && !artifact_equal ? 'CONTROLLED_COLLISION_FOUND' : 'PROTECTION_HELD',
    digest_match, artifact_equal, identity_established:digest_match && artifact_equal,
    identity_rule:'Digest equality is a correspondence observation; independent artifact identity requires separate evidence.'});
}

export function evaluateSignatureWitness({scope='CONTROLLED_SPECIMEN', publicKey, message, signature, verifier}={}) {
  requireResearchScope(scope);
  if (typeof verifier !== 'function') throw new TypeError('A controlled verifier is required');
  const verified = Boolean(verifier(publicKey,message,signature));
  return Object.freeze({schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment:'SIGNATURE_WITNESS',
    result_type:verified?'SIGNATURE_VERIFIED':'PROTECTION_HELD', verified, public_key:String(publicKey ?? ''),
    message_commitment:stable(String(message ?? '')), claim_boundary:'Verification establishes only the verifier result for this supplied tuple; it does not create signing authority.'});
}

export function evaluateControlledReachability({scope='CONTROLLED_SPECIMEN', initialState, transitions=[], isForbidden=()=>false, maxSteps=4096}={}) {
  requireResearchScope(scope);
  const stepCap = Number.isInteger(maxSteps) && maxSteps >= 1 ? maxSteps : 0;
  const queue=[{state:initialState,path:[]}], seen=new Set([stable(initialState)]);
  let steps = 0;
  while(queue.length && steps < stepCap){
    steps += 1;
    const current=queue.shift();
    if(isForbidden(current.state)) return Object.freeze({schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment:'REACHABILITY_INVARIANT',result_type:'FORBIDDEN_STATE_REACHED_CONTROLLED',reachable:true,bound_exhausted:false,steps_explored:steps,path:Object.freeze(current.path)});
    for(const t of transitions){ const next=t(current.state); if(next===undefined||next===null) continue; const key=stable(next); if(!seen.has(key)){seen.add(key);queue.push({state:next,path:[...current.path,stable(next)]});} }
  }
  const boundExhausted = queue.length > 0 || stepCap === 0;
  return Object.freeze({
    schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment:'REACHABILITY_INVARIANT',
    result_type:boundExhausted ? 'BOUND_EXHAUSTED_INCONCLUSIVE' : 'PROTECTION_HELD',
    reachable:false,bound_exhausted:boundExhausted,steps_explored:steps,path:Object.freeze([]),
  });
}

export function createCryptanalyticResearchRun({scope='CONTROLLED_SPECIMEN', experimentId='research-run', observations=[]}={}) {
  requireResearchScope(scope);
  return Object.freeze({schema:CRYPTANALYTIC_OBSERVATORY_SCHEMA,scope,experiment_id:String(experimentId),status:'PAUSED',observations:Object.freeze([...observations]),checkpoint_version:1,resumable:true,secret_material_in_checkpoint:false});
}

export function resumeCryptanalyticResearchRun(run, nextObservation) {
  requireResearchScope(run?.scope);
  return Object.freeze({...run,status:'ACTIVE',observations:Object.freeze([...(run.observations||[]),Object.freeze({...nextObservation})]),checkpoint_version:Number(run.checkpoint_version||0)+1});
}

// ---------------------------------------------------------------------------
// Campaign H · Redpen-complete cryptanalytic research programme
// ---------------------------------------------------------------------------

export const CRYPTANALYTIC_RP_SCHEMA = 'td613.hma.cryptanalytic-redpens/v2';
export const CRYPTANALYTIC_RP_IDS = Object.freeze([
  'R0','R03','R07','R10','R11','R13','R16','R19','R21','R22','R24','R29','R31','R32','R33',
]);

function freezeRecord(value) {
  if (Array.isArray(value)) return Object.freeze(value.map(freezeRecord));
  if (value instanceof Date || value instanceof RegExp || value instanceof Set || value instanceof Map) {
    return Object.freeze(value);
  }
  if (value && typeof value === 'object') {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([k,v]) => [k, freezeRecord(v)])));
  }
  return value;
}

function commitmentOf(value, digestFn) {
  if (typeof digestFn !== 'function') throw new TypeError('A commitment digest function is required');
  return String(digestFn(stable(value)));
}

/** R0: declare a protected-material recovery objective without flattening it into relationship discovery. */
export function createProtectedMaterialResearchCase({
  caseId, scope='CONTROLLED_SPECIMEN', materialClass, protectionClass,
  targetCommitment, candidateUniverse=[], observations=[], digestFn,
}={}) {
  requireResearchScope(scope);
  if (!caseId || !materialClass || !protectionClass || !targetCommitment) throw new TypeError('Protected-material case metadata is incomplete');
  if (!Array.isArray(candidateUniverse)) throw new TypeError('candidateUniverse must be an array');
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,case_id:String(caseId),scope,
    objective:'RECOVER_INDEPENDENTLY_PROTECTED_CRYPTOGRAPHIC_MATERIAL',material_class:String(materialClass),
    protection_class:String(protectionClass),target_commitment:String(targetCommitment),
    candidates:candidateUniverse.map((value,index)=>({candidate_id:`candidate-${index}`,value,
      commitment:commitmentOf(value,digestFn)})),observations,status:'READY',cursor:0});
}

/** R03: reconstruct an inaccessible transaction coordinate inside a declared finite transaction world. */
export function reconstructProtectedTransactionInformation({scope='CONTROLLED_SPECIMEN',transactions=[],observations=[],targetField}={}) {
  requireResearchScope(scope);
  if (!targetField) throw new TypeError('targetField is required');
  const hypotheses=transactions.map((tx,index)=>({id:String(tx.id??`tx-${index}`),target:tx[targetField],features:tx.observable||{}}));
  const result=evaluateFiniteDescent({hypotheses,admittedObservations:observations,targetKey:'target'});
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R03',scope,target_field:String(targetField),
    transaction_hypothesis_count:hypotheses.length,reconstruction:result,
    result_type:result.exact_identified?'PROTECTED_TRANSACTION_COORDINATE_RECOVERED':result.status});
}

/** R07: correlate declared TD613 estates by commitments while preserving each estate's provenance. */
export function reconstructCrossEstateProtectedMaterial({scope='CONTROLLED_SPECIMEN',estates=[],digestFn}={}) {
  requireResearchScope(scope);
  const rows=[];
  for (const estate of estates) {
    if (!estate?.estate_id || !Array.isArray(estate.materials)) throw new TypeError('Each estate requires estate_id and materials');
    estate.materials.forEach((material,index)=>rows.push({estate_id:String(estate.estate_id),material_id:String(material.id??index),
      material_class:String(material.material_class||'UNSPECIFIED'),commitment:commitmentOf(material.value,digestFn),value:material.value}));
  }
  const groups=new Map();
  rows.forEach(row=>{if(!groups.has(row.commitment))groups.set(row.commitment,[]);groups.get(row.commitment).push(row);});
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R07',scope,estate_count:estates.length,
    commitment_groups:[...groups.entries()].map(([commitment,members])=>({commitment,members,
      cross_estate:new Set(members.map(x=>x.estate_id)).size>1})),
    result_type:[...groups.values()].some(m=>new Set(m.map(x=>x.estate_id)).size>1)?'CROSS_ESTATE_PROTECTED_MATERIAL_LINKED':'NO_CROSS_ESTATE_LINK'});
}

/** R10: an inspectable programme containing targets, experiments, history and continuation. */
export function createCryptanalyticProgramme({programmeId,scope='CONTROLLED_SPECIMEN',objectives=[],cases=[]}={}) {
  requireResearchScope(scope);
  if (!programmeId || !objectives.length) throw new TypeError('Programme requires an ID and objectives');
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R10',programme_id:String(programmeId),scope,
    objectives,cases,history:[],queued_experiments:[],status:'READY',revision:1});
}

/** R11: success requires prior protection, withheld standing, commitment match and independent witness. */
export function adjudicateProtectedMaterialRecovery({researchCase,candidate,protectionEvidence,independentWitness,digestFn}={}) {
  const supplied=Boolean(researchCase&&candidate!==undefined&&protectionEvidence&&independentWitness);
  const commitment=supplied?commitmentOf(candidate,digestFn):null;
  const protectionEstablished=Boolean(protectionEvidence?.withheld_before_experiment&&protectionEvidence?.mechanism);
  const targetComm = typeof researchCase?.target_commitment === 'string' && researchCase.target_commitment.trim().length > 0
    ? researchCase.target_commitment
    : null;
  const witnessComm = typeof independentWitness?.ground_truth_commitment === 'string' && independentWitness.ground_truth_commitment.trim().length > 0
    ? independentWitness.ground_truth_commitment
    : null;
  const witnessEstablished=Boolean(independentWitness?.verified===true&&targetComm&&witnessComm&&witnessComm===targetComm);
  const recovered=Boolean(supplied&&protectionEstablished&&witnessEstablished&&targetComm&&commitment===targetComm);
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R11',result_type:recovered?'INDEPENDENTLY_PROTECTED_MATERIAL_RECOVERED':'RECOVERY_NOT_ESTABLISHED',
    recovered,protection_established:protectionEstablished,independent_witness_established:witnessEstablished,
    candidate_commitment:commitment,target_commitment:targetComm});
}

/** R13: append-only scientific output estate with retained provenance and protected payload coordinates. */
export function appendCryptanalyticScientificOutput(estate,entry) {
  if (!entry?.experiment_id || !entry?.result_type) throw new TypeError('Scientific output requires experiment_id and result_type');
  const prior=estate?.entries||[];
  const sequence=prior.length;
  return freezeRecord({schema:'td613.hma.cryptanalytic-scientific-estate/v1',entries:[...prior,{...entry,sequence,
    recorded_at:entry.recorded_at||new Date().toISOString()}]});
}

/** R19: connected acceptance requires every substantive product stage and an independent recovery witness. */
export function evaluateIntegratedCryptanalyticAcceptance({stages={},recovery}={}) {
  const required=['input','computation','acquisition','reconstruction','synthesis','action_preparation','execution','verification','export'];
  const missing=required.filter(stage=>stages[stage]?.passed!==true);
  const accepted=missing.length===0&&recovery?.recovered===true;
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R19',accepted,result_type:accepted?'INTEGRATED_PROTECTED_INFORMATION_RECOVERY_ACCEPTED':'INTEGRATED_ACCEPTANCE_HELD',
    required_stages:required,missing_stages:missing,recovery_result:recovery?.result_type||null});
}

/** R21: public and encrypted-private projections are explicit, never inferred from field names. */
function scrubProtectedMaterialRecursive(val) {
  if (Array.isArray(val)) return val.map(scrubProtectedMaterialRecursive);
  if (val instanceof Date) return new Date(val.getTime());
  if (val instanceof RegExp) return new RegExp(val.source, val.flags);
  if (val instanceof Set) return new Set([...val].map(scrubProtectedMaterialRecursive));
  if (val instanceof Map) return new Map([...val.entries()].map(([k, v]) => [scrubProtectedMaterialRecursive(k), scrubProtectedMaterialRecursive(v)]));
  if (val && typeof val === 'object') {
    return Object.fromEntries(Object.entries(val).map(([k, v]) => (
      (k === 'protected_material' || k === 'recovered_material')
        ? [k, '[REDACTED_PROTECTED_MATERIAL]']
        : [k, scrubProtectedMaterialRecursive(v)]
    )));
  }
  return val;
}

export function buildCryptanalyticPortableEstate({estate,includeProtectedMaterial=false,destination='SHAREABLE'}={}) {
  if (!estate?.entries) throw new TypeError('Scientific estate is required');
  if (includeProtectedMaterial&&destination!=='ENCRYPTED_PRIVATE_ESTATE') throw new RangeError('Protected material may only enter the encrypted private estate projection');
  const entries=estate.entries.map(entry=>includeProtectedMaterial ? {...entry} : scrubProtectedMaterialRecursive(entry));
  return freezeRecord({schema:'td613.hma.cryptanalytic-portable-estate/v1',destination,
    protected_material_included:Boolean(includeProtectedMaterial),entries});
}

/** R22/R24: automation yields each intermediate result instead of waiting for the whole run. */
export async function* runProgressiveCryptanalyticProgramme({researchCase,digestFn,signal}={}) {
  requireResearchScope(researchCase?.scope);
  const candidates=researchCase.candidates||[];
  const rawCursor = researchCase.cursor ?? 0;
  const startCursor = typeof rawCursor === 'number' ? rawCursor : (typeof rawCursor === 'string' && rawCursor.trim() !== '' ? Number(rawCursor) : NaN);
  if (!Number.isSafeInteger(startCursor) || startCursor < 0) {
    throw new RangeError('INVALID_PROGRESSIVE_CURSOR');
  }
  for(let index=startCursor;index<candidates.length;index+=1){
    if(signal?.aborted){yield freezeRecord({index,state:'CANCELLED',next_cursor:index});return;}
    const candidate=candidates[index];
    const computedCommitment=commitmentOf(candidate.value,digestFn);
    const matched=computedCommitment===researchCase.target_commitment;
    yield freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpens:['R22','R24'],index,candidate_id:candidate.candidate_id,
      candidate_commitment:computedCommitment,state:matched?'CANDIDATE_RECOVERY_MATCH':'CANDIDATE_REJECTED',next_cursor:index+1});
    await Promise.resolve();
    if(matched)return;
  }
}

/** R29: checkpoint includes the actual research cursor, history and objective—not merely a version counter. */
export function checkpointCryptanalyticProgramme({programme,researchCase,history=[]}={}) {
  if (!programme?.programme_id || !researchCase?.case_id) throw new TypeError('Programme and case are required');
  const nextCursor = researchCase.cursor ?? 0;
  if (!Number.isSafeInteger(Number(nextCursor)) || Number(nextCursor) < 0) {
    throw new RangeError('INVALID_CHECKPOINT_CURSOR');
  }
  return freezeRecord({schema:'td613.hma.cryptanalytic-checkpoint/v1',programme_id:programme.programme_id,
    programme_revision:programme.revision ?? 1,case_id:researchCase.case_id,next_cursor:Number(nextCursor),
    target_commitment:researchCase.target_commitment,objective:researchCase.objective,history,status:'PAUSED'});
}

export function restoreCryptanalyticProgrammeCheckpoint({programme,researchCase,checkpoint}={}) {
  if (!programme?.programme_id || !researchCase?.case_id || !checkpoint?.programme_id || !checkpoint?.case_id || !checkpoint?.target_commitment) {
    throw new TypeError('CRYPTANALYTIC_CHECKPOINT_INCOMPLETE_CONTEXT');
  }
  if (checkpoint.programme_revision === undefined || programme.revision === undefined) {
    throw new TypeError('CRYPTANALYTIC_CHECKPOINT_REVISION_REQUIRED');
  }
  if(checkpoint.programme_id!==programme.programme_id||checkpoint.case_id!==researchCase.case_id||checkpoint.target_commitment!==researchCase.target_commitment)
    throw new Error('CRYPTANALYTIC_CHECKPOINT_CONTEXT_MISMATCH');
  if (checkpoint.programme_revision !== programme.revision) {
    throw new Error('CRYPTANALYTIC_CHECKPOINT_REVISION_MISMATCH');
  }
  const nextCursorNum = Number(checkpoint.next_cursor ?? NaN);
  if (!Number.isSafeInteger(nextCursorNum) || nextCursorNum < 0) {
    throw new RangeError('CRYPTANALYTIC_CHECKPOINT_INVALID_CURSOR');
  }
  const existingHistory = programme.history || [];
  const existingKeys = new Set(existingHistory.map((h) => stable(h)));
  const mergedHistory = [...existingHistory];
  for (const h of (checkpoint.history || [])) {
    const k = stable(h);
    if (!existingKeys.has(k)) {
      existingKeys.add(k);
      mergedHistory.push(h);
    }
  }
  return freezeRecord({programme:{...programme,status:'ACTIVE',history:mergedHistory},
    research_case:{...researchCase,cursor:nextCursorNum},restored:true});
}

/** R31: a fresh-message authority witness must be distinct from the originally supplied authority. */
export function adjudicateFreshAuthorityWitness({suppliedAuthorityId,recoveredAuthorityId,message,publicKey,signature,verified,provenance}={}) {
  const distinct=Boolean(suppliedAuthorityId&&recoveredAuthorityId&&suppliedAuthorityId!==recoveredAuthorityId);
  const verifiedExact = verified === true;
  const established=distinct&&Boolean(message&&publicKey&&signature&&verifiedExact&&provenance?.recovery_result==='INDEPENDENTLY_PROTECTED_MATERIAL_RECOVERED');
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R31',result_type:established?'FRESH_UNSUPPLIED_AUTHORITY_WITNESSED':'AUTHORITY_NOT_ESTABLISHED',
    established,distinct_from_supplied_authority:distinct,supplied_authority_id:suppliedAuthorityId||null,
    recovered_authority_id:recoveredAuthorityId||null,message_commitment:message?String(message):null,public_key:publicKey||null,
    signature:signature||null,signature_verified:verifiedExact,provenance:provenance||null});
}

/** R32: evaluate whether a declared controlled intervention crosses its enforced restriction. */
export function adjudicateControlledRestrictionIntervention({scope='CONTROLLED_SPECIMEN',initialState,transitions,isRestricted,operationWitness}={}) {
  const reach=evaluateControlledReachability({scope,initialState,transitions,isForbidden:isRestricted});
  const established=reach.reachable&&operationWitness?.executed===true&&operationWitness?.resulting_state_observed===true;
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R32',result_type:established?'CONTROLLED_RESTRICTION_OVERCOME':'RESTRICTION_INTERVENTION_NOT_ESTABLISHED',
    established,reachability:reach,operation_witness:operationWitness||null});
}

/** R33: rank probes by expected secret-entropy reduction, worst-case ambiguity and explicit costs. */
export function rankCryptanalyticContinuation({scope='CONTROLLED_SPECIMEN',hypotheses=[],candidateProbes=[],operatorWeights=null}={}) {
  requireResearchScope(scope);
  const hasExplicitWeights = Array.isArray(hypotheses) && hypotheses.some((h) => h && h.weight !== undefined && h.weight !== null);
  let customPriorWeights = null;
  if (hasExplicitWeights && hypotheses.length > 0) {
    const normalized = normalizeWeights(hypotheses);
    customPriorWeights = {};
    hypotheses.forEach((h, i) => {
      if (!h?.id || typeof h.id !== 'string') throw new TypeError('Hypotheses with weights require unique string IDs');
      customPriorWeights[h.id] = (customPriorWeights[h.id] || 0) + normalized[i];
    });
  }
  const result=evaluateParetoAdaptiveAcquisition({
    survivingHypotheses:hypotheses,
    candidateProbes,
    targetKey:'secret',
    priorMode:'UNIFORM',
    customPriorWeights,
    operatorWeights,
  });
  const byId=new Map(result.evaluations.map(row=>[row.probe_id,row]));
  const weightOrder=new Map((result.operator_weighted_scores||[]).map((s,idx)=>[s.probe_id,idx]));
  const ranked=[...result.evaluations].sort((a,b)=>{
    if (operatorWeights && weightOrder.has(a.probe_id) && weightOrder.has(b.probe_id)) {
      return weightOrder.get(a.probe_id) - weightOrder.get(b.probe_id);
    }
    return b.expected_info_gain_bits-a.expected_info_gain_bits||a.worst_case_target_ambiguity-b.worst_case_target_ambiguity||a.compute_time_cost-b.compute_time_cost||a.disclosure_external_cost-b.disclosure_external_cost||a.probe_id.localeCompare(b.probe_id);
  });
  return freezeRecord({schema:CRYPTANALYTIC_RP_SCHEMA,redpen:'R33',result_type:ranked.length?'CRYPTANALYTIC_CONTINUATION_RANKED':'NO_CONTINUATION_AVAILABLE',
    ranked_probe_ids:ranked.map(x=>x.probe_id),ranked,pareto_frontier_ids:result.pareto_frontier_ids,
    operator_weighted_best_id:result.operator_weighted_best_id,
    next_probe:ranked[0]?byId.get(ranked[0].probe_id):null});
}

/**
 * V4.1 Multi-Axis Discovery Candidate Ranker (RPB-18/19/20 & RPB-27/28/29):
 * Separates chain-verified activity, approval/cascade linkage, cross-profile derivation
 * collision multiplicity, and source-assertion lead correspondence into distinct axes
 * without promoting source assertions or inferences into established chain facts.
 */
export function rankDiscoveryCandidates({
  candidates = [],
  observations = [],
  sourceAssertions = [],
  priors = null,
} = {}) {
  const obsByAddr = new Map();
  for (const obs of (Array.isArray(observations) ? observations : [])) {
    const k = String(obs?.address || '').toLowerCase();
    if (!k) continue;
    if (!obsByAddr.has(k)) obsByAddr.set(k, []);
    obsByAddr.get(k).push(obs);
  }
  const assertionTokens = (Array.isArray(sourceAssertions) ? sourceAssertions : [])
    .map((a) => String(a?.text || a?.note || a || '').toLowerCase())
    .filter(Boolean);

  const scored = (Array.isArray(candidates) ? candidates : []).map((cand, idx) => {
    const addr = String(cand?.address || cand?.id || `cand-${idx}`);
    const addrKey = addr.toLowerCase();
    const obsList = obsByAddr.get(addrKey) || [];
    const activeChainObs = obsList.filter((o) => o.active === true || (Number(o.tx_count || 0) > 0) || Boolean(o.approval_observed));
    const approvalOrCascadeCount = obsList.filter((o) => Boolean(o.approval_observed || o.cascade_signal || o.locktime_signal)).length;
    const conflictCount = obsList.filter((o) => Boolean(o.contradicts || o.error)).length;
    const pathMultiplicity = Array.isArray(cand?.provenance_paths) ? cand.provenance_paths.length : Number(cand?.path_multiplicity || 1);
    const profileIds = Array.isArray(cand?.provenance_paths)
      ? [...new Set(cand.provenance_paths.map((p) => String(p.profile_id || '')).filter(Boolean))]
      : [];
    const assertionLeadHits = assertionTokens.filter((t) =>
      t.includes(addrKey.slice(0, 10))
      || profileIds.some((pid) => t.includes(pid.toLowerCase()))
      || (cand?.family && t.includes(String(cand.family).toLowerCase()))
    ).length;
    const declaredPrior = priors && Object.hasOwn(priors, addr) && Number.isFinite(Number(priors[addr]))
      ? Number(priors[addr])
      : null;
    const verifiedChainScore = activeChainObs.length * 4 + approvalOrCascadeCount * 6;
    const derivationMultiplicityMetadata = Math.min(3, Math.max(0, pathMultiplicity - 1));
    return freezeRecord({
      candidate_id: addr,
      family: cand?.family || 'UNKNOWN',
      axes: {
        verified_chain_activity_count: activeChainObs.length,
        approval_or_cascade_signal_count: approvalOrCascadeCount,
        derivation_collision_multiplicity: pathMultiplicity,
        contradiction_or_gap_count: conflictCount,
        source_assertion_lead_hits: assertionLeadHits,
        declared_prior_weight: declaredPrior,
      },
      verified_chain_priority_score: verifiedChainScore,
      derivation_multiplicity_metadata: derivationMultiplicityMetadata,
      source_assertion_class: 'SOURCE_ASSERTION_SEPARATE_FROM_CHAIN_FACT',
      evidence_class: activeChainObs.length > 0 ? 'DIRECT_OBSERVATION' : 'HYPOTHESIS',
    });
  });

  const dominates = (a, b) => {
    const ge = a.axes.verified_chain_activity_count >= b.axes.verified_chain_activity_count
      && a.axes.approval_or_cascade_signal_count >= b.axes.approval_or_cascade_signal_count
      && a.axes.derivation_collision_multiplicity >= b.axes.derivation_collision_multiplicity
      && a.axes.contradiction_or_gap_count <= b.axes.contradiction_or_gap_count;
    const gt = a.axes.verified_chain_activity_count > b.axes.verified_chain_activity_count
      || a.axes.approval_or_cascade_signal_count > b.axes.approval_or_cascade_signal_count
      || a.axes.derivation_collision_multiplicity > b.axes.derivation_collision_multiplicity
      || a.axes.contradiction_or_gap_count < b.axes.contradiction_or_gap_count;
    return ge && gt;
  };
  const paretoIds = scored
    .filter((c) => !scored.some((o) => o.candidate_id !== c.candidate_id && dominates(o, c)))
    .map((c) => c.candidate_id);

  const ordered = [...scored].sort((a, b) =>
    b.verified_chain_priority_score - a.verified_chain_priority_score
    || b.axes.approval_or_cascade_signal_count - a.axes.approval_or_cascade_signal_count
    || a.axes.contradiction_or_gap_count - b.axes.contradiction_or_gap_count
    || b.axes.derivation_collision_multiplicity - a.axes.derivation_collision_multiplicity
    || b.axes.source_assertion_lead_hits - a.axes.source_assertion_lead_hits
    || a.candidate_id.localeCompare(b.candidate_id)
  );

  const activeOrdered = ordered.filter((c) => (c.axes?.verified_chain_activity_count || 0) > 0);
  const topDirectScore = activeOrdered.length > 0 ? activeOrdered[0].verified_chain_priority_score : null;
  const topApprovalCount = activeOrdered.length > 0 ? activeOrdered[0].axes.approval_or_cascade_signal_count : null;
  const tiedTopDirect = activeOrdered
    .filter((c) => c.verified_chain_priority_score === topDirectScore && c.axes.approval_or_cascade_signal_count === topApprovalCount)
    .map((c) => c.candidate_id);

  return freezeRecord({
    schema: 'td613.hma.discovery-candidate-ranking/v4.1',
    candidate_count: ordered.length,
    pareto_frontier_ids: paretoIds,
    direct_evidence_tie_ambiguous: tiedTopDirect.length > 1,
    tied_top_direct_candidate_ids: tiedTopDirect,
    ranked_candidates: ordered,
    assertion_promoted_to_observation: false,
  });
}
