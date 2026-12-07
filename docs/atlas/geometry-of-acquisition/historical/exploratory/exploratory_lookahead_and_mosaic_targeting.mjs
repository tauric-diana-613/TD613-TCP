/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT (STRICTLY SEPARATED FROM CANONICAL APERTURE PATCHES)
 *
 * Schema: td613.aperture.exp-lookahead-mosaic-probe/v0.1-exploratory
 * Status: BOUNDED_LOCAL_EXPLORATORY_PROTOTYPE (NOT part of Aperture v3.2 canonical body or exp-rehab-r1 patches)
 *
 * Implements three new mathematical constructions discovered during second-pass simulation inquiry:
 *   1. Claim-Relative Nullspace Projection Identifiability: projects a target claim vector c onto ker(M)
 *      to separate equal-rank / equal-conditioning operators with opposite claim recoverability.
 *   2. Bounded 2-Step Lookahead Conditioning Evaluator: exposes and avoids greedy myopic traps where
 *      two individually optimal (kappa=1) intermediate probes combine into an ill-conditioned collective system.
 *   3. Shin/Meng/Moustaj-Inspired Relational Mosaic Domain Auditor: decomposes a globally heterogeneous
 *      operator into declared overlapping local domains + explicit inter-domain boundary coupling + omitted-subset accounting.
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_INSTRUMENT_SCHEMA = 'td613.aperture.exp-lookahead-mosaic-probe/v0.1-exploratory';

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function norm2(v) {
  return Math.sqrt(dot(v, v));
}

function matMul(A, B) {
  const m = A.length, k = A[0].length, n = B[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let s = 0;
      for (let t = 0; t < k; t++) s += A[i][t] * B[t][j];
      return s;
    })
  );
}

function transpose(A) {
  const m = A.length, n = A[0].length;
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => A[i][j]));
}

// Orthonormal basis for row space of M via Modified Gram-Schmidt with pivoting
export function orthonormalRowBasis(M, tol = 1e-11) {
  const basis = [];
  for (const rawRow of M) {
    let v = rawRow.slice();
    for (const q of basis) {
      const proj = dot(v, q);
      v = v.map((x, i) => x - proj * q[i]);
    }
    const nrm = norm2(v);
    if (nrm > tol) basis.push(v.map((x) => x / nrm));
  }
  return basis;
}

/**
 * 1. Claim-Relative Nullspace Projection Identifiability
 * Given operator M (m x d) and target linear functional c (length d):
 *   c_obs = P_{row(M)} c,   c_null = c - c_obs = P_{ker(M)} c
 *   recoverable_fraction = ||c_obs|| / ||c||,   blind_leakage = ||c_null|| / ||c||
 */
export function evaluateClaimRelativeIdentifiability(M, claimVector, tol = 1e-11) {
  const cNorm = norm2(claimVector);
  if (cNorm <= tol) throw new TypeError('claimVector must be nonzero');
  const basis = orthonormalRowBasis(M, tol);
  const cObs = new Array(claimVector.length).fill(0);
  for (const q of basis) {
    const coeff = dot(claimVector, q);
    for (let i = 0; i < cObs.length; i++) cObs[i] += coeff * q[i];
  }
  const cNull = claimVector.map((x, i) => x - cObs[i]);
  const obsNorm = norm2(cObs);
  const nullNorm = norm2(cNull);
  const blindFraction = nullNorm / cNorm;
  const recoverableFraction = obsNorm / cNorm;
  const status = blindFraction <= 1e-9
    ? 'CLAIM_IDENTIFIABLE_IN_ROWSPACE'
    : (recoverableFraction <= 1e-9 ? 'CLAIM_COMPLETELY_IN_NULLSPACE' : 'CLAIM_PARTIALLY_OBSCURED_BY_NULLSPACE');
  return Object.freeze({
    schema: EXPLORATORY_INSTRUMENT_SCHEMA,
    operator_rank: basis.length,
    latent_dimension: claimVector.length,
    claim_norm: cNorm,
    recoverable_fraction: Number(recoverableFraction.toFixed(12)),
    nullspace_blind_fraction: Number(blindFraction.toFixed(12)),
    status
  });
}

// Standalone compact Jacobi eigenvalues on M^T M for exact singular values
function singularValuesExact(M) {
  const mtm = matMul(transpose(M), M);
  const n = mtm.length;
  const A = mtm.map((r) => r.slice());
  for (let iter = 0; iter < 120; iter++) {
    let maxOff = 0, p = 0, q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j]) > maxOff) { maxOff = Math.abs(A[i][j]); p = i; q = j; }
      }
    }
    if (maxOff < 1e-15) break;
    const diff = A[q][q] - A[p][p];
    const t = Math.abs(diff) < 1e-15 ? 1 : (Math.sign(diff / (2 * A[p][q])) || 1) / (Math.abs(diff / (2 * A[p][q])) + Math.sqrt(1 + (diff / (2 * A[p][q])) ** 2));
    const c = 1 / Math.sqrt(1 + t * t), s = t * c, tau = s / (1 + c);
    const App = A[p][p], Aqq = A[q][q], Apq = A[p][q];
    A[p][p] = App - t * Apq; A[q][q] = Aqq + t * Apq; A[p][q] = 0; A[q][p] = 0;
    for (let k = 0; k < n; k++) {
      if (k !== p && k !== q) {
        const akp = A[k][p], akq = A[k][q];
        A[k][p] = akp - s * (akq + tau * akp); A[p][k] = A[k][p];
        A[k][q] = akq + s * (akp - tau * akq); A[q][k] = A[k][q];
      }
    }
  }
  const sv = A.map((r, i) => Math.sqrt(Math.max(0, r[i]))).sort((a, b) => b - a);
  const sMax = sv[0] || 0;
  const rTol = Math.max(M.length, n) * sMax * 1e-12;
  const rank = sv.filter((x) => x > rTol).length;
  const sNz = rank > 0 ? sv[rank - 1] : 0;
  return { rank, singular_values: sv, kappa_eff: sNz > 1e-15 ? sMax / sNz : Infinity };
}

/**
 * 2. Bounded 2-Step Lookahead vs. Myopic 1-Step Greedy Evaluator
 * Allows optional mutually-exclusive sensor groups (groupId) or full pair enumeration (k <= 16)
 * to expose greedy conditioning traps where a slightly worse Step-1 choice unlocks a vastly better Step-2 collective system.
 */
export function compareGreedyVsTwoStepLookahead(M0, candidateSpecs) {
  if (candidateSpecs.length > 16) throw new RangeError('Bounded exploratory cap: max 16 candidates');
  const step1Eligible = candidateSpecs
    .map((spec, idx) => ({ spec, idx }))
    .filter(({ spec }) => !spec.requires_group);
  const step1 = step1Eligible.map(({ spec, idx }) => {
    const svd = singularValuesExact([...M0, spec.probe]);
    return { idx, id: spec.id, group: spec.group || null, probe: spec.probe, rank: svd.rank, kappa_eff: svd.kappa_eff };
  }).sort((a, b) => (b.rank - a.rank) || (a.kappa_eff - b.kappa_eff) || (a.idx - b.idx));

  const greedyFirst = step1[0];
  const greedySecondPool = candidateSpecs.filter((s, i) =>
    i !== greedyFirst.idx &&
    (!greedyFirst.group || !s.blocks_group || s.blocks_group !== greedyFirst.group) &&
    (!s.requires_group || s.requires_group === greedyFirst.group) &&
    !(greedyFirst.group && s.group && s.group !== greedyFirst.group)
  );
  const greedyStep2 = greedySecondPool.map((spec) => {
    const svd = singularValuesExact([...M0, greedyFirst.probe, spec.probe]);
    return { id: spec.id, rank: svd.rank, kappa_eff: svd.kappa_eff };
  }).sort((a, b) => (b.rank - a.rank) || (a.kappa_eff - b.kappa_eff));
  const greedyBestPair = greedyStep2[0] ? {
    sequence: [greedyFirst.id, greedyStep2[0].id],
    step1_kappa: Number(greedyFirst.kappa_eff.toFixed(6)),
    terminal_rank: greedyStep2[0].rank,
    terminal_kappa_eff: Number(greedyStep2[0].kappa_eff.toFixed(6))
  } : null;

  const allPairs = [];
  for (let i = 0; i < candidateSpecs.length; i++) {
    const a = candidateSpecs[i];
    if (a.requires_group) continue;
    for (let j = 0; j < candidateSpecs.length; j++) {
      if (i === j) continue;
      const b = candidateSpecs[j];
      if (a.group && b.blocks_group && b.blocks_group === a.group) continue;
      if (b.requires_group && b.requires_group !== a.group) continue;
      if (a.group && b.group && b.group !== a.group) continue;
      const svd1 = singularValuesExact([...M0, a.probe]);
      const svd2 = singularValuesExact([...M0, a.probe, b.probe]);
      allPairs.push({
        sequence: [a.id, b.id],
        step1_rank: svd1.rank,
        step1_kappa: Number(svd1.kappa_eff.toFixed(6)),
        terminal_rank: svd2.rank,
        terminal_kappa_eff: Number(svd2.kappa_eff.toFixed(6))
      });
    }
  }
  allPairs.sort((a, b) => (b.terminal_rank - a.terminal_rank) || (a.terminal_kappa_eff - b.terminal_kappa_eff));
  const lookaheadBest = allPairs[0] || null;
  const trapExposed = Boolean(greedyBestPair && lookaheadBest && (
    lookaheadBest.terminal_rank > greedyBestPair.terminal_rank ||
    lookaheadBest.terminal_kappa_eff < greedyBestPair.terminal_kappa_eff * 0.5
  ));
  return Object.freeze({
    schema: EXPLORATORY_INSTRUMENT_SCHEMA,
    greedy_myopic: greedyBestPair,
    two_step_lookahead: lookaheadBest,
    greedy_trap_exposed: trapExposed,
    conditioning_improvement_factor: (greedyBestPair && lookaheadBest && lookaheadBest.terminal_kappa_eff > 0)
      ? Number((greedyBestPair.terminal_kappa_eff / lookaheadBest.terminal_kappa_eff).toFixed(4))
      : null,
    note: 'Exploratory lookahead diagnostic only; does not alter canonical Aperture single-step contract.'
  });
}

/**
 * 3. Shin/Meng/Moustaj-Inspired Relational Mosaic Local-Domain Auditor
 * Audits declared overlapping local coordinate domains (each <= 6 dims) alongside global operator
 * to separate local domain coherence from inter-domain boundary wall ill-conditioning, explicitly
 * recording omitted higher-order cross-domain subsets.
 */
export function auditRelationalMosaicDomains(globalM, domains) {
  const globalSvd = singularValuesExact(globalM);
  const dTotal = globalM[0].length;
  const domainAudits = domains.map((dom) => {
    const cols = dom.columns;
    const subRows = globalM
      .map((row) => cols.map((c) => row[c]))
      .filter((r) => norm2(r) > 1e-14);
    const localSvd = subRows.length ? singularValuesExact(subRows) : { rank: 0, singular_values: [], kappa_eff: Infinity };
    // Measure cross-domain boundary leakage norm for rows touching this domain
    let boundaryEnergy = 0, localEnergy = 0;
    const colSet = new Set(cols);
    for (const row of globalM) {
      const locNormSq = cols.reduce((s, c) => s + row[c] * row[c], 0);
      if (locNormSq <= 1e-24) continue;
      const outNormSq = row.reduce((s, val, idx) => (colSet.has(idx) ? s : s + val * val), 0);
      localEnergy += locNormSq;
      boundaryEnergy += outNormSq;
    }
    return Object.freeze({
      domain_id: dom.id,
      columns: cols,
      local_rank: localSvd.rank,
      local_dimension: cols.length,
      local_kappa_eff: Number.isFinite(localSvd.kappa_eff) ? Number(localSvd.kappa_eff.toFixed(6)) : Infinity,
      boundary_coupling_ratio: localEnergy > 0 ? Number(Math.sqrt(boundaryEnergy / localEnergy).toFixed(6)) : 0
    });
  });

  // Compute overlap between domains and explicit omitted global subset count
  const overlaps = [];
  for (let i = 0; i < domains.length; i++) {
    for (let j = i + 1; j < domains.length; j++) {
      const setI = new Set(domains[i].columns);
      const shared = domains[j].columns.filter((c) => setI.has(c));
      if (shared.length) overlaps.push({ domains: [domains[i].id, domains[j].id], shared_columns: shared });
    }
  }
  const exactGlobalSubsets = dTotal <= 20 ? Math.pow(2, dTotal) : null;
  const localCoveredSubsets = domains.reduce((sum, dom) => sum + Math.pow(2, dom.columns.length), 0);

  return Object.freeze({
    schema: EXPLORATORY_INSTRUMENT_SCHEMA,
    global_dimension: dTotal,
    global_rank: globalSvd.rank,
    global_kappa_eff: Number.isFinite(globalSvd.kappa_eff) ? Number(globalSvd.kappa_eff.toFixed(6)) : Infinity,
    domain_audits: domainAudits,
    domain_overlaps: overlaps,
    exact_global_subset_count: exactGlobalSubsets,
    local_domain_subset_budget: localCoveredSubsets,
    omitted_cross_domain_subsets_exist: exactGlobalSubsets === null || localCoveredSubsets < exactGlobalSubsets,
    approximation_ceiling: 'LOCAL_DOMAIN_COHERENCE_DOES_NOT_ESTABLISH_GLOBAL_IDENTIFIABILITY_OR_COMPLETE_INTERACTION_RECOVERY'
  });
}
