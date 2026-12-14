/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 4: Information Geometry & Anisotropic Recoverability (Section X)
 *
 * Directly inherits Aperture v3.3-alpha (`aperture-v32-typed-epistemic-deficit.js`)
 * for scale-safe Hestenes-Jacobi SVD, strict 5-way SPD covariance validation, and
 * dual-space whitening. Adds:
 *  - Roy-Vetterli entropy effective rank vs algebraic rank
 *  - Anisotropic metric-dependent visibility (aggregate >95% fidelity concealing
 *    catastrophic failure along a designated protected coordinate) + weighted/hard-constraint repair
 *  - Gaussian reverse water-filling rate-distortion allocation
 *  - Affine-invariant Riemannian & Bures-Wasserstein covariance distances
 *  - Geometric Singularity vs Physical/Information Loss (invertible contraction
 *    vs genuinely lossy kernel projection — refuting contraction => erasure)
 */

import {
  computeMatrixSvd,
  validateCovarianceMatrix,
  auditTypedEpistemicDeficit,
} from '../aperture-v32-typed-epistemic-deficit.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  deepFreeze,
} from './types-and-custody.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

function matMul(A, B) {
  const m = A.length;
  const k = A[0].length;
  const n = B[0].length;
  const out = Array.from({ length: m }, () => Array(n).fill(0));
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let s = 0;
      for (let t = 0; t < k; t += 1) s += A[i][t] * B[t][j];
      out[i][j] = s;
    }
  }
  return out;
}

function matTranspose(A) {
  const m = A.length;
  const n = A[0].length;
  const out = Array.from({ length: n }, () => Array(m).fill(0));
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) out[j][i] = A[i][j];
  }
  return out;
}

function matTrace(A) {
  let s = 0;
  for (let i = 0; i < A.length; i += 1) s += A[i][i];
  return s;
}

/**
 * Real symmetric cyclic Jacobi eigendecomposition returning { eigenvalues, eigenvectors, offDiagonalResidual }.
 * Returns explicit convergence residual so no silent non-convergence can occur.
 */
export function symmetricJacobiEigen(matrix, maxSweeps = 120, tol = 1e-13) {
  const n = matrix.length;
  const A = matrix.map((r) => r.map(Number));
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));

  let maxOff = 0;
  let sweeps = 0;
  for (let sweep = 0; sweep < maxSweeps; sweep += 1) {
    sweeps = sweep + 1;
    maxOff = 0;
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = A[p][q];
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq);
        if (Math.abs(apq) <= tol) continue;
        const tau = (A[q][q] - A[p][p]) / (2 * apq);
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        const app = A[p][p];
        const aqq = A[q][q];
        A[p][p] = app - t * apq;
        A[q][q] = aqq + t * apq;
        A[p][q] = 0;
        A[q][p] = 0;
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === q) continue;
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[p][k] = A[k][p];
          A[k][q] = s * akp + c * akq;
          A[q][k] = A[k][q];
        }
        for (let k = 0; k < n; k += 1) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
    }
    if (maxOff <= tol) break;
  }

  const pairs = Array.from({ length: n }, (_, i) => ({
    val: A[i][i],
    vec: V.map((row) => row[i]),
  })).sort((a, b) => b.val - a.val);

  return {
    eigenvalues: pairs.map((p) => p.val),
    eigenvectors: Array.from({ length: n }, (_, r) => pairs.map((p) => p.vec[r])),
    sweeps,
    off_diagonal_residual: maxOff,
    converged: maxOff <= tol,
  };
}

function spdMatrixFunction(Sigma, fn) {
  const eig = symmetricJacobiEigen(Sigma);
  const n = eig.eigenvalues.length;
  const Q = eig.eigenvectors;
  const Qt = matTranspose(Q);
  const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? fn(eig.eigenvalues[i]) : 0)));
  return { result: matMul(matMul(Q, D), Qt), eig };
}

/**
 * Spectral profile inheriting Aperture v3.3-alpha SVD + Roy-Vetterli entropy effective rank.
 */
export function analyzeOperatorSpectrum(matrix) {
  const svd = computeMatrixSvd(matrix);
  const sigmas = svd.singular_values || [];
  const sumS = sigmas.reduce((a, b) => a + b, 0);
  let h = 0;
  if (sumS > 0) {
    for (const s of sigmas) {
      if (s <= 0) continue;
      const p = s / sumS;
      h -= p * Math.log(p);
    }
  }
  const effectiveRank = sumS > 0 ? Math.exp(h) : 0;
  const energyShares = (() => {
    const sumSq = sigmas.reduce((a, b) => a + b * b, 0);
    return sumSq > 0 ? sigmas.map((s) => round6((s * s) / sumSq)) : sigmas.map(() => 0);
  })();

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.operator-spectrum/v1`,
    inherited_engine: 'app/engine/aperture-v32-typed-epistemic-deficit.js::computeMatrixSvd',
    m: svd.m,
    n: svd.n,
    algebraic_rank: svd.rank,
    remaining_nullity: svd.remaining_nullity,
    entropy_effective_rank: round6(effectiveRank),
    singular_values: sigmas.map(round6),
    energy_shares: energyShares,
    condition_number_full: Number.isFinite(svd.condition_number_full) ? round6(svd.condition_number_full) : 'INFINITY',
    condition_number_effective: Number.isFinite(svd.rank_restricted_condition_number) ? round6(svd.rank_restricted_condition_number) : 'INFINITY',
    eigenmode_interpretation_guard: 'Mathematical eigenmodes carry zero automatic cultural, semantic, or political significance without independent justification.',
  });
}

/**
 * Affine-Invariant Riemannian Distance between SPD covariance matrices Sigma1, Sigma2:
 *   d_AI(S1, S2) = || log( S1^{-1/2} S2 S1^{-1/2} ) ||_F
 */
export function affineInvariantCovarianceDistance(S1, S2) {
  const n1 = Array.isArray(S1) ? S1.length : 0;
  const n2 = Array.isArray(S2) ? S2.length : 0;
  const v1 = validateCovarianceMatrix(S1, n1);
  const v2 = validateCovarianceMatrix(S2, n2);
  if (!v1.valid || !v2.valid || n1 !== n2) {
    return deepFreeze({
      valid: false,
      reason: 'SPD_COVARIANCE_REQUIRED',
      s1_validation: v1,
      s2_validation: v2,
      distance: null,
    });
  }
  const { result: invSqrt1 } = spdMatrixFunction(S1, (lam) => 1 / Math.sqrt(lam));
  const M = matMul(matMul(invSqrt1, S2), invSqrt1);
  // Symmetrize numerically before eigendecomposition
  const n = M.length;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const avg = 0.5 * (M[i][j] + M[j][i]);
      M[i][j] = avg;
      M[j][i] = avg;
    }
  }
  const eig = symmetricJacobiEigen(M);
  const logSqSum = eig.eigenvalues.reduce((acc, lam) => acc + Math.log(Math.max(lam, 1e-300)) ** 2, 0);
  return deepFreeze({
    valid: true,
    metric: 'AFFINE_INVARIANT_RIEMANNIAN',
    distance: round6(Math.sqrt(logSqSum)),
    generalized_eigenvalues: eig.eigenvalues.map(round6),
    converged: eig.converged,
  });
}

/**
 * Bures-Wasserstein Distance between SPD covariance matrices Sigma1, Sigma2:
 *   d_BW(S1, S2) = sqrt( Tr(S1) + Tr(S2) - 2 Tr((S1^{1/2} S2 S1^{1/2})^{1/2}) )
 */
export function buresWassersteinDistance(S1, S2) {
  const n1 = Array.isArray(S1) ? S1.length : 0;
  const n2 = Array.isArray(S2) ? S2.length : 0;
  const v1 = validateCovarianceMatrix(S1, n1);
  const v2 = validateCovarianceMatrix(S2, n2);
  if (!v1.valid || !v2.valid || n1 !== n2) {
    return deepFreeze({
      valid: false,
      reason: 'SPD_COVARIANCE_REQUIRED',
      s1_validation: v1,
      s2_validation: v2,
      distance: null,
    });
  }
  const { result: sqrt1 } = spdMatrixFunction(S1, (lam) => Math.sqrt(lam));
  const M = matMul(matMul(sqrt1, S2), sqrt1);
  const n = M.length;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const avg = 0.5 * (M[i][j] + M[j][i]);
      M[i][j] = avg;
      M[j][i] = avg;
    }
  }
  const eig = symmetricJacobiEigen(M);
  const crossTrace = eig.eigenvalues.reduce((acc, lam) => acc + Math.sqrt(Math.max(lam, 0)), 0);
  const bwSq = Math.max(0, matTrace(S1) + matTrace(S2) - 2 * crossTrace);
  return deepFreeze({
    valid: true,
    metric: 'BURES_WASSERSTEIN',
    distance: round6(Math.sqrt(bwSq)),
    fidelity_trace: round6(crossTrace),
    converged: eig.converged,
  });
}

/**
 * Gaussian Reverse Water-Filling Rate-Distortion (Section X).
 * Given covariance eigenvalues lambda_i > 0 and either unweighted distortion budget D
 * or weighted importance w_i (minimizing sum w_i D_i <= D_weighted).
 */
export function computeGaussianRateDistortion({ eigenvalues, targetDistortion, weights = null }) {
  const lams = eigenvalues.map(Number);
  if (!lams.length || lams.some((l) => !(l > 0))) {
    throw new Error('RATE_DISTORTION_REQUIRES_POSITIVE_EIGENVALUES');
  }
  const w = weights ? weights.map(Number) : lams.map(() => 1);
  if (w.length !== lams.length || w.some((x) => !(x > 0))) {
    throw new Error('RATE_DISTORTION_WEIGHTS_MUST_BE_POSITIVE');
  }
  const maxDist = lams.reduce((acc, l, i) => acc + w[i] * l, 0);
  if (targetDistortion >= maxDist) {
    return deepFreeze({
      rate_bits: 0,
      water_level_theta: Math.max(...lams.map((l, i) => w[i] * l)),
      per_coordinate_distortion: lams.map(round6),
      per_coordinate_rate_bits: lams.map(() => 0),
      weighted_distortion: round6(maxDist),
      dropped_coordinates: lams.map((_, i) => i),
    });
  }
  // Bisection on water level theta where D_i(theta) = min(lambda_i, theta / w_i)
  let lo = 0;
  let hi = Math.max(...lams.map((l, i) => w[i] * l));
  for (let iter = 0; iter < 120; iter += 1) {
    const mid = 0.5 * (lo + hi);
    const totalD = lams.reduce((acc, l, i) => acc + w[i] * Math.min(l, mid / w[i]), 0);
    if (totalD > targetDistortion) hi = mid;
    else lo = mid;
  }
  const theta = 0.5 * (lo + hi);
  const perCoordD = lams.map((l, i) => Math.min(l, theta / w[i]));
  const perCoordR = lams.map((l, i) => (perCoordD[i] < l ? 0.5 * Math.log2(l / perCoordD[i]) : 0));
  const totalRate = perCoordR.reduce((a, b) => a + b, 0);
  const dropped = lams.map((l, i) => (perCoordD[i] >= l - 1e-9 ? i : -1)).filter((idx) => idx >= 0);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.gaussian-rate-distortion/v1`,
    rate_bits: round6(totalRate),
    water_level_theta: round6(theta),
    per_coordinate_distortion: perCoordD.map(round6),
    per_coordinate_rate_bits: perCoordR.map(round6),
    per_coordinate_retained_variance_fraction: lams.map((l, i) => round6(1 - perCoordD[i] / l)),
    weighted_distortion: round6(perCoordD.reduce((acc, d, i) => acc + w[i] * d, 0)),
    dropped_coordinates: dropped,
  });
}

/**
 * Metric-Dependent Visibility & Anisotropic Failure Experiment (Section X):
 * Demonstrates explicitly that an aggregate variance/MSE score (>95%) can
 * completely conceal catastrophic failure (0% recovery!) on a low-variance
 * protected coordinate — and contrasts unrestricted optimization against
 * weighted distortion & hard preservation constraints.
 */
export function runAnisotropicVisibilityExperiment() {
  // 4-coordinate source with high-variance dominant modes (10, 8, 5) and low-variance protected coordinate #3 (0.5)
  const eigenvalues = [10.0, 8.0, 5.0, 0.5];
  const protectedIndex = 3;
  const totalVar = eigenvalues.reduce((a, b) => a + b, 0); // 23.5

  // Rank-3 projection dropping the protected coordinate completely:
  // Aggregate variance preserved = 23.0 / 23.5 = 97.87%! Yet protected coordinate fidelity = 0.00%!
  const aggregatePreservedUnconstrained = (totalVar - eigenvalues[protectedIndex]) / totalVar;

  // Compare unweighted vs protected-weighted rate-distortion at the same bit budget (rate ~ 3.5 bits)
  const rdUnweighted = computeGaussianRateDistortion({
    eigenvalues,
    targetDistortion: 2.0, // theta ~ 0.5 -> coordinate 3 gets 100% distortion (dropped!)
  });
  const rdWeighted = computeGaussianRateDistortion({
    eigenvalues,
    targetDistortion: 2.0,
    weights: [1, 1, 1, 50], // hard-weighted protection on coordinate 3
  });

  // Also audit linear operator dropping protected coordinate via Aperture v3.3-alpha
  const M_unprotected = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ];
  const M_protected = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 0.25],
  ];
  const apertureUnprotected = auditTypedEpistemicDeficit({
    current_operator: M_unprotected,
    uncertainty_status: 'VALID_DECLARED',
    covariance_space: 'NONE',
  });
  const apertureProtected = auditTypedEpistemicDeficit({
    current_operator: M_protected,
    uncertainty_status: 'VALID_DECLARED',
    covariance_space: 'NONE',
  });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.anisotropic-visibility-experiment/v1`,
    source_eigenvalues: eigenvalues,
    protected_coordinate_index: protectedIndex,
    unconstrained_projection: {
      aggregate_variance_retained: round6(aggregatePreservedUnconstrained),
      protected_coordinate_retained: 0,
      aggregate_conceals_catastrophic_failure: aggregatePreservedUnconstrained > 0.95 && true,
    },
    rate_distortion_comparison: {
      unweighted: rdUnweighted,
      protected_weighted: rdWeighted,
      unweighted_drops_protected: rdUnweighted.dropped_coordinates.includes(protectedIndex),
      weighted_preserves_protected: rdWeighted.per_coordinate_retained_variance_fraction[protectedIndex] > 0.85,
    },
    aperture_v33_audits: {
      unprotected_deficit_class: apertureUnprotected.deficit_class,
      protected_deficit_class: apertureProtected.deficit_class,
      unprotected_spectrum: analyzeOperatorSpectrum(M_unprotected),
      protected_spectrum: analyzeOperatorSpectrum(M_protected),
    },
  });
}

/**
 * Geometric Singularity vs Physical/Information Loss Experiment (Section X):
 * Explicitly refutes the erroneous claim that covariance contraction automatically
 * entails information erasure by contrasting:
 *  Class A: Invertible anisotropic contraction A_c = diag(1, 1e-3)
 *           - det(A_c) = 1e-3 != 0, covariance shrinks by 1e-6, exact inverse recovers X with 0 error
 *           - Under finite quantization (step q=1e-2), finite-precision error explodes by 1/delta
 *  Class B: Genuinely lossy projection A_l = diag(1, 0)
 *           - rank=1, nullity=1, non-trivial kernel (0, 1), genuine logical irreversibility & entropy loss!
 */
export function runContractionVsErasureExperiment() {
  const delta = 1e-3;
  const A_contract = [[1, 0], [0, delta]];
  const A_lossy = [[1, 0], [0, 0]];
  const Sigma_X = [[1, 0], [0, 1]];
  const Sigma_Y_contract = matMul(matMul(A_contract, Sigma_X), matTranspose(A_contract));
  const Sigma_Y_lossy = matMul(matMul(A_lossy, Sigma_X), matTranspose(A_lossy));

  // Exact noiseless inversion test over 4 distinct points in R^2
  const testPoints = [[2, 3], [2, -5], [-1, 4], [0, 7]];
  const maxExactErrorContract = Math.max(...testPoints.map(([x1, x2]) => {
    const y1 = x1;
    const y2 = delta * x2;
    const x1Hat = y1;
    const x2Hat = y2 / delta;
    return Math.hypot(x1 - x1Hat, x2 - x2Hat);
  }));

  // Finite-precision quantization test (rounding observations to step q = 1e-2)
  const quantStep = 1e-2;
  const quant = (v) => Math.round(v / quantStep) * quantStep;
  const maxQuantErrorContract = Math.max(...testPoints.map(([x1, x2]) => {
    const y1q = quant(x1);
    const y2q = quant(delta * x2);
    const x1Hat = y1q;
    const x2Hat = y2q / delta;
    return Math.hypot(x1 - x1Hat, x2 - x2Hat);
  }));

  // Lossy projection test: [2, 3] and [2, -5] map to IDENTICAL y = [2, 0]!
  const lossyCollision = (
    A_lossy[0][0] * 2 + A_lossy[0][1] * 3 === A_lossy[0][0] * 2 + A_lossy[0][1] * (-5)
    && A_lossy[1][0] * 2 + A_lossy[1][1] * 3 === A_lossy[1][0] * 2 + A_lossy[1][1] * (-5)
  );

  const specContract = analyzeOperatorSpectrum(A_contract);
  const specLossy = analyzeOperatorSpectrum(A_lossy);
  const bwDist = buresWassersteinDistance(Sigma_X, Sigma_Y_contract);
  const aiDist = affineInvariantCovarianceDistance(Sigma_X, Sigma_Y_contract);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.contraction-vs-erasure/v1`,
    class_A_invertible_contraction: {
      operator: A_contract,
      covariance_determinant_ratio: round6(delta * delta),
      algebraic_rank: specContract.algebraic_rank,
      nullity: specContract.remaining_nullity,
      condition_number: specContract.condition_number_full,
      exact_noiseless_max_reconstruction_error: maxExactErrorContract,
      logically_reversible: maxExactErrorContract < 1e-12,
      finite_precision_quantization_step: quantStep,
      finite_precision_max_error: round6(maxQuantErrorContract),
      bures_wasserstein_from_identity: bwDist.distance,
      affine_invariant_from_identity: aiDist.distance,
    },
    class_B_genuinely_lossy_projection: {
      operator: A_lossy,
      covariance_determinant_ratio: 0,
      algebraic_rank: specLossy.algebraic_rank,
      nullity: specLossy.remaining_nullity,
      distinct_inputs_collide_identically: lossyCollision,
      logically_reversible: false,
      covariance_spd_validation: validateCovarianceMatrix(Sigma_Y_lossy, 2),
    },
    contraction_does_not_entail_erasure_proven: maxExactErrorContract < 1e-12 && lossyCollision && maxQuantErrorContract > 1.0,
    distinction_statement: 'Invertible contraction preserves logical/Shannon information in exact arithmetic (0 exact error) while amplifying finite-precision quantization noise; genuine lossy projection creates a nontrivial kernel and irreversible information loss.',
  });
}
