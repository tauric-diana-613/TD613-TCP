/**
 * @fileoverview TD613 Dollhouse FADT Reparative Assistance Engine.
 *
 * Implements PR #752's Finite Admissibility Descent Theorem reparative operationalization:
 *
 * 1. Universally Sound Action Support & Stage-Erasure Gap:
 *    - Given fiber F_y = { x \in X | \pi_R(x) = y }:
 *      I_y = \bigcap_{x \in F_y} K_x  (largest universally sound surviving support)
 *      U_y = \bigcup_{x \in F_y} K_x  (union support)
 *      \Gamma_y = U_y \setminus I_y   (irreducible stage-erasure gap)
 *    - When \Gamma_y \neq \emptyset, any a \in I_y can be executed immediately without
 *      widening any antecedent K_x.
 *
 * 2. Distinguishing Hitting-Set Coordinate Evaluator:
 *    - Searches coordinate subsets S \subseteq (X \setminus R) ordered by cardinality.
 *    - Evaluates subfibers F_{y'} under coordinate retention S.
 *    - Identifies minimal coordinate extension(s) that restore exact descent (\Gamma = \emptyset).
 *    - Handles non-submodular / XOR coordinate interactions (Counterexample 2).
 *
 * 3. Sharp Discrepancy Identity Evaluator:
 *    - Evaluates candidate rule A_y:
 *      |A_y \setminus I_y| + |U_y \setminus A_y| = |\Gamma_y| + |A_y \setminus U_y| + |I_y \setminus A_y|
 *    - Rejects any candidate rule that widens beyond U_y (A_y \setminus U_y \neq \emptyset)
 *      under REJECT_UNLAWFUL_WIDENING.
 */

export const DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA = 'td613.dollhouse.fadt-reparative-assistance/v0.1';
export const DOLLHOUSE_FADT_DISCREPANCY_IDENTITY_SCHEMA = 'td613.dollhouse.fadt-discrepancy-identity/v0.1';
export const FADT_MAX_COORDINATE_EVALUATION_BUDGET = 10000;

export const FADT_REPARATIVE_LAWS = Object.freeze({
  exact_finite_admissibility_descent: true,
  universally_sound_support_never_widens_antecedents: true,
  sharp_discrepancy_identity_holds_universally: true,
  unlawful_widening_rejected: true,
  unoccupied_quotient_has_no_authority: true
});

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export function normalizeSupportArray(arr) {
  if (!Array.isArray(arr)) return [];
  const set = new Set();
  for (const item of arr) {
    if (typeof item !== 'string' || !item.trim()) {
      throw new TypeError('Action support items must be non-empty strings');
    }
    set.add(item.trim());
  }
  return [...set].sort();
}

/**
 * Computes intersection support (I_y), union support (U_y), and the irreducible gap (\Gamma_y)
 * for a declared preimage fiber.
 *
 * Fully supports occupied antecedent states with an explicit empty action support [].
 */
export function computeFadtFiberBounds(fiberRows = []) {
  if (!Array.isArray(fiberRows) || fiberRows.length === 0) {
    throw new TypeError('fiberRows must be a non-empty array of antecedent states with supports');
  }

  const supports = fiberRows.map((row, idx) => {
    const rawSupport = row.support ?? row.actions;
    if (!Array.isArray(rawSupport)) {
      throw new TypeError(`fiberRows[${idx}] must contain a support array`);
    }
    return normalizeSupportArray(rawSupport);
  });

  const unionSet = new Set();
  supports.forEach(s => s.forEach(a => unionSet.add(a)));
  const unionSupport = [...unionSet].sort();

  let intersectionSupport = [];
  if (supports.length > 0 && supports[0].length > 0) {
    const intersectionSet = new Set(supports[0]);
    for (let i = 1; i < supports.length; i++) {
      for (const a of [...intersectionSet]) {
        if (!supports[i].includes(a)) {
          intersectionSet.delete(a);
        }
      }
    }
    intersectionSupport = [...intersectionSet].sort();
  }

  const gapSet = new Set(unionSupport.filter(a => !intersectionSupport.includes(a)));
  const irreducibleGap = [...gapSet].sort();

  const exact = irreducibleGap.length === 0;

  return deepFreeze({
    antecedent_count: fiberRows.length,
    union_support: unionSupport,
    union_cardinality: unionSupport.length,
    intersection_support: intersectionSupport,
    intersection_cardinality: intersectionSupport.length,
    irreducible_gap: irreducibleGap,
    irreducible_gap_cardinality: irreducibleGap.length,
    exact_descent_exists: exact,
    universally_sound_available: intersectionSupport.length > 0,
    disposition: exact ? 'EXACT_DESCENT' : 'HOLD_IRREDUCIBLE_GAP',
    laws: FADT_REPARATIVE_LAWS
  });
}

function getSubsets(array) {
  const result = [];
  const n = array.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    const sub = [];
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) sub.push(array[i]);
    }
    result.push(sub);
  }
  // Sort subsets by cardinality (size 1, 2, ..., n)
  result.sort((a, b) => a.length - b.length);
  return result;
}

/**
 * Encodes an individual coordinate value into an unambiguous typed token.
 * Distinguishes:
 * - missing: 'm:missing'
 * - null: 'z:null'
 * - boolean: 'b:1' / 'b:0'
 * - number (finite): 'n:' + (Object.is(n, -0) ? '0' : String(n))
 * - string: 's:' + JSON.stringify(s)
 * Rejects unsupported coordinate data: non-finite numbers (NaN, Infinity),
 * undefined, symbols, bigints, functions, objects, arrays.
 */
export function encodeFadtCoordinateValue(coords, coordinateName) {
  if (coords == null) {
    return 'm:missing';
  }
  if (typeof coords !== 'object' || Array.isArray(coords)) {
    throw new TypeError(`Unsupported coordinate container: expected plain object or nullish for coordinate "${coordinateName}", received ${Array.isArray(coords) ? 'array' : typeof coords}`);
  }

  if (!Object.prototype.hasOwnProperty.call(coords, coordinateName)) {
    return 'm:missing';
  }

  const val = coords[coordinateName];

  if (val === undefined) {
    throw new TypeError(`Unsupported coordinate data: explicit undefined for coordinate "${coordinateName}"`);
  }

  if (val === null) {
    return 'z:null';
  }

  const t = typeof val;

  if (t === 'boolean') {
    return val ? 'b:1' : 'b:0';
  }

  if (t === 'number') {
    if (!Number.isFinite(val)) {
      throw new TypeError(`Unsupported coordinate data: non-finite number (${val}) for coordinate "${coordinateName}"`);
    }
    return `n:${Object.is(val, -0) ? '0' : String(val)}`;
  }

  if (t === 'string') {
    return `s:${JSON.stringify(val)}`;
  }

  throw new TypeError(`Unsupported coordinate data: type "${t}" for coordinate "${coordinateName}"`);
}

/**
 * Encodes an ordered coordinate subset tuple into an unambiguous partition key.
 * Format: JSON array of [coordinateName, typedValueToken] pairs.
 */
export function encodeFadtPartitionKey(subset, coords) {
  const tuple = subset.map(c => [c, encodeFadtCoordinateValue(coords, c)]);
  return JSON.stringify(tuple);
}

/**
 * Evaluates candidate conditioning coordinates to find the minimal coordinate extension
 * that partitions a colliding fiber into subfibers with constant action support (\Gamma = \emptyset).
 *
 * Correctly evaluates multi-coordinate combinations to handle non-submodular / XOR interactions.
 */
export function evaluateFadtCoordinateRecovery(collidingFiberRows = [], candidateCoordinates = []) {
  if (!Array.isArray(collidingFiberRows) || collidingFiberRows.length === 0) {
    throw new TypeError('collidingFiberRows must be a non-empty array of antecedent records');
  }
  if (!Array.isArray(candidateCoordinates) || candidateCoordinates.length === 0) {
    throw new TypeError('candidateCoordinates must be a non-empty array of coordinate names');
  }

  const baseBounds = computeFadtFiberBounds(collidingFiberRows);
  if (baseBounds.exact_descent_exists) {
    return deepFreeze({
      schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
      status: 'ALREADY_EXACT_NO_RECOVERY_NEEDED',
      base_bounds: baseBounds,
      minimal_resolving_sets: [],
      best_extension: null,
      laws: FADT_REPARATIVE_LAWS
    });
  }

  const uniqueCoords = [...new Set(candidateCoordinates)];
  const n = uniqueCoords.length;

  // Preflight work calculation: total non-empty subsets = 2^n - 1
  // If n >= 14, 2^n - 1 >= 16383 > FADT_MAX_COORDINATE_EVALUATION_BUDGET (10000)
  if (n >= 14) {
    return deepFreeze({
      schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
      status: 'UNSUPPORTED_SEARCH_SIZE',
      held: true,
      evaluations_run: 0,
      candidate_coordinate_count: n,
      budget_exceeded: true,
      budget_limit: FADT_MAX_COORDINATE_EVALUATION_BUDGET,
      reason: `Coordinate set size ${n} exceeds finite search budget (${FADT_MAX_COORDINATE_EVALUATION_BUDGET} evaluations). Search aborted without asserting mathematical nonexistence.`,
      laws: FADT_REPARATIVE_LAWS
    });
  }

  const allSubsets = getSubsets(uniqueCoords);
  const resolvingSubsets = [];
  const evaluations = [];

  for (const subset of allSubsets) {
    // Partition rows by coordinates in subset
    const groups = new Map();
    for (const row of collidingFiberRows) {
      const coords = Object.prototype.hasOwnProperty.call(row, 'coordinates')
        ? row.coordinates
        : (Object.prototype.hasOwnProperty.call(row, 'antecedent') ? row.antecedent : row);
      const key = encodeFadtPartitionKey(subset, coords);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }

    // Check if every partition group has Gamma = \emptyset
    let subsetResolves = true;
    let maxSubGap = 0;
    const subfibers = [];

    for (const [key, rows] of groups.entries()) {
      const bounds = computeFadtFiberBounds(rows);
      subfibers.push({ partition_key: key, count: rows.length, bounds });
      if (!bounds.exact_descent_exists) {
        subsetResolves = false;
        maxSubGap = Math.max(maxSubGap, bounds.irreducible_gap_cardinality);
      }
    }

    evaluations.push({
      coordinates: subset,
      size: subset.length,
      partition_count: groups.size,
      resolves: subsetResolves,
      max_subfiber_gap: maxSubGap
    });

    if (subsetResolves) {
      resolvingSubsets.push(subset);
    }
  }

  // Filter resolving subsets to minimal subsets (no subset is a proper superset of another resolving subset)
  const minimalResolvingSets = resolvingSubsets.filter(cand =>
    !resolvingSubsets.some(other =>
      other.length < cand.length && other.every(c => cand.includes(c))
    )
  );

  const bestExtension = minimalResolvingSets[0] || null;

  return deepFreeze({
    schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
    status: minimalResolvingSets.length > 0
      ? 'RESTORING_COORDINATE_EXTENSION_FOUND'
      : 'NO_EXACT_RESTORING_COORDINATE_FOUND',
    base_gap: baseBounds.irreducible_gap,
    base_gap_cardinality: baseBounds.irreducible_gap_cardinality,
    minimal_resolving_sets: minimalResolvingSets,
    best_extension: bestExtension,
    best_extension_size: bestExtension ? bestExtension.length : null,
    total_evaluations: evaluations.length,
    evaluations_truncated: evaluations.length > 32,
    evaluations: evaluations.slice(0, 32),
    laws: FADT_REPARATIVE_LAWS
  });
}

/**
 * Evaluates the Sharp Discrepancy Identity for a proposed candidate action rule A_y:
 *   |A_y \setminus I_y| + |U_y \setminus A_y| = |\Gamma_y| + |A_y \setminus U_y| + |I_y \setminus A_y|
 */
export function evaluateFadtDiscrepancyIdentity(candidateSupport = [], fiberRows = []) {
  const bounds = computeFadtFiberBounds(fiberRows);
  const candidate = normalizeSupportArray(candidateSupport);

  const unionSet = new Set(bounds.union_support);
  const intersectionSet = new Set(bounds.intersection_support);
  const gapSet = new Set(bounds.irreducible_gap);
  const candidateSet = new Set(candidate);

  // LHS components
  const falseAdmissions = candidate.filter(a => !intersectionSet.has(a));
  const omissions = bounds.union_support.filter(a => !candidateSet.has(a));
  const discrepancyScore = falseAdmissions.length + omissions.length;

  // RHS components
  const outsideUnion = candidate.filter(a => !unionSet.has(a));
  const omittedIntersection = bounds.intersection_support.filter(a => !candidateSet.has(a));
  const rhs = bounds.irreducible_gap_cardinality + outsideUnion.length + omittedIntersection.length;

  const identityVerified = (discrepancyScore === rhs);
  const unlawfulWidening = outsideUnion.length > 0;
  const universallySound = falseAdmissions.length === 0;
  const universallyComplete = omissions.length === 0;
  const insideEnvelope = (!unlawfulWidening && omittedIntersection.length === 0);
  const achievesGapLowerBound = (discrepancyScore === bounds.irreducible_gap_cardinality);

  let disposition;
  let recommendation;

  if (unlawfulWidening) {
    disposition = 'REJECT_UNLAWFUL_WIDENING';
    recommendation = 'REJECT_CANDIDATE_CONTAINS_ACTIONS_NEVER_LAWFUL_UNDER_ANY_ANTECEDENT';
  } else if (universallySound) {
    disposition = 'ACCEPT_UNIVERSALLY_SOUND';
    recommendation = achievesGapLowerBound
      ? 'ACCEPT_LARGEST_UNIVERSALLY_SOUND_SUPPORT'
      : 'ACCEPT_RESTRICTED_SOUND_SUBSET';
  } else {
    disposition = 'PROPOSE_SOUND_SUBSET_INSTEAD';
    recommendation = 'RESTRICT_RULE_TO_INTERSECTION_SUPPORT_TO_ELIMINATE_FALSE_ADMISSIONS';
  }

  return deepFreeze({
    schema: DOLLHOUSE_FADT_DISCREPANCY_IDENTITY_SCHEMA,
    candidate_support: candidate,
    candidate_cardinality: candidate.length,
    union_support: bounds.union_support,
    intersection_support: bounds.intersection_support,
    irreducible_gap: bounds.irreducible_gap,
    false_admissions: falseAdmissions,
    false_admission_cardinality: falseAdmissions.length,
    omissions: omissions,
    omission_cardinality: omissions.length,
    outside_union: outsideUnion,
    outside_union_cardinality: outsideUnion.length,
    omitted_intersection: omittedIntersection,
    omitted_intersection_cardinality: omittedIntersection.length,
    discrepancy_score: discrepancyScore,
    exact_gap_identity_rhs: rhs,
    identity_verified: identityVerified,
    unlawful_widening: unlawfulWidening,
    universally_sound: universallySound,
    universally_complete: universallyComplete,
    inside_envelope: insideEnvelope,
    achieves_gap_lower_bound: achievesGapLowerBound,
    disposition,
    recommendation,
    laws: FADT_REPARATIVE_LAWS
  });
}

/**
 * Compiles a full FADT Reparative Assistance packet for a stage projection problem.
 */
export function compileFadtReparativePacket(options = {}) {
  const { fiber_rows = [], candidate_coordinates = [], candidate_rule = null } = options;
  const bounds = computeFadtFiberBounds(fiber_rows);

  let coordinateRecovery = null;
  if (!bounds.exact_descent_exists && candidate_coordinates.length > 0) {
    coordinateRecovery = evaluateFadtCoordinateRecovery(fiber_rows, candidate_coordinates);
  }

  let discrepancyAudit = null;
  if (candidate_rule != null) {
    discrepancyAudit = evaluateFadtDiscrepancyIdentity(candidate_rule, fiber_rows);
  }

  return deepFreeze({
    schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
    status: bounds.exact_descent_exists ? 'EXACT_DESCENT_VERIFIED' : 'REPARATIVE_ASSISTANCE_ACTIVE',
    bounds,
    immediate_sound_action_support: bounds.intersection_support,
    irreducible_gap: bounds.irreducible_gap,
    coordinate_recovery: coordinateRecovery,
    discrepancy_audit: discrepancyAudit,
    operator_guidance: bounds.exact_descent_exists
      ? 'Exact finite admissibility descent holds; full support descends without loss.'
      : (bounds.universally_sound_available
          ? `The following actions remain supported across the declared occupied fibre, conditional on its valid and complete antecedents: [${bounds.intersection_support.join(', ')}]. Actual execution requires current custody-owner permission and any applicable human authorization. Retain coordinate(s) [${coordinateRecovery?.best_extension?.join(', ') || 'N/A'}] to eliminate the irreducible gap.`
          : 'Intersection support is empty. No universally sound action exists under this stage projection without coordinate retention.'),
    laws: FADT_REPARATIVE_LAWS
  });
}

/**
 * Chamber VII (SWR-20 · closes PA-05 n >= 14 combinatorial wall without weakening
 * exact exhaustive fail-closed semantics on evaluateFadtCoordinateRecovery):
 * For n <= 13, delegates to exact exhaustive evaluateFadtCoordinateRecovery.
 * For n >= 14, performs deterministic branch-and-bound / bounded-order coordinate
 * recovery (testing singletons, pairs, and greedy-pruned multi-coordinate lifts)
 * and explicitly stamps `exact_exhaustive: false, certified_upper_bound: true` so
 * a bounded upper-bound resolving set is never falsely represented as globally minimal.
 */
export function evaluateFadtCoordinateRecoveryBoundedFallback(
  collidingFiberRows = [],
  candidateCoordinates = [],
  { maxTupleSize = 3, maxEvaluations = FADT_MAX_COORDINATE_EVALUATION_BUDGET } = {}
) {
  if (!Array.isArray(collidingFiberRows) || collidingFiberRows.length === 0) {
    throw new TypeError('collidingFiberRows must be a non-empty array of antecedent records');
  }
  if (!Array.isArray(candidateCoordinates) || candidateCoordinates.length === 0) {
    throw new TypeError('candidateCoordinates must be a non-empty array of coordinate names');
  }
  const uniqueCoords = [...new Set(candidateCoordinates)];
  if (uniqueCoords.length < 14) {
    const exact = evaluateFadtCoordinateRecovery(collidingFiberRows, uniqueCoords);
    return deepFreeze({
      ...exact,
      exact_exhaustive: true,
      certified_upper_bound: false,
    });
  }

  const baseBounds = computeFadtFiberBounds(collidingFiberRows);
  if (baseBounds.exact_descent_exists) {
    return deepFreeze({
      schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
      status: 'ALREADY_EXACT_NO_RECOVERY_NEEDED',
      exact_exhaustive: true,
      certified_upper_bound: false,
      base_bounds: baseBounds,
      best_extension: null,
      laws: FADT_REPARATIVE_LAWS,
    });
  }

  const evalSubset = (subset) => {
    const groups = new Map();
    for (const row of collidingFiberRows) {
      const coords = Object.prototype.hasOwnProperty.call(row, 'coordinates')
        ? row.coordinates
        : (Object.prototype.hasOwnProperty.call(row, 'antecedent') ? row.antecedent : row);
      const key = encodeFadtPartitionKey(subset, coords);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    let resolves = true;
    let totalResidualGap = 0;
    for (const rows of groups.values()) {
      const b = computeFadtFiberBounds(rows);
      if (!b.exact_descent_exists) {
        resolves = false;
        totalResidualGap += b.irreducible_gap_cardinality * rows.length;
      }
    }
    return { resolves, totalResidualGap, partitionCount: groups.size };
  };

  let evaluationsRun = 0;
  let bestResolving = null;

  // Bounded branch-and-bound up to maxTupleSize
  const searchOrder = (size, startIdx, current) => {
    if (bestResolving || evaluationsRun >= maxEvaluations) return;
    if (current.length === size) {
      evaluationsRun += 1;
      const res = evalSubset(current);
      if (res.resolves) bestResolving = current.slice();
      return;
    }
    for (let i = startIdx; i < uniqueCoords.length && !bestResolving && evaluationsRun < maxEvaluations; i += 1) {
      current.push(uniqueCoords[i]);
      searchOrder(size, i + 1, current);
      current.pop();
    }
  };

  for (let size = 1; size <= Math.min(maxTupleSize, uniqueCoords.length) && !bestResolving; size += 1) {
    searchOrder(size, 0, []);
  }

  // Greedy residual-gap reduction fallback if higher-order resolving set needed
  if (!bestResolving) {
    const chosen = [];
    const remaining = new Set(uniqueCoords);
    while (remaining.size > 0 && evaluationsRun < maxEvaluations) {
      let bestCand = null;
      let bestGap = Infinity;
      let resolvedNow = false;
      for (const c of remaining) {
        if (evaluationsRun >= maxEvaluations) break;
        evaluationsRun += 1;
        const probe = [...chosen, c];
        const res = evalSubset(probe);
        if (res.resolves) {
          bestCand = c;
          resolvedNow = true;
          break;
        }
        if (res.totalResidualGap < bestGap) {
          bestGap = res.totalResidualGap;
          bestCand = c;
        }
      }
      if (!bestCand) break;
      chosen.push(bestCand);
      remaining.delete(bestCand);
      if (resolvedNow) {
        bestResolving = chosen.slice();
        break;
      }
    }
  }

  return deepFreeze({
    schema: DOLLHOUSE_FADT_REPARATIVE_ASSISTANCE_SCHEMA,
    status: bestResolving
      ? 'BOUNDED_UPPER_BOUND_EXTENSION_FOUND'
      : 'NO_BOUNDED_EXTENSION_FOUND_WITHIN_BUDGET',
    exact_exhaustive: false,
    certified_upper_bound: Boolean(bestResolving),
    candidate_coordinate_count: uniqueCoords.length,
    evaluations_run: evaluationsRun,
    budget_limit: maxEvaluations,
    base_gap: baseBounds.irreducible_gap,
    best_extension: bestResolving,
    best_extension_size: bestResolving ? bestResolving.length : null,
    laws: FADT_REPARATIVE_LAWS,
  });
}
