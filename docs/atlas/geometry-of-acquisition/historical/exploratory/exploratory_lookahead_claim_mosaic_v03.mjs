/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.3 (STRICTLY INDEPENDENT OF APERTURE R3 & PROPOSED v3.3-alpha)
 *
 * Schema: td613.aperture.exp-lookahead-claim-mosaic/v0.3-exploratory
 * Status: INDEPENDENT_EXPLORATORY_RESEARCH_LINEAGE (Preserves v0.1 and v0.2 unchanged)
 *
 * Addresses all four Amari exploratory counterexamples on v0.2 (EXPL-01 through EXPL-04):
 *   1. EXPL-01 & EXPL-02: Adopts shared scale-relative SPD covariance validation contract
 *      (exact dimension matching obsCov.length === M.length, scale-relative symmetry 1e-10 * scale,
 *      safe IEEE-754 scale bounds [1e-200, 1e200], indefinite/singular/near-singular separation).
 *   2. EXPL-03: Adds exact zero-tolerance BigInt Gaussian elimination over Q (for bounded m,n <= 12)
 *      to certify exact algebraic row rank & claim estimability for exact decimal/rational inputs
 *      (e.g. [[1,0],[1,1e-14]]), while explicitly labeling finite-precision float64 checks as
 *      qualified numerical inference (never conflating float64 tolerance with exact certification).
 *   3. EXPL-04: Replaces naive sqrt(sum(x*x)) with scale-safe safeNorm2(v) so nonzero rows down to
 *      1e-300 (e.g. [[1e-200, 0]]) never vanish through squaring underflow.
 *   4. Epistemic discipline: Frames the four mosaic breakdown indicators explicitly as distinguishable
 *      diagnostic mechanisms (not an exhaustive or orthogonal factorization), and frames lookahead
 *      horizon separations as individual witnesses rather than universal optimality claims.
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V03_SCHEMA = 'td613.aperture.exp-lookahead-claim-mosaic/v0.3-exploratory';

const MIN_SUPPORTED_COV_SCALE = 1e-200;
const MAX_SUPPORTED_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_CONDITION = 1e10;

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

// EXPL-04 fix: Scale-safe Euclidean norm preventing x*x underflow/overflow across [1e-307, 1e307]
export function safeNorm2(v) {
  let maxAbs = 0;
  for (let i = 0; i < v.length; i++) {
    const av = Math.abs(v[i]);
    if (av > maxAbs) maxAbs = av;
  }
  if (maxAbs === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < v.length; i++) {
    const q = v[i] / maxAbs;
    sumSq += q * q;
  }
  return maxAbs * Math.sqrt(sumSq);
}

export function safeNormalizeRow(v) {
  let maxAbs = 0;
  for (let i = 0; i < v.length; i++) {
    const av = Math.abs(v[i]);
    if (av > maxAbs) maxAbs = av;
  }
  if (maxAbs === 0) return v.slice();
  let sumSq = 0;
  for (let i = 0; i < v.length; i++) {
    const q = v[i] / maxAbs;
    sumSq += q * q;
  }
  const sn = Math.sqrt(sumSq);
  return v.map((x) => (x / maxAbs) / sn);
}

// Symmetric Jacobi on unit-scaled matrix
function jacobiSymUnit(M, maxIter = 160) {
  const n = M.length;
  const A = M.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const diagScale = Math.max(1e-300, ...A.map((r, i) => Math.abs(r[i])));
  for (let iter = 0; iter < maxIter; iter++) {
    let maxOff = 0, p = 0, q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) { maxOff = av; p = i; q = j; }
      }
    }
    if (maxOff <= 1e-15 * diagScale) break;
    const diff = A[q][q] - A[p][p];
    let t;
    if (Math.abs(diff) <= 1e-30 * Math.abs(A[p][q])) t = 1;
    else {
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
  return { eigenvalues: A.map((r, i) => r[i]), eigenvectors: V };
}

/**
 * Shared scale-relative SPD covariance validation contract (mirrors Aperture R3 contract verbatim!)
 * Closes EXPL-01 (asymmetry) & EXPL-02 (dimension mismatch) + scale/singularity taxonomy.
 */
export function validateCovarianceShared(cov, expectedDim, opts = {}) {
  const requireSPD = opts.requireStrictlyPositiveDefinite !== false;
  const maxCovCond = opts.max_covariance_condition_number != null ? Number(opts.max_covariance_condition_number) : DEFAULT_MAX_COV_CONDITION;
  const reject = (code, reason, extra = {}) => Object.freeze({ valid: false, code, reason, positive_definite: false, positive_semidefinite: false, ...extra });

  if (!Number.isInteger(expectedDim) || expectedDim < 1 || !Array.isArray(cov) || cov.length !== expectedDim) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `noise covariance matrix must be a square 2D array matching dimension ${expectedDim}`);
  }
  if (cov.some((r) => !Array.isArray(r) || r.length !== expectedDim)) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `noise covariance matrix rows must match dimension ${expectedDim}`);
  }
  let maxAbs = 0;
  for (let i = 0; i < expectedDim; i++) {
    for (let j = 0; j < expectedDim; j++) {
      const v = cov[i][j];
      if (typeof v !== 'number' || !Number.isFinite(v)) return reject('NONFINITE_NOISE_COVARIANCE', 'covariance entries must be finite');
      if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
    }
  }
  if (maxAbs === 0) return reject('SINGULAR_NOISE_COVARIANCE', 'covariance matrix is identically zero', { scale: 0, positive_semidefinite: true });
  if (maxAbs < MIN_SUPPORTED_COV_SCALE || maxAbs > MAX_SUPPORTED_COV_SCALE) {
    return reject('UNSUPPORTED_COVARIANCE_MAGNITUDE', `covariance scale ${maxAbs.toExponential(3)} outside safe IEEE-754 band [1e-200, 1e200]`, { scale: maxAbs });
  }
  const scaled = cov.map((r) => r.map((v) => v / maxAbs));
  for (let i = 0; i < expectedDim; i++) {
    for (let j = i + 1; j < expectedDim; j++) {
      if (Math.abs(scaled[i][j] - scaled[j][i]) > 1e-10) {
        return reject('ASYMMETRIC_NOISE_COVARIANCE', 'noise covariance matrix is not symmetric within scale-relative tolerance (1e-10 * scale)', {
          scale: maxAbs,
          relative_asymmetry: Math.abs(scaled[i][j] - scaled[j][i])
        });
      }
    }
  }
  const symScaled = scaled.map((r, i) => r.map((v, j) => 0.5 * (v + scaled[j][i])));
  const eig = jacobiSymUnit(symScaled);
  const normEigs = eig.eigenvalues;
  const normMax = Math.max(...normEigs), normMin = Math.min(...normEigs);
  const indefTol = 1e-10 * Math.max(1e-12, Math.abs(normMax));
  if (normEigs.some((e) => !Number.isFinite(e) || e < -indefTol)) {
    return reject('INDEFINITE_NOISE_COVARIANCE', 'covariance has negative eigenvalue', { scale: maxAbs, eigenvalues: normEigs.map((e) => e * maxAbs) });
  }
  const singTol = 1e-12 * Math.max(1e-12, normMax);
  const isSingular = normMin <= singTol;
  if (requireSPD && isSingular) {
    return reject('SINGULAR_NOISE_COVARIANCE', 'covariance is singular relative to scale', { scale: maxAbs, positive_semidefinite: true });
  }
  const covCond = isSingular ? Infinity : (normMax / normMin);
  if (requireSPD && Number.isFinite(maxCovCond) && covCond > maxCovCond) {
    return reject('NEAR_SINGULAR_NOISE_COVARIANCE', `covariance condition number ${covCond.toExponential(3)} exceeds safe ceiling`, {
      scale: maxAbs, covariance_condition_number: covCond, positive_definite: true, positive_semidefinite: true, numerically_near_singular: true
    });
  }
  return Object.freeze({
    valid: true,
    code: isSingular ? 'PSD_SINGULAR_VERIFIED' : 'SPD_VERIFIED',
    positive_definite: !isSingular,
    positive_semidefinite: true,
    scale: maxAbs,
    covariance_condition_number: covCond
  });
}

function whitenObsValidated(M, obsCov) {
  const val = validateCovarianceShared(obsCov, M.length, { requireStrictlyPositiveDefinite: true });
  if (!val.valid) return { ok: false, validation: val, whitened: null };
  const n = obsCov.length, s = val.scale, invScale = 1 / s;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let acc = 0.5 * (obsCov[i][j] + obsCov[j][i]) * invScale;
      for (let k = 0; k < j; k++) acc -= L[i][k] * L[j][k];
      if (i === j) {
        if (!Number.isFinite(acc) || acc <= 1e-12) return { ok: false, validation: val, whitened: null };
        L[i][j] = Math.sqrt(acc);
      } else L[i][j] = acc / L[j][j];
    }
  }
  const invSqrtScale = 1 / Math.sqrt(s);
  const m = M.length, d = M[0].length;
  const out = Array.from({ length: m }, () => new Array(d).fill(0));
  for (let c = 0; c < d; c++) {
    for (let i = 0; i < m; i++) {
      let acc = M[i][c] * invSqrtScale;
      for (let k = 0; k < i; k++) acc -= L[i][k] * out[k][c];
      out[i][c] = acc / L[i][i];
    }
  }
  return { ok: true, validation: val, whitened: out };
}

// =========================================================================
// Exact BigInt Rational Arithmetic over Q (EXPL-03: Exact Algebraic Certification for m,n <= 12)
// =========================================================================
function bigGcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a;
}
function qMake(num, den = 1n) {
  if (den === 0n) throw new RangeError('Zero denominator in Q');
  if (num === 0n) return [0n, 1n];
  if (den < 0n) { num = -num; den = -den; }
  const g = bigGcd(num, den);
  return [num / g, den / g];
}
function qSub(a, b) { return qMake(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
function qMul(a, b) { return qMake(a[0] * b[0], a[1] * b[1]); }
function qDiv(a, b) { return qMake(a[0] * b[1], a[1] * b[0]); }

// Converts finite decimal JS number or rational string ("p/q" or "1e-14") to exact reduced fraction in Q
function numberToExactQ(val) {
  if (typeof val === 'string' && val.includes('/')) {
    const [p, q] = val.split('/').map((x) => BigInt(x.trim()));
    return qMake(p, q);
  }
  const n = Number(val);
  if (!Number.isFinite(n)) throw new TypeError('Entry must be finite for Q certification');
  if (n === 0) return [0n, 1n];
  const s = n.toExponential();
  const [mantissa, expStr] = s.split('e');
  const exp = parseInt(expStr, 10);
  const neg = mantissa.startsWith('-');
  const clean = neg ? mantissa.slice(1) : mantissa;
  const parts = clean.split('.');
  const fracLen = parts[1] ? parts[1].length : 0;
  const digits = BigInt(parts[0] + (parts[1] || ''));
  const signed = neg ? -digits : digits;
  const netExp = exp - fracLen;
  if (netExp >= 0) return qMake(signed * (10n ** BigInt(netExp)), 1n);
  return qMake(signed, 10n ** BigInt(-netExp));
}

function exactRankOverQ(matrixQ) {
  const m = matrixQ.length, n = matrixQ[0].length;
  const A = matrixQ.map((r) => r.map((q) => [q[0], q[1]]));
  let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    let pivot = -1;
    for (let r = row; r < m; r++) {
      if (A[r][col][0] !== 0n) { pivot = r; break; }
    }
    if (pivot < 0) continue;
    if (pivot !== row) { const tmp = A[row]; A[row] = A[pivot]; A[pivot] = tmp; }
    const pv = A[row][col];
    for (let r = row + 1; r < m; r++) {
      if (A[r][col][0] === 0n) continue;
      const factor = qDiv(A[r][col], pv);
      for (let c = col; c < n; c++) {
        A[r][c] = qSub(A[r][c], qMul(factor, A[row][c]));
      }
    }
    row++;
  }
  return row;
}

export function certifyExactAlgebraicEstimabilityOverQ(M, claimVector) {
  const m = M.length, n = M[0].length;
  if (m > 12 || n > 12) {
    return Object.freeze({
      certified: false,
      status: 'SKIPPED_EXCEEDS_EXACT_Q_DIMENSION_CAP',
      note: 'Exact BigInt Q elimination is bounded to m,n <= 12; larger operators rely on qualified numerical inference.'
    });
  }
  const mq = M.map((r) => r.map(numberToExactQ));
  const cq = claimVector.map(numberToExactQ);
  const rankM = exactRankOverQ(mq);
  const rankAug = exactRankOverQ([...mq, cq]);
  const estimable = rankAug === rankM;
  return Object.freeze({
    certified: true,
    interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
    exact_algebraic_rank: rankM,
    exact_augmented_rank: rankAug,
    status: estimable ? 'EXACTLY_ESTIMABLE_OVER_Q' : 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
    caveat: 'Exact over Q for the declared decimal/rational representation; does not imply practical noise-tolerant recoverability.'
  });
}

// Scale-safe one-sided Hestenes-Jacobi SVD directly on M / maxAbs
export function computeScaleSafeSvdV3(M) {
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
          alpha += ci * ci; beta += cj * cj; gamma += ci * cj;
        }
        const normP = Math.sqrt(alpha * beta);
        if (normP < 1e-30) continue;
        const err = Math.abs(gamma) / normP;
        if (err > maxOrth) maxOrth = err;
        if (err < 1e-15) continue;
        const zeta = (beta - alpha) / (2 * gamma);
        const t = Math.abs(zeta) < 1e-15 ? 1 : ((Math.sign(zeta) || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)));
        const c = 1 / Math.sqrt(1 + t * t), s = t * c;
        for (let k = 0; k < rows; k++) {
          const ci = cols[i][k], cj = cols[j][k];
          cols[i][k] = c * ci - s * cj; cols[j][k] = s * ci + c * cj;
        }
        for (let k = 0; k < n; k++) {
          const vi = V[i][k], vj = V[j][k];
          V[i][k] = c * vi - s * vj; V[j][k] = s * vi + c * vj;
        }
      }
    }
    if (maxOrth < 1e-15) break;
  }
  const pairs = cols.map((col, idx) => ({
    sv: maxAbs * safeNorm2(col),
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
    sigma_max: sMax, sigma_min_full: sMinFull, sigma_min_nonzero: sMinNz,
    kappa_full: sMinFull > rankTol ? (sMax / sMinFull) : Infinity,
    kappa_eff: sMinNz > 0 ? (sMax / sMinNz) : Infinity,
    rank_tolerance: rankTol
  };
}

function numericalRowNormBasisFloat64(M) {
  const n = M[0].length;
  const unitRows = [];
  for (const row of M) {
    if (safeNorm2(row) > 0) unitRows.push(safeNormalizeRow(row));
  }
  const basis = [];
  const tol = Math.max(unitRows.length, n) * 1e-12;
  for (const u of unitRows) {
    let v = u.slice();
    for (const q of basis) {
      const p = dot(v, q);
      v = v.map((x, i) => x - p * q[i]);
    }
    const vn = safeNorm2(v);
    if (vn > tol) basis.push(safeNormalizeRow(v));
  }
  return { basis, tolerance: tol };
}

function projectLeakageSafe(basis, c) {
  const cNorm = safeNorm2(c);
  const cUnit = safeNormalizeRow(c);
  const cObs = new Array(c.length).fill(0);
  for (const q of basis) {
    const coeff = dot(cUnit, q);
    for (let i = 0; i < c.length; i++) cObs[i] += coeff * q[i];
  }
  const cNull = cUnit.map((x, i) => x - cObs[i]);
  return {
    recoverable_fraction: Number(safeNorm2(cObs).toFixed(12)),
    nullspace_blind_fraction: Number(safeNorm2(cNull).toFixed(12)),
    claim_norm: cNorm
  };
}

/**
 * 1. Four-Layer Claim-Relative Identifiability Evaluator v0.3
 *    - Layer 0: Exact BigInt Q Algebraic Certification (for m,n <= 12)
 *    - Layer 1: Qualified Finite-Precision Float64 Row-Normalized Numerical Estimate (underflow-safe)
 *    - Layer 2: Scale-Safe Relative-SVD Numerical Rank (float64)
 *    - Layer 3: Uncertainty-Conditioned Practical BLUE Recoverability (validated SPD covariance)
 */
export function evaluateClaimRelativeIdentifiabilityV3(M, claimVector, opts = {}) {
  const cNorm = safeNorm2(claimVector);
  if (cNorm <= 0) throw new TypeError('claimVector must be nonzero');
  const minClaimSnrGain = opts.min_claim_snr_gain != null ? opts.min_claim_snr_gain : 1e-3;

  // Layer 0: Exact Algebraic Certification over Q
  const layer0 = certifyExactAlgebraicEstimabilityOverQ(M, claimVector);

  // Layer 1: Qualified Finite-Precision Row-Normalized Numerical Estimate (EXPL-04 safe; explicitly NOT exact certification!)
  const rn = numericalRowNormBasisFloat64(M);
  const l1Proj = projectLeakageSafe(rn.basis, claimVector);
  const l1Status = l1Proj.nullspace_blind_fraction <= 1e-9
    ? 'NUMERICALLY_ESTIMABLE_ROW_NORMALIZED_FLOAT64'
    : (l1Proj.recoverable_fraction <= 1e-9 ? 'NUMERICALLY_NULLSPACE_OBSCURED_ROW_NORM_FLOAT64' : 'NUMERICALLY_PARTIALLY_OBSCURED_ROW_NORM_FLOAT64');

  // Layer 2: Scale-Safe Relative-SVD Numerical Rank
  const rawSvd = computeScaleSafeSvdV3(M);
  const l2Proj = projectLeakageSafe(rawSvd.right_singular_vectors.slice(0, rawSvd.rank), claimVector);
  const l2Status = l2Proj.nullspace_blind_fraction <= 1e-9
    ? 'NUMERICALLY_ESTIMABLE_AT_RELATIVE_SVD_SCALE'
    : (layer0.status === 'EXACTLY_ESTIMABLE_OVER_Q'
      ? 'NUMERICALLY_RANK_ECLIPSED_IN_FLOAT64_DESPITE_EXACT_Q_ESTIMABILITY'
      : 'NUMERICALLY_UNESTIMABLE_AT_RELATIVE_SVD_SCALE');

  // Layer 3: Practical BLUE Recoverability with Shared Scale-Safe SPD Covariance Validation (EXPL-01 & EXPL-02!)
  let practical = {
    status: 'UNDECLARED_NOISE_MODEL',
    noise_model: 'UNDECLARED',
    covariance_validation: null,
    blue_claim_variance: null,
    blue_claim_std: null,
    effective_claim_snr_gain: null
  };

  let effM = null;
  let noiseModel = null;
  let covValidation = null;
  if (opts.observation_noise_covariance != null) {
    const wh = whitenObsValidated(M, opts.observation_noise_covariance);
    covValidation = wh.validation;
    if (!wh.ok) {
      practical = {
        status: 'INVALID_NOISE_COVARIANCE',
        error_code: wh.validation.code,
        reason: wh.validation.reason,
        noise_model: 'DECLARED_OBSERVATION_COVARIANCE',
        covariance_validation: covValidation,
        blue_claim_variance: null,
        blue_claim_std: null,
        effective_claim_snr_gain: null
      };
    } else {
      effM = wh.whitened;
      noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    }
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') {
    effM = M;
    noiseModel = 'UNIT_ISOTROPIC';
  }

  if (effM) {
    const wSvd = computeScaleSafeSvdV3(effM);
    const wProj = projectLeakageSafe(wSvd.right_singular_vectors.slice(0, wSvd.rank), claimVector);
    if (wProj.nullspace_blind_fraction > 1e-9) {
      practical = {
        status: layer0.status === 'EXACTLY_ESTIMABLE_OVER_Q'
          ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED'
          : 'PRACTICALLY_UNESTIMABLE_NULLSPACE_LEAKAGE',
        noise_model: noiseModel,
        covariance_validation: covValidation,
        blue_claim_variance: Infinity,
        blue_claim_std: Infinity,
        effective_claim_snr_gain: 0
      };
    } else {
      // Scale-safe BLUE std computation avoiding 1/(1e-200)^2 overflow!
      const cUnit = safeNormalizeRow(claimVector);
      const terms = [];
      for (let k = 0; k < wSvd.rank; k++) {
        const proj = dot(wSvd.right_singular_vectors[k], cUnit);
        if (Math.abs(proj) > 0) terms.push((cNorm * proj) / wSvd.singular_values[k]);
      }
      const std = terms.length ? safeNorm2(terms) : 0;
      const snrGain = (std > 0 && Number.isFinite(std)) ? (cNorm / std) : (std === 0 ? Infinity : 0);
      const variance = Number.isFinite(std) ? (std <= 1e150 ? std * std : Infinity) : Infinity;
      practical = {
        status: snrGain >= minClaimSnrGain ? 'PRACTICALLY_RECOVERABLE' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
        noise_model: noiseModel,
        covariance_validation: covValidation,
        min_claim_snr_gain_floor: minClaimSnrGain,
        blue_claim_variance: variance,
        blue_claim_std: std,
        effective_claim_snr_gain: snrGain
      };
    }
  }

  return Object.freeze({
    schema: EXPLORATORY_V03_SCHEMA,
    latent_dimension: claimVector.length,
    claim_norm: cNorm,
    layer0_exact_algebraic_Q: layer0,
    layer1_qualified_numerical_row_norm: Object.freeze({
      is_exact_algebraic_certificate: false,
      numerical_row_norm_rank: rn.basis.length,
      float64_tolerance: rn.tolerance,
      recoverable_fraction: l1Proj.recoverable_fraction,
      nullspace_blind_fraction: l1Proj.nullspace_blind_fraction,
      status: l1Status
    }),
    layer2_relative_svd_numerical_rank: Object.freeze({
      numerical_rank: rawSvd.rank,
      sigma_max: rawSvd.sigma_max,
      sigma_min_nonzero: rawSvd.sigma_min_nonzero,
      rank_tolerance: rawSvd.rank_tolerance,
      recoverable_fraction: l2Proj.recoverable_fraction,
      nullspace_blind_fraction: l2Proj.nullspace_blind_fraction,
      status: l2Status
    }),
    layer3_practical_blue_recoverability: Object.freeze(practical)
  });
}

// Least-squares residual via scale-safe SVD
function computeObservationGluingResidual(M, y) {
  if (!Array.isArray(y) || y.length !== M.length) throw new TypeError('observation vector y must match row count of M');
  const svd = computeScaleSafeSvdV3(M);
  const m = M.length, n = M[0].length;
  const yPred = new Array(m).fill(0), xHat = new Array(n).fill(0);
  for (let k = 0; k < svd.rank; k++) {
    const vk = svd.right_singular_vectors[k], sk = svd.singular_values[k];
    const uk = M.map((row) => dot(row, vk) / sk);
    const coeff = dot(uk, y);
    for (let i = 0; i < m; i++) yPred[i] += coeff * uk[i];
    for (let j = 0; j < n; j++) xHat[j] += (coeff / sk) * vk[j];
  }
  const rNorm = safeNorm2(y.map((val, i) => val - yPred[i]));
  const yNorm = safeNorm2(y);
  return Object.freeze({
    ls_solution: xHat.map((v) => Number(v.toFixed(6))),
    residual_norm: Number(rNorm.toFixed(6)),
    relative_residual: yNorm > 0 ? Number((rNorm / yNorm).toFixed(6)) : 0,
    inconsistency_detected: rNorm > 1e-9 * Math.max(1, yNorm)
  });
}

/**
 * 2. Relational Mosaic Domain Auditor v0.3
 *    Frames the four breakdown indicators explicitly as distinguishable diagnostic mechanisms
 *    (never claimed exhaustive or orthogonal!), preserves MOSAIC-01 exact nerve coverage & MOSAIC-02 scale separation.
 */
export function auditRelationalMosaicDomainsV3(globalM, domains, opts = {}) {
  const globalSvd = computeScaleSafeSvdV3(globalM);
  const dTotal = globalM[0].length;
  const colNorms = Array.from({ length: dTotal }, (_, c) => safeNorm2(globalM.map((r) => r[c])));
  const eqM = globalM.map((row) => row.map((val, c) => (colNorms[c] > 0 ? val / colNorms[c] : 0)));
  const eqGlobalSvd = computeScaleSafeSvdV3(eqM);

  const domainAudits = domains.map((dom) => {
    const cols = dom.columns;
    const subRows = globalM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const eqSubRows = eqM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const locSvd = subRows.length ? computeScaleSafeSvdV3(subRows) : { rank: 0, sigma_max: 0, sigma_min_nonzero: 0, kappa_eff: Infinity };
    const eqLocSvd = eqSubRows.length ? computeScaleSafeSvdV3(eqSubRows) : { rank: 0, kappa_eff: Infinity };

    let boundaryEnergy = 0, localEnergy = 0;
    const colSet = new Set(cols);
    for (const row of globalM) {
      const locVec = cols.map((c) => row[c]);
      const locN = safeNorm2(locVec);
      if (locN <= 0) continue;
      const outVec = row.filter((_, idx) => !colSet.has(idx));
      localEnergy += locN * locN;
      boundaryEnergy += safeNorm2(outVec) ** 2;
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

  const computationalBudget = domains.reduce((s, dom) => s + Math.pow(2, dom.columns.length), 0);
  const fullGlobalSubsetCount = dTotal <= 20 ? Math.pow(2, dTotal) : null;
  let uniqueCoveredCount = null, omittedCount = null;
  const omittedWitnesses = [];
  const someDomainCoversAll = domains.some((dom) => new Set(dom.columns).size === dTotal);
  if (dTotal <= 14) {
    const coveredMasks = new Set();
    for (const dom of domains) {
      const cols = [...new Set(dom.columns)];
      const total = 1 << cols.length;
      for (let sub = 0; sub < total; sub++) {
        let mask = 0;
        for (let b = 0; b < cols.length; b++) if (sub & (1 << b)) mask |= (1 << cols[b]);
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

  const validLocalMax = domainAudits.map((d) => d.local_sigma_max).filter((v) => v > 0);
  const maxLocalKappa = Math.max(...domainAudits.map((d) => (Number.isFinite(d.local_kappa_eff) ? d.local_kappa_eff : 0)));
  const maxEqLocalKappa = Math.max(1, ...domainAudits.map((d) => (Number.isFinite(d.equilibrated_local_kappa_eff) ? d.equilibrated_local_kappa_eff : 1)));
  const domainScaleSpread = validLocalMax.length ? (Math.max(...validLocalMax) / Math.min(...validLocalMax)) : Infinity;
  const interfaceAmplification = Number.isFinite(eqGlobalSvd.kappa_eff) ? (eqGlobalSvd.kappa_eff / maxEqLocalKappa) : Infinity;
  const gluingAudit = Array.isArray(opts.observation_vector) ? computeObservationGluingResidual(globalM, opts.observation_vector) : null;

  const observedMechanisms = [];
  if (globalSvd.nullity > 0) observedMechanisms.push('GLOBAL_RANK_DEFICIENCY');
  if (Number.isFinite(domainScaleSpread) && domainScaleSpread > 2) observedMechanisms.push('INTER_DOMAIN_SPECTRAL_SCALE_INCOMPATIBILITY');
  if (Number.isFinite(interfaceAmplification) && interfaceAmplification > 1.5) observedMechanisms.push('INTERFACE_SEAM_COUPLING_AMPLIFICATION');
  if (gluingAudit && gluingAudit.inconsistency_detected) observedMechanisms.push('OBSERVATION_VECTOR_GLUING_INCONSISTENCY');
  if (observedMechanisms.length === 0) observedMechanisms.push('NONE_TRIGGERED_AMONG_FOUR_DIAGNOSTIC_MECHANISMS');

  return Object.freeze({
    schema: EXPLORATORY_V03_SCHEMA,
    global_dimension: dTotal,
    global_rank: globalSvd.rank,
    global_nullity: globalSvd.nullity,
    global_kappa_eff: Number.isFinite(globalSvd.kappa_eff) ? Number(globalSvd.kappa_eff.toFixed(6)) : Infinity,
    equilibrated_global_kappa_eff: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
    four_diagnostic_breakdown_mechanisms: Object.freeze({
      exhaustive_or_orthogonal_claimed: false,
      mechanism_1_global_nullity: globalSvd.nullity,
      mechanism_2_domain_scale_spread: Number.isFinite(domainScaleSpread) ? Number(domainScaleSpread.toFixed(6)) : Infinity,
      mechanism_3_max_local_kappa: Number(maxLocalKappa.toFixed(6)),
      mechanism_3_equilibrated_global_kappa: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
      mechanism_3_interface_coupling_amplification: Number.isFinite(interfaceAmplification) ? Number(interfaceAmplification.toFixed(6)) : Infinity,
      mechanism_4_observation_gluing_residual: gluingAudit || 'NOT_SUPPLIED_DESIGN_MATRIX_ONLY',
      triggered_diagnostic_mechanisms: observedMechanisms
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
    domain_audits: domainAudits
  });
}

/**
 * 3. Bounded Horizon-h Witness & Non-Scalar Pareto Evaluator v0.3
 *    Explicitly scoped as individual horizon-separation witnesses (not universal optimality claims).
 */
export function evaluateBoundedLookaheadParetoV3(M0, candidateSpecs, horizon = 2) {
  if (candidateSpecs.length > 12) throw new RangeError('Bounded exploratory cap: max 12 candidates');
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 3) throw new RangeError('Bounded exploratory cap: horizon must be 1, 2, or 3');

  function isEligible(spec, chosenSpecs) {
    const activeGroups = new Set(chosenSpecs.map((s) => s.group).filter(Boolean));
    if (spec.requires_group && !activeGroups.has(spec.requires_group)) return false;
    if (spec.requires_id && !chosenSpecs.some((s) => s.id === spec.requires_id)) return false;
    if (spec.blocks_group && activeGroups.has(spec.blocks_group)) return false;
    if (spec.group && activeGroups.size > 0 && !activeGroups.has(spec.group)) return false;
    return true;
  }

  const validSchedules = [];
  function dfs(currentM, chosenIndices, chosenSpecs, intermediateKappas) {
    if (chosenSpecs.length === horizon) {
      const termSvd = computeScaleSafeSvdV3(currentM);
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
      dfs(nextM, [...chosenIndices, i], [...chosenSpecs, spec], [...intermediateKappas, computeScaleSafeSvdV3(nextM).kappa_eff]);
    }
  }
  dfs(M0, [], [], []);

  function simulateRolling(k) {
    let curM = M0.slice();
    const chosenIndices = [], chosenSpecs = [], kappas = [];
    for (let step = 0; step < horizon; step++) {
      const rem = Math.min(k, horizon - step);
      const suffixes = [];
      function dfsSub(mSub, idxSub, specSub) {
        if (specSub.length === rem) {
          const svd = computeScaleSafeSvdV3(mSub);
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
      kappas.push(computeScaleSafeSvdV3(curM).kappa_eff);
    }
    const finalSvd = computeScaleSafeSvdV3(curM);
    return Object.freeze({
      lookahead_horizon: k,
      sequence: chosenSpecs.map((s) => s.id),
      terminal_rank: finalSvd.rank,
      terminal_kappa_eff: Number(finalSvd.kappa_eff.toFixed(6)),
      max_intermediate_kappa_eff: Number(Math.max(...kappas).toFixed(6)),
      kappa_trajectory: kappas.map((v) => Number(v.toFixed(6)))
    });
  }

  const byHorizon = {};
  for (let k = 1; k <= horizon; k++) byHorizon['h' + k] = simulateRolling(k);
  const maxRank = validSchedules.length ? Math.max(...validSchedules.map((s) => s.terminal_rank)) : 0;
  const maxRankSchedules = validSchedules.filter((s) => s.terminal_rank === maxRank);
  const paretoFrontier = maxRankSchedules.filter((s) =>
    !maxRankSchedules.some((o) =>
      o !== s &&
      o.terminal_kappa_eff <= s.terminal_kappa_eff + 1e-9 &&
      o.max_intermediate_kappa_eff <= s.max_intermediate_kappa_eff + 1e-9 &&
      (o.terminal_kappa_eff < s.terminal_kappa_eff - 1e-9 || o.max_intermediate_kappa_eff < s.max_intermediate_kappa_eff - 1e-9)
    )
  ).sort((a, b) => a.terminal_kappa_eff - b.terminal_kappa_eff);

  return Object.freeze({
    schema: EXPLORATORY_V03_SCHEMA,
    witness_scope: 'INDIVIDUAL_HORIZON_SEPARATION_WITNESS_NOT_UNIVERSAL_OPTIMALITY_LAW',
    horizon,
    valid_schedule_count: validSchedules.length,
    rolling_horizon_comparison: Object.freeze(byHorizon),
    pareto_frontier_terminal_vs_intermediate: paretoFrontier,
    zero_scalar_crown_preserved: true
  });
}
