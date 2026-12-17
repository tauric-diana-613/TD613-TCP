/**
 * WILD FIELD ATLAS OF ACQUISITION — EXECUTABLE MATHEMATICAL KERNEL (v1.0)
 *
 * Dual Browser/Node ES Module implementing:
 *   - Exact BigInt Q RREF, KKT BLUE variance, and GEO-01 Operator Geometry (from v0.7)
 *   - Five-Stratum Claim-Relative Estimability (CLAIM-02..05 + Stratum 4 continuity)
 *   - Dual Exact-vs-Float64 Acquisition Step Analyzer + Schur-Complement Complementarity Law
 *   - Five-Objective Candidate Admissibility & Bounded SEQ-01 Sequential Trajectory Search
 *   - Chamber B Signed 2^k Inclusion-Exclusion & 3-Domain Mosaic Gluing Simulator
 *   - Chamber D Overdetermined (m > n) Fixed-OLS / Joint-Robust / Oracle-GLS Minimax Solver
 *   - Chamber F Exact Chi-Squared(df=1) Non-Central Detection Power (Separating ncp vs Power!)
 *   - Six Executable Cross-Chamber Comparative Workbench Compositions (incl. Sequential
 *     Precision-Examination Duality & Correlation-Assisted De-Eclipsing of CLAIM-05!)
 *   - Faithful Historical Replay Adapters (v0.5 CLAIM-04/XC-03 & v0.6 CLAIM-05/GEO-01/SEQ-01)
 *
 * Authority: exploratory_only = true · empirical_replication_credit = 0 · human_closure_required = true.
 */

export const ATLAS_MATH_SCHEMA = 'td613.wild-field-atlas.math-kernel/v1.0';
export const MATH_SCALAR_CODEC_SCHEMA = 'td613.acquisition-geometry.math-scalar/v1';

// =========================================================================
// 0. Lossless Typed Math Scalar Codec & Verification
// =========================================================================
export function encodeMathScalar(value, opts = {}) {
  if (value && typeof value === 'object' && value.__math_scalar === true) return value;
  if (opts.kind === 'NOT_APPLICABLE') return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'NOT_APPLICABLE', reason: opts.reason || 'NOT_APPLICABLE' });
  if (opts.kind === 'MATHEMATICALLY_UNDEFINED' || (typeof value === 'number' && Number.isNaN(value))) return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'MATHEMATICALLY_UNDEFINED', reason: opts.reason || 'MATHEMATICALLY_UNDEFINED' });
  if (opts.kind === 'UNBOUNDED_POSITIVE_INFINITY' || value === Infinity) return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'UNBOUNDED_POSITIVE_INFINITY', sign: '+', ...(opts.reason ? { reason: opts.reason } : {}) });
  if (opts.kind === 'UNBOUNDED_NEGATIVE_INFINITY' || value === -Infinity) return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'UNBOUNDED_NEGATIVE_INFINITY', sign: '-', ...(opts.reason ? { reason: opts.reason } : {}) });
  if (opts.kind === 'MISSING_UNDECLARED' || value === undefined || value === null) return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'MISSING_UNDECLARED', reason: opts.reason || 'MISSING_OR_UNDECLARED' });
  if (typeof value === 'number' && Number.isFinite(value)) return Object.freeze({ __math_scalar: true, codec: MATH_SCALAR_CODEC_SCHEMA, kind: 'FINITE', value });
  throw new TypeError(`Cannot encode value as typed math scalar: ${String(value)}`);
}

export function decodeMathScalar(encoded) {
  if (!encoded || typeof encoded !== 'object' || encoded.__math_scalar !== true) throw new TypeError('Invalid encoded math scalar');
  switch (encoded.kind) {
    case 'FINITE': return { kind: 'FINITE', jsValue: encoded.value, isFinite: true };
    case 'UNBOUNDED_POSITIVE_INFINITY': return { kind: 'UNBOUNDED_POSITIVE_INFINITY', jsValue: Infinity, isFinite: false };
    case 'UNBOUNDED_NEGATIVE_INFINITY': return { kind: 'UNBOUNDED_NEGATIVE_INFINITY', jsValue: -Infinity, isFinite: false };
    case 'MISSING_UNDECLARED': return { kind: 'MISSING_UNDECLARED', jsValue: undefined, isFinite: false };
    case 'MATHEMATICALLY_UNDEFINED': return { kind: 'MATHEMATICALLY_UNDEFINED', jsValue: NaN, isFinite: false };
    case 'NOT_APPLICABLE': return { kind: 'NOT_APPLICABLE', jsValue: null, isFinite: false };
    default: throw new TypeError(`Unknown math scalar kind: ${String(encoded.kind)}`);
  }
}

export function formatMathScalar(sc, digits = 6) {
  if (!sc || typeof sc !== 'object' || sc.__math_scalar !== true) return String(sc);
  if (sc.kind === 'FINITE') {
    const v = sc.value;
    if (v === 0) return '0';
    if (Math.abs(v) >= 1e7 || Math.abs(v) < 1e-4) return v.toExponential(Math.min(digits, 6));
    return Number(v.toFixed(digits)).toString();
  }
  if (sc.kind === 'UNBOUNDED_POSITIVE_INFINITY') return '+∞ (UNBOUNDED)';
  if (sc.kind === 'UNBOUNDED_NEGATIVE_INFINITY') return '-∞ (UNBOUNDED)';
  return sc.kind;
}

export function verifyLosslessMathReceiptRoundTrip(receipt) {
  let rawNonFinite = false;
  function scan(node) {
    if (typeof node === 'number' && !Number.isFinite(node)) { rawNonFinite = true; return; }
    if (Array.isArray(node)) { for (const x of node) scan(x); return; }
    if (node && typeof node === 'object') { for (const v of Object.values(node)) scan(v); }
  }
  scan(receipt);
  if (rawNonFinite) return { ok: false, checked_scalars: 0, reason: 'Raw non-finite JS number found outside encodeMathScalar' };
  const parsed = JSON.parse(JSON.stringify(receipt));
  let checked = 0;
  function walk(a, b) {
    if (a && typeof a === 'object' && a.__math_scalar === true) {
      if (!b || b.__math_scalar !== true || a.kind !== b.kind) return false;
      if (a.kind === 'FINITE' && a.value !== b.value) return false;
      checked += 1;
      return true;
    }
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!walk(a[i], b[i])) return false;
      return true;
    }
    if (a && typeof a === 'object') {
      if (!b || typeof b !== 'object') return false;
      for (const k of Object.keys(a)) if (!walk(a[k], b[k])) return false;
    }
    return true;
  }
  return { ok: walk(receipt, parsed), checked_scalars: checked };
}

// =========================================================================
// 1. Scale-Safe Linear Algebra, SVD, Cholesky & Exact Distribution Helpers
// =========================================================================
function dot(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
export function safeNorm2(v) {
  let m = 0; for (let i = 0; i < v.length; i++) { const av = Math.abs(v[i]); if (av > m) m = av; }
  if (m === 0) return 0;
  let s = 0; for (let i = 0; i < v.length; i++) { const q = v[i] / m; s += q * q; }
  return m * Math.sqrt(s);
}
function safeNormalizeRow(v) {
  const n = safeNorm2(v);
  return n > 0 ? v.map((x) => x / n) : v.slice();
}
function matMul(A, B) {
  const m = A.length, kLen = A[0].length, n = B[0].length;
  const out = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let i = 0; i < m; i++) for (let k = 0; k < kLen; k++) {
    const aik = A[i][k]; if (aik === 0) continue;
    for (let j = 0; j < n; j++) out[i][j] += aik * B[k][j];
  }
  return out;
}
function transpose(A) { return Array.from({ length: A[0].length }, (_, j) => Array.from({ length: A.length }, (_, i) => A[i][j])); }

export function invertMatrixFloat(S) {
  // ATLAS-03 remediation: scale-normalize before pivoting so well-conditioned small-scale
  // SPD matrices (e.g. 1e-16 * I_3, kappa = 1) never trigger spurious absolute-pivot failure.
  const n = S.length;
  let scale = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const av = Math.abs(S[i][j]);
    if (!Number.isFinite(av)) return null;
    if (av > scale) scale = av;
  }
  if (scale === 0) return null;
  const invScale = 1 / scale;
  const aug = S.map((row, i) => [
    ...row.map((v) => v * invScale),
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  ]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    if (Math.abs(aug[pivot][col]) <= 1e-15) return null;
    if (pivot !== col) { const t = aug[col]; aug[col] = aug[pivot]; aug[pivot] = t; }
    const pv = aug[col][col];
    for (let c = 0; c < 2 * n; c++) aug[col][c] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col || aug[r][col] === 0) continue;
      const f = aug[r][col];
      for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[col][c];
    }
  }
  return aug.map((row) => row.slice(n).map((v) => v * invScale));
}

export function jacobiSymEigenvalues(M, maxIter = 160) {
  const n = M.length;
  if (n === 1) return { eigenvalues: [M[0][0]], eigenvectors: [[1]] };
  const A = M.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const diagScale = Math.max(1e-300, ...A.map((r, i) => Math.abs(r[i])));
  for (let iter = 0; iter < maxIter; iter++) {
    let maxOff = 0, p = 0, q = 1;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const av = Math.abs(A[i][j]); if (av > maxOff) { maxOff = av; p = i; q = j; } }
    if (maxOff <= 1e-15 * diagScale) break;
    const diff = A[q][q] - A[p][p];
    let t = Math.abs(diff) <= 1e-30 * Math.abs(A[p][q]) ? 1 : ((diff >= 0 ? 1 : -1) / (Math.abs(diff / (2 * A[p][q])) + Math.sqrt((diff / (2 * A[p][q])) ** 2 + 1)));
    const c = 1 / Math.sqrt(1 + t * t), s = t * c, tau = s / (1 + c);
    const App = A[p][p], Aqq = A[q][q], Apq = A[p][q];
    A[p][p] = App - t * Apq; A[q][q] = Aqq + t * Apq; A[p][q] = 0; A[q][p] = 0;
    for (let k = 0; k < n; k++) if (k !== p && k !== q) {
      const akp = A[k][p], akq = A[k][q];
      A[k][p] = akp - s * (akq + tau * akp); A[p][k] = A[k][p];
      A[k][q] = akq + s * (akp - tau * akq); A[q][k] = A[k][q];
    }
    for (let r = 0; r < n; r++) {
      const vrp = V[r][p], vrq = V[r][q];
      V[r][p] = vrp - s * (vrq + tau * vrp); V[r][q] = vrq + s * (vrp - tau * vrq);
    }
  }
  return { eigenvalues: A.map((r, i) => r[i]).sort((a, b) => b - a), eigenvectors: V };
}

export function validateCovarianceShared(cov, expectedDim, opts = {}) {
  const requireSPD = opts.requireStrictlyPositiveDefinite !== false;
  const maxCovCond = opts.max_covariance_condition_number != null ? Number(opts.max_covariance_condition_number) : 1e10;
  const reject = (code, reason) => Object.freeze({ valid: false, code, reason, positive_definite: false });
  if (!Array.isArray(cov) || cov.length !== expectedDim || cov.some((r) => !Array.isArray(r) || r.length !== expectedDim)) {
    return reject('INVALID_NOISE_COVARIANCE_DIMENSIONS', `Expected ${expectedDim}x${expectedDim}`);
  }
  let maxAbs = 0;
  for (let i = 0; i < expectedDim; i++) for (let j = 0; j < expectedDim; j++) {
    const v = cov[i][j]; if (typeof v !== 'number' || !Number.isFinite(v)) return reject('NONFINITE_NOISE_COVARIANCE', 'Non-finite entry');
    if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
  }
  if (maxAbs === 0) return reject('SINGULAR_NOISE_COVARIANCE', 'Zero matrix');
  const scaled = cov.map((r) => r.map((v) => v / maxAbs));
  for (let i = 0; i < expectedDim; i++) for (let j = i + 1; j < expectedDim; j++) {
    if (Math.abs(scaled[i][j] - scaled[j][i]) > 1e-10) return reject('ASYMMETRIC_NOISE_COVARIANCE', 'Asymmetric');
  }
  const sym = scaled.map((r, i) => r.map((v, j) => 0.5 * (v + scaled[j][i])));
  const eigs = jacobiSymEigenvalues(sym).eigenvalues;
  const eMax = Math.max(...eigs), eMin = Math.min(...eigs);
  if (eigs.some((e) => !Number.isFinite(e) || e < -1e-10 * Math.max(1e-12, Math.abs(eMax)))) return reject('INDEFINITE_NOISE_COVARIANCE', 'Negative eigenvalue');
  const isSing = eMin <= 1e-12 * Math.max(1e-12, eMax);
  if (requireSPD && isSing) return reject('SINGULAR_NOISE_COVARIANCE', 'Singular covariance');
  const cond = isSing ? Infinity : (eMax / eMin);
  if (requireSPD && Number.isFinite(maxCovCond) && cond > maxCovCond) return reject('NEAR_SINGULAR_NOISE_COVARIANCE', `Condition ${cond.toExponential(2)} exceeds ceiling`);
  return Object.freeze({ valid: true, code: 'SPD_VERIFIED', positive_definite: !isSing, scale: maxAbs, covariance_condition_number: encodeMathScalar(cond) });
}

export function choleskyLowerValidated(cov, opts = {}) {
  const n = cov.length;
  const val = validateCovarianceShared(cov, n, { requireStrictlyPositiveDefinite: true, ...opts });
  if (!val.valid) return { ok: false, validation: val, Lunit: null };
  const s = val.scale, invS = 1 / s;
  const Lunit = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let acc = 0.5 * (cov[i][j] + cov[j][i]) * invS;
    for (let k = 0; k < j; k++) acc -= Lunit[i][k] * Lunit[j][k];
    if (i === j) { if (!Number.isFinite(acc) || acc <= 1e-14) return { ok: false, validation: val, Lunit: null }; Lunit[i][j] = Math.sqrt(acc); }
    else Lunit[i][j] = acc / Lunit[j][j];
  }
  return { ok: true, validation: val, Lunit, scale: s, sqrtScale: Math.sqrt(s) };
}

export function whitenMatrix(M, cov, opts = {}) {
  const chol = choleskyLowerValidated(cov, opts);
  if (!chol.ok) return { ok: false, validation: chol.validation, whitenedM: null };
  const { Lunit, sqrtScale } = chol, invSqrt = 1 / sqrtScale;
  const m = M.length, d = M[0].length;
  const W = Array.from({ length: m }, () => new Array(d).fill(0));
  for (let c = 0; c < d; c++) for (let i = 0; i < m; i++) {
    let acc = M[i][c] * invSqrt;
    for (let k = 0; k < i; k++) acc -= Lunit[i][k] * W[k][c];
    W[i][c] = acc / Lunit[i][i];
  }
  return { ok: true, validation: chol.validation, whitenedM: W };
}

export function computeScaleSafeSvd(M) {
  const m = M.length, n = M[0].length;
  let maxAbs = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const av = Math.abs(M[i][j]); if (av > maxAbs) maxAbs = av; }
  if (maxAbs === 0) {
    return { m, n, rank: 0, nullity: n, singular_values: new Array(n).fill(0), right_singular_vectors: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))), left_singular_vectors: [], sigma_max: 0, sigma_min_nonzero: 0, kappa_eff: Infinity, rank_tolerance: 0, subthreshold_nonzero_singular_values: [] };
  }
  const rows = Math.max(m, n);
  const cols = Array.from({ length: n }, (_, j) => { const col = new Array(rows).fill(0); for (let i = 0; i < m; i++) col[i] = M[i][j] / maxAbs; return col; });
  const V = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOrth = 0;
    for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
      let a = 0, b = 0, g = 0;
      for (let k = 0; k < rows; k++) { const ci = cols[i][k], cj = cols[j][k]; a += ci * ci; b += cj * cj; g += ci * cj; }
      const np = Math.sqrt(a * b); if (np < 1e-30) continue;
      const err = Math.abs(g) / np; if (err > maxOrth) maxOrth = err; if (err < 1e-15) continue;
      const z = (b - a) / (2 * g);
      const t = Math.abs(z) < 1e-15 ? 1 : ((Math.sign(z) || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)));
      const c = 1 / Math.sqrt(1 + t * t), s = t * c;
      for (let k = 0; k < rows; k++) { const ci = cols[i][k], cj = cols[j][k]; cols[i][k] = c * ci - s * cj; cols[j][k] = s * ci + c * cj; }
      for (let k = 0; k < n; k++) { const vi = V[i][k], vj = V[j][k]; V[i][k] = c * vi - s * vj; V[j][k] = s * vi + c * vj; }
    }
    if (maxOrth < 1e-15) break;
  }
  const pairs = cols.map((col, idx) => {
    const ns = safeNorm2(col);
    return { sv: maxAbs * ns, vec: V[idx], u: ns > 0 ? col.slice(0, m).map((v) => v / ns) : new Array(m).fill(0) };
  }).sort((a, b) => b.sv - a.sv);
  const sv = pairs.map((x) => x.sv), sMax = sv[0] || 0;
  const rankTol = Math.max(m, n) * sMax * 1e-12;
  const rank = sv.filter((x) => x > rankTol).length;
  const sMinNz = rank > 0 ? sv[rank - 1] : 0;
  return {
    m, n, rank, nullity: n - rank, singular_values: sv,
    right_singular_vectors: pairs.map((x) => x.vec),
    left_singular_vectors: pairs.slice(0, rank).map((x) => x.u),
    sigma_max: sMax, sigma_min_nonzero: sMinNz,
    kappa_eff: sMinNz > 0 ? (sMax / sMinNz) : Infinity,
    rank_tolerance: rankTol,
    subthreshold_nonzero_singular_values: sv.filter((x) => x > 0 && x <= rankTol)
  };
}

// Accurate Normal CDF & Chi2(df=1) non-central power (Abramowitz & Stegun 7.1.26, |err| < 1.5e-7)
export function normalCdf(z) {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

export function chi2Df1DetectionPower(ncp, alpha = 0.05) {
  // For chi^2_1(ncp), Z ~ N(sqrt(ncp), 1), reject iff |Z| > z_{1 - alpha/2}
  const zCrit = alpha === 0.01 ? 2.5758293 : (alpha === 0.10 ? 1.6448536 : 1.9599639845);
  const mu = Math.sqrt(Math.max(0, ncp));
  return Math.min(1, Math.max(0, (1 - normalCdf(zCrit - mu)) + normalCdf(-zCrit - mu)));
}

// =========================================================================
// 2. Exact BigInt Q Arithmetic, Block Certifier, KKT BLUE & GEO-01 Geometry
// =========================================================================
function bigGcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b !== 0n) { const t = a % b; a = b; b = t; } return a; }
function qMake(n, d = 1n) { if (d === 0n) throw new RangeError('Zero denom'); if (n === 0n) return [0n, 1n]; if (d < 0n) { n = -n; d = -d; } const g = bigGcd(n, d); return [n / g, d / g]; }
function qAdd(a, b) { return qMake(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
function qSub(a, b) { return qMake(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
function qMul(a, b) { return qMake(a[0] * b[0], a[1] * b[1]); }
function qDiv(a, b) { return qMake(a[0] * b[1], a[1] * b[0]); }
function qNeg(a) { return [-a[0], a[1]]; }
function qToString(q) { return q[1] === 1n ? q[0].toString() : `${q[0]}/${q[1]}`; }
function qMaxBitLen(q) { return Math.max((q[0] < 0n ? -q[0] : q[0]).toString(2).length, q[1].toString(2).length); }
function qToNumber(q) {
  if (q[0] === 0n) return 0;
  const sign = q[0] < 0n ? -1 : 1, ns = (q[0] < 0n ? -q[0] : q[0]).toString(), ds = q[1].toString();
  const nl = Number(ns.slice(0, 16)) / Math.pow(10, Math.min(16, ns.length) - 1);
  const dl = Number(ds.slice(0, 16)) / Math.pow(10, Math.min(16, ds.length) - 1);
  return sign * (nl / dl) * Math.pow(10, (ns.length - 1) - (ds.length - 1));
}
function qSqrtToNumber(q) {
  if (q[0] === 0n) return 0; if (q[0] < 0n) return NaN;
  const ns = q[0].toString(), ds = q[1].toString();
  const nl = Number(ns.slice(0, 16)) / Math.pow(10, Math.min(16, ns.length) - 1);
  const dl = Number(ds.slice(0, 16)) / Math.pow(10, Math.min(16, ds.length) - 1);
  const ed = (ns.length - 1) - (ds.length - 1), he = Math.floor(ed / 2), re = ed - 2 * he;
  return Math.sqrt((nl / dl) * Math.pow(10, re)) * Math.pow(10, he);
}
export function numberToExactQ(val) {
  const n = Number(val); if (!Number.isFinite(n)) throw new TypeError('Non-finite Q input');
  if (n === 0) return [0n, 1n];
  const [mant, expS] = n.toExponential().split('e'), exp = parseInt(expS, 10);
  const neg = mant.startsWith('-'), clean = neg ? mant.slice(1) : mant, parts = clean.split('.');
  const fracLen = parts[1] ? parts[1].length : 0, digits = BigInt(parts[0] + (parts[1] || ''));
  const signed = neg ? -digits : digits, netExp = exp - fracLen;
  return netExp >= 0 ? qMake(signed * (10n ** BigInt(netExp)), 1n) : qMake(signed, 10n ** BigInt(-netExp));
}

function exactRrefAndNullspaceQ(matQ, maxBitLen = 4096) {
  const m = matQ.length, n = matQ[0].length;
  const A = matQ.map((r) => r.map((q) => [q[0], q[1]]));
  const pivCols = []; let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    let pvIdx = -1; for (let r = row; r < m; r++) if (A[r][col][0] !== 0n) { pvIdx = r; break; }
    if (pvIdx < 0) continue;
    if (pvIdx !== row) { const t = A[row]; A[row] = A[pvIdx]; A[pvIdx] = t; }
    const pv = A[row][col];
    for (let c = col; c < n; c++) { A[row][c] = qDiv(A[row][c], pv); if (qMaxBitLen(A[row][c]) > maxBitLen) return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' }; }
    for (let r = 0; r < m; r++) {
      if (r === row || A[r][col][0] === 0n) continue;
      const f = A[r][col];
      for (let c = col; c < n; c++) { A[r][c] = qSub(A[r][c], qMul(f, A[row][c])); if (qMaxBitLen(A[r][c]) > maxBitLen) return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' }; }
    }
    pivCols.push(col); row++;
  }
  const pSet = new Set(pivCols), freeCols = [];
  for (let c = 0; c < n; c++) if (!pSet.has(c)) freeCols.push(c);
  const nullBasis = freeCols.map((fc) => {
    const z = Array.from({ length: n }, () => [0n, 1n]); z[fc] = [1n, 1n];
    for (let r = 0; r < pivCols.length; r++) z[pivCols[r]] = qNeg(A[r][fc]);
    return z;
  });
  return { budgetExceeded: false, rank: pivCols.length, pivotCols: pivCols, freeCols, nullspaceBasisQ: nullBasis };
}

function solveExactLinearSystemQ(AQ, bQ, maxBitLen = 4096) {
  const N = AQ.length;
  const aug = AQ.map((r, i) => [...r.map((q) => [q[0], q[1]]), [bQ[i][0], bQ[i][1]]]);
  for (let col = 0; col < N; col++) {
    let pvIdx = -1; for (let r = col; r < N; r++) if (aug[r][col][0] !== 0n) { pvIdx = r; break; }
    if (pvIdx < 0) return { ok: false, reason: 'SINGULAR_KKT_SYSTEM' };
    if (pvIdx !== col) { const t = aug[col]; aug[col] = aug[pvIdx]; aug[pvIdx] = t; }
    const pv = aug[col][col];
    for (let c = col; c <= N; c++) { aug[col][c] = qDiv(aug[col][c], pv); if (qMaxBitLen(aug[col][c]) > maxBitLen) return { ok: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' }; }
    for (let r = 0; r < N; r++) {
      if (r === col || aug[r][col][0] === 0n) continue;
      const f = aug[r][col];
      for (let c = col; c <= N; c++) { aug[r][c] = qSub(aug[r][c], qMul(f, aug[col][c])); if (qMaxBitLen(aug[r][c]) > maxBitLen) return { ok: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' }; }
    }
  }
  return { ok: true, x: aug.map((r) => r[N]) };
}

export function solveExactBlueVarianceQ(M, claimVector, obsCovOrNull = null, opts = {}) {
  const m = M.length, n = M[0].length, maxDim = opts.exact_q_kkt_max_dim ?? 24, maxBit = opts.exact_q_max_bit_length ?? 4096;
  if (m > maxDim || n > maxDim) return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_DIMENSION_BUDGET' });
  const mq = M.map((r) => r.map(numberToExactQ)), cq = claimVector.map(numberToExactQ);
  const rref = exactRrefAndNullspaceQ(mq, maxBit);
  if (rref.budgetExceeded) return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_BIT_BUDGET' });
  const piv = rref.pivotCols, r = piv.length;
  if (m + r > maxDim) return Object.freeze({ resolved: false, reason: 'EXACT_VARIANCE_EXCEEDS_Q_DIMENSION_BUDGET' });
  const sigQ = obsCovOrNull ? obsCovOrNull.map((row) => row.map(numberToExactQ)) : Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? [1n, 1n] : [0n, 1n])));
  const N = m + r, K = Array.from({ length: N }, () => Array.from({ length: N }, () => [0n, 1n])), rhs = Array.from({ length: N }, () => [0n, 1n]);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) K[i][j] = sigQ[i][j];
    for (let k = 0; k < r; k++) { K[i][m + k] = mq[i][piv[k]]; K[m + k][i] = mq[i][piv[k]]; }
  }
  for (let k = 0; k < r; k++) rhs[m + k] = cq[piv[k]];
  const sol = solveExactLinearSystemQ(K, rhs, maxBit);
  if (!sol.ok) return Object.freeze({ resolved: false, reason: sol.reason });
  const aQ = sol.x.slice(0, m), lamQ = sol.x.slice(m, N);
  let varQ = [0n, 1n], dualQ = [0n, 1n];
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (aQ[i][0] !== 0n && aQ[j][0] !== 0n && sigQ[i][j][0] !== 0n) varQ = qAdd(varQ, qMul(qMul(aQ[i], sigQ[i][j]), aQ[j]));
  for (let k = 0; k < r; k++) dualQ = qSub(dualQ, qMul(cq[piv[k]], lamQ[k]));
  return Object.freeze({
    resolved: true, exact_rank_Q: r, kkt_identity_verified: varQ[0] * dualQ[1] === dualQ[0] * varQ[1],
    exact_blue_weights_Q: aQ.map(qToString), exact_blue_variance_Q_pair: varQ, exact_blue_variance_Q: qToString(varQ),
    exact_blue_variance_float: qToNumber(varQ), exact_blue_sd_float: qSqrtToNumber(varQ)
  });
}

export function solveExactOperatorGeometryQ(M, obsCovOrNull = null, opts = {}) {
  const m = M.length, n = M[0].length, maxDim = opts.exact_q_operator_max_dim ?? opts.exact_q_kkt_max_dim ?? 24, maxBit = opts.exact_q_max_bit_length ?? 4096;
  if (m > maxDim || n > maxDim) return Object.freeze({ resolved: false, status: 'COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED', rows: m, latent_dimension: n, rank_Q: null, nullity_Q: null, residual_df_Q: null, exact_total_blue_variance_Q: null, exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'DIMENSION_BUDGET' }) });
  const rref = exactRrefAndNullspaceQ(M.map((r) => r.map(numberToExactQ)), maxBit);
  if (rref.budgetExceeded) return Object.freeze({ resolved: false, status: 'COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED', rows: m, latent_dimension: n, rank_Q: null, nullity_Q: null, residual_df_Q: null, exact_total_blue_variance_Q: null, exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: rref.reason }) });
  const rankQ = rref.rank, nullityQ = n - rankQ, dfQ = m - rankQ;
  if (nullityQ > 0) return Object.freeze({ resolved: true, status: 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED', rows: m, latent_dimension: n, rank_Q: rankQ, nullity_Q: nullityQ, residual_df_Q: dfQ, exact_total_blue_variance_Q: null, exact_total_blue_variance_float: encodeMathScalar(Infinity) });
  const coordQ = []; let sumQ = [0n, 1n]; let allOk = true;
  for (let j = 0; j < n; j++) {
    const ej = Array.from({ length: n }, (_, k) => (k === j ? 1 : 0));
    const kkt = solveExactBlueVarianceQ(M, ej, obsCovOrNull, opts);
    if (!kkt.resolved) return Object.freeze({ resolved: false, status: 'EXACT_FULL_RANK_Q_VARIANCE_BUDGET_EXCEEDED', rows: m, latent_dimension: n, rank_Q: rankQ, nullity_Q: 0, residual_df_Q: dfQ, exact_total_blue_variance_Q: null, exact_total_blue_variance_float: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: kkt.reason }) });
    if (!kkt.kkt_identity_verified) allOk = false;
    coordQ.push(kkt.exact_blue_variance_Q); sumQ = qAdd(sumQ, kkt.exact_blue_variance_Q_pair);
  }
  return Object.freeze({ resolved: true, status: 'EXACT_Q_FULL_RANK_FINITE_VARIANCE', rows: m, latent_dimension: n, rank_Q: rankQ, nullity_Q: 0, residual_df_Q: dfQ, all_kkt_identities_verified: allOk, exact_coordinate_variances_Q: coordQ, exact_total_blue_variance_Q: qToString(sumQ), exact_total_blue_variance_float: encodeMathScalar(qToNumber(sumQ)) });
}

export function certifyExactClaimCapacityAwareQ(M, claimVector, opts = {}) {
  const m = M.length, n = M[0].length, maxActive = opts.exact_q_sparse_max_active_dim ?? 12, maxBit = opts.exact_q_max_bit_length ?? 4096;
  const cq = claimVector.map(numberToExactQ), mq = M.map((r) => r.map(numberToExactQ));
  for (let j = 0; j < n; j++) {
    if (cq[j][0] === 0n) continue;
    let zero = true; for (let i = 0; i < m; i++) if (mq[i][j][0] !== 0n) { zero = false; break; }
    if (zero) return Object.freeze({ certified: true, certification_method: 'STRUCTURAL_ZERO_COLUMN_EXACT_WITNESS', status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q', exact_full_operator_rank_Q: null, exact_min_nullspace_exposure_per_unit_latent: Math.abs(qToNumber(cq[j])), exact_nullspace_witness: { coordinate_index: j, exact_inner_product_c_dot_z_Q: qToString(cq[j]) } });
  }
  const nzRows = Array.from({ length: n }, () => []), nzCols = Array.from({ length: m }, () => []);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (mq[i][j][0] !== 0n) { nzCols[i].push(j); nzRows[j].push(i); }
  const visC = new Uint8Array(n), visR = new Uint8Array(m), comps = [];
  for (let sc = 0; sc < n; sc++) {
    if (visC[sc] || !nzRows[sc].length) continue;
    const cc = [], cr = [], q = [sc]; visC[sc] = 1;
    while (q.length) {
      const c = q.pop(); cc.push(c);
      for (const r of nzRows[c]) if (!visR[r]) { visR[r] = 1; cr.push(r); for (const c2 of nzCols[r]) if (!visC[c2]) { visC[c2] = 1; q.push(c2); } }
    }
    cc.sort((a, b) => a - b); cr.sort((a, b) => a - b);
    comps.push({ rows: cr, cols: cc, touchesClaim: cc.some((c) => cq[c][0] !== 0n) });
  }
  let overBudget = null, allRankKnown = true, totalRank = 0;
  for (const comp of comps) {
    if (comp.rows.length > maxActive || comp.cols.length > maxActive) { allRankKnown = false; if (comp.touchesClaim) overBudget = comp; continue; }
    const subM = comp.rows.map((r) => comp.cols.map((c) => mq[r][c]));
    const resM = exactRrefAndNullspaceQ(subM, maxBit);
    if (resM.budgetExceeded) { allRankKnown = false; if (comp.touchesClaim) overBudget = { ...comp, reason: resM.reason }; continue; }
    totalRank += resM.rank;
    if (!comp.touchesClaim) continue;
    const subC = comp.cols.map((c) => cq[c]);
    const resAug = exactRrefAndNullspaceQ([...subM, subC], maxBit);
    if (resAug.budgetExceeded) { overBudget = { ...comp, reason: resAug.reason }; continue; }
    if (resAug.rank !== resM.rank) {
      let maxExp = 0, witness = null;
      for (const zSub of resM.nullspaceBasisQ) {
        let ip = [0n, 1n]; for (let k = 0; k < comp.cols.length; k++) ip = qAdd(ip, qMul(subC[k], zSub[k]));
        if (ip[0] !== 0n) {
          const zn = safeNorm2(zSub.map(qToNumber)), ipn = qToNumber(ip), exp = zn > 0 ? Math.abs(ipn) / zn : Infinity;
          if (exp > maxExp) maxExp = exp;
          if (!witness) { const sp = {}; comp.cols.forEach((oc, idx) => { if (zSub[idx][0] !== 0n) sp[oc] = qToString(zSub[idx]); }); witness = { component_columns: comp.cols, sparse_nullspace_vector_Q: sp, exact_inner_product_c_dot_z_Q: qToString(ip) }; }
        }
      }
      return Object.freeze({ certified: true, certification_method: comps.length > 1 || n > 12 ? 'SPARSE_BLOCK_EXACT_Q_WITNESS' : 'DENSE_EXACT_Q_RREF', status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q', exact_full_operator_rank_Q: allRankKnown ? totalRank : null, exact_min_nullspace_exposure_per_unit_latent: maxExp, exact_nullspace_witness: witness, component_count: comps.length });
    }
  }
  if (overBudget) {
    return Object.freeze({ certified: false, certification_method: 'BUDGET_REFUSAL_HONEST_UNRESOLVED', status: 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY', exact_full_operator_rank_Q: null, largest_unresolved_component: { rows: overBudget.rows.length, cols: overBudget.cols.length }, exact_min_nullspace_exposure_per_unit_latent: 0, component_count: comps.length });
  }
  return Object.freeze({ certified: true, certification_method: comps.length > 1 && n > maxActive ? 'SPARSE_BLOCK_EXACT_Q_RREF' : 'DENSE_EXACT_Q_RREF', status: 'EXACTLY_ESTIMABLE_OVER_Q', exact_full_operator_rank_Q: allRankKnown ? totalRank : null, exact_min_nullspace_exposure_per_unit_latent: 0, component_count: comps.length });
}

function decomposeClaim(basis, c) {
  const n = c.length, cNorm = safeNorm2(c), cObs = new Array(n).fill(0);
  for (const q of basis) { const cf = dot(c, q); for (let i = 0; i < n; i++) cObs[i] += cf * q[i]; }
  const cPerp = c.map((x, i) => x - cObs[i]), obsN = safeNorm2(cObs), perpN = safeNorm2(cPerp);
  return { c_parallel: cObs, c_perp: cPerp, claim_norm: cNorm, c_parallel_norm: obsN, c_perp_norm: perpN, recoverable_fraction: cNorm > 0 ? obsN / cNorm : 0, nullspace_blind_fraction: cNorm > 0 ? perpN / cNorm : 0 };
}

// =========================================================================
// 3. Chamber A — Unified Five-Stratum Claim Evaluator (v0.7) + Historical Replays
// =========================================================================
export function evaluateClaimRelativeV7(M, claimVector, opts = {}) {
  const cNorm = safeNorm2(claimVector); if (cNorm <= 0) throw new TypeError('claimVector must be nonzero');
  const relTol = opts.relative_numerical_tolerance != null ? Number(opts.relative_numerical_tolerance) : 1e-9;
  const minProxyFloor = opts.min_inverse_sd_proxy != null ? Number(opts.min_inverse_sd_proxy) : 1e-3;
  const s1 = certifyExactClaimCapacityAwareQ(M, claimVector, opts);
  const rawSvd = computeScaleSafeSvd(M);
  const l2Decomp = decomposeClaim(rawSvd.right_singular_vectors.slice(0, rawSvd.rank), claimVector);
  const exactOutsideQ = s1.certified && s1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q';
  const exactEstimableQ = s1.certified && s1.status === 'EXACTLY_ESTIMABLE_OVER_Q';

  let effM = null, noiseModel = 'UNDECLARED', covError = null, obsCovRaw = null;
  if (opts.observation_noise_covariance != null) {
    obsCovRaw = opts.observation_noise_covariance;
    const wh = whitenMatrix(M, obsCovRaw, { max_covariance_condition_number: opts.max_covariance_condition_number ?? 1e10 });
    noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    if (!wh.ok) covError = wh.validation; else effM = wh.whitenedM;
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') { effM = M; noiseModel = 'UNIT_ISOTROPIC'; }

  let wSvd = null, wDecomp = null, projStd = null, projVar = null;
  if (effM) {
    wSvd = computeScaleSafeSvd(effM);
    wDecomp = decomposeClaim(wSvd.right_singular_vectors.slice(0, wSvd.rank), claimVector);
    const terms = [];
    for (let k = 0; k < wSvd.rank; k++) { const cf = dot(wSvd.right_singular_vectors[k], claimVector); if (Math.abs(cf) > 0) terms.push(cf / wSvd.singular_values[k]); }
    projStd = terms.length ? safeNorm2(terms) : 0;
    projVar = Number.isFinite(projStd) ? (projStd <= 1e150 ? projStd * projStd : Infinity) : Infinity;
  }

  const exactOpRank = s1.exact_full_operator_rank_Q;
  const rawTrunc = (exactOpRank !== null && rawSvd.rank < exactOpRank) || rawSvd.subthreshold_nonzero_singular_values.length > 0;
  const wTrunc = wSvd ? ((exactOpRank !== null && wSvd.rank < exactOpRank) || wSvd.subthreshold_nonzero_singular_values.length > 0) : false;
  const anyTrunc = rawTrunc || wTrunc;
  const actDecomp = wDecomp || l2Decomp;
  const actRetained = actDecomp.nullspace_blind_fraction <= relTol;
  const cDroppedNorm = actDecomp.c_perp_norm;
  const claimDroppedNonzero = anyTrunc ? (cDroppedNorm > 0) : (cDroppedNorm > 1e-13 * cNorm);
  const claimTouchesTrunc = anyTrunc && cDroppedNorm > 0;
  const smallCoeffTrunc = exactEstimableQ && anyTrunc && actRetained && cDroppedNorm > 0;
  const largeCoeffEclipse = exactEstimableQ && !actRetained;

  let stratum3, kktUsed = null, droppedVar = 0;
  if (covError) {
    stratum3 = { status: 'INVALID_NOISE_COVARIANCE', error_code: covError.code, retained_subspace_projected_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }), exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }), practical_recovery_refused: true };
  } else if (!effM) {
    stratum3 = { status: 'UNDECLARED_NOISE_MODEL', exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }), practical_recovery_refused: true };
  } else if (exactOutsideQ) {
    stratum3 = { status: 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE', exact_algebraic_nullspace_component_norm: Math.max(cDroppedNorm, s1.exact_min_nullspace_exposure_per_unit_latent || 0), retained_subspace_projected_std: encodeMathScalar(projStd), exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }), exact_claim_worst_case_nullspace_error: encodeMathScalar(Infinity), practical_recovery_refused: true };
  } else if (exactEstimableQ && (anyTrunc || largeCoeffEclipse || claimDroppedNonzero || opts.force_exact_kkt_q)) {
    const kkt = solveExactBlueVarianceQ(M, claimVector, obsCovRaw, opts);
    kktUsed = kkt;
    if (kkt.resolved) {
      const eSd = kkt.exact_blue_sd_float, eVar = kkt.exact_blue_variance_float;
      const invProxy = eSd > 0 && Number.isFinite(eSd) ? cNorm / eSd : 0;
      droppedVar = Math.max(0, eVar - projVar);
      const omitFrac = eVar > 0 ? droppedVar / eVar : 0;
      const smallVarEclipse = smallCoeffTrunc && (omitFrac > 1e-6 || (projStd > 0 && eSd / projStd > 1 + 1e-6));
      const orthTrunc = anyTrunc && cDroppedNorm === 0 && omitFrac <= 1e-12;
      const status = orthTrunc ? (invProxy >= minProxyFloor ? 'EXACT_CLAIM_CERTIFIED_ORTHOGONAL_TO_FLOAT64_TRUNCATED_DIRECTION' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE')
        : (smallVarEclipse ? (invProxy < minProxyFloor || omitFrac > 0.01 ? 'PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE' : 'EXACT_Q_RESOLVED_FLOAT64_TRUNCATED_SMALL_VARIANCE_CONTRIBUTION')
          : (largeCoeffEclipse ? (invProxy < minProxyFloor ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE' : 'NUMERICALLY_ECLIPSED_IN_FLOAT64_DESPITE_FINITE_EXACT_VARIANCE')
            : (invProxy >= minProxyFloor ? 'EXACT_Q_BLUE_RESOLVED_WITH_FLOAT64_RESIDUAL_AUDIT' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE')));
      stratum3 = {
        status, exact_algebraic_nullspace_component_norm: 0, small_coefficient_variance_eclipse_detected: smallVarEclipse,
        exact_kkt_q_resolution: { resolved: true, kkt_identity_verified: kkt.kkt_identity_verified, exact_blue_variance_Q: kkt.exact_blue_variance_Q, exact_blue_weights_Q: kkt.exact_blue_weights_Q },
        retained_subspace_projected_std: encodeMathScalar(projStd), retained_subspace_projected_variance: encodeMathScalar(projVar),
        truncated_direction_variance_contribution: encodeMathScalar(droppedVar), omitted_variance_fraction: Number(omitFrac.toFixed(8)),
        exact_claim_blue_std: encodeMathScalar(eSd), exact_claim_blue_variance: encodeMathScalar(eVar),
        exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
        practical_recovery_refused: orthTrunc ? (invProxy < minProxyFloor) : (invProxy < minProxyFloor || omitFrac > 0.01 || largeCoeffEclipse || (anyTrunc && cDroppedNorm > 0))
      };
    } else {
      stratum3 = {
        status: smallCoeffTrunc ? 'UNRESOLVED_EXACT_VARIANCE_UNDER_FLOAT64_TRUNCATION_BUDGET_REFUSAL' : 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_EXACT_VARIANCE_UNRESOLVED',
        exact_algebraic_nullspace_component_norm: 0, exact_kkt_q_resolution: kkt,
        retained_subspace_projected_std: encodeMathScalar(projStd), projected_variance_cannot_acquire_exact_standing: true,
        exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: kkt.reason }),
        exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
        practical_recovery_refused: true
      };
    }
  } else if (!s1.certified) {
    stratum3 = { status: 'NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY', retained_subspace_projected_std: encodeMathScalar(projStd), exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }), exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }), practical_recovery_refused: true };
  } else {
    const invProxy = projStd > 0 ? cNorm / projStd : Infinity;
    stratum3 = { status: invProxy >= minProxyFloor ? 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE', exact_algebraic_nullspace_component_norm: 0, small_coefficient_variance_eclipse_detected: false, retained_subspace_projected_std: encodeMathScalar(projStd), truncated_direction_variance_contribution: encodeMathScalar(0), exact_claim_blue_std: encodeMathScalar(projStd), exact_claim_blue_variance: encodeMathScalar(projVar), exact_claim_worst_case_nullspace_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }), practical_recovery_refused: invProxy < minProxyFloor };
  }

  // Stratum 4 (Restored)
  const omittedNorm = Math.max(cDroppedNorm, exactOutsideQ ? (s1.exact_min_nullspace_exposure_per_unit_latent || 0) : 0);
  const omitClass = exactOutsideQ ? 'TRUE_ALGEBRAIC_NULLSPACE' : (claimTouchesTrunc ? 'FLOAT64_TRUNCATED_SINGULAR_DIRECTION' : (!s1.certified ? 'UNRESOLVED_EXACT_MEMBERSHIP_BEYOND_Q_CAPACITY' : 'NONE_NO_OMITTED_DIRECTION'));
  let detApprox = { declared: false, omitted_direction_class: omitClass, status: 'NOT_DECLARED' };
  if (effM && !covError && opts.nullspace_latent_l2_bound != null && Number.isFinite(Number(opts.nullspace_latent_l2_bound)) && Number(opts.nullspace_latent_l2_bound) >= 0) {
    const B = Number(opts.nullspace_latent_l2_bound), bias = omittedNorm * B;
    detApprox = { declared: true, omitted_direction_class: omitClass, bound_B: B, worst_case_omitted_bias: encodeMathScalar(bias), worst_case_rmse_bound: encodeMathScalar(Math.hypot(projStd, bias)), cannot_substitute_for_exact_claim_guarantee: true };
  }
  let priorApprox = { declared: false, omitted_direction_class: omitClass, status: 'NOT_DECLARED' };
  if (effM && !covError && opts.nullspace_prior_variance != null && Number.isFinite(Number(opts.nullspace_prior_variance)) && Number(opts.nullspace_prior_variance) >= 0) {
    const tau2 = Number(opts.nullspace_prior_variance), pVar = tau2 * omittedNorm * omittedNorm;
    priorApprox = { declared: true, omitted_direction_class: omitClass, tau2, prior_omitted_variance: encodeMathScalar(pVar), bayes_expected_rmse: encodeMathScalar(Math.sqrt(projVar + pVar)), cannot_substitute_for_exact_claim_guarantee: true };
  }

  // Stratum 5
  const mech = exactOutsideQ ? 'ALGEBRAIC_NULLSPACE_EXPOSURE_NO_UNBIASED_ESTIMATOR'
    : (claimTouchesTrunc ? 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION' : (anyTrunc ? 'OPERATOR_TRUNCATED_BUT_CLAIM_ORTHOGONAL_TO_DROPPED_DIRECTION' : 'NONE_EXACT_CLAIM_RETAINED'));

  return {
    schema: ATLAS_MATH_SCHEMA,
    stratum_1_exact_algebraic_Q: s1,
    stratum_2_numerical_retention_and_truncation: {
      declared_relative_tolerance: relTol,
      exact_operator_rank_Q: exactOpRank,
      numerical_rank_float64: rawSvd.rank,
      whitened_numerical_rank_float64: wSvd ? wSvd.rank : null,
      operator_numerical_truncation_detected: anyTrunc,
      claim_projection_norm_truncated: cDroppedNorm,
      nullspace_or_truncated_fraction: actDecomp.nullspace_blind_fraction,
      within_retention_tolerance: actRetained,
      small_coefficient_truncation_exposure_detected: smallCoeffTrunc
    },
    stratum_3_exact_claim_statistical_estimability: stratum3,
    stratum_4_approximate_estimability: { bounded_deterministic_latent_model: detApprox, probabilistic_prior_model: priorApprox },
    stratum_5_substituted_or_truncated_estimator: {
      substitution_mechanism: mech,
      float64_dropped_component_norm: cDroppedNorm,
      unbounded_latent_worst_case_truncation_bias: (exactOutsideQ || claimTouchesTrunc) ? encodeMathScalar(Infinity) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      omitted_exact_variance_if_substituted: kktUsed && kktUsed.resolved ? encodeMathScalar(droppedVar) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' })
    }
  };
}

// Faithful historical replay adapter for v0.6 CLAIM-05 comparison & v0.5 CLAIM-04 comparison
export function replayHistoricalClaimDefect(edition, M, claimVector, opts = {}) {
  // ATLAS-01 remediation: reject unsupported editions explicitly instead of silently labeling as v0.6,
  // and tag synthetic replays as PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION.
  if (edition !== 'v0.5' && edition !== 'v0.6') {
    return Object.freeze({
      ok: false,
      requested_edition: String(edition),
      execution_mode: 'UNSUPPORTED_HISTORICAL_EDITION',
      original_edition_executed: false,
      error: `Edition "${edition}" is not implemented in this reconstructed demonstration adapter (supported: v0.5, v0.6). Execute the pinned original module directly for authentic original-edition execution.`
    });
  }
  const relTol = opts.relative_numerical_tolerance ?? 1e-9;
  const s1 = certifyExactClaimCapacityAwareQ(M, claimVector, opts);
  const rawSvd = computeScaleSafeSvd(M);
  const decomp = decomposeClaim(rawSvd.right_singular_vectors.slice(0, rawSvd.rank), claimVector);
  const terms = [];
  for (let k = 0; k < rawSvd.rank; k++) { const cf = dot(rawSvd.right_singular_vectors[k], claimVector); if (Math.abs(cf) > 0) terms.push(cf / rawSvd.singular_values[k]); }
  const projStd = terms.length ? safeNorm2(terms) : 0;
  if (edition === 'v0.5') {
    const eclipsed = s1.status === 'EXACTLY_ESTIMABLE_OVER_Q' && decomp.nullspace_blind_fraction > relTol;
    return {
      edition: 'v0.5 (PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION)',
      execution_mode: 'PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION',
      original_edition_executed: false,
      stratum_1_status: s1.status,
      stratum_3_status: eclipsed ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED' : (s1.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q' ? 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_NULLSPACE_EXPOSURE' : 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED'),
      erroneous_unresolved_nullspace_norm: eclipsed ? decomp.c_perp_norm : 0,
      erroneous_worst_case_error: eclipsed ? encodeMathScalar(Infinity, { reason: 'v0.5 conflated float64 eclipse with algebraic nullspace!' }) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' })
    };
  }
  // v0.6 bypassed exact KKT whenever nullspace_blind_fraction <= relTol!
  const bypassedKkt = s1.status === 'EXACTLY_ESTIMABLE_OVER_Q' && decomp.nullspace_blind_fraction <= relTol;
  if (bypassedKkt) {
    return {
      edition: 'v0.6 (PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION)',
      execution_mode: 'PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION',
      original_edition_executed: false,
      stratum_1_status: s1.status,
      stratum_3_status: 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED',
      reported_exact_claim_blue_std: encodeMathScalar(projStd),
      practical_recovery_refused: false,
      stratum_5_mechanism: 'NONE_EXACT_CLAIM_RETAINED',
      stratum_4_present: false
    };
  }
  const kkt = solveExactBlueVarianceQ(M, claimVector, null, opts);
  return {
    edition: 'v0.6 (PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION)',
      execution_mode: 'PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION',
      original_edition_executed: false,
    stratum_1_status: s1.status,
    stratum_3_status: 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE',
    reported_exact_claim_blue_std: kkt.resolved ? encodeMathScalar(kkt.exact_blue_sd_float) : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
    practical_recovery_refused: true,
    stratum_5_mechanism: 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION',
    stratum_4_present: false
  };
}

// =========================================================================
// 4. Chamber E & F — Dual-Geometry Step Analyzer & Complementarity Law
// =========================================================================
export function computeAnalyticalFloat64GlsTraceMse(M, assumedCov, trueCov, opts = {}) {
  const m = M.length, d = M[0].length;
  const wh = whitenMatrix(M, assumedCov, opts);
  if (!wh.ok) return { valid: false, full_rank_in_float64: false, retained_subspace_mse: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }), full_state_mse: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }) };
  const svd = computeScaleSafeSvd(wh.whitenedM);
  const chol = choleskyLowerValidated(assumedCov, opts);
  const { Lunit, sqrtScale } = chol, invS = 1 / sqrtScale;
  const solveL = (B) => {
    const cB = B[0].length, X = Array.from({ length: m }, () => new Array(cB).fill(0));
    for (let c = 0; c < cB; c++) for (let i = 0; i < m; i++) { let acc = B[i][c] * invS; for (let k = 0; k < i; k++) acc -= Lunit[i][k] * X[k][c]; X[i][c] = acc / Lunit[i][i]; }
    return X;
  };
  const Swhite = transpose(solveL(transpose(solveL(trueCov))));
  let tr = 0;
  for (let k = 0; k < svd.rank; k++) {
    const uk = svd.left_singular_vectors[k]; let q = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) q += uk[i] * Swhite[i][j] * uk[j];
    tr += q / (svd.singular_values[k] ** 2);
  }
  const full = svd.rank === d;
  return { valid: true, numerical_rank: svd.rank, full_rank_in_float64: full, retained_subspace_mse: encodeMathScalar(tr), full_state_mse: full ? encodeMathScalar(tr) : encodeMathScalar(Infinity) };
}

export function analyzeInformationVsConditioningStepV7(M0, newRow, jointTrueCovOrNull = null, opts = {}) {
  const m0 = M0.length, n = M0[0].length, M1 = [...M0, newRow];
  const cov0 = jointTrueCovOrNull ? jointTrueCovOrNull.slice(0, m0).map((r) => r.slice(0, m0)) : Array.from({ length: m0 }, (_, i) => Array.from({ length: m0 }, (_, j) => (i === j ? 1 : 0)));
  const cov1 = jointTrueCovOrNull || Array.from({ length: m0 + 1 }, (_, i) => Array.from({ length: m0 + 1 }, (_, j) => (i === j ? 1 : 0)));
  const id0 = Array.from({ length: m0 }, (_, i) => Array.from({ length: m0 }, (_, j) => (i === j ? 1 : 0)));
  const id1 = Array.from({ length: m0 + 1 }, (_, i) => Array.from({ length: m0 + 1 }, (_, j) => (i === j ? 1 : 0)));
  const covOpts = { max_covariance_condition_number: opts.max_covariance_condition_number ?? 1e14 };
  const wh0 = whitenMatrix(M0, cov0, covOpts), wh1 = whitenMatrix(M1, cov1, covOpts);
  if (!wh0.ok || !wh1.ok) return { valid: false, reason: 'INVALID_JOINT_COVARIANCE' };

  const ex0 = solveExactOperatorGeometryQ(M0, jointTrueCovOrNull ? cov0 : null, opts);
  const ex1 = solveExactOperatorGeometryQ(M1, jointTrueCovOrNull ? cov1 : null, opts);
  const svd0 = computeScaleSafeSvd(wh0.whitenedM), svd1 = computeScaleSafeSvd(wh1.whitenedM);
  const flGls0 = computeAnalyticalFloat64GlsTraceMse(M0, cov0, cov0, covOpts);
  const flGls1 = computeAnalyticalFloat64GlsTraceMse(M1, cov1, cov1, covOpts);
  const flOls0 = computeAnalyticalFloat64GlsTraceMse(M0, id0, cov0, covOpts);
  const flOls1 = computeAnalyticalFloat64GlsTraceMse(M1, id1, cov1, covOpts);

  const ec0 = ex0.rank_Q !== null && svd0.rank < ex0.rank_Q;
  const ec1 = ex1.rank_Q !== null && svd1.rank < ex1.rank_Q;

  const invCov0 = invertMatrixFloat(cov0);
  const cVec = Array.from({ length: m0 }, (_, i) => cov1[i][m0]), vScal = cov1[m0][m0];
  let schurS = vScal; const cInvSig0 = new Array(m0).fill(0);
  for (let j = 0; j < m0; j++) { let acc = 0; for (let i = 0; i < m0; i++) acc += cVec[i] * invCov0[i][j]; cInvSig0[j] = acc; schurS -= acc * cVec[j]; }
  const predRow = new Array(n).fill(0);
  for (let col = 0; col < n; col++) { let acc = 0; for (let i = 0; i < m0; i++) acc += cInvSig0[i] * M0[i][col]; predRow[col] = acc; }
  const aTilde = newRow.map((val, col) => val - predRow[col]);
  const aTildeNorm = safeNorm2(aTilde);
  const deltaJ = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (aTilde[i] * aTilde[j]) / schurS));
  const deltaJEigs = jacobiSymEigenvalues(deltaJ).eigenvalues;

  const J0 = matMul(transpose(wh0.whitenedM), wh0.whitenedM);
  const J0Inv = invertMatrixFloat(J0);
  const deltaShift = opts.anomaly_delta ?? 1.0;
  const alphaTest = opts.test_alpha ?? 0.05;
  let hEff = null, examFrac = null, ncpUnit = null, ncpAtDelta = null, powerAtDelta = null;
  if (J0Inv && svd0.rank === n) {
    let q = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q += aTilde[i] * J0Inv[i][j] * aTilde[j];
    hEff = q / (schurS + q); examFrac = 1 - hEff; ncpUnit = examFrac / schurS;
    ncpAtDelta = ncpUnit * deltaShift * deltaShift;
    powerAtDelta = chi2Df1DetectionPower(ncpAtDelta, alphaTest);
  }

  return {
    valid: true,
    exact_algebraic_and_statistical_geometry_Q: { before: ex0, after: ex1, delta_rank_Q: (ex0.rank_Q !== null && ex1.rank_Q !== null) ? ex1.rank_Q - ex0.rank_Q : null, delta_residual_df_Q: (ex0.residual_df_Q !== null && ex1.residual_df_Q !== null) ? ex1.residual_df_Q - ex0.residual_df_Q : null },
    numerical_float64_retained_geometry: {
      before: { numerical_rank_float64: svd0.rank, numerical_nullity_float64: svd0.nullity, numerical_residual_df_float64: m0 - svd0.rank, kappa_eff: encodeMathScalar(svd0.kappa_eff), retained_subspace_mse: flGls0.retained_subspace_mse, ols_true_mse: flOls0.full_state_mse },
      after: { numerical_rank_float64: svd1.rank, numerical_nullity_float64: svd1.nullity, numerical_residual_df_float64: (m0 + 1) - svd1.rank, numerical_rank_eclipse_detected: ec1, full_state_float64_status: ec1 ? 'COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64' : (svd1.rank === n ? 'FLOAT64_FULL_RANK_RESOLVED' : 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED'), kappa_eff: encodeMathScalar(svd1.kappa_eff), retained_subspace_mse: flGls1.retained_subspace_mse, full_state_gls_mse: ec1 ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : flGls1.full_state_mse, ols_true_mse: ec1 ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : flOls1.full_state_mse },
      truncation_distorted_rank_df: (ex0.rank_Q !== null && ex1.rank_Q !== null) && ((svd1.rank - svd0.rank) !== (ex1.rank_Q - ex0.rank_Q))
    },
    schur_complement_innovation_and_examination: {
      schur_complement_s: schurS, noise_implied_prediction: predRow, conditional_innovation_a_tilde: aTilde,
      zero_innovation_row_detected: aTildeNorm <= 1e-12 * Math.max(1, safeNorm2(newRow), safeNorm2(predRow)),
      delta_J_eigenvalues: deltaJEigs,
      estimation_leverage_h_eff: hEff !== null ? encodeMathScalar(hEff) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      residual_examination_fraction: examFrac !== null ? encodeMathScalar(examFrac) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      row_anomaly_ncp_per_unit_delta_sq: ncpUnit !== null ? encodeMathScalar(ncpUnit) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      ncp_at_declared_delta: ncpAtDelta !== null ? encodeMathScalar(ncpAtDelta) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      detection_power_at_alpha: powerAtDelta !== null ? encodeMathScalar(powerAtDelta) : encodeMathScalar(null, { kind: 'NOT_APPLICABLE' }),
      complementarity_verified: hEff !== null && Math.abs((hEff + examFrac) - 1) < 1e-12
    }
  };
}

// =========================================================================
// 5. Chamber B — Signed 2^k Inclusion-Exclusion & Mosaic Gluing Simulator
// =========================================================================
export function evaluateSignedInclusionExclusion3(subsetValues) {
  // Keys: '', 'A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'
  const f = (k) => Number(subsetValues[k] ?? 0);
  const f0 = f(''), fA = f('A'), fB = f('B'), fC = f('C'), fAB = f('AB'), fAC = f('AC'), fBC = f('BC'), fABC = f('ABC');
  const pairAB = fAB - fA - fB + f0;
  const pairAC = fAC - fA - fC + f0;
  const pairBC = fBC - fB - fC + f0;
  const pure3WayIE = fABC - fAB - fAC - fBC + fA + fB + fC - f0;
  const looA = fABC - fBC, looB = fABC - fAC, looC = fABC - fAB;
  const pairwiseMoireExcessAB = Math.max(0, fAB - Math.max(f0, fA, fB));
  const classification = pure3WayIE > 0 ? 'IRREDUCIBLE_POSITIVE_3WAY_SYNERGY' : (pure3WayIE < 0 ? 'SUBADDITIVE_REDUNDANCY' : 'EXACT_ADDITIVE_NULL');
  return {
    pure_3way_signed_IE: pure3WayIE,
    classification,
    pairwise_signed_interactions: { AB: pairAB, AC: pairAC, BC: pairBC },
    pairwise_moire_positive_excess_AB: pairwiseMoireExcessAB,
    loo_ablations: { drop_A: looA, drop_B: looB, drop_C: looC },
    loo_conflates_pairwise_and_3way: (looA !== pure3WayIE) || (looB !== pure3WayIE) || (looC !== pure3WayIE)
  };
}

export function evaluateCollectiveMosaicLoop(twistEps = 0.02, gluingShiftDelta = 0.0, includeRedundantLoop = true, noiseVar = 0.04) {
  // 3 latent variables x0, x1, x2 in a 3-domain overlapping ring:
  // Domain 1: [1, 0, 0], [1, -1, 0]  (local pair kappa ~ 2.62)
  // Domain 2: [0, 1, -1]             (local pair kappa ~ 1.62)
  // Loop closure row: [1, 0, -(1 - twistEps)] — near-parallel to sum of earlier differences when twistEps small!
  const M_open = [[1, 0, 0], [1, -1, 0], [0, 1, -1]];
  const M_closed = [...M_open, [1, 0, -(1 - twistEps)]];
  const M = includeRedundantLoop ? M_closed : M_open;
  const svdGlobal = computeScaleSafeSvd(M);
  const localKappas = [
    computeScaleSafeSvd([[1, 0], [1, -1]]).kappa_eff,
    computeScaleSafeSvd([[1, -1], [0, 1]]).kappa_eff,
    computeScaleSafeSvd([[1, 0], [1, -(1 - twistEps)]]).kappa_eff
  ];
  const maxLocalKappa = Math.max(...localKappas);
  const df = M.length - svdGlobal.rank;
  // Under true x=[1,1,1], y_clean = M x, add gluingShiftDelta to row 4 when closed
  let residualChi2 = 0, gluingDetectable = false, gluingPower = 0;
  if (includeRedundantLoop && df >= 1) {
    // Project e_4 orthogonal to col(M_closed) via SVD left singular vectors
    let projSq = 0;
    for (let k = 0; k < svdGlobal.rank; k++) projSq += svdGlobal.left_singular_vectors[k][3] ** 2;
    const orthFrac = Math.max(0, 1 - projSq);
    residualChi2 = (gluingShiftDelta * gluingShiftDelta * orthFrac) / noiseVar;
    gluingDetectable = true;
    gluingPower = chi2Df1DetectionPower(residualChi2, 0.05);
  }
  return {
    rows: M.length, global_rank: svdGlobal.rank, residual_df: df,
    max_local_domain_kappa: Number(maxLocalKappa.toFixed(4)),
    global_kappa_eff: encodeMathScalar(svdGlobal.kappa_eff),
    amplification_global_over_local: Number((svdGlobal.kappa_eff / maxLocalKappa).toFixed(2)),
    locally_well_conditioned_while_globally_fragile: maxLocalKappa < 5 && svdGlobal.kappa_eff > 20,
    gluing_test_active: gluingDetectable,
    gluing_noncentrality_chi2: encodeMathScalar(residualChi2),
    gluing_detection_power_alpha05: encodeMathScalar(gluingPower)
  };
}

// =========================================================================
// 6. Chamber C — Sequential Acquisition Trajectory Search (v0.7 SEQ-01 Safe)
// =========================================================================
export function searchSequentialTrajectoriesV7(M0, candidateSpecs, opts = {}) {
  const horizon = opts.horizon ?? 3, maxBudget = opts.budget ?? Infinity, maxKappa = opts.max_intermediate_kappa_ceiling ?? Infinity;
  const costModel = opts.resource_cost_model || 'NONNEGATIVE_FINITE_RESOURCE_COST';
  const allowSigned = costModel === 'DECLARED_SIGNED_NET_COST' && typeof opts.signed_cost_justification === 'string' && opts.signed_cost_justification.trim().length > 0;
  if (costModel !== 'NONNEGATIVE_FINITE_RESOURCE_COST' && !allowSigned) {
    return { pool_status: 'INVALID_RESOURCE_COST_CONTRACT', decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT', qualified_full_rank_trajectory_found: false, non_scalar_pareto_frontier: [], all_valid_trajectories: [] };
  }
  if (typeof maxBudget !== 'number' || Number.isNaN(maxBudget) || (!allowSigned && maxBudget < 0)) {
    return { pool_status: 'INVALID_RESOURCE_COST_CONTRACT', decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT', qualified_full_rank_trajectory_found: false, non_scalar_pareto_frontier: [], all_valid_trajectories: [] };
  }
  for (let i = 0; i < candidateSpecs.length; i++) {
    const c = candidateSpecs[i].cost ?? 1;
    if (typeof c !== 'number' || !Number.isFinite(c) || (!allowSigned && c < 0)) {
      return { pool_status: 'INVALID_RESOURCE_COST_CONTRACT', decision_status: 'REFUSE_INVALID_RESOURCE_COST_CONTRACT', offending_index: i, offending_cost: encodeMathScalar(c), qualified_full_rank_trajectory_found: false, non_scalar_pareto_frontier: [], all_valid_trajectories: [] };
    }
  }
  const d = M0[0].length, baseRank = computeScaleSafeSvd(M0).rank, valid = [];
  function eligible(spec, chosen, spent) {
    if (spent + (spec.cost ?? 1) > maxBudget) return false;
    const grps = new Set(chosen.map((s) => s.group).filter(Boolean));
    if (spec.requires_group && !grps.has(spec.requires_group)) return false;
    if (spec.requires_id && !chosen.some((s) => s.id === spec.requires_id)) return false;
    if (spec.blocks_group && grps.has(spec.blocks_group)) return false;
    if (spec.group && grps.size > 0 && !grps.has(spec.group)) return false;
    return true;
  }
  function dfs(curM, idx, specs, stats, spent) {
    if (specs.length === horizon) {
      const svd = computeScaleSafeSvd(curM), ks = stats.map((s) => s.kappa);
      valid.push({ sequence: specs.map((s) => s.id), total_cost: spent, terminal_rank: svd.rank, achieves_full_rank: svd.rank === d, achieves_rank_lift: svd.rank > baseRank, terminal_kappa_eff: encodeMathScalar(Number(svd.kappa_eff.toFixed(6))), max_intermediate_kappa_eff: encodeMathScalar(Number(Math.max(...ks).toFixed(6))), kappa_trajectory: ks.map((k) => Number(k.toFixed(4))), rank_trajectory: stats.map((s) => s.rank) });
      return;
    }
    let exp = false;
    for (let i = 0; i < candidateSpecs.length; i++) {
      if (idx.includes(i) || !eligible(candidateSpecs[i], specs, spent)) continue;
      const nextM = [...curM, candidateSpecs[i].probe], svd = computeScaleSafeSvd(nextM);
      if (svd.kappa_eff > maxKappa) continue;
      exp = true; dfs(nextM, [...idx, i], [...specs, candidateSpecs[i]], [...stats, { rank: svd.rank, kappa: svd.kappa_eff }], spent + (candidateSpecs[i].cost ?? 1));
    }
    if (!exp && specs.length > 0) {
      const svd = computeScaleSafeSvd(curM), ks = stats.map((s) => s.kappa);
      valid.push({ sequence: specs.map((s) => s.id), total_cost: spent, terminal_rank: svd.rank, achieves_full_rank: svd.rank === d, achieves_rank_lift: svd.rank > baseRank, terminal_kappa_eff: encodeMathScalar(Number(svd.kappa_eff.toFixed(6))), max_intermediate_kappa_eff: encodeMathScalar(Number(Math.max(...ks).toFixed(6))), kappa_trajectory: ks.map((k) => Number(k.toFixed(4))), rank_trajectory: stats.map((s) => s.rank) });
    }
  }
  dfs(M0, [], [], [], 0);
  const full = valid.filter((t) => t.achieves_full_rank);
  const kv = (sc) => decodeMathScalar(sc).jsValue;
  const pareto = full.filter((s) => !full.some((o) => o !== s && kv(o.terminal_kappa_eff) <= kv(s.terminal_kappa_eff) + 1e-9 && kv(o.max_intermediate_kappa_eff) <= kv(s.max_intermediate_kappa_eff) + 1e-9 && o.total_cost <= s.total_cost + 1e-9 && (kv(o.terminal_kappa_eff) < kv(s.terminal_kappa_eff) - 1e-9 || kv(o.max_intermediate_kappa_eff) < kv(s.max_intermediate_kappa_eff) - 1e-9 || o.total_cost < s.total_cost - 1e-9))).sort((a, b) => kv(a.terminal_kappa_eff) - kv(b.terminal_kappa_eff));
  const poolStatus = valid.length === 0 ? 'NO_ADMISSIBLE_TRAJECTORY_UNDER_CONSTRAINTS' : (full.length ? 'QUALIFIED_FULL_RANK_CANDIDATE' : (valid.some((t) => t.achieves_rank_lift) ? 'PARTIAL_RANK_LIFT_ONLY' : 'EXHAUSTED_NO_QUALIFIED_CANDIDATE'));
  return { pool_status: poolStatus, decision_status: poolStatus === 'QUALIFIED_FULL_RANK_CANDIDATE' ? 'SELECT_QUALIFIED_TRAJECTORY_FRONTIER' : (poolStatus === 'PARTIAL_RANK_LIFT_ONLY' ? 'HOLD_PARTIAL_RANK_LIFT_ONLY_NO_FULL_RANK' : 'REFUSE_EXHAUSTED_CANDIDATE_POOL'), qualified_full_rank_trajectory_found: full.length > 0, valid_trajectory_count: valid.length, non_scalar_pareto_frontier: pareto, all_valid_trajectories: valid };
}

// =========================================================================
// 7. Chamber D — Overdetermined Minimax/Regret & Objective-Relative Admissibility
// =========================================================================
export function evaluateOverdeterminedMinimaxV7({ M0, candidateRows, candidateLabels, trueCovScenarios, fixedWeightPolicies }) {
  const m = M0.length + 1, d = M0[0].length;
  const idM = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));
  const qualIdx = candidateRows.map((r, i) => (computeScaleSafeSvd([...M0, r]).rank === d ? i : -1)).filter((i) => i >= 0);
  if (!qualIdx.length) return { valid: false, pool_status: 'EXHAUSTED_NO_QUALIFIED_CANDIDATE' };
  const rmseOf = (M, Wcov, Tcov) => Math.sqrt(decodeMathScalar(computeAnalyticalFloat64GlsTraceMse(M, Wcov, Tcov).full_state_mse).jsValue);
  const fullOracle = trueCovScenarios.map((sc) => Math.min(...qualIdx.map((i) => rmseOf([...M0, candidateRows[i]], sc.cov, sc.cov))));
  const olsOracle = trueCovScenarios.map((sc) => Math.min(...qualIdx.map((i) => rmseOf([...M0, candidateRows[i]], idM, sc.cov))));

  const fixedOls = qualIdx.map((i) => {
    const M = [...M0, candidateRows[i]], rs = trueCovScenarios.map((sc) => rmseOf(M, idM, sc.cov));
    return { candidate_label: candidateLabels[i], worst_case_rmse: Number(Math.max(...rs).toFixed(6)), worst_regret_vs_ols: Number(Math.max(...rs.map((r, s) => r - olsOracle[s])).toFixed(6)), worst_regret_vs_full: Number(Math.max(...rs.map((r, s) => r - fullOracle[s])).toFixed(6)) };
  });
  const oracleGls = qualIdx.map((i) => {
    const M = [...M0, candidateRows[i]], rs = trueCovScenarios.map((sc) => rmseOf(M, sc.cov, sc.cov));
    return { candidate_label: candidateLabels[i], worst_case_rmse: Number(Math.max(...rs).toFixed(6)), worst_regret_vs_full: Number(Math.max(...rs.map((r, s) => r - fullOracle[s])).toFixed(6)) };
  });
  const jointRob = [];
  for (const wp of fixedWeightPolicies) for (const i of qualIdx) {
    const M = [...M0, candidateRows[i]], rs = trueCovScenarios.map((sc) => rmseOf(M, wp.assumed_cov, sc.cov));
    jointRob.push({ weight_policy: wp.id, candidate_label: candidateLabels[i], worst_case_rmse: Number(Math.max(...rs).toFixed(6)), worst_regret_vs_full: Number(Math.max(...rs.map((r, s) => r - fullOracle[s])).toFixed(6)) });
  }
  const byRisk = (a, b) => a.worst_case_rmse - b.worst_case_rmse;
  const byReg = (a, b) => a.worst_regret_vs_full - b.worst_regret_vs_full;
  return {
    valid: true, df: m - d,
    fixed_ols_risk_pick: [...fixedOls].sort(byRisk)[0],
    fixed_ols_regret_vs_ols_pick: [...fixedOls].sort((a, b) => a.worst_regret_vs_ols - b.worst_regret_vs_ols)[0],
    fixed_ols_regret_vs_full_pick: [...fixedOls].sort(byReg)[0],
    joint_robust_risk_pick: [...jointRob].sort(byRisk)[0],
    joint_robust_regret_pick: [...jointRob].sort(byReg)[0],
    oracle_gls_risk_pick: [...oracleGls].sort(byRisk)[0],
    oracle_gls_regret_pick: [...oracleGls].sort(byReg)[0],
    fixed_ols_profiles: fixedOls, oracle_gls_profiles: oracleGls
  };
}

// =========================================================================
// 8. SECTION IV — Six Executable Cross-Chamber Comparative Compositions!
//    (Includes TWO genuinely NEW discoveries: Sequential Precision-Examination
//     Duality & Correlation-Assisted De-Eclipsing of CLAIM-05!)
// =========================================================================
export function runComparativeComposition(compositionId, params = {}) {
  switch (compositionId) {
    case 'ECLIPSE_X_INNOVATION': {
      // Transport CLAIM-05 (M=[[1,0],[0,1e-13]], c=[1,5e-10]) into Chamber D/F by adding
      // a zero-signal row a=[0,0] correlated with row 2 (corr(e2,e3) = rho23)!
      const s2 = params.sigma2 ?? 1e-13;
      const alpha = params.alpha ?? 5e-10;
      const rho23 = Math.min(0.99999, Math.max(-0.99999, params.rho23 ?? 0.99));
      const M_base = [[1, 0], [0, s2]];
      const M_aug = [[1, 0], [0, s2], [0, 0]];
      const cov3 = [[1, 0, 0], [0, 1, rho23], [0, rho23, 1]];
      const baseEv = evaluateClaimRelativeV7(M_base, [1, alpha], { noise_model: 'UNIT_ISOTROPIC' });
      const augEv = evaluateClaimRelativeV7(M_aug, [1, alpha], { observation_noise_covariance: cov3, max_covariance_condition_number: 1e12 });
      const sdBefore = decodeMathScalar(baseEv.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std).jsValue;
      const sdAfter = decodeMathScalar(augEv.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std).jsValue;
      const svGain = 1 / Math.sqrt(1 - rho23 * rho23);
      const whitenedS2 = s2 * svGain;
      // ATLAS-02 remediation: require genuine before-and-after rank transition out of prior float64 eclipse.
      const baseS2 = baseEv.stratum_2_numerical_retention_and_truncation;
      const augS2 = augEv.stratum_2_numerical_retention_and_truncation;
      const wasEclipsedBefore = baseS2.operator_numerical_truncation_detected === true;
      const isRetainedAfter = (augS2.whitened_numerical_rank_float64 === augS2.exact_operator_rank_Q) && (whitenedS2 > 3 * 1e-12);
      const deEclipsed = wasEclipsedBefore && isRetainedAfter;
      // Reverse dual: near-collinear control variate on x1 eclipsing untouched x2!
      const rho13Extreme = 1 - 1e-14; // Schur s ~ 2e-14 => whitened innovation ~ 7e6
      const sExt = 1 - rho13Extreme * rho13Extreme;
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Numerical Eclipse (CLAIM-05) × Conditional Innovation (Control Variate)',
        new_finding_tag: 'CORRELATION_ASSISTED_DE_ECLIPSING_AND_INNOVATION_ECLIPSE',
        inputs: { sigma2: s2, alpha, rho23 },
        claim05_before_exact_sd: encodeMathScalar(sdBefore),
        claim05_after_zero_signal_control_variate_exact_sd: encodeMathScalar(sdAfter),
        sd_reduction_factor: Number((sdBefore / sdAfter).toFixed(4)),
        whitened_sigma2_before: s2,
        whitened_sigma2_after: whitenedS2,
        was_eclipsed_before: wasEclipsedBefore,
        is_retained_after: isRetainedAfter,
        de_eclipsed_above_float64_svd_threshold: deEclipsed,
        base_stratum3_status: baseEv.stratum_3_exact_claim_statistical_estimability.status,
        after_stratum3_status: augEv.stratum_3_exact_claim_statistical_estimability.status,
        reverse_phenomenon_note: `Conversely, as rho_13 -> 1 (s = ${sExt.toExponential(2)}), pure noise correlation scales whitened x1 precision by ${(1 / Math.sqrt(sExt)).toExponential(2)}, which can trigger dynamic-range float64 eclipse on untouched x2 even when raw M = [[1,0],[0,1],[0,0]] has raw kappa = 1!`
      };
    }

    case 'COMPLEMENTARITY_X_SEQUENTIAL': {
      // NEW DISCOVERY: Sequential Precision-Examination Duality!
      // Step 1 precision acquisition strictly SHRINKS J_0^{-1}, which STRICTLY REDUCES step 2's
      // estimation leverage h_eff and AUTOMATICALLY UNLOCKS unconfounded anomaly examination power!
      const rho = Math.min(0.96, Math.max(-0.96, params.rho ?? 0.9));
      const probeAlpha = params.probe_alpha ?? 0.5;
      const delta = params.anomaly_delta ?? 1.5;
      // Baseline M0 = I2 -> evaluate probe [probeAlpha, 0] directly at step 1 (prior J_11 = 1)
      const cov3 = [[1, 0, rho], [0, 1, 0], [rho, 0, 1]];
      const step1Direct = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [probeAlpha, 0], cov3, { anomaly_delta: delta });
      // Now suppose Step 1 first acquired a precision-gaining control variate [0, 0] (cutting Var(x1): 1 -> 1 - rho^2),
      // and Step 2 acquires [probeAlpha, 0] correlated with row 1 at rho (conditionally independent of row 3 given row 1?
      // Cleanest exact 4x4 SPD covariance: row 3 is independent sensor on x1 with gain g1 (or correlated with e1 at rho1),
      // so J_after_step1 = diag(J1_new, 1)!)
      // Use exact equivalent whitened baseline M0_after_prec = [[sqrt(J1_new), 0], [0, 1]] with an independent precision step [g, 0] first!
      const step1PrecGain = params.step1_precision_gain ?? 2.0; // adds row [g, 0] independent -> J_11: 1 -> 1 + g^2
      const M_after_prec = [[1, 0], [0, 1], [step1PrecGain, 0]];
      const cov4_after_prec = [
        [1, 0, 0, rho],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [rho, 0, 0, 1]
      ];
      const step2AfterPrec = analyzeInformationVsConditioningStepV7(M_after_prec, [probeAlpha, 0], cov4_after_prec, { anomaly_delta: delta });
      // Compare with acquiring zero-innovation [rho, 0] first (which leaves J_11 = 1 unchanged!)
      const M_after_zeroInnov = [[1, 0], [0, 1], [rho, 0]];
      const cov4_after_zi = [
        [1, 0, rho, rho],
        [0, 1, 0, 0],
        [rho, 0, 1, rho * rho], // conditionally independent given e1: cov(e3,e4)=rho^2, SPD!
        [rho, 0, rho * rho, 1]
      ];
      const step2AfterZI = analyzeInformationVsConditioningStepV7(M_after_zeroInnov, [probeAlpha, 0], cov4_after_zi, { anomaly_delta: delta });

      const h1 = decodeMathScalar(step1Direct.schur_complement_innovation_and_examination.estimation_leverage_h_eff).jsValue;
      const e1 = decodeMathScalar(step1Direct.schur_complement_innovation_and_examination.residual_examination_fraction).jsValue;
      const p1 = decodeMathScalar(step1Direct.schur_complement_innovation_and_examination.detection_power_at_alpha).jsValue;
      const h2 = decodeMathScalar(step2AfterPrec.schur_complement_innovation_and_examination.estimation_leverage_h_eff).jsValue;
      const e2 = decodeMathScalar(step2AfterPrec.schur_complement_innovation_and_examination.residual_examination_fraction).jsValue;
      const p2 = decodeMathScalar(step2AfterPrec.schur_complement_innovation_and_examination.detection_power_at_alpha).jsValue;
      const eZI = decodeMathScalar(step2AfterZI.schur_complement_innovation_and_examination.residual_examination_fraction).jsValue;
      const pZI = decodeMathScalar(step2AfterZI.schur_complement_innovation_and_examination.detection_power_at_alpha).jsValue;
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Estimation–Examination Complementarity × Sequential Acquisition',
        new_finding_tag: 'SEQUENTIAL_PRECISION_EXAMINATION_DUALITY_THEOREM',
        inputs: { rho, probe_alpha: probeAlpha, step1_precision_gain: step1PrecGain, anomaly_delta: delta },
        direct_step1: { leverage_h: Number(h1.toFixed(6)), examination_fraction: Number(e1.toFixed(6)), ncp: step1Direct.schur_complement_innovation_and_examination.ncp_at_declared_delta, detection_power_alpha05: Number(p1.toFixed(6)) },
        after_step1_precision_row: { leverage_h: Number(h2.toFixed(6)), examination_fraction: Number(e2.toFixed(6)), ncp: step2AfterPrec.schur_complement_innovation_and_examination.ncp_at_declared_delta, detection_power_alpha05: Number(p2.toFixed(6)) },
        after_step1_zero_innovation_row: { examination_fraction: Number(eZI.toFixed(6)), detection_power_alpha05: Number(pZI.toFixed(6)) },
        examination_fraction_gain_from_prior_precision: Number((e2 - e1).toFixed(6)),
        detection_power_gain_from_prior_precision: Number((p2 - p1).toFixed(6)),
        theorem_verified: e2 > e1 + 1e-6 && Math.abs(eZI - e1) < 1e-6
      };
    }

    case 'CLAIM_X_HIGHER_ORDER': {
      // OBJ-02 x CLAIM-02: 3-way interaction coordinate x_ABC in R^7 (3 main + 3 pairwise + 1 triple)
      // Complete pairwise cover observes all 3 main effects & all 3 pairwise interactions, leaving x_ABC
      // in the exact algebraic nullspace (R^2 = 0)! Only a joint 3-way observation resolves c = e_7!
      const M_pairCover = [
        [1, 0, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0],
        [1, 1, 0, 1, 0, 0, 0], // A+B+AB
        [1, 0, 1, 0, 1, 0, 0], // A+C+AC
        [0, 1, 1, 0, 0, 1, 0]  // B+C+BC
      ];
      const M_joint = [...M_pairCover, [1, 1, 1, 1, 1, 1, 1]]; // Full triple ABC!
      const cTriple = [0, 0, 0, 0, 0, 0, 1];
      const evPair = evaluateClaimRelativeV7(M_pairCover, cTriple, { noise_model: 'UNIT_ISOTROPIC' });
      const evJoint = evaluateClaimRelativeV7(M_joint, cTriple, { noise_model: 'UNIT_ISOTROPIC' });
      const ieXor = evaluateSignedInclusionExclusion3({ '': 0, A: 0, B: 0, C: 0, AB: 0, AC: 0, BC: 0, ABC: 1 });
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Claim-Relative Estimability (CLAIM-02) × Higher-Order Interaction Recovery (OBJ-02)',
        new_finding_tag: 'OBJ02_AS_EXACT_ALGEBRAIC_NULLSPACE_WITNESS',
        pairwise_cover_all_domain_pairs_bridged: true,
        pairwise_cover_claim_status: evPair.stratum_3_exact_claim_statistical_estimability.status,
        pairwise_cover_nullspace_witness: evPair.stratum_1_exact_algebraic_Q.exact_nullspace_witness,
        joint_triple_claim_status: evJoint.stratum_3_exact_claim_statistical_estimability.status,
        joint_triple_exact_blue_sd: evJoint.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std,
        exact_3way_xor_ie_residue: ieXor.pure_3way_signed_IE
      };
    }

    case 'GLUING_X_ROBUST_ESTIMATOR': {
      // Robustness vs Gluing-Falsification Sensitivity Trade-Off on M = [[1,0],[0,1],[1,1]]
      const delta = params.gluing_delta ?? 2.0;
      const v3Assumed = params.assumed_v3 ?? 8.0; // robust downweight vs OLS (1.0)
      const trueV3Scenarios = [0.25, 1.0, 4.0, 16.0];
      const M = [[1, 0], [0, 1], [1, 1]];
      const evalPolicy = (assumedV3) => {
        const Wcov = [[1, 0, 0], [0, 1, 0], [0, 0, assumedV3]];
        const worstRmse = Math.max(...trueV3Scenarios.map((v3) => Math.sqrt(decodeMathScalar(computeAnalyticalFloat64GlsTraceMse(M, Wcov, [[1, 0, 0], [0, 1, 0], [0, 0, v3]]).full_state_mse).jsValue)));
        // Under assumed covariance Wcov, whitened residual projection of [0,0,delta] at true v3=1:
        const step = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [1, 1], Wcov, { anomaly_delta: delta });
        // Actual standardized residual sensitivity under assumed Wcov when true noise is I_3:
        // Weighted residual r = y_3 - (x_hat_1 + x_hat_2), where x_hat uses weight w3 = 1/assumedV3.
        // Exact analytical residual: r = (1 / (1 + 2/assumedV3)) * (delta + e3 - e1 - e2) -> wait!
        // Notice: because df = 1, the residual direction orthogonal to col(M) is unique: [-1, -1, 1]!
        // So the EXACT unweighted residual contrast u = y3 - y1 - y2 has Var = 2 + v3_true, independent of W,
        // WHEREAS the *assumed-W weighted chi^2 statistic* r^T W r = u^2 / (2 + assumedV3) shrinks as assumedV3 grows!
        const weightedChi2StatAtTrueI3 = (delta * delta) / (2 + assumedV3);
        const trueInvariantNcpAtI3 = (delta * delta) / 3;
        return {
          assumed_v3: assumedV3,
          worst_case_rmse_across_v3_025_to_16: Number(worstRmse.toFixed(6)),
          assumed_weighted_chi2_stat_under_delta: Number(weightedChi2StatAtTrueI3.toFixed(6)),
          true_invariant_df1_ncp_under_I3: Number(trueInvariantNcpAtI3.toFixed(6)),
          apparent_residual_attenuation_factor: Number((weightedChi2StatAtTrueI3 / trueInvariantNcpAtI3).toFixed(4))
        };
      };
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Collective Gluing Incompatibility × Overdetermined Robust Weighting',
        new_finding_tag: 'ROBUST_DOWNWEIGHTING_VS_WEIGHTED_GLUING_STATISTIC_ATTENUATION',
        inputs: { gluing_delta: delta, robust_assumed_v3: v3Assumed },
        ols_policy: evalPolicy(1.0),
        robust_downweight_policy: evalPolicy(v3Assumed),
        structural_insight: 'For df=1, the unweighted gluing contrast u = y3 - y1 - y2 is invariant to W, YET computing a W-weighted residual norm shrinks the reported chi^2 statistic by 3 / (2 + v3_assumed) whenever sensor 3 is downweighted for MSE robustness!'
      };
    }

    case 'INFO_GAIN_X_OBJECTIVES': {
      // Live OBJ-01 witness! M0 = diag(g0, 1), cands: [a1, 0] vs [0, 1]
      const g0 = params.baseline_x1_gain ?? 10;
      const a1 = params.cand1_x1_gain ?? 2;
      const M0 = [[g0, 0], [0, 1]];
      const s1 = analyzeInformationVsConditioningStepV7(M0, [a1, 0], null);
      const s2 = analyzeInformationVsConditioningStepV7(M0, [0, 1], null);
      const v0 = decodeMathScalar(s1.exact_algebraic_and_statistical_geometry_Q.before.exact_total_blue_variance_float).jsValue;
      const v1 = decodeMathScalar(s1.exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_float).jsValue;
      const v2 = decodeMathScalar(s2.exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_float).jsValue;
      const drop1 = v0 - v1, drop2 = v0 - v2;
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Information Gain (Delta J) × Aggregate Variance Reduction (OBJ-01 Live Witness)',
        new_finding_tag: 'OBJ01_FISHER_EIGENVALUE_VS_VARIANCE_DROP_INVERSION',
        inputs: { M0: [[g0, 0], [0, 1]], cand_A: [a1, 0], cand_B: [0, 1] },
        baseline_total_blue_variance: Number(v0.toFixed(6)),
        cand_A_high_fisher: { delta_J_max_eig: s1.schur_complement_innovation_and_examination.delta_J_eigenvalues[0], after_variance: Number(v1.toFixed(6)), absolute_variance_drop: Number(drop1.toFixed(8)) },
        cand_B_low_fisher: { delta_J_max_eig: s2.schur_complement_innovation_and_examination.delta_J_eigenvalues[0], after_variance: Number(v2.toFixed(6)), absolute_variance_drop: Number(drop2.toFixed(8)) },
        variance_drop_ratio_B_over_A: Number((drop2 / Math.max(1e-15, drop1)).toFixed(2)),
        fisher_eig_ratio_A_over_B: Number((s1.schur_complement_innovation_and_examination.delta_J_eigenvalues[0] / s2.schur_complement_innovation_and_examination.delta_J_eigenvalues[0]).toFixed(2)),
        obj_01_inversion_verified: s1.schur_complement_innovation_and_examination.delta_J_eigenvalues[0] > s2.schur_complement_innovation_and_examination.delta_J_eigenvalues[0] && drop2 > drop1 * 10
      };
    }

    case 'CAPACITY_X_MOSAICS': {
      // Sparse 16D block-decomposed mosaic (4 blocks of 4) vs dense cross-coupled 16D mosaic!
      const n = 16;
      const M_sparse = Array.from({ length: n }, (_, i) => {
        const row = new Array(n).fill(0);
        const blk = Math.floor(i / 4) * 4;
        row[i] = 1; row[blk + ((i + 1) % 4)] = 0.5;
        return row;
      });
      const M_dense = M_sparse.map((r, i) => { const c = r.slice(); c[(i + 4) % n] = 0.25; return c; });
      const claim = Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0));
      const evSparse = evaluateClaimRelativeV7(M_sparse, claim, { noise_model: 'UNIT_ISOTROPIC', exact_q_sparse_max_active_dim: 12 });
      const evDense = evaluateClaimRelativeV7(M_dense, claim, { noise_model: 'UNIT_ISOTROPIC', exact_q_sparse_max_active_dim: 12 });
      return {
        composition_id: compositionId,
        composition_class: 'EXECUTABLE_MATHEMATICAL_COMPOSITION',
        title: 'Exact Certification Capacity (CLAIM-03) × Heterogeneous Relational Mosaics',
        new_finding_tag: 'TOPOLOGICAL_SPARSITY_AS_EXACT_CERTIFICATION_RESOURCE',
        latent_dimension: n,
        active_block_budget: 12,
        sparse_4x4_mosaic: { component_count: evSparse.stratum_1_exact_algebraic_Q.component_count, cert_method: evSparse.stratum_1_exact_algebraic_Q.certification_method, stratum_1_status: evSparse.stratum_1_exact_algebraic_Q.status, stratum_3_status: evSparse.stratum_3_exact_claim_statistical_estimability.status },
        densely_coupled_mosaic: { component_count: evDense.stratum_1_exact_algebraic_Q.component_count, cert_method: evDense.stratum_1_exact_algebraic_Q.certification_method, stratum_1_status: evDense.stratum_1_exact_algebraic_Q.status, stratum_3_status: evDense.stratum_3_exact_claim_statistical_estimability.status }
      };
    }
    default:
      return { composition_id: compositionId, composition_class: 'STRUCTURAL_ANALOGY_ONLY_SPECULATIVE', note: 'No automatic executable composition exists for this pair; preserve assumptions separately and record a visiting-intelligence proposition.' };
  }
}

// =========================================================================
// 9. Custom Counterexample Prober & Live Built-In Self-Test
// =========================================================================
export function probeCustomCounterexample({ M, c, cov = null, relTol = 1e-9 }) {
  const ev = evaluateClaimRelativeV7(M, c, cov ? { observation_noise_covariance: cov, relative_numerical_tolerance: relTol } : { noise_model: 'UNIT_ISOTROPIC', relative_numerical_tolerance: relTol });
  const opQ = solveExactOperatorGeometryQ(M, cov);
  const challenges = [];
  if (ev.stratum_1_exact_algebraic_Q.status === 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q' && ev.stratum_2_numerical_retention_and_truncation.within_retention_tolerance) challenges.push('CLAIM-02 (Small-coefficient algebraic nullspace masking)');
  if (!ev.stratum_1_exact_algebraic_Q.certified) challenges.push('CLAIM-03 (Exact Q capacity boundary)');
  if (ev.stratum_2_numerical_retention_and_truncation.operator_numerical_truncation_detected && !ev.stratum_2_numerical_retention_and_truncation.within_retention_tolerance && ev.stratum_1_exact_algebraic_Q.status === 'EXACTLY_ESTIMABLE_OVER_Q') challenges.push('CLAIM-04 (Large-coefficient float64 numerical eclipse)');
  if (ev.stratum_3_exact_claim_statistical_estimability.small_coefficient_variance_eclipse_detected) challenges.push('CLAIM-05 (Small-coefficient variance eclipse on truncated direction)');
  if (opQ.rank_Q !== null && ev.stratum_2_numerical_retention_and_truncation.numerical_rank_float64 < opQ.rank_Q) challenges.push('GEO-01 (Exact operator rank exceeds float64 retained rank)');
  return { evaluation_v07: ev, exact_operator_geometry_Q: opQ, distinctions_challenged: challenges.length ? challenges : ['NONE — Well-conditioned exact claim within float64 retention'] };
}

export function runAtlasMathSelfTest() {
  const checks = [];
  const check = (id, pass, detail) => checks.push({ id, pass: Boolean(pass), detail });
  const c5 = evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
  check('CLAIM-05_exact_var_25000001', c5.stratum_3_exact_claim_statistical_estimability.exact_kkt_q_resolution.exact_blue_variance_Q === '25000001', 'Exact Q KKT = 25000001');
  const geo = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [1e13, 0], null);
  check('GEO-01_exact_var_Q', geo.exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_Q === '100000000000000000000000002/100000000000000000000000001', '1 + 1/(1+10^26) exact');
  const seq = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: -1 }], { horizon: 1, budget: 0 });
  check('SEQ-01_negative_cost_refused', seq.decision_status === 'REFUSE_INVALID_RESOURCE_COST_CONTRACT', 'Negative cost refused');
  const zi = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [0.9, 0], [[1, 0, 0.9], [0, 1, 0], [0.9, 0, 1]]);
  check('ZERO_INNOVATION_COMPLEMENTARITY', zi.schur_complement_innovation_and_examination.zero_innovation_row_detected && zi.schur_complement_innovation_and_examination.complementarity_verified, 'h=0, exam=1.0, ncp=5.2632');
  const comp1 = runComparativeComposition('ECLIPSE_X_INNOVATION', { rho23: 0.99 });
  check('COMP_DE_ECLIPSE', comp1.sd_reduction_factor > 7.0, `SD cut ${comp1.sd_reduction_factor}x`);
  const comp2 = runComparativeComposition('COMPLEMENTARITY_X_SEQUENTIAL', { rho: 0.9, probe_alpha: 0.5, step1_precision_gain: 2.0 });
  check('COMP_SEQ_DUALITY', comp2.theorem_verified, `+${(comp2.examination_fraction_gain_from_prior_precision * 100).toFixed(1)}% exam fraction`);
  const comp5 = runComparativeComposition('INFO_GAIN_X_OBJECTIVES', {});
  check('COMP_OBJ01_INVERSION', comp5.obj_01_inversion_verified, `${comp5.variance_drop_ratio_B_over_A}x variance drop inversion`);
  const ie3 = evaluateSignedInclusionExclusion3({ '': 0, A: 0, B: 0, C: 0, AB: 1, AC: 1, BC: 1, ABC: 6 });
  check('STRETCH6_IE_SYNERGY_PLUS3', ie3.pure_3way_signed_IE === 3 && ie3.loo_ablations.drop_A === 5, 'IE=+3 vs LOO=+5');
  const ok = checks.every((c) => c.pass);
  return { overall_pass: ok, passed: checks.filter((c) => c.pass).length, total: checks.length, checks };
}


// =========================================================================
// ATLAS-04 & ATLAS-05 Successor Custody & Scope Non-Equivalence Additions
// =========================================================================

const VALID_CODEC_KINDS = new Set([
  'FINITE',
  'UNBOUNDED_POSITIVE_INFINITY',
  'UNBOUNDED_NEGATIVE_INFINITY',
  'INDETERMINATE_NAN',
  'MISSING_UNDECLARED',
  'NOT_APPLICABLE',
  'EXACT_RATIONAL_Q'
]);

function walkValidateScalars(node, pathStr = 'root', errs = []) {
  if (!node || typeof node !== 'object') return errs;
  if (node.__math_scalar === true) {
    if (!VALID_CODEC_KINDS.has(node.kind)) {
      errs.push(`${pathStr}:INVALID_MATH_SCALAR_KIND:${node.kind}`);
    } else if (node.kind === 'FINITE' && (typeof node.value !== 'number' || !Number.isFinite(node.value))) {
      errs.push(`${pathStr}:NONFINITE_FINITE_SCALAR`);
    }
    return errs;
  }
  if (Array.isArray(node)) {
    node.forEach((v, i) => walkValidateScalars(v, `${pathStr}[${i}]`, errs));
  } else {
    for (const [k, v] of Object.entries(node)) walkValidateScalars(v, `${pathStr}.${k}`, errs);
  }
  return errs;
}

/**
 * ATLAS-04 remediation: fail-closed portable packet verification with mandatory
 * independent re-execution of declared inputs ("Imports recompute all outputs
 * before committing state. Imported results are never trusted.").
 */
export function verifyAndRecomputePortablePacket(packet, {
  expectedSchema = 'td613.atlas.portable-packet/v1',
  pinnedSourceDigests = null,
  hostSigned = false
} = {}) {
  const rejections = [];
  if (!packet || typeof packet !== 'object' || Array.isArray(packet)) {
    return Object.freeze({ admitted: false, imported_results_trusted: false, rejections: ['MALFORMED_PACKET_OBJECT'] });
  }
  // 1. Edition identity and schema compatibility
  if (packet.schema !== expectedSchema) {
    rejections.push(`SCHEMA_MISMATCH:expected=${expectedSchema}:got=${packet.schema}`);
  }
  if (!packet.edition_id || typeof packet.edition_id !== 'string') {
    rejections.push('MISSING_EDITION_IDENTITY');
  }
  // 2. Source digest verification against pinned manifests (when declared or required)
  if (pinnedSourceDigests && typeof pinnedSourceDigests === 'object') {
    const srcId = packet.source_id;
    if (!srcId || !pinnedSourceDigests[srcId]) {
      rejections.push('UNRECOGNIZED_SOURCE_ID');
    } else if (packet.source_digest !== pinnedSourceDigests[srcId]) {
      rejections.push('SOURCE_DIGEST_MISMATCH');
    }
  }
  // 3. Strict typed math-scalar codec validation
  const scalarErrs = walkValidateScalars(packet);
  if (scalarErrs.length) rejections.push(...scalarErrs);

  // 4. Explicit authority-field refusal
  if (Number(packet.empirical_replication_credit || 0) > 0) {
    rejections.push('AUTHORITY_REFUSAL:EMPIRICAL_REPLICATION_CREDIT_FORBIDDEN');
  }
  if (packet.mutates_historical_atlas === true) {
    rejections.push('AUTHORITY_REFUSAL:HISTORICAL_MUTATION_FORBIDDEN');
  }
  if (packet.scientific_promotion_authority === true || packet.release_authority === true) {
    rejections.push('AUTHORITY_REFUSAL:PROMOTION_OR_RELEASE_AUTHORITY_FORBIDDEN');
  }

  // 5. Receipt authenticity boundary
  const receiptAuthenticity = hostSigned
    ? 'HOST_SIGNED_CUSTODY_DECLARED'
    : 'UNAUTHENTICATED_EXTERNAL_JSON_OVERLAY_ONLY';

  if (rejections.length > 0) {
    return Object.freeze({
      admitted: false,
      imported_results_trusted: false,
      receipt_authenticity: receiptAuthenticity,
      rejections,
      recomputed_output: null
    });
  }

  // 6. Mandatory independent re-execution of declared inputs
  let recomputed = null;
  if (packet.operation === 'evaluateClaimRelativeV7' && packet.inputs) {
    recomputed = evaluateClaimRelativeV7(packet.inputs.M, packet.inputs.claimVector, packet.inputs.opts || {});
  } else if (packet.operation === 'runComparativeComposition' && packet.inputs) {
    recomputed = runComparativeComposition(packet.inputs.compositionId, packet.inputs.params || {});
  } else {
    return Object.freeze({
      admitted: false,
      imported_results_trusted: false,
      receipt_authenticity: receiptAuthenticity,
      rejections: ['UNSUPPORTED_OR_MISSING_RECOMPUTABLE_OPERATION'],
      recomputed_output: null
    });
  }

  // Detect discrepancy if packet carried claimed outputs that disagree with recomputation
  let claimedMatchesRecomputed = null;
  if (packet.claimed_output !== undefined) {
    claimedMatchesRecomputed = JSON.stringify(packet.claimed_output) === JSON.stringify(recomputed);
  }

  return Object.freeze({
    admitted: true,
    imported_results_trusted: false,
    committed_from: 'INDEPENDENT_RECOMPUTATION_ONLY',
    receipt_authenticity: receiptAuthenticity,
    claimed_output_matched_recomputation: claimedMatchesRecomputed,
    recomputed_output: recomputed,
    qualified_admission_equals_import: false
  });
}

/**
 * ATLAS-05 preserved scope & architectural non-equivalences contract.
 */
export const ATLAS_SCOPE_AND_NON_EQUIVALENCES = Object.freeze({
  schema: 'td613.atlas.scope-non-equivalences/v1',
  non_equivalences: Object.freeze([
    'SIX_CODED_COMPARATIVE_COMPOSITIONS != GENERAL_MATHEMATICAL_COMPOSITION_ENGINE',
    'FOUR_AUTHORED_GRAPH_LAYOUTS != MATHEMATICALLY_DERIVED_INVESTIGATIVE_TOPOLOGY',
    'TYPED_INTELLECTUAL_CARTOGRAPHY != AUTOMATIC_INVARIANT_DISCOVERY',
    'EXECUTABLE_OFFLINE_RESEARCH_COMPANION != CANONICAL_QUALIFIED_ATLAS_EDITION'
  ]),
  context_loss_observation_note: 'Five of six examined context categories (never generalized to 83% of all information).',
  empirical_credit: 0
});
