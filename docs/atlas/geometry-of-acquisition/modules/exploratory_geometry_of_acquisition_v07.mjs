/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.7
 * Territory (Provisional): Geometry of Acquisition — Mathematical Consolidation & Objective-Relative Admissibility
 *
 * Schema: td613.acquisition-geometry.exploratory/v0.7
 * Status: INDEPENDENT_EXPLORATORY_RESEARCH_ESTATE (Strictly outside canonical Aperture v3.3-alpha!)
 * Predecessors Preserved Untouched:
 *   v0.1 (59c70b27...), v0.2 (1937ddf9...), v0.3 (75cf0455...), v0.4 (80e2216b...),
 *   v0.5 (12118caf...), v0.6 (b8bacd58...)
 *
 * Consolidates Sections I–IV:
 *   I.   CLAIM-02 / CLAIM-03 / CLAIM-04 / CLAIM-05 Unified Five-Stratum Claim Contract (evaluateClaimRelativeV7):
 *        - Small claim coefficients NEVER bypass exact Q KKT when ANY float64 operator truncation or subthreshold SV exists.
 *        - Explicitly separates: exact algebraic membership & exposure, numerically retained vs truncated directions,
 *          claim projection magnitude, exact vs truncated-direction variance contribution, deterministic bounded-latent
 *          vs unbounded truncation bias, exact Q resolution, and computational budget refusal.
 *   II.  GEO-01 Dual-Geometry Acquisition Analyzer (analyzeInformationVsConditioningStepV7 + solveExactOperatorGeometryQ):
 *        - Preserves BOTH exact algebraic/statistical geometry over Q AND numerical float64 retained geometry side-by-side.
 *        - Separates exact rank-df conservation from float64 truncation distortion.
 *        - Renames float64 GLS routines honestly (analytical_float64_gls_*) vs exact Q BLUE variance (exact_q_blue_*).
 *   III. Bounded Interface Continuity:
 *        - Restores Stratum 4 deterministic latent-bound & probabilistic-prior approximation semantics cleanly.
 *        - Enforces finite nonnegative sequential resource costs (closing SEQ-01 negative-cost admission) unless
 *          an explicitly declared and justified signed-cost model is requested.
 *   IV.  Relational Acquisition & Objective-Relative Admissibility (qualifyCandidatePoolByObjectiveV7):
 *        - Exact Schur-complement innovation a_tilde, Fisher update Delta J, estimation leverage h_eff, and
 *          exact row-anomaly examination complementarity law: h_eff + lambda_ncp / (delta^2 / s) === 1.
 *        - Explicitly separates five acquisition objectives: FULL_STATE_RANK_COMPLETION, CLAIM_SPECIFIC_RESOLUTION,
 *          ESTIMATION_PRECISION_GAIN, MODEL_EXAMINATION_CAPACITY, and HIGHER_ORDER_RELATIONAL_ACCESS.
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V07_SCHEMA = 'td613.acquisition-geometry.exploratory/v0.7';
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
// Scale-Safe Linear Algebra & Covariance Primitives (Float64)
// =========================================================================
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
    return reject('UNSUPPORTED_COVARIANCE_MAGNITUDE', 'covariance scale outside [1e-200, 1e200]', { scale: maxAbs });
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
    return reject('NEAR_SINGULAR_NOISE_COVARIANCE', 'covariance condition number exceeds ceiling', {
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

export function computeScaleSafeSvdV7(M) {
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
      kappa_full: Infinity, kappa_eff: Infinity, rank_tolerance: 0,
      subthreshold_nonzero_singular_values: []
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
  const subthreshold = sv.filter((x) => x > 0 && x <= rankTol);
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
    rank_tolerance: rankTol,
    subthreshold_nonzero_singular_values: subthreshold
  };
}

// =========================================================================
// Exact BigInt Rational Arithmetic, Block Certifier, Exact KKT BLUE & GEO-01 Geometry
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

export function solveExactBlueVarianceQ(M, claimVector, obsCovOrNull, opts = {}) {
  const m = M.length, n = M[0].length;
  const maxKktDim = opts.exact_q_kkt_max_dim ?? 24;
  const maxBitLength = opts.exact_q_max_bit_length ?? 4096;
  const mq = M.map((r) => r.map(numberToExactQ));
  const cq = claimVector.map(numberToExactQ);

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
    exact_rank_Q: r,
    kkt_identity_verified: kktIdentityVerified,
    exact_blue_weights_Q: aQ.map(qToString),
    exact_blue_variance_Q_pair: varQ,
    exact_blue_variance_Q: qToString(varQ),
    exact_blue_variance_float: qToNumber(varQ),
    exact_blue_sd_float: qSqrtToNumber(varQ)
  });
}

/**
 * Exact BigInt Q Operator Geometry & Total BLUE Variance Solver (GEO-01 closure).
 * Resolves exact rank, exact nullity, exact residual_df, and exact total BLUE variance sum_j Var_BLUE(x_j)
 * without float64 SVD truncation! Fails closed cleanly under explicit dimension/bit budgets.
 */
export function solveExactOperatorGeometryQ(M, obsCovOrNull = null, opts = {}) {
  const m = M.length, n = M[0].length;
  const maxDim = opts.exact_q_operator_max_dim ?? opts.exact_q_kkt_max_dim ?? 24;
  const maxBitLength = opts.exact_q_max_bit_length ?? 4096;
  if (m > maxDim || n > maxDim) {
    return Object.freeze({
      resolved: false,
      status: 'COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED',
      reason: 'EXACT_OPERATOR_GEOMETRY_EXCEEDS_Q_DIMENSION_BUDGET',
      rows: m,
      latent_dimension: n,
      rank_Q: null,
      nullity_Q: null,
      residual_df_Q: null,
      exact_total_blue_variance_Q: null,
      exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'EXACT_OPERATOR_GEOMETRY_EXCEEDS_Q_DIMENSION_BUDGET' })
    });
  }
  const mq = M.map((r) => r.map(numberToExactQ));
  const rref = exactRrefAndNullspaceQ(mq, maxBitLength);
  if (rref.budgetExceeded) {
    return Object.freeze({
      resolved: false,
      status: 'COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED',
      reason: rref.reason,
      rows: m,
      latent_dimension: n,
      rank_Q: null,
      nullity_Q: null,
      residual_df_Q: null,
      exact_total_blue_variance_Q: null,
      exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: rref.reason })
    });
  }
  const rankQ = rref.rank;
  const nullityQ = n - rankQ;
  const dfQ = m - rankQ;

  if (nullityQ > 0) {
    return Object.freeze({
      resolved: true,
      status: 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED',
      rows: m,
      latent_dimension: n,
      rank_Q: rankQ,
      nullity_Q: nullityQ,
      residual_df_Q: dfQ,
      exact_coordinate_variances_Q: null,
      exact_total_blue_variance_Q: null,
      exact_total_blue_variance_float: encodeMathScalar(Infinity, { reason: `Exact Q rank ${rankQ} < latent dimension ${n}; full-state BLUE variance is algebraically unbounded.` })
    });
  }

  // Exact full rank over Q: compute exact BLUE variance for every coordinate e_j via KKT
  const coordVarStrings = [];
  const coordVarFloats = [];
  let sumVarQ = [0n, 1n];
  let allKktOk = true;
  for (let j = 0; j < n; j++) {
    const ej = Array.from({ length: n }, (_, k) => (k === j ? 1 : 0));
    const kkt = solveExactBlueVarianceQ(M, ej, obsCovOrNull, opts);
    if (!kkt.resolved) {
      return Object.freeze({
        resolved: false,
        status: 'EXACT_FULL_RANK_Q_VARIANCE_BUDGET_EXCEEDED',
        reason: kkt.reason,
        rows: m,
        latent_dimension: n,
        rank_Q: rankQ,
        nullity_Q: 0,
        residual_df_Q: dfQ,
        exact_coordinate_variances_Q: null,
        exact_total_blue_variance_Q: null,
        exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: kkt.reason })
      });
    }
    if (!kkt.kkt_identity_verified) allKktOk = false;
    coordVarStrings.push(kkt.exact_blue_variance_Q);
    coordVarFloats.push(kkt.exact_blue_variance_float);
    sumVarQ = qAdd(sumVarQ, kkt.exact_blue_variance_Q_pair);
  }

  return Object.freeze({
    resolved: true,
    status: 'EXACT_Q_FULL_RANK_FINITE_VARIANCE',
    rows: m,
    latent_dimension: n,
    rank_Q: rankQ,
    nullity_Q: 0,
    residual_df_Q: dfQ,
    all_kkt_identities_verified: allKktOk,
    exact_coordinate_variances_Q: coordVarStrings,
    exact_coordinate_variances_float: coordVarFloats.map((v) => encodeMathScalar(v)),
    exact_total_blue_variance_Q: qToString(sumVarQ),
    exact_total_blue_variance_float: encodeMathScalar(qToNumber(sumVarQ))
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
        exact_full_operator_rank_Q: null,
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

  // Tier 1B: Bipartite connected-component sparse block exact Q RREF across ALL components
  // (computing global exact operator rank when all components fit in budget!)
  const nonzeroRowsPerCol = Array.from({ length: n }, () => []);
  const nonzeroColsPerRow = Array.from({ length: m }, () => []);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    if (mq[i][j][0] !== 0n) { nonzeroColsPerRow[i].push(j); nonzeroRowsPerCol[j].push(i); }
  }
  const visitedCols = new Uint8Array(n), visitedRows = new Uint8Array(m);
  const allComponents = [];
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
    allComponents.push({ rows: compRows, cols: compCols, touchesClaim: compCols.some((c) => cq[c][0] !== 0n) });
  }

  let overBudgetActiveComp = null;
  let allComponentsRankKnown = true;
  let totalOperatorRankQ = 0;
  let activeRankSumQ = 0;

  for (const comp of allComponents) {
    if (comp.rows.length > maxActiveDim || comp.cols.length > maxActiveDim) {
      allComponentsRankKnown = false;
      if (comp.touchesClaim) overBudgetActiveComp = comp;
      continue;
    }
    const subM = comp.rows.map((r) => comp.cols.map((c) => mq[r][c]));
    const resM = exactRrefAndNullspaceQ(subM, maxBitLength);
    if (resM.budgetExceeded) {
      allComponentsRankKnown = false;
      if (comp.touchesClaim) overBudgetActiveComp = { ...comp, reason: resM.reason };
      continue;
    }
    totalOperatorRankQ += resM.rank;
    if (!comp.touchesClaim) continue;
    activeRankSumQ += resM.rank;

    const subC = comp.cols.map((c) => cq[c]);
    const resAug = exactRrefAndNullspaceQ([...subM, subC], maxBitLength);
    if (resAug.budgetExceeded) { overBudgetActiveComp = { ...comp, reason: resAug.reason }; continue; }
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
        certification_method: allComponents.length > 1 || n > 12 ? 'SPARSE_BLOCK_EXACT_Q_WITNESS' : 'DENSE_EXACT_Q_RREF',
        interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
        latent_dimension: n,
        exact_full_operator_rank_Q: allComponentsRankKnown ? totalOperatorRankQ : null,
        status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
        exact_nullspace_witness: witness,
        exact_min_nullspace_exposure_per_unit_latent: maxExposure
      });
    }
  }

  if (overBudgetActiveComp) {
    return Object.freeze({
      certified: false,
      exact_membership_certified: false,
      certification_method: 'BUDGET_REFUSAL_HONEST_UNRESOLVED',
      status: 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY',
      declared_budget: { max_active_block_dim: maxActiveDim, max_bit_length: maxBitLength },
      exact_full_operator_rank_Q: null,
      largest_unresolved_component: { rows: overBudgetActiveComp.rows.length, cols: overBudgetActiveComp.cols.length, reason: overBudgetActiveComp.reason || 'ACTIVE_COMPONENT_DIM_EXCEEDS_BUDGET' },
      exact_nullspace_witness: null,
      exact_min_nullspace_exposure_per_unit_latent: 0
    });
  }

  return Object.freeze({
    certified: true,
    exact_membership_certified: true,
    certification_method: (allComponents.some((c) => c.cols.length < n) && n > maxActiveDim) ? 'SPARSE_BLOCK_EXACT_Q_RREF' : 'DENSE_EXACT_Q_RREF',
    interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
    latent_dimension: n,
    active_component_count: allComponents.filter((c) => c.touchesClaim).length,
    certified_active_rank_sum: activeRankSumQ,
    exact_full_operator_rank_Q: allComponentsRankKnown ? totalOperatorRankQ : null,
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
// 1. CLAIM-02 / CLAIM-03 / CLAIM-04 / CLAIM-05 Unified Five-Stratum Evaluator v0.7
//    (Restores Stratum 4 Continuity & Closes Small-Coefficient Variance Eclipse!)
// =========================================================================
export function evaluateClaimRelativeV7(M, claimVector, opts = {}) {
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
  const rawSvd = computeScaleSafeSvdV7(M);
  const l2Basis = rawSvd.right_singular_vectors.slice(0, rawSvd.rank);
  const l2Decomp = decomposeClaimOnBasis(l2Basis, claimVector);

  const exactOutsideQ = stratum1.certified && stratum1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q';
  const exactEstimableQ = stratum1.certified && stratum1.status === 'EXACTLY_ESTIMABLE_OVER_Q';
  const exactUnresolvedBeyondCapacity = !stratum1.certified && stratum1.status === 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY';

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

  let wSvd = null, wDecomp = null, projStd = null, projVar = null;
  if (effM) {
    wSvd = computeScaleSafeSvdV7(effM);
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

  // Operator-level numerical truncation detection (INDEPENDENT of claim coefficient magnitude!)
  const exactOpRank = stratum1.exact_full_operator_rank_Q;
  const rawOperatorRankTruncated = (exactOpRank !== null && rawSvd.rank < exactOpRank) || rawSvd.subthreshold_nonzero_singular_values.length > 0;
  const whitenedOperatorRankTruncated = wSvd ? ((exactOpRank !== null && wSvd.rank < exactOpRank) || wSvd.subthreshold_nonzero_singular_values.length > 0) : false;
  const anyOperatorTruncation = rawOperatorRankTruncated || whitenedOperatorRankTruncated;

  const activeDecomp = wDecomp || l2Decomp;
  const l2NumericallyRetained = l2Decomp.nullspace_blind_fraction <= relTol;
  const activeNumericallyRetained = activeDecomp.nullspace_blind_fraction <= relTol;
  const cDropped = activeDecomp.c_perp;
  const cDroppedNorm = activeDecomp.c_perp_norm;
  const claimTouchesTruncatedDirection = anyOperatorTruncation && cDroppedNorm > 0;

  const smallCoeffMaskingDetected = exactOutsideQ && l2NumericallyRetained;
  const largeCoeffNumericalEclipse = exactEstimableQ && !activeNumericallyRetained;
  const smallCoeffTruncationExposure = exactEstimableQ && anyOperatorTruncation && activeNumericallyRetained && cDroppedNorm > 0;
  const unresolvedExactNumericalBlind = !stratum1.certified && !activeNumericallyRetained;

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
      exact_operator_rank_Q: exactOpRank,
      numerical_rank: rawSvd.rank,
      whitened_numerical_rank: wSvd ? wSvd.rank : null,
      truncated_direction_count_raw: exactOpRank !== null ? Math.max(0, exactOpRank - rawSvd.rank) : rawSvd.subthreshold_nonzero_singular_values.length,
      subthreshold_nonzero_singular_values: rawSvd.subthreshold_nonzero_singular_values,
      operator_numerical_truncation_detected: anyOperatorTruncation,
      sigma_max: rawSvd.sigma_max,
      sigma_min_nonzero: rawSvd.sigma_min_nonzero,
      kappa_eff: encodeMathScalar(rawSvd.kappa_eff),
      claim_projection_norm_retained: activeDecomp.c_parallel_norm,
      claim_projection_norm_truncated_or_unretained: cDroppedNorm,
      recoverable_fraction: activeDecomp.recoverable_fraction,
      nullspace_or_truncated_fraction: activeDecomp.nullspace_blind_fraction,
      within_retention_tolerance: activeNumericallyRetained
    }),
    small_coefficient_nullspace_masking_detected: smallCoeffMaskingDetected,
    large_coefficient_numerical_eclipse_detected: largeCoeffNumericalEclipse,
    small_coefficient_truncation_exposure_detected: smallCoeffTruncationExposure,
    status: smallCoeffMaskingDetected
      ? 'NUMERICALLY_RETAINED_BUT_EXACTLY_OUTSIDE_ROWSPACE_CLAIM02_MASKED'
      : (largeCoeffNumericalEclipse
        ? 'NUMERICALLY_RANK_ECLIPSED_IN_FLOAT64_DESPITE_EXACT_Q_ESTIMABILITY'
        : (smallCoeffTruncationExposure
          ? 'SMALL_COEFFICIENT_EXPOSED_TO_FLOAT64_TRUNCATED_DIRECTION_CLAIM05_HAZARD'
          : (exactUnresolvedBeyondCapacity && activeNumericallyRetained
            ? 'QUALIFIED_NUMERICAL_RETENTION_ONLY_EXACT_MEMBERSHIP_UNRESOLVED'
            : (activeNumericallyRetained ? 'NUMERICALLY_RETAINED_AT_DECLARED_TOLERANCE' : 'NUMERICALLY_OUTSIDE_OBSERVABLE_SUBSPACE'))))
  });

  const exactAlgebraicNullspaceNorm = exactEstimableQ
    ? 0
    : (exactOutsideQ
      ? Math.max(activeDecomp.c_perp_norm, stratum1.exact_min_nullspace_exposure_per_unit_latent || 0)
      : (unresolvedExactNumericalBlind ? cDroppedNorm : 0));

  // =========================================================================
  // Stratum 3: Exact-Claim Statistical Estimability & Variance Decomposition
  // CRITICAL CLAIM-05 RULE: Never promote projected float64 variance when ANY
  // operator truncation exists or claim touches a truncated direction!
  // =========================================================================
  let stratum3;
  let exactKktUsed = null;
  let omittedVarianceContrib = 0;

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
      retained_subspace_projected_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      practical_recovery_refused: true
    });
  } else if (!effM) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      exact_algebraic_nullspace_component_norm: exactAlgebraicNullspaceNorm,
      status: 'UNDECLARED_NOISE_MODEL',
      noise_model: 'UNDECLARED',
      retained_subspace_projected_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_worst_case_nullspace_error: exactOutsideQ
        ? encodeMathScalar(Infinity, { reason: 'Verified algebraic nullspace witness' })
        : (exactEstimableQ
          ? encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact Q certified zero algebraic nullspace bias' })
          : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' })),
      practical_recovery_refused: true
    });
  } else if (exactOutsideQ) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: true,
      exact_algebraic_nullspace_component_norm: exactAlgebraicNullspaceNorm,
      algebraic_nullspace_verified: true,
      status: 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      retained_subspace_projected_std: encodeMathScalar(projStd),
      retained_subspace_projected_variance: encodeMathScalar(projVar),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'True algebraic nullspace component; unbiased finite-variance BLUE does not exist.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'Exact claim algebraically non-estimable.' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(Infinity, { reason: 'Verified algebraic nullspace vector z drives |c^T(x_hat - x)| -> +Infinity.' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(0),
      practical_recovery_refused: true
    });
  } else if (exactEstimableQ && (anyOperatorTruncation || largeCoeffNumericalEclipse || cDroppedNorm > 0 || opts.force_exact_kkt_q === true)) {
    // ALWAYS invoke exact Q KKT whenever ANY operator truncation or dropped direction is present!
    // Small coefficient magnitude NEVER authorizes skipping exact variance resolution!
    const kkt = solveExactBlueVarianceQ(M, claimVector, obsCovRaw, opts);
    exactKktUsed = kkt;
    if (kkt.resolved) {
      const exactSd = kkt.exact_blue_sd_float;
      const exactVar = kkt.exact_blue_variance_float;
      const invSdProxy = (exactSd > 0 && Number.isFinite(exactSd)) ? (cNorm / exactSd) : 0;
      const actualSnr = (signalMag !== null && exactSd > 0 && Number.isFinite(exactSd)) ? (signalMag / exactSd) : null;
      const droppedVar = Math.max(0, exactVar - projVar);
      omittedVarianceContrib = droppedVar;
      const omittedVarFraction = exactVar > 0 ? (droppedVar / exactVar) : 0;
      const varInflationFactor = projVar > 0 ? (exactVar / projVar) : (exactVar > 0 ? Infinity : 1);
      const sdInflationFactor = projStd > 0 ? (exactSd / projStd) : (exactSd > 0 ? Infinity : 1);
      const smallCoeffVarianceEclipse = smallCoeffTruncationExposure && (omittedVarFraction > 1e-6 || sdInflationFactor > 1 + 1e-6);
      const truncatedVarianceDominant = omittedVarFraction > 0.01;
      const claimOrthogonalToTruncated = anyOperatorTruncation && cDroppedNorm === 0 && omittedVarFraction <= 1e-12;

      let status;
      let practicalRefused;
      if (claimOrthogonalToTruncated) {
        status = invSdProxy >= minProxyFloor
          ? 'EXACT_CLAIM_CERTIFIED_ORTHOGONAL_TO_FLOAT64_TRUNCATED_DIRECTION'
          : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE';
        practicalRefused = invSdProxy < minProxyFloor;
      } else if (smallCoeffVarianceEclipse) {
        status = (invSdProxy < minProxyFloor || truncatedVarianceDominant)
          ? 'PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE'
          : 'EXACT_Q_RESOLVED_FLOAT64_TRUNCATED_SMALL_VARIANCE_CONTRIBUTION';
        practicalRefused = invSdProxy < minProxyFloor || truncatedVarianceDominant || anyOperatorTruncation;
      } else if (largeCoeffNumericalEclipse) {
        status = invSdProxy < minProxyFloor
          ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE'
          : 'NUMERICALLY_ECLIPSED_IN_FLOAT64_DESPITE_FINITE_EXACT_VARIANCE';
        practicalRefused = true;
      } else {
        status = invSdProxy >= minProxyFloor
          ? 'EXACT_Q_BLUE_RESOLVED_WITH_FLOAT64_RESIDUAL_AUDIT'
          : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE';
        practicalRefused = invSdProxy < minProxyFloor || (anyOperatorTruncation && cDroppedNorm > 0);
      }

      stratum3 = Object.freeze({
        claim_identity_preserved: true,
        exact_claim: claimVector.slice(),
        exact_membership_certified: true,
        exact_algebraic_nullspace_component_norm: 0,
        algebraic_nullspace_verified: false,
        operator_numerical_truncation_detected: anyOperatorTruncation,
        float64_dropped_claim_component_norm: cDroppedNorm,
        small_coefficient_variance_eclipse_detected: smallCoeffVarianceEclipse,
        status,
        noise_model: noiseModel,
        covariance_validation: covValidation,
        exact_kkt_q_resolution: Object.freeze({
          resolved: true,
          kkt_identity_verified: kkt.kkt_identity_verified,
          exact_blue_variance_Q: kkt.exact_blue_variance_Q,
          exact_blue_weights_Q: kkt.exact_blue_weights_Q
        }),
        retained_subspace_projected_std: encodeMathScalar(projStd),
        retained_subspace_projected_variance: encodeMathScalar(projVar),
        truncated_direction_variance_contribution: encodeMathScalar(droppedVar),
        omitted_variance_fraction_under_float64_truncation: Number(omittedVarFraction.toFixed(10)),
        variance_inflation_exact_over_projected: encodeMathScalar(varInflationFactor),
        sd_inflation_exact_over_projected: encodeMathScalar(sdInflationFactor),
        exact_claim_blue_std: encodeMathScalar(exactSd),
        exact_claim_blue_variance: encodeMathScalar(exactVar),
        exact_claim_worst_case_nullspace_error: encodeMathScalar(null, {
          kind: 'NOT_APPLICABLE',
          reason: 'Exact Q certified zero algebraic nullspace bias; estimation error is finite stochastic variance (not algebraic nullspace unboundedness).'
        }),
        norm_normalized_inverse_sd_proxy: encodeMathScalar(invSdProxy),
        actual_claim_snr: actualSnr === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(actualSnr),
        practical_recovery_refused: practicalRefused
      });
    } else {
      // Exact Q KKT exceeded computational budget under operator truncation:
      // REFUSE to promote projected float64 variance to exact-claim standing!
      stratum3 = Object.freeze({
        claim_identity_preserved: true,
        exact_claim: claimVector.slice(),
        exact_membership_certified: true,
        exact_algebraic_nullspace_component_norm: 0,
        algebraic_nullspace_verified: false,
        operator_numerical_truncation_detected: anyOperatorTruncation,
        float64_dropped_claim_component_norm: cDroppedNorm,
        small_coefficient_variance_eclipse_unexcluded: smallCoeffTruncationExposure,
        status: smallCoeffTruncationExposure
          ? 'UNRESOLVED_EXACT_VARIANCE_UNDER_FLOAT64_TRUNCATION_BUDGET_REFUSAL'
          : 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_EXACT_VARIANCE_UNRESOLVED',
        noise_model: noiseModel,
        covariance_validation: covValidation,
        exact_kkt_q_resolution: kkt,
        retained_subspace_projected_std: encodeMathScalar(projStd),
        retained_subspace_projected_variance: encodeMathScalar(projVar),
        projected_variance_cannot_acquire_exact_standing: true,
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
      float64_dropped_claim_component_norm: cDroppedNorm,
      status: 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_OUTSIDE_SUBSPACE_EXACT_Q_UNRESOLVED',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      retained_subspace_projected_std: encodeMathScalar(projStd),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact algebraic non-estimability vs extreme numerical eclipse unresolved beyond Q capacity.' }),
      practical_recovery_refused: true
    });
  } else if (!stratum1.certified) {
    const numInvSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: false,
      unbounded_small_coefficient_blindness_not_ruled_out: true,
      small_coefficient_variance_eclipse_not_ruled_out: true,
      status: 'NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      qualified_numerical_inference_only: true,
      retained_subspace_projected_std: encodeMathScalar(projStd),
      retained_subspace_projected_variance: encodeMathScalar(projVar),
      qualified_numerical_inverse_sd_proxy: encodeMathScalar(numInvSdProxy),
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact algebraic membership unresolved beyond Q capacity.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      practical_recovery_refused: true
    });
  } else {
    // Exact Q certified, ZERO operator truncation, ZERO dropped direction
    const invSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    const actualSnr = (signalMag !== null && projStd > 0 && Number.isFinite(projStd)) ? (signalMag / projStd) : null;
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: true,
      exact_algebraic_nullspace_component_norm: 0,
      operator_numerical_truncation_detected: false,
      small_coefficient_variance_eclipse_detected: false,
      status: invSdProxy >= minProxyFloor ? 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      min_inverse_sd_proxy_floor: minProxyFloor,
      retained_subspace_projected_std: encodeMathScalar(projStd),
      retained_subspace_projected_variance: encodeMathScalar(projVar),
      truncated_direction_variance_contribution: encodeMathScalar(0),
      exact_claim_blue_std: encodeMathScalar(projStd),
      exact_claim_blue_variance: encodeMathScalar(projVar),
      exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact Q certified zero algebraic nullspace bias and zero float64 truncation.' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(invSdProxy),
      actual_claim_snr: actualSnr === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(actualSnr),
      practical_recovery_refused: invSdProxy < minProxyFloor
    });
  }

  // =========================================================================
  // Stratum 4: Restored Bounded-Deterministic & Probabilistic-Prior Approximation Semantics
  // (Explicitly preserved from v0.5 & upgraded to distinguish algebraic vs truncated omission!)
  // =========================================================================
  const omittedNormForApprox = Math.max(cDroppedNorm, exactOutsideQ ? exactAlgebraicNullspaceNorm : 0);
  const omittedDirectionClass = exactOutsideQ
    ? 'TRUE_ALGEBRAIC_NULLSPACE'
    : (claimTouchesTruncatedDirection
      ? 'FLOAT64_TRUNCATED_SINGULAR_DIRECTION'
      : (!stratum1.certified ? 'UNRESOLVED_EXACT_MEMBERSHIP_BEYOND_Q_CAPACITY' : 'NONE_NO_OMITTED_DIRECTION'));

  let deterministicBoundApprox = Object.freeze({
    declared: false,
    omitted_direction_class: omittedDirectionClass,
    status: 'NOT_DECLARED_NO_JUSTIFIED_LATENT_BOUND'
  });
  if (effM && !covError && opts.nullspace_latent_l2_bound != null) {
    const B = Number(opts.nullspace_latent_l2_bound);
    if (!Number.isFinite(B) || B < 0) {
      deterministicBoundApprox = Object.freeze({ declared: true, omitted_direction_class: omittedDirectionClass, status: 'INVALID_LATENT_BOUND' });
    } else {
      const maxBias = omittedNormForApprox * B;
      const worstCaseRmse = Math.hypot(projStd, maxBias);
      const worstCaseMse = projVar + maxBias * maxBias;
      deterministicBoundApprox = Object.freeze({
        declared: true,
        model_class: 'BOUNDED_DETERMINISTIC_LATENT_UNCERTAINTY',
        omitted_direction_class: omittedDirectionClass,
        justification: String(opts.latent_bound_justification || 'UNSPECIFIED_SYNTHETIC_BOUND'),
        exact_membership_certified: stratum1.certified,
        numerical_truncation_caveat_if_exact_unresolved: !stratum1.certified,
        applies_to_projected_or_truncated_estimator_only: true,
        cannot_substitute_for_exact_claim_guarantee: true,
        nullspace_latent_l2_bound_B: B,
        omitted_component_norm: omittedNormForApprox,
        observation_noise_sd_retained_projection: encodeMathScalar(projStd),
        worst_case_omitted_bias: encodeMathScalar(maxBias),
        worst_case_mse_bound: encodeMathScalar(worstCaseMse),
        worst_case_rmse_bound: encodeMathScalar(worstCaseRmse),
        status: Number.isFinite(worstCaseRmse) ? 'EXPLICITLY_BOUNDED_APPROXIMATE_RECOVERY' : 'UNBOUNDED_ERROR'
      });
    }
  }

  let probabilisticPriorApprox = Object.freeze({
    declared: false,
    omitted_direction_class: omittedDirectionClass,
    status: 'NOT_DECLARED_NO_PROBABILISTIC_PRIOR'
  });
  if (effM && !covError && opts.nullspace_prior_variance != null) {
    const tau2 = Number(opts.nullspace_prior_variance);
    if (!Number.isFinite(tau2) || tau2 < 0) {
      probabilisticPriorApprox = Object.freeze({ declared: true, omitted_direction_class: omittedDirectionClass, status: 'INVALID_PRIOR_VARIANCE' });
    } else {
      const priorVarContrib = tau2 * (omittedNormForApprox * omittedNormForApprox);
      const bayesMse = projVar + priorVarContrib;
      const bayesRmse = Math.sqrt(bayesMse);
      probabilisticPriorApprox = Object.freeze({
        declared: true,
        model_class: 'PROBABILISTIC_GAUSSIAN_PRIOR_MEAN_ZERO',
        omitted_direction_class: omittedDirectionClass,
        justification: String(opts.prior_justification || 'UNSPECIFIED_SYNTHETIC_PRIOR'),
        exact_membership_certified: stratum1.certified,
        applies_to_projected_or_truncated_estimator_only: true,
        cannot_substitute_for_exact_claim_guarantee: true,
        nullspace_prior_variance_tau2: tau2,
        omitted_component_norm: omittedNormForApprox,
        observation_noise_variance_retained_projection: encodeMathScalar(projVar),
        prior_omitted_variance_contribution: encodeMathScalar(priorVarContrib),
        bayes_expected_mse: encodeMathScalar(bayesMse),
        bayes_expected_rmse: encodeMathScalar(bayesRmse),
        status: Number.isFinite(bayesRmse) ? 'EXPLICITLY_BOUNDED_APPROXIMATE_RECOVERY_BAYES_PRIOR' : 'UNBOUNDED_BAYES_MSE'
      });
    }
  }

  // =========================================================================
  // Stratum 5: Deliberate Float64 Truncated-Estimator Substitution Audit
  // (Gated on strict cDroppedNorm > 0 under operator truncation, NOT > relTol!)
  // =========================================================================
  const substitutionMechanism = exactOutsideQ
    ? 'ALGEBRAIC_NULLSPACE_EXPOSURE_NO_UNBIASED_ESTIMATOR'
    : (claimTouchesTruncatedDirection
      ? 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION'
      : (anyOperatorTruncation
        ? 'OPERATOR_TRUNCATED_BUT_CLAIM_ORTHOGONAL_TO_DROPPED_DIRECTION'
        : 'NONE_EXACT_CLAIM_RETAINED'));

  const unboundedTruncBias = (exactOutsideQ || claimTouchesTruncatedDirection)
    ? encodeMathScalar(Infinity, {
      reason: claimTouchesTruncatedDirection
        ? 'Unbounded worst-case bias over unbounded x in R^n introduced ONLY if caller substitutes the float64 truncated estimator (dropping nonzero c_perp, even when ||c_perp|| <= relTol); NOT an algebraic nullspace of M.'
        : 'Unbounded bias under verified algebraic nullspace component.'
    })
    : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Claim has zero component on any omitted or truncated singular direction.' });

  const stratum5 = Object.freeze({
    substitution_mechanism: substitutionMechanism,
    original_claim: claimVector.slice(),
    float64_retained_projection_c_parallel: activeDecomp.c_parallel,
    float64_dropped_component: cDropped,
    float64_dropped_component_norm: cDroppedNorm,
    unbounded_latent_worst_case_truncation_bias: unboundedTruncBias,
    bounded_latent_truncation_bias_if_stratum4_declared: deterministicBoundApprox.declared && deterministicBoundApprox.worst_case_omitted_bias
      ? deterministicBoundApprox.worst_case_omitted_bias
      : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'No Stratum 4 deterministic latent norm bound declared.' }),
    omitted_exact_variance_if_substituted: exactKktUsed && exactKktUsed.resolved
      ? encodeMathScalar(omittedVarianceContrib)
      : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact KKT decomposition not triggered or unavailable.' }),
    cannot_substitute_for_exact_claim_guarantee: true
  });

  return Object.freeze({
    schema: EXPLORATORY_V07_SCHEMA,
    latent_dimension: claimVector.length,
    claim_vector: claimVector.slice(),
    claim_norm: cNorm,
    stratum_1_exact_algebraic_Q: stratum1,
    stratum_2_numerical_retention_and_truncation: stratum2,
    stratum_3_exact_claim_statistical_estimability: stratum3,
    stratum_4_approximate_estimability: Object.freeze({
      bounded_deterministic_latent_model: deterministicBoundApprox,
      probabilistic_prior_model: probabilisticPriorApprox
    }),
    stratum_5_substituted_or_truncated_estimator: stratum5
  });
}

// =========================================================================
// 2. Honest Analytical Float64 GLS MSE Helper (Replaces Misnamed exact_gls_*)
// =========================================================================
export function computeAnalyticalFloat64GlsTraceMseV7(M, assumedCov, trueCov) {
  const m = M.length, d = M[0].length;
  const whAss = whitenMatrixAndVector(M, null, assumedCov);
  if (!whAss.ok) {
    return Object.freeze({
      valid: false,
      status: 'INVALID_ASSUMED_COVARIANCE',
      numerical_rank: 0,
      full_rank_in_float64: false,
      retained_subspace_mse: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: whAss.validation.code }),
      full_state_mse: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: whAss.validation.code })
    });
  }
  const svd = computeScaleSafeSvdV7(whAss.whitenedM);
  // Retained-subspace variance (exact trace over retained r-dimensional subspace V_r in float64)
  // Gain on retained subspace: K_r = V_r S_r^{-1} U_r^T L_ass^{-1}
  const invAss = invertMatrixFloat(assumedCov);
  let retainedMse = Infinity;
  if (svd.rank > 0 && invAss) {
    // Compute K_r via SVD of whitened matrix L_ass^{-1} M = U S V^T
    // Note: U_r is m x r (stored as r rows of length m), V_r is d x r (stored as r rows of length d)
    // K_r = V_r diag(1/s_k) U_r^T L_ass^{-1}
    // Wait: using Cholesky L_ass directly for L_ass^{-1} trueCov L_ass^{-T} is cleaner and scale-safe!
    const cholAss = choleskyLowerValidated(assumedCov);
    const { Lunit, sqrtScale } = cholAss;
    const invSqrt = 1 / sqrtScale;
    // Solve L_ass X = trueCov => X = L_ass^{-1} trueCov, then L_ass Y = X^T => Y^T = L_ass^{-1} trueCov L_ass^{-T}
    const solveL = (B) => {
      const colsB = B[0].length;
      const X = Array.from({ length: m }, () => new Array(colsB).fill(0));
      for (let c = 0; c < colsB; c++) {
        for (let i = 0; i < m; i++) {
          let acc = B[i][c] * invSqrt;
          for (let k = 0; k < i; k++) acc -= Lunit[i][k] * X[k][c];
          X[i][c] = acc / Lunit[i][i];
        }
      }
      return X;
    };
    const S_white = transpose(solveL(transpose(solveL(trueCov))));
    // tr(V_r S_r^{-1} U_r^T S_white U_r S_r^{-1} V_r^T) = sum_{k=0}^{r-1} (u_k^T S_white u_k) / s_k^2
    let tr = 0;
    for (let k = 0; k < svd.rank; k++) {
      const uk = svd.left_singular_vectors[k];
      let quad = 0;
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) quad += uk[i] * S_white[i][j] * uk[j];
      const sk = svd.singular_values[k];
      tr += quad / (sk * sk);
    }
    retainedMse = tr;
  }

  const fullRankFloat = svd.rank === d;
  return Object.freeze({
    valid: true,
    status: fullRankFloat ? 'FLOAT64_FULL_RANK_ANALYTICAL_MSE' : 'FLOAT64_RANK_DEFICIENT_OR_ECLIPSED',
    numerical_rank: svd.rank,
    latent_dimension: d,
    full_rank_in_float64: fullRankFloat,
    retained_subspace_mse: encodeMathScalar(retainedMse),
    full_state_mse: fullRankFloat
      ? encodeMathScalar(retainedMse)
      : encodeMathScalar(Infinity, { reason: `Float64 numerical rank ${svd.rank} < ${d}` })
  });
}

// =========================================================================
// 3. GEO-01 Dual-Geometry & Section IV Relational Acquisition Analyzer v0.7
// =========================================================================
export function analyzeInformationVsConditioningStepV7(M0, newRow, jointTrueCovOrNull = null, opts = {}) {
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
    return Object.freeze({ schema: EXPLORATORY_V07_SCHEMA, valid: false, reason: 'INVALID_JOINT_COVARIANCE' });
  }

  // Layer A: Exact Algebraic & Statistical Geometry over BigInt Q (immune to float64 eclipse!)
  const exactBefore = solveExactOperatorGeometryQ(M0, jointTrueCovOrNull ? cov0 : null, opts);
  const exactAfter = solveExactOperatorGeometryQ(M1, jointTrueCovOrNull ? cov1 : null, opts);

  // Layer B: Numerical Float64 Retained Geometry
  const svd0 = computeScaleSafeSvdV7(wh0.whitenedM);
  const svd1 = computeScaleSafeSvdV7(wh1.whitenedM);
  const flGls0 = computeAnalyticalFloat64GlsTraceMseV7(M0, cov0, cov0);
  const flGls1 = computeAnalyticalFloat64GlsTraceMseV7(M1, cov1, cov1);
  const flOls0 = computeAnalyticalFloat64GlsTraceMseV7(M0, id0, cov0);
  const flOls1 = computeAnalyticalFloat64GlsTraceMseV7(M1, id1, cov1);

  const eclipseBefore = exactBefore.rank_Q !== null && svd0.rank < exactBefore.rank_Q;
  const eclipseAfter = exactAfter.rank_Q !== null && svd1.rank < exactAfter.rank_Q;

  const fullStateFloat64StatusAfter = eclipseAfter
    ? 'COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64'
    : (svd1.rank === n ? 'FLOAT64_FULL_RANK_RESOLVED' : (exactAfter.status === 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED' ? 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED' : 'NUMERICALLY_UNRESOLVED'));

  // Exact Schur-complement conditional innovation & model-examination complementarity law
  // Sigma_1 = [[Sigma_0, c], [c^T, v]], s = v - c^T Sigma_0^{-1} c > 0
  // a_tilde^T = a^T - c^T Sigma_0^{-1} M_0, Delta_J = (1/s) a_tilde a_tilde^T
  const invCov0 = invertMatrixFloat(cov0);
  const cVec = Array.from({ length: m0 }, (_, i) => cov1[i][m0]);
  const vScal = cov1[m0][m0];
  let schurS = vScal;
  const cInvSig0 = new Array(m0).fill(0);
  for (let j = 0; j < m0; j++) {
    let acc = 0;
    for (let i = 0; i < m0; i++) acc += cVec[i] * invCov0[i][j];
    cInvSig0[j] = acc;
    schurS -= acc * cVec[j];
  }
  const predRow = new Array(n).fill(0);
  for (let col = 0; col < n; col++) {
    let acc = 0;
    for (let i = 0; i < m0; i++) acc += cInvSig0[i] * M0[i][col];
    predRow[col] = acc;
  }
  const aTilde = newRow.map((val, col) => val - predRow[col]);
  const aTildeNorm = safeNorm2(aTilde);
  const deltaJ = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (aTilde[i] * aTilde[j]) / schurS));
  const deltaJEigs = jacobiSymEigenvalues(deltaJ).eigenvalues;
  const loewnerPsdVerified = Math.min(...deltaJEigs) >= -1e-9 * Math.max(1, Math.max(...deltaJEigs.map(Math.abs)));
  const zeroInnovationRow = aTildeNorm <= 1e-12 * Math.max(1, safeNorm2(newRow), safeNorm2(predRow));

  // Estimation leverage h_eff vs. Row-Anomaly Examination Power complementarity law (when J0 invertible in float64)
  const J0 = matMul(transpose(wh0.whitenedM), wh0.whitenedM);
  const J0Inv = invertMatrixFloat(J0);
  let leverageHeff = null, ncpPerUnitDeltaSq = null, examFraction = null, complementarityVerified = false;
  if (J0Inv && svd0.rank === n) {
    let qForm = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) qForm += aTilde[i] * J0Inv[i][j] * aTilde[j];
    leverageHeff = qForm / (schurS + qForm);
    examFraction = 1 - leverageHeff;
    ncpPerUnitDeltaSq = examFraction / schurS;
    complementarityVerified = Math.abs((leverageHeff + examFraction) - 1) < 1e-12;
  }

  const deltaRankQ = (exactBefore.rank_Q !== null && exactAfter.rank_Q !== null) ? (exactAfter.rank_Q - exactBefore.rank_Q) : null;
  const deltaDfQ = (exactBefore.residual_df_Q !== null && exactAfter.residual_df_Q !== null) ? (exactAfter.residual_df_Q - exactBefore.residual_df_Q) : null;
  const exactConservationOk = (deltaRankQ !== null && deltaDfQ !== null) ? ((deltaRankQ + deltaDfQ) === 1) : null;
  const deltaRank64 = svd1.rank - svd0.rank;
  const deltaDf64 = ((m0 + 1) - svd1.rank) - (m0 - svd0.rank);
  const truncationDistortedAppearance = (deltaRankQ !== null) && (deltaRank64 !== deltaRankQ || deltaDf64 !== deltaDfQ);

  const exactBeforeVarNum = exactBefore.exact_total_blue_variance_float.kind === 'FINITE'
    ? decodeMathScalar(exactBefore.exact_total_blue_variance_float).jsValue : Infinity;
  const exactAfterVarNum = exactAfter.exact_total_blue_variance_float.kind === 'FINITE'
    ? decodeMathScalar(exactAfter.exact_total_blue_variance_float).jsValue : Infinity;
  const exactGlsVarDecreased = exactBefore.resolved && exactAfter.resolved &&
    Number.isFinite(exactBeforeVarNum) && Number.isFinite(exactAfterVarNum) &&
    (exactAfter.exact_total_blue_variance_Q !== exactBefore.exact_total_blue_variance_Q) &&
    exactAfterVarNum <= exactBeforeVarNum;

  const olsBeforeNum = flOls0.full_state_mse.kind === 'FINITE' ? decodeMathScalar(flOls0.full_state_mse).jsValue : Infinity;
  const olsAfterNum = flOls1.full_state_mse.kind === 'FINITE' ? decodeMathScalar(flOls1.full_state_mse).jsValue : Infinity;

  return Object.freeze({
    schema: EXPLORATORY_V07_SCHEMA,
    valid: true,
    noise_regime: jointTrueCovOrNull ? 'DECLARED_CORRELATED_OR_HETEROSCEDASTIC_SPD' : 'INDEPENDENT_UNIT_ISOTROPIC',
    exact_algebraic_and_statistical_geometry_Q: Object.freeze({
      before: exactBefore,
      after: exactAfter,
      delta_rank_Q: deltaRankQ,
      delta_residual_df_Q: deltaDfQ,
      exact_rank_df_conservation_verified: exactConservationOk
    }),
    numerical_float64_retained_geometry: Object.freeze({
      before: Object.freeze({
        rows: m0,
        numerical_rank_float64: svd0.rank,
        numerical_nullity_float64: svd0.nullity,
        numerical_residual_df_float64: m0 - svd0.rank,
        numerical_rank_eclipse_detected: eclipseBefore,
        kappa_eff_float64_retained: encodeMathScalar(svd0.kappa_eff),
        retained_subspace_gls_trace_mse_float64: flGls0.retained_subspace_mse,
        analytical_float64_ols_true_total_mse: flOls0.full_state_mse
      }),
      after: Object.freeze({
        rows: m0 + 1,
        numerical_rank_float64: svd1.rank,
        numerical_nullity_float64: svd1.nullity,
        numerical_residual_df_float64: (m0 + 1) - svd1.rank,
        numerical_rank_eclipse_detected: eclipseAfter,
        full_state_float64_gls_mse_status: fullStateFloat64StatusAfter,
        kappa_eff_float64_retained: encodeMathScalar(svd1.kappa_eff),
        retained_subspace_gls_trace_mse_float64: flGls1.retained_subspace_mse,
        full_state_float64_gls_trace_mse: eclipseAfter
          ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64' })
          : flGls1.full_state_mse,
        analytical_float64_ols_true_total_mse: eclipseAfter
          ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64' })
          : flOls1.full_state_mse
      }),
      delta_numerical_rank_float64: deltaRank64,
      delta_numerical_df_float64: deltaDf64,
      numerical_truncation_distorted_rank_df_appearance: truncationDistortedAppearance
    }),
    schur_complement_innovation_and_examination: Object.freeze({
      schur_complement_variance_s: Number(schurS.toFixed(12)),
      noise_implied_signal_prediction_cT_Sig0inv_M0: predRow.map((v) => Number(v.toFixed(12))),
      conditional_innovation_vector_a_tilde: aTilde.map((v) => Number(v.toFixed(12))),
      conditional_innovation_norm: Number(aTildeNorm.toFixed(12)),
      zero_innovation_row_detected: zeroInnovationRow,
      delta_J_eigenvalues: deltaJEigs.map((e) => Number(e.toFixed(10))),
      loewner_psd_update_verified: loewnerPsdVerified,
      strict_fisher_information_increase: Math.max(...deltaJEigs) > 1e-12,
      estimation_leverage_h_eff: leverageHeff !== null ? encodeMathScalar(Number(leverageHeff.toFixed(10))) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Baseline J0 not full rank in float64' }),
      residual_examination_fraction_1_minus_h: examFraction !== null ? encodeMathScalar(Number(examFraction.toFixed(10))) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Baseline J0 not full rank in float64' }),
      row_anomaly_examination_ncp_per_unit_delta_sq: ncpPerUnitDeltaSq !== null ? encodeMathScalar(Number(ncpPerUnitDeltaSq.toFixed(10))) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Baseline J0 not full rank in float64' }),
      complementarity_identity_h_plus_exam_equals_1_verified: complementarityVerified
    }),
    phenomena_flags: Object.freeze({
      exact_rank_increased: deltaRankQ !== null && deltaRankQ > 0,
      exact_residual_df_increased: deltaDfQ !== null && deltaDfQ > 0,
      exact_gls_variance_strictly_decreased: exactGlsVarDecreased,
      numerical_eclipse_induced_on_step: !eclipseBefore && eclipseAfter,
      effective_conditioning_worsened_float64: !eclipseAfter && Number.isFinite(svd0.kappa_eff) && Number.isFinite(svd1.kappa_eff) && svd1.kappa_eff > svd0.kappa_eff * (1 + 1e-9),
      ols_violated_monotonicity_under_correlated_or_heteroscedastic_noise: !eclipseAfter && Number.isFinite(olsBeforeNum) && Number.isFinite(olsAfterNum) && olsAfterNum > olsBeforeNum * (1 + 1e-9)
    })
  });
}

// =========================================================================
// 4. Shared Candidate Qualification, Objective-Relative Admissibility & Bounded SEQ-01
// =========================================================================
export function qualifyCandidatePoolV7(M0, candidateRows, candidateLabels = null, covOrNull = null) {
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

  const baseRank = computeScaleSafeSvdV7(M0).rank;
  const candidateAudits = [];
  const qualifiedIndices = [];
  const partialIndices = [];
  for (let i = 0; i < candidateRows.length; i++) {
    const Maug = [...M0, candidateRows[i]];
    const eff = covOrNull ? whitenMatrixAndVector(Maug, null, covOrNull).whitenedM : Maug;
    const svd = computeScaleSafeSvdV7(eff);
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

/**
 * Section IV Original Architectural Proposition: Objective-Relative Candidate Admissibility.
 * Replaces a universal full-rank completion assumption with five explicitly declared acquisition objectives:
 *   - FULL_STATE_RANK_COMPLETION
 *   - CLAIM_SPECIFIC_RESOLUTION
 *   - ESTIMATION_PRECISION_GAIN
 *   - MODEL_EXAMINATION_CAPACITY
 *   - HIGHER_ORDER_RELATIONAL_ACCESS
 */
export const ACQUISITION_OBJECTIVES_V7 = Object.freeze([
  'FULL_STATE_RANK_COMPLETION',
  'CLAIM_SPECIFIC_RESOLUTION',
  'ESTIMATION_PRECISION_GAIN',
  'MODEL_EXAMINATION_CAPACITY',
  'HIGHER_ORDER_RELATIONAL_ACCESS'
]);

export function qualifyCandidatePoolByObjectiveV7(M0, candidateRows, opts = {}) {
  const objective = opts.objective || 'FULL_STATE_RANK_COMPLETION';
  const labels = opts.candidateLabels || null;
  const covOrNull = opts.jointTrueCov || null;

  if (!ACQUISITION_OBJECTIVES_V7.includes(objective)) {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      objective,
      pool_status: 'INVALID_ACQUISITION_OBJECTIVE',
      admissible_indices: [],
      recommended_index: null,
      candidate_audits: []
    });
  }

  const baseQual = qualifyCandidatePoolV7(M0, candidateRows, labels, covOrNull);
  if (baseQual.pool_status === 'EMPTY_CANDIDATE_POOL' ||
      baseQual.pool_status === 'INVALID_CANDIDATE_FAMILY' ||
      baseQual.pool_status === 'UNAVAILABLE_COVARIANCE_OR_MODEL') {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      objective,
      pool_status: baseQual.pool_status,
      admissible_indices: [],
      recommended_index: null,
      candidate_audits: []
    });
  }

  if (objective === 'FULL_STATE_RANK_COMPLETION') {
    const rec = baseQual.qualified_indices.length
      ? [...baseQual.qualified_indices].sort((a, b) =>
        decodeMathScalar(baseQual.candidate_audits[a].kappa_eff).jsValue - decodeMathScalar(baseQual.candidate_audits[b].kappa_eff).jsValue
      )[0]
      : null;
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      objective,
      pool_status: baseQual.pool_status,
      admissible_indices: baseQual.qualified_indices,
      recommended_index: rec,
      recommended_label: rec !== null ? baseQual.candidate_audits[rec].label : null,
      candidate_audits: baseQual.candidate_audits
    });
  }

  if (objective === 'CLAIM_SPECIFIC_RESOLUTION') {
    const claimVector = opts.claimVector;
    if (!Array.isArray(claimVector) || claimVector.length !== M0[0].length) {
      return Object.freeze({ schema: EXPLORATORY_V07_SCHEMA, objective, pool_status: 'MISSING_DECLARED_CLAIM_VECTOR', admissible_indices: [], recommended_index: null, candidate_audits: [] });
    }
    const audits = [];
    const admissible = [];
    for (let i = 0; i < candidateRows.length; i++) {
      const M1 = [...M0, candidateRows[i]];
      const ev = evaluateClaimRelativeV7(M1, claimVector, covOrNull ? { observation_noise_covariance: covOrNull } : { noise_model: 'UNIT_ISOTROPIC' });
      const s3 = ev.stratum_3_exact_claim_statistical_estimability;
      const ok = ev.stratum_1_exact_algebraic_Q.status === 'EXACTLY_ESTIMABLE_OVER_Q' && s3.exact_claim_blue_std.kind === 'FINITE' && !s3.practical_recovery_refused;
      if (ok) admissible.push(i);
      audits.push(Object.freeze({
        index: i,
        label: baseQual.candidate_audits[i].label,
        admissible_for_objective: ok,
        exact_claim_status: s3.status,
        exact_claim_blue_std: s3.exact_claim_blue_std,
        global_rank_achieved: baseQual.candidate_audits[i].rank_achieved,
        global_nullity_remaining: M0[0].length - baseQual.candidate_audits[i].rank_achieved
      }));
    }
    const rec = admissible.length
      ? [...admissible].sort((a, b) => decodeMathScalar(audits[a].exact_claim_blue_std).jsValue - decodeMathScalar(audits[b].exact_claim_blue_std).jsValue)[0]
      : null;
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      objective,
      pool_status: admissible.length ? 'QUALIFIED_FOR_CLAIM_RESOLUTION' : 'EXHAUSTED_NO_CLAIM_RESOLVING_CANDIDATE',
      admissible_indices: admissible,
      recommended_index: rec,
      recommended_label: rec !== null ? audits[rec].label : null,
      candidate_audits: audits
    });
  }

  if (objective === 'ESTIMATION_PRECISION_GAIN' || objective === 'MODEL_EXAMINATION_CAPACITY') {
    const audits = [];
    const admissible = [];
    for (let i = 0; i < candidateRows.length; i++) {
      const step = analyzeInformationVsConditioningStepV7(M0, candidateRows[i], covOrNull, opts);
      const schur = step.schur_complement_innovation_and_examination;
      const exactAfter = step.exact_algebraic_and_statistical_geometry_Q.after;
      const maxDeltaJEig = Math.max(...schur.delta_J_eigenvalues);
      const dfGain = step.exact_algebraic_and_statistical_geometry_Q.delta_residual_df_Q ?? 0;
      const ncpVal = schur.row_anomaly_examination_ncp_per_unit_delta_sq.kind === 'FINITE'
        ? decodeMathScalar(schur.row_anomaly_examination_ncp_per_unit_delta_sq).jsValue : 0;

      const ok = objective === 'ESTIMATION_PRECISION_GAIN'
        ? (schur.strict_fisher_information_increase && !schur.zero_innovation_row_detected)
        : (dfGain >= 1 && ncpVal > 0);
      if (ok) admissible.push(i);
      audits.push(Object.freeze({
        index: i,
        label: baseQual.candidate_audits[i].label,
        admissible_for_objective: ok,
        zero_innovation_row: schur.zero_innovation_row_detected,
        delta_J_max_eigenvalue: maxDeltaJEig,
        exact_total_blue_variance_float: exactAfter.exact_total_blue_variance_float,
        delta_residual_df_Q: dfGain,
        estimation_leverage_h_eff: schur.estimation_leverage_h_eff,
        residual_examination_fraction: schur.residual_examination_fraction_1_minus_h,
        row_anomaly_examination_ncp: schur.row_anomaly_examination_ncp_per_unit_delta_sq
      }));
    }
    let rec = null;
    if (admissible.length) {
      rec = objective === 'ESTIMATION_PRECISION_GAIN'
        ? [...admissible].sort((a, b) => audits[b].delta_J_max_eigenvalue - audits[a].delta_J_max_eigenvalue)[0]
        : [...admissible].sort((a, b) => decodeMathScalar(audits[b].row_anomaly_examination_ncp).jsValue - decodeMathScalar(audits[a].row_anomaly_examination_ncp).jsValue)[0];
    }
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      objective,
      pool_status: admissible.length ? `QUALIFIED_FOR_${objective}` : `EXHAUSTED_FOR_${objective}`,
      admissible_indices: admissible,
      recommended_index: rec,
      recommended_label: rec !== null ? audits[rec].label : null,
      candidate_audits: audits
    });
  }

  // HIGHER_ORDER_RELATIONAL_ACCESS: requires declared domain partition `domains: [{ id, cols }]`
  const domains = opts.domains;
  if (!Array.isArray(domains) || domains.length < 2) {
    return Object.freeze({ schema: EXPLORATORY_V07_SCHEMA, objective, pool_status: 'MISSING_DECLARED_DOMAIN_PARTITION', admissible_indices: [], recommended_index: null, candidate_audits: [] });
  }
  const existingCrossDomainPairs = new Set();
  const domainIdsForRow = (row) => domains.filter((dom) => dom.cols.some((c) => Math.abs(row[c]) > 0)).map((dom) => dom.id);
  for (const r of M0) {
    const touched = domainIdsForRow(r);
    for (let a = 0; a < touched.length; a++) for (let b = a + 1; b < touched.length; b++) existingCrossDomainPairs.add(`${touched[a]}::${touched[b]}`);
  }
  const audits = [];
  const admissible = [];
  for (let i = 0; i < candidateRows.length; i++) {
    const touched = domainIdsForRow(candidateRows[i]);
    const newPairs = [];
    for (let a = 0; a < touched.length; a++) {
      for (let b = a + 1; b < touched.length; b++) {
        const key = `${touched[a]}::${touched[b]}`;
        if (!existingCrossDomainPairs.has(key)) newPairs.push(key);
      }
    }
    const ok = touched.length >= 2 && newPairs.length >= 1;
    if (ok) admissible.push(i);
    audits.push(Object.freeze({
      index: i,
      label: baseQual.candidate_audits[i].label,
      admissible_for_objective: ok,
      domains_coupled: touched,
      newly_bridged_domain_pairs: newPairs
    }));
  }
  const rec = admissible.length ? [...admissible].sort((a, b) => audits[b].newly_bridged_domain_pairs.length - audits[a].newly_bridged_domain_pairs.length)[0] : null;
  return Object.freeze({
    schema: EXPLORATORY_V07_SCHEMA,
    objective,
    pool_status: admissible.length ? 'QUALIFIED_FOR_HIGHER_ORDER_RELATIONAL_ACCESS' : 'EXHAUSTED_NO_NEW_CROSS_DOMAIN_BRIDGE',
    admissible_indices: admissible,
    recommended_index: rec,
    recommended_label: rec !== null ? audits[rec].label : null,
    candidate_audits: audits
  });
}

export function selectBestCandidateV7(M0, candidateRows, covOrNull = null, candidateLabels = null) {
  const qual = qualifyCandidatePoolV7(M0, candidateRows, candidateLabels, covOrNull);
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

/**
 * Bounded Sequential Trajectory Search v0.7 (Closes SEQ-01 Negative-Cost Admission).
 * Requires finite nonnegative candidate costs and nonnegative budget by default!
 * Permits signed costs ONLY when opts.resource_cost_model === 'DECLARED_SIGNED_NET_COST'
 * with an explicit non-empty opts.signed_cost_justification.
 */
export function searchSequentialTrajectoriesV7(M0, candidateSpecs, opts = {}) {
  const horizon = opts.horizon ?? 3;
  const maxBudget = opts.budget ?? Infinity;
  const maxStepKappaCeiling = opts.max_intermediate_kappa_ceiling ?? Infinity;
  const uncertaintyStopVarianceThreshold = opts.stop_if_trace_cov_below ?? null;
  const resourceCostModel = opts.resource_cost_model || 'NONNEGATIVE_FINITE_RESOURCE_COST';

  if (!Array.isArray(candidateSpecs)) {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      resource_cost_model: resourceCostModel,
      pool_status: 'INVALID_CANDIDATE_FAMILY',
      decision_status: 'REFUSE_INVALID_CANDIDATE_FAMILY',
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
      non_scalar_pareto_frontier: [],
      all_valid_trajectories: []
    });
  }
  if (candidateSpecs.length > 14) throw new RangeError('Bounded cap: max 14 candidates');
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 4) throw new RangeError('Bounded cap: horizon in 1..4');

  // Strict resource-cost contract validation (SEQ-01 remediation)
  const allowSignedCosts = resourceCostModel === 'DECLARED_SIGNED_NET_COST' &&
    typeof opts.signed_cost_justification === 'string' &&
    opts.signed_cost_justification.trim().length > 0;
  if (resourceCostModel !== 'NONNEGATIVE_FINITE_RESOURCE_COST' && !allowSignedCosts) {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      resource_cost_model: resourceCostModel,
      pool_status: 'INVALID_RESOURCE_COST_CONTRACT',
      decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT',
      reason: 'Signed resource cost model requires explicit non-empty signed_cost_justification.',
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
      non_scalar_pareto_frontier: [],
      all_valid_trajectories: []
    });
  }
  if (typeof maxBudget !== 'number' || Number.isNaN(maxBudget) || (!allowSignedCosts && maxBudget < 0)) {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      resource_cost_model: resourceCostModel,
      pool_status: 'INVALID_RESOURCE_COST_CONTRACT',
      decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT',
      reason: 'Budget must be nonnegative (or Infinity for unconstrained) under nonnegative resource cost model.',
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
      non_scalar_pareto_frontier: [],
      all_valid_trajectories: []
    });
  }
  for (let i = 0; i < candidateSpecs.length; i++) {
    const spec = candidateSpecs[i];
    const cost = spec && spec.cost !== undefined ? spec.cost : 1;
    if (typeof cost !== 'number' || !Number.isFinite(cost) || (!allowSignedCosts && cost < 0)) {
      return Object.freeze({
        schema: EXPLORATORY_V07_SCHEMA,
        resource_cost_model: resourceCostModel,
        pool_status: 'INVALID_RESOURCE_COST_CONTRACT',
        decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT',
        reason: `Candidate ${i} (${spec?.id || i}) violates finite nonnegative resource cost contract (cost=${String(cost)}).`,
        offending_candidate_index: i,
        offending_cost: encodeMathScalar(typeof cost === 'number' ? cost : null, { kind: typeof cost === 'number' ? undefined : 'MATHEMATICALLY_UNDEFINED' }),
        qualified_full_rank_trajectory_found: false,
        valid_trajectory_count: 0,
        non_scalar_pareto_frontier: [],
        all_valid_trajectories: []
      });
    }
  }

  const rawRows = candidateSpecs.map((s) => (s && Array.isArray(s.probe) ? s.probe : null));
  const rawLabels = candidateSpecs.map((s, i) => (s && s.id ? String(s.id) : `cand_${i}`));
  const step1Qual = qualifyCandidatePoolV7(M0, rawRows, rawLabels, null);
  if (step1Qual.pool_status === 'EMPTY_CANDIDATE_POOL' || step1Qual.pool_status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      resource_cost_model: resourceCostModel,
      pool_status: step1Qual.pool_status,
      decision_status: `REFUSE_${step1Qual.pool_status}`,
      qualified_full_rank_trajectory_found: false,
      valid_trajectory_count: 0,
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

  function analyticalFloat64TraceCov(M) {
    const svd = computeScaleSafeSvdV7(M);
    if (svd.rank < d) return Infinity;
    return svd.singular_values.reduce((s, sv) => s + 1 / (sv * sv), 0);
  }

  const validTrajectories = [];
  function dfs(curM, chosenIdx, chosenSpecs, stepStats, spentCost) {
    const curTrace = analyticalFloat64TraceCov(curM);
    const stoppedEarly = chosenSpecs.length > 0 &&
      uncertaintyStopVarianceThreshold !== null &&
      curTrace <= uncertaintyStopVarianceThreshold;

    if (chosenSpecs.length === horizon || stoppedEarly) {
      const finalSvd = computeScaleSafeSvdV7(curM);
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
        terminal_kappa_eff: Number.isFinite(finalSvd.kappa_eff) ? encodeMathScalar(Number(finalSvd.kappa_eff.toFixed(6))) : encodeMathScalar(finalSvd.kappa_eff),
        max_intermediate_kappa_eff: Number.isFinite(maxK) ? encodeMathScalar(Number(maxK.toFixed(6))) : encodeMathScalar(maxK),
        kappa_trajectory: kappas.map((v) => Number.isFinite(v) ? encodeMathScalar(Number(v.toFixed(6))) : encodeMathScalar(v)),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_analytical_float64_trace_cov: Number.isFinite(curTrace) ? encodeMathScalar(Number(curTrace.toFixed(6))) : encodeMathScalar(curTrace)
      }));
      return;
    }

    let expanded = false;
    for (let i = 0; i < candidateSpecs.length; i++) {
      if (chosenIdx.includes(i)) continue;
      const spec = candidateSpecs[i];
      if (!isEligible(spec, chosenSpecs, spentCost)) continue;
      const nextM = [...curM, spec.probe];
      const nextSvd = computeScaleSafeSvdV7(nextM);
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
      const finalSvd = computeScaleSafeSvdV7(curM);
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
        terminal_kappa_eff: Number.isFinite(finalSvd.kappa_eff) ? encodeMathScalar(Number(finalSvd.kappa_eff.toFixed(6))) : encodeMathScalar(finalSvd.kappa_eff),
        max_intermediate_kappa_eff: Number.isFinite(maxK) ? encodeMathScalar(Number(maxK.toFixed(6))) : encodeMathScalar(maxK),
        kappa_trajectory: kappas.map((v) => Number.isFinite(v) ? encodeMathScalar(Number(v.toFixed(6))) : encodeMathScalar(v)),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_analytical_float64_trace_cov: Number.isFinite(curTrace) ? encodeMathScalar(Number(curTrace.toFixed(6))) : encodeMathScalar(curTrace)
      }));
    }
  }
  dfs(M0, [], [], [], 0);

  const anyFullRank = validTrajectories.some((t) => t.achieves_full_rank);
  const anyRankLift = validTrajectories.some((t) => t.achieves_rank_lift);
  const terminalPoolStatus = validTrajectories.length === 0
    ? 'NO_ADMISSIBLE_TRAJECTORY_UNDER_CONSTRAINTS'
    : (anyFullRank ? 'QUALIFIED_FULL_RANK_CANDIDATE' : (anyRankLift ? 'PARTIAL_RANK_LIFT_ONLY' : 'EXHAUSTED_NO_QUALIFIED_CANDIDATE'));

  const decisionStatus = terminalPoolStatus === 'QUALIFIED_FULL_RANK_CANDIDATE'
    ? 'SELECT_QUALIFIED_TRAJECTORY_FRONTIER'
    : (terminalPoolStatus === 'PARTIAL_RANK_LIFT_ONLY'
      ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK'
      : (terminalPoolStatus === 'EXHAUSTED_NO_QUALIFIED_CANDIDATE'
        ? 'REFUSE_EXHAUSTED_CANDIDATE_POOL'
        : `REFUSE_${terminalPoolStatus}`));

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
    schema: EXPLORATORY_V07_SCHEMA,
    resource_cost_model: resourceCostModel,
    signed_cost_justification: allowSignedCosts ? opts.signed_cost_justification : null,
    pool_status: terminalPoolStatus,
    decision_status: decisionStatus,
    qualified_full_rank_trajectory_found: anyFullRank,
    valid_trajectory_count: validTrajectories.length,
    non_scalar_pareto_frontier: paretoFrontier,
    all_valid_trajectories: validTrajectories
  });
}

export function evaluateRobustSelectionPoliciesV7({
  M0 = [[1, 0]],
  candidateRows = [[1, 1], [0, 1], [-1, 1]],
  candidateLabels = null,
  rhoGrid = Array.from({ length: 19 }, (_, i) => Number((-0.9 + 0.1 * i).toFixed(2))),
  marginalVariances = null,
  abstainRegretMargin = null
}) {
  const poolQual = qualifyCandidatePoolV7(M0, candidateRows, candidateLabels, null);
  const m = Array.isArray(M0) ? M0.length + 1 : 0;
  const labels = poolQual.candidate_audits.map((a) => a.label);

  if (poolQual.pool_status === 'EMPTY_CANDIDATE_POOL' || poolQual.pool_status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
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
      schema: EXPLORATORY_V07_SCHEMA,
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
        schema: EXPLORATORY_V07_SCHEMA,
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
  const perCandidateRisks = candidateRows.map((row, cIdx) => {
    const isQual = qualifiedSet.has(cIdx);
    const M = [...M0, row];
    const perRho = covByRho.map(({ rho, cov }) => {
      if (!isQual) return { rho, mse: Infinity, rmse: Infinity, mseOls: Infinity, rmseOls: Infinity };
      const rGls = computeAnalyticalFloat64GlsTraceMseV7(M, cov, cov);
      const rOls = computeAnalyticalFloat64GlsTraceMseV7(M, identityM, cov);
      const mse = decodeMathScalar(rGls.full_state_mse).jsValue;
      const mseOls = decodeMathScalar(rOls.full_state_mse).jsValue;
      return { rho, mse, rmse: Math.sqrt(mse), mseOls, rmseOls: Math.sqrt(mseOls) };
    });
    return { index: cIdx, label: labels[cIdx], qualified: isQual, qualification_status: poolQual.candidate_audits[cIdx].qualification_status, perRho };
  });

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
      analytical_float64_oracle_rmse: bestIdx !== null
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
        worst_case_analytical_float64_gls_rmse: encodeMathScalar(Infinity, { reason: `Unqualified candidate (${cand.qualification_status})` }),
        worst_case_rmse_regret_matched_gls: encodeMathScalar(null, {
          kind: hasAnyQualified ? 'UNBOUNDED_POSITIVE_INFINITY' : 'MATHEMATICALLY_UNDEFINED',
          reason: hasAnyQualified ? 'Unbounded risk against finite qualified oracle.' : 'No finite qualified oracle exists.'
        }),
        worst_case_rmse_regret_ols: encodeMathScalar(null, {
          kind: hasAnyQualified ? 'UNBOUNDED_POSITIVE_INFINITY' : 'MATHEMATICALLY_UNDEFINED',
          reason: hasAnyQualified ? 'Unbounded OLS risk against finite qualified oracle.' : 'No finite qualified oracle exists.'
        })
      });
    }
    const maxRmse = Math.max(...cand.perRho.map((p) => p.rmse));
    const maxRegretGls = Math.max(...cand.perRho.map((p, rIdx) => p.rmse - decodeMathScalar(oracleSchedule[rIdx].analytical_float64_oracle_rmse).jsValue));
    const maxRegretOls = Math.max(...cand.perRho.map((p, rIdx) => p.rmseOls - decodeMathScalar(oracleSchedule[rIdx].analytical_float64_oracle_rmse).jsValue));
    return Object.freeze({
      index: cand.index,
      label: cand.label,
      qualification_status: cand.qualification_status,
      qualified_for_policy_selection: true,
      worst_case_analytical_float64_gls_rmse: encodeMathScalar(Number(maxRmse.toFixed(6))),
      worst_case_rmse_regret_matched_gls: encodeMathScalar(Number(maxRegretGls.toFixed(6))),
      worst_case_rmse_regret_ols: encodeMathScalar(Number(maxRegretOls.toFixed(6)))
    });
  });

  if (!hasAnyQualified) {
    return Object.freeze({
      schema: EXPLORATORY_V07_SCHEMA,
      pool_status: poolQual.pool_status,
      decision_status: poolQual.pool_status === 'PARTIAL_RANK_LIFT_ONLY' ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK' : 'REFUSE_EXHAUSTED_CANDIDATE_POOL',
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
  const minimaxRiskPick = [...qualProfiles].sort((a, b) => decodeMathScalar(a.worst_case_analytical_float64_gls_rmse).jsValue - decodeMathScalar(b.worst_case_analytical_float64_gls_rmse).jsValue)[0];
  const minimaxRegretPick = [...qualProfiles].sort((a, b) => decodeMathScalar(a.worst_case_rmse_regret_matched_gls).jsValue - decodeMathScalar(b.worst_case_rmse_regret_matched_gls).jsValue)[0];
  const abstainAmbiguous = abstainRegretMargin !== null && decodeMathScalar(minimaxRegretPick.worst_case_rmse_regret_matched_gls).jsValue > abstainRegretMargin;

  return Object.freeze({
    schema: EXPLORATORY_V07_SCHEMA,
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
