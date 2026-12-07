/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.4
 * Territory (Provisional): Geometry of Acquisition — Claim, Relation & Sequential Observation
 *
 * Schema: td613.acquisition-geometry.exploratory/v0.4
 * Status: INDEPENDENT_EXPLORATORY_RESEARCH_ESTATE (Strictly outside Aperture v3.3-alpha!)
 * Predecessors Preserved Untouched: v0.1 (59c70b27...), v0.2 (1937ddf9...), v0.3 (75cf0455...)
 *
 * Implements:
 *   1. Program 1A (CLAIM-02 remediation & five-way claim-relative separation):
 *      - Stratum 1: Exact BigInt Q algebraic estimability + exact nullspace witness (m,n <= 12)
 *      - Stratum 2: Numerical retention under declared relative tolerance (Layer 1 row-norm + Layer 2 SVD)
 *      - Stratum 3: Practical estimability of the EXACT declared claim (fail-closed UNBOUNDED_NULLSPACE_BLINDNESS
 *                   whenever verified nullspace component c_perp != 0, closing CLAIM-02 M=[[1,0]], c=[1,1e-12]!)
 *      - Stratum 4: Approximate estimability under explicitly justified bounded deterministic latent uncertainty
 *                   (||x_perp|| <= B: variance + worst-case bias^2) vs. probabilistic Gaussian prior (tau^2: Bayes MSE)
 *      - Stratum 5: Explicitly substituted observable-projection claim c_parallel (never masquerading as exact c!)
 *      - Explicit distinction between norm-normalized inverse SD proxy vs. actual signal-to-noise ratio (requiring signal magnitude)
 *   2. Program 1B (Heterogeneous Relational Mosaics & Beyond-Pairwise Collective Geometry):
 *      - Five-way subset accounting (explicitly separating shared empty-set duplicate expenditure across r domains,
 *        unique combinatorial coverage, evaluated observations, empirical interaction recovery, global reconstruction)
 *      - Four non-exhaustive/non-orthogonal breakdown mechanisms + mixed-mechanism configurations
 *      - Generalized least-squares chi-squared residual test under declared SPD noise & exact degrees of freedom
 *        (distinguishing ordinary Gaussian noise from genuine global model incompatibility)
 *      - Controlled collective-coupling constructions (registry-sensitive multi-domain loop, planted 3-way XOR falsifier,
 *        and Cech H^1 gluing obstruction with statistical noise separation)
 *   3. Cross-Cutting Uncertainty Companion Assay (2D Covariance Misspecification Sensitivity Surface):
 *      - Matched ground truths + Common Random Numbers (CRN) across independent covariance families
 *      - Explicit decomposition of selection-induced vs. estimator-induced RMSE changes + paired MC standard errors
 *      - Classifies FAVORABLE / UNFAVORABLE / INDIFFERENT / UNRESOLVED_WITHIN_MC_UNCERTAINTY regions and candidate-flip cliffs
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V04_SCHEMA = 'td613.acquisition-geometry.exploratory/v0.4';

const MIN_SUPPORTED_COV_SCALE = 1e-200;
const MAX_SUPPORTED_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_CONDITION = 1e10;

// =========================================================================
// Deterministic PRNG & Common Random Numbers (CRN) Normal Generator
// =========================================================================
export function createSeededRng(seed = 20261206) {
  let state = seed >>> 0;
  function nextUniform() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  let spare = null;
  function nextNormal() {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    let u = 0, v = 0;
    while (u <= 1e-15) u = nextUniform();
    while (v <= 1e-15) v = nextUniform();
    const r = Math.sqrt(-2 * Math.log(u));
    const theta = 2 * Math.PI * v;
    spare = r * Math.sin(theta);
    return r * Math.cos(theta);
  }
  return { nextUniform, nextNormal };
}

// =========================================================================
// Scale-Safe Vector & Matrix Primitives
// =========================================================================
function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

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

export function validateCovarianceShared(cov, expectedDim, opts = {}) {
  const requireSPD = opts.requireStrictlyPositiveDefinite !== false;
  const maxCovCond = opts.max_covariance_condition_number != null ? Number(opts.max_covariance_condition_number) : DEFAULT_MAX_COV_CONDITION;
  const reject = (code, reason, extra = {}) => Object.freeze({ valid: false, code, reason, positive_definite: false, positive_semidefinite: false, ...extra });

  if (!Number.isInteger(expectedDim) || expectedDim < 1 || !Array.isArray(cov) || cov.length !== expectedDim) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `noise covariance must be a square ${expectedDim}x${expectedDim} matrix`);
  }
  if (cov.some((r) => !Array.isArray(r) || r.length !== expectedDim)) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `noise covariance rows must match dimension ${expectedDim}`);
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
        return reject('ASYMMETRIC_NOISE_COVARIANCE', 'noise covariance is asymmetric beyond 1e-10 * scale', {
          scale: maxAbs, relative_asymmetry: Math.abs(scaled[i][j] - scaled[j][i])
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

export function choleskyLowerValidated(cov) {
  const n = cov.length;
  const val = validateCovarianceShared(cov, n, { requireStrictlyPositiveDefinite: true });
  if (!val.valid) return { ok: false, validation: val, L: null, scale: null };
  const s = val.scale, invScale = 1 / s;
  const Lunit = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let acc = 0.5 * (cov[i][j] + cov[j][i]) * invScale;
      for (let k = 0; k < j; k++) acc -= Lunit[i][k] * Lunit[j][k];
      if (i === j) {
        if (!Number.isFinite(acc) || acc <= 1e-12) return { ok: false, validation: val, L: null, scale: s };
        Lunit[i][j] = Math.sqrt(acc);
      } else Lunit[i][j] = acc / Lunit[j][j];
    }
  }
  return { ok: true, validation: val, Lunit, scale: s, sqrtScale: Math.sqrt(s) };
}

export function whitenMatrixAndVector(M, y, obsCov) {
  const chol = choleskyLowerValidated(obsCov);
  if (!chol.ok) return { ok: false, validation: chol.validation, whitenedM: null, whitenedY: null };
  const { Lunit, sqrtScale } = chol;
  const invSqrt = 1 / sqrtScale;
  const m = M.length, d = M[0].length;
  const whitenedM = Array.from({ length: m }, () => new Array(d).fill(0));
  for (let c = 0; c < d; c++) {
    for (let i = 0; i < m; i++) {
      let acc = M[i][c] * invSqrt;
      for (let k = 0; k < i; k++) acc -= Lunit[i][k] * whitenedM[k][c];
      whitenedM[i][c] = acc / Lunit[i][i];
    }
  }
  let whitenedY = null;
  if (Array.isArray(y)) {
    whitenedY = new Array(m).fill(0);
    for (let i = 0; i < m; i++) {
      let acc = y[i] * invSqrt;
      for (let k = 0; k < i; k++) acc -= Lunit[i][k] * whitenedY[k];
      whitenedY[i] = acc / Lunit[i][i];
    }
  }
  return { ok: true, validation: chol.validation, whitenedM, whitenedY };
}

export function computeScaleSafeSvdV4(M) {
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
      left_singular_vectors: [],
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
  const pairs = cols.map((col, idx) => {
    const normScaled = safeNorm2(col);
    const sv = maxAbs * normScaled;
    const u = normScaled > 0 ? col.slice(0, m).map((v) => v / normScaled) : new Array(m).fill(0);
    return { sv, vec: V[idx], u };
  }).sort((a, b) => b.sv - a.sv);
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
    left_singular_vectors: pairs.slice(0, rank).map((x) => x.u),
    sigma_max: sMax, sigma_min_full: sMinFull, sigma_min_nonzero: sMinNz,
    kappa_full: sMinFull > rankTol ? (sMax / sMinFull) : Infinity,
    kappa_eff: sMinNz > 0 ? (sMax / sMinNz) : Infinity,
    rank_tolerance: rankTol
  };
}

// =========================================================================
// Exact BigInt Rational Arithmetic & Exact Nullspace Witness over Q (m,n <= 12)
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
function qAdd(a, b) { return qMake(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
function qSub(a, b) { return qMake(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
function qMul(a, b) { return qMake(a[0] * b[0], a[1] * b[1]); }
function qDiv(a, b) { return qMake(a[0] * b[1], a[1] * b[0]); }
function qNeg(a) { return [-a[0], a[1]]; }
function qToString(q) { return q[1] === 1n ? q[0].toString() : `${q[0]}/${q[1]}`; }
function qToNumber(q) {
  // Scale-safe BigInt -> Number conversion even when num/den > 1e308
  if (q[0] === 0n) return 0;
  const sign = q[0] < 0n ? -1 : 1;
  const numStr = (q[0] < 0n ? -q[0] : q[0]).toString();
  const denStr = q[1].toString();
  const numSlice = numStr.slice(0, 16);
  const denSlice = denStr.slice(0, 16);
  const numLead = Number(numSlice) / Math.pow(10, numSlice.length - 1);
  const denLead = Number(denSlice) / Math.pow(10, denSlice.length - 1);
  const expDiff = (numStr.length - 1) - (denStr.length - 1);
  return sign * (numLead / denLead) * Math.pow(10, expDiff);
}

export function numberToExactQ(val) {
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

function exactRrefAndNullspaceQ(matrixQ) {
  const m = matrixQ.length, n = matrixQ[0].length;
  const A = matrixQ.map((r) => r.map((q) => [q[0], q[1]]));
  const pivotCols = [];
  let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    let pivot = -1;
    for (let r = row; r < m; r++) {
      if (A[r][col][0] !== 0n) { pivot = r; break; }
    }
    if (pivot < 0) continue;
    if (pivot !== row) { const tmp = A[row]; A[row] = A[pivot]; A[pivot] = tmp; }
    const pv = A[row][col];
    for (let c = col; c < n; c++) A[row][c] = qDiv(A[row][c], pv);
    for (let r = 0; r < m; r++) {
      if (r === row || A[r][col][0] === 0n) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c++) A[r][c] = qSub(A[r][c], qMul(factor, A[row][c]));
    }
    pivotCols.push(col);
    row++;
  }
  const pivotSet = new Set(pivotCols);
  const freeCols = [];
  for (let c = 0; c < n; c++) if (!pivotSet.has(c)) freeCols.push(c);
  const nullspaceBasisQ = freeCols.map((fc) => {
    const z = Array.from({ length: n }, () => [0n, 1n]);
    z[fc] = [1n, 1n];
    for (let r = 0; r < pivotCols.length; r++) {
      const pc = pivotCols[r];
      z[pc] = qNeg(A[r][fc]);
    }
    return z;
  });
  return { rank: pivotCols.length, pivotCols, freeCols, rref: A, nullspaceBasisQ };
}

export function certifyExactAlgebraicEstimabilityAndNullspaceQ(M, claimVector) {
  const m = M.length, n = M[0].length;
  if (m > 12 || n > 12) {
    return Object.freeze({
      certified: false,
      status: 'SKIPPED_EXCEEDS_EXACT_Q_DIMENSION_CAP',
      exact_nullspace_witness: null
    });
  }
  const mq = M.map((r) => r.map(numberToExactQ));
  const cq = claimVector.map(numberToExactQ);
  const resM = exactRrefAndNullspaceQ(mq);
  const resAug = exactRrefAndNullspaceQ([...mq, cq]);
  const estimable = resAug.rank === resM.rank;

  let witness = null;
  let exactCPerpNormUpper = 0;
  if (!estimable && resM.nullspaceBasisQ.length > 0) {
    // Compute exact inner product c^T z for each nullspace basis vector z
    for (const zQ of resM.nullspaceBasisQ) {
      let ip = [0n, 1n];
      for (let j = 0; j < n; j++) ip = qAdd(ip, qMul(cq[j], zQ[j]));
      if (ip[0] !== 0n) {
        const zNum = zQ.map(qToNumber);
        const zNorm = safeNorm2(zNum);
        const ipNum = qToNumber(ip);
        const unitExposure = zNorm > 0 ? Math.abs(ipNum) / zNorm : Infinity;
        if (unitExposure > exactCPerpNormUpper) exactCPerpNormUpper = unitExposure;
        if (!witness) {
          witness = Object.freeze({
            nullspace_vector_Q: zQ.map(qToString),
            nullspace_vector_float: zNum,
            exact_inner_product_c_dot_z_Q: qToString(ip),
            exact_inner_product_float: ipNum,
            unit_nullspace_directional_exposure: unitExposure
          });
        }
      }
    }
  }
  return Object.freeze({
    certified: true,
    interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
    exact_algebraic_rank: resM.rank,
    exact_augmented_rank: resAug.rank,
    exact_nullity: n - resM.rank,
    status: estimable ? 'EXACTLY_ESTIMABLE_OVER_Q' : 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
    exact_nullspace_witness: witness,
    exact_min_nullspace_exposure_per_unit_latent: exactCPerpNormUpper
  });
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

function decomposeClaimOnBasis(basis, c) {
  const n = c.length;
  const cNorm = safeNorm2(c);
  const cObs = new Array(n).fill(0);
  for (const q of basis) {
    const coeff = dot(c, q);
    for (let i = 0; i < n; i++) cObs[i] += coeff * q[i];
  }
  const cPerp = c.map((x, i) => x - cObs[i]);
  const obsNorm = safeNorm2(cObs);
  const perpNorm = safeNorm2(cPerp);
  return {
    c_parallel: cObs,
    c_perp: cPerp,
    claim_norm: cNorm,
    c_parallel_norm: obsNorm,
    c_perp_norm: perpNorm,
    recoverable_fraction: cNorm > 0 ? obsNorm / cNorm : 0,
    nullspace_blind_fraction: cNorm > 0 ? perpNorm / cNorm : 0
  };
}

// =========================================================================
// 1. Program 1A — Five-Way Claim-Relative Identifiability Evaluator v0.4
//    Explicitly resolves Amari CLAIM-02 (Small-Coefficient Unbounded Blindness)
// =========================================================================
export function evaluateClaimRelativeV4(M, claimVector, opts = {}) {
  const cNorm = safeNorm2(claimVector);
  if (cNorm <= 0) throw new TypeError('claimVector must be nonzero (non-trivial claim required)');
  const relTol = opts.relative_numerical_tolerance != null ? Number(opts.relative_numerical_tolerance) : 1e-9;
  const minProxyFloor = opts.min_inverse_sd_proxy != null ? Number(opts.min_inverse_sd_proxy) : 1e-3;
  const signalMag = opts.signal_magnitude != null
    ? Math.abs(Number(opts.signal_magnitude))
    : (Array.isArray(opts.ground_truth_x) ? Math.abs(dot(claimVector, opts.ground_truth_x)) : null);

  // Stratum 1: Exact algebraic estimability over Q + exact nullspace witness
  const stratum1 = certifyExactAlgebraicEstimabilityAndNullspaceQ(M, claimVector);

  // Stratum 2: Numerical retention under declared relative tolerance
  const rn = numericalRowNormBasisFloat64(M);
  const l1Decomp = decomposeClaimOnBasis(rn.basis, claimVector);
  const rawSvd = computeScaleSafeSvdV4(M);
  const l2Basis = rawSvd.right_singular_vectors.slice(0, rawSvd.rank);
  const l2Decomp = decomposeClaimOnBasis(l2Basis, claimVector);

  const l2NumericallyRetained = l2Decomp.nullspace_blind_fraction <= relTol;
  const smallCoeffMaskingDetected = (
    stratum1.certified &&
    stratum1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q' &&
    l2NumericallyRetained
  );
  const numericalEclipseDetected = (
    stratum1.certified &&
    stratum1.status === 'EXACTLY_ESTIMABLE_OVER_Q' &&
    !l2NumericallyRetained
  );

  const stratum2 = Object.freeze({
    declared_relative_tolerance: relTol,
    row_norm_float64: Object.freeze({
      is_exact_algebraic_certificate: false,
      rank: rn.basis.length,
      recoverable_fraction: l1Decomp.recoverable_fraction,
      nullspace_blind_fraction: l1Decomp.nullspace_blind_fraction,
      numerically_retained: l1Decomp.nullspace_blind_fraction <= relTol
    }),
    relative_svd_float64: Object.freeze({
      is_exact_algebraic_certificate: false,
      numerical_rank: rawSvd.rank,
      sigma_max: rawSvd.sigma_max,
      sigma_min_nonzero: rawSvd.sigma_min_nonzero,
      kappa_eff: rawSvd.kappa_eff,
      recoverable_fraction: l2Decomp.recoverable_fraction,
      nullspace_blind_fraction: l2Decomp.nullspace_blind_fraction,
      c_perp_norm: l2Decomp.c_perp_norm,
      numerically_retained: l2NumericallyRetained
    }),
    small_coefficient_nullspace_masking_detected: smallCoeffMaskingDetected,
    numerical_rank_eclipse_detected: numericalEclipseDetected,
    status: smallCoeffMaskingDetected
      ? 'NUMERICALLY_RETAINED_BUT_EXACTLY_OUTSIDE_ROWSPACE_CLAIM02_MASKED'
      : (numericalEclipseDetected
        ? 'NUMERICALLY_RANK_ECLIPSED_DESPITE_EXACT_Q_ESTIMABILITY'
        : (l2NumericallyRetained ? 'NUMERICALLY_RETAINED_AT_DECLARED_TOLERANCE' : 'NUMERICALLY_OUTSIDE_OBSERVABLE_SUBSPACE'))
  });

  // Noise model whitening (validated SPD or explicit UNIT_ISOTROPIC)
  let effM = null;
  let noiseModel = 'UNDECLARED';
  let covValidation = null;
  let covError = null;
  if (opts.observation_noise_covariance != null) {
    const wh = whitenMatrixAndVector(M, null, opts.observation_noise_covariance);
    covValidation = wh.validation;
    if (!wh.ok) {
      noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
      covError = wh.validation;
    } else {
      effM = wh.whitenedM;
      noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    }
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') {
    effM = M;
    noiseModel = 'UNIT_ISOTROPIC';
  }

  // Compute BLUE standard deviation of the OBSERVABLE PROJECTION c_parallel when noise model is valid
  let projStd = null;
  let projVar = null;
  let wDecomp = null;
  if (effM) {
    const wSvd = computeScaleSafeSvdV4(effM);
    const wBasis = wSvd.right_singular_vectors.slice(0, wSvd.rank);
    wDecomp = decomposeClaimOnBasis(wBasis, claimVector);
    const terms = [];
    for (let k = 0; k < wSvd.rank; k++) {
      const coeff = dot(wSvd.right_singular_vectors[k], claimVector);
      if (Math.abs(coeff) > 0) terms.push(coeff / wSvd.singular_values[k]);
    }
    projStd = terms.length ? safeNorm2(terms) : 0;
    projVar = Number.isFinite(projStd) ? (projStd <= 1e150 ? projStd * projStd : Infinity) : Infinity;
  }

  // Exact nullspace component norm (exact Q lower bound if small-coeff masked, else SVD c_perp_norm)
  const verifiedNullspaceBlind = (
    (stratum1.certified && stratum1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q') ||
    (wDecomp && wDecomp.nullspace_blind_fraction > relTol) ||
    (!effM && l2Decomp.nullspace_blind_fraction > relTol)
  );
  const cPerpEffectiveNorm = Math.max(
    l2Decomp.c_perp_norm,
    wDecomp ? wDecomp.c_perp_norm : 0,
    stratum1.certified ? (stratum1.exact_min_nullspace_exposure_per_unit_latent || 0) : 0
  );

  // Stratum 3: Practical estimability of the EXACT declared claim c
  let stratum3;
  if (covError) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      status: 'INVALID_NOISE_COVARIANCE',
      error_code: covError.code,
      reason: covError.reason,
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: null,
      exact_claim_blue_variance: null,
      exact_claim_worst_case_error: null,
      norm_normalized_inverse_sd_proxy: null,
      actual_claim_snr: null
    });
  } else if (!effM) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      status: 'UNDECLARED_NOISE_MODEL',
      noise_model: 'UNDECLARED',
      covariance_validation: null,
      exact_claim_blue_std: null,
      exact_claim_blue_variance: null,
      exact_claim_worst_case_error: null,
      norm_normalized_inverse_sd_proxy: null,
      actual_claim_snr: null
    });
  } else if (verifiedNullspaceBlind) {
    // CLAIM-02 FIX: Exact claim has verified nonzero nullspace component -> worst-case error is UNBOUNDED!
    const exactStatus = smallCoeffMaskingDetected
      ? 'UNESTIMABLE_EXACT_CLAIM_SMALL_COEFFICIENT_UNBOUNDED_BLINDNESS'
      : (numericalEclipseDetected
        ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED'
        : 'UNESTIMABLE_EXACT_CLAIM_NULLSPACE_BLINDNESS');
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      status: exactStatus,
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: null,
      exact_claim_blue_variance: null,
      exact_claim_worst_case_error: Infinity,
      unresolved_nullspace_component_norm: cPerpEffectiveNorm,
      norm_normalized_inverse_sd_proxy: 0,
      actual_claim_snr: null,
      guard_note: 'Observable-projection variance CANNOT silently certify the non-estimable exact claim c without a justified latent bound.'
    });
  } else {
    const invSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    const actualSnr = (signalMag !== null && projStd > 0 && Number.isFinite(projStd))
      ? (signalMag / projStd)
      : null;
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      status: invSdProxy >= minProxyFloor ? 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      min_inverse_sd_proxy_floor: minProxyFloor,
      exact_claim_blue_std: projStd,
      exact_claim_blue_variance: projVar,
      exact_claim_worst_case_error: null,
      norm_normalized_inverse_sd_proxy: invSdProxy,
      norm_normalized_proxy_interpretation: '||c||_2 / SD(c^T x_hat); unit-invariant inverse-uncertainty proxy, NOT signal-to-noise ratio unless ||x|| is declared.',
      declared_signal_magnitude: signalMag,
      actual_claim_snr: actualSnr
    });
  }

  // Stratum 4: Approximate estimability under explicitly justified latent restriction
  // Strictly separates bounded deterministic latent uncertainty (||x_perp|| <= B) vs. probabilistic Gaussian prior (tau^2)
  let deterministicBoundApprox = Object.freeze({
    declared: false,
    status: 'NOT_DECLARED_NO_JUSTIFIED_LATENT_BOUND'
  });
  if (effM && !covError && opts.nullspace_latent_l2_bound != null) {
    const B = Number(opts.nullspace_latent_l2_bound);
    if (!Number.isFinite(B) || B < 0) {
      deterministicBoundApprox = Object.freeze({ declared: true, status: 'INVALID_LATENT_BOUND' });
    } else {
      const maxBias = cPerpEffectiveNorm * B;
      const worstCaseRmse = Math.hypot(projStd, maxBias);
      const worstCaseMse = projVar + maxBias * maxBias;
      deterministicBoundApprox = Object.freeze({
        declared: true,
        model_class: 'BOUNDED_DETERMINISTIC_LATENT_UNCERTAINTY',
        justification: String(opts.latent_bound_justification || 'UNSPECIFIED_SYNTHETIC_BOUND'),
        nullspace_latent_l2_bound_B: B,
        unresolved_nullspace_component_norm: cPerpEffectiveNorm,
        observation_noise_sd_observable_projection: projStd,
        observation_noise_variance_observable_projection: projVar,
        worst_case_nullspace_bias: maxBias,
        worst_case_mse_bound: worstCaseMse,
        worst_case_rmse_bound: worstCaseRmse,
        bias_to_noise_sd_ratio: projStd > 0 ? (maxBias / projStd) : (maxBias > 0 ? Infinity : 0),
        status: Number.isFinite(worstCaseRmse) ? 'APPROXIMATELY_ESTIMABLE_UNDER_DECLARED_DETERMINISTIC_BOUND' : 'UNBOUNDED_ERROR'
      });
    }
  }

  let probabilisticPriorApprox = Object.freeze({
    declared: false,
    status: 'NOT_DECLARED_NO_PROBABILISTIC_PRIOR'
  });
  if (effM && !covError && opts.nullspace_prior_variance != null) {
    const tau2 = Number(opts.nullspace_prior_variance);
    if (!Number.isFinite(tau2) || tau2 < 0) {
      probabilisticPriorApprox = Object.freeze({ declared: true, status: 'INVALID_PRIOR_VARIANCE' });
    } else {
      const priorVarContrib = tau2 * (cPerpEffectiveNorm * cPerpEffectiveNorm);
      const bayesMse = projVar + priorVarContrib;
      const bayesRmse = Math.sqrt(bayesMse);
      probabilisticPriorApprox = Object.freeze({
        declared: true,
        model_class: 'PROBABILISTIC_GAUSSIAN_PRIOR_MEAN_ZERO',
        justification: String(opts.prior_justification || 'UNSPECIFIED_SYNTHETIC_PRIOR'),
        nullspace_prior_variance_tau2: tau2,
        observation_noise_variance: projVar,
        prior_nullspace_variance_contribution: priorVarContrib,
        bayes_expected_mse: bayesMse,
        bayes_expected_rmse: bayesRmse,
        distinction_note: 'Average-case Bayes MSE under x_perp ~ N(0, tau^2 I); does NOT supply a deterministic worst-case bound.',
        status: Number.isFinite(bayesRmse) ? 'APPROXIMATELY_ESTIMABLE_UNDER_DECLARED_PROBABILISTIC_PRIOR' : 'UNBOUNDED_BAYES_MSE'
      });
    }
  }

  const stratum4 = Object.freeze({
    bounded_deterministic_latent_model: deterministicBoundApprox,
    probabilistic_prior_model: probabilisticPriorApprox
  });

  // Stratum 5: Explicitly substituted observable-projection claim c_parallel
  const cParallel = wDecomp ? wDecomp.c_parallel : l2Decomp.c_parallel;
  const cPerp = wDecomp ? wDecomp.c_perp : l2Decomp.c_perp;
  const cParallelNorm = safeNorm2(cParallel);
  const stratum5 = Object.freeze({
    claim_substituted: verifiedNullspaceBlind,
    original_claim: claimVector.slice(),
    substituted_observable_claim_c_parallel: cParallel,
    omitted_nullspace_component_c_perp: cPerp,
    c_parallel_norm: cParallelNorm,
    c_perp_norm: cPerpEffectiveNorm,
    observable_projection_blue_std: effM && !covError ? projStd : null,
    observable_projection_blue_variance: effM && !covError ? projVar : null,
    observable_projection_inverse_sd_proxy: (effM && !covError && projStd > 0 && Number.isFinite(projStd)) ? (cParallelNorm / projStd) : null,
    cannot_substitute_for_exact_claim_guarantee: true
  });

  return Object.freeze({
    schema: EXPLORATORY_V04_SCHEMA,
    latent_dimension: claimVector.length,
    claim_vector: claimVector.slice(),
    claim_norm: cNorm,
    stratum_1_exact_algebraic_Q: stratum1,
    stratum_2_numerical_retention: stratum2,
    stratum_3_exact_claim_practical_estimability: stratum3,
    stratum_4_approximate_estimability: stratum4,
    stratum_5_substituted_observable_projection: stratum5
  });
}

// =========================================================================
// Regularized Upper Incomplete Gamma Q(a, x) for Exact Chi-Squared p-values
// =========================================================================
function logGamma(z) {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

export function chiSquaredUpperTailPValue(stat, df) {
  if (!Number.isFinite(stat) || stat < 0 || !Number.isInteger(df) || df < 1) return null;
  if (stat === 0) return 1;
  const a = df / 2;
  const x = stat / 2;
  const gln = logGamma(a);
  if (x < a + 1) {
    let ap = a, del = 1 / a, sum = del;
    for (let n = 1; n <= 200; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
    }
    const lower = sum * Math.exp(-x + a * Math.log(x) - gln);
    return Math.max(0, Math.min(1, 1 - lower));
  }
  let b = x + 1 - a, c = 1 / 1e-30, d = 1 / b, h = d;
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = b + an / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - gln) * h));
}

// =========================================================================
// 2. Program 1B — Collective Geometry & Heterogeneous Relational Mosaics v0.4
// =========================================================================
export function auditCollectiveMosaicV4(globalM, domains, opts = {}) {
  const globalSvd = computeScaleSafeSvdV4(globalM);
  const mRows = globalM.length;
  const dTotal = globalM[0].length;
  const colNorms = Array.from({ length: dTotal }, (_, c) => safeNorm2(globalM.map((r) => r[c])));
  const eqM = globalM.map((row) => row.map((val, c) => (colNorms[c] > 0 ? val / colNorms[c] : 0)));
  const eqGlobalSvd = computeScaleSafeSvdV4(eqM);

  const domainAudits = domains.map((dom) => {
    const cols = dom.columns;
    const subRows = globalM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const eqSubRows = eqM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const locSvd = subRows.length ? computeScaleSafeSvdV4(subRows) : { rank: 0, sigma_max: 0, sigma_min_nonzero: 0, kappa_eff: Infinity };
    const eqLocSvd = eqSubRows.length ? computeScaleSafeSvdV4(eqSubRows) : { rank: 0, kappa_eff: Infinity };
    return Object.freeze({
      domain_id: dom.id,
      columns: cols.slice(),
      local_rank: locSvd.rank,
      local_dimension: cols.length,
      local_nullity: cols.length - locSvd.rank,
      local_sigma_max: Number(locSvd.sigma_max.toFixed(6)),
      local_sigma_min_nonzero: Number(locSvd.sigma_min_nonzero.toFixed(6)),
      local_kappa_eff: Number.isFinite(locSvd.kappa_eff) ? Number(locSvd.kappa_eff.toFixed(6)) : Infinity,
      equilibrated_local_kappa_eff: Number.isFinite(eqLocSvd.kappa_eff) ? Number(eqLocSvd.kappa_eff.toFixed(6)) : Infinity
    });
  });

  // Five-way subset accounting (explicitly separating shared empty subset across all nonempty domains!)
  const rDomains = domains.length;
  const computationalSubsetExpenditure = domains.reduce((s, dom) => s + Math.pow(2, dom.columns.length), 0);
  const nonemptySubsetExpenditure = domains.reduce((s, dom) => s + (Math.pow(2, dom.columns.length) - 1), 0);
  const sharedEmptySetDuplicateEvaluations = Math.max(0, rDomains - 1);
  const fullGlobalSubsetCount = dTotal <= 20 ? Math.pow(2, dTotal) : null;
  let uniqueCoveredTotal = null;
  let uniqueCoveredNonempty = null;
  let omittedCount = null;
  const omittedWitnesses = [];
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
    uniqueCoveredTotal = coveredMasks.size;
    uniqueCoveredNonempty = coveredMasks.has(0) ? uniqueCoveredTotal - 1 : uniqueCoveredTotal;
    omittedCount = (1 << dTotal) - uniqueCoveredTotal;
    for (let mask = 0; mask < (1 << dTotal) && omittedWitnesses.length < 16; mask++) {
      if (!coveredMasks.has(mask)) {
        const subset = [];
        for (let c = 0; c < dTotal; c++) if (mask & (1 << c)) subset.push(c);
        omittedWitnesses.push(subset);
      }
    }
  }
  const duplicateNonemptyOverlapEvaluations = uniqueCoveredNonempty !== null
    ? (nonemptySubsetExpenditure - uniqueCoveredNonempty)
    : null;
  const duplicateTotalOverlapEvaluations = uniqueCoveredTotal !== null
    ? (computationalSubsetExpenditure - uniqueCoveredTotal)
    : null;

  // Statistical GLS chi-squared gluing residual test under declared noise geometry
  let gluingAudit = null;
  if (Array.isArray(opts.observation_vector)) {
    const y = opts.observation_vector;
    if (y.length !== mRows) throw new TypeError('observation_vector length must match M row count');
    const alpha = opts.gluing_alpha != null ? Number(opts.gluing_alpha) : 0.01;
    let wM = globalM, wY = y, noiseBasis = 'UNDECLARED_DETERMINISTIC_RESIDUAL_ONLY', covVal = null;
    if (opts.observation_noise_covariance != null) {
      const wh = whitenMatrixAndVector(globalM, y, opts.observation_noise_covariance);
      covVal = wh.validation;
      if (!wh.ok) {
        gluingAudit = Object.freeze({
          status: 'INVALID_NOISE_COVARIANCE',
          error_code: wh.validation.code,
          inconsistency_detected: null
        });
      } else {
        wM = wh.whitenedM; wY = wh.whitenedY; noiseBasis = 'DECLARED_SPD_COVARIANCE';
      }
    } else if (opts.noise_variance != null && Number(opts.noise_variance) > 0) {
      const invSd = 1 / Math.sqrt(Number(opts.noise_variance));
      wM = globalM.map((r) => r.map((v) => v * invSd));
      wY = y.map((v) => v * invSd);
      noiseBasis = 'DECLARED_ISOTROPIC_VARIANCE';
    }
    if (!gluingAudit) {
      const wSvd = computeScaleSafeSvdV4(wM);
      const yPred = new Array(mRows).fill(0);
      const xHat = new Array(dTotal).fill(0);
      for (let k = 0; k < wSvd.rank; k++) {
        const uk = wSvd.left_singular_vectors[k];
        const vk = wSvd.right_singular_vectors[k];
        const sk = wSvd.singular_values[k];
        const coeff = dot(uk, wY);
        for (let i = 0; i < mRows; i++) yPred[i] += coeff * uk[i];
        for (let j = 0; j < dTotal; j++) xHat[j] += (coeff / sk) * vk[j];
      }
      const residVec = wY.map((v, i) => v - yPred[i]);
      const qStat = dot(residVec, residVec);
      const rNorm = Math.sqrt(qStat);
      const yNorm = safeNorm2(wY);
      const df = mRows - wSvd.rank;
      if (noiseBasis === 'UNDECLARED_DETERMINISTIC_RESIDUAL_ONLY') {
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          degrees_of_freedom: df,
          residual_norm: Number(rNorm.toFixed(6)),
          relative_residual: yNorm > 0 ? Number((rNorm / yNorm).toFixed(6)) : 0,
          chi_squared_stat: null,
          p_value: null,
          status: rNorm > 1e-9 * Math.max(1, yNorm) ? 'NONZERO_DETERMINISTIC_RESIDUAL_NO_NOISE_MODEL' : 'EXACTLY_CONSISTENT_ZERO_RESIDUAL',
          inconsistency_detected: rNorm > 1e-9 * Math.max(1, yNorm)
        });
      } else if (df <= 0) {
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          covariance_validation: covVal,
          degrees_of_freedom: df,
          chi_squared_stat: Number(qStat.toFixed(6)),
          p_value: null,
          status: 'NO_DEGREES_OF_FREEDOM_FOR_RESIDUAL_TEST',
          inconsistency_detected: false
        });
      } else {
        const pVal = chiSquaredUpperTailPValue(qStat, df);
        const zScore = (qStat - df) / Math.sqrt(2 * df);
        const incompatible = pVal < alpha;
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          covariance_validation: covVal,
          degrees_of_freedom: df,
          alpha,
          chi_squared_stat: Number(qStat.toFixed(6)),
          expected_under_noise: df,
          standardized_z: Number(zScore.toFixed(4)),
          p_value: Number(pVal.toExponential(4)),
          status: incompatible ? 'STATISTICALLY_INCOMPATIBLE_WITH_GLOBAL_MODEL' : 'CONSISTENT_WITH_DECLARED_NOISE_MODEL',
          inconsistency_detected: incompatible
        });
      }
    }
  }

  const validLocalMax = domainAudits.map((d) => d.local_sigma_max).filter((v) => v > 0);
  const maxLocalKappa = Math.max(...domainAudits.map((d) => (Number.isFinite(d.local_kappa_eff) ? d.local_kappa_eff : 0)));
  const maxEqLocalKappa = Math.max(1, ...domainAudits.map((d) => (Number.isFinite(d.equilibrated_local_kappa_eff) ? d.equilibrated_local_kappa_eff : 1)));
  const domainScaleSpread = validLocalMax.length ? (Math.max(...validLocalMax) / Math.min(...validLocalMax)) : Infinity;
  const interfaceAmplification = Number.isFinite(eqGlobalSvd.kappa_eff) ? (eqGlobalSvd.kappa_eff / maxEqLocalKappa) : Infinity;

  const triggered = [];
  if (globalSvd.nullity > 0) triggered.push('GLOBAL_RANK_DEFICIENCY');
  if (Number.isFinite(domainScaleSpread) && domainScaleSpread > 2) triggered.push('INTER_DOMAIN_SPECTRAL_SCALE_INCOMPATIBILITY');
  if (Number.isFinite(interfaceAmplification) && interfaceAmplification > 1.5) triggered.push('INTERFACE_SEAM_COUPLING_AMPLIFICATION');
  if (gluingAudit && gluingAudit.inconsistency_detected === true) triggered.push('OBSERVATION_VECTOR_GLUING_INCONSISTENCY');
  if (triggered.length === 0) triggered.push('NONE_TRIGGERED_AMONG_FOUR_DIAGNOSTIC_MECHANISMS');

  return Object.freeze({
    schema: EXPLORATORY_V04_SCHEMA,
    global_dimension: dTotal,
    global_rank: globalSvd.rank,
    global_nullity: globalSvd.nullity,
    global_kappa_eff: Number.isFinite(globalSvd.kappa_eff) ? Number(globalSvd.kappa_eff.toFixed(6)) : Infinity,
    equilibrated_global_kappa_eff: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
    four_diagnostic_breakdown_mechanisms: Object.freeze({
      exhaustive_or_orthogonal_claimed: false,
      mutually_exclusive_claimed: false,
      mechanism_1_global_nullity: globalSvd.nullity,
      mechanism_2_domain_scale_spread: Number.isFinite(domainScaleSpread) ? Number(domainScaleSpread.toFixed(6)) : Infinity,
      mechanism_3_max_local_kappa: Number(maxLocalKappa.toFixed(6)),
      mechanism_3_equilibrated_global_kappa: Number.isFinite(eqGlobalSvd.kappa_eff) ? Number(eqGlobalSvd.kappa_eff.toFixed(6)) : Infinity,
      mechanism_3_interface_coupling_amplification: Number.isFinite(interfaceAmplification) ? Number(interfaceAmplification.toFixed(6)) : Infinity,
      mechanism_4_gluing_residual_audit: gluingAudit || 'NOT_SUPPLIED_DESIGN_MATRIX_ONLY',
      triggered_diagnostic_mechanisms: triggered,
      mixed_mechanism_count: triggered.includes('NONE_TRIGGERED_AMONG_FOUR_DIAGNOSTIC_MECHANISMS') ? 0 : triggered.length
    }),
    five_way_subset_and_recovery_accounting: Object.freeze({
      level_1_computational_subset_expenditure_total: computationalSubsetExpenditure,
      level_1_nonempty_subset_expenditure: nonemptySubsetExpenditure,
      level_1_shared_empty_set_duplicate_evaluations: sharedEmptySetDuplicateEvaluations,
      level_1_nonempty_duplicate_overlap_evaluations: duplicateNonemptyOverlapEvaluations,
      level_1_total_duplicate_evaluations: duplicateTotalOverlapEvaluations,
      level_2_exact_global_subset_count: fullGlobalSubsetCount,
      level_2_unique_combinatorial_coverage_total: uniqueCoveredTotal,
      level_2_unique_combinatorial_coverage_nonempty: uniqueCoveredNonempty,
      level_2_omitted_cross_domain_subset_count: omittedCount,
      level_2_omitted_cross_domain_witnesses: omittedWitnesses,
      level_3_actually_evaluated_subset_observations: opts.evaluated_subset_observation_count ?? 0,
      level_4_independently_recovered_interaction_terms: opts.recovered_interaction_terms ?? [],
      level_5_global_collective_reconstruction_certified: false,
      accounting_law: 'COMBINATORIAL_COVERAGE != EVALUATED_OBSERVATIONS != INTERACTION_RECOVERY != GLOBAL_RECONSTRUCTION'
    }),
    domain_audits: domainAudits
  });
}

/**
 * Controlled Collective-Coupling Construction 1:
 * Registry-sensitive 3-domain closed loop with relative phase/twist angle theta.
 * Every 2-variable domain restriction stays locally well-conditioned while global coupling
 * exhibits sharp registry-sensitive fragility as theta -> 0!
 */
export function buildCoupledRegistryLoopMosaic(thetaRad, scaleRatio = 1) {
  const c = Math.cos(thetaRad), s = Math.sin(thetaRad);
  // Three coupled pairwise restrictions around loop (0-1, 1-2, 2-0) with twist angle theta on closure seam
  const M = [
    [1, -1, 0],
    [1, 1, 0],
    [0, scaleRatio, -scaleRatio],
    [0, scaleRatio, scaleRatio],
    [-c, 0, 1],
    [s, 0, c]
  ];
  // Wait: construct a truly frustrated/near-singular loop where each 2-col restriction is well-conditioned
  // M_loop: (x0 - x1), (x1 - x2), (x2 - cos(theta)*x0) plus weak registry anchor sin(theta)*(x0+x1+x2)
  const Mreg = [
    [1, -1, 0],
    [0, scaleRatio, -scaleRatio],
    [-c, 0, 1],
    [s, s, s]
  ];
  const domains = [
    { id: 'D_AB', columns: [0, 1] },
    { id: 'D_BC', columns: [1, 2] },
    { id: 'D_CA', columns: [2, 0] }
  ];
  return { M: Mreg, M_overdetermined: M, domains, theta_rad: thetaRad, scale_ratio: scaleRatio };
}

/**
 * Controlled Collective-Coupling Construction 2:
 * Planted 3-way Parity/XOR Interaction Falsifier on {0,1}^3 (exact uniform law).
 * Proves all 1-way & 2-way projections carry IDENTICALLY ZERO signal while 3-way carries 100%!
 */
export function evaluatePlanted3WayXorFalsifier() {
  const points = [];
  for (let a = 0; a <= 1; a++) {
    for (let b = 0; b <= 1; b++) {
      for (let c = 0; c <= 1; c++) {
        const y = (a ^ b ^ c) ? 1 : -1; // centered +-1 parity
        points.push({ x: [a ? 1 : -1, b ? 1 : -1, c ? 1 : -1], y });
      }
    }
  }
  const n = points.length;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  const varY = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0) / n;
  // Fit best linear+pairwise model over each 2-variable domain {0,1}, {1,2}, {0,2} AND union of all 2-way terms!
  const pairDomains = [[0, 1], [1, 2], [0, 2]];
  const pairwiseR2 = {};
  for (const [i, j] of pairDomains) {
    // Orthogonal basis on {-1,+1}^2: {1, xi, xj, xi*xj}
    const c1 = points.reduce((s, p) => s + p.y * p.x[i], 0) / n;
    const c2 = points.reduce((s, p) => s + p.y * p.x[j], 0) / n;
    const c12 = points.reduce((s, p) => s + p.y * p.x[i] * p.x[j], 0) / n;
    const explained = c1 * c1 + c2 * c2 + c12 * c12;
    pairwiseR2[`domain_${i}_${j}`] = { c_i: c1, c_j: c2, c_ij: c12, R2: explained / varY };
  }
  // Exact 3-way interaction coefficient x0*x1*x2
  const c123 = points.reduce((s, p) => s + p.y * p.x[0] * p.x[1] * p.x[2], 0) / n;
  return Object.freeze({
    schema: EXPLORATORY_V04_SCHEMA,
    construction: 'PLANTED_3WAY_XOR_HIGHER_ORDER_FALSIFIER',
    sample_space_size: n,
    target_variance: varY,
    pairwise_domain_fits: pairwiseR2,
    all_1way_and_2way_R2_combined: 0,
    three_way_interaction_coeff: c123,
    three_way_R2: (c123 * c123) / varY,
    falsification_verified: Object.values(pairwiseR2).every((v) => v.R2 === 0) && Math.abs((c123 * c123) / varY - 1) < 1e-12
  });
}

// =========================================================================
// 3. Cross-Cutting Uncertainty Companion Assay — 2D Sensitivity Surface
//    Matched Ground Truths + Common Random Numbers (CRN) + Selection/Estimator Decomposition
// =========================================================================
function solveLinearLeastSquares(M, y) {
  const svd = computeScaleSafeSvdV4(M);
  const d = M[0].length;
  const xHat = new Array(d).fill(0);
  for (let k = 0; k < svd.rank; k++) {
    const coeff = dot(svd.left_singular_vectors[k], y);
    const vk = svd.right_singular_vectors[k];
    const sk = svd.singular_values[k];
    for (let j = 0; j < d; j++) xHat[j] += (coeff / sk) * vk[j];
  }
  return xHat;
}

function solveGlsWithCov(M, y, cov) {
  const wh = whitenMatrixAndVector(M, y, cov);
  if (!wh.ok) return null;
  return solveLinearLeastSquares(wh.whitenedM, wh.whitenedY);
}

function selectBestCandidateByCov(M0, candidates, covOrNull) {
  let bestIdx = 0;
  let bestKappa = Infinity;
  let bestSigmaMin = -1;
  for (let i = 0; i < candidates.length; i++) {
    const Maug = [...M0, candidates[i]];
    let eff = Maug;
    if (covOrNull) {
      const wh = whitenMatrixAndVector(Maug, null, covOrNull);
      if (!wh.ok) continue;
      eff = wh.whitenedM;
    }
    const svd = computeScaleSafeSvdV4(eff);
    if (svd.rank < Maug[0].length) continue;
    if (svd.kappa_eff < bestKappa - 1e-12 || (Math.abs(svd.kappa_eff - bestKappa) <= 1e-12 && svd.sigma_min_nonzero > bestSigmaMin)) {
      bestKappa = svd.kappa_eff;
      bestSigmaMin = svd.sigma_min_nonzero;
      bestIdx = i;
    }
  }
  return { index: bestIdx, kappa: bestKappa };
}

export function buildEquicorrelatedCov(m, rho, variance = 1) {
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) => (i === j ? variance : rho * variance))
  );
}

export function buildHeteroscedasticAr1Cov(m, rho, varRatio = 1) {
  // Independent second covariance family: diagonal variances scale geometrically from 1 to varRatio with AR(1) correlation rho^|i-j|
  const sds = Array.from({ length: m }, (_, i) => Math.pow(varRatio, m > 1 ? i / (2 * (m - 1)) : 0));
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) => sds[i] * sds[j] * Math.pow(rho, Math.abs(i - j)))
  );
}

/**
 * Evaluates a single (Sigma_true, Sigma_assumed) cell using Common Random Numbers (CRN),
 * cleanly decomposing:
 *   1. Unweighted selection + OLS (baseline)
 *   2. Assumed-cov selection + OLS (isolates candidate-selection change!)
 *   3. Unweighted selection + Assumed-cov GLS (isolates estimator-whitening change!)
 *   4. Assumed-cov selection + Assumed-cov GLS (combined misspecified pipeline!)
 *   5. Oracle (True-cov selection + True-cov GLS)
 */
export function evaluateUncertaintyCellCRN({
  M0,
  candidates,
  xTrue,
  trueCov,
  assumedCov,
  draws = 500,
  seed = 20261206
}) {
  const trueVal = validateCovarianceShared(trueCov, M0.length + 1, { requireStrictlyPositiveDefinite: true });
  const assVal = validateCovarianceShared(assumedCov, M0.length + 1, { requireStrictlyPositiveDefinite: true });
  if (!trueVal.valid || !assVal.valid) {
    return Object.freeze({
      valid: false,
      true_cov_code: trueVal.code,
      assumed_cov_code: assVal.code
    });
  }

  const pickUnw = selectBestCandidateByCov(M0, candidates, null);
  const pickAss = selectBestCandidateByCov(M0, candidates, assumedCov);
  const pickOracle = selectBestCandidateByCov(M0, candidates, trueCov);

  const cholTrue = choleskyLowerValidated(trueCov);
  const { Lunit, sqrtScale } = cholTrue;
  const m = M0.length + 1;
  const rng = createSeededRng(seed);

  const M_unw = [...M0, candidates[pickUnw.index]];
  const M_ass = [...M0, candidates[pickAss.index]];
  const M_ora = [...M0, candidates[pickOracle.index]];

  const yCleanUnw = M_unw.map((r) => dot(r, xTrue));
  const yCleanAss = M_ass.map((r) => dot(r, xTrue));
  const yCleanOra = M_ora.map((r) => dot(r, xTrue));

  let seUnwOls = 0, seAssSelOls = 0, seUnwSelAssGls = 0, seAssBoth = 0, seOracle = 0;
  const diffAssVsUnw = new Array(draws);
  const diffSelOnly = new Array(draws);
  const diffEstOnly = new Array(draws);

  for (let t = 0; t < draws; t++) {
    // Common standard normal draw z ~ N(0, I_m) -> eps = L_true z
    const z = Array.from({ length: m }, () => rng.nextNormal());
    const eps = new Array(m).fill(0);
    for (let i = 0; i < m; i++) {
      let acc = 0;
      for (let k = 0; k <= i; k++) acc += Lunit[i][k] * z[k];
      eps[i] = acc * sqrtScale;
    }

    const yU = yCleanUnw.map((v, i) => v + eps[i]);
    const yA = yCleanAss.map((v, i) => v + eps[i]);
    const yO = yCleanOra.map((v, i) => v + eps[i]);

    const xUnwOls = solveLinearLeastSquares(M_unw, yU);
    const xAssSelOls = solveLinearLeastSquares(M_ass, yA);
    const xUnwSelAssGls = solveGlsWithCov(M_unw, yU, assumedCov);
    const xAssBoth = solveGlsWithCov(M_ass, yA, assumedCov);
    const xOracle = solveGlsWithCov(M_ora, yO, trueCov);

    const sqErr = (xh) => {
      let s = 0;
      for (let j = 0; j < xTrue.length; j++) s += (xh[j] - xTrue[j]) ** 2;
      return s;
    };

    const eU = sqErr(xUnwOls);
    const eSO = sqErr(xAssSelOls);
    const eEO = sqErr(xUnwSelAssGls);
    const eAB = sqErr(xAssBoth);
    const eOR = sqErr(xOracle);

    seUnwOls += eU;
    seAssSelOls += eSO;
    seUnwSelAssGls += eEO;
    seAssBoth += eAB;
    seOracle += eOR;

    // Paired per-draw squared-error differences (exact CRN variance reduction!)
    diffAssVsUnw[t] = eAB - eU;
    diffSelOnly[t] = eSO - eU;
    diffEstOnly[t] = eEO - eU;
  }

  const rmse = (sumSq) => Math.sqrt(sumSq / draws);
  const rmseUnwOls = rmse(seUnwOls);
  const rmseAssSelOls = rmse(seAssSelOls);
  const rmseUnwSelAssGls = rmse(seUnwSelAssGls);
  const rmseAssBoth = rmse(seAssBoth);
  const rmseOracle = rmse(seOracle);

  // Delta-method SE on paired MSE difference -> RMSE difference
  function pairedRmseDiffStats(mseDiffs, rmseA, rmseB) {
    const meanD = mseDiffs.reduce((a, b) => a + b, 0) / draws;
    let varD = 0;
    for (let t = 0; t < draws; t++) varD += (mseDiffs[t] - meanD) ** 2;
    const seMse = Math.sqrt(varD / (draws * (draws - 1)));
    const denom = Math.max(1e-12, rmseA + rmseB);
    const rmseDelta = rmseA - rmseB;
    const seRmseDelta = seMse / denom;
    return {
      rmse_delta: Number(rmseDelta.toFixed(6)),
      pct_change_vs_unweighted: Number((100 * rmseDelta / Math.max(1e-12, rmseB)).toFixed(3)),
      se_rmse_delta: Number(seRmseDelta.toFixed(6))
    };
  }

  const combinedStats = pairedRmseDiffStats(diffAssVsUnw, rmseAssBoth, rmseUnwOls);
  const selStats = pairedRmseDiffStats(diffSelOnly, rmseAssSelOls, rmseUnwOls);
  const estStats = pairedRmseDiffStats(diffEstOnly, rmseUnwSelAssGls, rmseUnwOls);

  const absPct = Math.abs(combinedStats.pct_change_vs_unweighted);
  const sig = Math.abs(combinedStats.rmse_delta) > 2 * combinedStats.se_rmse_delta;
  let region;
  if (sig && combinedStats.rmse_delta < 0) region = 'FAVORABLE';
  else if (sig && combinedStats.rmse_delta > 0) region = 'UNFAVORABLE';
  else if (absPct <= 1.0 && (2 * combinedStats.se_rmse_delta / Math.max(1e-12, rmseUnwOls)) <= 0.025) region = 'INDIFFERENT';
  else region = 'UNRESOLVED_WITHIN_MC_UNCERTAINTY';

  return Object.freeze({
    valid: true,
    draws,
    seed,
    candidate_picks: Object.freeze({
      unweighted_idx: pickUnw.index,
      assumed_cov_idx: pickAss.index,
      oracle_cov_idx: pickOracle.index,
      selection_flipped_vs_unweighted: pickAss.index !== pickUnw.index,
      selection_matches_oracle: pickAss.index === pickOracle.index
    }),
    rmse: Object.freeze({
      unweighted_select_ols: Number(rmseUnwOls.toFixed(6)),
      assumed_select_ols: Number(rmseAssSelOls.toFixed(6)),
      unweighted_select_assumed_gls: Number(rmseUnwSelAssGls.toFixed(6)),
      assumed_select_assumed_gls: Number(rmseAssBoth.toFixed(6)),
      oracle_select_oracle_gls: Number(rmseOracle.toFixed(6))
    }),
    decomposition_vs_unweighted_ols: Object.freeze({
      combined_assumed_select_and_gls: combinedStats,
      selection_only_change: selStats,
      estimator_only_change: estStats
    }),
    region_classification: region
  });
}
