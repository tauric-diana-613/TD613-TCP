/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.6
 * Territory (Provisional): Geometry of Acquisition — Claim, Relation & Sequential Observation
 *
 * Schema: td613.acquisition-geometry.exploratory/v0.6
 * Status: INDEPENDENT_EXPLORATORY_RESEARCH_ESTATE (Strictly outside canonical Aperture v3.3-alpha!)
 * Predecessors Preserved Untouched:
 *   v0.1 (59c70b27...), v0.2 (1937ddf9...), v0.3 (75cf0455...), v0.4 (80e2216b...), v0.5 (12118caf...)
 *
 * Addresses Section II Counterexamples & Section III Mathematical Inquiry:
 *   1. CLAIM-04 Five-Way Separation + Exact BigInt Q KKT BLUE Variance Solver (evaluateClaimRelativeV6):
 *      Strictly distinguishes:
 *        (a) True algebraic non-estimability (verified exact nullspace witness -> worst-case error = +Infinity)
 *        (b) Exact algebraic estimability + float64 numerical eclipse + finite extreme exact BLUE SD via Q KKT
 *            (e.g. M=[[1,0],[1,1e-13]], c=[0,1] -> exact nullspace = 0, exact BLUE SD = sqrt(2)*1e13, practical refusal!)
 *        (c) Exact algebraic estimability + float64 numerical eclipse + exact variance unresolved beyond Q budget
 *        (d) Exact membership unresolved beyond Q capacity (CLAIM-03)
 *        (e) Deliberate float64 truncated-estimator substitution error (+Infinity attributed ONLY to truncation!)
 *   2. XC-03 Shared Candidate-Pool Qualification & Lossless Typed Scalar Contract (qualifyCandidatePoolV6):
 *      Shared across selectBestCandidateV6, evaluateUncertaintyCellV6, evaluateRobustSelectionPoliciesV6,
 *      and searchSequentialTrajectoriesV6. Zero raw Infinity/NaN in JSON receipts; unqualified/exhausted/empty/
 *      invalid/partial/unavailable choices can NEVER become minimax or oracle picks.
 *   3. Section III Primitives:
 *      - analyzeInformationVsConditioningStepV6: Loewner PSD Fisher update J_new - J_old, Schur-complement
 *        correlated-noise update, exact GLS vs OLS monotonicity violation detector, conditioning jump audit
 *      - evaluateOverdeterminedMinimaxFormulationsV6: Separates Fixed-OLS, Joint Fixed-Robust-Weight, and
 *        Oracle-GLS minimax risk and regret formulations in overdetermined (m > n) geometries.
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V06_SCHEMA = 'td613.acquisition-geometry.exploratory/v0.6';
export const MATH_SCALAR_CODEC_SCHEMA = 'td613.acquisition-geometry.math-scalar/v1';

const MIN_SUPPORTED_COV_SCALE = 1e-200;
const MAX_SUPPORTED_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_CONDITION = 1e10;

// =========================================================================
// 0. Lossless Typed Mathematical Scalar Receipt Codec & Guard
// =========================================================================
export function encodeMathScalar(value, opts = {}) {
  if (value && typeof value === 'object' && value.__math_scalar === true) return value;
  if (opts.kind === 'NOT_APPLICABLE') {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'NOT_APPLICABLE', reason: opts.reason || 'NOT_APPLICABLE' });
  }
  if (opts.kind === 'MATHEMATICALLY_UNDEFINED' || (typeof value === 'number' && Number.isNaN(value))) {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'MATHEMATICALLY_UNDEFINED', reason: opts.reason || 'MATHEMATICALLY_UNDEFINED' });
  }
  if (opts.kind === 'UNBOUNDED_POSITIVE_INFINITY' || value === Infinity) {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'UNBOUNDED_POSITIVE_INFINITY', sign: '+', ...(opts.reason ? { reason: opts.reason } : {}) });
  }
  if (opts.kind === 'UNBOUNDED_NEGATIVE_INFINITY' || value === -Infinity) {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'UNBOUNDED_NEGATIVE_INFINITY', sign: '-', ...(opts.reason ? { reason: opts.reason } : {}) });
  }
  if (opts.kind === 'MISSING_UNDECLARED' || value === undefined || value === null) {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'MISSING_UNDECLARED', reason: opts.reason || 'MISSING_OR_UNDECLARED' });
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'FINITE', value });
  }
  throw new TypeError(`Cannot encode value as typed math scalar: ${String(value)}`);
}

export function decodeMathScalar(encoded) {
  if (!encoded || typeof encoded !== 'object' || encoded.__math_scalar !== true) {
    throw new TypeError('Invalid encoded math scalar descriptor');
  }
  switch (encoded.kind) {
    case 'FINITE':
      if (typeof encoded.value !== 'number' || !Number.isFinite(encoded.value)) throw new TypeError('FINITE scalar missing finite numeric value');
      return { kind: 'FINITE', jsValue: encoded.value, isFinite: true, isUnbounded: false, isDefined: true, isApplicable: true };
    case 'UNBOUNDED_POSITIVE_INFINITY':
      return { kind: 'UNBOUNDED_POSITIVE_INFINITY', jsValue: Infinity, isFinite: false, isUnbounded: true, isDefined: true, isApplicable: true };
    case 'UNBOUNDED_NEGATIVE_INFINITY':
      return { kind: 'UNBOUNDED_NEGATIVE_INFINITY', jsValue: -Infinity, isFinite: false, isUnbounded: true, isDefined: true, isApplicable: true };
    case 'MISSING_UNDECLARED':
      return { kind: 'MISSING_UNDECLARED', jsValue: undefined, isFinite: false, isUnbounded: false, isDefined: false, isApplicable: true };
    case 'MATHEMATICALLY_UNDEFINED':
      return { kind: 'MATHEMATICALLY_UNDEFINED', jsValue: NaN, isFinite: false, isUnbounded: false, isDefined: false, isApplicable: true };
    case 'NOT_APPLICABLE':
      return { kind: 'NOT_APPLICABLE', jsValue: null, isFinite: false, isUnbounded: false, isDefined: false, isApplicable: false };
    default:
      throw new TypeError(`Unknown math scalar kind: ${String(encoded.kind)}`);
  }
}

export function verifyLosslessMathReceiptRoundTrip(receipt) {
  // Verify ZERO raw non-finite JS numbers exist anywhere in receipt before/after JSON round-trip!
  let rawNonFiniteFound = false;
  function checkRaw(node) {
    if (typeof node === 'number' && !Number.isFinite(node)) { rawNonFiniteFound = true; return; }
    if (Array.isArray(node)) { for (const x of node) checkRaw(x); return; }
    if (node && typeof node === 'object') { for (const v of Object.values(node)) checkRaw(v); }
  }
  checkRaw(receipt);
  if (rawNonFiniteFound) {
    return { ok: false, checked_scalars: 0, reason: 'Raw non-finite JS number (Infinity/NaN) found outside encodeMathScalar wrapper!' };
  }
  const parsed = JSON.parse(JSON.stringify(receipt));
  let checkedScalars = 0;
  function walk(orig, round) {
    if (orig && typeof orig === 'object' && orig.__math_scalar === true) {
      if (!round || typeof round !== 'object' || round.__math_scalar !== true || orig.kind !== round.kind) {
        return { ok: false, reason: 'Scalar wrapper or kind lost across JSON round-trip' };
      }
      const d1 = decodeMathScalar(orig), d2 = decodeMathScalar(round);
      if (d1.kind === 'FINITE' && d1.jsValue !== d2.jsValue) {
        return { ok: false, reason: `Finite value drifted: ${d1.jsValue} -> ${d2.jsValue}` };
      }
      checkedScalars += 1;
      return { ok: true };
    }
    if (Array.isArray(orig)) {
      if (!Array.isArray(round) || orig.length !== round.length) return { ok: false, reason: 'Array shape drifted' };
      for (let i = 0; i < orig.length; i++) { const r = walk(orig[i], round[i]); if (!r.ok) return r; }
      return { ok: true };
    }
    if (orig && typeof orig === 'object') {
      if (!round || typeof round !== 'object') return { ok: false, reason: 'Object lost' };
      for (const k of Object.keys(orig)) { const r = walk(orig[k], round[k]); if (!r.ok) return r; }
    }
    return { ok: true };
  }
  const res = walk(receipt, parsed);
  return { ok: res.ok, checked_scalars: checkedScalars, reason: res.reason || null, parsed };
}

// =========================================================================
// Scale-Safe Linear Algebra & Covariance Primitives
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
    if (spare !== null) { const v = spare; spare = null; return v; }
    let u = 0, v = 0;
    while (u <= 1e-15) u = nextUniform();
    while (v <= 1e-15) v = nextUniform();
    const r = Math.sqrt(-2 * Math.log(u)), theta = 2 * Math.PI * v;
    spare = r * Math.sin(theta);
    return r * Math.cos(theta);
  }
  return { nextUniform, nextNormal };
}

function dot(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }

export function safeNorm2(v) {
  let maxAbs = 0;
  for (let i = 0; i < v.length; i++) { const av = Math.abs(v[i]); if (av > maxAbs) maxAbs = av; }
  if (maxAbs === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < v.length; i++) { const q = v[i] / maxAbs; sumSq += q * q; }
  return maxAbs * Math.sqrt(sumSq);
}

export function safeNormalizeRow(v) {
  let maxAbs = 0;
  for (let i = 0; i < v.length; i++) { const av = Math.abs(v[i]); if (av > maxAbs) maxAbs = av; }
  if (maxAbs === 0) return v.slice();
  let sumSq = 0;
  for (let i = 0; i < v.length; i++) { const q = v[i] / maxAbs; sumSq += q * q; }
  const sn = Math.sqrt(sumSq);
  return v.map((x) => (x / maxAbs) / sn);
}

function matMul(A, B) {
  const m = A.length, kLen = A[0].length, n = B[0].length;
  const out = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let k = 0; k < kLen; k++) {
      const aik = A[i][k];
      if (aik === 0) continue;
      for (let j = 0; j < n; j++) out[i][j] += aik * B[k][j];
    }
  }
  return out;
}

function transpose(A) {
  const m = A.length, n = A[0].length;
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => A[i][j]));
}

function invertMatrixFloat(S) {
  const n = S.length;
  const aug = S.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    if (Math.abs(aug[pivot][col]) <= 1e-15) return null;
    if (pivot !== col) { const tmp = aug[col]; aug[col] = aug[pivot]; aug[pivot] = tmp; }
    const pv = aug[col][col];
    for (let c = 0; c < 2 * n; c++) aug[col][c] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col || aug[r][col] === 0) continue;
      const f = aug[r][col];
      for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[col][c];
    }
  }
  return aug.map((row) => row.slice(n));
}

export function jacobiSymEigenvalues(M, maxIter = 160) {
  const n = M.length;
  if (n === 1) return { eigenvalues: [M[0][0]], eigenvectors: [[1]] };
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
  return { eigenvalues: A.map((r, i) => r[i]).sort((a, b) => b - a), eigenvectors: V };
}

export function validateCovarianceShared(cov, expectedDim, opts = {}) {
  const requireSPD = opts.requireStrictlyPositiveDefinite !== false;
  const maxCovCond = opts.max_covariance_condition_number != null ? Number(opts.max_covariance_condition_number) : DEFAULT_MAX_COV_CONDITION;
  const reject = (code, reason, extra = {}) => Object.freeze({ valid: false, code, reason, positive_definite: false, positive_semidefinite: false, ...extra });

  if (!Number.isInteger(expectedDim) || expectedDim < 1 || !Array.isArray(cov) || cov.length !== expectedDim) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `noise covariance must be square ${expectedDim}x${expectedDim}`);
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
  if (maxAbs === 0) return reject('SINGULAR_NOISE_COVARIANCE', 'covariance matrix is zero', { scale: 0, positive_semidefinite: true });
  if (maxAbs < MIN_SUPPORTED_COV_SCALE || maxAbs > MAX_SUPPORTED_COV_SCALE) {
    return reject('UNSUPPORTED_COVARIANCE_MAGNITUDE', `covariance scale outside [1e-200, 1e200]`, { scale: maxAbs });
  }
  const scaled = cov.map((r) => r.map((v) => v / maxAbs));
  for (let i = 0; i < expectedDim; i++) {
    for (let j = i + 1; j < expectedDim; j++) {
      if (Math.abs(scaled[i][j] - scaled[j][i]) > 1e-10) {
        return reject('ASYMMETRIC_NOISE_COVARIANCE', 'noise covariance is asymmetric beyond 1e-10 * scale', { scale: maxAbs });
      }
    }
  }
  const symScaled = scaled.map((r, i) => r.map((v, j) => 0.5 * (v + scaled[j][i])));
  const normEigs = jacobiSymEigenvalues(symScaled).eigenvalues;
  const normMax = Math.max(...normEigs), normMin = Math.min(...normEigs);
  const indefTol = 1e-10 * Math.max(1e-12, Math.abs(normMax));
  if (normEigs.some((e) => !Number.isFinite(e) || e < -indefTol)) {
    return reject('INDEFINITE_NOISE_COVARIANCE', 'covariance has negative eigenvalue', { scale: maxAbs });
  }
  const singTol = 1e-12 * Math.max(1e-12, normMax);
  const isSingular = normMin <= singTol;
  if (requireSPD && isSingular) {
    return reject('SINGULAR_NOISE_COVARIANCE', 'covariance is singular relative to scale', { scale: maxAbs, positive_semidefinite: true });
  }
  const covCond = isSingular ? Infinity : (normMax / normMin);
  if (requireSPD && Number.isFinite(maxCovCond) && covCond > maxCovCond) {
    return reject('NEAR_SINGULAR_NOISE_COVARIANCE', `covariance condition number exceeds ceiling`, {
      scale: maxAbs, covariance_condition_number: encodeMathScalar(covCond), positive_definite: true, positive_semidefinite: true
    });
  }
  return Object.freeze({
    valid: true,
    code: isSingular ? 'PSD_SINGULAR_VERIFIED' : 'SPD_VERIFIED',
    positive_definite: !isSingular,
    positive_semidefinite: true,
    scale: maxAbs,
    covariance_condition_number: encodeMathScalar(covCond)
  });
}

export function choleskyLowerValidated(cov) {
  const n = cov.length;
  const val = validateCovarianceShared(cov, n, { requireStrictlyPositiveDefinite: true });
  if (!val.valid) return { ok: false, validation: val, Lunit: null, scale: null };
  const s = val.scale, invScale = 1 / s;
  const Lunit = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let acc = 0.5 * (cov[i][j] + cov[j][i]) * invScale;
      for (let k = 0; k < j; k++) acc -= Lunit[i][k] * Lunit[j][k];
      if (i === j) {
        if (!Number.isFinite(acc) || acc <= 1e-12) return { ok: false, validation: val, Lunit: null, scale: s };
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

export function computeScaleSafeSvdV6(M) {
  const m = M.length, n = M[0].length;
  let maxAbs = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const av = Math.abs(M[i][j]); if (av > maxAbs) maxAbs = av; }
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
// Exact BigInt Rational Arithmetic, Block Certifier & KKT Exact BLUE Solver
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
function qMaxBitLen(q) {
  const nLen = (q[0] < 0n ? -q[0] : q[0]).toString(2).length;
  const dLen = q[1].toString(2).length;
  return Math.max(nLen, dLen);
}
function qToNumber(q) {
  if (q[0] === 0n) return 0;
  const sign = q[0] < 0n ? -1 : 1;
  const numStr = (q[0] < 0n ? -q[0] : q[0]).toString();
  const denStr = q[1].toString();
  const numSlice = numStr.slice(0, 16), denSlice = denStr.slice(0, 16);
  const numLead = Number(numSlice) / Math.pow(10, numSlice.length - 1);
  const denLead = Number(denSlice) / Math.pow(10, denSlice.length - 1);
  const expDiff = (numStr.length - 1) - (denStr.length - 1);
  return sign * (numLead / denLead) * Math.pow(10, expDiff);
}
function qSqrtToNumber(q) {
  if (q[0] === 0n) return 0;
  if (q[0] < 0n) return NaN;
  const numStr = q[0].toString(), denStr = q[1].toString();
  const numSlice = numStr.slice(0, 16), denSlice = denStr.slice(0, 16);
  const numLead = Number(numSlice) / Math.pow(10, numSlice.length - 1);
  const denLead = Number(denSlice) / Math.pow(10, denSlice.length - 1);
  const expDiff = (numStr.length - 1) - (denStr.length - 1);
  const halfExp = Math.floor(expDiff / 2);
  const remExp = expDiff - 2 * halfExp;
  return Math.sqrt((numLead / denLead) * Math.pow(10, remExp)) * Math.pow(10, halfExp);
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

function exactRrefAndNullspaceQ(matrixQ, maxBitLength = 4096) {
  const m = matrixQ.length, n = matrixQ[0].length;
  const A = matrixQ.map((r) => r.map((q) => [q[0], q[1]]));
  const pivotCols = [];
  let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    let pivot = -1;
    for (let r = row; r < m; r++) if (A[r][col][0] !== 0n) { pivot = r; break; }
    if (pivot < 0) continue;
    if (pivot !== row) { const tmp = A[row]; A[row] = A[pivot]; A[pivot] = tmp; }
    const pv = A[row][col];
    for (let c = col; c < n; c++) {
      A[row][c] = qDiv(A[row][c], pv);
      if (qMaxBitLen(A[row][c]) > maxBitLength) return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' };
    }
    for (let r = 0; r < m; r++) {
      if (r === row || A[r][col][0] === 0n) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c++) {
        A[r][c] = qSub(A[r][c], qMul(factor, A[row][c]));
        if (qMaxBitLen(A[r][c]) > maxBitLength) return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' };
      }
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
    for (let r = 0; r < pivotCols.length; r++) z[pivotCols[r]] = qNeg(A[r][fc]);
    return z;
  });
  return { budgetExceeded: false, rank: pivotCols.length, pivotCols, freeCols, nullspaceBasisQ };
}

function solveExactLinearSystemQ(A_Q, b_Q, maxBitLength = 4096) {
  const N = A_Q.length;
  const aug = A_Q.map((r, i) => [...r.map((q) => [q[0], q[1]]), [b_Q[i][0], b_Q[i][1]]]);
  for (let col = 0; col < N; col++) {
    let pivot = -1;
    for (let r = col; r < N; r++) if (aug[r][col][0] !== 0n) { pivot = r; break; }
    if (pivot < 0) return { ok: false, reason: 'SINGULAR_KKT_SYSTEM' };
    if (pivot !== col) { const tmp = aug[col]; aug[col] = aug[pivot]; aug[pivot] = tmp; }
    const pv = aug[col][col];
    for (let c = col; c <= N; c++) {
      aug[col][c] = qDiv(aug[col][c], pv);
      if (qMaxBitLen(aug[col][c]) > maxBitLength) return { ok: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' };
    }
    for (let r = 0; r < N; r++) {
      if (r === col || aug[r][col][0] === 0n) continue;
      const f = aug[r][col];
      for (let c = col; c <= N; c++) {
        aug[r][c] = qSub(aug[r][c], qMul(f, aug[col][c]));
        if (qMaxBitLen(aug[r][c]) > maxBitLength) return { ok: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' };
      }
    }
  }
  return { ok: true, x: aug.map((r) => r[N]) };
}

/**
 * Solves exact Gauss-Markov BLUE variance over BigInt Q via invertible KKT saddle-point system:
 *   [ Sigma    M_piv ] [ a      ] = [ 0     ]
 *   [ M_piv^T  0     ] [ lambda ]   [ c_piv ]
 * Valid for ANY exact-estimable claim (including rank-deficient M or float64-eclipsed M like CLAIM-04!).
 */
export function solveExactBlueVarianceQ(M, claimVector, obsCovOrNull, opts = {}) {
  const m = M.length, n = M[0].length;
  const maxKktDim = opts.exact_q_kkt_max_dim ?? 24;
  const maxBitLength = opts.exact_q_max_bit_length ?? 4096;
  const mq = M.map((r) => r.map(numberToExactQ));
  const cq = claimVector.map(numberToExactQ);

  // Extract linearly independent pivot columns of M over exact Q
  if (m > maxKktDim || n > maxKktDim) {
    return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_DIMENSION_BUDGET' });
  }
  const rrefM = exactRrefAndNullspaceQ(mq, maxBitLength);
  if (rrefM.budgetExceeded) return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' });
  const pivCols = rrefM.pivotCols;
  const r = pivCols.length;
  if (m + r > maxKktDim) {
    return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_DIMENSION_BUDGET' });
  }
  const sigQ = obsCovOrNull
    ? obsCovOrNull.map((row) => row.map(numberToExactQ))
    : Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? [1n, 1n] : [0n, 1n])));

  const N = m + r;
  const K = Array.from({ length: N }, () => Array.from({ length: N }, () => [0n, 1n]));
  const rhs = Array.from({ length: N }, () => [0n, 1n]);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) K[i][j] = sigQ[i][j];
    for (let k = 0; k < r; k++) {
      const val = mq[i][pivCols[k]];
      K[i][m + k] = val;
      K[m + k][i] = val;
    }
  }
  for (let k = 0; k < r; k++) rhs[m + k] = cq[pivCols[k]];

  const sol = solveExactLinearSystemQ(K, rhs, maxBitLength);
  if (!sol.ok) return Object.freeze({ resolved: false, reason: sol.reason });
  const aQ = sol.x.slice(0, m);
  const lamQ = sol.x.slice(m, N);

  // Exact BLUE variance = a^T Sigma a (cross-checked against -c_piv^T lambda)
  let varQ = [0n, 1n];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      if (aQ[i][0] !== 0n && aQ[j][0] !== 0n && sigQ[i][j][0] !== 0n) {
        varQ = qAdd(varQ, qMul(qMul(aQ[i], sigQ[i][j]), aQ[j]));
      }
    }
  }
  let dualVarQ = [0n, 1n];
  for (let k = 0; k < r; k++) dualVarQ = qSub(dualVarQ, qMul(cq[pivCols[k]], lamQ[k]));
  const kktIdentityVerified = varQ[0] * dualVarQ[1] === dualVarQ[0] * varQ[1];

  return Object.freeze({
    resolved: true,
    kkt_identity_verified: kktIdentityVerified,
    exact_blue_weights_Q: aQ.map(qToString),
    exact_blue_variance_Q: qToString(varQ),
    exact_blue_variance_float: qToNumber(varQ),
    exact_blue_sd_float: qSqrtToNumber(varQ)
  });
}

export function certifyExactClaimCapacityAwareQ(M, claimVector, opts = {}) {
  const m = M.length, n = M[0].length;
  const maxActiveDim = opts.exact_q_sparse_max_active_dim ?? opts.exact_q_dense_max_dim ?? 12;
  const maxBitLength = opts.exact_q_max_bit_length ?? 4096;

  const cq = claimVector.map(numberToExactQ);
  const mq = M.map((r) => r.map(numberToExactQ));

  // Tier 1A: O(mn) structural zero-column exact nullspace witness at arbitrary dimension n
  for (let j = 0; j < n; j++) {
    if (cq[j][0] === 0n) continue;
    let colZero = true;
    for (let i = 0; i < m; i++) if (mq[i][j][0] !== 0n) { colZero = false; break; }
    if (colZero) {
      const cDotE = qToNumber(cq[j]);
      return Object.freeze({
        certified: true,
        exact_membership_certified: true,
        certification_method: 'STRUCTURAL_ZERO_COLUMN_EXACT_WITNESS',
        interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
        latent_dimension: n,
        status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
        exact_nullspace_witness: Object.freeze({
          coordinate_index: j,
          exact_inner_product_c_dot_z_Q: qToString(cq[j]),
          exact_inner_product_float: cDotE,
          unit_nullspace_directional_exposure: Math.abs(cDotE)
        }),
        exact_min_nullspace_exposure_per_unit_latent: Math.abs(cDotE)
      });
    }
  }

  // Tier 1B: Bipartite connected-component sparse block exact Q RREF
  const nonzeroRowsPerCol = Array.from({ length: n }, () => []);
  const nonzeroColsPerRow = Array.from({ length: m }, () => []);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    if (mq[i][j][0] !== 0n) { nonzeroColsPerRow[i].push(j); nonzeroRowsPerCol[j].push(i); }
  }
  const visitedCols = new Uint8Array(n), visitedRows = new Uint8Array(m);
  const activeComponents = [];
  for (let startCol = 0; startCol < n; startCol++) {
    if (visitedCols[startCol] || nonzeroRowsPerCol[startCol].length === 0) continue;
    const compCols = [], compRows = [], qCols = [startCol];
    visitedCols[startCol] = 1;
    while (qCols.length > 0) {
      const c = qCols.pop();
      compCols.push(c);
      for (const r of nonzeroRowsPerCol[c]) {
        if (!visitedRows[r]) {
          visitedRows[r] = 1;
          compRows.push(r);
          for (const c2 of nonzeroColsPerRow[r]) if (!visitedCols[c2]) { visitedCols[c2] = 1; qCols.push(c2); }
        }
      }
    }
    compCols.sort((a, b) => a - b); compRows.sort((a, b) => a - b);
    if (compCols.some((c) => cq[c][0] !== 0n)) activeComponents.push({ rows: compRows, cols: compCols });
  }

  let overBudgetComp = null;
  let totalCertifiedBlockRank = 0;
  for (const comp of activeComponents) {
    if (comp.rows.length > maxActiveDim || comp.cols.length > maxActiveDim) { overBudgetComp = comp; continue; }
    const subM = comp.rows.map((r) => comp.cols.map((c) => mq[r][c]));
    const subC = comp.cols.map((c) => cq[c]);
    const resM = exactRrefAndNullspaceQ(subM, maxBitLength);
    if (resM.budgetExceeded) { overBudgetComp = { ...comp, reason: resM.reason }; continue; }
    const resAug = exactRrefAndNullspaceQ([...subM, subC], maxBitLength);
    if (resAug.budgetExceeded) { overBudgetComp = { ...comp, reason: resAug.reason }; continue; }
    totalCertifiedBlockRank += resM.rank;
    if (resAug.rank !== resM.rank) {
      let witness = null, maxExposure = 0;
      for (const zSub of resM.nullspaceBasisQ) {
        let ip = [0n, 1n];
        for (let k = 0; k < comp.cols.length; k++) ip = qAdd(ip, qMul(subC[k], zSub[k]));
        if (ip[0] !== 0n) {
          const zSubNum = zSub.map(qToNumber), zNorm = safeNorm2(zSubNum), ipNum = qToNumber(ip);
          const exposure = zNorm > 0 ? Math.abs(ipNum) / zNorm : Infinity;
          if (exposure > maxExposure) maxExposure = exposure;
          if (!witness) {
            const sparseCoords = {};
            comp.cols.forEach((origCol, idx) => { if (zSub[idx][0] !== 0n) sparseCoords[origCol] = qToString(zSub[idx]); });
            witness = Object.freeze({
              component_columns: comp.cols.slice(),
              sparse_nullspace_vector_Q: sparseCoords,
              exact_inner_product_c_dot_z_Q: qToString(ip),
              exact_inner_product_float: ipNum,
              unit_nullspace_directional_exposure: exposure
            });
          }
        }
      }
      return Object.freeze({
        certified: true,
        exact_membership_certified: true,
        certification_method: activeComponents.length > 1 || n > 12 ? 'SPARSE_BLOCK_EXACT_Q_WITNESS' : 'DENSE_EXACT_Q_RREF',
        interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
        latent_dimension: n,
        status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
        exact_nullspace_witness: witness,
        exact_min_nullspace_exposure_per_unit_latent: maxExposure
      });
    }
  }

  if (overBudgetComp) {
    return Object.freeze({
      certified: false,
      exact_membership_certified: false,
      certification_method: 'BUDGET_REFUSAL_HONEST_UNRESOLVED',
      status: 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY',
      declared_budget: { max_active_block_dim: maxActiveDim, max_bit_length: maxBitLength },
      largest_unresolved_component: { rows: overBudgetComp.rows.length, cols: overBudgetComp.cols.length, reason: overBudgetComp.reason || 'ACTIVE_COMPONENT_DIM_EXCEEDS_BUDGET' },
      exact_nullspace_witness: null,
      exact_min_nullspace_exposure_per_unit_latent: 0
    });
  }

  return Object.freeze({
    certified: true,
    exact_membership_certified: true,
    certification_method: (activeComponents.some((c) => c.cols.length < n) && n > maxActiveDim) ? 'SPARSE_BLOCK_EXACT_Q_RREF' : 'DENSE_EXACT_Q_RREF',
    interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
    latent_dimension: n,
    active_component_count: activeComponents.length,
    certified_active_rank_sum: totalCertifiedBlockRank,
    status: 'EXACTLY_ESTIMABLE_OVER_Q',
    exact_nullspace_witness: null,
    exact_min_nullspace_exposure_per_unit_latent: 0
  });
}

function numericalRowNormBasisFloat64(M) {
  const n = M[0].length;
  const unitRows = M.filter((r) => safeNorm2(r) > 0).map(safeNormalizeRow);
  const basis = [], tol = Math.max(unitRows.length, n) * 1e-12;
  for (const u of unitRows) {
    let v = u.slice();
    for (const q of basis) { const p = dot(v, q); v = v.map((x, i) => x - p * q[i]); }
    if (safeNorm2(v) > tol) basis.push(safeNormalizeRow(v));
  }
  return { basis, tolerance: tol };
}

function decomposeClaimOnBasis(basis, c) {
  const n = c.length, cNorm = safeNorm2(c), cObs = new Array(n).fill(0);
  for (const q of basis) { const coeff = dot(c, q); for (let i = 0; i < n; i++) cObs[i] += coeff * q[i]; }
  const cPerp = c.map((x, i) => x - cObs[i]);
  const obsNorm = safeNorm2(cObs), perpNorm = safeNorm2(cPerp);
  return {
    c_parallel: cObs, c_perp: cPerp, claim_norm: cNorm,
    c_parallel_norm: obsNorm, c_perp_norm: perpNorm,
    recoverable_fraction: cNorm > 0 ? obsNorm / cNorm : 0,
    nullspace_blind_fraction: cNorm > 0 ? perpNorm / cNorm : 0
  };
}

// =========================================================================
// 1. CLAIM-04 Remediated Claim-Relative Evaluator v0.6
// =========================================================================
export function evaluateClaimRelativeV6(M, claimVector, opts = {}) {
  const cNorm = safeNorm2(claimVector);
  if (cNorm <= 0) throw new TypeError('claimVector must be nonzero');
  const relTol = opts.relative_numerical_tolerance != null ? Number(opts.relative_numerical_tolerance) : 1e-9;
  const minProxyFloor = opts.min_inverse_sd_proxy != null ? Number(opts.min_inverse_sd_proxy) : 1e-3;
  const signalMag = opts.signal_magnitude != null
    ? Math.abs(Number(opts.signal_magnitude))
    : (Array.isArray(opts.ground_truth_x) ? Math.abs(dot(claimVector, opts.ground_truth_x)) : null);

  const stratum1 = certifyExactClaimCapacityAwareQ(M, claimVector, opts);
  const rn = numericalRowNormBasisFloat64(M);
  const l1Decomp = decomposeClaimOnBasis(rn.basis, claimVector);
  const rawSvd = computeScaleSafeSvdV6(M);
  const l2Basis = rawSvd.right_singular_vectors.slice(0, rawSvd.rank);
  const l2Decomp = decomposeClaimOnBasis(l2Basis, claimVector);

  const l2NumericallyRetained = l2Decomp.nullspace_blind_fraction <= relTol;
  const exactOutsideQ = stratum1.certified && stratum1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q';
  const exactEstimableQ = stratum1.certified && stratum1.status === 'EXACTLY_ESTIMABLE_OVER_Q';
  const smallCoeffMaskingDetected = exactOutsideQ && l2NumericallyRetained;
  const numericalEclipseDetected = exactEstimableQ && !l2NumericallyRetained;
  const exactUnresolvedBeyondCapacity = !stratum1.certified && stratum1.status === 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY';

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
      kappa_eff: encodeMathScalar(rawSvd.kappa_eff),
      recoverable_fraction: l2Decomp.recoverable_fraction,
      float64_eclipsed_or_unretained_fraction: l2Decomp.nullspace_blind_fraction,
      float64_eclipsed_or_unretained_norm: l2Decomp.c_perp_norm,
      numerically_retained: l2NumericallyRetained
    }),
    small_coefficient_nullspace_masking_detected: smallCoeffMaskingDetected,
    numerical_rank_eclipse_detected: numericalEclipseDetected,
    status: smallCoeffMaskingDetected
      ? 'NUMERICALLY_RETAINED_BUT_EXACTLY_OUTSIDE_ROWSPACE_CLAIM02_MASKED'
      : (numericalEclipseDetected
        ? 'NUMERICALLY_RANK_ECLIPSED_IN_FLOAT64_DESPITE_EXACT_Q_ESTIMABILITY'
        : (exactUnresolvedBeyondCapacity && l2NumericallyRetained
          ? 'QUALIFIED_NUMERICAL_RETENTION_ONLY_EXACT_MEMBERSHIP_UNRESOLVED'
          : (l2NumericallyRetained ? 'NUMERICALLY_RETAINED_AT_DECLARED_TOLERANCE' : 'NUMERICALLY_OUTSIDE_OBSERVABLE_SUBSPACE')))
  });

  let effM = null, noiseModel = 'UNDECLARED', covValidation = null, covError = null, obsCovRaw = null;
  if (opts.observation_noise_covariance != null) {
    obsCovRaw = opts.observation_noise_covariance;
    const wh = whitenMatrixAndVector(M, null, obsCovRaw);
    covValidation = wh.validation;
    noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    if (!wh.ok) covError = wh.validation;
    else effM = wh.whitenedM;
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') {
    effM = M;
    noiseModel = 'UNIT_ISOTROPIC';
  }

  let projStd = null, projVar = null, wDecomp = null;
  if (effM) {
    const wSvd = computeScaleSafeSvdV6(effM);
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

  const whitenedNumericalEclipse = exactEstimableQ && (numericalEclipseDetected || (wDecomp && wDecomp.nullspace_blind_fraction > relTol));
  const unresolvedExactNumericalBlind = !stratum1.certified && ((wDecomp && wDecomp.nullspace_blind_fraction > relTol) || (!effM && !l2NumericallyRetained));

  // Exact algebraic nullspace component is STRICTLY 0 when exactEstimableQ === true!
  const exactAlgebraicNullspaceNorm = exactEstimableQ
    ? 0
    : (exactOutsideQ
      ? Math.max(l2Decomp.c_perp_norm, stratum1.exact_min_nullspace_exposure_per_unit_latent || 0)
      : (unresolvedExactNumericalBlind ? (wDecomp ? wDecomp.c_perp_norm : l2Decomp.c_perp_norm) : 0));

  let stratum3;
  if (covError) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      exact_algebraic_nullspace_component_norm: exactAlgebraicNullspaceNorm,
      status: 'INVALID_NOISE_COVARIANCE',
      error_code: covError.code,
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code })
    });
  } else if (!effM) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      exact_algebraic_nullspace_component_norm: exactAlgebraicNullspaceNorm,
      status: 'UNDECLARED_NOISE_MODEL',
      noise_model: 'UNDECLARED',
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_worst_case_nullspace_error: exactOutsideQ
        ? encodeMathScalar(Infinity, { reason: 'Verified algebraic nullspace witness' })
        : (exactEstimableQ
          ? encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact Q certified zero algebraic nullspace bias' })
          : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }))
    });
  } else if (exactOutsideQ) {
    // 1. TRUE ALGEBRAIC NON-ESTIMABILITY (verified exact nullspace witness)
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: true,
      exact_algebraic_nullspace_component_norm: exactAlgebraicNullspaceNorm,
      algebraic_nullspace_verified: true,
      status: 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'True algebraic nullspace component; unbiased finite-variance BLUE does not exist.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'Exact claim algebraically non-estimable.' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(Infinity, { reason: 'Verified algebraic nullspace vector z drives |c^T(x_hat - x)| -> +Infinity.' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(0),
      practical_recovery_refused: true
    });
  } else if (whitenedNumericalEclipse) {
    // 2. CLAIM-04 REMEDIATION: EXACTLY ESTIMABLE OVER Q YET FLOAT64 NUMERICALLY ECLIPSED!
    // NEVER manufacture an algebraic nullspace or claim UNBOUNDED_POSITIVE_INFINITY for the exact claim!
    const kkt = solveExactBlueVarianceQ(M, claimVector, obsCovRaw, opts);
    if (kkt.resolved) {
      const exactSd = kkt.exact_blue_sd_float;
      const exactVar = kkt.exact_blue_variance_float;
      const invSdProxy = (exactSd > 0 && Number.isFinite(exactSd)) ? (cNorm / exactSd) : 0;
      const actualSnr = (signalMag !== null && exactSd > 0 && Number.isFinite(exactSd)) ? (signalMag / exactSd) : null;
      stratum3 = Object.freeze({
        claim_identity_preserved: true,
        exact_claim: claimVector.slice(),
        exact_membership_certified: true,
        exact_algebraic_nullspace_component_norm: 0,
        algebraic_nullspace_verified: false,
        float64_svd_eclipsed_component_norm: wDecomp ? wDecomp.c_perp_norm : l2Decomp.c_perp_norm,
        status: invSdProxy < minProxyFloor
          ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE'
          : 'NUMERICALLY_ECLIPSED_IN_FLOAT64_DESPITE_FINITE_EXACT_VARIANCE',
        noise_model: noiseModel,
        covariance_validation: covValidation,
        exact_kkt_q_resolution: Object.freeze({
          resolved: true,
          kkt_identity_verified: kkt.kkt_identity_verified,
          exact_blue_variance_Q: kkt.exact_blue_variance_Q,
          exact_blue_weights_Q: kkt.exact_blue_weights_Q
        }),
        exact_claim_blue_std: encodeMathScalar(exactSd),
        exact_claim_blue_variance: encodeMathScalar(exactVar),
        exact_claim_worst_case_nullspace_error: encodeMathScalar(null, {
          kind: 'NOT_APPLICABLE',
          reason: 'Declared matrix is exact-estimable over Q (zero algebraic nullspace bias); estimator error is finite extreme stochastic variance, NOT algebraic nullspace unboundedness.'
        }),
        norm_normalized_inverse_sd_proxy: encodeMathScalar(invSdProxy),
        actual_claim_snr: actualSnr === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(actualSnr),
        practical_recovery_refused: true,
        guard_note: 'Practical float64 recovery is refused due to numerical rank eclipse and extreme stochastic variance, without manufacturing an exact algebraic nullspace.'
      });
    } else {
      // 3. COMPUTATIONAL INABILITY TO RESOLVE EXACT VARIANCE (exact Q KKT budget exceeded)
      stratum3 = Object.freeze({
        claim_identity_preserved: true,
        exact_claim: claimVector.slice(),
        exact_membership_certified: true,
        exact_algebraic_nullspace_component_norm: 0,
        algebraic_nullspace_verified: false,
        float64_svd_eclipsed_component_norm: wDecomp ? wDecomp.c_perp_norm : l2Decomp.c_perp_norm,
        status: 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_EXACT_VARIANCE_UNRESOLVED',
        noise_model: noiseModel,
        covariance_validation: covValidation,
        exact_kkt_q_resolution: kkt,
        exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: kkt.reason }),
        exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: kkt.reason }),
        exact_claim_worst_case_nullspace_error: encodeMathScalar(null, {
          kind: 'NOT_APPLICABLE',
          reason: 'Exact Q membership certified (zero algebraic nullspace), though exact BLUE variance exceeded computational budget.'
        }),
        practical_recovery_refused: true
      });
    }
  } else if (unresolvedExactNumericalBlind) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: false,
      exact_algebraic_nullspace_component_norm: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact Q exceeded capacity; numerical SVD indicates unretained direction' }),
      float64_svd_eclipsed_component_norm: wDecomp ? wDecomp.c_perp_norm : l2Decomp.c_perp_norm,
      status: 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_OUTSIDE_SUBSPACE_EXACT_Q_UNRESOLVED',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact algebraic non-estimability vs extreme numerical eclipse unresolved beyond Q capacity.' }),
      practical_recovery_refused: true
    });
  } else if (!stratum1.certified) {
    // 4. CLAIM-03 CAPACITY REFUSAL (exact membership unresolved beyond Q capacity)
    const numInvSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: false,
      unbounded_small_coefficient_blindness_not_ruled_out: true,
      status: 'NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      qualified_numerical_inference_only: true,
      qualified_numerical_projection_std: encodeMathScalar(projStd),
      qualified_numerical_inverse_sd_proxy: encodeMathScalar(numInvSdProxy),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact algebraic membership unresolved beyond Q capacity.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      practical_recovery_refused: true
    });
  } else {
    // 5. EXACTLY CERTIFIED & NUMERICALLY RESOLVED
    const invSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    const actualSnr = (signalMag !== null && projStd > 0 && Number.isFinite(projStd)) ? (signalMag / projStd) : null;
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: true,
      exact_algebraic_nullspace_component_norm: 0,
      status: invSdProxy >= minProxyFloor ? 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      min_inverse_sd_proxy_floor: minProxyFloor,
      exact_claim_blue_std: encodeMathScalar(projStd),
      exact_claim_blue_variance: encodeMathScalar(projVar),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact Q certified zero algebraic nullspace bias.' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(invSdProxy),
      actual_claim_snr: actualSnr === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(actualSnr),
      practical_recovery_refused: invSdProxy < minProxyFloor
    });
  }

  // Stratum 5: Explicitly separates Deliberate Truncated-Estimator Substitution Error from True Algebraic Nullspace!
  const cParallel = wDecomp ? wDecomp.c_parallel : l2Decomp.c_parallel;
  const cDropped = wDecomp ? wDecomp.c_perp : l2Decomp.c_perp;
  const cDroppedNorm = safeNorm2(cDropped);
  const substitutionMechanism = exactOutsideQ
    ? 'ALGEBRAIC_NULLSPACE_EXPOSURE_NO_UNBIASED_ESTIMATOR'
    : (whitenedNumericalEclipse
      ? 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION'
      : 'NONE_EXACT_CLAIM_RETAINED');
  const stratum5 = Object.freeze({
    substitution_mechanism: substitutionMechanism,
    original_claim: claimVector.slice(),
    float64_retained_projection_c_parallel: cParallel,
    float64_dropped_component: cDropped,
    float64_dropped_component_norm: cDroppedNorm,
    truncated_estimator_worst_case_error_if_substituted: cDroppedNorm > relTol * cNorm
      ? encodeMathScalar(Infinity, {
        reason: whitenedNumericalEclipse
          ? 'Unbounded bias introduced ONLY if caller deliberately substitutes the float64 rank-truncated estimator (dropping the eclipsed direction); NOT an algebraic nullspace of M.'
          : 'Unbounded bias under omitted nullspace component.'
      })
      : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'No singular direction truncated in float64.' }),
    cannot_substitute_for_exact_claim_guarantee: true
  });

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    latent_dimension: claimVector.length,
    claim_vector: claimVector.slice(),
    claim_norm: cNorm,
    stratum_1_exact_algebraic_Q: stratum1,
    stratum_2_numerical_retention: stratum2,
    stratum_3_exact_claim_practical_estimability: stratum3,
    stratum_5_substituted_or_truncated_estimator: stratum5
  });
}

// =========================================================================
// 2. XC-03 Shared Candidate-Pool Qualification & Typed Scalar Contract
// =========================================================================
export function qualifyCandidatePoolV6(M0, candidateRows, candidateLabels = null, covOrNull = null) {
  if (!Array.isArray(M0) || M0.length === 0 || !Array.isArray(M0[0]) || M0[0].length === 0 ||
    M0.some((r) => !Array.isArray(r) || r.length !== M0[0].length || r.some((v) => typeof v !== 'number' || !Number.isFinite(v)))) {
    return Object.freeze({ pool_status: 'INVALID_CANDIDATE_FAMILY', reason: 'M0 must be non-empty finite rectangular matrix', qualified_indices: [], partial_indices: [], candidate_audits: [] });
  }
  const d = M0[0].length;
  if (!Array.isArray(candidateRows)) {
    return Object.freeze({ pool_status: 'INVALID_CANDIDATE_FAMILY', reason: 'candidateRows must be an array', qualified_indices: [], partial_indices: [], candidate_audits: [] });
  }
  if (candidateRows.length === 0) {
    return Object.freeze({ pool_status: 'EMPTY_CANDIDATE_POOL', reason: 'Candidate pool is empty', qualified_indices: [], partial_indices: [], candidate_audits: [] });
  }
  for (let i = 0; i < candidateRows.length; i++) {
    const row = candidateRows[i];
    if (!Array.isArray(row) || row.length !== d || row.some((v) => typeof v !== 'number' || !Number.isFinite(v))) {
      return Object.freeze({ pool_status: 'INVALID_CANDIDATE_FAMILY', reason: `Candidate ${i} malformed or dimension mismatch`, qualified_indices: [], partial_indices: [], candidate_audits: [] });
    }
  }
  if (covOrNull !== null) {
    const cv = validateCovarianceShared(covOrNull, M0.length + 1, { requireStrictlyPositiveDefinite: true });
    if (!cv.valid) {
      return Object.freeze({ pool_status: 'UNAVAILABLE_COVARIANCE_OR_MODEL', reason: cv.code, covariance_validation: cv, qualified_indices: [], partial_indices: [], candidate_audits: [] });
    }
  }

  const baseRank = computeScaleSafeSvdV6(M0).rank;
  const candidateAudits = [];
  const qualifiedIndices = [];
  const partialIndices = [];
  for (let i = 0; i < candidateRows.length; i++) {
    const Maug = [...M0, candidateRows[i]];
    const eff = covOrNull ? whitenMatrixAndVector(Maug, null, covOrNull).whitenedM : Maug;
    const svd = computeScaleSafeSvdV6(eff);
    let status;
    if (svd.rank === d) { status = 'QUALIFIED_FULL_RANK'; qualifiedIndices.push(i); }
    else if (svd.rank > baseRank) { status = 'PARTIAL_RANK_LIFT_ONLY'; partialIndices.push(i); }
    else { status = 'REDUNDANT_ZERO_RANK_LIFT'; }
    candidateAudits.push(Object.freeze({
      index: i,
      label: (Array.isArray(candidateLabels) && candidateLabels[i]) ? candidateLabels[i] : `candidate_${i}`,
      qualification_status: status,
      baseline_rank: baseRank,
      rank_achieved: svd.rank,
      latent_dimension: d,
      kappa_eff: encodeMathScalar(svd.kappa_eff),
      sigma_min_nonzero: svd.sigma_min_nonzero
    }));
  }

  const poolStatus = qualifiedIndices.length > 0
    ? 'QUALIFIED_FULL_RANK_CANDIDATE'
    : (partialIndices.length > 0 ? 'PARTIAL_RANK_LIFT_ONLY' : 'EXHAUSTED_NO_QUALIFIED_CANDIDATE');

  return Object.freeze({
    pool_status: poolStatus,
    baseline_rank: baseRank,
    latent_dimension: d,
    qualified_indices: qualifiedIndices,
    partial_indices: partialIndices,
    candidate_audits: candidateAudits
  });
}

export function selectBestCandidateV6(M0, candidateRows, covOrNull = null, candidateLabels = null) {
  const qual = qualifyCandidatePoolV6(M0, candidateRows, candidateLabels, covOrNull);
  if (qual.pool_status !== 'QUALIFIED_FULL_RANK_CANDIDATE') {
    let bestPartial = null;
    if (qual.pool_status === 'PARTIAL_RANK_LIFT_ONLY') {
      bestPartial = [...qual.partial_indices]
        .map((i) => qual.candidate_audits[i])
        .sort((a, b) => (b.rank_achieved - a.rank_achieved) || (decodeMathScalar(a.kappa_eff).jsValue - decodeMathScalar(b.kappa_eff).jsValue))[0];
    }
    return Object.freeze({
      status: qual.pool_status,
      index: bestPartial ? bestPartial.index : null,
      qualified: false,
      achieves_full_rank: false,
      kappa_eff: bestPartial ? bestPartial.kappa_eff : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: qual.pool_status }),
      pool_qualification: qual
    });
  }
  const best = [...qual.qualified_indices]
    .map((i) => qual.candidate_audits[i])
    .sort((a, b) => {
      const ka = decodeMathScalar(a.kappa_eff).jsValue, kb = decodeMathScalar(b.kappa_eff).jsValue;
      return (Math.abs(ka - kb) > 1e-12 ? ka - kb : b.sigma_min_nonzero - a.sigma_min_nonzero);
    })[0];
  return Object.freeze({
    status: 'QUALIFIED_FULL_RANK_CANDIDATE',
    index: best.index,
    label: best.label,
    qualified: true,
    achieves_full_rank: true,
    rank_achieved: best.rank_achieved,
    kappa_eff: best.kappa_eff,
    pool_qualification: qual
  });
}

export function computeExactGlsTraceMseV6(M, assumedCov, trueCov) {
  const svd = computeScaleSafeSvdV6(M);
  const d = M[0].length;
  if (svd.rank < d) return Infinity;
  const invAss = invertMatrixFloat(assumedCov);
  if (!invAss) return Infinity;
  const Mt = transpose(M);
  const MtW = matMul(Mt, invAss);
  const infoInv = invertMatrixFloat(matMul(MtW, M));
  if (!infoInv) return Infinity;
  const K = matMul(infoInv, MtW);
  const KSigKt = matMul(matMul(K, trueCov), transpose(K));
  let tr = 0;
  for (let i = 0; i < d; i++) tr += KSigKt[i][i];
  return tr;
}

export function buildEquicorrelatedCovV6(m, rho, variance = 1) {
  return Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? variance : rho * variance)));
}

/**
 * XC-03 Remediated Robust Selection Policy Evaluator v0.6.
 * Enforces shared qualifyCandidatePoolV6 and 100% lossless typed mathematical scalars.
 * Unqualified/exhausted/empty/invalid/partial/unavailable pools NEVER select a minimax/oracle pick!
 */
export function evaluateRobustSelectionPoliciesV6({
  M0 = [[1, 0]],
  candidateRows = [[1, 1], [0, 1], [-1, 1]],
  candidateLabels = null,
  rhoGrid = Array.from({ length: 19 }, (_, i) => Number((-0.9 + 0.1 * i).toFixed(2))),
  marginalVariances = null,
  abstainRegretMargin = null
}) {
  const poolQual = qualifyCandidatePoolV6(M0, candidateRows, candidateLabels, null);
  const m = Array.isArray(M0) ? M0.length + 1 : 0;
  const labels = poolQual.candidate_audits.map((a) => a.label);

  if (poolQual.pool_status === 'EMPTY_CANDIDATE_POOL' || poolQual.pool_status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      pool_status: poolQual.pool_status,
      decision_status: `REFUSE_${poolQual.pool_status}`,
      policy_action_admissible: false,
      refused_due_to_unqualified_pool: true,
      abstain_under_ambiguity: false,
      abstain_or_refuse_triggered: true,
      rho_grid: Array.isArray(rhoGrid) ? rhoGrid.slice() : [],
      candidate_profiles: [],
      minimax_risk_pick: null,
      minimax_regret_pick: null,
      oracle_schedule: []
    });
  }

  if (!Array.isArray(rhoGrid) || rhoGrid.length === 0) {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      pool_status: 'UNAVAILABLE_COVARIANCE_OR_MODEL',
      decision_status: 'REFUSE_UNAVAILABLE_COVARIANCE_GRID',
      policy_action_admissible: false,
      refused_due_to_unqualified_pool: true,
      abstain_under_ambiguity: false,
      abstain_or_refuse_triggered: true,
      rho_grid: [],
      candidate_profiles: [],
      minimax_risk_pick: null,
      minimax_regret_pick: null,
      oracle_schedule: []
    });
  }

  const vars = Array.isArray(marginalVariances) ? marginalVariances : new Array(m).fill(1);
  const covByRho = [];
  for (const rho of rhoGrid) {
    const cov = Array.from({ length: m }, (_, i) =>
      Array.from({ length: m }, (_, j) =>
        i === j ? (vars[i] ?? 1) : rho * Math.sqrt((vars[i] ?? 1) * (vars[j] ?? 1))
      )
    );
    const val = validateCovarianceShared(cov, m, { requireStrictlyPositiveDefinite: true });
    if (!val.valid) {
      return Object.freeze({
        schema: EXPLORATORY_V06_SCHEMA,
        pool_status: 'UNAVAILABLE_COVARIANCE_OR_MODEL',
        decision_status: 'REFUSE_INVALID_COVARIANCE_SCENARIO',
        invalid_rho: rho,
        covariance_validation: val,
        policy_action_admissible: false,
        refused_due_to_unqualified_pool: true,
        abstain_under_ambiguity: false,
        abstain_or_refuse_triggered: true,
        rho_grid: rhoGrid.slice(),
        candidate_profiles: [],
        minimax_risk_pick: null,
        minimax_regret_pick: null,
        oracle_schedule: []
      });
    }
    covByRho.push({ rho, cov });
  }

  const identityM = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));
  const qualifiedSet = new Set(poolQual.qualified_indices);

  // Compute per-candidate exact RMSE across rhoGrid ONLY for qualified full-rank candidates
  const perCandidateRisks = candidateRows.map((row, cIdx) => {
    const isQual = qualifiedSet.has(cIdx);
    const M = [...M0, row];
    const perRho = covByRho.map(({ rho, cov }) => {
      if (!isQual) return { rho, mse: Infinity, rmse: Infinity, mseOls: Infinity, rmseOls: Infinity };
      const mse = computeExactGlsTraceMseV6(M, cov, cov);
      const mseOls = computeExactGlsTraceMseV6(M, identityM, cov);
      return { rho, mse, rmse: Math.sqrt(mse), mseOls, rmseOls: Math.sqrt(mseOls) };
    });
    return { index: cIdx, label: labels[cIdx], qualified: isQual, qualification_status: poolQual.candidate_audits[cIdx].qualification_status, perRho };
  });

  // Oracle schedule ONLY over qualified full-rank candidates (NEVER defaults to index 0!)
  const oracleSchedule = covByRho.map(({ rho }, rIdx) => {
    let bestIdx = null, bestRmse = Infinity;
    for (const cIdx of poolQual.qualified_indices) {
      const val = perCandidateRisks[cIdx].perRho[rIdx].rmse;
      if (Number.isFinite(val) && val < bestRmse) { bestRmse = val; bestIdx = cIdx; }
    }
    return Object.freeze({
      rho,
      qualified: bestIdx !== null,
      bestIdx,
      bestLabel: bestIdx !== null ? labels[bestIdx] : null,
      oracle_rmse: bestIdx !== null
        ? encodeMathScalar(Number(bestRmse.toFixed(6)))
        : encodeMathScalar(Infinity, { reason: `No full-rank candidate available at rho=${rho}` })
    });
  });

  const hasAnyQualified = poolQual.qualified_indices.length > 0;

  const candidateProfiles = perCandidateRisks.map((cand) => {
    if (!cand.qualified) {
      return Object.freeze({
        index: cand.index,
        label: cand.label,
        qualification_status: cand.qualification_status,
        qualified_for_policy_selection: false,
        worst_case_true_cov_rmse: encodeMathScalar(Infinity, { reason: `Unqualified candidate (${cand.qualification_status}): rank-deficient full-state risk is unbounded.` }),
        worst_case_rmse_regret_matched_gls: encodeMathScalar(null, {
          kind: hasAnyQualified ? 'UNBOUNDED_POSITIVE_INFINITY' : 'MATHEMATICALLY_UNDEFINED',
          reason: hasAnyQualified ? 'Unbounded risk against finite qualified oracle.' : 'No finite qualified oracle exists in exhausted/partial pool.'
        }),
        worst_case_rmse_regret_ols: encodeMathScalar(null, {
          kind: hasAnyQualified ? 'UNBOUNDED_POSITIVE_INFINITY' : 'MATHEMATICALLY_UNDEFINED',
          reason: hasAnyQualified ? 'Unbounded OLS risk against finite qualified oracle.' : 'No finite qualified oracle exists in exhausted/partial pool.'
        })
      });
    }
    const maxRmse = Math.max(...cand.perRho.map((p) => p.rmse));
    const maxRegretGls = Math.max(...cand.perRho.map((p, rIdx) => p.rmse - decodeMathScalar(oracleSchedule[rIdx].oracle_rmse).jsValue));
    const maxRegretOls = Math.max(...cand.perRho.map((p, rIdx) => p.rmseOls - decodeMathScalar(oracleSchedule[rIdx].oracle_rmse).jsValue));
    return Object.freeze({
      index: cand.index,
      label: cand.label,
      qualification_status: cand.qualification_status,
      qualified_for_policy_selection: true,
      worst_case_true_cov_rmse: encodeMathScalar(Number(maxRmse.toFixed(6))),
      worst_case_rmse_regret_matched_gls: encodeMathScalar(Number(maxRegretGls.toFixed(6))),
      worst_case_rmse_regret_ols: encodeMathScalar(Number(maxRegretOls.toFixed(6)))
    });
  });

  if (!hasAnyQualified) {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      pool_status: poolQual.pool_status,
      decision_status: poolQual.pool_status === 'PARTIAL_RANK_LIFT_ONLY'
        ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK'
        : 'REFUSE_EXHAUSTED_CANDIDATE_POOL',
      policy_action_admissible: false,
      refused_due_to_unqualified_pool: true,
      abstain_under_ambiguity: false,
      abstain_or_refuse_triggered: true,
      rho_grid: rhoGrid.slice(),
      candidate_profiles: candidateProfiles,
      minimax_risk_pick: null,
      minimax_regret_pick: null,
      oracle_schedule: oracleSchedule
    });
  }

  const qualProfiles = candidateProfiles.filter((c) => c.qualified_for_policy_selection);
  const minimaxRiskPick = [...qualProfiles].sort((a, b) => decodeMathScalar(a.worst_case_true_cov_rmse).jsValue - decodeMathScalar(b.worst_case_true_cov_rmse).jsValue)[0];
  const minimaxRegretPick = [...qualProfiles].sort((a, b) => decodeMathScalar(a.worst_case_rmse_regret_matched_gls).jsValue - decodeMathScalar(b.worst_case_rmse_regret_matched_gls).jsValue)[0];
  const abstainAmbiguous = abstainRegretMargin !== null && decodeMathScalar(minimaxRegretPick.worst_case_rmse_regret_matched_gls).jsValue > abstainRegretMargin;

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    pool_status: 'QUALIFIED_FULL_RANK_CANDIDATE',
    decision_status: abstainAmbiguous ? 'ABSTAIN_AMBIGUOUS_COVARIANCE' : 'SELECT_QUALIFIED_POLICY',
    policy_action_admissible: !abstainAmbiguous,
    refused_due_to_unqualified_pool: false,
    abstain_under_ambiguity: abstainAmbiguous,
    abstain_or_refuse_triggered: abstainAmbiguous,
    rho_grid: rhoGrid.slice(),
    candidate_profiles: candidateProfiles,
    minimax_risk_pick: minimaxRiskPick,
    minimax_regret_pick: minimaxRegretPick,
    oracle_schedule: oracleSchedule
  });
}

/**
 * Shared-contract Oracle / Single-Cell Evaluator v0.6.
 * Routes unweighted, assumed-covariance, and oracle-covariance selections through shared
 * qualifyCandidatePoolV6 + selectBestCandidateV6 with 100% lossless typed mathematical scalars.
 */
export function evaluateOracleCellV6({
  M0,
  candidateRows,
  candidateLabels = null,
  trueCov,
  assumedCov
}) {
  const preQual = qualifyCandidatePoolV6(M0, candidateRows, candidateLabels, null);
  if (preQual.pool_status === 'EMPTY_CANDIDATE_POOL' || preQual.pool_status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      valid: false,
      qualified_full_rank: false,
      pool_status: preQual.pool_status,
      decision_status: `REFUSE_${preQual.pool_status}`,
      picks: Object.freeze({ unweighted: null, assumed_cov: null, oracle_cov: null }),
      exact_rmse: Object.freeze({
        unweighted_ols: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: preQual.pool_status }),
        assumed_gls: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: preQual.pool_status }),
        oracle_gls: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: preQual.pool_status })
      })
    });
  }
  const m = M0.length + 1;
  const trueVal = validateCovarianceShared(trueCov, m, { requireStrictlyPositiveDefinite: true });
  const assVal = validateCovarianceShared(assumedCov, m, { requireStrictlyPositiveDefinite: true });
  if (!trueVal.valid || !assVal.valid) {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      valid: false,
      qualified_full_rank: false,
      pool_status: 'UNAVAILABLE_COVARIANCE_OR_MODEL',
      decision_status: 'REFUSE_INVALID_COVARIANCE',
      true_cov_code: trueVal.code,
      assumed_cov_code: assVal.code,
      picks: Object.freeze({ unweighted: null, assumed_cov: null, oracle_cov: null }),
      exact_rmse: Object.freeze({
        unweighted_ols: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'INVALID_COVARIANCE' }),
        assumed_gls: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'INVALID_COVARIANCE' }),
        oracle_gls: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'INVALID_COVARIANCE' })
      })
    });
  }

  const pickUnw = selectBestCandidateV6(M0, candidateRows, null, candidateLabels);
  const pickAss = selectBestCandidateV6(M0, candidateRows, assumedCov, candidateLabels);
  const pickOra = selectBestCandidateV6(M0, candidateRows, trueCov, candidateLabels);
  if (!pickUnw.qualified || !pickAss.qualified || !pickOra.qualified) {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      valid: true,
      qualified_full_rank: false,
      pool_status: preQual.pool_status,
      decision_status: preQual.pool_status === 'PARTIAL_RANK_LIFT_ONLY'
        ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK'
        : 'REFUSE_EXHAUSTED_CANDIDATE_POOL',
      picks: Object.freeze({ unweighted: pickUnw, assumed_cov: pickAss, oracle_cov: pickOra }),
      exact_rmse: Object.freeze({
        unweighted_ols: encodeMathScalar(Infinity, { reason: preQual.pool_status }),
        assumed_gls: encodeMathScalar(Infinity, { reason: preQual.pool_status }),
        oracle_gls: encodeMathScalar(Infinity, { reason: preQual.pool_status })
      })
    });
  }

  const idM = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));
  const rmseUnwOls = Math.sqrt(computeExactGlsTraceMseV6([...M0, candidateRows[pickUnw.index]], idM, trueCov));
  const rmseAssGls = Math.sqrt(computeExactGlsTraceMseV6([...M0, candidateRows[pickAss.index]], assumedCov, trueCov));
  const rmseOraGls = Math.sqrt(computeExactGlsTraceMseV6([...M0, candidateRows[pickOra.index]], trueCov, trueCov));

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    valid: true,
    qualified_full_rank: true,
    pool_status: 'QUALIFIED_FULL_RANK_CANDIDATE',
    decision_status: 'SELECT_QUALIFIED_ORACLE_CELL',
    picks: Object.freeze({ unweighted: pickUnw, assumed_cov: pickAss, oracle_cov: pickOra }),
    exact_rmse: Object.freeze({
      unweighted_ols: encodeMathScalar(Number(rmseUnwOls.toFixed(6))),
      assumed_gls: encodeMathScalar(Number(rmseAssGls.toFixed(6))),
      oracle_gls: encodeMathScalar(Number(rmseOraGls.toFixed(6)))
    })
  });
}

/**
 * Shared-contract Sequential Trajectory Search v0.6.
 * Enforces qualifyCandidatePoolV6 input/step screening and 100% lossless typed mathematical scalars.
 * Never outputs raw Infinity/NaN and never silently selects an unqualified/exhausted trajectory.
 */
export function searchSequentialTrajectoriesV6(M0, candidateSpecs, opts = {}) {
  const horizon = opts.horizon ?? 3;
  const maxBudget = opts.budget ?? Infinity;
  const maxStepKappaCeiling = opts.max_intermediate_kappa_ceiling ?? Infinity;
  const uncertaintyStopVarianceThreshold = opts.stop_if_trace_cov_below ?? null;

  if (!Array.isArray(candidateSpecs)) {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      pool_status: 'INVALID_CANDIDATE_FAMILY',
      decision_status: 'REFUSE_INVALID_CANDIDATE_FAMILY',
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
      rolling_horizon_comparison: Object.freeze({}),
      non_scalar_pareto_frontier: [],
      all_valid_trajectories: []
    });
  }
  if (candidateSpecs.length > 14) throw new RangeError('Bounded cap: max 14 candidates');
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 4) throw new RangeError('Bounded cap: horizon in 1..4');

  const rawRows = candidateSpecs.map((s) => (s && Array.isArray(s.probe) ? s.probe : null));
  const rawLabels = candidateSpecs.map((s, i) => (s && s.id ? String(s.id) : `cand_${i}`));
  const step1Qual = qualifyCandidatePoolV6(M0, rawRows, rawLabels, null);
  if (step1Qual.pool_status === 'EMPTY_CANDIDATE_POOL' || step1Qual.pool_status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      schema: EXPLORATORY_V06_SCHEMA,
      pool_status: step1Qual.pool_status,
      decision_status: `REFUSE_${step1Qual.pool_status}`,
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
      rolling_horizon_comparison: Object.freeze({}),
      non_scalar_pareto_frontier: [],
      all_valid_trajectories: []
    });
  }

  const d = M0[0].length;
  const baseRank = step1Qual.baseline_rank;

  function isEligible(spec, chosenSpecs, spentCost) {
    if (spentCost + (spec.cost ?? 1) > maxBudget) return false;
    const activeGroups = new Set(chosenSpecs.map((s) => s.group).filter(Boolean));
    if (spec.requires_group && !activeGroups.has(spec.requires_group)) return false;
    if (spec.requires_id && !chosenSpecs.some((s) => s.id === spec.requires_id)) return false;
    if (spec.blocks_group && activeGroups.has(spec.blocks_group)) return false;
    if (spec.group && activeGroups.size > 0 && !activeGroups.has(spec.group)) return false;
    return true;
  }

  function traceCovIfFullRank(M) {
    const svd = computeScaleSafeSvdV6(M);
    if (svd.rank < d) return Infinity;
    return svd.singular_values.reduce((s, sv) => s + 1 / (sv * sv), 0);
  }

  const validTrajectories = [];
  function dfs(curM, chosenIdx, chosenSpecs, stepStats, spentCost) {
    const curTrace = traceCovIfFullRank(curM);
    const stoppedEarly = chosenSpecs.length > 0 &&
      uncertaintyStopVarianceThreshold !== null &&
      curTrace <= uncertaintyStopVarianceThreshold;

    if (chosenSpecs.length === horizon || stoppedEarly) {
      const finalSvd = computeScaleSafeSvdV6(curM);
      const kappas = stepStats.map((s) => s.kappa_eff);
      const maxK = kappas.length ? Math.max(...kappas) : Infinity;
      validTrajectories.push(Object.freeze({
        sequence: chosenSpecs.map((s) => s.id),
        steps_executed: chosenSpecs.length,
        stopped_early_on_uncertainty_target: stoppedEarly && chosenSpecs.length < horizon,
        total_cost: spentCost,
        terminal_rank: finalSvd.rank,
        achieves_full_rank: finalSvd.rank === d,
        achieves_rank_lift: finalSvd.rank > baseRank,
        terminal_kappa_eff: Number.isFinite(finalSvd.kappa_eff)
          ? encodeMathScalar(Number(finalSvd.kappa_eff.toFixed(6)))
          : encodeMathScalar(finalSvd.kappa_eff),
        max_intermediate_kappa_eff: Number.isFinite(maxK)
          ? encodeMathScalar(Number(maxK.toFixed(6)))
          : encodeMathScalar(maxK),
        kappa_trajectory: kappas.map((v) => Number.isFinite(v) ? encodeMathScalar(Number(v.toFixed(6))) : encodeMathScalar(v)),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_trace_cov: Number.isFinite(curTrace) ? encodeMathScalar(Number(curTrace.toFixed(6))) : encodeMathScalar(curTrace)
      }));
      return;
    }

    let expanded = false;
    for (let i = 0; i < candidateSpecs.length; i++) {
      if (chosenIdx.includes(i)) continue;
      const spec = candidateSpecs[i];
      if (!isEligible(spec, chosenSpecs, spentCost)) continue;
      const nextM = [...curM, spec.probe];
      const nextSvd = computeScaleSafeSvdV6(nextM);
      if (nextSvd.kappa_eff > maxStepKappaCeiling) continue;
      expanded = true;
      dfs(
        nextM,
        [...chosenIdx, i],
        [...chosenSpecs, spec],
        [...stepStats, { rank: nextSvd.rank, kappa_eff: nextSvd.kappa_eff }],
        spentCost + (spec.cost ?? 1)
      );
    }
    if (!expanded && chosenSpecs.length > 0 && chosenSpecs.length < horizon) {
      const finalSvd = computeScaleSafeSvdV6(curM);
      const kappas = stepStats.map((s) => s.kappa_eff);
      const maxK = kappas.length ? Math.max(...kappas) : Infinity;
      validTrajectories.push(Object.freeze({
        sequence: chosenSpecs.map((s) => s.id),
        steps_executed: chosenSpecs.length,
        stopped_early_on_budget_or_constraint: true,
        total_cost: spentCost,
        terminal_rank: finalSvd.rank,
        achieves_full_rank: finalSvd.rank === d,
        achieves_rank_lift: finalSvd.rank > baseRank,
        terminal_kappa_eff: Number.isFinite(finalSvd.kappa_eff)
          ? encodeMathScalar(Number(finalSvd.kappa_eff.toFixed(6)))
          : encodeMathScalar(finalSvd.kappa_eff),
        max_intermediate_kappa_eff: Number.isFinite(maxK)
          ? encodeMathScalar(Number(maxK.toFixed(6)))
          : encodeMathScalar(maxK),
        kappa_trajectory: kappas.map((v) => Number.isFinite(v) ? encodeMathScalar(Number(v.toFixed(6))) : encodeMathScalar(v)),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_trace_cov: Number.isFinite(curTrace) ? encodeMathScalar(Number(curTrace.toFixed(6))) : encodeMathScalar(curTrace)
      }));
    }
  }
  dfs(M0, [], [], [], 0);

  const anyFullRank = validTrajectories.some((t) => t.achieves_full_rank);
  const anyRankLift = validTrajectories.some((t) => t.achieves_rank_lift);
  const terminalPoolStatus = validTrajectories.length === 0
    ? 'NO_ADMISSIBLE_TRAJECTORY_UNDER_CONSTRAINTS'
    : (anyFullRank
      ? 'QUALIFIED_FULL_RANK_CANDIDATE'
      : (anyRankLift ? 'PARTIAL_RANK_LIFT_ONLY' : 'EXHAUSTED_NO_QUALIFIED_CANDIDATE'));

  const decisionStatus = terminalPoolStatus === 'QUALIFIED_FULL_RANK_CANDIDATE'
    ? 'SELECT_QUALIFIED_TRAJECTORY_FRONTIER'
    : (terminalPoolStatus === 'PARTIAL_RANK_LIFT_ONLY'
      ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK'
      : (terminalPoolStatus === 'EXHAUSTED_NO_QUALIFIED_CANDIDATE'
        ? 'REFUSE_EXHAUSTED_CANDIDATE_POOL'
        : `REFUSE_${terminalPoolStatus}`));

  // Pareto frontier ONLY over qualified full-rank trajectories (never promotes exhausted/unqualified paths!)
  const qualifiedTrajs = validTrajectories.filter((t) => t.achieves_full_rank);
  const kVal = (sc) => decodeMathScalar(sc).jsValue;
  const paretoFrontier = qualifiedTrajs.filter((s) =>
    !qualifiedTrajs.some((o) =>
      o !== s &&
      kVal(o.terminal_kappa_eff) <= kVal(s.terminal_kappa_eff) + 1e-9 &&
      kVal(o.max_intermediate_kappa_eff) <= kVal(s.max_intermediate_kappa_eff) + 1e-9 &&
      o.total_cost <= s.total_cost + 1e-9 &&
      (kVal(o.terminal_kappa_eff) < kVal(s.terminal_kappa_eff) - 1e-9 ||
        kVal(o.max_intermediate_kappa_eff) < kVal(s.max_intermediate_kappa_eff) - 1e-9 ||
        o.total_cost < s.total_cost - 1e-9)
    )
  ).sort((a, b) => kVal(a.terminal_kappa_eff) - kVal(b.terminal_kappa_eff));

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    pool_status: terminalPoolStatus,
    decision_status: decisionStatus,
    qualified_full_rank_trajectory_found: anyFullRank,
    valid_trajectory_count: validTrajectories.length,
    non_scalar_pareto_frontier: paretoFrontier,
    all_valid_trajectories: validTrajectories
  });
}

// =========================================================================
// 3. Section III Primitives — Information vs Conditioning & Overdetermined Minimax
// =========================================================================
export function analyzeInformationVsConditioningStepV6(M0, newRow, jointTrueCovOrNull = null, opts = {}) {
  const m0 = M0.length, n = M0[0].length;
  const M1 = [...M0, newRow];
  const cov0 = jointTrueCovOrNull
    ? jointTrueCovOrNull.slice(0, m0).map((r) => r.slice(0, m0))
    : Array.from({ length: m0 }, (_, i) => Array.from({ length: m0 }, (_, j) => (i === j ? 1 : 0)));
  const cov1 = jointTrueCovOrNull || Array.from({ length: m0 + 1 }, (_, i) => Array.from({ length: m0 + 1 }, (_, j) => (i === j ? 1 : 0)));
  const id0 = Array.from({ length: m0 }, (_, i) => Array.from({ length: m0 }, (_, j) => (i === j ? 1 : 0)));
  const id1 = Array.from({ length: m0 + 1 }, (_, i) => Array.from({ length: m0 + 1 }, (_, j) => (i === j ? 1 : 0)));

  const wh0 = whitenMatrixAndVector(M0, null, cov0);
  const wh1 = whitenMatrixAndVector(M1, null, cov1);
  if (!wh0.ok || !wh1.ok) {
    return Object.freeze({ valid: false, reason: 'INVALID_JOINT_COVARIANCE' });
  }
  const svd0 = computeScaleSafeSvdV6(wh0.whitenedM);
  const svd1 = computeScaleSafeSvdV6(wh1.whitenedM);

  // Fisher matrices J = M^T Sigma^{-1} M = (L^{-1}M)^T (L^{-1}M)
  const J0 = matMul(transpose(wh0.whitenedM), wh0.whitenedM);
  const J1 = matMul(transpose(wh1.whitenedM), wh1.whitenedM);
  const deltaJ = J1.map((row, i) => row.map((v, j) => v - J0[i][j]));
  const deltaJEigs = jacobiSymEigenvalues(deltaJ).eigenvalues;
  const loewnerPsdVerified = Math.min(...deltaJEigs) >= -1e-9 * Math.max(1, Math.max(...deltaJEigs.map(Math.abs)));

  const glsMse0 = computeExactGlsTraceMseV6(M0, cov0, cov0);
  const glsMse1 = computeExactGlsTraceMseV6(M1, cov1, cov1);
  const olsTrueMse0 = computeExactGlsTraceMseV6(M0, id0, cov0);
  const olsTrueMse1 = computeExactGlsTraceMseV6(M1, id1, cov1);

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    valid: true,
    noise_regime: jointTrueCovOrNull ? 'DECLARED_CORRELATED_OR_HETEROSCEDASTIC_SPD' : 'INDEPENDENT_UNIT_ISOTROPIC',
    before: Object.freeze({
      rows: m0, rank: svd0.rank, nullity: svd0.nullity, residual_df: m0 - svd0.rank,
      kappa_eff: encodeMathScalar(svd0.kappa_eff),
      exact_gls_total_mse: encodeMathScalar(glsMse0),
      ols_true_total_mse: encodeMathScalar(olsTrueMse0)
    }),
    after: Object.freeze({
      rows: m0 + 1, rank: svd1.rank, nullity: svd1.nullity, residual_df: (m0 + 1) - svd1.rank,
      kappa_eff: encodeMathScalar(svd1.kappa_eff),
      exact_gls_total_mse: encodeMathScalar(glsMse1),
      ols_true_total_mse: encodeMathScalar(olsTrueMse1)
    }),
    fisher_loewner_update: Object.freeze({
      delta_J_eigenvalues: deltaJEigs.map((e) => Number(e.toFixed(10))),
      loewner_psd_update_verified: loewnerPsdVerified,
      strict_information_increase: Math.max(...deltaJEigs) > 1e-12
    }),
    phenomena_flags: Object.freeze({
      rank_increased: svd1.rank > svd0.rank,
      residual_df_increased: ((m0 + 1) - svd1.rank) > (m0 - svd0.rank),
      exact_gls_variance_decreased: Number.isFinite(glsMse0) && Number.isFinite(glsMse1) && glsMse1 < glsMse0 - 1e-12,
      effective_conditioning_worsened: Number.isFinite(svd0.kappa_eff) && Number.isFinite(svd1.kappa_eff) && svd1.kappa_eff > svd0.kappa_eff * (1 + 1e-9),
      ols_violated_monotonicity_under_correlated_or_heteroscedastic_noise: Number.isFinite(olsTrueMse0) && Number.isFinite(olsTrueMse1) && olsTrueMse1 > olsTrueMse0 * (1 + 1e-9)
    })
  });
}

export function evaluateOverdeterminedMinimaxFormulationsV6({
  M0,
  candidateRows,
  candidateLabels,
  trueCovScenarios,
  fixedWeightPolicies
}) {
  const poolQual = qualifyCandidatePoolV6(M0, candidateRows, candidateLabels, null);
  if (poolQual.pool_status !== 'QUALIFIED_FULL_RANK_CANDIDATE') {
    return Object.freeze({ valid: false, pool_status: poolQual.pool_status });
  }
  const m = M0.length + 1;
  const idM = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));

  // Compute oracle per scenario: (a) Full Oracle (best candidate + true GLS), (b) Fixed-OLS Oracle (best candidate + OLS)
  const fullOraclePerScenario = trueCovScenarios.map((sc) => {
    let bestRmse = Infinity, bestIdx = null;
    for (const cIdx of poolQual.qualified_indices) {
      const M = [...M0, candidateRows[cIdx]];
      const rmse = Math.sqrt(computeExactGlsTraceMseV6(M, sc.cov, sc.cov));
      if (rmse < bestRmse) { bestRmse = rmse; bestIdx = cIdx; }
    }
    return { scenario: sc.id, bestIdx, bestLabel: candidateLabels[bestIdx], oracle_rmse: bestRmse };
  });

  const olsOraclePerScenario = trueCovScenarios.map((sc) => {
    let bestRmse = Infinity, bestIdx = null;
    for (const cIdx of poolQual.qualified_indices) {
      const M = [...M0, candidateRows[cIdx]];
      const rmse = Math.sqrt(computeExactGlsTraceMseV6(M, idM, sc.cov));
      if (rmse < bestRmse) { bestRmse = rmse; bestIdx = cIdx; }
    }
    return { scenario: sc.id, bestIdx, bestLabel: candidateLabels[bestIdx], oracle_rmse: bestRmse };
  });

  // 1. Fixed-OLS policy formulation
  const fixedOlsProfiles = poolQual.qualified_indices.map((cIdx) => {
    const M = [...M0, candidateRows[cIdx]];
    const rmses = trueCovScenarios.map((sc) => Math.sqrt(computeExactGlsTraceMseV6(M, idM, sc.cov)));
    const worstRisk = Math.max(...rmses);
    const worstRegretVsOlsOracle = Math.max(...rmses.map((r, s) => r - olsOraclePerScenario[s].oracle_rmse));
    const worstRegretVsFullOracle = Math.max(...rmses.map((r, s) => r - fullOraclePerScenario[s].oracle_rmse));
    return {
      candidate_index: cIdx,
      candidate_label: candidateLabels[cIdx],
      worst_case_rmse: Number(worstRisk.toFixed(6)),
      worst_regret_vs_ols_oracle: Number(worstRegretVsOlsOracle.toFixed(6)),
      worst_regret_vs_full_gls_oracle: Number(worstRegretVsFullOracle.toFixed(6))
    };
  });

  // 2. Oracle-GLS-weighted candidate selection formulation (assumes true Sigma available at estimation time)
  const oracleWeightedProfiles = poolQual.qualified_indices.map((cIdx) => {
    const M = [...M0, candidateRows[cIdx]];
    const rmses = trueCovScenarios.map((sc) => Math.sqrt(computeExactGlsTraceMseV6(M, sc.cov, sc.cov)));
    const worstRisk = Math.max(...rmses);
    const worstRegretVsFullOracle = Math.max(...rmses.map((r, s) => r - fullOraclePerScenario[s].oracle_rmse));
    return {
      candidate_index: cIdx,
      candidate_label: candidateLabels[cIdx],
      worst_case_rmse: Number(worstRisk.toFixed(6)),
      worst_regret_vs_full_gls_oracle: Number(worstRegretVsFullOracle.toFixed(6))
    };
  });

  // 3. Joint Fixed-Robust-Weight policies (candidate_c, W_policy)
  const jointFixedWeightProfiles = [];
  for (const wp of fixedWeightPolicies) {
    for (const cIdx of poolQual.qualified_indices) {
      const M = [...M0, candidateRows[cIdx]];
      const rmses = trueCovScenarios.map((sc) => Math.sqrt(computeExactGlsTraceMseV6(M, wp.assumed_cov, sc.cov)));
      jointFixedWeightProfiles.push({
        weight_policy: wp.id,
        candidate_index: cIdx,
        candidate_label: candidateLabels[cIdx],
        worst_case_rmse: Number(Math.max(...rmses).toFixed(6)),
        worst_regret_vs_full_gls_oracle: Number(Math.max(...rmses.map((r, s) => r - fullOraclePerScenario[s].oracle_rmse)).toFixed(6))
      });
    }
  }

  const bestFixedOlsRisk = [...fixedOlsProfiles].sort((a, b) => a.worst_case_rmse - b.worst_case_rmse)[0];
  const bestFixedOlsRegretVsOls = [...fixedOlsProfiles].sort((a, b) => a.worst_regret_vs_ols_oracle - b.worst_regret_vs_ols_oracle)[0];
  const bestFixedOlsRegretVsFull = [...fixedOlsProfiles].sort((a, b) => a.worst_regret_vs_full_gls_oracle - b.worst_regret_vs_full_gls_oracle)[0];
  const bestOracleGlsRisk = [...oracleWeightedProfiles].sort((a, b) => a.worst_case_rmse - b.worst_case_rmse)[0];
  const bestOracleGlsRegret = [...oracleWeightedProfiles].sort((a, b) => a.worst_regret_vs_full_gls_oracle - b.worst_regret_vs_full_gls_oracle)[0];
  const bestJointRobustRisk = [...jointFixedWeightProfiles].sort((a, b) => a.worst_case_rmse - b.worst_case_rmse)[0];
  const bestJointRobustRegret = [...jointFixedWeightProfiles].sort((a, b) => a.worst_regret_vs_full_gls_oracle - b.worst_regret_vs_full_gls_oracle)[0];

  return Object.freeze({
    schema: EXPLORATORY_V06_SCHEMA,
    valid: true,
    overdetermined_df: m - M0[0].length,
    fixed_ols_formulation: Object.freeze({
      profiles: fixedOlsProfiles,
      minimax_risk_pick: bestFixedOlsRisk,
      minimax_regret_vs_ols_oracle_pick: bestFixedOlsRegretVsOls,
      minimax_regret_vs_full_oracle_pick: bestFixedOlsRegretVsFull
    }),
    oracle_gls_weighted_formulation: Object.freeze({
      profiles: oracleWeightedProfiles,
      minimax_risk_pick: bestOracleGlsRisk,
      minimax_regret_vs_full_oracle_pick: bestOracleGlsRegret
    }),
    joint_fixed_robust_weight_formulation: Object.freeze({
      minimax_risk_pick: bestJointRobustRisk,
      minimax_regret_vs_full_oracle_pick: bestJointRobustRegret
    }),
    candidates_diverge_between_fixed_ols_and_oracle_gls:
      bestFixedOlsRisk.candidate_label !== bestOracleGlsRisk.candidate_label,
    formulations_diverge_on_risk_or_candidate:
      bestFixedOlsRisk.candidate_label !== bestOracleGlsRisk.candidate_label ||
      Math.abs(bestFixedOlsRisk.worst_case_rmse - bestOracleGlsRisk.worst_case_rmse) > 0.05 ||
      bestJointRobustRisk.weight_policy !== 'OLS_IDENTITY'
  });
}
