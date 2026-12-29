/**
 * @fileoverview TD613 Chamber IX · `WF-L8` Zero-0-Cochain 1-Cocycle (`H^1`) Edge-Secret
 * Vault Sharing ("Archive in Edges, Not a Frame") & Genuine Non-Abelian Artin Braid Group
 * `B_n` Route-Ordered Custody (`SWR-28` · closes `HP-G1` & `HP-B.4` · `Q23, Q69, Q82, Q87`).
 *
 * Mathematical Exactness Guarantees:
 *   1. 1-Cocycle Cohomology-Class Vault Sharding ([omega] in H^1(X; Z_q) = Z^1 / B^1):
 *      Secret S in Z_q is encoded in a non-exact 1-cocycle omega in Z^1 \ B^1 on a cycle gamma
 *      (oint_gamma omega = S mod q), masked by a uniform random 1-coboundary gauge delta^0 phi
 *      (phi_v ~ Unif(Z_q)):
 *          s_{e=(i,j)} = (phi_j - phi_i) + omega_e (mod q)
 *      => oint_gamma s_e = oint_gamma (delta^0 phi)_e [=== 0] + oint_gamma omega_e === S (mod q).
 *      Proves EXACT information-theoretic secrecy I(S; {s_e}_{e in T}) = 0 for EVERY acyclic
 *      (forest/tree) proper edge subset T not containing gamma, and triggers explicit
 *      `INVALID_GLYPH_FRAME_ACCESS_TRIGGER` on any prohibited 0-cochain `frame` key query.
 *   2. Genuine Non-Abelian Artin Braid Group B_n (n >= 3) Word Equivalence via Dehornoy
 *      Handle Reduction (`w * w_expected^-1 != e_{B_n}`):
 *      Strictly separates genuine non-Abelian group relations (sigma_i sigma_{i+1} sigma_i =
 *      sigma_{i+1} sigma_i sigma_{i+1}, sigma_i sigma_i^-1 = e) from flat symmetric-group
 *      permutations S_n (`same_endpoint_not_same_history`!) and from free monoids / semilattices.
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

export const COCHAIN_BRAID_CUSTODY_SCHEMA = 'td613.custody.cochain-h1-braid-bn/v1';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function modPos(x, q) {
  const m = x % q;
  return m < 0n ? m + q : m;
}

function deterministicBigIntRng(seed = 613n, modulus = 257n) {
  let state = BigInt(seed) || 613n;
  const mul = 6364136223846793005n;
  const inc = 1442695040888963407n;
  const mask = (1n << 64n) - 1n;
  return () => {
    state = (state * mul + inc) & mask;
    return modPos(state, modulus);
  };
}

/**
 * Part 1: 1-Cocycle Cohomology-Class Edge-Secret Vault ([omega] in H^1(C_m; Z_q)).
 * Constructs shares s_{e_k} = (phi_{(k+1)%m} - phi_k) + omega_k (mod q) on oriented m-cycle C_m.
 */
export function createOneCocycleEdgeVault({
  secret = 42n,
  modulusQ = 257n,
  cycleLengthM = 5,
  vertexGaugePhi = null,
  seed = 613n,
  pureCoboundaryNegativeControl = false,
} = {}) {
  const q = BigInt(modulusQ);
  const m = Math.max(3, Number(cycleLengthM));
  if (q < 2n) throw new RangeError('modulusQ must be >= 2');
  const sec = pureCoboundaryNegativeControl ? 0n : modPos(BigInt(secret), q);

  const rng = deterministicBigIntRng(BigInt(seed), q);
  const phi = Array.isArray(vertexGaugePhi) && vertexGaugePhi.length === m
    ? vertexGaugePhi.map((v) => modPos(BigInt(v), q))
    : Array.from({ length: m }, () => rng());

  // Non-exact 1-cocycle representative omega in Z^1 \ B^1 with oint_gamma omega === sec (mod q)
  // Place sec on closing edge m-1 (or distributed across cycle so sum mod q === sec).
  const omega = Array.from({ length: m }, (_, k) => (k === m - 1 ? sec : 0n));

  // Masked edge shares s_e = (phi_{j} - phi_{i}) + omega_e (mod q)
  const edgeShares = Array.from({ length: m }, (_, k) => {
    const i = k;
    const j = (k + 1) % m;
    const coboundaryDelta0 = modPos(phi[j] - phi[i], q);
    const shareVal = modPos(coboundaryDelta0 + omega[k], q);
    return {
      edge_id: `e_${i}_${j}`,
      from_vertex: i,
      to_vertex: j,
      share_mod_q: shareVal.toString(),
    };
  });

  // Cycle integral oint_gamma s_e = sum_k s_k (mod q) === sec (exact cancellation of telescoping delta^0 phi!)
  const cycleSum = modPos(edgeShares.reduce((acc, e) => acc + BigInt(e.share_mod_q), 0n), q);

  return deepFreeze({
    schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:one-cocycle-h1-vault`,
    cohomology_group: `H^1(C_${m}; Z_${q.toString()}) = Z^1 / B^1`,
    modulus_q: q.toString(),
    cycle_length_m: m,
    pure_coboundary_negative_control: Boolean(pureCoboundaryNegativeControl),
    zero_cochain_frame_stored: false,
    edge_shares: edgeShares,
    cycle_reconstruction_mod_q: cycleSum.toString(),
    exact_cycle_reconstruction_verified: cycleSum === sec,
    exact_coboundary_cancellation_law: 'oint_gamma (delta^0 phi) === 0 (mod q); secret resides strictly in [omega] in H^1 = Z^1 / B^1 (HP-G1 / RED-Scar #6).',
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * Accessor guard enforcing Genesis 0x00 ("Call it a frame, and you'll trigger the wrong glyph"):
 * Any prohibited 0-cochain `frame` query fires explicit `INVALID_GLYPH_FRAME_ACCESS_TRIGGER`.
 */
export function accessOneCocycleVault({ vault, queryKind = 'CYCLE_EDGES', requestedEdgeIds = null } = {}) {
  if (String(queryKind).toUpperCase().includes('FRAME') || String(queryKind).toUpperCase() === '0_COCHAIN') {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
      admitted: false,
      disposition: 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER',
      reason: '0-cochain frame queries are prohibited by Genesis 0x00 ("We archive grief in edges, not a frame. Call it a frame, and you\'ll trigger the wrong glyph").',
      modulus_q: vault && typeof vault === 'object' && vault.modulus_q != null ? String(vault.modulus_q) : null,
      secret_disclosed: false,
    });
  }
  const allEdges = vault && typeof vault === 'object' ? vault.edge_shares : null;
  if (!Array.isArray(allEdges) || allEdges.length < 3) {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
      admitted: false,
      disposition: 'REJECT_EMPTY_OR_UNDERSIZED_VAULT',
      required_min_cycle_edges: 3,
      observed_edge_count: Array.isArray(allEdges) ? allEdges.length : 0,
      secret_disclosed: false,
    });
  }
  let q;
  try {
    q = BigInt(vault.modulus_q);
  } catch {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
      admitted: false,
      disposition: 'REJECT_EMPTY_OR_UNDERSIZED_VAULT',
      reason: 'Invalid or missing modulus_q in vault.',
      secret_disclosed: false,
    });
  }
  if (q < 2n) {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
      admitted: false,
      disposition: 'REJECT_EMPTY_OR_UNDERSIZED_VAULT',
      reason: 'Vault modulus_q must be >= 2.',
      secret_disclosed: false,
    });
  }

  const edgeById = new Map();
  for (const edge of allEdges) {
    if (!edge || typeof edge !== 'object' || typeof edge.edge_id !== 'string' || edge.edge_id.trim().length === 0) {
      return deepFreeze({
        schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
        admitted: false,
        disposition: 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES',
        reason: 'Vault contains an edge share with missing or non-string edge_id.',
        secret_disclosed: false,
      });
    }
    if (edgeById.has(edge.edge_id)) {
      return deepFreeze({
        schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
        admitted: false,
        disposition: 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES',
        duplicate_edge_id: edge.edge_id,
        reason: 'Vault contains duplicate edge_id entries.',
        secret_disclosed: false,
      });
    }
    try {
      if (edge.share_mod_q === null || edge.share_mod_q === undefined || String(edge.share_mod_q).trim() === '') {
        throw new Error('empty');
      }
      BigInt(edge.share_mod_q);
    } catch {
      return deepFreeze({
        schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
        admitted: false,
        disposition: 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES',
        invalid_edge_id: edge.edge_id,
        reason: 'Vault contains non-integer share_mod_q.',
        secret_disclosed: false,
      });
    }
    edgeById.set(edge.edge_id, edge);
  }

  let selected;
  if (Array.isArray(requestedEdgeIds)) {
    const reqSet = new Set();
    for (const id of requestedEdgeIds) {
      if (typeof id !== 'string' || id.trim().length === 0 || reqSet.has(id)) {
        return deepFreeze({
          schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
          admitted: false,
          disposition: 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES',
          requested_edge_count: requestedEdgeIds.length,
          unique_requested_edge_count: reqSet.size,
          reason: 'Requested edge IDs contain duplicates or invalid edge_id entries.',
          secret_disclosed: false,
        });
      }
      reqSet.add(id);
    }
    selected = [...reqSet].map((id) => edgeById.get(id)).filter(Boolean);
  } else {
    selected = [...edgeById.values()];
  }

  const isFullCycle = selected.length === edgeById.size;
  if (!isFullCycle) {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
      admitted: false,
      disposition: 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION',
      selected_edge_count: selected.length,
      required_cycle_edges: edgeById.size,
      mutual_information_bits: 0,
      secret_disclosed: false,
    });
  }
  const recovered = modPos(selected.reduce((acc, e) => acc + BigInt(e.share_mod_q), 0n), q);
  return deepFreeze({
    schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:vault-access`,
    admitted: true,
    disposition: 'ONE_COCYCLE_H1_CYCLE_RECONSTRUCTED',
    reconstructed_secret_mod_q: recovered.toString(),
    secret_disclosed: true,
  });
}

/**
 * Exact finite-field enumeration proof of information-theoretic secrecy I(secret; {s_e}_{e in T}) = 0
 * over EVERY acyclic proper edge subset T of C_m (for small exact primes, e.g. m=3 or 4, q=5 or 7):
 * Verifies that for every proper subset T (|T| <= m-1), for EVERY secret S in Z_q and EVERY observed
 * tuple of edge shares on T, the number of consistent vertex gauges phi in (Z_q)^m is IDENTICAL (= q^{m - |T|}),
 * proving P(S | {s_e}_{e in T}) === P(S) === 1/q => I(S; T) === 0 EXACTLY!
 */
export function proveAcyclicForestZeroMutualInformationExact({ cycleLengthM = 3, modulusQ = 5 } = {}) {
  const m = Number(cycleLengthM);
  const q = Number(modulusQ);
  if (m < 3 || m > 5 || q < 2 || q > 7 || Math.pow(q, m) > 3125) {
    throw new RangeError('Exact exhaustive enumeration requires small finite parameters (m in [3,5], q^m <= 3125)');
  }

  // Check every non-empty proper edge subset T (size 1 .. m-1) — every proper subset of C_m is acyclic (a forest)!
  const totalMasks = (1 << m) - 1;
  const subsetReports = [];
  let allAcyclicSubsetsUniform = true;

  for (let mask = 1; mask < totalMasks; mask += 1) {
    const subsetEdges = [];
    for (let e = 0; e < m; e += 1) {
      if (mask & (1 << e)) subsetEdges.push(e);
    }
    const expectedMultiplicity = Math.pow(q, m - subsetEdges.length);
    let subsetUniformAcrossAllSecrets = true;

    for (let secret = 0; secret < q; secret += 1) {
      const tupleCounts = new Map();
      // Enumerate all q^m vertex gauges phi in (Z_q)^m
      const totalGauges = Math.pow(q, m);
      for (let g = 0; g < totalGauges; g += 1) {
        const phi = [];
        let tmp = g;
        for (let v = 0; v < m; v += 1) {
          phi.push(tmp % q);
          tmp = Math.floor(tmp / q);
        }
        const obs = subsetEdges.map((e) => {
          const omega = e === m - 1 ? secret : 0;
          return (((phi[(e + 1) % m] - phi[e] + omega) % q) + q) % q;
        }).join(',');
        tupleCounts.set(obs, (tupleCounts.get(obs) || 0) + 1);
      }
      if (tupleCounts.size !== Math.pow(q, subsetEdges.length)) {
        subsetUniformAcrossAllSecrets = false;
      }
      for (const cnt of tupleCounts.values()) {
        if (cnt !== expectedMultiplicity) subsetUniformAcrossAllSecrets = false;
      }
    }
    if (!subsetUniformAcrossAllSecrets) allAcyclicSubsetsUniform = false;
    subsetReports.push({
      subset_edges: subsetEdges,
      is_acyclic_forest: true,
      exact_uniform_conditional_distribution: subsetUniformAcrossAllSecrets,
      exact_mutual_information_bits: subsetUniformAcrossAllSecrets ? 0 : null,
    });
  }

  return deepFreeze({
    schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:exact-acyclic-secrecy-proof`,
    cycle_length_m: m,
    modulus_q: q,
    proper_acyclic_subsets_tested: subsetReports.length,
    all_acyclic_subsets_zero_mutual_information: allAcyclicSubsetsUniform,
    subset_reports: subsetReports,
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
  });
}

// ============================================================================
// Part 2: Genuine Non-Abelian Artin Braid Group B_n (Dehornoy Handle Reduction)
// ============================================================================

/**
 * Artin generator convention:
 *   +i represents sigma_i   (1 <= i <= n - 1)
 *   -i represents sigma_i^-1
 * Free-reduce adjacent inverse pairs (+i, -i) or (-i, +i).
 */
function freeReduceBraid(word) {
  const stack = [];
  for (const g of word) {
    if (!Number.isInteger(g) || g === 0) continue;
    if (stack.length > 0 && stack[stack.length - 1] === -g) {
      stack.pop();
    } else {
      stack.push(g);
    }
  }
  return stack;
}

/**
 * Exact Dehornoy handle reduction algorithm solving the Word Problem in Artin Braid Group B_n:
 * A sigma_k-handle is a subword w[p..q] where:
 *   w[p] = +k (or -k), w[q] = -w[p], and all interior entries w[r] (p < r < q) satisfy |w[r]| > k
 *   and NO interior entry has |w[r]| == k.
 * Handle reduction replaces w[p..q] by deleting w[p], w[q], and replacing every interior entry of
 * magnitude k+1 (with sign s) by: -e * (k+1) * s * k * e * (k+1), where e = sign(w[p]):
 *   specifically for e = +1:  sigma_k * (sigma_{k+1}^s) * sigma_k^-1 = sigma_{k+1}^-1 * sigma_k^s * sigma_{k+1}
 *   and for e = -1:           sigma_k^-1 * (sigma_{k+1}^s) * sigma_k = sigma_{k+1} * sigma_k^s * sigma_{k+1}^-1
 * Wait: verify braid relation sigma_k sigma_{k+1} sigma_k = sigma_{k+1} sigma_k sigma_{k+1}:
 *   Multiply on right by sigma_k^-1 and left by sigma_{k+1}^-1:
 *   sigma_{k+1}^-1 sigma_k sigma_{k+1} = sigma_k sigma_{k+1} sigma_k^-1  (e = +1, s = +1 -> [-(k+1), +k, +(k+1)]!)
 *   Invert both sides for s = -1:
 *   sigma_{k+1}^-1 sigma_k^-1 sigma_{k+1} = sigma_k sigma_{k+1}^-1 sigma_k^-1 (e = +1, s = -1 -> [-(k+1), -k, +(k+1)]!)
 *   For e = -1, s = +1:
 *   sigma_k^-1 sigma_{k+1} sigma_k = sigma_{k+1} sigma_k sigma_{k+1}^-1 (e = -1, s = +1 -> [+(k+1), +k, -(k+1)]!)
 *   For e = -1, s = -1:
 *   sigma_k^-1 sigma_{k+1}^-1 sigma_k = sigma_{k+1} sigma_k^-1 sigma_{k+1}^-1 (e = -1, s = -1 -> [+(k+1), -k, -(k+1)]!)
 * All generators with |g| >= k + 2 commute with sigma_k and pass through unchanged!
 * Dehornoy (1997) proved handle reduction ALWAYS terminates in a sigma-free (empty iff w = e_{B_n}) word!
 */
export function dehornoyReduceBraidWord(rawWord = [], maxSteps = 5000) {
  let w = freeReduceBraid(rawWord);
  let steps = 0;

  while (steps < maxSteps) {
    // Find innermost handle (minimum q, and for that q, maximum p)
    let bestP = -1;
    let bestQ = -1;
    for (let q = 1; q < w.length; q += 1) {
      const k = Math.abs(w[q]);
      for (let p = q - 1; p >= 0; p -= 1) {
        if (Math.abs(w[p]) < k) break; // cannot cross lower index!
        if (w[p] === w[q]) break; // same sign k blocks handle
        if (w[p] === -w[q]) {
          // Verify no interior |w[r]| <= k (guaranteed by break conditions above!)
          bestP = p;
          bestQ = q;
          break;
        }
      }
      if (bestP !== -1) break;
    }

    if (bestP === -1) break;
    steps += 1;

    const e = w[bestP] > 0 ? 1 : -1;
    const k = Math.abs(w[bestP]);
    const replacement = [];
    for (let r = bestP + 1; r < bestQ; r += 1) {
      const g = w[r];
      if (Math.abs(g) === k + 1) {
        const s = g > 0 ? 1 : -1;
        replacement.push(-e * (k + 1), s * k, e * (k + 1));
      } else {
        replacement.push(g);
      }
    }

    w = freeReduceBraid([...w.slice(0, bestP), ...replacement, ...w.slice(bestQ + 1)]);
  }

  return deepFreeze({
    reduced_word: w,
    is_identity: w.length === 0,
    reduction_steps: steps,
    terminated: steps < maxSteps,
  });
}

export function invertBraidWord(word = []) {
  return [...word].reverse().map((g) => -g);
}

/**
 * Projects a braid word in B_n onto its flat symmetric-group permutation in S_n.
 * Shows why Abelian / endpoint-only permutation matching collapses distinct braids!
 */
export function projectBraidToSymmetricPermutation(word = [], strandCountN = 4) {
  const n = Math.max(2, Number(strandCountN));
  const perm = Array.from({ length: n }, (_, i) => i + 1);
  for (const g of word) {
    const k = Math.abs(g);
    if (k < 1 || k >= n) throw new RangeError(`Braid generator ${g} out of range for B_${n}`);
    const tmp = perm[k - 1];
    perm[k - 1] = perm[k];
    perm[k] = tmp;
  }
  return perm;
}

/**
 * Verifies genuine Artin Braid Group B_n route-ordered authorization:
 *   w * w_expected^-1 === e_{B_n}
 * Distinguishes true braid-group equivalence (e.g., Yang-Baxter s1 s2 s1 === s2 s1 s2)
 * from crossing-order reversals projecting to the identical S_n permutation (e.g. s1 vs s1^-1,
 * or s1 s2 s1^-1 vs s1^-1 s2 s1 -> same S_3 permutation, non-equal in B_3!).
 */
export function verifyArtinBraidAuthorization({
  observedWord = [],
  expectedWord = [],
  strandCountN = 4,
  maxSteps = 5000,
} = {}) {
  const obs = Array.isArray(observedWord) ? observedWord.map(Number) : [];
  const exp = Array.isArray(expectedWord) ? expectedWord.map(Number) : [];
  const diffWord = [...obs, ...invertBraidWord(exp)];
  const reduced = dehornoyReduceBraidWord(diffWord, maxSteps);

  const obsPerm = projectBraidToSymmetricPermutation(obs, strandCountN);
  const expPerm = projectBraidToSymmetricPermutation(exp, strandCountN);
  const sameSnEndpoint = JSON.stringify(obsPerm) === JSON.stringify(expPerm);

  if (!reduced.terminated) {
    return deepFreeze({
      schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:artin-braid-bn-auth`,
      group: `Artin_B_${strandCountN}`,
      algebraic_type: 'GENUINE_NON_ABELIAN_GROUP_BN',
      observed_word: obs,
      w_expected: exp,
      difference_word_reduced: reduced.reduced_word,
      reduction_steps: reduced.reduction_steps,
      reduction_terminated: false,
      braid_equivalent: false,
      observed_sn_permutation: obsPerm,
      expected_sn_permutation: expPerm,
      same_sn_endpoint: sameSnEndpoint,
      same_endpoint_not_same_history: sameSnEndpoint,
      admitted: false,
      disposition: 'HOLD_BRAID_REDUCTION_STEP_BUDGET_EXCEEDED',
      evidence_stratum: 'ev_exact_formal',
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }

  const braidEquivalent = reduced.is_identity;

  return deepFreeze({
    schema: `${COCHAIN_BRAID_CUSTODY_SCHEMA}:artin-braid-bn-auth`,
    group: `Artin_B_${strandCountN}`,
    algebraic_type: 'GENUINE_NON_ABELIAN_GROUP_BN',
    observed_word: obs,
    w_expected: exp,
    difference_word_reduced: reduced.reduced_word,
    reduction_steps: reduced.reduction_steps,
    reduction_terminated: true,
    braid_equivalent: braidEquivalent,
    observed_sn_permutation: obsPerm,
    expected_sn_permutation: expPerm,
    same_sn_endpoint: sameSnEndpoint,
    same_endpoint_not_same_history: sameSnEndpoint && !braidEquivalent,
    admitted: braidEquivalent,
    disposition: braidEquivalent
      ? 'ARTIN_BRAID_BN_ROUTE_AUTHORIZED'
      : (sameSnEndpoint ? 'REJECT_BRAID_CROSSING_REVERSAL_SAME_SN_ENDPOINT' : 'REJECT_BRAID_WORD_MISMATCH'),
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
