/**
 * TD613 Wild Field — Recon Salon V3
 * Plane 1: Lineage-First Acquisition & Observation Geometry
 *
 * Implements:
 *   1A. Tarjan SCC contaminatio condensation & origin_lineage_id root deduplication
 *   1B. Per-candidate scale-safe SPD Cholesky whitening (ATLAS-03) + explicit ATLAS-02 before/after gate
 *   1C. Dual-mode probe selector (Global E-opt vs A-opt trace vs 1D c-optimal functional sniper; OBJ-01 OPEN)
 *   1D. 3-regime GLS misspecification audit (HXC1_4 m=n W-invariance vs selection hijack vs m>n steering)
 */

import {
  RECON_PLANES,
  createReconIR,
  defaultHeldFirebreaks,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';

const DEFAULT_MIN_COV_SCALE = 1e-200;
const DEFAULT_MAX_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_COND = 1e10;

// ============================================================================
// 1A. Tarjan SCC Contaminatio Condensation & Stemmatic Root Deduplication
// ============================================================================

/**
 * Exact Tarjan strongly connected components over directed document-quotient graph.
 * Distinguishes classical acyclic transmission (DAG) from quotient-induced
 * contaminatio cycles (|SCC| >= 2).
 */
export function computeTarjanSCC(nodes, edges) {
  const nodeIds = [...new Set(nodes.map(String))].sort();
  const adj = new Map(nodeIds.map((id) => [id, []]));
  for (const e of edges || []) {
    const u = String(e.from ?? e[0]);
    const v = String(e.to ?? e[1]);
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u).push(v);
  }
  for (const list of adj.values()) list.sort();

  let index = 0;
  const indices = new Map();
  const lowlink = new Map();
  const onStack = new Set();
  const stack = [];
  const sccs = [];

  function strongConnect(v) {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) || []) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const comp = [];
      let w = null;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      comp.sort();
      sccs.push(comp);
    }
  }

  for (const id of adj.keys()) {
    if (!indices.has(id)) strongConnect(id);
  }

  const selfLoops = [];
  for (const [u, vs] of adj.entries()) {
    if (vs.includes(u)) selfLoops.push(u);
  }
  const nonTrivialSCCs = sccs.filter((c) => c.length >= 2);
  const compOf = new Map();
  sccs.forEach((comp, cid) => comp.forEach((u) => compOf.set(u, cid)));
  const condensedEdges = new Set();
  for (const [u, vs] of adj.entries()) {
    const cu = compOf.get(u);
    for (const v of vs) {
      const cv = compOf.get(v);
      if (cu !== cv) condensedEdges.add(`${cu}->${cv}`);
    }
  }

  return deepFreeze({
    node_count: adj.size,
    scc_count: sccs.length,
    sccs,
    non_trivial_contaminatio_sccs: nonTrivialSCCs,
    self_loops: selfLoops,
    is_acyclic_dag: nonTrivialSCCs.length === 0 && selfLoops.length === 0,
    condensed_dag_edges: [...condensedEdges].sort(),
  });
}

/**
 * Deduplicate document stream by origin_lineage_id and run Tarjan SCC analysis.
 * Returns a ReconIR stamped with lineage_deduplicated=true and exact n_eff.
 */
export async function analyzeContaminatioAndLineage(documents, edges = [], options = {}) {
  const t0 = performance.now();
  const docs = Array.isArray(documents) ? documents : [];
  if (docs.length === 0) {
    throw new Error('ANALYZE_LINEAGE_REQUIRES_NONEMPTY_DOCUMENTS');
  }
  const nodeIds = docs.map((d, i) => String(d.id ?? `doc_${i}`));
  const sccReport = computeTarjanSCC(nodeIds, edges);

  const clusters = new Map();
  for (let i = 0; i < docs.length; i += 1) {
    const d = docs[i];
    const root = String(d.origin_lineage_id || d.id || `doc_${i}`);
    if (!clusters.has(root)) clusters.set(root, []);
    clusters.get(root).push({
      id: nodeIds[i],
      channel: d.channel ?? 'UNKNOWN',
      is_reference: Boolean(d.is_reference),
      carried_edges: Array.isArray(d.edges) ? [...d.edges] : [],
      k1_parity_slot: d.k1_parity_slot ?? null,
    });
  }

  const N = docs.length;
  const nEff = clusters.size;
  const lineageRatio = Number((nEff / N).toFixed(6));
  const clusterIds = [...clusters.keys()].sort();
  const deduplicatedReps = clusterIds.map((root) => ({
    origin_lineage_id: root,
    member_count: clusters.get(root).length,
    representative_id: clusters.get(root)[0].id,
    carried_edges: clusters.get(root)[0].carried_edges,
    k1_parity_slot: clusters.get(root)[0].k1_parity_slot,
  }));

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'p1.contaminatio_and_lineage_dedup',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    atlas05Context: {
      edition_provenance: {
        module: 'plane1-acquisition.js::analyzeContaminatioAndLineage',
        causal_ordering_law: 'STEMMATIC_DEDUP_STRICTLY_UPSTREAM_OF_WHITENING',
      },
      epistemic_coordinates: {
        raw_count_N: N,
        effective_independent_lineages_n_eff: nEff,
        lineage_independence_ratio: lineageRatio,
        is_acyclic_dag: sccReport.is_acyclic_dag,
        lineage_deduplicated: true,
      },
      covariance_and_nullity_state: {
        whitened: false,
        status: 'PRE_WHITENING_LINEAGE_COLLAPSE',
      },
      negative_control_outcomes: options.negativeControls || [],
      lineage_cluster_ids: clusterIds,
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      raw_count_N: encodeMathScalar(N),
      n_eff: encodeMathScalar(nEff),
      lineage_independence_ratio: encodeMathScalar(lineageRatio),
      contaminatio_scc_count: encodeMathScalar(sccReport.non_trivial_contaminatio_sccs.length),
    },
    payload: {
      raw_count: N,
      n_eff: nEff,
      lineage_independence_ratio: lineageRatio,
      lineage_deduplicated: true,
      cluster_summary: deduplicatedReps,
      scc_analysis: sccReport,
    },
    elapsedMs,
    executedAtUtc: options.executedAtUtc || null,
  });
}

// ============================================================================
// 1B. Scale-Safe Linear Algebra, SPD Validation (ATLAS-03) & Per-Candidate
//     Cholesky Whitening with Explicit ATLAS-02 Before/After Predicate
// ============================================================================

export function validateSpdCovariance(cov, expectedDim, {
  minScale = DEFAULT_MIN_COV_SCALE,
  maxScale = DEFAULT_MAX_COV_SCALE,
  maxConditionNumber = DEFAULT_MAX_COV_COND,
  symTol = 1e-10,
} = {}) {
  if (!Array.isArray(cov) || cov.length !== expectedDim || expectedDim < 1) {
    return { valid: false, code: 'INVALID_COVARIANCE_DIMENSIONS', reason: `Expected ${expectedDim}x${expectedDim} array` };
  }
  let maxAbs = 0;
  for (let i = 0; i < expectedDim; i += 1) {
    if (!Array.isArray(cov[i]) || cov[i].length !== expectedDim) {
      return { valid: false, code: 'NON_SQUARE_COVARIANCE', reason: `Row ${i} length mismatch` };
    }
    for (let j = 0; j < expectedDim; j += 1) {
      const v = cov[i][j];
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        return { valid: false, code: 'NON_FINITE_COVARIANCE_ENTRY', reason: `Entry (${i},${j}) non-finite` };
      }
      const av = Math.abs(v);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0) {
    return { valid: false, code: 'ZERO_COVARIANCE_MATRIX', reason: 'All entries are zero' };
  }
  if (maxAbs < minScale || maxAbs > maxScale) {
    return {
      valid: false,
      code: 'UNSUPPORTED_COVARIANCE_MAGNITUDE',
      reason: `maxAbs=${maxAbs} outside [${minScale}, ${maxScale}]`,
    };
  }
  for (let i = 0; i < expectedDim; i += 1) {
    for (let j = i + 1; j < expectedDim; j += 1) {
      if (Math.abs(cov[i][j] - cov[j][i]) > symTol * maxAbs) {
        return { valid: false, code: 'ASYMMETRIC_COVARIANCE', reason: `Asymmetry at (${i},${j})` };
      }
    }
  }
  // ATLAS-03 scale-normalized Cholesky: factor Sigma / maxAbs so 1e-16 * I_3 (kappa=1) never underflows!
  const scaled = Array.from({ length: expectedDim }, (_, i) =>
    Array.from({ length: expectedDim }, (__, j) => 0.5 * (cov[i][j] + cov[j][i]) / maxAbs)
  );
  const L = Array.from({ length: expectedDim }, () => new Array(expectedDim).fill(0));
  const diagSq = [];
  for (let i = 0; i < expectedDim; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let sum = scaled[i][j];
      for (let k = 0; k < j; k += 1) sum -= L[i][k] * L[j][k];
      if (i === j) {
        if (!Number.isFinite(sum) || sum <= 0) {
          return { valid: false, code: 'NON_POSITIVE_DEFINITE_COVARIANCE', reason: `Non-positive pivot at ${i}` };
        }
        const diagVal = Math.sqrt(sum);
        if (diagVal < 1e-12) {
          return { valid: false, code: 'NEAR_SINGULAR_NOISE_COVARIANCE', reason: `Scaled Cholesky pivot ${diagVal} < 1e-12` };
        }
        L[i][i] = diagVal;
        diagSq.push(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  // Compute exact eigenvalues of scaled matrix via Jacobi to check kappa(Sigma)
  const eig = symmetricJacobi(scaled);
  const minEig = Math.min(...eig.eigenvalues);
  const maxEig = Math.max(...eig.eigenvalues);
  if (!Number.isFinite(minEig) || minEig <= 1e-15) {
    return { valid: false, code: 'NEAR_SINGULAR_NOISE_COVARIANCE', reason: `Scaled min eigenvalue ${minEig} <= 1e-15` };
  }
  const cond = maxEig / minEig;
  if (cond > maxConditionNumber) {
    return {
      valid: false,
      code: 'NEAR_SINGULAR_NOISE_COVARIANCE',
      reason: `Condition number ${cond} > ceiling ${maxConditionNumber}`,
    };
  }
  return {
    valid: true,
    code: 'VALID_SPD',
    scale_max_abs: maxAbs,
    sqrt_scale: Math.sqrt(maxAbs),
    L_unit: L,
    condition_number: cond,
    min_eigenvalue: minEig * maxAbs,
    max_eigenvalue: maxEig * maxAbs,
  };
}

function symmetricJacobi(symMat, maxSweeps = 120, tol = 1e-14) {
  const n = symMat.length;
  const A = symMat.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < maxSweeps; sweep += 1) {
    let maxOff = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) {
          maxOff = av;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff <= tol || n <= 1) break;
    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;
    A[p][p] = app - t * apq;
    A[q][q] = aqq + t * apq;
    A[p][q] = 0;
    A[q][p] = 0;
    for (let r = 0; r < n; r += 1) {
      if (r !== p && r !== q) {
        const arp = A[r][p];
        const arq = A[r][q];
        A[r][p] = c * arp - s * arq;
        A[p][r] = A[r][p];
        A[r][q] = s * arp + c * arq;
        A[q][r] = A[r][q];
      }
    }
    for (let r = 0; r < n; r += 1) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
  }
  const eigenvalues = Array.from({ length: n }, (_, i) => A[i][i]);
  return { eigenvalues, eigenvectors: V };
}

/**
 * Scale-safe one-sided Hestenes-Jacobi SVD (handles 1e-16..1e+16 without pivot underflow).
 */
export function computeScaleSafeSVD(matrix, { rankTolerance = null } = {}) {
  if (!Array.isArray(matrix) || matrix.length === 0 || !Array.isArray(matrix[0])) {
    throw new TypeError('MATRIX_MUST_BE_NONEMPTY_2D');
  }
  const m = matrix.length;
  const n = matrix[0].length;
  let maxAbs = 0;
  for (let i = 0; i < m; i += 1) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== n) throw new TypeError('MATRIX_ROW_LENGTH_MISMATCH');
    for (let j = 0; j < n; j += 1) {
      const v = matrix[i][j];
      if (typeof v !== 'number' || !Number.isFinite(v)) throw new TypeError('MATRIX_NON_FINITE');
      const av = Math.abs(v);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0) {
    return deepFreeze({
      m,
      n,
      rank: 0,
      remaining_nullity: n,
      full_rank: false,
      singular_values: new Array(n).fill(0),
      sigma_max: 0,
      sigma_min_full: 0,
      sigma_min_nonzero: 0,
      condition_number_full: Infinity,
      rank_restricted_condition_number: Infinity,
      rank_tolerance: 0,
    });
  }
  const scaled = matrix.map((r) => r.map((x) => x / maxAbs));
  if (m < n) {
    const trans = Array.from({ length: n }, (_, i) => Array.from({ length: m }, (__, j) => scaled[j][i]));
    const sub = computeScaleSafeSVD(trans, { rankTolerance: undefined });
    const sv = sub.singular_values.map((x) => x * maxAbs);
    while (sv.length < n) sv.push(0);
    const sMax = sv[0] || 0;
    const rTol = typeof rankTolerance === 'number' && Number.isFinite(rankTolerance) && rankTolerance >= 0
      ? rankTolerance
      : Math.max(m, n) * sMax * 1e-12;
    const rk = sv.filter((x) => x > rTol).length;
    const sMinFull = sv[n - 1] || 0;
    const sMinNz = rk > 0 ? sv[rk - 1] || 0 : 0;
    return deepFreeze({
      m,
      n,
      rank: rk,
      remaining_nullity: n - rk,
      full_rank: rk === n,
      singular_values: sv,
      sigma_max: sMax,
      sigma_min_full: sMinFull,
      sigma_min_nonzero: sMinNz,
      condition_number_full: sMinFull > rTol ? sMax / sMinFull : Infinity,
      rank_restricted_condition_number: rk > 0 && sMinNz > 0 ? sMax / sMinNz : Infinity,
      rank_tolerance: rTol,
    });
  }

  const cols = Array.from({ length: n }, (_, j) => Array.from({ length: m }, (__, i) => scaled[i][j]));
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maxOrth = 0;
    for (let i = 0; i < n - 1; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        let alpha = 0;
        let beta = 0;
        let gamma = 0;
        for (let k = 0; k < m; k += 1) {
          const ci = cols[i][k];
          const cj = cols[j][k];
          alpha += ci * ci;
          beta += cj * cj;
          gamma += ci * cj;
        }
        const normP = Math.sqrt(alpha * beta);
        if (normP < 1e-30) continue;
        const err = Math.abs(gamma) / normP;
        if (err > maxOrth) maxOrth = err;
        if (err < 1e-15) continue;
        const zeta = (beta - alpha) / (2 * gamma);
        const t = Math.abs(zeta) < 1e-15
          ? 1
          : (Math.sign(zeta) || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        for (let k2 = 0; k2 < m; k2 += 1) {
          const ci2 = cols[i][k2];
          const cj2 = cols[j][k2];
          cols[i][k2] = c * ci2 - s * cj2;
          cols[j][k2] = s * ci2 + c * cj2;
        }
      }
    }
    if (maxOrth < 1e-15) break;
  }

  const sv2 = cols
    .map((col) => {
      let sum = 0;
      for (let k = 0; k < m; k += 1) sum += col[k] * col[k];
      return maxAbs * Math.sqrt(sum);
    })
    .sort((a, b) => b - a);
  const sMax2 = sv2[0] || 0;
  const rTol2 = typeof rankTolerance === 'number' && Number.isFinite(rankTolerance) && rankTolerance >= 0
    ? rankTolerance
    : Math.max(m, n) * sMax2 * 1e-12;
  const rk2 = sv2.filter((x) => x > rTol2).length;
  const sMinFull2 = sv2[n - 1] || 0;
  const sMinNz2 = rk2 > 0 ? sv2[rk2 - 1] || 0 : 0;
  return deepFreeze({
    m,
    n,
    rank: rk2,
    remaining_nullity: n - rk2,
    full_rank: rk2 === n,
    singular_values: sv2,
    sigma_max: sMax2,
    sigma_min_full: sMinFull2,
    sigma_min_nonzero: sMinNz2,
    condition_number_full: sMinFull2 > rTol2 ? sMax2 / sMinFull2 : Infinity,
    rank_restricted_condition_number: rk2 > 0 && sMinNz2 > 0 ? sMax2 / sMinNz2 : Infinity,
    rank_tolerance: rTol2,
  });
}

function serializeSvdForIR(svd) {
  return {
    m: svd.m,
    n: svd.n,
    rank: svd.rank,
    remaining_nullity: svd.remaining_nullity,
    full_rank: svd.full_rank,
    singular_values: svd.singular_values,
    sigma_max: svd.sigma_max,
    sigma_min_full: svd.sigma_min_full,
    sigma_min_nonzero: svd.sigma_min_nonzero,
    condition_number_full: encodeMathScalar(svd.condition_number_full),
    rank_restricted_condition_number: encodeMathScalar(svd.rank_restricted_condition_number),
    rank_tolerance: svd.rank_tolerance,
  };
}

function solveLowerWhitened(matrix, chol) {
  const m = matrix.length;
  const n = matrix[0].length;
  const L = chol.L_unit;
  const invScale = 1 / chol.sqrt_scale;
  const out = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let col = 0; col < n; col += 1) {
    for (let i = 0; i < m; i += 1) {
      let sum = matrix[i][col] * invScale;
      for (let k = 0; k < i; k += 1) sum -= L[i][k] * out[k][col];
      out[i][col] = sum / L[i][i];
    }
  }
  return out;
}

/**
 * 1B: Per-Candidate Scale-Safe SPD Cholesky Whitener + Explicit ATLAS-02 Gate.
 * Fixes Aperture v3.3-alpha's single common-covariance limitation and enforces
 * before-and-after de-eclipsing verification (`was_eclipsed_before && is_retained_after`).
 */
export async function whitenPerCandidateSPD({
  baseOperator,
  baseObsCov,
  candidates = [],
  eclipseThreshold = 2e-12,
  retentionThreshold = 3e-12,
  baseLineages = null,
  lineageIR = null,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  if (!Array.isArray(baseOperator) || baseOperator.length === 0) {
    throw new Error('BASE_OPERATOR_REQUIRED');
  }
  const mBase = baseOperator.length;
  const n = baseOperator[0].length;
  const baseCovCheck = validateSpdCovariance(baseObsCov, mBase);
  if (!baseCovCheck.valid) {
    throw new Error(`BASE_COVARIANCE_INVALID: ${baseCovCheck.code} (${baseCovCheck.reason})`);
  }

  const baseRawSvd = computeScaleSafeSVD(baseOperator, { rankTolerance: eclipseThreshold });
  const baseWhitened = solveLowerWhitened(baseOperator, baseCovCheck);
  const baseWhitenedSvd = computeScaleSafeSVD(baseWhitened, { rankTolerance: retentionThreshold });

  const falsifiers = [];
  if (lineageIR) {
    const deduped = Boolean(lineageIR.payload?.lineage_deduplicated);
    const rawN = lineageIR.payload?.raw_count ?? 0;
    const nEff = lineageIR.payload?.n_eff ?? 0;
    if (!deduped && nEff < rawN) {
      falsifiers.push({
        id: 'FALSIFIER_P1_UNDEDUPLICATED_CLONES',
        passed: false,
        severity: 'BLOCK',
        message: 'Shared-lineage clones passed to whitening without upstream stemmatic deduplication.',
      });
    }
  }

  const baseLineageSet = new Set(Array.isArray(baseLineages) ? baseLineages.map(String) : []);
  let cloneCollisionCount = 0;
  const evaluated = [];

  for (let idx = 0; idx < candidates.length; idx += 1) {
    const c = candidates[idx];
    const row = Array.isArray(c) ? c : c.probe;
    if (!Array.isArray(row) || row.length !== n) {
      throw new Error(`CANDIDATE_${idx}_ROW_DIMENSION_MISMATCH`);
    }

    // Per-candidate covariance construction
    let candObsCov = c.obsCov || null;
    if (!candObsCov && Array.isArray(c.crossCovVec) && typeof c.varSelf === 'number') {
      if (c.crossCovVec.length !== mBase) {
        throw new Error(`CANDIDATE_${idx}_CROSS_COV_LENGTH_MISMATCH`);
      }
      candObsCov = Array.from({ length: mBase + 1 }, (_, i) => {
        if (i < mBase) return [...baseObsCov[i], c.crossCovVec[i]];
        return [...c.crossCovVec, c.varSelf];
      });
    }
    if (!candObsCov) {
      throw new Error(`CANDIDATE_${idx}_MISSING_PER_CANDIDATE_OBS_COV`);
    }

    const candCovCheck = validateSpdCovariance(candObsCov, mBase + 1);
    const augOp = [...baseOperator.map((r) => r.slice()), row.slice()];
    const rawAugSvd = computeScaleSafeSVD(augOp, { rankTolerance: eclipseThreshold });

    const lineageCollision = Boolean(c.origin_lineage_id && baseLineageSet.has(String(c.origin_lineage_id)));
    if (lineageCollision) {
      cloneCollisionCount += 1;
    }

    if (!candCovCheck.valid) {
      evaluated.push({
        index: idx,
        label: c.label ?? `cand_${idx}`,
        covariance_valid: false,
        covariance_error: candCovCheck.code,
        lineage_collision: lineageCollision,
        atlas02_verdict: 'REJECTED_INVALID_COVARIANCE',
      });
      continue;
    }

    const whitenedAug = solveLowerWhitened(augOp, candCovCheck);
    const whitenedAugSvd = computeScaleSafeSVD(whitenedAug, { rankTolerance: retentionThreshold });

    // Before-and-after ATLAS-02 semantics on the target singular coordinate (index min(mBase, n) - 1 or n - 1)
    const targetPos = Math.min(n - 1, baseWhitenedSvd.singular_values.length - 1);
    const beforeSigma = baseWhitenedSvd.singular_values[targetPos] ?? 0;
    const afterSigma = whitenedAugSvd.singular_values[targetPos] ?? 0;
    const wasEclipsedBefore = beforeSigma < eclipseThreshold;
    const isRetainedAfter = afterSigma >= retentionThreshold;
    const amplificationFactor = beforeSigma > 0 ? afterSigma / beforeSigma : Infinity;
    const genuineDeEclipse = wasEclipsedBefore && isRetainedAfter && !lineageCollision;

    let atlas02Verdict = 'NO_DE_ECLIPSE_TRANSITION';
    if (lineageCollision) {
      atlas02Verdict = 'BLOCKED_SHARED_LINEAGE_CLONE';
    } else if (genuineDeEclipse) {
      atlas02Verdict = 'GENUINE_ATLAS02_DE_ECLIPSE';
    } else if (!wasEclipsedBefore && isRetainedAfter) {
      atlas02Verdict = 'REJECTED_ALREADY_RETAINED_BEFORE_ATLAS02';
    }

    evaluated.push({
      index: idx,
      label: c.label ?? `cand_${idx}`,
      origin_lineage_id: c.origin_lineage_id ?? null,
      carried_edges: Array.isArray(c.carried_edges) ? [...c.carried_edges] : [],
      k1_parity_slot: c.k1_parity_slot ?? null,
      covariance_valid: true,
      covariance_scale_max_abs: candCovCheck.scale_max_abs,
      covariance_condition_number: candCovCheck.condition_number,
      lineage_collision: lineageCollision,
      before_sigma_whitened: beforeSigma,
      after_sigma_whitened: afterSigma,
      amplification_factor: Number.isFinite(amplificationFactor) ? Number(amplificationFactor.toFixed(4)) : null,
      was_eclipsed_before: wasEclipsedBefore,
      is_retained_after: isRetainedAfter,
      genuine_de_eclipse: genuineDeEclipse,
      atlas02_verdict: atlas02Verdict,
      raw_rank_before: baseRawSvd.rank,
      raw_rank_after: rawAugSvd.rank,
      whitened_rank_before: baseWhitenedSvd.rank,
      whitened_rank_after: whitenedAugSvd.rank,
    });
  }

  const survivingDeEclipsedChannels = evaluated
    .filter((e) => e.covariance_valid && e.genuine_de_eclipse && !e.lineage_collision)
    .map((e) => ({
      label: e.label,
      origin_lineage_id: e.origin_lineage_id,
      amplification_factor: e.amplification_factor,
      carried_edges: e.carried_edges || [],
      k1_parity_slot: e.k1_parity_slot ?? null,
    }));

  if (cloneCollisionCount > 0) {
    falsifiers.push({
      id: 'FALSIFIER_P1_UNDEDUPLICATED_CLONES',
      passed: false,
      severity: 'BLOCK',
      message: `${cloneCollisionCount} candidate reference channel(s) share origin_lineage_id with base observations (SHARED_ACQUISITION != INDEPENDENT_REPLICATION).`,
    });
  } else {
    falsifiers.push({
      id: 'FALSIFIER_P1_UNDEDUPLICATED_CLONES',
      passed: true,
      severity: 'BLOCK',
      message: 'No shared-lineage clone masqueraded as an independent correlated-noise channel.',
    });
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'p1.per_candidate_spd_whitener_atlas02_03',
    parents: lineageIR ? [lineageIR] : [],
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    atlas05Context: {
      edition_provenance: {
        module: 'plane1-acquisition.js::whitenPerCandidateSPD',
        enforces: ['ATLAS-02', 'ATLAS-03'],
      },
      epistemic_coordinates: {
        base_m: mBase,
        latent_n: n,
        candidate_count: candidates.length,
        genuine_de_eclipse_count: evaluated.filter((e) => e.genuine_de_eclipse).length,
      },
      covariance_and_nullity_state: {
        base_cov_scale: baseCovCheck.scale_max_abs,
        base_cov_cond: baseCovCheck.condition_number,
        base_whitened_rank: baseWhitenedSvd.rank,
        base_remaining_nullity: baseWhitenedSvd.remaining_nullity,
      },
      negative_control_outcomes: evaluated
        .filter((e) => !e.genuine_de_eclipse)
        .map((e) => ({ label: e.label, verdict: e.atlas02_verdict })),
      lineage_cluster_ids: lineageIR?.atlas05_context?.lineage_cluster_ids || [...baseLineageSet],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      base_cov_cond: encodeMathScalar(baseCovCheck.condition_number),
      base_whitened_rank: encodeMathScalar(baseWhitenedSvd.rank),
      base_remaining_nullity: encodeMathScalar(baseWhitenedSvd.remaining_nullity),
    },
    payload: {
      base_raw_svd: serializeSvdForIR(baseRawSvd),
      base_whitened_svd: serializeSvdForIR(baseWhitenedSvd),
      candidates: evaluated,
      surviving_de_eclipsed_channels: survivingDeEclipsedChannels,
    },
    compositionalFalsifiers: falsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 1C. Dual-Mode Probe Selector: Global E-Opt vs A-Opt Trace vs 1D c-Opt Sniper
// ============================================================================

function matMul(A, B) {
  const m = A.length;
  const k = A[0].length;
  const n = B[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (__, j) => {
      let s = 0;
      for (let t = 0; t < k; t += 1) s += A[i][t] * B[t][j];
      return s;
    })
  );
}

function invertSymMatrix(M) {
  const n = M.length;
  const A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col += 1) {
    let piv = -1;
    let best = 0;
    for (let r = col; r < n; r += 1) {
      if (Math.abs(A[r][col]) > best) {
        best = Math.abs(A[r][col]);
        piv = r;
      }
    }
    if (piv === -1 || best < 1e-18) return null;
    [A[col], A[piv]] = [A[piv], A[col]];
    const inv = 1 / A[col][col];
    for (let j = 0; j < 2 * n; j += 1) A[col][j] *= inv;
    for (let r = 0; r < n; r += 1) {
      if (r !== col && Math.abs(A[r][col]) > 0) {
        const f = A[r][col];
        for (let j = 0; j < 2 * n; j += 1) A[r][j] -= f * A[col][j];
      }
    }
  }
  return A.map((r) => r.slice(n));
}

function fisherInfo(A) {
  const n = A[0].length;
  const J = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let r = 0; r < A.length; r += 1) {
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) J[i][j] += A[r][i] * A[r][j];
    }
  }
  return J;
}

function quadVec(M, v) {
  let s = 0;
  for (let i = 0; i < v.length; i += 1) {
    for (let j = 0; j < v.length; j += 1) s += v[i] * M[i][j] * v[j];
  }
  return s;
}

/**
 * Evaluate candidates simultaneously under:
 *   - Global E-Optimal Spectral Conditioning (kappa_full and delta_rank)
 *   - A-Optimal Trace Reduction (Delta Tr(J^-1), capturing OBJ-01)
 *   - 1D c-Optimal Functional Variance Drop (Delta c^T J^-1 c)
 *
 * Explicitly preserves OBJ-01 status as OPEN_SUCCESSOR_FINDING.
 */
export async function selectDualModeProbes({
  baseOperator,
  candidates,
  targetFunctionalC,
  condCeiling = 1e3,
  sigmaMinFloor = 1e-3,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const baseSvd = computeScaleSafeSVD(baseOperator);
  const n = baseSvd.n;
  if (!Array.isArray(targetFunctionalC) || targetFunctionalC.length !== n) {
    throw new Error(`TARGET_FUNCTIONAL_C_MUST_HAVE_LENGTH_${n}`);
  }
  const J0 = fisherInfo(baseOperator);
  const J0Inv = invertSymMatrix(J0);
  const baseTraceVar = J0Inv ? J0Inv.reduce((acc, r, i) => acc + r[i], 0) : Infinity;
  const baseTargetVar = J0Inv ? quadVec(J0Inv, targetFunctionalC) : Infinity;

  const scored = candidates.map((cand, index) => {
    const probe = Array.isArray(cand) ? cand : cand.probe;
    const aug = [...baseOperator, probe];
    const svd = computeScaleSafeSVD(aug);
    const deltaRank = svd.rank - baseSvd.rank;
    const cond = svd.rank_restricted_condition_number;
    const kappaImproved =
      deltaRank > 0 ||
      (Number.isFinite(cond) &&
        Number.isFinite(baseSvd.rank_restricted_condition_number) &&
        cond < baseSvd.rank_restricted_condition_number - 1e-9);
    const globalEOptAccepted =
      (deltaRank > 0 || kappaImproved) &&
      Number.isFinite(cond) &&
      cond <= condCeiling &&
      svd.sigma_min_nonzero >= sigmaMinFloor;

    const JAug = fisherInfo(aug);
    const JAugInv = invertSymMatrix(JAug);
    const traceVar = JAugInv ? JAugInv.reduce((acc, r, i) => acc + r[i], 0) : Infinity;
    const targetVar = JAugInv ? quadVec(JAugInv, targetFunctionalC) : Infinity;
    const traceDrop = Number.isFinite(baseTraceVar) && Number.isFinite(traceVar) ? baseTraceVar - traceVar : 0;
    const targetVarDrop = Number.isFinite(baseTargetVar) && Number.isFinite(targetVar) ? baseTargetVar - targetVar : 0;
    const fisherMaxEig = probe.reduce((acc, x) => acc + x * x, 0);

    return {
      index,
      label: cand.label ?? `probe_${index}`,
      probe: probe.slice(),
      delta_rank: deltaRank,
      global_kappa_after: encodeMathScalar(cond),
      global_e_opt_accepted: globalEOptAccepted,
      a_opt_trace_variance_after: encodeMathScalar(traceVar),
      a_opt_trace_variance_drop: traceDrop,
      c_opt_target_variance_after: encodeMathScalar(targetVar),
      c_opt_target_variance_drop: targetVarDrop,
      raw_fisher_rank1_eig: fisherMaxEig,
    };
  });

  const bestGlobalEOpt = scored
    .filter((s) => s.global_e_opt_accepted)
    .sort((a, b) => (b.delta_rank - a.delta_rank) || ((a.global_kappa_after.value ?? Infinity) - (b.global_kappa_after.value ?? Infinity)))[0] || null;
  const bestAOpt = [...scored].sort((a, b) => b.a_opt_trace_variance_drop - a.a_opt_trace_variance_drop)[0] || null;
  const bestCOpt = [...scored].sort((a, b) => b.c_opt_target_variance_drop - a.c_opt_target_variance_drop)[0] || null;

  const divergenceDetected =
    bestCOpt && (!bestGlobalEOpt || bestCOpt.index !== bestGlobalEOpt.index);

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'p1.dual_mode_eopt_aopt_copt_selector',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    interventionAuthority: {
      class: 'RECOMMENDATION_ONLY',
      authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
      private_person_inference: 'PROHIBITED',
      human_closure_required: true,
      automatic_execution: false,
    },
    atlas05Context: {
      edition_provenance: {
        module: 'plane1-acquisition.js::selectDualModeProbes',
        obj01_status: 'OPEN_SUCCESSOR_FINDING',
      },
      epistemic_coordinates: {
        base_rank: baseSvd.rank,
        base_remaining_nullity: baseSvd.remaining_nullity,
        global_vs_copt_divergence: Boolean(divergenceDetected),
      },
      covariance_and_nullity_state: {
        base_kappa: encodeMathScalar(baseSvd.rank_restricted_condition_number),
        base_trace_variance: encodeMathScalar(baseTraceVar),
        base_c_target_variance: encodeMathScalar(baseTargetVar),
      },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['obj01_dual_mode_probe_bench'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      base_kappa: encodeMathScalar(baseSvd.rank_restricted_condition_number),
      base_trace_variance: encodeMathScalar(baseTraceVar),
      base_c_target_variance: encodeMathScalar(baseTargetVar),
    },
    payload: {
      obj01_status: 'OPEN_SUCCESSOR_FINDING',
      base_svd: serializeSvdForIR(baseSvd),
      target_functional_c: targetFunctionalC.slice(),
      candidates: scored,
      winners: {
        global_e_opt: bestGlobalEOpt ? bestGlobalEOpt.index : null,
        a_opt_trace: bestAOpt ? bestAOpt.index : null,
        c_opt_functional: bestCOpt ? bestCOpt.index : null,
      },
      global_vs_copt_divergence: Boolean(divergenceDetected),
    },
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 1D. 3-Regime GLS Misspecification Audit (HXC1_4 Parity + Hijack + Steering)
// ============================================================================

function solveGLS(A, W, y, ridgeLambda = 0) {
  const m = A.length;
  const n = A[0].length;
  const At = Array.from({ length: n }, (_, i) => Array.from({ length: m }, (__, j) => A[j][i]));
  const WA = matMul(W, A);
  const AtWA = matMul(At, WA);
  for (let i = 0; i < n; i += 1) AtWA[i][i] += ridgeLambda;
  const inv = invertSymMatrix(AtWA);
  if (!inv) return null;
  const Wy = W.map((row) => row.reduce((acc, val, j) => acc + val * y[j], 0));
  const AtWy = At.map((row) => row.reduce((acc, val, j) => acc + val * Wy[j], 0));
  return inv.map((row) => row.reduce((acc, val, j) => acc + val * AtWy[j], 0));
}

/**
 * 1D: 3-Regime Counterintelligence GLS Audit:
 *   Regime 1 (m === n, ridge=0): exact algebraic W-invariance (estimator_only_rmse_delta === 0, HXC1_4=false)
 *   Regime 2 (m === n, df=0): zero chi^2 residual blind spot + sequential probe selection hijack
 *   Regime 3 (m > n or ridge > 0): genuine point-estimate steering & chi^2 alarm attenuation
 */
export async function auditThreeRegimeGLS({
  A,
  SigmaTrue,
  SigmaAssumed,
  y,
  candidatePool = [],
  ridgeLambda = 0,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const m = A.length;
  const n = A[0].length;
  const df = m - n;
  const WTrue = invertSymMatrix(SigmaTrue);
  const WAssumed = invertSymMatrix(SigmaAssumed);
  if (!WTrue || !WAssumed) throw new Error('SINGULAR_COVARIANCE_IN_GLS_AUDIT');

  const I_m = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (__, j) => (i === j ? 1 : 0)));
  const xOls = solveGLS(A, I_m, y, ridgeLambda);
  const xGlsTrue = solveGLS(A, WTrue, y, ridgeLambda);
  const xGlsAssumed = solveGLS(A, WAssumed, y, ridgeLambda);

  const l2Diff = (u, v) => Math.sqrt(u.reduce((acc, x, i) => acc + (x - v[i]) ** 2, 0));
  const estimatorOnlyDelta = xGlsTrue && xGlsAssumed ? l2Diff(xGlsTrue, xGlsAssumed) : Infinity;

  // Residual & chi^2 statistic under WAssumed vs WTrue
  const resid = y.map((yi, i) => yi - A[i].reduce((acc, aij, j) => acc + aij * xGlsAssumed[j], 0));
  const chiSqAssumed = quadVec(WAssumed, resid);
  const chiSqTrue = quadVec(WTrue, resid);

  // Regime 2: Sequential probe-selection hijack using SigmaAssumed^-1 vs SigmaTrue^-1
  let selectionHijack = null;
  if (candidatePool.length > 0 && df === 0) {
    // Compare next-step trace reduction of A_aug under assumed vs true noise covariance (assuming unit/sigma variance)
    const evalChoice = (Wfull) => {
      let bestIdx = 0;
      let bestTrace = Infinity;
      for (let idx = 0; idx < candidatePool.length; idx += 1) {
        const cand = candidatePool[idx];
        const row = Array.isArray(cand) ? cand : cand.row;
        const varNew = Array.isArray(cand) ? 1 : (cand.var ?? 1);
        const augA = [...A, row];
        const augW = Array.from({ length: m + 1 }, (_, i) =>
          Array.from({ length: m + 1 }, (__, j) => (i < m && j < m ? Wfull[i][j] : i === m && j === m ? 1 / varNew : 0))
        );
        const At = Array.from({ length: n }, (_, i) => Array.from({ length: m + 1 }, (__, j) => augA[j][i]));
        const J = matMul(At, matMul(augW, augA));
        const Jinv = invertSymMatrix(J);
        const tr = Jinv ? Jinv.reduce((acc, r, i) => acc + r[i], 0) : Infinity;
        if (tr < bestTrace) {
          bestTrace = tr;
          bestIdx = idx;
        }
      }
      return { bestIdx, bestTrace };
    };
    const oraclePick = evalChoice(WTrue);
    const assumedPick = evalChoice(WAssumed);
    selectionHijack = {
      oracle_choice_idx: oraclePick.bestIdx,
      assumed_choice_idx: assumedPick.bestIdx,
      hijacked: oraclePick.bestIdx !== assumedPick.bestIdx,
    };
  }

  let regimeClass = 'OVERDETERMINED_OR_REGULARIZED_STEERING';
  if (df === 0 && ridgeLambda === 0) {
    regimeClass = 'CRITICALLY_DETERMINED_SQUARE_INVARIANT';
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'p1.three_regime_gls_misspecification_audit',
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: {
        module: 'plane1-acquisition.js::auditThreeRegimeGLS',
        preserves_falsification: 'HXC1_4 = false',
      },
      epistemic_coordinates: {
        m,
        n,
        df,
        ridge_lambda: ridgeLambda,
        regime_class: regimeClass,
      },
      covariance_and_nullity_state: {
        estimator_only_l2_delta: estimatorOnlyDelta,
        chi_sq_assumed: chiSqAssumed,
        chi_sq_true: chiSqTrue,
      },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['xc1_misspecification_audit'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      df: encodeMathScalar(df),
      estimator_only_l2_delta: encodeMathScalar(estimatorOnlyDelta),
      chi_sq_assumed: encodeMathScalar(chiSqAssumed),
      chi_sq_true: encodeMathScalar(chiSqTrue),
    },
    payload: {
      regime_class: regimeClass,
      m,
      n,
      df,
      ridge_lambda: ridgeLambda,
      x_ols: xOls,
      x_gls_true: xGlsTrue,
      x_gls_assumed: xGlsAssumed,
      estimator_only_l2_delta: estimatorOnlyDelta,
      chi_sq_assumed: chiSqAssumed,
      chi_sq_true: chiSqTrue,
      selection_hijack: selectionHijack,
    },
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 1E. Counter-DARPA INCAS & Astroturf SemRed(q) Chorus-Inflation Detector +
//     TD613 Preemption Gap Pi(s) vs. Disambiguated SignalRupture Lag Telemetry
//     (Chamber IV · SWR-12 · Q57, Q62, Q63, Q69, Q71)
// ============================================================================

function tokenizeLower(text) {
  return (String(text ?? '').toLowerCase().match(/[a-z0-9]+/g) || []);
}

function buildTermFreq(text) {
  const m = new Map();
  for (const t of tokenizeLower(text)) {
    m.set(t, (m.get(t) || 0) + 1);
  }
  return m;
}

function tfCosine(mapA, mapB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const v of mapA.values()) normA += v * v;
  for (const v of mapB.values()) normB += v * v;
  if (normA === 0 || normB === 0) return 0;
  for (const [k, v] of mapA.entries()) {
    if (mapB.has(k)) dot += v * mapB.get(k);
  }
  return dot / Math.sqrt(normA * normB);
}

/**
 * Computes Eclipse–Omega §9 semantic redundancy SemRed(q) = (1/(k(k-1))) sum_{i != j} cos(f(c_i), f(c_j))
 * coupled with Tarjan SCC / origin_lineage_id condensation (analyzeContaminatioAndLineage) and
 * TD613 preemption gap Pi(s) = t_inst(s) - t_op(s) explicitly disambiguated from SignalRupture
 * NLF = t_IRE - t_PDS, SRD, and DVR under G-423 / G-434 / G-464 / G-478 / G-495 ceilings.
 */
export async function auditChorusInflationAndPreemptionLag(documents, edges = [], {
  retrievalObsDef = 0,
  chorusThreshold = 0.72,
  timing = null,
  executedAtUtc = null,
} = {}) {
  const t0 = performance.now();
  const lineageIR = await analyzeContaminatioAndLineage(documents, edges, { executedAtUtc });
  const docs = Array.isArray(documents) ? documents : [];
  const k = docs.length;
  const vecs = docs.map((d) => {
    if (Array.isArray(d.embedding) && d.embedding.length > 0) {
      return { type: 'dense', v: d.embedding.map(Number) };
    }
    return { type: 'tf', v: buildTermFreq(d.text ?? d.content ?? '') };
  });

  let pairSum = 0;
  let pairCount = 0;
  for (let i = 0; i < k; i += 1) {
    for (let j = 0; j < k; j += 1) {
      if (i === j) continue;
      let sim = 0;
      if (vecs[i].type === 'dense' && vecs[j].type === 'dense' && vecs[i].v.length === vecs[j].v.length) {
        let dot = 0; let na = 0; let nb = 0;
        for (let r = 0; r < vecs[i].v.length; r += 1) {
          dot += vecs[i].v[r] * vecs[j].v[r];
          na += vecs[i].v[r] * vecs[i].v[r];
          nb += vecs[j].v[r] * vecs[j].v[r];
        }
        sim = na > 0 && nb > 0 ? dot / Math.sqrt(na * nb) : 0;
      } else {
        const ma = vecs[i].type === 'tf' ? vecs[i].v : buildTermFreq(docs[i].text ?? '');
        const mb = vecs[j].type === 'tf' ? vecs[j].v : buildTermFreq(docs[j].text ?? '');
        sim = tfCosine(ma, mb);
      }
      pairSum += sim;
      pairCount += 1;
    }
  }
  const semRedQ = pairCount > 0 ? Number((pairSum / pairCount).toFixed(6)) : 0;
  const apparentWitnessWeight = k;
  const effectiveIndependentWitnessCount = lineageIR.payload.n_eff;
  const sharedProvenanceDetected = effectiveIndependentWitnessCount < apparentWitnessWeight
    || lineageIR.payload.scc_analysis.non_trivial_contaminatio_sccs.length > 0;
  const chorusManufacturedConsensus = (semRedQ >= chorusThreshold && (retrievalObsDef > 0 || sharedProvenanceDetected))
    || (apparentWitnessWeight >= 3 && effectiveIndependentWitnessCount === 1 && semRedQ >= 0.55);

  // Clock-disambiguated preemption & SignalRupture telemetry (G-423 / G-434 / G-464 / G-478 / G-495)
  let lagTelemetry = null;
  if (timing && typeof timing === 'object') {
    const tOp = Number(timing.t_op);
    const tInst = Number(timing.t_inst);
    const piPreemptionGap = Number.isFinite(tOp) && Number.isFinite(tInst) ? Number((tInst - tOp).toFixed(6)) : null;

    const tPds = Number(timing.t_PDS);
    const tIre = Number(timing.t_IRE);
    const nlf = Number.isFinite(tPds) && Number.isFinite(tIre) ? Number((tIre - tPds).toFixed(6)) : null;
    const srd = Number.isFinite(Number(timing.SRD)) ? Number(timing.SRD) : nlf;
    const dismissals = Number(timing.dismissal_count ?? 0);
    const validations = Number(timing.validation_count ?? 0);
    const dvr = validations > 0 ? Number((dismissals / validations).toFixed(6)) : (dismissals > 0 ? Infinity : 0);

    lagTelemetry = {
      td613_preemption_gap_Pi: piPreemptionGap,
      external_signal_rupture_NLF: nlf,
      external_signal_rupture_SRD: srd,
      external_signal_rupture_DVR: dvr,
      clock_endpoints_strictly_disambiguated: true,
      dismissal_classification_is_truth_adjudication: false,
      atlas_record_ceilings: ['G-423', 'G-434', 'G-464', 'G-478', 'G-495'],
    };
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'p1.semred_chorus_and_preemption_lag_audit',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    atlas05Context: {
      edition_provenance: {
        module: 'plane1-acquisition.js::auditChorusInflationAndPreemptionLag',
        comparators: ['DARPA INCAS', 'IPTO', 'Raytheon', 'Charles River Analytics', 'SignalRupture'],
      },
      epistemic_coordinates: {
        apparent_witness_weight: apparentWitnessWeight,
        effective_independent_witness_count: effectiveIndependentWitnessCount,
        SemRed_q: semRedQ,
        RetrievalObsDef_q: Number(retrievalObsDef),
        chorus_manufactured_consensus: chorusManufacturedConsensus,
      },
      covariance_and_nullity_state: {
        whitened: false,
        status: 'PRE_WHITENING_CHORUS_CONDENSATION',
      },
      negative_control_outcomes: [],
      lineage_cluster_ids: lineageIR.atlas05_context?.lineage_cluster_ids || [],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      apparent_witness_weight: encodeMathScalar(apparentWitnessWeight),
      effective_independent_witness_count: encodeMathScalar(effectiveIndependentWitnessCount),
      semred_q: encodeMathScalar(semRedQ),
      retrieval_obs_def_q: encodeMathScalar(Number(retrievalObsDef)),
    },
    payload: {
      disposition: chorusManufacturedConsensus ? 'CHORUS_MANUFACTURED_CONSENSUS' : 'INDEPENDENT_WITNESS_SUPPORT',
      chorus_manufactured_consensus: chorusManufacturedConsensus,
      SemRed_q: semRedQ,
      RetrievalObsDef_q: Number(retrievalObsDef),
      apparent_witness_weight: apparentWitnessWeight,
      effective_independent_witness_count: effectiveIndependentWitnessCount,
      lineage_ir: lineageIR.payload,
      lag_telemetry: lagTelemetry,
      comparator_provenance: {
        programs: ['DARPA INCAS', 'IPTO'],
        contractors: ['Raytheon', 'Charles River Analytics'],
        atlas_records: ['G-423', 'G-434', 'G-464', 'G-478', 'G-495'],
      },
    },
    elapsedMs,
    executedAtUtc,
  });
}
