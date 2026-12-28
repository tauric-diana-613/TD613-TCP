export const APERTURE_V32_VERSION = 'v3.2-alpha';
export const APERTURE_V32_SCHEMA = 'td613-aperture/v3.2-alpha';
export const APERTURE_V33_CANDIDATE_VERSION = 'v3.3-alpha';
export const APERTURE_V33_CANDIDATE_SCHEMA = 'td613-aperture/v3.3-alpha';
export const APERTURE_V33_RELEASE_DESCRIPTOR =
  'Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction';
export const APERTURE_V32_TYPED_DEFICIT_SCHEMA =
  'td613.aperture.v32-typed-epistemic-deficit/v0.1';
export const APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA =
  'td613.aperture.v32-typed-epistemic-deficit-receipt/v0.1';
export const APERTURE_V33_PROBE_EVALUATION_SCHEMA =
  'td613.aperture.candidate-probe-evaluation/v0.2';
export const APERTURE_V32_REPLAY_STABILITY = 'HELD_NOT_YET_WITNESSED';
export const APERTURE_V33_REPLAY_STABILITY = 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED';
export const APERTURE_INSTALLED_REPLAY_STABILITY = APERTURE_V33_REPLAY_STABILITY;
export const APERTURE_V33_REPLAY_ENVELOPE_SCHEMA =
  'td613.aperture.replay-envelope-qualification/v0.1';
export const APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA =
  'td613.aperture.non-gaussian-noise-envelope/v0.1';

export const VALID_UNCERTAINTY_STATUSES = Object.freeze([
  'UNDECLARED',
  'VALID_DECLARED',
  'INCOMPLETE',
  'INVALID'
]);

export const VALID_COVARIANCE_SPACES = Object.freeze([
  'NONE',
  'OBSERVATION_NOISE',
  'LATENT_METRIC'
]);

const MIN_SUPPORTED_COV_SCALE = 1e-200;
const MAX_SUPPORTED_COV_SCALE = 1e200;
const DEFAULT_MAX_COV_CONDITION = 1e10;

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function finite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${label} must be finite`);
  return number;
}

function integer(value, label) {
  const number = finite(value, label);
  if (!Number.isInteger(number)) throw new TypeError(`${label} must be an integer`);
  return number;
}

/**
 * Set-valued relation mapping 5 epistemic harms into the power set of 6 positive survival capacities:
 * R: H -> P(C) \ {empty}.
 * The union of its image covers all 6 capacities (surjective image-coverage); it is neither a single-valued
 * function from harms directly into individual capacities nor an underlying bijection.
 * Initial scores (1.0) and decrement steps (0.2) are explicit heuristic calibration parameters,
 * not empirical or physical measurements.
 */
export const EPISTEMIC_HARMS_TO_KNOWLEDGE_SURVIVAL = deepFreeze({
  PREMATURE_ONTOLOGICAL_CLOSURE: 'interpretability',
  UNIDENTIFIABLE_WIDENING: 'repairability',
  FALSE_CONSENSUS_AMPLIFICATION: 'attributable_provenance',
  IRREDUCIBLE_GAP_DENIAL: 'contestability',
  CHRONOLOGICAL_OBLIVION: ['retrievability', 'transmissibility']
});

export function mapEpistemicHarmsToPositiveSurvival(harms = []) {
  const result = {
    retrievability: 1.0,
    attributable_provenance: 1.0,
    interpretability: 1.0,
    transmissibility: 1.0,
    contestability: 1.0,
    repairability: 1.0,
    addressed_harms: []
  };
  for (const harm of harms) {
    const mapped = EPISTEMIC_HARMS_TO_KNOWLEDGE_SURVIVAL[harm];
    if (mapped) {
      result.addressed_harms.push(harm);
      if (Array.isArray(mapped)) {
        mapped.forEach(c => { result[c] = Math.max(0.0, result[c] - 0.2); });
      } else {
        result[mapped] = Math.max(0.0, result[mapped] - 0.2);
      }
    }
  }
  return deepFreeze(result);
}

// Symmetric Jacobi eigendecomposition on pre-scaled unit-norm matrix (relative convergence)
function jacobiEigenDecomposition(M, maxIter = 140) {
  const n = M.length;
  const A = M.map(row => [...row]);
  const V = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 1 : 0))
  );
  let diagScale = 1e-300;
  for (let d0 = 0; d0 < n; d0++) {
    const ad = Math.abs(A[d0][d0]);
    if (ad > diagScale) diagScale = ad;
  }
  for (let iter = 0; iter < maxIter; iter++) {
    let maxOff = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) {
          maxOff = av;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff <= 1e-15 * diagScale) break;
    const diff = A[q][q] - A[p][p];
    let t;
    if (Math.abs(diff) <= 1e-30 * Math.abs(A[p][q])) {
      t = 1;
    } else {
      const phi = diff / (2 * A[p][q]);
      t = 1 / (Math.abs(phi) + Math.sqrt(phi * phi + 1));
      if (phi < 0) t = -t;
    }
    const c = 1 / Math.sqrt(t * t + 1);
    const s = t * c;
    const tau = s / (1 + c);
    const App = A[p][p];
    const Aqq = A[q][q];
    const Apq = A[p][q];
    A[p][p] = App - t * Apq;
    A[q][q] = Aqq + t * Apq;
    A[p][q] = 0;
    A[q][p] = 0;
    for (let k = 0; k < n; k++) {
      if (k !== p && k !== q) {
        const akp = A[k][p];
        const akq = A[k][q];
        A[k][p] = akp - s * (akq + tau * akp);
        A[p][k] = A[k][p];
        A[k][q] = akq + s * (akp - tau * akq);
        A[q][k] = A[k][q];
      }
    }
    for (let r = 0; r < n; r++) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = vrp - s * (vrq + tau * vrp);
      V[r][q] = vrq + s * (vrp - tau * vrq);
    }
  }
  return { eigenvalues: A.map((row, idx) => row[idx]), eigenvectors: V };
}

/**
 * Scale-relative strict-SPD covariance validator separating:
 *   1. INVALID_NOISE_COVARIANCE_DIMENSIONS / NONFINITE / ASYMMETRIC / INDEFINITE
 *   2. UNSUPPORTED_COVARIANCE_MAGNITUDE (outside safe IEEE-754 factorization range [1e-200, 1e200])
 *   3. SINGULAR_NOISE_COVARIANCE (exact zero or machine-noise eigenvalue <= 1e-12 * lambda_max)
 *   4. NEAR_SINGULAR_NOISE_COVARIANCE (mathematically SPD yet kappa(Sigma) > max_covariance_condition_number)
 */
export function validateCovarianceMatrix(cov, expectedDim, opts = {}) {
  const requireSPD = opts.requireStrictlyPositiveDefinite !== undefined
    ? Boolean(opts.requireStrictlyPositiveDefinite)
    : true;
  const reject = (code, reason, extra = {}) => deepFreeze({
    valid: false,
    code,
    reason,
    positive_definite: false,
    positive_semidefinite: false,
    ...extra
  });
  let maxCovCond = DEFAULT_MAX_COV_CONDITION;
  if (opts.max_covariance_condition_number !== undefined && opts.max_covariance_condition_number !== null) {
    const rawCond = opts.max_covariance_condition_number;
    if (typeof rawCond !== 'number' || !Number.isFinite(rawCond) || rawCond < 1) {
      return reject(
        'INVALID_MAX_COVARIANCE_CONDITION_NUMBER',
        'max_covariance_condition_number must be a finite number >= 1'
      );
    }
    maxCovCond = rawCond;
  }

  if (!Number.isInteger(expectedDim) || expectedDim < 1 || !Array.isArray(cov) || cov.length !== expectedDim) {
    return reject(
      'INVALID_NOISE_COVARIANCE_DIMENSIONS',
      `noise covariance matrix must be a square 2D array matching dimension ${expectedDim}`
    );
  }
  if (cov.some(row => !Array.isArray(row) || row.length !== expectedDim)) {
    return reject(
      'INVALID_NOISE_COVARIANCE_DIMENSIONS',
      `noise covariance matrix rows must be square matching dimension ${expectedDim}`
    );
  }

  let maxAbs = 0;
  for (let i = 0; i < expectedDim; i++) {
    for (let j = 0; j < expectedDim; j++) {
      const v = cov[i][j];
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        return reject('NONFINITE_NOISE_COVARIANCE', 'noise covariance matrix entries must be finite numbers');
      }
      const av = Math.abs(v);
      if (av > maxAbs) maxAbs = av;
    }
  }

  if (maxAbs === 0) {
    return reject(
      'SINGULAR_NOISE_COVARIANCE',
      'noise covariance matrix is identically zero (not symmetric positive-definite / singular)',
      { scale: 0, positive_semidefinite: true, min_eigenvalue: 0, max_eigenvalue: 0 }
    );
  }

  if (maxAbs < MIN_SUPPORTED_COV_SCALE || maxAbs > MAX_SUPPORTED_COV_SCALE) {
    return reject(
      'UNSUPPORTED_COVARIANCE_MAGNITUDE',
      `noise covariance scale (${maxAbs.toExponential(3)}) lies outside safe IEEE-754 factorization range [${MIN_SUPPORTED_COV_SCALE.toExponential(0)}, ${MAX_SUPPORTED_COV_SCALE.toExponential(0)}]; rescale measurement units before whitening`,
      { scale: maxAbs }
    );
  }

  const scaled = cov.map(row => row.map(val => val / maxAbs));
  const symTol = 1e-10;
  for (let si = 0; si < expectedDim; si++) {
    for (let sj = si + 1; sj < expectedDim; sj++) {
      const relAsym = Math.abs(scaled[si][sj] - scaled[sj][si]);
      if (relAsym > symTol) {
        return reject(
          'ASYMMETRIC_NOISE_COVARIANCE',
          'noise covariance matrix is not symmetric within scale-relative tolerance (1e-10 * scale)',
          { scale: maxAbs, relative_asymmetry: relAsym }
        );
      }
    }
  }

  const symScaled = scaled.map((row, r) => row.map((val, c) => 0.5 * (val + scaled[c][r])));
  const eig = jacobiEigenDecomposition(symScaled);
  const normEigs = eig.eigenvalues;
  const normMax = Math.max(...normEigs);
  const normMin = Math.min(...normEigs);
  const absEigs = normEigs.map(e => e * maxAbs);
  const indefTol = 1e-10 * Math.max(1e-12, Math.abs(normMax));

  if (normEigs.some(e => !Number.isFinite(e) || e < -indefTol)) {
    return reject(
      'INDEFINITE_NOISE_COVARIANCE',
      'noise covariance matrix is not symmetric positive-definite (negative eigenvalue detected)',
      { scale: maxAbs, eigenvalues: absEigs, normalized_eigenvalues: normEigs, tolerance: indefTol * maxAbs }
    );
  }

  const singTol = 1e-12 * Math.max(1e-12, normMax);
  const isSingular = normMin <= singTol;
  if (requireSPD && isSingular) {
    return reject(
      'SINGULAR_NOISE_COVARIANCE',
      'noise covariance matrix is singular (not symmetric positive-definite relative to covariance scale); inverse-square-root whitening is undefined',
      {
        scale: maxAbs,
        eigenvalues: absEigs,
        normalized_eigenvalues: normEigs,
        min_eigenvalue: normMin * maxAbs,
        max_eigenvalue: normMax * maxAbs,
        tolerance: singTol * maxAbs,
        positive_semidefinite: true
      }
    );
  }

  const covCond = isSingular ? Infinity : (normMax / normMin);
  if (requireSPD && Number.isFinite(maxCovCond) && covCond > maxCovCond) {
    return reject(
      'NEAR_SINGULAR_NOISE_COVARIANCE',
      `noise covariance matrix is numerically near-singular (covariance condition number ${covCond.toExponential(3)} exceeds safe whitening ceiling ${maxCovCond.toExponential(1)})`,
      {
        scale: maxAbs,
        eigenvalues: absEigs,
        normalized_eigenvalues: normEigs,
        min_eigenvalue: normMin * maxAbs,
        max_eigenvalue: normMax * maxAbs,
        covariance_condition_number: covCond,
        max_covariance_condition_number: maxCovCond,
        positive_definite: true,
        positive_semidefinite: true,
        numerically_near_singular: true
      }
    );
  }

  return deepFreeze({
    valid: true,
    code: isSingular ? 'PSD_SINGULAR_VERIFIED' : 'SPD_VERIFIED',
    positive_definite: !isSingular,
    positive_semidefinite: true,
    scale: maxAbs,
    eigenvalues: absEigs,
    normalized_eigenvalues: normEigs,
    min_eigenvalue: normMin * maxAbs,
    max_eigenvalue: normMax * maxAbs,
    covariance_condition_number: covCond,
    tolerance: singTol * maxAbs
  });
}

function choleskyLowerScaled(cov) {
  const n = cov.length;
  let maxAbs = 0;
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      const av = Math.abs(cov[a][b]);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0 || maxAbs < MIN_SUPPORTED_COV_SCALE || maxAbs > MAX_SUPPORTED_COV_SCALE) return null;
  const invScale = 1 / maxAbs;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0.5 * (cov[i][j] + cov[j][i]) * invScale;
      for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
      if (i === j) {
        if (!Number.isFinite(sum) || sum <= 1e-12) return null;
        L[i][j] = Math.sqrt(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  return { L_unit: L, sqrt_scale: Math.sqrt(maxAbs) };
}

function whitenObservationSpace(matrix, obsCov) {
  const fac = choleskyLowerScaled(obsCov);
  if (!fac) return null;
  const L = fac.L_unit;
  const invSqrtScale = 1 / fac.sqrt_scale;
  const m = matrix.length;
  const n = matrix[0].length;
  const out = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let col = 0; col < n; col++) {
    for (let i = 0; i < m; i++) {
      let sum = matrix[i][col] * invSqrtScale;
      for (let k = 0; k < i; k++) sum -= L[i][k] * out[k][col];
      out[i][col] = sum / L[i][i];
    }
  }
  return out;
}

function whitenLatentMetric(matrix, latentCov) {
  const n = latentCov.length;
  let maxAbs = 0;
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      const av = Math.abs(latentCov[a][b]);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0 || maxAbs < MIN_SUPPORTED_COV_SCALE || maxAbs > MAX_SUPPORTED_COV_SCALE) return null;
  const symScaled = latentCov.map((row, r) =>
    row.map((val, c) => (0.5 * (val + latentCov[c][r])) / maxAbs)
  );
  const eig = jacobiEigenDecomposition(symScaled);
  const vals = eig.eigenvalues;
  const Q = eig.eigenvectors;
  if (vals.some(v => !Number.isFinite(v) || v <= 1e-12)) return null;
  const invSqrtScale = 1 / Math.sqrt(maxAbs);
  const invHalf = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += Q[i][k] * (1 / Math.sqrt(vals[k])) * Q[j][k];
      invHalf[i][j] = s;
    }
  }
  const m = matrix.length;
  return Array.from({ length: m }, (_, r) =>
    Array.from({ length: n }, (__, c) => {
      let acc = 0;
      for (let k = 0; k < n; k++) acc += (matrix[r][k] * invSqrtScale) * invHalf[k][c];
      return acc;
    })
  );
}

// Scale-safe one-sided Hestenes-Jacobi SVD (pre-scales by maxAbs to avoid underflow/overflow)
function hestenesSvd(matrix, rankTolOverride = undefined, maxSweeps = 60, tol = 1e-15) {
  const m = matrix.length;
  const n = matrix[0].length;
  let maxAbs = 0;
  for (let mi = 0; mi < m; mi++) {
    for (let nj = 0; nj < n; nj++) {
      const av = Math.abs(matrix[mi][nj]);
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (maxAbs === 0) {
    const zsv = new Array(n).fill(0);
    return {
      m,
      n,
      rank: 0,
      remaining_nullity: n,
      full_rank: false,
      singular_values: zsv,
      sigma_max: 0,
      sigma_min: 0,
      sigma_min_full: 0,
      sigma_min_nonzero: 0,
      condition_number: Infinity,
      condition_number_full: Infinity,
      rank_restricted_condition_number: Infinity,
      rank_tolerance: 0
    };
  }
  const scaledMat = matrix.map(row => row.map(x => x / maxAbs));
  if (m < n) {
    const transposed = Array.from({ length: n }, (_, i) =>
      Array.from({ length: m }, (__, j) => scaledMat[j][i])
    );
    const sub = hestenesSvd(transposed, undefined, maxSweeps, tol);
    const singularValues = sub.singular_values.map(x => x * maxAbs);
    while (singularValues.length < n) singularValues.push(0);
    const sigmaMax = singularValues[0] || 0;
    const rankTol = (typeof rankTolOverride === 'number' && Number.isFinite(rankTolOverride) && rankTolOverride >= 0)
      ? rankTolOverride
      : (Math.max(m, n) * sigmaMax * 1e-12);
    const rank = singularValues.filter(s => s > rankTol).length;
    const sigmaMinFull = singularValues[n - 1] || 0;
    const sigmaMinNz = rank > 0 ? (singularValues[rank - 1] || 0) : 0;
    const condFull = sigmaMinFull > rankTol ? (sigmaMax / sigmaMinFull) : Infinity;
    const condEff = (rank > 0 && sigmaMinNz > 0) ? (sigmaMax / sigmaMinNz) : Infinity;
    return {
      m,
      n,
      rank,
      remaining_nullity: n - rank,
      full_rank: rank === n,
      singular_values: singularValues,
      sigma_max: sigmaMax,
      sigma_min: sigmaMinFull,
      sigma_min_full: sigmaMinFull,
      sigma_min_nonzero: sigmaMinNz,
      condition_number: condFull,
      condition_number_full: condFull,
      rank_restricted_condition_number: condEff,
      rank_tolerance: rankTol
    };
  }
  const cols = Array.from({ length: n }, (_, j) =>
    Array.from({ length: m }, (__, i) => scaledMat[i][j])
  );
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOrthogError = 0;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        let alpha = 0;
        let beta = 0;
        let gamma = 0;
        for (let k = 0; k < m; k++) {
          const cik = cols[i][k];
          const cjk = cols[j][k];
          alpha += cik * cik;
          beta += cjk * cjk;
          gamma += cik * cjk;
        }
        const normProd = Math.sqrt(alpha * beta);
        if (normProd < 1e-30) continue;
        const orthogError = Math.abs(gamma) / normProd;
        if (orthogError > maxOrthogError) maxOrthogError = orthogError;
        if (orthogError < tol) continue;
        const zeta = (beta - alpha) / (2 * gamma);
        const t = Math.abs(zeta) < 1e-15
          ? 1
          : ((Math.sign(zeta) || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        for (let k = 0; k < m; k++) {
          const cik = cols[i][k];
          const cjk = cols[j][k];
          cols[i][k] = c * cik - s * cjk;
          cols[j][k] = s * cik + c * cjk;
        }
      }
    }
    if (maxOrthogError < tol) break;
  }
  const singularValues = cols.map(col => {
    let sum = 0;
    for (let k = 0; k < m; k++) sum += col[k] * col[k];
    return maxAbs * Math.sqrt(sum);
  }).sort((a, b) => b - a);
  const sigmaMax = singularValues[0] || 0;
  const rankTol = (typeof rankTolOverride === 'number' && Number.isFinite(rankTolOverride) && rankTolOverride >= 0)
    ? rankTolOverride
    : (Math.max(m, n) * sigmaMax * 1e-12);
  const rank = singularValues.filter(s => s > rankTol).length;
  const sigmaMinFull = singularValues[n - 1] || 0;
  const sigmaMinNz = rank > 0 ? (singularValues[rank - 1] || 0) : 0;
  const condFull = sigmaMinFull > rankTol ? (sigmaMax / sigmaMinFull) : Infinity;
  const condEff = (rank > 0 && sigmaMinNz > 0) ? (sigmaMax / sigmaMinNz) : Infinity;
  return {
    m,
    n,
    rank,
    remaining_nullity: n - rank,
    full_rank: rank === n,
    singular_values: singularValues,
    sigma_max: sigmaMax,
    sigma_min: sigmaMinFull,
    sigma_min_full: sigmaMinFull,
    sigma_min_nonzero: sigmaMinNz,
    condition_number: condFull,
    condition_number_full: condFull,
    rank_restricted_condition_number: condEff,
    rank_tolerance: rankTol
  };
}

export function computeMatrixSvd(matrix, opts = {}) {
  if (!Array.isArray(matrix) || matrix.length === 0 || !Array.isArray(matrix[0])) {
    throw new TypeError('matrix must be a non-empty 2D array');
  }
  const m = matrix.length;
  const n = matrix[0].length;
  for (let i = 0; i < m; i++) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== n) {
      throw new TypeError('matrix rows must be of equal length');
    }
    for (let j = 0; j < n; j++) {
      if (typeof matrix[i][j] !== 'number' || !Number.isFinite(matrix[i][j])) {
        throw new TypeError('matrix entries must be finite numbers');
      }
    }
  }
  return deepFreeze(hestenesSvd(matrix, opts?.rank_tolerance));
}

function normalizeRow(vec) {
  let maxAbs = 0;
  for (let i = 0; i < vec.length; i++) {
    const av = Math.abs(vec[i]);
    if (av > maxAbs) maxAbs = av;
  }
  if (maxAbs === 0) return vec.slice();
  let sum = 0;
  for (let j = 0; j < vec.length; j++) {
    const q = vec[j] / maxAbs;
    sum += q * q;
  }
  const sn = Math.sqrt(sum);
  return vec.map(x => (x / maxAbs) / sn);
}

/**
 * Adjudicated canonical uncertainty-status normalization (TD613.APERTURE.V33.CANONICAL.SUCCESSION/V1 §II):
 * Omitted, null, empty-string, or explicit 'UNDECLARED' map strictly to 'UNDECLARED' -> ABSTAIN
 * (never silently defaulting to 'VALID_DECLARED').
 */
export function normalizeUncertaintyStatus(raw) {
  if (raw == null) return 'UNDECLARED';
  const s = String(raw).trim().toUpperCase();
  return s === '' ? 'UNDECLARED' : s;
}

export function resolveAndValidateCovarianceGeometry(options = {}, mBase, n, hasCandidates = false) {
  const hasObs = options.observation_noise_covariance != null;
  const hasLat = options.noise_covariance != null;
  const rawSpace = options.covariance_space != null ? String(options.covariance_space).trim() : '';
  const maxCovCond = options.max_covariance_condition_number != null
    ? Number(options.max_covariance_condition_number)
    : DEFAULT_MAX_COV_CONDITION;
  let covSpace;

  if (rawSpace !== '') {
    covSpace = rawSpace.toUpperCase();
    if (!VALID_COVARIANCE_SPACES.includes(covSpace)) {
      return deepFreeze({
        ok: false,
        covariance_space: covSpace,
        covariance_validation: null,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'UNRECOGNIZED_COVARIANCE_SPACE',
        reason: `unrecognized covariance_space "${covSpace}"; expected NONE, OBSERVATION_NOISE, or LATENT_METRIC`
      });
    }
  } else {
    if (hasObs && hasLat) {
      return deepFreeze({
        ok: false,
        covariance_space: 'AMBIGUOUS',
        covariance_validation: null,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'AMBIGUOUS_DUAL_COVARIANCE_DECLARATION',
        reason: 'both observation_noise_covariance and noise_covariance were supplied without an explicit covariance_space'
      });
    }
    covSpace = hasObs ? 'OBSERVATION_NOISE' : (hasLat ? 'LATENT_METRIC' : 'NONE');
  }

  if (covSpace === 'NONE') {
    if (hasObs || hasLat) {
      return deepFreeze({
        ok: false,
        covariance_space: 'NONE',
        covariance_validation: null,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'INCOMPATIBLE_COVARIANCE_DECLARATION',
        reason: 'covariance_space NONE cannot be combined with a supplied covariance matrix; declare OBSERVATION_NOISE or LATENT_METRIC explicitly'
      });
    }
    return deepFreeze({ ok: true, covariance_space: 'NONE', obsCov: null, latCov: null, covariance_validation: null });
  }

  if (covSpace === 'OBSERVATION_NOISE') {
    if (hasLat) {
      return deepFreeze({
        ok: false,
        covariance_space: 'OBSERVATION_NOISE',
        covariance_validation: null,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'INCOMPATIBLE_COVARIANCE_DECLARATION',
        reason: 'covariance_space OBSERVATION_NOISE requires observation_noise_covariance and rejects noise_covariance'
      });
    }
    if (!hasObs) {
      return deepFreeze({
        ok: false,
        covariance_space: 'OBSERVATION_NOISE',
        covariance_validation: null,
        deficit_class: 'NOISE_GEOMETRY_INCOMPLETE',
        disposition: 'ABSTAIN',
        error_code: 'MISSING_COVARIANCE_MATRIX_FOR_DECLARED_SPACE',
        reason: 'covariance_space OBSERVATION_NOISE requires an explicit SPD observation_noise_covariance matrix; missing reliability is not neutral reliability'
      });
    }
    const expectedObsDim = hasCandidates ? (mBase + 1) : mBase;
    const obsVal = validateCovarianceMatrix(options.observation_noise_covariance, expectedObsDim, {
      requireStrictlyPositiveDefinite: true,
      max_covariance_condition_number: maxCovCond
    });
    if (!obsVal.valid) {
      return deepFreeze({
        ok: false,
        covariance_space: 'OBSERVATION_NOISE',
        covariance_validation: obsVal,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: obsVal.code,
        reason: `declared observation noise covariance invalid: ${obsVal.reason}`
      });
    }
    if (hasCandidates) {
      const leadingSub = options.observation_noise_covariance
        .slice(0, mBase)
        .map(row => row.slice(0, mBase));
      const leadVal = validateCovarianceMatrix(leadingSub, mBase, {
        requireStrictlyPositiveDefinite: true,
        max_covariance_condition_number: maxCovCond
      });
      if (!leadVal.valid) {
        return deepFreeze({
          ok: false,
          covariance_space: 'OBSERVATION_NOISE',
          covariance_validation: leadVal,
          deficit_class: 'INVALID_NOISE_GEOMETRY',
          disposition: 'REJECT',
          error_code: leadVal.code === 'NEAR_SINGULAR_NOISE_COVARIANCE'
            ? 'NEAR_SINGULAR_BASE_OBSERVATION_COVARIANCE'
            : 'SINGULAR_BASE_OBSERVATION_COVARIANCE',
          reason: `leading observation covariance submatrix invalid: ${leadVal.reason}`
        });
      }
    }
    return deepFreeze({
      ok: true,
      covariance_space: 'OBSERVATION_NOISE',
      obsCov: options.observation_noise_covariance,
      latCov: null,
      covariance_validation: obsVal
    });
  }

  if (hasObs) {
    return deepFreeze({
      ok: false,
      covariance_space: 'LATENT_METRIC',
      covariance_validation: null,
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      error_code: 'INCOMPATIBLE_COVARIANCE_DECLARATION',
      reason: 'covariance_space LATENT_METRIC requires noise_covariance and rejects observation_noise_covariance'
    });
  }
  if (!hasLat) {
    return deepFreeze({
      ok: false,
      covariance_space: 'LATENT_METRIC',
      covariance_validation: null,
      deficit_class: 'NOISE_GEOMETRY_INCOMPLETE',
      disposition: 'ABSTAIN',
      error_code: 'MISSING_COVARIANCE_MATRIX_FOR_DECLARED_SPACE',
      reason: 'covariance_space LATENT_METRIC requires an explicit SPD noise_covariance matrix; missing reliability is not neutral reliability'
    });
  }
  const latVal = validateCovarianceMatrix(options.noise_covariance, n, {
    requireStrictlyPositiveDefinite: true,
    max_covariance_condition_number: maxCovCond
  });
  if (!latVal.valid) {
    return deepFreeze({
      ok: false,
      covariance_space: 'LATENT_METRIC',
      covariance_validation: latVal,
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      error_code: latVal.code,
      reason: `declared latent noise covariance invalid: ${latVal.reason}`
    });
  }
  return deepFreeze({
    ok: true,
    covariance_space: 'LATENT_METRIC',
    obsCov: null,
    latCov: options.noise_covariance,
    covariance_validation: latVal
  });
}

function evaluateUncertaintyAndCovarianceGate(uncertaintyStatus, covRes) {
  if (uncertaintyStatus === 'INVALID') {
    return deepFreeze({
      blocked: true,
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      error_code: 'DECLARED_INVALID_UNCERTAINTY',
      reason: 'declared uncertainty geometry is invalid and must not be silently repaired'
    });
  }
  if (!VALID_UNCERTAINTY_STATUSES.includes(uncertaintyStatus)) {
    return deepFreeze({
      blocked: true,
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      error_code: 'UNRECOGNIZED_UNCERTAINTY_STATUS',
      reason: `unrecognized uncertainty_status "${uncertaintyStatus}"; expected UNDECLARED, VALID_DECLARED, INCOMPLETE, or INVALID`
    });
  }
  // Rejection precedence: invalid supplied covariance cannot escape validation via omitted uncertainty_status
  if (covRes && !covRes.ok && covRes.disposition === 'REJECT') {
    return deepFreeze({
      blocked: true,
      deficit_class: covRes.deficit_class,
      disposition: 'REJECT',
      error_code: covRes.error_code,
      reason: covRes.reason
    });
  }
  if (uncertaintyStatus === 'UNDECLARED') {
    return deepFreeze({
      blocked: true,
      deficit_class: 'UNDECLARED_OPERATOR_GEOMETRY',
      disposition: 'ABSTAIN',
      error_code: 'UNCERTAINTY_STATUS_UNDECLARED',
      reason: 'operator uncertainty_status must be explicitly declared (omitted, null, empty, or UNDECLARED does not default to VALID_DECLARED)'
    });
  }
  if (uncertaintyStatus === 'INCOMPLETE') {
    return deepFreeze({
      blocked: true,
      deficit_class: 'NOISE_GEOMETRY_INCOMPLETE',
      disposition: 'ABSTAIN',
      error_code: 'DECLARED_INCOMPLETE_UNCERTAINTY',
      reason: 'disposition-relevant uncertainty geometry is unresolved; missing reliability is not neutral reliability'
    });
  }
  if (covRes && !covRes.ok) {
    return deepFreeze({
      blocked: true,
      deficit_class: covRes.deficit_class,
      disposition: covRes.disposition,
      error_code: covRes.error_code,
      reason: covRes.reason
    });
  }
  return deepFreeze({ blocked: false });
}

export function evaluateCandidateProbeStability(options = {}) {
  const currentOp = options.current_operator;
  const probes = options.candidate_probes;
  const uncertaintyStatus = normalizeUncertaintyStatus(options.uncertainty_status);
  const sigmaMinFloor = options.sigma_min_floor != null ? finite(options.sigma_min_floor, 'sigma_min_floor') : 1e-3;
  const condCeiling = options.condition_number_ceiling != null ? finite(options.condition_number_ceiling, 'condition_number_ceiling') : 1e3;
  const normalizeProbes = Boolean(options.normalize_probes);
  const rankTol = options.rank_tolerance;

  if (!Array.isArray(currentOp) || currentOp.length === 0) {
    throw new TypeError('current_operator must be a nonempty 2D array');
  }
  if (!Array.isArray(probes) || probes.length === 0) {
    throw new TypeError('candidate_probes must be a nonempty array of probe vectors');
  }

  const rawBaseSvd = computeMatrixSvd(currentOp, { rank_tolerance: rankTol });
  const mBase = rawBaseSvd.m;
  const n = rawBaseSvd.n;

  const covRes = resolveAndValidateCovarianceGeometry(options, mBase, n, true);
  const gate = evaluateUncertaintyAndCovarianceGate(uncertaintyStatus, covRes);
  if (gate.blocked) {
    return deepFreeze({
      schema: APERTURE_V33_PROBE_EVALUATION_SCHEMA,
      uncertainty_status: uncertaintyStatus,
      covariance_space: covRes.covariance_space,
      covariance_validation: covRes.covariance_validation,
      deficit_class: gate.deficit_class,
      disposition: gate.disposition,
      error_code: gate.error_code,
      reason: gate.reason,
      evaluated_candidates: [],
      candidates: []
    });
  }

  const covSpace = covRes.covariance_space;
  const obsCov = covRes.obsCov;
  const latCov = covRes.latCov;
  const covValidation = covRes.covariance_validation;

  let effectiveBaseOp = currentOp.map(r => (normalizeProbes ? normalizeRow(r) : r.slice()));
  if (covSpace === 'OBSERVATION_NOISE' && obsCov !== null) {
    const baseObsCov = obsCov.slice(0, mBase).map(row => row.slice(0, mBase));
    const whitenedBase = whitenObservationSpace(effectiveBaseOp, baseObsCov);
    if (!whitenedBase) {
      return deepFreeze({
        schema: APERTURE_V33_PROBE_EVALUATION_SCHEMA,
        uncertainty_status: uncertaintyStatus,
        covariance_space: covSpace,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'SINGULAR_BASE_OBSERVATION_COVARIANCE',
        reason: 'leading observation covariance submatrix could not be factored safely',
        evaluated_candidates: [],
        candidates: []
      });
    }
    effectiveBaseOp = whitenedBase;
  } else if (covSpace === 'LATENT_METRIC' && latCov !== null) {
    const whitenedLatBase = whitenLatentMetric(effectiveBaseOp, latCov);
    if (!whitenedLatBase) {
      return deepFreeze({
        schema: APERTURE_V33_PROBE_EVALUATION_SCHEMA,
        uncertainty_status: uncertaintyStatus,
        covariance_space: covSpace,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        error_code: 'SINGULAR_LATENT_COVARIANCE',
        reason: 'latent metric covariance could not be factored safely',
        evaluated_candidates: [],
        candidates: []
      });
    }
    effectiveBaseOp = whitenedLatBase;
  }

  const baseSvd = computeMatrixSvd(effectiveBaseOp, { rank_tolerance: rankTol });
  const baseEffCond = baseSvd.rank_restricted_condition_number;
  const baseFullCond = baseSvd.condition_number_full;

  const evaluated = probes.map((probeVec, index) => {
    if (!Array.isArray(probeVec) || probeVec.length !== n) {
      throw new TypeError(`candidate_probes[${index}] must have length matching latent dimension ${n}`);
    }
    const rowVec = normalizeProbes ? normalizeRow(probeVec) : probeVec.slice();
    const augRaw = currentOp.map(r => (normalizeProbes ? normalizeRow(r) : r.slice())).concat([rowVec]);
    let augEffective = augRaw;
    if (covSpace === 'OBSERVATION_NOISE' && obsCov !== null) {
      augEffective = whitenObservationSpace(augRaw, obsCov);
    } else if (covSpace === 'LATENT_METRIC' && latCov !== null) {
      augEffective = whitenLatentMetric(augRaw, latCov);
    }
    if (!augEffective) {
      return deepFreeze({
        index,
        probe: probeVec.slice(),
        base_rank: baseSvd.rank,
        base_remaining_nullity: baseSvd.remaining_nullity,
        augmented_rank: baseSvd.rank,
        delta_rank: 0,
        remaining_nullity: baseSvd.remaining_nullity,
        completes_full_rank: false,
        remaining_structural_deficit: true,
        reconstruction_completeness: 'COVARIANCE_FACTORIZATION_FAILED',
        singular_values: [],
        sigma_max: 0,
        sigma_min_full: 0,
        sigma_min_nonzero: 0,
        condition_number_full: Infinity,
        rank_restricted_condition_number: Infinity,
        deficit_class: 'INVALID_NOISE_GEOMETRY',
        disposition: 'REJECT',
        recommendation: 'REJECT_CANDIDATE_COVARIANCE_FACTORIZATION_FAILED',
        is_acceptable: false,
      });
    }
    const augSvd = computeMatrixSvd(augEffective, { rank_tolerance: rankTol });
    const deltaRank = augSvd.rank - baseSvd.rank;
    const remNullity = augSvd.remaining_nullity;
    const completesFullRank = remNullity === 0;
    const effCond = augSvd.rank_restricted_condition_number;
    const fullCond = augSvd.condition_number_full;
    const sigmaNz = augSvd.sigma_min_nonzero;
    const sigmaFull = augSvd.sigma_min_full;
    const effCondOk = Number.isFinite(effCond) && effCond <= condCeiling;
    const effSigmaOk = sigmaNz >= sigmaMinFloor;

    let deficit_class;
    let disposition;
    let recommendation;
    let completeness;
    if (deltaRank > 0 && completesFullRank && effCondOk && effSigmaOk) {
      deficit_class = 'STABLE_RANK_LIFT';
      completeness = 'FULL_RANK_REACHED';
      disposition = 'PROPOSE';
      recommendation = 'ACCEPT_STABLE_WIDENING_PROBE';
    } else if (deltaRank > 0 && !completesFullRank && effCondOk && effSigmaOk) {
      deficit_class = 'INTERMEDIATE_STABLE_RANK_LIFT';
      completeness = 'PARTIAL_NULLITY_REMAINS';
      disposition = 'PROPOSE';
      recommendation = 'ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE';
    } else if (deltaRank > 0 && (!effCondOk || !effSigmaOk)) {
      deficit_class = 'NUMERICAL_STABILITY_DEFICIT';
      completeness = completesFullRank ? 'FULL_RANK_FRAGILE' : 'PARTIAL_NULLITY_AND_FRAGILE';
      disposition = 'REJECT';
      recommendation = 'REJECT_CANDIDATE_DUE_TO_NOISE_AMPLIFICATION';
    } else if (
      deltaRank === 0 && (
        (Number.isFinite(effCond) && Number.isFinite(baseEffCond) && effCond < baseEffCond - 1e-9) ||
        (baseSvd.sigma_min_nonzero < sigmaMinFloor && sigmaNz > baseSvd.sigma_min_nonzero + 1e-9 && effCond <= Math.max(baseEffCond, condCeiling))
      )
    ) {
      deficit_class = 'STABILIZING_OBSERVATION';
      completeness = completesFullRank
        ? (effCondOk && effSigmaOk ? 'FULL_RANK_STABILIZED' : 'FULL_RANK_PARTIALLY_STABILIZED')
        : 'PARTIAL_NULLITY_STABILIZED';
      disposition = 'PROPOSE';
      recommendation = 'ACCEPT_STABILIZING_PROBE_WITHOUT_RANK_LIFT';
    } else {
      deficit_class = 'NO_INFORMATIVE_RANK_LIFT';
      completeness = completesFullRank ? 'FULL_RANK_NO_IMPROVEMENT' : 'PARTIAL_NULLITY_UNCHANGED';
      disposition = 'ASK_NOTHING';
      recommendation = 'DO_NOT_MANUFACTURE_REDUNDANT_PROBE';
    }

    return deepFreeze({
      index,
      probe: probeVec.slice(),
      base_rank: baseSvd.rank,
      base_remaining_nullity: baseSvd.remaining_nullity,
      augmented_rank: augSvd.rank,
      delta_rank: deltaRank,
      remaining_nullity: remNullity,
      completes_full_rank: completesFullRank,
      remaining_structural_deficit: remNullity > 0,
      reconstruction_completeness: completeness,
      singular_values: augSvd.singular_values,
      sigma_max: augSvd.sigma_max,
      sigma_min_full: sigmaFull,
      sigma_min_nonzero: sigmaNz,
      sigma_min: sigmaFull,
      condition_number_full: fullCond,
      rank_restricted_condition_number: effCond,
      condition_number: effCond,
      covariance_space: covSpace,
      deficit_class,
      disposition,
      recommendation,
      is_acceptable: (
        deficit_class === 'STABLE_RANK_LIFT' ||
        deficit_class === 'INTERMEDIATE_STABLE_RANK_LIFT' ||
        deficit_class === 'STABILIZING_OBSERVATION'
      )
    });
  });

  const ranked = evaluated.slice().sort((a, b) => {
    if (a.is_acceptable !== b.is_acceptable) return a.is_acceptable ? -1 : 1;
    if (b.delta_rank !== a.delta_rank) return b.delta_rank - a.delta_rank;
    const aCond = Number.isFinite(a.rank_restricted_condition_number) ? a.rank_restricted_condition_number : 1e18;
    const bCond = Number.isFinite(b.rank_restricted_condition_number) ? b.rank_restricted_condition_number : 1e18;
    if (Math.abs(aCond - bCond) > 1e-9) return aCond - bCond;
    if (Math.abs(b.sigma_min_nonzero - a.sigma_min_nonzero) > 1e-9) return b.sigma_min_nonzero - a.sigma_min_nonzero;
    return a.index - b.index;
  });

  const best = ranked[0] || null;
  const tiedTop = best
    ? ranked.filter(c =>
      c.is_acceptable === best.is_acceptable &&
      c.delta_rank === best.delta_rank &&
      Math.abs(
        (Number.isFinite(c.rank_restricted_condition_number) ? c.rank_restricted_condition_number : 1e18) -
        (Number.isFinite(best.rank_restricted_condition_number) ? best.rank_restricted_condition_number : 1e18)
      ) <= 1e-9 &&
      Math.abs(c.sigma_min_nonzero - best.sigma_min_nonzero) <= 1e-9
    ).map(c => c.index)
    : [];

  const anyAcceptable = ranked.some(c => c.is_acceptable);
  const covModelingAssumption = covSpace === 'OBSERVATION_NOISE'
    ? 'COMMON_DECLARED_COVARIANCE_MODEL_ACROSS_CANDIDATES_NOT_CANDIDATE_SPECIFIC_MEASUREMENT'
    : (covSpace === 'LATENT_METRIC'
      ? 'COMMON_DECLARED_LATENT_METRIC_COVARIANCE'
      : 'UNWEIGHTED_UNIT_ISOTROPIC_DECLARATION');

  return deepFreeze({
    schema: APERTURE_V33_PROBE_EVALUATION_SCHEMA,
    uncertainty_status: uncertaintyStatus,
    latent_dimension: n,
    current_observations: mBase,
    base_rank: baseSvd.rank,
    base_remaining_nullity: baseSvd.remaining_nullity,
    base_sigma_min_full: baseSvd.sigma_min_full,
    base_sigma_min_nonzero: baseSvd.sigma_min_nonzero,
    base_condition_number_full: baseFullCond,
    base_rank_restricted_condition_number: baseEffCond,
    base_condition_number: baseEffCond,
    covariance_space: covSpace,
    covariance_modeling_assumption: covModelingAssumption,
    covariance_validation: covValidation,
    normalize_probes: normalizeProbes,
    sigma_min_floor: sigmaMinFloor,
    condition_number_ceiling: condCeiling,
    disposition: anyAcceptable ? 'PROPOSE' : 'ABSTAIN',
    tied_top_candidates: tiedTop,
    best_candidate: best ? deepFreeze({
      index: best.index,
      probe: best.probe,
      delta_rank: best.delta_rank,
      remaining_nullity: best.remaining_nullity,
      completes_full_rank: best.completes_full_rank,
      deficit_class: best.deficit_class,
      recommendation: best.recommendation,
      sigma_min_nonzero: best.sigma_min_nonzero,
      sigma_min_full: best.sigma_min_full,
      condition_number: best.rank_restricted_condition_number,
      rank_restricted_condition_number: best.rank_restricted_condition_number,
      condition_number_full: best.condition_number_full
    }) : null,
    candidates: ranked
  });
}

export function classifyTypedEpistemicDeficit(input = {}) {
  const uncertaintyStatus = normalizeUncertaintyStatus(input.uncertainty_status);

  if (uncertaintyStatus === 'INVALID') {
    return deepFreeze({
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      criterion: null,
      reason: 'declared uncertainty geometry is invalid and must not be silently repaired'
    });
  }
  if (!VALID_UNCERTAINTY_STATUSES.includes(uncertaintyStatus)) {
    return deepFreeze({
      deficit_class: 'INVALID_NOISE_GEOMETRY',
      disposition: 'REJECT',
      criterion: null,
      reason: `unrecognized uncertainty_status "${uncertaintyStatus}"; expected UNDECLARED, VALID_DECLARED, INCOMPLETE, or INVALID`
    });
  }

  // Allow minimal { uncertainty_status: 'UNDECLARED' } calls without scalar metrics,
  // while preserving rejection precedence whenever scalar metrics ARE supplied and invalid.
  const hasScalarMetrics = input.latent_dimension !== undefined ||
    input.current_rank !== undefined ||
    input.sigma_min !== undefined ||
    input.condition_number !== undefined;

  if (!hasScalarMetrics && uncertaintyStatus === 'UNDECLARED') {
    return deepFreeze({
      deficit_class: 'UNDECLARED_OPERATOR_GEOMETRY',
      disposition: 'ABSTAIN',
      criterion: null,
      reason: 'operator geometry and uncertainty posture have not yet been explicitly declared'
    });
  }

  const latentDimension = integer(input.latent_dimension, 'latent_dimension');
  const currentRank = integer(input.current_rank, 'current_rank');
  const sigmaMin = finite(input.sigma_min, 'sigma_min');
  const conditionNumber = (input.condition_number === Infinity || input.condition_number === 'Infinity')
    ? Infinity
    : finite(input.condition_number, 'condition_number');
  const sigmaMinFloor = finite(input.sigma_min_floor, 'sigma_min_floor');
  const conditionNumberCeiling = finite(input.condition_number_ceiling, 'condition_number_ceiling');

  if (
    latentDimension < 1 ||
    currentRank < 0 ||
    currentRank > latentDimension ||
    sigmaMin < 0 ||
    conditionNumber < 1 ||
    sigmaMinFloor < 0 ||
    conditionNumberCeiling < 1
  ) {
    return deepFreeze({
      deficit_class: 'INVALID_DECLARED_OPERATOR_STATE',
      disposition: 'REJECT',
      criterion: null,
      reason: 'declared rank/dimension/stability metrics violate the local audit contract'
    });
  }

  if (uncertaintyStatus === 'UNDECLARED') {
    return deepFreeze({
      deficit_class: 'UNDECLARED_OPERATOR_GEOMETRY',
      disposition: 'ABSTAIN',
      criterion: null,
      reason: 'operator geometry and uncertainty posture have not yet been explicitly declared'
    });
  }

  if (uncertaintyStatus === 'INCOMPLETE') {
    return deepFreeze({
      deficit_class: 'NOISE_GEOMETRY_INCOMPLETE',
      disposition: 'ABSTAIN',
      criterion: null,
      reason: 'disposition-relevant uncertainty geometry is unresolved; missing reliability is not neutral reliability'
    });
  }

  if (currentRank < latentDimension) {
    return deepFreeze({
      deficit_class: 'STRUCTURAL_RANK_DEFICIT',
      disposition: 'PROPOSE',
      criterion: 'SEEK_PREDECLARED_NULLSPACE_CONTRACTING_OBSERVATION_THEN_AUDIT_STABILITY',
      reason: `current operator rank is below the declared latent dimension (remaining nullity = ${latentDimension - currentRank})`
    });
  }

  if (sigmaMin < sigmaMinFloor || conditionNumber > conditionNumberCeiling) {
    return deepFreeze({
      deficit_class: 'NUMERICAL_STABILITY_DEFICIT',
      disposition: 'PROPOSE',
      criterion: 'SEEK_PREDECLARED_STABILIZING_OBSERVATION_WITHOUT_REQUIRING_RANK_LIFT',
      reason: 'operator is full rank but fails the declared local stability posture'
    });
  }

  return deepFreeze({
    deficit_class: 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT',
    disposition: 'ASK_NOTHING',
    criterion: 'DO_NOT_MANUFACTURE_A_QUESTION',
    reason: 'declared local rank and stability posture is presently satisfied'
  });
}

function pedagogueCue(disposition, deficitClass = null) {
  if (disposition === 'PROPOSE') {
    return 'PEDAGOGUE_MAY_PROPOSE_PREDECLARED_CANDIDATE_FAMILY_UNDER_THIS_CRITERION';
  }
  if (disposition === 'ASK_NOTHING') return 'PEDAGOGUE_SHOULD_NOT_MANUFACTURE_A_QUESTION';
  if (disposition === 'ABSTAIN') {
    if (deficitClass === 'UNDECLARED_OPERATOR_GEOMETRY') {
      return 'DECLARE_OPERATOR_AND_UNCERTAINTY_GEOMETRY_BEFORE_CANDIDATE_COMPARISON';
    }
    if (deficitClass === 'NOISE_GEOMETRY_INCOMPLETE') {
      return 'SUPPLY_MISSING_UNCERTAINTY_COMPONENT_BEFORE_CANDIDATE_COMPARISON';
    }
    return 'RESOLVE_UNCERTAINTY_GEOMETRY_BEFORE_CANDIDATE_COMPARISON';
  }
  return 'REPAIR_OR_REJECT_DECLARED_GEOMETRY_BEFORE_RANKING';
}

export function auditTypedEpistemicDeficit(input = {}) {
  let effectiveInput = input;
  let probeEvaluation = null;
  let operatorSvd = null;
  let covRes = null;
  let covSpace = 'NONE';
  let covCheck = null;
  let errorCode = null;
  const unc = normalizeUncertaintyStatus(input.uncertainty_status);

  if (Array.isArray(input.current_operator)) {
    const op = input.current_operator;
    const hasCandidates = Array.isArray(input.candidate_probes) && input.candidate_probes.length > 0;
    const floorVal = input.sigma_min_floor != null ? Number(input.sigma_min_floor) : 1e-3;
    const ceilVal = input.condition_number_ceiling != null ? Number(input.condition_number_ceiling) : 1e3;
    const rawSvd = computeMatrixSvd(op, { rank_tolerance: input.rank_tolerance });
    covRes = resolveAndValidateCovarianceGeometry(input, rawSvd.m, rawSvd.n, hasCandidates);
    covSpace = covRes.covariance_space;
    covCheck = covRes.covariance_validation;
    let effOp = op;

    if (covRes.ok && unc === 'VALID_DECLARED') {
      if (covSpace === 'OBSERVATION_NOISE' && covRes.obsCov) {
        const baseSub = covRes.obsCov.slice(0, rawSvd.m).map(r => r.slice(0, rawSvd.m));
        const wb = whitenObservationSpace(op, baseSub);
        if (!wb) {
          covRes = {
            ...covRes,
            ok: false,
            error_code: 'COVARIANCE_FACTORIZATION_FAILED',
            reason: 'Observation-space Cholesky whitening failed numerically',
            obsCov: null,
          };
        } else {
          effOp = wb;
        }
      } else if (covSpace === 'LATENT_METRIC' && covRes.latCov) {
        const wl = whitenLatentMetric(op, covRes.latCov);
        if (!wl) {
          covRes = {
            ...covRes,
            ok: false,
            error_code: 'COVARIANCE_FACTORIZATION_FAILED',
            reason: 'Latent-metric inverse-square-root whitening failed numerically',
            latCov: null,
          };
        } else {
          effOp = wl;
        }
      }
    }

    operatorSvd = computeMatrixSvd(effOp, { rank_tolerance: input.rank_tolerance });
    const condForScalar = Number.isFinite(operatorSvd.condition_number_full)
      ? operatorSvd.condition_number_full
      : (operatorSvd.rank < operatorSvd.n
        ? (Number.isFinite(operatorSvd.rank_restricted_condition_number) ? operatorSvd.rank_restricted_condition_number : 1)
        : (ceilVal + 1));

    effectiveInput = {
      latent_dimension: operatorSvd.n,
      current_rank: operatorSvd.rank,
      sigma_min: operatorSvd.sigma_min_full,
      condition_number: condForScalar,
      condition_number_full: operatorSvd.condition_number_full,
      rank_restricted_condition_number: operatorSvd.rank_restricted_condition_number,
      uncertainty_status: unc,
      sigma_min_floor: floorVal,
      condition_number_ceiling: ceilVal,
      threshold_authority: input.threshold_authority || 'OPERATOR_DECLARED_LOCAL'
    };

    if (hasCandidates) {
      probeEvaluation = evaluateCandidateProbeStability({
        current_operator: op,
        candidate_probes: input.candidate_probes,
        uncertainty_status: input.uncertainty_status,
        covariance_space: input.covariance_space,
        observation_noise_covariance: input.observation_noise_covariance,
        noise_covariance: input.noise_covariance,
        max_covariance_condition_number: input.max_covariance_condition_number,
        normalize_probes: input.normalize_probes,
        rank_tolerance: input.rank_tolerance,
        sigma_min_floor: floorVal,
        condition_number_ceiling: ceilVal
      });
    }
  }

  let classification;
  if (Array.isArray(input.current_operator)) {
    const gate = evaluateUncertaintyAndCovarianceGate(unc, covRes);
    if (gate.blocked) {
      errorCode = gate.error_code;
      classification = deepFreeze({
        deficit_class: gate.deficit_class,
        disposition: gate.disposition,
        criterion: null,
        reason: gate.reason
      });
    } else {
      classification = classifyTypedEpistemicDeficit(effectiveInput);
    }
  } else {
    classification = classifyTypedEpistemicDeficit(effectiveInput);
  }

  // Defensive consistency invariant: propagate inner geometry refusals/abstentions only
  // (never let a redundant candidate pool's probe-level ABSTAIN overwrite a valid ASK_NOTHING operator state)
  if (
    probeEvaluation &&
    (probeEvaluation.deficit_class === 'INVALID_NOISE_GEOMETRY' ||
      probeEvaluation.deficit_class === 'NOISE_GEOMETRY_INCOMPLETE' ||
      probeEvaluation.deficit_class === 'UNDECLARED_OPERATOR_GEOMETRY') &&
    (classification.disposition !== probeEvaluation.disposition ||
      classification.deficit_class !== probeEvaluation.deficit_class)
  ) {
    errorCode = probeEvaluation.error_code || errorCode;
    classification = deepFreeze({
      deficit_class: probeEvaluation.deficit_class,
      disposition: probeEvaluation.disposition,
      criterion: null,
      reason: probeEvaluation.reason || classification.reason
    });
  }

  const covModelingAssumption = covSpace === 'OBSERVATION_NOISE'
    ? 'COMMON_DECLARED_COVARIANCE_MODEL_ACROSS_CANDIDATES_NOT_CANDIDATE_SPECIFIC_MEASUREMENT'
    : (covSpace === 'LATENT_METRIC'
      ? 'COMMON_DECLARED_LATENT_METRIC_COVARIANCE'
      : 'UNWEIGHTED_UNIT_ISOTROPIC_DECLARATION');

  return deepFreeze({
    schema: APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA,
    version: APERTURE_V32_VERSION,
    engine_capability_version: APERTURE_V33_CANDIDATE_VERSION,
    source_status: 'DERIVED_FROM_OPERATOR_DECLARED_METRICS',
    authority_class: 'A2_DERIVATIONAL',
    input: {
      latent_dimension: effectiveInput.latent_dimension != null ? Number(effectiveInput.latent_dimension) : null,
      current_rank: effectiveInput.current_rank != null ? Number(effectiveInput.current_rank) : null,
      sigma_min: effectiveInput.sigma_min != null ? Number(effectiveInput.sigma_min) : null,
      condition_number: effectiveInput.condition_number != null ? Number(effectiveInput.condition_number) : null,
      condition_number_full: effectiveInput.condition_number_full !== undefined ? effectiveInput.condition_number_full : (operatorSvd ? operatorSvd.condition_number_full : null),
      rank_restricted_condition_number: effectiveInput.rank_restricted_condition_number !== undefined ? effectiveInput.rank_restricted_condition_number : (operatorSvd ? operatorSvd.rank_restricted_condition_number : null),
      uncertainty_status: unc,
      sigma_min_floor: effectiveInput.sigma_min_floor != null ? Number(effectiveInput.sigma_min_floor) : null,
      condition_number_ceiling: effectiveInput.condition_number_ceiling != null ? Number(effectiveInput.condition_number_ceiling) : null,
      threshold_authority: String(effectiveInput.threshold_authority || 'OPERATOR_DECLARED_LOCAL'),
      covariance_space: covSpace
    },
    deficit_class: classification.deficit_class,
    disposition: classification.disposition,
    error_code: errorCode,
    admissible_question_criterion: classification.criterion,
    reason: classification.reason,
    pedagogue_companion_cue: pedagogueCue(classification.disposition, classification.deficit_class),
    covariance_space: covSpace,
    covariance_modeling_assumption: covModelingAssumption,
    covariance_validation: covCheck,
    operator_svd: operatorSvd,
    candidate_probe_evaluation: probeEvaluation,
    classification_replay_stability: APERTURE_V33_REPLAY_STABILITY,
    v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
    replay_envelope_audit: getCachedReplayEnvelopeSummary(),
    no_scalar_crown: true,
    missing_is_neutral: false,
    proposal_is_execution: false,
    widening_is_validation: false,
    automatic_observation: false,
    automatic_experiment_execution: false,
    promotion_authority: false,
    production_mutation: false,
    human_closure_required: true
  });
}

let _cachedReplayEnvelopeSummary = null;

function getCachedReplayEnvelopeSummary() {
  if (!_cachedReplayEnvelopeSummary) {
    const full = runApertureV33ReplayEnvelopeQualification();
    _cachedReplayEnvelopeSummary = deepFreeze({
      schema: full.schema,
      status: full.status,
      diagnostic_replay_stable: full.diagnostic_replay_stable,
      selection_flip_boundary_detected: full.selection_flip_boundary_detected,
      held_out_consequence_envelope_bounded: full.held_out_consequence_envelope_bounded,
      max_boundary_regret_delta: full.max_boundary_regret_delta,
      diagnostic_stability_implies_question_selection_stability: false,
      no_scalar_crown: true
    });
  }
  return _cachedReplayEnvelopeSummary;
}

/**
 * Multi-axis replay-envelope stability audit for Aperture v3.3-alpha.
 * Evaluates diagnostic invariance under +-10% threshold perturbation,
 * correlated-noise diagnostic boundary (rho* = 99/101), near-boundary
 * question-selection flip exposure (rho in [0.545, 0.547]), and held-out
 * decision-consequence regret continuity across the flip seam.
 * Strictly preserves: diagnostic stability != question-selection stability,
 * no_scalar_crown = true, human_closure_required = true.
 */
/**
 * Non-Gaussian heavy-tailed Student-t (nu > 2) and Huber epsilon-contaminated noise balls
 * aligned with THOMA V4.1 TV-ball DRO radii (RPB-B-15).
 * Fail-closed rejection whenever nu <= 2 (infinite variance) or epsilon not in [0, 1).
 */
function parseStrictFiniteNumber(v, fallback) {
  if (v === undefined) return fallback;
  if (typeof v !== 'number' || !Number.isFinite(v)) return NaN;
  return v;
}

export function evaluateNonGaussianNoiseEnvelope(input = {}) {
  const rho = parseStrictFiniteNumber(input.rho, 0.546);
  const advRho = parseStrictFiniteNumber(input.adversarial_rho, 0.92);
  const rawDfs = input.student_t_dfs === undefined ? [3, 5, 10] : input.student_t_dfs;
  const rawEps = input.huber_epsilons === undefined ? [0.05, 0.10, 0.15, 0.25] : input.huber_epsilons;

  if (!Number.isFinite(rho) || Math.abs(rho) >= 1) {
    return deepFreeze({
      schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
      valid: false,
      disposition: 'REJECT',
      error_code: 'INVALID_BASE_CORRELATION_RHO',
      reason: 'Base correlation rho must be a strict finite number satisfying |rho| < 1.',
    });
  }
  if (!Number.isFinite(advRho) || Math.abs(advRho) >= 1) {
    return deepFreeze({
      schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
      valid: false,
      disposition: 'REJECT',
      error_code: 'INVALID_ADVERSARIAL_CORRELATION_RHO',
      rejected_adversarial_rho: advRho,
      reason: 'Adversarial correlation adversarial_rho must be a strict finite number satisfying |adversarial_rho| < 1.',
    });
  }
  if (!Array.isArray(rawDfs) || rawDfs.length === 0) {
    return deepFreeze({
      schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
      valid: false,
      disposition: 'REJECT',
      error_code: 'EMPTY_OR_INVALID_STUDENT_T_DFS',
      reason: 'student_t_dfs must be a non-empty array of finite numbers strictly exceeding 2.',
    });
  }
  if (!Array.isArray(rawEps) || rawEps.length === 0) {
    return deepFreeze({
      schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
      valid: false,
      disposition: 'REJECT',
      error_code: 'EMPTY_OR_INVALID_HUBER_EPSILONS',
      reason: 'huber_epsilons must be a non-empty array of finite numbers in [0, 1).',
    });
  }

  const dfs = [];
  for (const rawNu of rawDfs) {
    if (typeof rawNu !== 'number' || !Number.isFinite(rawNu) || rawNu <= 2) {
      return deepFreeze({
        schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
        valid: false,
        disposition: 'REJECT',
        error_code: 'INFINITE_VARIANCE_DEGREES_OF_FREEDOM',
        rejected_nu: rawNu,
        reason: 'Student-t degrees of freedom nu must be a finite number strictly exceeding 2 so second-moment covariance Sigma_t(nu) = (nu / (nu - 2)) * Sigma is finite.',
      });
    }
    dfs.push(rawNu);
  }
  const epsilons = [];
  for (const rawE of rawEps) {
    if (typeof rawE !== 'number' || !Number.isFinite(rawE) || rawE < 0 || rawE >= 1) {
      return deepFreeze({
        schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
        valid: false,
        disposition: 'REJECT',
        error_code: 'INVALID_HUBER_CONTAMINATION_EPSILON',
        rejected_epsilon: rawE,
        reason: 'Huber contamination radius epsilon must be a finite number satisfying 0 <= epsilon < 1.',
      });
    }
    epsilons.push(rawE);
  }

  const baseCov = [[1, rho], [rho, 1]];
  const advCov = [[1, advRho], [advRho, 1]];
  const probeOrth = [0, 1];
  const probeDiag = [1, 1];

  const evalForCov = (cov) => {
    const res = evaluateCandidateProbeStability({
      current_operator: [[1, 0]],
      candidate_probes: [probeOrth, probeDiag],
      covariance_space: 'OBSERVATION_NOISE',
      observation_noise_covariance: cov,
      normalize_probes: true,
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 0.1,
      condition_number_ceiling: 20,
    });
    const orth = Array.isArray(res.candidates) ? res.candidates.find((c) => c.index === 0) : null;
    const diag = Array.isArray(res.candidates) ? res.candidates.find((c) => c.index === 1) : null;
    const orthSigma = orth?.sigma_min_nonzero ?? 0;
    const diagSigma = diag?.sigma_min_nonzero ?? 0;
    const selectedByNormalizedSigmaMin = res.disposition === 'PROPOSE'
      ? (orthSigma >= diagSigma ? 'P_ORTH' : 'P_DIAG')
      : null;
    const selectedByKappaEff = res.disposition === 'PROPOSE' && res.best_candidate
      ? (res.best_candidate.index === 0 ? 'P_ORTH' : 'P_DIAG')
      : null;
    return {
      disposition: res.disposition,
      selected_probe: selectedByNormalizedSigmaMin,
      selected_by_normalized_sigma_min: selectedByNormalizedSigmaMin,
      selected_by_kappa_eff: selectedByKappaEff,
      orth_sigma_min: Number(orthSigma.toFixed(6)),
      diag_sigma_min: Number(diagSigma.toFixed(6)),
      orth_kappa: Number.isFinite(orth?.rank_restricted_condition_number) ? Number(orth.rank_restricted_condition_number.toFixed(6)) : null,
      diag_kappa: Number.isFinite(diag?.rank_restricted_condition_number) ? Number(diag.rank_restricted_condition_number.toFixed(6)) : null,
    };
  };

  const studentTResults = dfs.map((nu) => {
    const scale = nu / (nu - 2);
    const scaledCov = baseCov.map((row) => row.map((v) => v * scale));
    const ev = evalForCov(scaledCov);
    return {
      nu,
      variance_inflation_factor: Number(scale.toFixed(6)),
      ...ev,
    };
  });

  const sortedEps = [...epsilons].sort((a, b) => a - b);
  const huberResults = sortedEps.map((epsilon) => {
    const mixedCov = baseCov.map((row, r) => row.map((v, c) => (1 - epsilon) * v + epsilon * advCov[r][c]));
    const effRho = (1 - epsilon) * rho + epsilon * advRho;
    const ev = evalForCov(mixedCov);
    return {
      epsilon,
      effective_rho: Number(effRho.toFixed(6)),
      ...ev,
    };
  });

  const allInnerProposed = studentTResults.every((r) => r.disposition === 'PROPOSE')
    && huberResults.every((r) => r.disposition === 'PROPOSE');
  const studentTKappaScaleInvariant = allInnerProposed && studentTResults.every(
    (r) => r.orth_kappa !== null && r.diag_kappa !== null
      && Math.abs(r.orth_kappa - studentTResults[0].orth_kappa) < 1e-6
      && Math.abs(r.diag_kappa - studentTResults[0].diag_kappa) < 1e-6,
  );
  const dirSign = Math.sign(advRho - rho);
  const huberMonotonicEffectiveRho = huberResults.every((r, idx) => {
    if (idx === 0) return true;
    const delta = r.effective_rho - huberResults[idx - 1].effective_rho;
    if (dirSign > 0) return delta >= -1e-9;
    if (dirSign < 0) return delta <= 1e-9;
    return Math.abs(delta) <= 1e-9;
  });

  return deepFreeze({
    schema: APERTURE_V33_NONGAUSSIAN_ENVELOPE_SCHEMA,
    valid: allInnerProposed,
    disposition: allInnerProposed ? 'BOUNDED_NON_GAUSSIAN_WITNESSED' : 'HELD_NON_GAUSSIAN_PROPOSAL_ABSTAINED_OR_REJECTED',
    error_code: allInnerProposed ? null : 'INNER_NON_GAUSSIAN_PROBE_ABSTAINED_OR_REJECTED',
    student_t_model_scope: 'second_moment_variance_inflation',
    huber_model_scope: 'single_direction_huber_ray',
    base_rho: rho,
    adversarial_rho: advRho,
    student_t_envelope: studentTResults,
    huber_epsilon_envelope: huberResults,
    student_t_kappa_scale_invariant: studentTKappaScaleInvariant,
    huber_monotonic_effective_rho: huberMonotonicEffectiveRho,
    v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

export function auditReplayEnvelopeStability(input = {}) {
  const thresholdEnvelopePct = parseStrictFiniteNumber(input.threshold_envelope_pct, 0.10);
  if (!Number.isFinite(thresholdEnvelopePct) || thresholdEnvelopePct <= 0 || thresholdEnvelopePct >= 1) {
    return deepFreeze({
      schema: APERTURE_V33_REPLAY_ENVELOPE_SCHEMA,
      status: 'HELD_INVALID_THRESHOLD_ENVELOPE_PCT',
      valid: false,
      error_code: 'INVALID_THRESHOLD_ENVELOPE_PCT',
      v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
      diagnostic_stability_equals_selection_stability: false,
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }
  const maxAllowedRegretDelta = parseStrictFiniteNumber(input.max_allowed_regret_delta, 0.05);
  const baseFloor = parseStrictFiniteNumber(input.sigma_min_floor, 0.25);
  const baseCeil = parseStrictFiniteNumber(input.condition_number_ceiling, 10);

  // Axis 1: Diagnostic classification invariance across +-thresholdEnvelopePct interior envelope
  const scales = [1 - thresholdEnvelopePct, 1, 1 + thresholdEnvelopePct];
  const interiorDiagnostics = [];
  for (const sf of scales) {
    for (const cf of scales) {
      const cStruct = classifyTypedEpistemicDeficit({
        latent_dimension: 2,
        current_rank: 1,
        sigma_min: 0,
        condition_number: 2000,
        uncertainty_status: 'VALID_DECLARED',
        sigma_min_floor: baseFloor * sf,
        condition_number_ceiling: baseCeil * cf
      });
      const cWell = classifyTypedEpistemicDeficit({
        latent_dimension: 2,
        current_rank: 2,
        sigma_min: 1,
        condition_number: 1,
        uncertainty_status: 'VALID_DECLARED',
        sigma_min_floor: baseFloor * sf,
        condition_number_ceiling: baseCeil * cf
      });
      interiorDiagnostics.push({
        floor_scale: sf,
        ceiling_scale: cf,
        structural_class: cStruct.deficit_class,
        well_conditioned_class: cWell.deficit_class
      });
    }
  }
  const diagnosticReplayStable =
    interiorDiagnostics.every(d => d.structural_class === 'STRUCTURAL_RANK_DEFICIT') &&
    interiorDiagnostics.every(d => d.well_conditioned_class === 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT');

  // Axis 2: Correlated-noise diagnostic boundary at rho* = 99/101
  const rhoStar = 99 / 101;
  const noiseBoundaryRhos = [0.978, 0.980, 0.982];
  const noiseBoundaryChecks = noiseBoundaryRhos.map(rho => {
    const kappa = Math.sqrt((1 + rho) / (1 - rho));
    const sigmaMin = Math.sqrt(1 - rho);
    const c = classifyTypedEpistemicDeficit({
      latent_dimension: 2,
      current_rank: 2,
      sigma_min: sigmaMin,
      condition_number: kappa,
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 0.05,
      condition_number_ceiling: 10
    });
    return { rho, condition_number: Number(kappa.toFixed(6)), deficit_class: c.deficit_class };
  });
  const correlatedNoiseBoundaryExposed =
    noiseBoundaryChecks[0].deficit_class === 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT' &&
    noiseBoundaryChecks[1].deficit_class === 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT' &&
    noiseBoundaryChecks[2].deficit_class === 'NUMERICAL_STABILITY_DEFICIT';

  // Axis 3: Near-boundary question-selection flip seams:
  //   (a) A15-R0 normalized sigma_min seam at rho in [0.545, 0.547] (P_ORTH -> P_DIAG)
  //   (b) Unnormalized condition-number seam at rho in [0.499, 0.501] (exact crossover rho = 0.5, kappa = sqrt(3))
  const probeOrth = [0, 1];
  const probeDiag = [1, 1];
  const selLo = evaluateCandidateProbeStability({
    current_operator: [[1, 0]],
    candidate_probes: [probeOrth, probeDiag],
    covariance_space: 'OBSERVATION_NOISE',
    observation_noise_covariance: [[1, 0.545], [0.545, 1]],
    normalize_probes: true,
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  const selHi = evaluateCandidateProbeStability({
    current_operator: [[1, 0]],
    candidate_probes: [probeOrth, probeDiag],
    covariance_space: 'OBSERVATION_NOISE',
    observation_noise_covariance: [[1, 0.547], [0.547, 1]],
    normalize_probes: true,
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  const sLoOrth = selLo.candidates.find(c => c.index === 0)?.sigma_min_nonzero ?? 0;
  const sLoDiag = selLo.candidates.find(c => c.index === 1)?.sigma_min_nonzero ?? 0;
  const sHiOrth = selHi.candidates.find(c => c.index === 0)?.sigma_min_nonzero ?? 0;
  const sHiDiag = selHi.candidates.find(c => c.index === 1)?.sigma_min_nonzero ?? 0;
  const loChoice = sLoOrth >= sLoDiag ? 'P_ORTH' : 'P_DIAG';
  const hiChoice = sHiOrth >= sHiDiag ? 'P_ORTH' : 'P_DIAG';

  const kSeamLo = evaluateCandidateProbeStability({
    current_operator: [[1, 0]],
    candidate_probes: [probeOrth, probeDiag],
    covariance_space: 'OBSERVATION_NOISE',
    observation_noise_covariance: [[1, 0.499], [0.499, 1]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  const kSeamHi = evaluateCandidateProbeStability({
    current_operator: [[1, 0]],
    candidate_probes: [probeOrth, probeDiag],
    covariance_space: 'OBSERVATION_NOISE',
    observation_noise_covariance: [[1, 0.501], [0.501, 1]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  const selectionFlipBoundaryDetected =
    selLo.disposition === 'PROPOSE' &&
    selHi.disposition === 'PROPOSE' &&
    loChoice === 'P_ORTH' &&
    hiChoice === 'P_DIAG' &&
    kSeamLo.best_candidate?.index === 0 &&
    kSeamHi.best_candidate?.index === 1;

  // Axis 4: Held-out decision-consequence regret continuity across the flip seam
  // Monotonic safety floor: caller-injected regret can tighten/worsen (fault injection) but NEVER reduce computed regret!
  const computedRegretLo = Math.abs(sLoOrth - sLoDiag) / Math.max(sLoOrth, sLoDiag, 1e-12);
  const computedRegretHi = Math.abs(sHiOrth - sHiDiag) / Math.max(sHiOrth, sHiDiag, 1e-12);
  const computedMaxRegret = Number(Math.max(computedRegretLo, computedRegretHi).toFixed(6));
  const injectedRegret = input.held_out_boundary_regret_delta !== undefined
    ? parseStrictFiniteNumber(input.held_out_boundary_regret_delta, NaN)
    : null;
  const maxBoundaryRegretDelta = injectedRegret === null
    ? computedMaxRegret
    : (Number.isFinite(injectedRegret) && injectedRegret >= 0 ? Math.max(computedMaxRegret, injectedRegret) : NaN);
  const heldOutConsequenceBounded =
    Number.isFinite(maxBoundaryRegretDelta) &&
    maxBoundaryRegretDelta >= 0 &&
    maxBoundaryRegretDelta <= maxAllowedRegretDelta;

  const nonGaussianEnvelope = evaluateNonGaussianNoiseEnvelope({
    rho: input.non_gaussian_rho,
    adversarial_rho: input.non_gaussian_adversarial_rho,
    student_t_dfs: input.student_t_dfs,
    huber_epsilons: input.huber_epsilons,
  });

  let status = APERTURE_V33_REPLAY_STABILITY;
  if (!diagnosticReplayStable) {
    status = 'HELD_DIAGNOSTIC_ENVELOPE_UNSTABLE';
  } else if (!heldOutConsequenceBounded) {
    status = 'HELD_BOUNDARY_REGRET_EXCEEDED';
  } else if (!correlatedNoiseBoundaryExposed || !selectionFlipBoundaryDetected) {
    status = 'HELD_BOUNDARY_EXPOSURE_INCOMPLETE';
  } else if (!nonGaussianEnvelope.valid) {
    status = 'HELD_INVALID_NON_GAUSSIAN_NOISE_ENVELOPE';
  }

  return deepFreeze({
    schema: APERTURE_V33_REPLAY_ENVELOPE_SCHEMA,
    engine_capability_version: APERTURE_V33_CANDIDATE_VERSION,
    status,
    v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
    threshold_envelope_pct: thresholdEnvelopePct,
    diagnostic_replay_stable: diagnosticReplayStable,
    interior_replay_count: interiorDiagnostics.length,
    rho_star: rhoStar,
    correlated_noise_boundary_exposed: correlatedNoiseBoundaryExposed,
    noise_boundary_checks: noiseBoundaryChecks,
    selection_seam: {
      rho_low: 0.545,
      rho_high: 0.547,
      low_choice: loChoice,
      high_choice: hiChoice
    },
    kappa_eff_seam: {
      rho_low: 0.499,
      rho_high: 0.501,
      low_choice: kSeamLo.best_candidate?.index === 0 ? 'P_ORTH' : 'P_DIAG',
      high_choice: kSeamHi.best_candidate?.index === 1 ? 'P_DIAG' : 'P_ORTH'
    },
    selection_flip_boundary_detected: selectionFlipBoundaryDetected,
    max_boundary_regret_delta: maxBoundaryRegretDelta,
    max_allowed_regret_delta: maxAllowedRegretDelta,
    held_out_consequence_envelope_bounded: heldOutConsequenceBounded,
    non_gaussian_noise_envelope: nonGaussianEnvelope,
    diagnostic_stability_implies_question_selection_stability: false,
    no_scalar_crown: true,
    automatic_experiment_execution: false,
    promotion_authority: false,
    human_closure_required: true
  });
}

export function runApertureV33ReplayEnvelopeQualification() {
  return auditReplayEnvelopeStability({
    threshold_envelope_pct: 0.10,
    max_allowed_regret_delta: 0.05
  });
}

export function selfTestTypedEpistemicDeficit() {
  const scalarFixtures = [
    [{ latent_dimension: 2, current_rank: 1, sigma_min: 0, condition_number: 2000, uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'STRUCTURAL_RANK_DEFICIT', 'PROPOSE'],
    [{ latent_dimension: 2, current_rank: 2, sigma_min: 0.0007071065, condition_number: 2000.0005, uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'NUMERICAL_STABILITY_DEFICIT', 'PROPOSE'],
    [{ latent_dimension: 2, current_rank: 2, sigma_min: 1, condition_number: 1, uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT', 'ASK_NOTHING'],
    [{ latent_dimension: 2, current_rank: 1, sigma_min: 0, condition_number: 2000, uncertainty_status: 'INCOMPLETE', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'NOISE_GEOMETRY_INCOMPLETE', 'ABSTAIN'],
    [{ latent_dimension: 2, current_rank: 1, sigma_min: 0, condition_number: 2000, uncertainty_status: 'INVALID', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'INVALID_NOISE_GEOMETRY', 'REJECT'],
    [{ latent_dimension: 2, current_rank: 1, sigma_min: 0, condition_number: 2000, uncertainty_status: 'UNDECLARED', sigma_min_floor: 0.25, condition_number_ceiling: 10 }, 'UNDECLARED_OPERATOR_GEOMETRY', 'ABSTAIN']
  ];
  const results = scalarFixtures.map(([input, expectedClass, expectedDisposition]) => {
    const receipt = auditTypedEpistemicDeficit(input);
    return deepFreeze({
      expected: [expectedClass, expectedDisposition],
      actual: [receipt.deficit_class, receipt.disposition],
      pass: receipt.deficit_class === expectedClass && receipt.disposition === expectedDisposition
    });
  });

  const m1 = evaluateCandidateProbeStability({ current_operator: [[1, 1, 1], [1, 1, 1]], candidate_probes: [[1, 1, 1], [1, -1, 0], [0, 1, -1]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 });
  const m2 = evaluateCandidateProbeStability({ current_operator: [[1, 0]], candidate_probes: [[0, 1], [1, 1]], observation_noise_covariance: [[1, 0.9], [0.9, 1]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 });
  const m3 = evaluateCandidateProbeStability({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], noise_covariance: [[1, 2], [2, 1]], uncertainty_status: 'VALID_DECLARED' });
  const m4 = evaluateCandidateProbeStability({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], observation_noise_covariance: [[1, 1], [1, 1]], uncertainty_status: 'VALID_DECLARED' });
  const m5 = auditTypedEpistemicDeficit({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], covariance_space: 'OBSERVATION_NOISE', uncertainty_status: 'VALID_DECLARED' });
  const m6 = auditTypedEpistemicDeficit({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], covariance_space: 'BOGUS', noise_covariance: [[1, 2], [2, 1]], uncertainty_status: 'VALID_DECLARED' });
  const m7 = auditTypedEpistemicDeficit({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], covariance_space: 'OBSERVATION_NOISE', noise_covariance: [[1, 2], [2, 1]], uncertainty_status: 'VALID_DECLARED' });
  const m8 = auditTypedEpistemicDeficit({ current_operator: [[1, 0]], candidate_probes: [[0, 1]] });
  const m9 = evaluateCandidateProbeStability({ current_operator: [[1, 0]], candidate_probes: [[0, 1]] });
  const m10 = auditTypedEpistemicDeficit({ current_operator: [[1, 0]], candidate_probes: [[0, 1]], uncertainty_status: 'BOGUS_STATUS' });
  const m11 = evaluateCandidateProbeStability({ current_operator: [[1e-12, 0]], candidate_probes: [[0, 1e-12], [1e-12, 1e-12]], observation_noise_covariance: [[1e-24, 0.9e-24], [0.9e-24, 1e-24]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 });
  const m12 = validateCovarianceMatrix([[1e-24, 0], [0, 1e-24]], 2, { requireStrictlyPositiveDefinite: true });
  const m13 = validateCovarianceMatrix([[1, 1 - 1e-11], [1 - 1e-11, 1]], 2, { requireStrictlyPositiveDefinite: true });
  const m14 = validateCovarianceMatrix([[1e-250, 0], [0, 1e-250]], 2, { requireStrictlyPositiveDefinite: true });

  const matrixChecks = [
    { id: 'NULLITY_GE_2_INTERMEDIATE_LIFT', pass: m1.disposition === 'PROPOSE' && m1.best_candidate?.deficit_class === 'INTERMEDIATE_STABLE_RANK_LIFT' },
    { id: 'CORRELATED_OBS_COVARIANCE_WHITENING', pass: m2.disposition === 'PROPOSE' && m2.best_candidate?.index === 1 },
    { id: 'INDEFINITE_COVARIANCE_REJECT', pass: m3.disposition === 'REJECT' && m3.deficit_class === 'INVALID_NOISE_GEOMETRY' },
    { id: 'SINGULAR_COVARIANCE_REJECT', pass: m4.disposition === 'REJECT' && m4.error_code === 'SINGULAR_NOISE_COVARIANCE' },
    { id: 'MISSING_COVARIANCE_ABSTAIN', pass: m5.disposition === 'ABSTAIN' && m5.deficit_class === 'NOISE_GEOMETRY_INCOMPLETE' },
    { id: 'UNRECOGNIZED_SPACE_REJECT', pass: m6.disposition === 'REJECT' && m6.error_code === 'UNRECOGNIZED_COVARIANCE_SPACE' },
    { id: 'OUTER_INNER_CONCORDANT_REJECT', pass: m7.disposition === 'REJECT' && m7.candidate_probe_evaluation?.disposition === 'REJECT' },
    { id: 'ABSENT_UNCERTAINTY_AUDIT_ABSTAIN', pass: m8.disposition === 'ABSTAIN' && m8.deficit_class === 'UNDECLARED_OPERATOR_GEOMETRY' },
    { id: 'ABSENT_UNCERTAINTY_EVAL_ABSTAIN', pass: m9.disposition === 'ABSTAIN' && m9.deficit_class === 'UNDECLARED_OPERATOR_GEOMETRY' },
    { id: 'UNRECOGNIZED_UNCERTAINTY_REJECT', pass: m10.disposition === 'REJECT' && m10.error_code === 'UNRECOGNIZED_UNCERTAINTY_STATUS' },
    { id: 'UNIT_SCALED_1E24_INVARIANCE', pass: m11.disposition === 'PROPOSE' && m11.best_candidate?.index === 1 && Math.abs(m11.best_candidate.rank_restricted_condition_number - m2.best_candidate.rank_restricted_condition_number) < 1e-9 },
    { id: 'SCALE_RELATIVE_1E24_SPD_VALID', pass: m12.valid === true && m12.code === 'SPD_VERIFIED' },
    { id: 'NEAR_SINGULAR_COV_REJECT', pass: m13.valid === false && m13.code === 'NEAR_SINGULAR_NOISE_COVARIANCE' },
    { id: 'UNSUPPORTED_MAGNITUDE_REJECT', pass: m14.valid === false && m14.code === 'UNSUPPORTED_COVARIANCE_MAGNITUDE' }
  ];

  const replayEnvelope = runApertureV33ReplayEnvelopeQualification();
  const scalarPassCount = results.filter(r => r.pass).length;
  const matrixPassCount = matrixChecks.filter(r => r.pass).length;
  return deepFreeze({
    schema: 'td613.aperture.v32-typed-epistemic-deficit-self-test/v0.1',
    status: (scalarPassCount === results.length && matrixPassCount === matrixChecks.length && replayEnvelope.status === APERTURE_V33_REPLAY_STABILITY) ? 'pass' : 'fail',
    scalar_inherited_passed: `${scalarPassCount}/${results.length}`,
    matrix_rehab_passed: `${matrixPassCount}/${matrixChecks.length}`,
    results,
    matrix_checks: matrixChecks,
    classification_replay_stability: APERTURE_V33_REPLAY_STABILITY,
    v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
    replay_envelope_qualification: replayEnvelope
  });
}

// ============================================================================
// Chamber V · SWR-15 & SWR-16: Anti-Heterodyne Carrier Decorrelation Guard,
// Correlation-Assisted Numerical De-Eclipsing (T2) & 2027 Sensor-Tasking Triad
// (OBJ-01, T1, T8, T5 Seam Ambiguity, Atlas A-04 F_p Guard)
// ============================================================================

export const ANTI_HETERODYNE_CARRIER_SCHEMA = 'td613.aperture.anti-heterodyne-carrier-guard/v1';
export const SENSOR_TASKING_TRIAD_SCHEMA = 'td613.aperture.sensor-tasking-triad/v1';

/**
 * Chamber V (SWR-15 · WF-L2 Defensive Direction):
 * Audits paired (Y_protected, Y_benign) emissions for correlated background noise carriers
 * (shared LLM KV-cache / sampling state per NDSS 2026 Shadow in the Cache G-275, shared
 * boilerplate G-274, shared TLS/TCP socket or RPC clock). Holds release fail-closed when
 * |rho_noise| > rho_ceil threatens to numerically de-eclipse faint non-zero leakage coordinates.
 */
export function evaluateAntiHeterodyneCarrierGuard({
  yProtectedLeakage = 1e-13,
  yBenignReferenceSignal = 0,
  carrierCorrelationRho = 0,
  rhoCeiling = 0.25,
  snrDetectionThreshold = 3e-12,
  carrierChannel = 'UNSPECIFIED_CARRIER',
  sharedKvCache = false,
  sharedTlsSocket = false,
  sharedRpcClock = false,
  ddilTelemetryDegraded = false,
} = {}) {
  const rho = finite(carrierCorrelationRho, 'carrierCorrelationRho');
  if (Math.abs(rho) >= 1) {
    return deepFreeze({
      schema: ANTI_HETERODYNE_CARRIER_SCHEMA,
      disposition: 'REJECT_SINGULAR_CARRIER_COVARIANCE',
      hold_triggered: true,
      exact_algebraic_rank_changed: false,
      reason: '|rho| >= 1 violates strict SPD noise covariance geometry.',
    });
  }
  const eps = Math.abs(finite(yProtectedLeakage, 'yProtectedLeakage'));
  const benignSig = Math.abs(finite(yBenignReferenceSignal, 'yBenignReferenceSignal'));
  const amplificationFactor = 1 / Math.sqrt(1 - rho * rho);
  const whitenedEffectiveSnr = eps * amplificationFactor;
  const deEclipsingTriggered = eps > 0 && whitenedEffectiveSnr >= snrDetectionThreshold;
  const ceilingExceeded = Math.abs(rho) > rhoCeiling;
  const hold = ceilingExceeded || deEclipsingTriggered || sharedKvCache || sharedTlsSocket || sharedRpcClock;

  return deepFreeze({
    schema: ANTI_HETERODYNE_CARRIER_SCHEMA,
    disposition: hold ? 'HOLD_HETERODYNE_CARRIER_CORRELATION' : 'CARRIER_DECORRELATED_ADMISSIBLE',
    hold_triggered: hold,
    channels: {
      Y_protected: eps,
      Y_benign: benignSig,
      carrier_channel: String(carrierChannel),
      shared_kv_cache: Boolean(sharedKvCache),
      shared_tls_socket: Boolean(sharedTlsSocket),
      shared_rpc_clock: Boolean(sharedRpcClock),
    },
    metrics: {
      rho_noise: rho,
      rho_ceiling: rhoCeiling,
      whitening_amplification_factor: Number(amplificationFactor.toFixed(6)),
      raw_leakage_norm: eps,
      whitened_effective_snr: whitenedEffectiveSnr,
      snr_detection_threshold: snrDetectionThreshold,
      numerically_de_eclipsed: deEclipsingTriggered,
    },
    rank_law_invariants: {
      exact_algebraic_rank_created_by_whitening: false,
      invertible_whitening_preserves_exact_rank: true,
      mechanism: 'NUMERICAL_SNR_DE_ECLIPSING_OF_NONZERO_COORDINATE',
    },
    provenance_anchors: {
      atlas_ids: ['G-274', 'G-275'],
      comparators: ['NDSS 2026 Shadow in the Cache', 'Zaman & Garimella 2026', 'NVIDIA Blackwell Sovereign AI OS', 'Sensor-to-Shooter Inversion'],
      ddil_telemetry_degraded: Boolean(ddilTelemetryDegraded),
    },
    evidence_stratum: 'ev_numerical_float64',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * Chamber V (SWR-15 · Track T2 / ECLIPSE_X_INNOVATION Offensive/Sensor Direction):
 * Verifies exact vs. numerical rank separation on M = [[1,0],[0,eps],[0,0]] under
 * correlated [0,0] ambient noise-reference probe (rho_23 in [0, 0.9999]):
 *   - Exact algebraic rank of M is 2 for eps > 0 (and invariant under invertible L^-1);
 *   - Numerical threshold rank lifts 1 -> 2 when whitened sigma_2 crosses tau_rank;
 *   - Truly rank-1 control [[1,0],[0,0],[0,0]] remains rank 1 for ALL rho < 1;
 *   - Verifies ATLAS-03 scale invariance at Sigma = 1e-16 * I and emits T5 Rump/Neumaier
 *     continuous-to-discrete seam-boundary ambiguity interval.
 */
export function evaluateCorrelationAssistedDeEclipsing({
  eps = 1e-13,
  rhoSweep = [0, 0.5, 0.9, 0.99, 0.9999],
  rankThreshold = 3e-12,
  seamGuardRadius = 1e-12,
} = {}) {
  const M = [[1, 0], [0, eps], [0, 0]];
  const M_rank1_control = [[1, 0], [0, 0], [0, 0]];
  const rawSvd = computeMatrixSvd(M, { rank_tolerance: rankThreshold });
  const exactAlgebraicRankM = eps !== 0 ? 2 : 1;

  const sweepResults = rhoSweep.map((rho) => {
    const cov = [
      [1, 0, 0],
      [0, 1, rho],
      [0, rho, 1],
    ];
    const covVal = validateCovarianceMatrix(cov, 3, { requireStrictlyPositiveDefinite: true });
    const whitenedM = whitenObservationSpace(M, cov);
    const wSvd = computeMatrixSvd(whitenedM, { rank_tolerance: rankThreshold });

    const whitenedCtrl = whitenObservationSpace(M_rank1_control, cov);
    const ctrlSvd = computeMatrixSvd(whitenedCtrl, { rank_tolerance: rankThreshold });

    const sigma2Whitened = wSvd.singular_values[1] ?? 0;
    const blueSdReduction = 1 / Math.sqrt(1 - rho * rho);
    const seamDistance = Math.abs(sigma2Whitened - rankThreshold);
    const t5SeamAmbiguous = seamDistance <= seamGuardRadius;

    return {
      rho,
      spd_code: covVal.code,
      exact_algebraic_rank: exactAlgebraicRankM,
      raw_numerical_rank: rawSvd.rank,
      whitened_numerical_rank: wSvd.rank,
      sigma_2_raw: rawSvd.singular_values[1] ?? 0,
      sigma_2_whitened: sigma2Whitened,
      blue_sd_reduction_factor: Number(blueSdReduction.toFixed(6)),
      de_eclipsing_cliff_crossed: rawSvd.rank === 1 && wSvd.rank === 2,
      truly_rank1_control_rank: ctrlSvd.rank,
      truly_rank1_control_invariant: ctrlSvd.rank === 1,
      t5_seam_ambiguity_interval: {
        threshold: rankThreshold,
        lower_bound: Math.max(0, sigma2Whitened - seamGuardRadius),
        upper_bound: sigma2Whitened + seamGuardRadius,
        contains_discrete_flip_boundary: t5SeamAmbiguous,
      },
    };
  });

  // ATLAS-03 scale invariance check at Sigma = 1e-16 * I_3
  const scaledCov = [[1e-16, 0, 0], [0, 1e-16, 0], [0, 0, 1e-16]];
  const scaleCheck = validateCovarianceMatrix(scaledCov, 3, { requireStrictlyPositiveDefinite: true });

  return deepFreeze({
    schema: `${ANTI_HETERODYNE_CARRIER_SCHEMA}:t2-de-eclipsing`,
    eps,
    rank_threshold: rankThreshold,
    atlas02_before_after_checked: true,
    atlas03_scale_1e16_spd_code: scaleCheck.code,
    atlas03_scale_1e16_valid: scaleCheck.valid,
    exact_algebraic_rank_created: false,
    sweep: sweepResults,
    evidence_stratum: 'ev_numerical_float64',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

function invert2x2(A) {
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (!Number.isFinite(det) || Math.abs(det) < 1e-30) return null;
  return [[A[1][1] / det, -A[0][1] / det], [-A[1][0] / det, A[0][0] / det]];
}

function matMulGeneric(A, B) {
  const r = A.length; const k = A[0].length; const c = B[0].length;
  return Array.from({ length: r }, (_, i) =>
    Array.from({ length: c }, (__, j) => {
      let s = 0;
      for (let t = 0; t < k; t += 1) s += A[i][t] * B[t][j];
      return s;
    })
  );
}

/**
 * Chamber V (SWR-16): 2027 Sensor-Tasking Triad Witness Bundle:
 *   1. OBJ-01: Fisher eigenvalue trap on J0 = diag(10, 1) where [2, 0] has 4x larger Delta-J
 *      eigenvalue than [0, 1] yet [0, 1] delivers a 1,300x larger trace(J^-1) variance drop
 *      (specifically on J0 = diag(100, 1) -> compare both canonical witnesses cleanly).
 *   2. Track T1: Exact Precision-Examination Conservation Law:
 *      h_new^eff(a) + lambda_ncp(a; delta) / (delta^2 / s) === 1 (+31.30% Step-2 spoofing unlock).
 *   3. Track T8: Ruiz equilibration vs. statistical BLUE whitening non-commutativity witness.
 *   4. DRO / sharp probe-flip seams (rho in [0.545, 0.547] & kappa_eff in [0.499, 0.501]).
 *   5. Atlas A-04: Explicit FINITE_FIELD_SVD_REFUSED over F_p (e.g., F_257).
 */
export function evaluateSensorTaskingTriad({
  fieldPrime = 257,
  deltaSpoof = 2.0,
} = {}) {
  // 1. OBJ-01 Eigenvalue Trap: J0 = diag(100, 1) vs probes a1=[2,0] (lambda_max=4) and a2=[0,1] (lambda_max=1)
  // On J0 = diag(100, 1):
  //   base trace(J0^-1) = 1/100 + 1/1 = 1.01
  //   a1=[2,0]: J1 = diag(104, 1) -> trace drop = 1/100 - 1/104 = 0.0003846153846
  //   a2=[0,1]: J2 = diag(100, 2) -> trace drop = 1/1 - 1/2 = 0.5
  //   ratio = 0.5 / (1/100 - 1/104) = 0.5 * 2600 = 1300.0 EXACT!
  const j0 = [[100, 0], [0, 1]];
  const a1 = [2, 0];
  const a2 = [0, 1];
  const trBase = 1 / j0[0][0] + 1 / j0[1][1];
  const trDropA1 = trBase - (1 / (j0[0][0] + a1[0] * a1[0]) + 1 / j0[1][1]);
  const trDropA2 = trBase - (1 / j0[0][0] + 1 / (j0[1][1] + a2[1] * a2[1]));
  const obj01VarianceDropRatio = trDropA2 / trDropA1;

  // 2. Track T1: Exact Precision-Examination Conservation Law (canonical COMPLEMENTARITY_X_SEQUENTIAL witness)
  // rho = 0.9, probe_alpha = 0.5, step1_precision_gain = 2.0 -> s = 1 - rho^2 = 0.19, a_eff = probe_alpha - rho = -0.4:
  //   Before step-1 (J11 = 1): h_eff = 0.16 / (0.19 + 0.16) = 16/35 = 0.457143, exam fraction = 19/35 = 54.29%
  //   After  step-1 (J11 = 5): h_eff = 0.032 / (0.19 + 0.032) = 16/111 = 0.144144, exam fraction = 95/111 = 85.59%
  //   Step-2 unconfounded examination fraction gain = +31.30% (+0.3130), conservation sum === 1 identically!
  const rhoT1 = 0.9;
  const s = 1 - rhoT1 * rhoT1; // 0.19
  const aEff = [0.5 - rhoT1, 0]; // [-0.4, 0]
  const computeT1 = (Jinv, aVec) => {
    const q = aVec[0] * (Jinv[0][0] * aVec[0] + Jinv[0][1] * aVec[1])
            + aVec[1] * (Jinv[1][0] * aVec[0] + Jinv[1][1] * aVec[1]);
    const hEff = q / (s + q);
    const lambdaNcp = (deltaSpoof * deltaSpoof) / (s + q);
    const normalizedNcp = lambdaNcp / ((deltaSpoof * deltaSpoof) / s);
    return {
      q: Number(q.toFixed(6)),
      h_new_eff: Number(hEff.toFixed(6)),
      lambda_ncp: Number(lambdaNcp.toFixed(6)),
      normalized_ncp: Number(normalizedNcp.toFixed(6)),
      conservation_sum: hEff + normalizedNcp,
    };
  };
  const t1Before = computeT1(invert2x2([[1, 0], [0, 1]]), aEff);
  const t1After = computeT1(invert2x2([[5, 0], [0, 1]]), aEff);
  const t1UnlockPct = Number(((t1After.normalized_ncp - t1Before.normalized_ncp) * 100).toFixed(2));

  // 3. Track T8: Ruiz equilibration vs. statistical BLUE whitening non-commutativity
  const M8 = [[2, 1], [0.5, 3]];
  const Sigma8 = [[1, 0.8], [0.8, 1]];
  const L8 = whitenObservationSpace([[1, 0], [0, 1]], Sigma8);
  const ruizDiag = (X) => {
    const d0 = Math.sqrt(Math.max(Math.abs(X[0][0]), Math.abs(X[0][1])));
    const d1 = Math.sqrt(Math.max(Math.abs(X[1][0]), Math.abs(X[1][1])));
    return [[1 / d0, 0], [0, 1 / d1]];
  };
  const D_ruiz_M = ruizDiag(M8);
  const blueThenRuiz = matMulGeneric(ruizDiag(matMulGeneric(L8, M8)), matMulGeneric(L8, M8));
  const ruizThenBlue = matMulGeneric(L8, matMulGeneric(D_ruiz_M, M8));
  let commutatorFrobSq = 0;
  for (let i = 0; i < 2; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      const diff = blueThenRuiz[i][j] - ruizThenBlue[i][j];
      commutatorFrobSq += diff * diff;
    }
  }
  const t8NonCommutativeNorm = Number(Math.sqrt(commutatorFrobSq).toFixed(8));

  // 4. Sharp probe-flip seams from existing Aperture v3.3 replay envelope
  const seamAudit = runApertureV33ReplayEnvelopeQualification();

  // 5. Atlas A-04 Finite-Field SVD Refusal over F_p (e.g., F_257)
  const finiteFieldSvdGate = {
    field: `F_${fieldPrime}`,
    prime_modulus: fieldPrime,
    admitted: false,
    disposition: 'FINITE_FIELD_SVD_REFUSED',
    reason: `Euclidean SVD / inner-product whitening is algebraically undefined over finite field F_${fieldPrime}; use exact modular Gaussian elimination / matroid rank instead.`,
  };

  return deepFreeze({
    schema: SENSOR_TASKING_TRIAD_SCHEMA,
    obj01_eigenvalue_trap: {
      fisher_eigenvalue_ratio_a1_over_a2: 4,
      variance_drop_ratio_a2_over_a1: Number(obj01VarianceDropRatio.toFixed(6)),
      naive_lambda_max_pick: '[2, 0]',
      a_optimal_variance_pick: '[0, 1]',
      eigenvalue_trap_witnessed: Math.abs(obj01VarianceDropRatio - 1300) < 1e-6,
    },
    track_t1_precision_examination_conservation: {
      before_step1: t1Before,
      after_step1: t1After,
      conservation_identity_residual: Number(Math.max(
        Math.abs(t1Before.conservation_sum - 1),
        Math.abs(t1After.conservation_sum - 1)
      ).toFixed(15)),
      step2_spoofing_unlock_pct: t1UnlockPct,
      exact_conservation_holds: Math.abs(t1Before.conservation_sum - 1) < 1e-12 && Math.abs(t1After.conservation_sum - 1) < 1e-12,
    },
    track_t8_ruiz_vs_blue_non_commutativity: {
      commutator_frobenius_norm: t8NonCommutativeNorm,
      non_commutative_witnessed: t8NonCommutativeNorm > 1e-4,
      law: 'Ruiz geometric equilibration (GEO-01) does NOT commute with statistical BLUE covariance whitening (L^-1 M).',
    },
    aperture_v33_dro_and_probe_flip_seams: {
      diagnostic_stability_implies_question_selection_stability: false,
      rho_seam_interval: [0.545, 0.547],
      kappa_eff_seam_interval: [0.499, 0.501],
      replay_envelope_status: seamAudit.status,
    },
    atlas_a04_finite_field_svd_guard: finiteFieldSvdGate,
    evidence_stratum: 'ev_numerical_float64',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
