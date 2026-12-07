/**
 * EXPLORATORY MATHEMATICAL INSTRUMENT v0.5
 * Territory (Provisional): Geometry of Acquisition — Claim, Relation & Sequential Observation
 *
 * Schema: td613.acquisition-geometry.exploratory/v0.5
 * Status: INDEPENDENT_EXPLORATORY_RESEARCH_ESTATE (Strictly outside canonical Aperture v3.3-alpha!)
 * Predecessors Preserved Untouched: v0.1 (59c70b27...), v0.2 (1937ddf9...), v0.3 (75cf0455...), v0.4 (80e2216b...)
 *
 * Addresses Section V Boundary Conditions & Supplies Program 2 Sequential Primitives:
 *   1. Durable Lossless Mathematical Receipt Scalar Codec (encodeMathScalar / decodeMathScalar / roundtrip check)
 *      distinguishing FINITE, UNBOUNDED_POSITIVE_INFINITY, UNBOUNDED_NEGATIVE_INFINITY,
 *      MISSING_UNDECLARED, MATHEMATICALLY_UNDEFINED, and NOT_APPLICABLE across JSON serialization.
 *   2. CLAIM-03 Capacity-Aware Claim-Relative Qualification (evaluateClaimRelativeV5):
 *      - Tier 1A: O(mn) structural zero-column exact nullspace witness at arbitrary dimension n
 *      - Tier 1B: Bipartite connected-component sparse block exact BigInt Q RREF (with bit-length budget)
 *      - Tier 1C: Dense Q RREF or honest EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY refusal
 *        (never emits PRACTICALLY_ESTIMABLE_EXACT_CLAIM when exact membership is unresolved!)
 *   3. XC-02 Repaired Candidate Selection & Uncertainty Cell (selectBestCandidateV5 / evaluateUncertaintyCellV5):
 *      - Initializes bestIdx = null; never defaults to index 0
 *      - Separates EMPTY_CANDIDATE_POOL, INVALID_CANDIDATE_FAMILY, EXHAUSTED_NO_QUALIFIED_CANDIDATE,
 *        PARTIAL_RANK_LIFT_ONLY, QUALIFIED_FULL_RANK_CANDIDATE, LEGITIMATELY_INDIFFERENT_COMPARISON
 *   4. Strict Mosaic Domain Declaration Validator + Exact Chi-Squared Tail (auditCollectiveMosaicV5)
 *   5. Program 2 Sequential Acquisition Primitives:
 *      - Track A: Rank-deficient -> critically determined -> overdetermined + rank-deficient overdetermined GLS audit
 *      - Track B: Exact analytical trace-MSE risk R(Sigma_true, Sigma_ass, M), crossover, minimax risk/regret,
 *        Ledoit-Wolf-style diagonal shrinkage (1-lambda)Sigma + lambda diag(Sigma), uncertainty abstention
 *      - Track C: Bounded lookahead (H=1,2,3) with probe cost, budgets, stopping rules, non-scalar Pareto frontier,
 *        and stabilization-before-widening (SBW) vs immediate-widening-superior trajectory comparison
 *      - Track D: Sequential collective acquisition on coupled registry loop & 3-way parity cover
 *
 * Authority: empirical_replication_credit = 0 · promotion_authority = false · human_closure_required = true.
 */

export const EXPLORATORY_V05_SCHEMA = 'td613.acquisition-geometry.exploratory/v0.5';
export const MATH_SCALAR_CODEC_SCHEMA = 'td613.acquisition-geometry.math-scalar/v1';

const MIN_SUPPORTED_COV_SCALE = 1e-200;
const MAX_SUPPORTED_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_CONDITION = 1e10;

// =========================================================================
// 0. Lossless Typed Mathematical Scalar Receipt Codec
// =========================================================================
export function encodeMathScalar(value, opts = {}) {
  if (value && typeof value === 'object' && value.__math_scalar === true) {
    return value;
  }
  if (opts.kind === 'NOT_APPLICABLE') {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'NOT_APPLICABLE',
      reason: opts.reason || 'NOT_APPLICABLE'
    });
  }
  if (opts.kind === 'MATHEMATICALLY_UNDEFINED' || (typeof value === 'number' && Number.isNaN(value))) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'MATHEMATICALLY_UNDEFINED',
      reason: opts.reason || 'MATHEMATICALLY_UNDEFINED'
    });
  }
  if (opts.kind === 'MISSING_UNDECLARED' || value === undefined || value === null) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'MISSING_UNDECLARED',
      reason: opts.reason || 'MISSING_OR_UNDECLARED'
    });
  }
  if (value === Infinity || opts.kind === 'UNBOUNDED_POSITIVE_INFINITY') {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'UNBOUNDED_POSITIVE_INFINITY',
      sign: '+',
      ...(opts.reason ? { reason: opts.reason } : {})
    });
  }
  if (value === -Infinity || opts.kind === 'UNBOUNDED_NEGATIVE_INFINITY') {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'UNBOUNDED_NEGATIVE_INFINITY',
      sign: '-',
      ...(opts.reason ? { reason: opts.reason } : {})
    });
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC_SCHEMA,
      kind: 'FINITE',
      value
    });
  }
  throw new TypeError(`Cannot encode value as typed math scalar: ${String(value)}`);
}

export function decodeMathScalar(encoded) {
  if (!encoded || typeof encoded !== 'object' || encoded.__math_scalar !== true) {
    throw new TypeError('Invalid encoded math scalar descriptor');
  }
  switch (encoded.kind) {
    case 'FINITE':
      if (typeof encoded.value !== 'number' || !Number.isFinite(encoded.value)) {
        throw new TypeError('FINITE scalar missing finite numeric value');
      }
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
  const json = JSON.stringify(receipt);
  const parsed = JSON.parse(json);
  let checkedScalars = 0;
  function walk(orig, round) {
    if (orig && typeof orig === 'object' && orig.__math_scalar === true) {
      if (!round || typeof round !== 'object' || round.__math_scalar !== true) {
        return { ok: false, reason: 'Scalar wrapper lost across JSON round-trip' };
      }
      if (orig.kind !== round.kind) {
        return { ok: false, reason: `Scalar kind drifted: ${orig.kind} -> ${round.kind}` };
      }
      const d1 = decodeMathScalar(orig);
      const d2 = decodeMathScalar(round);
      if (d1.kind === 'FINITE' && d1.jsValue !== d2.jsValue) {
        return { ok: false, reason: `Finite value drifted: ${d1.jsValue} -> ${d2.jsValue}` };
      }
      checkedScalars += 1;
      return { ok: true };
    }
    if (Array.isArray(orig)) {
      if (!Array.isArray(round) || orig.length !== round.length) return { ok: false, reason: 'Array shape drifted' };
      for (let i = 0; i < orig.length; i++) {
        const res = walk(orig[i], round[i]);
        if (!res.ok) return res;
      }
      return { ok: true };
    }
    if (orig && typeof orig === 'object') {
      if (!round || typeof round !== 'object') return { ok: false, reason: 'Object missing after round-trip' };
      for (const k of Object.keys(orig)) {
        const res = walk(orig[k], round[k]);
        if (!res.ok) return res;
      }
    }
    return { ok: true };
  }
  const res = walk(receipt, parsed);
  return { ok: res.ok, checked_scalars: checkedScalars, reason: res.reason || null, parsed };
}

// =========================================================================
// Deterministic PRNG & Scale-Safe Linear Algebra Primitives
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

function invertSpdMatrix(S) {
  const n = S.length;
  const aug = S.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  ]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    }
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

export function computeScaleSafeSvdV5(M) {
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
// Exact BigInt Rational Arithmetic & Scalable Structural + Block Certifier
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

function exactRrefAndNullspaceQ(matrixQ, maxBitLength = 4096) {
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
    for (let c = col; c < n; c++) {
      A[row][c] = qDiv(A[row][c], pv);
      if (qMaxBitLen(A[row][c]) > maxBitLength) {
        return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' };
      }
    }
    for (let r = 0; r < m; r++) {
      if (r === row || A[r][col][0] === 0n) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c++) {
        A[r][c] = qSub(A[r][c], qMul(factor, A[row][c]));
        if (qMaxBitLen(A[r][c]) > maxBitLength) {
          return { budgetExceeded: true, reason: 'RATIONAL_BIT_LENGTH_BUDGET' };
        }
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
    for (let r = 0; r < pivotCols.length; r++) {
      const pc = pivotCols[r];
      z[pc] = qNeg(A[r][fc]);
    }
    return z;
  });
  return { budgetExceeded: false, rank: pivotCols.length, pivotCols, freeCols, nullspaceBasisQ };
}

export function certifyExactClaimCapacityAwareQ(M, claimVector, opts = {}) {
  const m = M.length, n = M[0].length;
  const maxActiveDim = opts.exact_q_sparse_max_active_dim ?? opts.exact_q_dense_max_dim ?? 12;
  const maxBitLength = opts.exact_q_max_bit_length ?? 4096;

  // Convert claimVector to exact Q once
  const cq = claimVector.map(numberToExactQ);
  const mq = M.map((r) => r.map(numberToExactQ));

  // Tier 1A: O(mn) Structural zero-column exact nullspace witness at ANY dimension n!
  // Resolves CLAIM-03 (13D M=[[1,0,...,0]], c=[1,0,...,1e-12]) exactly regardless of ambient dimension!
  for (let j = 0; j < n; j++) {
    if (cq[j][0] === 0n) continue;
    let colIdenticallyZero = true;
    for (let i = 0; i < m; i++) {
      if (mq[i][j][0] !== 0n) { colIdenticallyZero = false; break; }
    }
    if (colIdenticallyZero) {
      const e = Array.from({ length: n }, (_, k) => (k === j ? 1 : 0));
      const cDotE = qToNumber(cq[j]);
      return Object.freeze({
        certified: true,
        exact_membership_certified: true,
        certification_method: 'STRUCTURAL_ZERO_COLUMN_EXACT_WITNESS',
        interpretation: 'EXACT_DECIMAL_RATIONAL_Q_OF_DECLARED_INPUTS',
        latent_dimension: n,
        exact_nullity_lower_bound: 1,
        status: 'EXACTLY_OUTSIDE_ROWSPACE_OVER_Q',
        exact_nullspace_witness: Object.freeze({
          coordinate_index: j,
          nullspace_vector_float_sparse_note: `standard_basis_e_${j}`,
          exact_inner_product_c_dot_z_Q: qToString(cq[j]),
          exact_inner_product_float: cDotE,
          unit_nullspace_directional_exposure: Math.abs(cDotE)
        }),
        exact_min_nullspace_exposure_per_unit_latent: Math.abs(cDotE)
      });
    }
  }

  // Tier 1B: Bipartite connected-component sparse block reduction
  // Build row<->col adjacency only on active nonzeros
  const nonzeroRowsPerCol = Array.from({ length: n }, () => []);
  const nonzeroColsPerRow = Array.from({ length: m }, () => []);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (mq[i][j][0] !== 0n) {
        nonzeroColsPerRow[i].push(j);
        nonzeroRowsPerCol[j].push(i);
      }
    }
  }

  const visitedCols = new Uint8Array(n);
  const visitedRows = new Uint8Array(m);
  const activeComponents = [];
  for (let startCol = 0; startCol < n; startCol++) {
    if (visitedCols[startCol] || nonzeroRowsPerCol[startCol].length === 0) continue;
    const compCols = [];
    const compRows = [];
    const qCols = [startCol];
    visitedCols[startCol] = 1;
    while (qCols.length > 0) {
      const c = qCols.pop();
      compCols.push(c);
      for (const r of nonzeroRowsPerCol[c]) {
        if (!visitedRows[r]) {
          visitedRows[r] = 1;
          compRows.push(r);
          for (const c2 of nonzeroColsPerRow[r]) {
            if (!visitedCols[c2]) {
              visitedCols[c2] = 1;
              qCols.push(c2);
            }
          }
        }
      }
    }
    compCols.sort((a, b) => a - b);
    compRows.sort((a, b) => a - b);
    const touchesClaim = compCols.some((c) => cq[c][0] !== 0n);
    if (touchesClaim) activeComponents.push({ rows: compRows, cols: compCols });
  }

  // Evaluate each active component within budget; any single block failure certifies exact global non-estimability!
  let overBudgetComp = null;
  let totalCertifiedBlockRank = 0;
  for (const comp of activeComponents) {
    if (comp.rows.length > maxActiveDim || comp.cols.length > maxActiveDim) {
      overBudgetComp = comp;
      continue;
    }
    const subM = comp.rows.map((r) => comp.cols.map((c) => mq[r][c]));
    const subC = comp.cols.map((c) => cq[c]);
    const resM = exactRrefAndNullspaceQ(subM, maxBitLength);
    if (resM.budgetExceeded) {
      overBudgetComp = { ...comp, reason: resM.reason };
      continue;
    }
    const resAug = exactRrefAndNullspaceQ([...subM, subC], maxBitLength);
    if (resAug.budgetExceeded) {
      overBudgetComp = { ...comp, reason: resAug.reason };
      continue;
    }
    totalCertifiedBlockRank += resM.rank;
    if (resAug.rank !== resM.rank) {
      // Exact nullspace witness found inside this active component! Lift back to R^n.
      let witness = null;
      let maxExposure = 0;
      for (const zSub of resM.nullspaceBasisQ) {
        let ip = [0n, 1n];
        for (let k = 0; k < comp.cols.length; k++) ip = qAdd(ip, qMul(subC[k], zSub[k]));
        if (ip[0] !== 0n) {
          const zSubNum = zSub.map(qToNumber);
          const zNorm = safeNorm2(zSubNum);
          const ipNum = qToNumber(ip);
          const exposure = zNorm > 0 ? Math.abs(ipNum) / zNorm : Infinity;
          if (exposure > maxExposure) maxExposure = exposure;
          if (!witness) {
            const sparseCoords = {};
            comp.cols.forEach((origCol, idx) => {
              if (zSub[idx][0] !== 0n) sparseCoords[origCol] = qToString(zSub[idx]);
            });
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
// 1. Capacity-Aware Five-Way Claim-Relative Identifiability Evaluator v0.5
// =========================================================================
export function evaluateClaimRelativeV5(M, claimVector, opts = {}) {
  const cNorm = safeNorm2(claimVector);
  if (cNorm <= 0) throw new TypeError('claimVector must be nonzero (non-trivial claim required)');
  const relTol = opts.relative_numerical_tolerance != null ? Number(opts.relative_numerical_tolerance) : 1e-9;
  const minProxyFloor = opts.min_inverse_sd_proxy != null ? Number(opts.min_inverse_sd_proxy) : 1e-3;
  const signalMag = opts.signal_magnitude != null
    ? Math.abs(Number(opts.signal_magnitude))
    : (Array.isArray(opts.ground_truth_x) ? Math.abs(dot(claimVector, opts.ground_truth_x)) : null);

  const stratum1 = certifyExactClaimCapacityAwareQ(M, claimVector, opts);
  const rn = numericalRowNormBasisFloat64(M);
  const l1Decomp = decomposeClaimOnBasis(rn.basis, claimVector);
  const rawSvd = computeScaleSafeSvdV5(M);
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
  const exactUnresolvedBeyondCapacity = !stratum1.certified &&
    stratum1.status === 'EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY';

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
        : (exactUnresolvedBeyondCapacity && l2NumericallyRetained
          ? 'QUALIFIED_NUMERICAL_RETENTION_ONLY_EXACT_MEMBERSHIP_UNRESOLVED'
          : (l2NumericallyRetained ? 'NUMERICALLY_RETAINED_AT_DECLARED_TOLERANCE' : 'NUMERICALLY_OUTSIDE_OBSERVABLE_SUBSPACE')))
  });

  let effM = null;
  let noiseModel = 'UNDECLARED';
  let covValidation = null;
  let covError = null;
  if (opts.observation_noise_covariance != null) {
    const wh = whitenMatrixAndVector(M, null, opts.observation_noise_covariance);
    covValidation = wh.validation;
    noiseModel = 'DECLARED_OBSERVATION_COVARIANCE';
    if (!wh.ok) covError = wh.validation;
    else effM = wh.whitenedM;
  } else if (opts.noise_model === 'UNIT_ISOTROPIC') {
    effM = M;
    noiseModel = 'UNIT_ISOTROPIC';
  }

  let projStd = null;
  let projVar = null;
  let wDecomp = null;
  if (effM) {
    const wSvd = computeScaleSafeSvdV5(effM);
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

  let stratum3;
  if (covError) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      status: 'INVALID_NOISE_COVARIANCE',
      error_code: covError.code,
      reason: covError.reason,
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      exact_claim_worst_case_error: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code }),
      actual_claim_snr: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: covError.code })
    });
  } else if (!effM) {
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      status: 'UNDECLARED_NOISE_MODEL',
      noise_model: 'UNDECLARED',
      covariance_validation: null,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      exact_claim_worst_case_error: verifiedNullspaceBlind
        ? encodeMathScalar(Infinity, { reason: 'Verified nullspace exposure' })
        : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Noise model undeclared' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      actual_claim_snr: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' })
    });
  } else if (verifiedNullspaceBlind) {
    const exactStatus = smallCoeffMaskingDetected
      ? 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_NULLSPACE_EXPOSURE'
      : (numericalEclipseDetected
        ? 'PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED'
        : 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_NULLSPACE_EXPOSURE');
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: stratum1.certified,
      status: exactStatus,
      noise_model: noiseModel,
      covariance_validation: covValidation,
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'Exact claim has nonzero nullspace component; BLUE variance does not apply.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED', reason: 'Exact claim unestimable.' }),
      exact_claim_worst_case_error: encodeMathScalar(Infinity, { reason: 'Arbitrary nullspace perturbation drives |c^T(x_hat - x)| -> +Infinity.' }),
      unresolved_nullspace_component_norm: cPerpEffectiveNorm,
      norm_normalized_inverse_sd_proxy: encodeMathScalar(0),
      actual_claim_snr: encodeMathScalar(null, { kind: 'MATHEMATICALLY_UNDEFINED' }),
      guard_note: 'Observable-projection variance CANNOT silently certify the non-estimable exact claim c without a justified latent bound.'
    });
  } else if (!stratum1.certified) {
    // CLAIM-03 FIX: Capacity refusal CANNOT claim PRACTICALLY_ESTIMABLE_EXACT_CLAIM!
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
      exact_claim_blue_std: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact algebraic membership unresolved beyond exact Q capacity; cannot certify exact BLUE SD.' }),
      exact_claim_blue_variance: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Exact membership unresolved beyond capacity.' }),
      exact_claim_worst_case_error: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED', reason: 'Unresolved whether hidden tiny nullspace leak makes worst-case error Infinity.' }),
      actual_claim_snr: signalMag !== null && projStd > 0 && Number.isFinite(projStd)
        ? encodeMathScalar(signalMag / projStd)
        : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
      guard_note: 'Refuses exact estimability claim because exact rational proof exceeded capacity; small-coefficient blindness remains unexcluded.'
    });
  } else {
    const invSdProxy = (projStd > 0 && Number.isFinite(projStd)) ? (cNorm / projStd) : (projStd === 0 ? Infinity : 0);
    const actualSnr = (signalMag !== null && projStd > 0 && Number.isFinite(projStd)) ? (signalMag / projStd) : null;
    stratum3 = Object.freeze({
      claim_identity_preserved: true,
      exact_claim: claimVector.slice(),
      exact_membership_certified: true,
      status: invSdProxy >= minProxyFloor ? 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED' : 'PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE',
      noise_model: noiseModel,
      covariance_validation: covValidation,
      min_inverse_sd_proxy_floor: minProxyFloor,
      exact_claim_blue_std: encodeMathScalar(projStd),
      exact_claim_blue_variance: encodeMathScalar(projVar),
      exact_claim_worst_case_error: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Exact Q certified zero nullspace bias; estimator error is purely stochastic Gaussian noise.' }),
      norm_normalized_inverse_sd_proxy: encodeMathScalar(invSdProxy),
      declared_signal_magnitude: signalMag === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(signalMag),
      actual_claim_snr: actualSnr === null ? encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }) : encodeMathScalar(actualSnr)
    });
  }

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
        exact_membership_certified: stratum1.certified,
        numerical_truncation_caveat_if_exact_unresolved: !stratum1.certified,
        nullspace_latent_l2_bound_B: B,
        unresolved_nullspace_component_norm: cPerpEffectiveNorm,
        observation_noise_sd_observable_projection: encodeMathScalar(projStd),
        worst_case_nullspace_bias: maxBias,
        worst_case_mse_bound: encodeMathScalar(worstCaseMse),
        worst_case_rmse_bound: encodeMathScalar(worstCaseRmse),
        status: Number.isFinite(worstCaseRmse) ? 'EXPLICITLY_BOUNDED_APPROXIMATE_RECOVERY' : 'UNBOUNDED_ERROR'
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
        exact_membership_certified: stratum1.certified,
        nullspace_prior_variance_tau2: tau2,
        observation_noise_variance: encodeMathScalar(projVar),
        prior_nullspace_variance_contribution: priorVarContrib,
        bayes_expected_mse: encodeMathScalar(bayesMse),
        bayes_expected_rmse: encodeMathScalar(bayesRmse),
        status: Number.isFinite(bayesRmse) ? 'EXPLICITLY_BOUNDED_APPROXIMATE_RECOVERY_BAYES_PRIOR' : 'UNBOUNDED_BAYES_MSE'
      });
    }
  }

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
    observable_projection_blue_std: effM && !covError ? encodeMathScalar(projStd) : encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
    cannot_substitute_for_exact_claim_guarantee: true
  });

  return Object.freeze({
    schema: EXPLORATORY_V05_SCHEMA,
    latent_dimension: claimVector.length,
    claim_vector: claimVector.slice(),
    claim_norm: cNorm,
    stratum_1_exact_algebraic_Q: stratum1,
    stratum_2_numerical_retention: stratum2,
    stratum_3_exact_claim_practical_estimability: stratum3,
    stratum_4_approximate_estimability: Object.freeze({
      bounded_deterministic_latent_model: deterministicBoundApprox,
      probabilistic_prior_model: probabilisticPriorApprox
    }),
    stratum_5_substituted_observable_projection: stratum5
  });
}

// =========================================================================
// 2. Chi-Squared Tail & Strict Mosaic Validator / Audit v0.5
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

export function chiSquaredUpperTailPValueV5(stat, df) {
  if (!Number.isFinite(stat) || stat < 0 || !Number.isInteger(df) || df < 1) return null;
  if (stat === 0) return 1;
  if (df === 2) return Math.exp(-stat / 2);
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
  let b = x + 1 - a, d = 1 / b, c = 1 / 1e-30, h = d;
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

export function validateMosaicDomainsV5(globalM, domains) {
  const violations = [];
  if (!Array.isArray(globalM) || globalM.length === 0 || !Array.isArray(globalM[0]) || globalM[0].length === 0) {
    violations.push({ code: 'INVALID_GLOBAL_OPERATOR', message: 'globalM must be a non-empty rectangular matrix' });
    return Object.freeze({ valid: false, code: 'INVALID_GLOBAL_OPERATOR', violations });
  }
  const dTotal = globalM[0].length;
  if (globalM.some((r) => !Array.isArray(r) || r.length !== dTotal || r.some((v) => typeof v !== 'number' || !Number.isFinite(v)))) {
    violations.push({ code: 'INVALID_GLOBAL_OPERATOR', message: 'globalM rows must share finite dimension dTotal' });
    return Object.freeze({ valid: false, code: 'INVALID_GLOBAL_OPERATOR', violations });
  }
  if (!Array.isArray(domains) || domains.length === 0) {
    violations.push({ code: 'EMPTY_DOMAIN_LIST', message: 'At least one declared domain is required' });
    return Object.freeze({ valid: false, code: 'EMPTY_DOMAIN_LIST', violations });
  }
  const seenIds = new Set();
  for (let idx = 0; idx < domains.length; idx++) {
    const dom = domains[idx];
    if (!dom || typeof dom !== 'object' || typeof dom.id !== 'string' || dom.id.trim().length === 0) {
      violations.push({ code: 'INVALID_DOMAIN_ID', index: idx, message: 'Domain must carry non-empty string id' });
      continue;
    }
    if (seenIds.has(dom.id)) {
      violations.push({ code: 'DUPLICATE_DOMAIN_ID', domain_id: dom.id, message: `Duplicate domain id ${dom.id}` });
    }
    seenIds.add(dom.id);
    if (!Array.isArray(dom.columns) || dom.columns.length === 0) {
      violations.push({ code: 'EMPTY_DOMAIN', domain_id: dom.id, message: `Domain ${dom.id} must declare >= 1 column` });
      continue;
    }
    const colSet = new Set();
    for (const col of dom.columns) {
      if (!Number.isInteger(col) || col < 0 || col >= dTotal) {
        violations.push({ code: 'INVALID_COLUMN_INDEX', domain_id: dom.id, column: col, message: `Column ${String(col)} outside [0, ${dTotal - 1}]` });
      } else if (colSet.has(col)) {
        violations.push({ code: 'DUPLICATE_COLUMN_IN_DOMAIN', domain_id: dom.id, column: col, message: `Duplicate column ${col} in domain ${dom.id}` });
      }
      colSet.add(col);
    }
  }
  return Object.freeze({
    valid: violations.length === 0,
    code: violations.length === 0 ? 'VALID_MOSAIC_DECLARATION' : violations[0].code,
    violations
  });
}

export function auditCollectiveMosaicV5(globalM, domains, opts = {}) {
  const domVal = validateMosaicDomainsV5(globalM, domains);
  if (!domVal.valid) {
    return Object.freeze({
      schema: EXPLORATORY_V05_SCHEMA,
      valid: false,
      error_code: domVal.code,
      domain_validation: domVal,
      global_reconstruction_certified: false
    });
  }
  const globalSvd = computeScaleSafeSvdV5(globalM);
  const mRows = globalM.length, dTotal = globalM[0].length;
  const colNorms = Array.from({ length: dTotal }, (_, c) => safeNorm2(globalM.map((r) => r[c])));
  const eqM = globalM.map((row) => row.map((val, c) => (colNorms[c] > 0 ? val / colNorms[c] : 0)));
  const eqGlobalSvd = computeScaleSafeSvdV5(eqM);

  const domainAudits = domains.map((dom) => {
    const cols = dom.columns;
    const subRows = globalM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const eqSubRows = eqM.map((r) => cols.map((c) => r[c])).filter((r) => safeNorm2(r) > 0);
    const locSvd = subRows.length ? computeScaleSafeSvdV5(subRows) : { rank: 0, sigma_max: 0, sigma_min_nonzero: 0, kappa_eff: Infinity };
    const eqLocSvd = eqSubRows.length ? computeScaleSafeSvdV5(eqSubRows) : { rank: 0, kappa_eff: Infinity };
    return Object.freeze({
      domain_id: dom.id,
      columns: cols.slice(),
      local_rank: locSvd.rank,
      local_dimension: cols.length,
      local_nullity: cols.length - locSvd.rank,
      local_kappa_eff: encodeMathScalar(locSvd.kappa_eff),
      equilibrated_local_kappa_eff: encodeMathScalar(eqLocSvd.kappa_eff),
      local_kappa_eff_numeric: Number.isFinite(locSvd.kappa_eff) ? locSvd.kappa_eff : Infinity
    });
  });

  const computationalSubsetExpenditure = domains.reduce((s, dom) => s + Math.pow(2, dom.columns.length), 0);
  const nonemptySubsetExpenditure = domains.reduce((s, dom) => s + (Math.pow(2, dom.columns.length) - 1), 0);
  const sharedEmptySetDuplicateEvaluations = Math.max(0, domains.length - 1);
  const fullGlobalSubsetCount = dTotal <= 20 ? Math.pow(2, dTotal) : null;
  let uniqueCoveredTotal = null, uniqueCoveredNonempty = null, omittedCount = null;
  const omittedWitnesses = [];
  if (dTotal <= 14) {
    const coveredMasks = new Set();
    for (const dom of domains) {
      const cols = dom.columns;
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
        gluingAudit = Object.freeze({ status: 'INVALID_NOISE_COVARIANCE', error_code: wh.validation.code, inconsistency_detected: null });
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
      const wSvd = computeScaleSafeSvdV5(wM);
      const yPred = new Array(mRows).fill(0);
      for (let k = 0; k < wSvd.rank; k++) {
        const uk = wSvd.left_singular_vectors[k];
        const coeff = dot(uk, wY);
        for (let i = 0; i < mRows; i++) yPred[i] += coeff * uk[i];
      }
      const residVec = wY.map((v, i) => v - yPred[i]);
      const qStat = dot(residVec, residVec);
      const df = mRows - wSvd.rank;
      if (noiseBasis === 'UNDECLARED_DETERMINISTIC_RESIDUAL_ONLY') {
        const rNorm = Math.sqrt(qStat);
        const yNorm = safeNorm2(wY);
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          degrees_of_freedom: df,
          residual_norm: rNorm,
          p_value: encodeMathScalar(null, { kind: 'MISSING_UNDECLARED' }),
          status: rNorm > 1e-9 * Math.max(1, yNorm) ? 'NONZERO_DETERMINISTIC_RESIDUAL_NO_NOISE_MODEL' : 'EXACTLY_CONSISTENT_ZERO_RESIDUAL',
          inconsistency_detected: rNorm > 1e-9 * Math.max(1, yNorm)
        });
      } else if (df <= 0) {
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          covariance_validation: covVal,
          degrees_of_freedom: df,
          chi_squared_stat: qStat,
          p_value: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Zero residual degrees of freedom' }),
          status: 'NO_DEGREES_OF_FREEDOM_FOR_RESIDUAL_TEST',
          inconsistency_detected: false
        });
      } else {
        const pVal = chiSquaredUpperTailPValueV5(qStat, df);
        const incompatible = pVal < alpha;
        gluingAudit = Object.freeze({
          noise_basis: noiseBasis,
          covariance_validation: covVal,
          degrees_of_freedom: df,
          alpha,
          chi_squared_stat: qStat,
          p_value: encodeMathScalar(pVal),
          status: incompatible ? 'STATISTICALLY_INCOMPATIBLE_WITH_GLOBAL_MODEL' : 'CONSISTENT_WITH_DECLARED_NOISE_MODEL',
          inconsistency_detected: incompatible
        });
      }
    }
  }

  return Object.freeze({
    schema: EXPLORATORY_V05_SCHEMA,
    valid: true,
    domain_validation: domVal,
    global_dimension: dTotal,
    global_rank: globalSvd.rank,
    global_nullity: globalSvd.nullity,
    global_kappa_eff: encodeMathScalar(globalSvd.kappa_eff),
    global_kappa_eff_numeric: globalSvd.kappa_eff,
    equilibrated_global_kappa_eff: encodeMathScalar(eqGlobalSvd.kappa_eff),
    equilibrated_global_kappa_eff_numeric: eqGlobalSvd.kappa_eff,
    five_way_subset_and_recovery_accounting: Object.freeze({
      level_1_computational_subset_expenditure_total: computationalSubsetExpenditure,
      level_1_nonempty_subset_expenditure: nonemptySubsetExpenditure,
      level_1_shared_empty_set_duplicate_evaluations: sharedEmptySetDuplicateEvaluations,
      level_1_nonempty_duplicate_overlap_evaluations: uniqueCoveredNonempty !== null ? (nonemptySubsetExpenditure - uniqueCoveredNonempty) : null,
      level_2_exact_global_subset_count: fullGlobalSubsetCount,
      level_2_unique_combinatorial_coverage_total: uniqueCoveredTotal,
      level_2_unique_combinatorial_coverage_nonempty: uniqueCoveredNonempty,
      level_2_omitted_cross_domain_subset_count: omittedCount,
      level_2_omitted_cross_domain_witnesses: omittedWitnesses
    }),
    gluing_audit: gluingAudit,
    domain_audits: domainAudits
  });
}

// =========================================================================
// 3. XC-02 Repaired Candidate Search & Uncertainty Cell v0.5
// =========================================================================
export function selectBestCandidateV5(M0, candidates, covOrNull = null) {
  if (!Array.isArray(M0) || M0.length === 0 || !Array.isArray(M0[0]) || M0[0].length === 0) {
    return Object.freeze({ status: 'INVALID_CANDIDATE_FAMILY', reason: 'M0 must be non-empty matrix', index: null, qualified: false });
  }
  const d = M0[0].length;
  if (!Array.isArray(candidates)) {
    return Object.freeze({ status: 'INVALID_CANDIDATE_FAMILY', reason: 'candidates must be an array', index: null, qualified: false });
  }
  if (candidates.length === 0) {
    return Object.freeze({ status: 'EMPTY_CANDIDATE_POOL', index: null, qualified: false, full_rank_candidates: 0, rank_lifting_candidates: 0 });
  }
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (!Array.isArray(cand) || cand.length !== d || cand.some((v) => typeof v !== 'number' || !Number.isFinite(v))) {
      return Object.freeze({ status: 'INVALID_CANDIDATE_FAMILY', reason: `Candidate ${i} has invalid dimension or non-finite entries`, index: null, qualified: false });
    }
  }

  let baseEff = M0;
  if (covOrNull) {
    // Compare baseline over its m0 submatrix if cov is for m0+1 rows, else unweighted baseline rank is algebraically identical for SPD cov
  }
  const baseRank = computeScaleSafeSvdV5(baseEff).rank;

  // NEVER initialize bestIdx = 0! No default candidate acquires standing by initialization alone.
  let bestFullIdx = null;
  let bestFullKappa = Infinity;
  let bestFullSigmaMin = -1;
  let bestPartialIdx = null;
  let bestPartialRank = baseRank;
  let bestPartialKappa = Infinity;
  let fullRankCount = 0;
  let rankLiftCount = 0;

  for (let i = 0; i < candidates.length; i++) {
    const Maug = [...M0, candidates[i]];
    let eff = Maug;
    if (covOrNull) {
      const wh = whitenMatrixAndVector(Maug, null, covOrNull);
      if (!wh.ok) continue;
      eff = wh.whitenedM;
    }
    const svd = computeScaleSafeSvdV5(eff);
    if (svd.rank > baseRank) rankLiftCount += 1;
    if (svd.rank === d) {
      fullRankCount += 1;
      if (svd.kappa_eff < bestFullKappa - 1e-12 ||
        (Math.abs(svd.kappa_eff - bestFullKappa) <= 1e-12 && svd.sigma_min_nonzero > bestFullSigmaMin)) {
        bestFullKappa = svd.kappa_eff;
        bestFullSigmaMin = svd.sigma_min_nonzero;
        bestFullIdx = i;
      }
    } else if (svd.rank > baseRank) {
      if (svd.rank > bestPartialRank ||
        (svd.rank === bestPartialRank && svd.kappa_eff < bestPartialKappa - 1e-12)) {
        bestPartialRank = svd.rank;
        bestPartialKappa = svd.kappa_eff;
        bestPartialIdx = i;
      }
    }
  }

  if (bestFullIdx !== null) {
    return Object.freeze({
      status: 'QUALIFIED_FULL_RANK_CANDIDATE',
      index: bestFullIdx,
      qualified: true,
      achieves_full_rank: true,
      rank_achieved: d,
      kappa_eff: encodeMathScalar(bestFullKappa),
      full_rank_candidates: fullRankCount,
      rank_lifting_candidates: rankLiftCount
    });
  }
  if (bestPartialIdx !== null) {
    return Object.freeze({
      status: 'PARTIAL_RANK_LIFT_ONLY',
      index: bestPartialIdx,
      qualified: false,
      achieves_full_rank: false,
      baseline_rank: baseRank,
      rank_achieved: bestPartialRank,
      latent_dimension: d,
      kappa_eff: encodeMathScalar(bestPartialKappa),
      full_rank_candidates: 0,
      rank_lifting_candidates: rankLiftCount
    });
  }
  return Object.freeze({
    status: 'EXHAUSTED_NO_QUALIFIED_CANDIDATE',
    index: null,
    qualified: false,
    achieves_full_rank: false,
    baseline_rank: baseRank,
    latent_dimension: d,
    kappa_eff: encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'No rank-lifting or full-rank candidate found' }),
    full_rank_candidates: 0,
    rank_lifting_candidates: 0
  });
}

function solveLinearLeastSquares(M, y) {
  const svd = computeScaleSafeSvdV5(M);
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

export function solveGlsWithCovV5(M, y, cov) {
  const wh = whitenMatrixAndVector(M, y, cov);
  if (!wh.ok) return null;
  return solveLinearLeastSquares(wh.whitenedM, wh.whitenedY);
}

export function evaluateUncertaintyCellV5({
  M0,
  candidates,
  xTrue,
  trueCov,
  assumedCov,
  draws = 500,
  seed = 20261206
}) {
  const preCheck = selectBestCandidateV5(M0, candidates, null);
  if (preCheck.status === 'EMPTY_CANDIDATE_POOL' || preCheck.status === 'INVALID_CANDIDATE_FAMILY') {
    return Object.freeze({
      valid: false,
      qualified_full_rank: false,
      candidate_pool_status: preCheck.status,
      region_classification: preCheck.status,
      candidate_picks: Object.freeze({ unweighted_idx: null, assumed_cov_idx: null, oracle_cov_idx: null })
    });
  }
  const trueVal = validateCovarianceShared(trueCov, M0.length + 1, { requireStrictlyPositiveDefinite: true });
  const assVal = validateCovarianceShared(assumedCov, M0.length + 1, { requireStrictlyPositiveDefinite: true });
  if (!trueVal.valid || !assVal.valid) {
    return Object.freeze({
      valid: false,
      qualified_full_rank: false,
      candidate_pool_status: 'INVALID_COVARIANCE',
      region_classification: 'INVALID_COVARIANCE',
      true_cov_code: trueVal.code,
      assumed_cov_code: assVal.code
    });
  }

  const pickUnw = selectBestCandidateV5(M0, candidates, null);
  const pickAss = selectBestCandidateV5(M0, candidates, assumedCov);
  const pickOracle = selectBestCandidateV5(M0, candidates, trueCov);

  if (pickUnw.status !== 'QUALIFIED_FULL_RANK_CANDIDATE' ||
    pickAss.status !== 'QUALIFIED_FULL_RANK_CANDIDATE' ||
    pickOracle.status !== 'QUALIFIED_FULL_RANK_CANDIDATE') {
    const na = encodeMathScalar(null, { kind: 'NOT_APPLICABLE', reason: 'Full-rank reconstruction unavailable across candidate pool' });
    return Object.freeze({
      valid: true,
      qualified_full_rank: false,
      candidate_pool_status: pickUnw.status,
      region_classification: pickUnw.status,
      candidate_picks: Object.freeze({
        unweighted: pickUnw,
        assumed_cov: pickAss,
        oracle_cov: pickOracle
      }),
      rmse: Object.freeze({
        unweighted_select_ols: na,
        assumed_select_ols: na,
        unweighted_select_assumed_gls: na,
        assumed_select_assumed_gls: na,
        oracle_select_oracle_gls: na
      })
    });
  }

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

    const sqErr = (xh) => {
      let s = 0;
      for (let j = 0; j < xTrue.length; j++) s += (xh[j] - xTrue[j]) ** 2;
      return s;
    };

    const eU = sqErr(solveLinearLeastSquares(M_unw, yU));
    const eSO = sqErr(solveLinearLeastSquares(M_ass, yA));
    const eEO = sqErr(solveGlsWithCovV5(M_unw, yU, assumedCov));
    const eAB = sqErr(solveGlsWithCovV5(M_ass, yA, assumedCov));
    const eOR = sqErr(solveGlsWithCovV5(M_ora, yO, trueCov));

    seUnwOls += eU; seAssSelOls += eSO; seUnwSelAssGls += eEO; seAssBoth += eAB; seOracle += eOR;
    diffAssVsUnw[t] = eAB - eU;
    diffSelOnly[t] = eSO - eU;
    diffEstOnly[t] = eEO - eU;
  }

  const rmse = (sumSq) => Math.sqrt(sumSq / draws);
  const rmseUnwOls = rmse(seUnwOls), rmseAssSelOls = rmse(seAssSelOls),
    rmseUnwSelAssGls = rmse(seUnwSelAssGls), rmseAssBoth = rmse(seAssBoth), rmseOracle = rmse(seOracle);

  function pairedRmseDiffStats(mseDiffs, rmseA, rmseB) {
    const meanD = mseDiffs.reduce((a, b) => a + b, 0) / draws;
    let varD = 0;
    for (let t = 0; t < draws; t++) varD += (mseDiffs[t] - meanD) ** 2;
    const seMse = Math.sqrt(varD / (draws * (draws - 1)));
    const denom = Math.max(1e-12, rmseA + rmseB);
    const rmseDelta = rmseA - rmseB;
    return {
      rmse_delta: Number(rmseDelta.toFixed(6)),
      pct_change_vs_unweighted: Number((100 * rmseDelta / Math.max(1e-12, rmseB)).toFixed(3)),
      se_rmse_delta: Number((seMse / denom).toFixed(6))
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
  else if (absPct <= 1.0 && (2 * combinedStats.se_rmse_delta / Math.max(1e-12, rmseUnwOls)) <= 0.025) {
    region = 'LEGITIMATELY_INDIFFERENT_COMPARISON';
  } else {
    region = 'UNRESOLVED_WITHIN_MC_UNCERTAINTY';
  }

  return Object.freeze({
    valid: true,
    qualified_full_rank: true,
    candidate_pool_status: 'QUALIFIED_FULL_RANK_CANDIDATE',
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
      unweighted_select_ols: encodeMathScalar(Number(rmseUnwOls.toFixed(6))),
      assumed_select_ols: encodeMathScalar(Number(rmseAssSelOls.toFixed(6))),
      unweighted_select_assumed_gls: encodeMathScalar(Number(rmseUnwSelAssGls.toFixed(6))),
      assumed_select_assumed_gls: encodeMathScalar(Number(rmseAssBoth.toFixed(6))),
      oracle_select_oracle_gls: encodeMathScalar(Number(rmseOracle.toFixed(6)))
    }),
    decomposition_vs_unweighted_ols: Object.freeze({
      combined_assumed_select_and_gls: combinedStats,
      selection_only_change: selStats,
      estimator_only_change: estStats
    }),
    region_classification: region
  });
}

// =========================================================================
// 4. Program 2 Track A — Regime & Estimator GLS Dependence Audit
// =========================================================================
export function analyzeAcquisitionRegimeAndGlsDependence(M, covA, covB, ySample = null) {
  const m = M.length, n = M[0].length;
  const svd = computeScaleSafeSvdV5(M);
  const rank = svd.rank;
  const nullity = svd.nullity;
  const residualDf = m - rank;

  let regime;
  if (rank < n && m < n) regime = 'UNDERDETERMINED_RANK_DEFICIENT';
  else if (rank < n && m === n) regime = 'SQUARE_RANK_DEFICIENT';
  else if (rank < n && m > n) regime = 'OVERDETERMINED_RANK_DEFICIENT';
  else if (rank === n && m === n) regime = 'CRITICALLY_DETERMINED_INVERTIBLE';
  else regime = 'OVERDETERMINED_FULL_RANK';

  const y = ySample || M.map((r, i) => r.reduce((s, v, j) => s + v * (j + 1), 0) + (i % 2 === 0 ? 0.35 : -0.2));
  const xOls = solveLinearLeastSquares(M, y);
  const xGlsA = solveGlsWithCovV5(M, y, covA);
  const xGlsB = solveGlsWithCovV5(M, y, covB);

  const diffA = xGlsA ? safeNorm2(xGlsA.map((v, j) => v - xOls[j])) : null;
  const diffB = xGlsB ? safeNorm2(xGlsB.map((v, j) => v - xOls[j])) : null;
  const diffAB = (xGlsA && xGlsB) ? safeNorm2(xGlsA.map((v, j) => v - xGlsB[j])) : null;

  const glsInvariantAcrossCovariances = diffAB !== null && diffA < 1e-10 && diffB < 1e-10 && diffAB < 1e-10;
  // Critical algebraic guard: when M has full row rank (residualDf === 0) AND is underdetermined (rank < n),
  // GLS minimum-Sigma-weighted-norm vs minimum-Euclidean-norm vs constrained-row-space solutions:
  // Any SPD Sigma on y in R^m produces M x = y identically iff m = rank <= n! Wait: minimum ||x||_2 vs WLS!
  // With weight Matrix in data space (M^T W M)^+ M^T W y = M^+ y holds whenever rank(M) = m <= n!
  // Yet latent state x is NOT uniquely determined (nullity = n - rank > 0)!
  const uniquelyDeterminedLatentState = (rank === n);

  return Object.freeze({
    m, n, rank, nullity, residual_df: residualDf,
    regime,
    uniquely_determined_latent_state: uniquelyDeterminedLatentState,
    gls_estimator_invariant_under_covariance_change: glsInvariantAcrossCovariances,
    max_norm_diff_gls_a_vs_ols: diffA !== null ? Number(diffA.toFixed(12)) : null,
    max_norm_diff_gls_b_vs_ols: diffB !== null ? Number(diffB.toFixed(12)) : null,
    max_norm_diff_gls_a_vs_gls_b: diffAB !== null ? Number(diffAB.toFixed(12)) : null,
    interpretation_guard: glsInvariantAcrossCovariances && !uniquelyDeterminedLatentState
      ? 'UNDERDETERMINED_DATA_EXACT_INVARIANCE_ZERO_RESIDUAL_DF_NOT_UNIQUE_STATE'
      : (glsInvariantAcrossCovariances && uniquelyDeterminedLatentState
        ? 'CRITICALLY_DETERMINED_GLS_COLLAPSE_EXACT_UNIQUE_INVERSE'
        : 'OVERDETERMINED_RESIDUAL_DF_GE_1_GLS_WEIGHTING_ACTIVE')
  });
}

// =========================================================================
// 5. Program 2 Track B — Analytical GLS Trace-MSE, Minimax/Regret & Shrinkage
// =========================================================================
export function computeExactGlsTraceMse(M, assumedCov, trueCov) {
  const svd = computeScaleSafeSvdV5(M);
  const d = M[0].length;
  if (svd.rank < d) return Infinity;
  const invAss = invertSpdMatrix(assumedCov);
  if (!invAss) return Infinity;
  const Mt = transpose(M);
  const MtW = matMul(Mt, invAss);
  const info = matMul(MtW, M);
  const infoInv = invertSpdMatrix(info);
  if (!infoInv) return Infinity;
  // Gain matrix K = (M^T W M)^{-1} M^T W, Cov(x_hat) = K Sigma_true K^T
  const K = matMul(infoInv, MtW);
  const KSigKt = matMul(matMul(K, trueCov), transpose(K));
  let trace = 0;
  for (let i = 0; i < d; i++) trace += KSigKt[i][i];
  return trace;
}

export function buildEquicorrelatedCovV5(m, rho, variance = 1) {
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) => (i === j ? variance : rho * variance))
  );
}

export function shrinkCovarianceTowardDiagonal(cov, lambda) {
  const m = cov.length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) => (i === j ? cov[i][i] : (1 - lambda) * cov[i][j]))
  );
}

export function evaluateRobustSelectionPoliciesV5({
  M0 = [[1, 0]],
  candidateRows = [[1, 1], [0, 1], [-1, 1]],
  candidateLabels = ['b_plus_1', 'b_0_orth', 'b_minus_1'],
  rhoGrid = Array.from({ length: 19 }, (_, i) => Number((-0.9 + 0.1 * i).toFixed(2))),
  marginalVariances = [1, 1],
  abstainRegretMargin = null
}) {
  const d = M0[0].length;
  const m = M0.length + 1;
  function buildCov(rho) {
    return Array.from({ length: m }, (_, i) =>
      Array.from({ length: m }, (_, j) =>
        i === j ? (marginalVariances[i] ?? 1) : rho * Math.sqrt((marginalVariances[i] ?? 1) * (marginalVariances[j] ?? 1))
      )
    );
  }

  const candidateRowsRiskProfile = candidateRows.map((row, cIdx) => {
    const M = [...M0, row];
    const perRho = rhoGrid.map((rho) => {
      const cov = buildCov(rho);
      const mse = computeExactGlsTraceMse(M, cov, cov);
      return { rho, mse, rmse: Math.sqrt(mse) };
    });
    const maxRmse = Math.max(...perRho.map((p) => p.rmse));
    return { index: cIdx, label: candidateLabels[cIdx], row, perRho, worst_case_rmse: maxRmse };
  });

  // Oracle RMSE at each rho
  const oraclePerRho = rhoGrid.map((rho, rIdx) => {
    let bestRmse = Infinity, bestIdx = 0;
    for (let c = 0; c < candidateRows.length; c++) {
      const val = candidateRowsRiskProfile[c].perRho[rIdx].rmse;
      if (val < bestRmse) { bestRmse = val; bestIdx = c; }
    }
    return { rho, bestIdx, bestLabel: candidateLabels[bestIdx], oracle_rmse: bestRmse };
  });

  // Compute minimax worst-case RMSE & minimax RMSE regret (assuming covariance = assumedCov matching true vs unweighted OLS)
  const regretSummaries = candidateRows.map((row, cIdx) => {
    const M = [...M0, row];
    const olsWorstRegret = Math.max(...rhoGrid.map((rho, rIdx) => {
      const mseOls = computeExactGlsTraceMse(M, Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0))), buildCov(rho));
      return Math.sqrt(mseOls) - oraclePerRho[rIdx].oracle_rmse;
    }));
    const glsTrueWorstRegret = Math.max(...rhoGrid.map((rho, rIdx) =>
      candidateRowsRiskProfile[cIdx].perRho[rIdx].rmse - oraclePerRho[rIdx].oracle_rmse
    ));
    return {
      index: cIdx,
      label: candidateLabels[cIdx],
      worst_case_true_cov_rmse: Number(candidateRowsRiskProfile[cIdx].worst_case_rmse.toFixed(6)),
      worst_case_rmse_regret_matched_gls: Number(glsTrueWorstRegret.toFixed(6)),
      worst_case_rmse_regret_ols: Number(olsWorstRegret.toFixed(6))
    };
  });

  const minimaxRiskPick = [...regretSummaries].sort((a, b) => a.worst_case_true_cov_rmse - b.worst_case_true_cov_rmse)[0];
  const minimaxRegretPick = [...regretSummaries].sort((a, b) => a.worst_case_rmse_regret_matched_gls - b.worst_case_rmse_regret_matched_gls)[0];

  let abstentionTriggered = false;
  if (abstainRegretMargin !== null && minimaxRegretPick.worst_case_rmse_regret_matched_gls > abstainRegretMargin) {
    abstentionTriggered = true;
  }

  return Object.freeze({
    rho_grid: rhoGrid,
    candidate_profiles: regretSummaries,
    minimax_risk_pick: minimaxRiskPick,
    minimax_regret_pick: minimaxRegretPick,
    abstain_under_ambiguity: abstentionTriggered,
    oracle_schedule: oraclePerRho
  });
}

// =========================================================================
// 6. Program 2 Track C — Sequential Trajectory & Non-Scalar Pareto Evaluator
// =========================================================================
export function searchSequentialTrajectoriesV5(M0, candidateSpecs, opts = {}) {
  const horizon = opts.horizon ?? 3;
  const maxBudget = opts.budget ?? Infinity;
  const maxStepKappaCeiling = opts.max_intermediate_kappa_ceiling ?? Infinity;
  const uncertaintyStopVarianceThreshold = opts.stop_if_trace_cov_below ?? null;

  if (candidateSpecs.length > 14) throw new RangeError('Bounded cap: max 14 candidates');
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 4) throw new RangeError('Bounded cap: horizon in 1..4');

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
    const svd = computeScaleSafeSvdV5(M);
    if (svd.rank < M[0].length) return Infinity;
    return svd.singular_values.reduce((s, sv) => s + 1 / (sv * sv), 0);
  }

  const validTrajectories = [];
  function dfs(curM, chosenIdx, chosenSpecs, stepStats, spentCost) {
    const curTrace = traceCovIfFullRank(curM);
    const stoppedEarly = chosenSpecs.length > 0 &&
      uncertaintyStopVarianceThreshold !== null &&
      curTrace <= uncertaintyStopVarianceThreshold;

    if (chosenSpecs.length === horizon || stoppedEarly) {
      const finalSvd = computeScaleSafeSvdV5(curM);
      const kappas = stepStats.map((s) => s.kappa_eff);
      validTrajectories.push({
        sequence: chosenSpecs.map((s) => s.id),
        steps_executed: chosenSpecs.length,
        stopped_early_on_uncertainty_target: stoppedEarly && chosenSpecs.length < horizon,
        total_cost: spentCost,
        terminal_rank: finalSvd.rank,
        terminal_kappa_eff: Number(finalSvd.kappa_eff.toFixed(6)),
        max_intermediate_kappa_eff: Number(Math.max(...kappas).toFixed(6)),
        kappa_trajectory: kappas.map((v) => Number(v.toFixed(6))),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_trace_cov: encodeMathScalar(curTrace)
      });
      return;
    }

    let expanded = false;
    for (let i = 0; i < candidateSpecs.length; i++) {
      if (chosenIdx.includes(i)) continue;
      const spec = candidateSpecs[i];
      if (!isEligible(spec, chosenSpecs, spentCost)) continue;
      const nextM = [...curM, spec.probe];
      const nextSvd = computeScaleSafeSvdV5(nextM);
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
    // If blocked by budget before reaching full horizon
    if (!expanded && chosenSpecs.length > 0 && chosenSpecs.length < horizon) {
      const finalSvd = computeScaleSafeSvdV5(curM);
      const kappas = stepStats.map((s) => s.kappa_eff);
      validTrajectories.push({
        sequence: chosenSpecs.map((s) => s.id),
        steps_executed: chosenSpecs.length,
        stopped_early_on_budget_or_constraint: true,
        total_cost: spentCost,
        terminal_rank: finalSvd.rank,
        terminal_kappa_eff: Number(finalSvd.kappa_eff.toFixed(6)),
        max_intermediate_kappa_eff: Number(Math.max(...kappas).toFixed(6)),
        kappa_trajectory: kappas.map((v) => Number(v.toFixed(6))),
        rank_trajectory: stepStats.map((s) => s.rank),
        terminal_trace_cov: encodeMathScalar(curTrace)
      });
    }
  }
  dfs(M0, [], [], [], 0);

  // Simulate rolling lookahead k in {1..horizon}
  function simulateRolling(k) {
    let curM = M0.slice();
    const chosenIdx = [], chosenSpecs = [], kappas = [], ranks = [];
    let spent = 0;
    for (let step = 0; step < horizon; step++) {
      const curTrace = traceCovIfFullRank(curM);
      if (step > 0 && uncertaintyStopVarianceThreshold !== null && curTrace <= uncertaintyStopVarianceThreshold) {
        break;
      }
      const rem = Math.min(k, horizon - step);
      const suffixes = [];
      function dfsSub(mSub, idxSub, specSub, spentSub) {
        if (specSub.length === rem) {
          const svd = computeScaleSafeSvdV5(mSub);
          suffixes.push({ firstIdx: idxSub[0], rank: svd.rank, kappa: svd.kappa_eff });
          return;
        }
        let any = false;
        for (let i = 0; i < candidateSpecs.length; i++) {
          if (chosenIdx.includes(i) || idxSub.includes(i)) continue;
          const spec = candidateSpecs[i];
          if (!isEligible(spec, [...chosenSpecs, ...specSub], spentSub)) continue;
          const nextM = [...mSub, spec.probe];
          if (computeScaleSafeSvdV5(nextM).kappa_eff > maxStepKappaCeiling) continue;
          any = true;
          dfsSub(nextM, [...idxSub, i], [...specSub, spec], spentSub + (spec.cost ?? 1));
        }
        if (!any && specSub.length > 0) {
          const svd = computeScaleSafeSvdV5(mSub);
          suffixes.push({ firstIdx: idxSub[0], rank: svd.rank, kappa: svd.kappa_eff });
        }
      }
      dfsSub(curM, [], [], spent);
      if (!suffixes.length) break;
      suffixes.sort((a, b) => (b.rank - a.rank) || (a.kappa - b.kappa) || (a.firstIdx - b.firstIdx));
      const pick = suffixes[0].firstIdx;
      chosenIdx.push(pick);
      chosenSpecs.push(candidateSpecs[pick]);
      spent += candidateSpecs[pick].cost ?? 1;
      curM = [...curM, candidateSpecs[pick].probe];
      const stepSvd = computeScaleSafeSvdV5(curM);
      kappas.push(stepSvd.kappa_eff);
      ranks.push(stepSvd.rank);
    }
    const finalSvd = computeScaleSafeSvdV5(curM);
    return Object.freeze({
      lookahead_horizon: k,
      sequence: chosenSpecs.map((s) => s.id),
      steps_executed: chosenSpecs.length,
      total_cost: spent,
      terminal_rank: finalSvd.rank,
      terminal_kappa_eff: kappas.length ? Number(finalSvd.kappa_eff.toFixed(6)) : encodeMathScalar(finalSvd.kappa_eff),
      max_intermediate_kappa_eff: kappas.length ? Number(Math.max(...kappas).toFixed(6)) : encodeMathScalar(Infinity),
      kappa_trajectory: kappas.map((v) => Number(v.toFixed(6))),
      rank_trajectory: ranks
    });
  }

  const byHorizon = {};
  for (let k = 1; k <= Math.min(horizon, 3); k++) byHorizon[`h${k}`] = simulateRolling(k);

  const maxRank = validTrajectories.length ? Math.max(...validTrajectories.map((s) => s.terminal_rank)) : 0;
  const maxRankSet = validTrajectories.filter((s) => s.terminal_rank === maxRank);
  // Non-scalar Pareto frontier over (terminal_kappa_eff, max_intermediate_kappa_eff, total_cost)
  const paretoFrontier = maxRankSet.filter((s) =>
    !maxRankSet.some((o) =>
      o !== s &&
      o.terminal_kappa_eff <= s.terminal_kappa_eff + 1e-9 &&
      o.max_intermediate_kappa_eff <= s.max_intermediate_kappa_eff + 1e-9 &&
      o.total_cost <= s.total_cost + 1e-9 &&
      (o.terminal_kappa_eff < s.terminal_kappa_eff - 1e-9 ||
        o.max_intermediate_kappa_eff < s.max_intermediate_kappa_eff - 1e-9 ||
        o.total_cost < s.total_cost - 1e-9)
    )
  ).sort((a, b) => a.terminal_kappa_eff - b.terminal_kappa_eff);

  return Object.freeze({
    schema: EXPLORATORY_V05_SCHEMA,
    valid_trajectory_count: validTrajectories.length,
    rolling_horizon_comparison: Object.freeze(byHorizon),
    non_scalar_pareto_frontier: paretoFrontier,
    all_valid_trajectories: validTrajectories
  });
}

// =========================================================================
// 7. Program 2 Track D — Sequential Collective Acquisition Primitives
// =========================================================================
export function evaluateSequentialCollectiveStepV5(acquiredRows, acquiredY, nextObsSpec, domains, opts = {}) {
  const prevM = acquiredRows.slice();
  const nextM = [...acquiredRows, nextObsSpec.row];
  const prevSvd = prevM.length ? computeScaleSafeSvdV5(prevM) : { rank: 0, nullity: nextObsSpec.row.length, kappa_eff: Infinity };
  const nextSvd = computeScaleSafeSvdV5(nextM);

  const auditNext = auditCollectiveMosaicV5(nextM, domains, {
    observation_vector: acquiredY ? [...acquiredY, nextObsSpec.y] : undefined,
    noise_variance: opts.noise_variance,
    gluing_alpha: opts.gluing_alpha
  });

  const infoGainRank = nextSvd.rank - prevSvd.rank;
  const isRedundantRow = infoGainRank === 0;
  const residualDfAfter = nextM.length - nextSvd.rank;
  const maxLocalKappa = Math.max(...auditNext.domain_audits.map((d) => d.local_kappa_eff_numeric));

  return Object.freeze({
    step_id: nextObsSpec.id,
    observation_count: nextM.length,
    prev_rank: prevSvd.rank,
    next_rank: nextSvd.rank,
    rank_gain_new_information: infoGainRank,
    is_linearly_redundant_row: isRedundantRow,
    residual_df_after: residualDfAfter,
    prev_kappa_eff: encodeMathScalar(prevSvd.kappa_eff),
    next_kappa_eff: encodeMathScalar(nextSvd.kappa_eff),
    next_kappa_eff_numeric: nextSvd.kappa_eff,
    max_local_domain_kappa_eff: maxLocalKappa,
    global_over_local_kappa_amplification: Number((nextSvd.kappa_eff / Math.max(1e-12, maxLocalKappa)).toFixed(4)),
    gluing_audit: auditNext.gluing_audit,
    pairwise_locally_well_conditioned: maxLocalKappa < 5
  });
}
