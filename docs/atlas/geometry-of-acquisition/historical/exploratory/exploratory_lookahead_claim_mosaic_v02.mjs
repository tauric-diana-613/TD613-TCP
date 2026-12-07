/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.2 (STRICTLY SEPARATED FROM CANONICAL APERTURE & R1/R2)
 *
 * Schema: td613.aperture.exp-lookahead-claim-mosaic/v0.2-exploratory
 * Status: BOUNDED_LOCAL_EXPLORATORY_PROTOTYPE (Preserves v0.1 unchanged alongside new v0.2 advances)
 *
 * Advances three mathematical constructions following Amari's independent examination counterexamples
 * (MOSAIC-01, MOSAIC-02, CLAIM-01):
 *   1. Three-Layer Gauss-Markov Claim-Relative Identifiability + Multi-Claim Family Audit:
 *      Separates (a) scale-invariant row-normalized structural estimability, (b) relative-SVD
 *      numerical rank estimability (mixed-scale row eclipse detection), and (c) uncertainty-conditioned
 *      practical BLUE recoverability (exact Gauss-Markov claim std & unit-invariant SNR gain).
 *   2. Exact Combinatorial Nerve + Four-Way Spectral-Factorization Relational Mosaic Auditor:
 *      Separates computational subset expenditure from exact unique covered subsets & omitted
 *      cross-domain subsets (MOSAIC-01 theorem), separates empirical interaction recovery from
 *      combinatorial coverage, and factorizes global fragility into four orthogonal causes:
 *      rank deficiency, inter-domain spectral-scale incompatibility (MOSAIC-02), scale-equilibrated
 *      true interface/seam coupling (S11), and observation-vector gluing inconsistency (S09).
 *   3. Generalized Horizon-h Bounded Sequential Lookahead & Path-Risk Pareto Frontier:
 *      Supports h in {1, 2, 3}, witnesses strict horizon hierarchy (h=1 < h=2 < h=3 via LOOKAHEAD-H3),
 *      and computes the non-scalar Zero-Scalar-Crown Pareto frontier over
 *      (terminal_kappa_eff, max_intermediate_kappa_eff) unifying D1b and D3.
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V02_SCHEMA = 'td613.aperture.exp-lookahead-claim-mosaic/v0.2-exploratory';

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function norm2(v) {
  return Math.sqrt(dot(v, v));
}

function transpose(A) {
  const m = A.length, n = A[0].length;
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => A[i][j]));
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

function choleskyLower(cov) {
  const n = cov.length;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = cov[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) {
        if (!Number.isFinite(s) || s <= 0) return null;
        L[i][j] = Math.sqrt(s);
      } else {
        L[i][j] = s / L[j][j];
      }
    }
  }
  return L;
}

function whitenObs(M, obsCov) {
  const L = choleskyLower(obsCov);
  if (!L) return null;
  const m = M.length, n = M[0].length;
  const out = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let c = 0; c < n; c++) {
    for (let i = 0; i < m; i++) {
      let s = M[i][c];
      for (let k = 0; k < i; k++) s -= L[i][k] * out[k][c];
      out[i][c] = s / L[i][i];
    }
  }
  return out;
}

// Symmetric Jacobi eigendecomposition (returns sorted descending eigenvalues + corresponding orthonormal columns V)
function jacobiSymEigen(S, maxIter = 160) {
  const n = S.length;
  const A = S.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let iter = 0; iter < maxIter; iter++) {
    let maxOff = 0, p = 0, q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) { maxOff = av; p = i; q = j; }
      }
    }
    const diagMax = Math.max(1e-300, ...A.map((r, i) => Math.abs(r[i])));
    if (maxOff <= 1e-15 * diagMax) break;
    const diff = A[q][q] - A[p][p];
    let t;
    if (Math.abs(diff) <= 1e-30 * Math.abs(A[p][q])) {
      t = 1;
    } else {
      const phi = diff / (2 * A[p][q]);
      t = 1 / (Math.abs(phi) + Math.sqrt(phi * phi + 1));
      if (phi < 0) t = -t;
    }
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
    for (let r = 0; r < n; r++) {
      const vrp = V[r][p], vrq = V[r][q];
      V[r][p] = vrp - s * (vrq + tau * vrp);
      V[r][q] = vrq + s * (vrp - tau * vrq);
    }
  }
  const pairs = A.map((r, i) => ({ val: r[i], vec: V.map((row) => row[i]) }))
    .sort((a, b) => b.val - a.val);
  return {
    eigenvalues: pairs.map((x) => x.val),
    eigenvectors: pairs.map((x) => x.vec)
  };
}

// Scale-safe full-precision one-sided Hestenes-Jacobi SVD directly on (M / maxAbs)
// Never forms M^T M (avoiding sqrt(eps_mach) ~ 1e-8 precision loss on rank-deficient zero singular values!)
// AND pre-scales by maxAbs so M ~ 1e-12 never underflows!
export function computeScaleSafeSvd(M) {
  const m = M.length, n = M[0].length;
  let maxAbs = 0;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const av = Math.abs(M[i][j]);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0) {
    return {
      m, n, rank: 0, nullity: n,
      singular_values: new Array(n).fill(0),
      right_singular_vectors: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))),
      sigma_max: 0, sigma_min_full: 0, sigma_min_nonzero: 0,
      kappa_full: Infinity, kappa_eff: Infinity, rank_tolerance: 0
    };
  }
  // Pad with zero rows if m < n so we have at least n rows for right singular vectors V (n x n)
  const rows = Math.max(m, n);
  const cols = Array.from({ length: n }, (_, j) => {
    const col = new Array(rows).fill(0);
    for (let i = 0; i < m; i++) col[i] = M[i][j] / maxAbs;
    return col;
  });
  const V = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => (i === j ? 1 : 0)));

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOrth = 0;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        let alpha = 0, beta = 0, gamma = 0;
        for (let k = 0; k < rows; k++) {
          const ci = cols[i][k], cj = cols[j][k];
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
          : ((Math.sign(zeta) || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)));
        const c = 1 / Math.sqrt(1 + t * t), s = t * c;
        for (let k = 0; k < rows; k++) {
          const ci = cols[i][k], cj = cols[j][k];
          cols[i][k] = c * ci - s * cj;
          cols[j][k] = s * ci + c * cj;
        }
        for (let k = 0; k < n; k++) {
          const vi = V[i][k], vj = V[j][k];
          V[i][k] = c * vi - s * vj;
          V[j][k] = s * vi + c * vj;
        }
      }
    }
    if (maxOrth < 1e-15) break;
  }

  const pairs = cols.map((col, idx) => ({
    sv: maxAbs * Math.sqrt(col.reduce((s, x) => s + x * x, 0)),
    vec: V[idx]
  })).sort((a, b) => b.sv - a.sv);

  const sv = pairs.map((x) => x.sv);
  const sMax = sv[0] || 0;
  const rankTol = Math.max(m, n) * sMax * 1e-12;
  const rank = sv.filter((x) => x > rankTol).length;
  const sMinFull = sv[n - 1] || 0;
  const sMinNz = rank > 0 ? sv[rank - 1] : 0;
  return {
    m, n, rank, nullity: n - rank,
    singular_values: sv,
    right_singular_vectors: pairs.map((x) => x.vec),
    sigma_max: sMax,
    sigma_min_full: sMinFull,
    sigma_min_nonzero: sMinNz,
    kappa_full: sMinFull > rankTol ? (sMax / sMinFull) : Infinity,
    kappa_eff: sMinNz > 0 ? (sMax / sMinNz) : Infinity,
    rank_tolerance: rankTol
  };
}

// Orthonormal basis via Modified Gram-Schmidt with row normalization (scale-invariant!)
function structuralRowBasis(M) {
  const n = M[0].length;
  const unitRows = [];
  for (const row of M) {
    const nrm = norm2(row);
    if (nrm > 0) unitRows.push(row.map((x) => x / nrm));
  }
  const basis = [];
  const tol = Math.max(unitRows.length, n) * 1e-12;
  for (const u of unitRows) {
    let v = u.slice();
    for (const q of basis) {
      const p = dot(v, q);
      v = v.map((x, i) => x - p * q[i]);
    }
    const vn = norm2(v);
    if (vn > tol) basis.push(v.map((x) => x / vn));
  }
  return basis;
}

function projectLeakage(basis, c) {
  const cNorm = norm2(c);
  const cObs = new Array(c.length).fill(0);
  for (const q of basis) {
    const coeff = dot(c, q);
    for (let i = 0; i < c.length; i++) cObs[i] += coeff * q[i];
  }
  const cNull = c.map((x, i) => x - cObs[i]);
  return {
    recoverable_fraction: Number((norm2(cObs) / cNorm).toFixed(12)),
    nullspace_blind_fraction: Number((norm2(cNull) / cNorm).toFixed(12))
  };
}

/**
 * 1. Three-Layer Gauss-Markov Claim-Relative Identifiability Evaluator (Resolves CLAIM-01)
 */
export function evaluateClaimRelativeIdentifiabilityV2(M, claimVector, opts = {}) {
  const cNorm = norm2(claimVector);
  if (cNorm <= 0) throw new TypeError('claimVector must be nonzero');
  const minClaimSnrGain = opts.min_claim_snr_gain != null ? opts.min_claim_snr_gain : 1e-3;

  // Layer 1: Exact Row-Normalized Structural Estimability (strictly invariant to row/global rescaling)
  const structBasis = structuralRowBasis(M);
  const layer1 = projectLeakage(structBasis, claimVector);
  const structuralStatus = layer1.nullspace_blind_fraction <= 1e-9
    ? 'STRUCTURALLY_ESTIMABLE'
    : (layer1.recoverable_fraction <= 1e-9 ? 'STRUCTURALLY_UNESTIMABLE_IN_NULLSPACE' : 'STRUCTURALLY_PARTIALLY_OBSCURED');

  // Layer 2: Relative-SVD Numerical Rank Estimability (scale-invariant under global alpha*M; catches mixed-scale eclipse)
  const rawSvd = computeScaleSafeSvd(M);
  const numBasis = rawSvd.right_singular_vectors.slice(0, rawSvd.rank);
  const layer2 = projectLeakage(numBasis, claimVector);
  const numericalStatus = layer2.nullspace_blind_fraction <= 1e-9
    ? 'NUMERICALLY_ESTIMABLE_AT_RELATIVE_SCALE'
    : (structuralStatus === 'STRUCTURALLY_ESTIMABLE'
      ? 'NUMERICALLY_RANK_ECLIPSED_BY_MIXED_SCALE'
      : 'NUMERICALLY_UNESTIMABLE');

  // Layer 3: Uncertainty-Conditioned Practical BLUE Recoverability (exact Gauss-Markov variance & SNR gain)
  let practical = {
    status: 'UNDECLARED_NOISE_MODEL',
    noise_model: 'UNDECLARED',
    blue_claim_variance: null,
    blue_claim_std: null,
    effective_claim_snr_gain: null
  };

  let effM = null;
  let noiseModel = null;
  if (opts.observation_noise_covariance) {
    effM = whitenObs(M, opts.observation_noise_covariance);
    if (!effM) {
      practical = {
        status: 'INVALID_NOISE_COVARIANCE',
        noise_model: 'DECLARED_OBSERVATION_COVARIANCE',
        blue_claim_variance: null,
        blue_claim_std: null,
        effective_claim_snr_gain: null
      };
    } else {
      noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    }
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') {
    effM = M;
    noiseModel = 'UNIT_ISOTROPIC';
  }

  if (effM) {
    const wSvd = computeScaleSafeSvd(effM);
    const wBasis = wSvd.right_singular_vectors.slice(0, wSvd.rank);
    const wLeak = projectLeakage(wBasis, claimVector);
    if (wLeak.nullspace_blind_fraction > 1e-9) {
      practical = {
        status: 'PRACTICALLY_UNESTIMABLE_NULLSPACE_LEAKAGE',
        noise_model: noiseModel,
        blue_claim_variance: Infinity,
        blue_claim_std: Infinity,
        effective_claim_snr_gain: 0
      };
    } else {
      let variance = 0;
      for (let k = 0; k < wSvd.rank; k++) {
        const proj = dot(wSvd.right_singular_vectors[k], claimVector);
        variance += (proj * proj) / (wSvd.singular_values[k] * wSvd.singular_values[k]);
      }
      const std = Math.sqrt(variance);
      const snrGain = std > 0 ? (cNorm / std) : Infinity;
      practical = {
        status: snrGain >= minClaimSnrGain ? 'PRACTICALLY_RECOVERABLE' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
        noise_model: noiseModel,
        min_claim_snr_gain_floor: minClaimSnrGain,
        blue_claim_variance: variance,
        blue_claim_std: std,
        effective_claim_snr_gain: snrGain
      };
    }
  }

  return Object.freeze({
    schema: EXPLORATORY_V02_SCHEMA,
    latent_dimension: claimVector.length,
    claim_norm: cNorm,
    layer1_structural_estimability: Object.freeze({
      structural_row_rank: structBasis.length,
      recoverable_fraction: layer1.recoverable_fraction,
      nullspace_blind_fraction: layer1.nullspace_blind_fraction,
      status: structuralStatus
    }),
    layer2_relative_numerical_rank: Object.freeze({
      numerical_rank: rawSvd.rank,
      sigma_max: rawSvd.sigma_max,
      sigma_min_nonzero: rawSvd.sigma_min_nonzero,
      rank_tolerance: rawSvd.rank_tolerance,
      recoverable_fraction: layer2.recoverable_fraction,
      nullspace_blind_fraction: layer2.nullspace_blind_fraction,
      status: numericalStatus
    }),
    layer3_practical_blue_recoverability: Object.freeze(practical)
  });
}

/**
 * Multi-Claim Family Audit: prevents narrow claim cherry-picking from hiding blind spots or unmonitored nullspace.
 */
export function evaluateMultiClaimFamilyV2(M, claimSpecs, opts = {}) {
  const perClaim = claimSpecs.map((spec) => ({
    id: spec.id,
    audit: evaluateClaimRelativeIdentifiabilityV2(M, spec.vector, opts)
  }));
  // Compute unmonitored nullspace dimension: dim(ker(M) ∩ ker(C)) = d - rank([M_norm; C_norm])
  const d = M[0].length;
  const combinedBasis = structuralRowBasis([...M, ...claimSpecs.map((s) => s.vector)]);
  const unmonitoredNullity = d - combinedBasis.length;
  const estimableCount = perClaim.filter((x) => x.audit.layer1_structural_estimability.status === 'STRUCTURALLY_ESTIMABLE').length;
  const practicalRecoverableCount = perClaim.filter((x) => x.audit.layer3_practical_blue_recoverability.status === 'PRACTICALLY_RECOVERABLE').length;
  const finiteStds = perClaim
    .map((x) => x.audit.layer3_practical_blue_recoverability.blue_claim_std)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));
  return Object.freeze({
    schema: EXPLORATORY_V02_SCHEMA,
    claim_count: claimSpecs.length,
    structurally_estimable_claims: estimableCount,
    practically_recoverable_claims: practicalRecoverableCount,
    worst_finite_claim_std: finiteStds.length ? Math.max(...finiteStds) : null,
    unmonitored_nullspace_dimension: unmonitoredNullity,
    claim_gaming_warning: estimableCount > 0 && (estimableCount < claimSpecs.length || unmonitoredNullity > 0),
    claims: perClaim
  });
}

// Least-squares solver via scale-safe SVD for observation-vector gluing residual (S09)
function computeObservationGluingResidual(M, y) {
  if (!Array.isArray(y) || y.length !== M.length) {
    throw new TypeError('observation vector y must match row count of M');
  }
  const svd = computeScaleSafeSvd(M);
  const m = M.length, n = M[0].length;
  // Project y onto col(M): u_k = (M v_k) / sigma_k
  const yPred = new Array(m).fill(0);
  const xHat = new Array(n).fill(0);
  for (let k = 0; k < svd.rank; k++) {
    const vk = svd.right_singular_vectors[k];
    const sk = svd.singular_values[k];
    const mv = M.map((row) => dot(row, vk));
    const uk = mv.map((val) => val / sk);
    const coeff = dot(uk, y);
    for (let i = 0; i < m; i++) yPred[i] += coeff * uk[i];
    for (let j = 0; j < n; j++) xHat[j] += (coeff / sk) * vk[j];
  }
  const resid = y.map((val, i) => val - yPred[i]);
  const rNorm = norm2(resid);
  const yNorm = norm2(y);
  return Object.freeze({
    ls_solution: xHat.map((v) => Number(v.toFixed(6))),
    residual_norm: Number(rNorm.toFixed(6)),
    relative_residual: yNorm > 0 ? Number((rNorm / yNorm).toFixed(6)) : 0,
    inconsistency_detected: rNorm > 1e-9 * Math.max(1, yNorm)
  });
}

/**
 * 2. Upgraded Relational Mosaic Domain Auditor v0.2 (Resolves MOSAIC-01 & MOSAIC-02 + Integrates S09)
 */
export function auditRelationalMosaicDomainsV2(globalM, domains, opts = {}) {
  const globalSvd = computeScaleSafeSvd(globalM);
  const dTotal = globalM[0].length;

  // Column-equilibrated operator M_eq (each nonzero column scaled to unit L2 norm)
  // Removes inter-domain spectral-scale mismatch while preserving exact rank & column-angle coupling!
  const colNorms = Array.from({ length: dTotal }, (_, c) =>
    Math.sqrt(globalM.reduce((s, r) => s + r[c] * r[c], 0))
  );
  const eqM = globalM.map((row) => row.map((val, c) => (colNorms[c] > 0 ? val / colNorms[c] : 0)));
  const eqGlobalSvd = computeScaleSafeSvd(eqM);

  const domainAudits = domains.map((dom) => {
    const cols = dom.columns;
    const subRows = globalM.map((r) => cols.map((c) => r[c])).filter((r) => norm2(r) > 0);
    const eqSubRows = eqM.map((r) => cols.map((c) => r[c])).filter((r) => norm2(r) > 0);
    const locSvd = subRows.length ? computeScaleSafeSvd(subRows) : { rank: 0, sigma_max: 0, sigma_min_nonzero: 0, kappa_eff: Infinity };
    const eqLocSvd = eqSubRows.length ? computeScaleSafeSvd(eqSubRows) : { rank: 0, kappa_eff: Infinity };

    let boundaryEnergy = 0, localEnergy = 0;
    const colSet = new Set(cols);
    for (const row of globalM) {
      const locSq = cols.reduce((s, c) => s + row[c] * row[c], 0);
      if (locSq <= 0) continue;
      const outSq = row.reduce((s, val, idx) => (colSet.has(idx) ? s : s + val * val), 0);
      localEnergy += locSq;
      boundaryEnergy += outSq;
    }
    return Object.freeze({
      domain_id: dom.id,
      columns: cols.slice(),
      local_rank: locSvd.rank,
      local_dimension: cols.length,
      local_nullity: cols.length - locSvd.rank,
      local_sigma_max: Number(locSvd.sigma_max.toFixed(6)),
      local_sigma_min_nonzero: Number(locSvd.sigma_min_nonzero.toFixed(6)),
      local_kappa_eff: Number.isFinite(locSvd.kappa_eff) ? Number(locSvd.kappa_eff.toFixed(6)) : Infinity,
      equilibrated_local_kappa_eff: Number.isFinite(eqLocSvd.kappa_eff) ? Number(eqLocSvd.kappa_eff.toFixed(6)) : Infinity,
      boundary_coupling_ratio: localEnergy > 0 ? Number(Math.sqrt(boundaryEnergy / localEnergy).toFixed(6)) : 0
    });
  });

  // Exact MOSAIC-01 combinatorial subset coverage via bitmask union (for d <= 16)
  const computationalBudget = domains.reduce((s, dom) => s + Math.pow(2, dom.columns.length), 0);
  const fullGlobalSubsetCount = dTotal <= 20 ? Math.pow(2, dTotal) : null;
  let uniqueCoveredCount = null;
  let omittedCount = null;
  let omittedWitnesses = [];
  const someDomainCoversAll = domains.some((dom) => new Set(dom.columns).size === dTotal);
  if (dTotal <= 14) {
    const coveredMasks = new Set();
    for (const dom of domains) {
      const cols = [...new Set(dom.columns)];
      const k = cols.length;
      const total = 1 << k;
      for (let sub = 0; sub < total; sub++) {
        let mask = 0;
        for (let b = 0; b < k; b++) {
          if (sub & (1 << b)) mask |= (1 << cols[b]);
        }
        coveredMasks.add(mask);
      }
    }
    uniqueCoveredCount = coveredMasks.size;
    omittedCount = (1 << dTotal) - uniqueCoveredCount;
    for (let mask = 0; mask < (1 << dTotal) && omittedWitnesses.length < 16; mask++) {
      if (!coveredMasks.has(mask)) {
        const subset = [];
        for (let c = 0; c < dTotal; c++) if (mask & (1 << c)) subset.push(c);
        omittedWitnesses.push(subset);
      }
    }
  }
  const omittedExists = uniqueCoveredCount !== null ? omittedCount > 0 : !someDomainCoversAll;

  // Four-Way Factorization of Global Breakdown (resolves MOSAIC-02 + separates scale vs seam vs rank vs gluing)
  const validLocalMax = domainAudits.map((d) => d.local_sigma_max).filter((v) => v > 0);
  const validLocalMin = domainAudits.map((d) => d.local_sigma_min_nonzero).filter((v) => v > 0);
  const maxLocalKappa = Math.max(...domainAudits.map((d) => (Number.isFinite(d.local_kappa_eff) ? d.local_kappa_eff : 0)));
  const maxEqLocalKappa = Math.max(1, ...domainAudits.map((d) => (Number.isFinite(d.equilibrated_local_kappa_eff) ? d.equilibrated_local_kappa_eff : 1)));
  const blockDiagScaleKappa = (validLocalMax.length && validLocalMin.length)
    ? (Math.max(...validLocalMax) / Math.min(...validLocalMin))
    : Infinity;
  const domainScaleSpread = validLocalMax.length ? (Math.max(...validLocalMax) / Math.min(...validLocalMax)) : Infinity;
  const interfaceAmplification = Number.isFinite(eqGlobalSvd.kappa_eff) ? (eqGlobalSvd.kappa_eff / maxEqLocalKappa) : Infinity;

  const gluingAudit = Array.isArray(opts.observation_vector)
    ? computeObservationGluingResidual(globalM, opts.observation_vector)
    : null;

  const breakdownSources = [];
  if (globalSvd.nullity > 0) breakdownSources.push('GLOBAL_RANK_DEFICIENCY');
  if (Number.isFinite(domainScaleSpread) && domainScaleSpread > 2 && interfaceAmplification <= 1.05) {
    breakdownSources.push('INTER_DOMAIN_SPECTRAL_SCALE_INCOMPATIBILITY');
  } else if (Number.isFinite(domainScaleSpread) && domainScaleSpread > 2) {
    breakdownSources.push('INTER_DOMAIN_SPECTRAL_SCALE_INCOMPATIBILITY');
  }
  if (Number.isFinite(interfaceAmplification) && interfaceAmplification > 1.5) {
    breakdownSources.push('TRUE_INTERFACE_SEAM_COUPLING_FRAGILITY');
  }
  if (gluingAudit && gluingAudit.inconsistency_detected) {
    breakdownSources.push('OBSERVATION_VECTOR_GLUING_INCONSISTENCY');
  }
  if (breakdownSources.length === 0) breakdownSources.push('NONE_DETECTED_WITHIN_DECLARED_BOUNDS');

  return Object.freeze({
    schema: EXPLORATORY_V02_SCHEMA,
    global_dimension: dTotal,
    global_rank: globalSvd.rank,
    global_nullity: globalSvd.nullity,
    global_kappa_eff: Number.isFinite(globalSvd.kappa_eff) ? Number(globalSvd.kappa_eff.toFixed(6)) : Infinity,
    equilibrated_global_kappa_eff: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
    four_way_fragility_factorization: Object.freeze({
      factor_1_global_nullity: globalSvd.nullity,
      factor_2_domain_scale_spread: Number.isFinite(domainScaleSpread) ? Number(domainScaleSpread.toFixed(6)) : Infinity,
      factor_2_block_diag_scale_kappa: Number.isFinite(blockDiagScaleKappa) ? Number(blockDiagScaleKappa.toFixed(6)) : Infinity,
      factor_3_max_local_kappa: Number(maxLocalKappa.toFixed(6)),
      factor_3_equilibrated_global_kappa: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
      factor_3_interface_coupling_amplification: Number.isFinite(interfaceAmplification) ? Number(interfaceAmplification.toFixed(6)) : Infinity,
      factor_4_observation_gluing_residual: gluingAudit || 'NOT_SUPPLIED_DESIGN_MATRIX_ONLY',
      classified_breakdown_sources: breakdownSources
    }),
    combinatorial_subset_coverage: Object.freeze({
      exact_global_subset_count: fullGlobalSubsetCount,
      computational_subset_budget: computationalBudget,
      unique_covered_subset_count: uniqueCoveredCount,
      duplicate_overlap_evaluations: uniqueCoveredCount !== null ? (computationalBudget - uniqueCoveredCount) : null,
      omitted_cross_domain_subset_count: omittedCount,
      omitted_cross_domain_subsets_exist: omittedExists,
      omitted_cross_domain_subset_witnesses: omittedWitnesses,
      independently_witnessed_interaction_recovery: false,
      coverage_vs_recovery_boundary: 'COMBINATORIAL_SUBSET_COVERAGE_DOES_NOT_ESTABLISH_EMPIRICAL_INTERACTION_RECOVERY'
    }),
    domain_audits: domainAudits,
    approximation_ceiling: 'LOCAL_DOMAIN_COHERENCE_DOES_NOT_ESTABLISH_GLOBAL_IDENTIFIABILITY_OR_COMPLETE_INTERACTION_RECOVERY'
  });
}

/**
 * 3. Generalized Horizon-h Bounded Sequential Lookahead & Path-Risk Pareto Frontier (h in {1, 2, 3})
 */
export function evaluateBoundedLookaheadParetoV2(M0, candidateSpecs, horizon = 2) {
  if (candidateSpecs.length > 12) throw new RangeError('Bounded exploratory cap: max 12 candidates');
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 3) throw new RangeError('Bounded exploratory cap: horizon must be 1, 2, or 3');

  function isEligible(spec, chosenSpecs) {
    const activeGroups = new Set(chosenSpecs.map((s) => s.group).filter(Boolean));
    if (spec.requires_group && !activeGroups.has(spec.requires_group)) return false;
    if (spec.requires_id && !chosenSpecs.some((s) => s.id === spec.requires_id)) return false;
    if (spec.blocks_group && activeGroups.has(spec.blocks_group)) return false;
    // Mutually exclusive top-level groups when a candidate carries a new group tag
    if (spec.group && activeGroups.size > 0 && !activeGroups.has(spec.group)) return false;
    return true;
  }

  // Recursive enumeration of all valid length-h sequences
  const validSchedules = [];
  function dfs(currentM, chosenIndices, chosenSpecs, intermediateKappas) {
    if (chosenSpecs.length === horizon) {
      const termSvd = computeScaleSafeSvd(currentM);
      validSchedules.push({
        sequence: chosenSpecs.map((s) => s.id),
        terminal_rank: termSvd.rank,
        terminal_kappa_eff: Number(termSvd.kappa_eff.toFixed(6)),
        max_intermediate_kappa_eff: Number(Math.max(...intermediateKappas).toFixed(6)),
        kappa_trajectory: intermediateKappas.map((v) => Number(v.toFixed(6)))
      });
      return;
    }
    for (let i = 0; i < candidateSpecs.length; i++) {
      if (chosenIndices.includes(i)) continue;
      const spec = candidateSpecs[i];
      if (!isEligible(spec, chosenSpecs)) continue;
      const nextM = [...currentM, spec.probe];
      const svd = computeScaleSafeSvd(nextM);
      dfs(nextM, [...chosenIndices, i], [...chosenSpecs, spec], [...intermediateKappas, svd.kappa_eff]);
    }
  }
  dfs(M0, [], [], []);

  // Also simulate myopic horizon-k rolling planner for k = 1 .. horizon
  function simulateRollingHorizon(lookaheadK) {
    let curM = M0.slice();
    const chosenIndices = [];
    const chosenSpecs = [];
    const kappas = [];
    for (let step = 0; step < horizon; step++) {
      const rem = Math.min(lookaheadK, horizon - step);
      // Enumerate best rem-step suffix from curM
      const suffixes = [];
      function dfsSub(mSub, idxSub, specSub) {
        if (specSub.length === rem) {
          const svd = computeScaleSafeSvd(mSub);
          suffixes.push({ firstIdx: idxSub[0], rank: svd.rank, kappa: svd.kappa_eff });
          return;
        }
        for (let i = 0; i < candidateSpecs.length; i++) {
          if (chosenIndices.includes(i) || idxSub.includes(i)) continue;
          const spec = candidateSpecs[i];
          if (!isEligible(spec, [...chosenSpecs, ...specSub])) continue;
          dfsSub([...mSub, spec.probe], [...idxSub, i], [...specSub, spec]);
        }
      }
      dfsSub(curM, [], []);
      if (!suffixes.length) return null;
      suffixes.sort((a, b) => (b.rank - a.rank) || (a.kappa - b.kappa) || (a.firstIdx - b.firstIdx));
      const pick = suffixes[0].firstIdx;
      chosenIndices.push(pick);
      chosenSpecs.push(candidateSpecs[pick]);
      curM = [...curM, candidateSpecs[pick].probe];
      kappas.push(computeScaleSafeSvd(curM).kappa_eff);
    }
    const finalSvd = computeScaleSafeSvd(curM);
    return Object.freeze({
      lookahead_horizon: lookaheadK,
      sequence: chosenSpecs.map((s) => s.id),
      terminal_rank: finalSvd.rank,
      terminal_kappa_eff: Number(finalSvd.kappa_eff.toFixed(6)),
      max_intermediate_kappa_eff: Number(Math.max(...kappas).toFixed(6)),
      kappa_trajectory: kappas.map((v) => Number(v.toFixed(6)))
    });
  }

  const byHorizon = {};
  for (let k = 1; k <= horizon; k++) {
    byHorizon['h' + k] = simulateRollingHorizon(k);
  }

  // Zero-Scalar-Crown Pareto frontier over (maximize terminal_rank, minimize terminal_kappa_eff, minimize max_intermediate_kappa_eff)
  const maxRank = validSchedules.length ? Math.max(...validSchedules.map((s) => s.terminal_rank)) : 0;
  const maxRankSchedules = validSchedules.filter((s) => s.terminal_rank === maxRank);
  const paretoFrontier = maxRankSchedules.filter((s) =>
    !maxRankSchedules.some((other) =>
      other !== s &&
      other.terminal_kappa_eff <= s.terminal_kappa_eff + 1e-9 &&
      other.max_intermediate_kappa_eff <= s.max_intermediate_kappa_eff + 1e-9 &&
      (other.terminal_kappa_eff < s.terminal_kappa_eff - 1e-9 || other.max_intermediate_kappa_eff < s.max_intermediate_kappa_eff - 1e-9)
    )
  ).sort((a, b) => a.terminal_kappa_eff - b.terminal_kappa_eff);

  return Object.freeze({
    schema: EXPLORATORY_V02_SCHEMA,
    horizon,
    valid_schedule_count: validSchedules.length,
    rolling_horizon_comparison: Object.freeze(byHorizon),
    pareto_frontier_terminal_vs_intermediate: paretoFrontier,
    zero_scalar_crown_preserved: true
  });
}
