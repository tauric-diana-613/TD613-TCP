/**
 * @fileoverview TD613 Chamber VI · Cellular-Sheaf Section Disagreement (delta^0 x != 0)
 * vs. True Cohomological Obstruction (H^1 != 0), Decoupled Estimation/Examination Split
 * (GLUING_X_ROBUST_ESTIMATOR: W_est != W_exam), and Relational Domain Mosaics
 * (`SWR-17`, `SWR-18`, `SWR-19` · closes `PA-07` Information Dome gap & `HP-B.3`).
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

export const CELLULAR_SHEAF_GLUING_SCHEMA = 'td613.information-dome.cellular-sheaf-gluing/v1';

export const AIA_POSTURES = Object.freeze([
  'EXPERIENTIAL',
  'CUSTODIAL',
  'AUDIT',
  'IMPLEMENTATION',
]);

export const AIA_TEN_INVARIANT_KEYS = Object.freeze([
  'provenance',
  'missingness',
  'contradictions',
  'causal_structure',
  'claim_ceiling',
  'station_ownership',
  'authorized_actions',
  'local_section_boundaries',
  'source_status',
  'observation_status',
]);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/**
 * Chamber VI (SWR-17 · HP-B.3 Strict Algebraic-Topology Separation):
 * Evaluates 4-posture AIA cellular sheaf sections over the 10 INVARIANT_KEYS and
 * explicitly separates:
 *   - Generic local section disagreement on untwisted stars/trees:
 *       NON_GLOBAL_SECTION_COBOUNDARY_MISMATCH (delta^0 x != 0, x notin H^0, [delta^0 x] = 0 in H^1, h1_nontrivial: false)
 *   - True cohomological obstruction on declared cycles/measurement 1-cochains c notin im(delta^0):
 *       NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION ([c] != 0 in H^1(X; F) = Z^1 / B^1, h1_nontrivial: true)
 */
export function evaluateAiaCellularSheafCohomology({
  postureSections = {},
  cochainComplex = null,
  informationDomeMetadata = {},
} = {}) {
  const missingPostures = AIA_POSTURES.filter((p) => !postureSections[p] || typeof postureSections[p] !== 'object');
  const invariantMismatches = [];

  for (const key of AIA_TEN_INVARIANT_KEYS) {
    const vals = new Map();
    for (const posture of AIA_POSTURES) {
      if (!postureSections[posture]) continue;
      const serialized = JSON.stringify(postureSections[posture][key] ?? null);
      if (!vals.has(serialized)) vals.set(serialized, []);
      vals.get(serialized).push(posture);
    }
    if (vals.size > 1) {
      invariantMismatches.push({
        invariant_key: key,
        distinct_local_sections: vals.size,
        posture_groups: [...vals.entries()].map(([valueJson, postures]) => ({
          value: JSON.parse(valueJson),
          postures,
        })),
      });
    }
  }

  // Evaluate declared 1-cochain cycle holonomy / cokernel parity if supplied
  // For a cycle e_0..e_{k-1} with restriction multipliers w_i and edge measurements c_i:
  //   - Exact coboundary if c = delta^0_w x (path-transport weighted sum === 0 & prod w_i === 1)
  //   - Non-trivial H^1 class if c notin im(delta^0_w) (weighted residual != 0 or twisted holonomy != 1)
  let h1Nontrivial = false;
  let cycleResidual = 0;
  let weightedCycleResidual = 0;
  let twistedHolonomyProduct = 1;
  let complexKind = 'UNTWISTED_4_POSTURE_STAR';

  if (cochainComplex && typeof cochainComplex === 'object') {
    complexKind = String(cochainComplex.kind || 'DECLARED_CYCLE_SHEAF_COMPLEX');
    const rawEdges = Array.isArray(cochainComplex.edge_1_cochain) ? cochainComplex.edge_1_cochain : [];
    const rawSigns = Array.isArray(cochainComplex.cycle_signs) ? cochainComplex.cycle_signs : null;
    const rawWeights = Array.isArray(cochainComplex.cycle_holonomy_weights) ? cochainComplex.cycle_holonomy_weights : [];

    const toStrictFinite = (arr) => arr.map((v) => (v === null || v === undefined || v === '' ? NaN : Number(v)));
    const edgeMeasurements = toStrictFinite(rawEdges);
    const cycleSigns = rawSigns ? toStrictFinite(rawSigns) : edgeMeasurements.map(() => 1);
    const restrictionWeights = toStrictFinite(rawWeights);
    const tol = Number(cochainComplex.tolerance ?? 1e-12);

    const hasNonFinite = (
      !Number.isFinite(tol) || tol < 0
      || edgeMeasurements.some((v) => !Number.isFinite(v))
      || cycleSigns.some((v) => !Number.isFinite(v))
      || restrictionWeights.some((v) => !Number.isFinite(v) || Math.abs(v) === 0)
      || (rawSigns && edgeMeasurements.length > 0 && cycleSigns.length !== edgeMeasurements.length)
      || (restrictionWeights.length > 0 && edgeMeasurements.length > 0 && restrictionWeights.length !== edgeMeasurements.length)
    );

    if (hasNonFinite) {
      return deepFreeze({
        schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:aia-cohomology`,
        admitted: false,
        classification: 'INVALID_NON_FINITE_COCHAIN_INPUT',
        complex_kind: complexKind,
        coboundary_mismatch_delta0_nonzero: true,
        h1_nontrivial: true,
        cycle_residual: null,
        weighted_cycle_residual: null,
        twisted_holonomy_product: null,
        missing_postures: missingPostures,
        invariant_keys_checked: AIA_TEN_INVARIANT_KEYS,
        invariant_mismatches: invariantMismatches,
        seam_remains_visible: true,
        mismatch_is_global_verdict: false,
        forced_h0_smoothing_refused: true,
        information_dome_schema_fields: {
          hypothesis_ids: Array.isArray(informationDomeMetadata.hypothesis_ids) ? informationDomeMetadata.hypothesis_ids : [],
          next_action_ids: Array.isArray(informationDomeMetadata.next_action_ids) ? informationDomeMetadata.next_action_ids : [],
          chronology_millipoints: informationDomeMetadata.chronology_millipoints ?? null,
          source_style_linkage_millipoints: informationDomeMetadata.source_style_linkage_millipoints ?? null,
          kappa_eff_seam: informationDomeMetadata.kappa_eff_seam ?? null,
        },
        provenance_anchors: {
          atlas_ids: ['G-340'],
          comparators: ['SIGINT', 'GEOINT', 'RBAC', 'OSv2/Workshop'],
          afosr_cellular_sheaf_literature: ['Robert Ghrist', 'Jakob Hansen', 'Michael Robinson'],
        },
        evidence_stratum: 'ev_exact_formal',
        no_scalar_crown: true,
        human_closure_required: true,
      });
    }

    if (edgeMeasurements.length > 0) {
      cycleResidual = edgeMeasurements.reduce((acc, c, idx) => acc + c * (cycleSigns[idx] ?? 1), 0);
      if (restrictionWeights.length === edgeMeasurements.length) {
        weightedCycleResidual = 0;
        for (let i = 0; i < edgeMeasurements.length; i += 1) {
          let suffixProd = 1;
          for (let j = i + 1; j < restrictionWeights.length; j += 1) {
            suffixProd *= restrictionWeights[j];
          }
          weightedCycleResidual += (edgeMeasurements[i] * (cycleSigns[i] ?? 1)) * suffixProd;
        }
      } else {
        weightedCycleResidual = cycleResidual;
      }
    }
    if (restrictionWeights.length > 0) {
      twistedHolonomyProduct = restrictionWeights.reduce((acc, w) => acc * w, 1);
    }

    if (Math.abs(weightedCycleResidual) > tol || Math.abs(twistedHolonomyProduct - 1) > tol) {
      h1Nontrivial = true;
    }
  }

  const coboundaryMismatch = invariantMismatches.length > 0 || missingPostures.length > 0;
  let classification = 'GLOBAL_SECTION_H0_CONSISTENT';
  if (h1Nontrivial) {
    classification = 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION';
  } else if (coboundaryMismatch) {
    classification = 'NON_GLOBAL_SECTION_COBOUNDARY_MISMATCH';
  }

  return deepFreeze({
    schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:aia-cohomology`,
    admitted: true,
    classification,
    complex_kind: complexKind,
    coboundary_mismatch_delta0_nonzero: coboundaryMismatch,
    h1_nontrivial: h1Nontrivial,
    cycle_residual: Number(cycleResidual.toFixed(12)),
    weighted_cycle_residual: Number(weightedCycleResidual.toFixed(12)),
    twisted_holonomy_product: Number(twistedHolonomyProduct.toFixed(12)),
    missing_postures: missingPostures,
    invariant_keys_checked: AIA_TEN_INVARIANT_KEYS,
    invariant_mismatches: invariantMismatches,
    seam_remains_visible: true,
    mismatch_is_global_verdict: false,
    forced_h0_smoothing_refused: true,
    information_dome_schema_fields: {
      hypothesis_ids: Array.isArray(informationDomeMetadata.hypothesis_ids) ? informationDomeMetadata.hypothesis_ids : [],
      next_action_ids: Array.isArray(informationDomeMetadata.next_action_ids) ? informationDomeMetadata.next_action_ids : [],
      chronology_millipoints: informationDomeMetadata.chronology_millipoints ?? null,
      source_style_linkage_millipoints: informationDomeMetadata.source_style_linkage_millipoints ?? null,
      kappa_eff_seam: informationDomeMetadata.kappa_eff_seam ?? null,
    },
    provenance_anchors: {
      atlas_ids: ['G-340'],
      comparators: ['SIGINT', 'GEOINT', 'RBAC', 'OSv2/Workshop'],
      afosr_cellular_sheaf_literature: ['Robert Ghrist', 'Jakob Hansen', 'Michael Robinson'],
    },
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * Chamber VI (SWR-18 · GLUING_X_ROBUST_ESTIMATOR):
 * Exact witness on M = [[1,0],[0,1],[1,1]] (df = 1, where M = delta^0 and y notin im(M)
 * defines [y] != 0 in coker(M) ~= H^1):
 *   - Robust/Huber downweighting (assumed_v3 = 8 vs true v3 = 1) slashes estimation RMSE
 *     when sensor 3 has large spoofing bias delta, e.g. delta = 6 (RMSE: 2.1602 -> 1.4000,
 *     variance-calibrated witness with v1=v2=1, v3_true=1, v3_assumed=8).
 *   - Reusing W_rob for anomaly detection (r^T W_rob r) attenuates spoofing coboundary power
 *     by 70% (1.3333 -> 0.4000 at delta=2)!
 *   - Decoupled orthogonal residual-subspace parity projector U_perp = [-1, -1, 1] in col(M)^perp
 *     computes u = y3 - y1 - y2, preserving 100% invariant non-centrality delta^2 / (2 + v3_true).
 */
export function evaluateDecoupledEstimationAndExamination({
  y = [0, 0, 2],
  v1 = 1,
  v2 = 1,
  v3True = 1,
  assumedV3 = 8,
  spoofDelta = 2,
  v3Contaminated = 16,
} = {}) {
  // M = [[1,0],[0,1],[1,1]], W(w3) = diag(1/v1, 1/v2, 1/w3)
  const solveGls = (yVec, w3) => {
    const a1 = 1 / v1;
    const a2 = 1 / v2;
    const a3 = 1 / w3;
    // M^T W M = [[a1+a3, a3], [a3, a2+a3]]
    const m00 = a1 + a3;
    const m01 = a3;
    const m11 = a2 + a3;
    const det = m00 * m11 - m01 * m01;
    const b0 = a1 * yVec[0] + a3 * yVec[2];
    const b1 = a2 * yVec[1] + a3 * yVec[2];
    const x0 = (m11 * b0 - m01 * b1) / det;
    const x1 = (-m01 * b0 + m00 * b1) / det;
    const r = [yVec[0] - x0, yVec[1] - x1, yVec[2] - (x0 + x1)];
    const chiSq = a1 * r[0] * r[0] + a2 * r[1] * r[1] + a3 * r[2] * r[2];
    return { xHat: [x0, x1], residual: r, quadratic_form_rTWr: chiSq };
  };

  // Exact analytic RMSE under caller-supplied contaminated variance v3Contaminated (default 16:
  //   OLS: sqrt(42/9) = 2.1602469 -> Huber w3=8: sqrt(1.96) = 1.4000000).
  const rmseFromVar = (w3, v3Actual) => {
    const a1 = 1 / v1; const a2 = 1 / v2; const a3 = 1 / w3;
    const det = (a1 + a3) * (a2 + a3) - a3 * a3;
    const inv00 = (a2 + a3) / det;
    const inv01 = -a3 / det;
    const inv11 = (a1 + a3) / det;
    const G = [
      [inv00 * a1, inv01 * a2, (inv00 + inv01) * a3],
      [inv01 * a1, inv11 * a2, (inv01 + inv11) * a3],
    ];
    const vars = [v1, v2, v3Actual];
    let tr = 0;
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 3; j += 1) tr += G[i][j] * G[i][j] * vars[j];
    }
    return Math.sqrt(tr);
  };

  const rmseOlsUnderContamination = rmseFromVar(v3True, v3Contaminated); // 2.1602468995
  const rmseRobustUnderContamination = rmseFromVar(assumedV3, v3Contaminated); // 1.4000000000

  const olsExam = solveGls([0, 0, spoofDelta], v3True);
  const reusedWrobExam = solveGls([0, 0, spoofDelta], assumedV3);
  const powerAttenuationFraction = 1 - (reusedWrobExam.quadratic_form_rTWr / olsExam.quadratic_form_rTWr);

  // Decoupled orthogonal residual-subspace parity projector U_perp = [-1, -1, 1] in col(M)^perp
  // u = y3 - y1 - y2; Var(u | H0) = v1 + v2 + v3_true; invariant NCP = delta^2 / (v1 + v2 + v3_true)
  const parityContrastU = y[2] - y[0] - y[1];
  const parityVarianceTrue = v1 + v2 + v3True;
  const decoupledParityStat = (parityContrastU * parityContrastU) / parityVarianceTrue;
  const decoupledInvariantNcp = (spoofDelta * spoofDelta) / parityVarianceTrue;
  const wEst = solveGls(y, assumedV3);

  return deepFreeze({
    schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:gluing-x-robust-estimator`,
    design_matrix_M: [[1, 0], [0, 1], [1, 1]],
    degrees_of_freedom_df: 1,
    coboundary_interpretation: 'M acts as coboundary delta^0; y notin im(M) defines [y] != 0 in coker(M) ~= H^1.',
    w_estimation_contract: {
      assumed_v3: assumedV3,
      contaminated_v3_witness: v3Contaminated,
      x_hat_robust: wEst.xHat.map((v) => Number(v.toFixed(6))),
      rmse_ols_baseline: Number(rmseOlsUnderContamination.toFixed(4)),
      rmse_robust_downweighted: Number(rmseRobustUnderContamination.toFixed(4)),
      estimation_rmse_improved: rmseRobustUnderContamination < rmseOlsUnderContamination,
    },
    naive_reused_wrob_anomaly_failure: {
      spoof_delta: spoofDelta,
      ols_ncp_rTWolsr: Number(olsExam.quadratic_form_rTWr.toFixed(6)),
      reused_wrob_ncp_rTWrobr: Number(reusedWrobExam.quadratic_form_rTWr.toFixed(6)),
      power_attenuation_pct: Number((powerAttenuationFraction * 100).toFixed(2)),
      single_scalar_sensor_confidence_forbidden: true,
    },
    w_examination_decoupled_parity_contract: {
      orthogonal_projector_U_perp: [-1, -1, 1],
      parity_contrast_u: Number(parityContrastU.toFixed(6)),
      parity_variance_true: parityVarianceTrue,
      decoupled_parity_statistic: Number(decoupledParityStat.toFixed(6)),
      invariant_noncentrality_ncp: Number(decoupledInvariantNcp.toFixed(6)),
      attenuation_pct: 0,
      full_power_preserved: Math.abs(decoupledInvariantNcp - olsExam.quadratic_form_rTWr) < 1e-12,
    },
    identifiability_ceiling_nc26: {
      spark_M: 3,
      max_unconditionally_detectable_corrupted_sensors: 1,
      coherent_col_M_spoof_blind_at_f_ge: 2,
      required_external_defense_for_f_ge_2: 'SWR-22 Malkhi-Reiter Q3 strict 3-set fail-prone provenance quorum diversity',
    },
    evidence_stratum: 'ev_numerical_float64',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * NC-26a: Coherent Subspace Spoofing Audit Helper for M = [[1,0],[0,1],[1,1]] (`spark_M = 3`).
 * Explicitly checks whether an observed measurement shift `deltaY` lies in the undetectable
 * coherent column space `col(M)` (where f >= 2 sensors collude so U_perp . deltaY === 0)
 * and enforces an explicit Malkhi-Reiter Q3 quorum-diversity requirement whenever f >= 2!
 */
export function evaluateCoherentSubspaceSpoofingAudit({
  observedDeltaY = [5, 0, 5],
  corruptedSensorIndices = null,
  q3QuorumDiversityVerified = false,
  tolerance = 1e-9,
} = {}) {
  const dy = Array.isArray(observedDeltaY) && observedDeltaY.length === 3
    ? observedDeltaY.map(Number)
    : [0, 0, 0];
  const nonzeroCount = Array.isArray(corruptedSensorIndices)
    ? corruptedSensorIndices.length
    : dy.filter((v) => Math.abs(v) > tolerance).length;
  const parityU = dy[2] - dy[0] - dy[1];
  const normDy = Math.hypot(dy[0], dy[1], dy[2]);
  const liesInColM = normDy > tolerance && Math.abs(parityU) <= tolerance;
  const exceedsSparkBound = nonzeroCount >= 2;
  const q3Required = liesInColM || exceedsSparkBound;
  const disposition = !q3Required
    ? 'SINGLE_SENSOR_PARITY_DETECTABLE'
    : q3QuorumDiversityVerified
      ? 'COHERENT_SPOOF_BOUND_MITIGATED_BY_Q3_QUORUM'
      : 'HOLD_COHERENT_COL_M_SPOOF_REQUIRES_Q3_QUORUM_DIVERSITY';

  return deepFreeze({
    schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:coherent-subspace-spoof-audit`,
    spark_M: 3,
    max_unconditionally_detectable_corrupted_sensors: 1,
    observed_delta_y: dy,
    nonzero_corrupted_sensor_count: nonzeroCount,
    orthogonal_parity_u: Number(parityU.toFixed(9)),
    lies_in_undetectable_col_M: liesInColM,
    exceeds_single_sensor_parity_bound: exceedsSparkBound,
    q3_quorum_diversity_verified: Boolean(q3QuorumDiversityVerified),
    admitted: !q3Required || Boolean(q3QuorumDiversityVerified),
    disposition,
    law: 'Any coherent spoof vector delta_y = M * delta_x (f >= 2) has U_perp . delta_y = 0 identically; algebraic parity alone cannot detect f >= spark(M)-1 without external Q3 provenance diversity.',
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

/**
 * Chamber VI (SWR-19): Relational Mosaics Without Forced Global Consensus
 * (Hoke et al., Nature Materials 2026; Meng, Xu & Wu, arXiv:2608.30813).
 */
export function compileRelationalDomainMosaic({
  domains = [],
  seamEdges = [],
} = {}) {
  const validDomains = Array.isArray(domains) ? domains : [];
  const byId = new Map(validDomains.map((d) => [String(d.id), d]));
  const domainWallReceipts = (Array.isArray(seamEdges) ? seamEdges : []).map((edge, idx) => {
    const left = byId.get(String(edge.from));
    const right = byId.get(String(edge.to));
    const incompatibleSymmetry = Boolean(
      left && right && left.local_symmetry_class !== right.local_symmetry_class
    );
    return {
      seam_id: `domain_wall_${idx + 1}`,
      from_domain: String(edge.from),
      to_domain: String(edge.to),
      left_symmetry: left?.local_symmetry_class ?? 'UNKNOWN',
      right_symmetry: right?.local_symmetry_class ?? 'UNKNOWN',
      incompatible_local_symmetries: incompatibleSymmetry,
      domain_wall_active: incompatibleSymmetry,
      seam_remains_visible: true,
      forced_merge_refused: incompatibleSymmetry,
    };
  });

  return deepFreeze({
    schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:relational-domain-mosaic`,
    local_domain_count: validDomains.length,
    local_domains: validDomains.map((d) => ({
      id: String(d.id),
      local_symmetry_class: String(d.local_symmetry_class || 'LOCAL_COMMENSURATE'),
      local_invariant: d.local_invariant ?? null,
      valid_local_section: true,
    })),
    domain_wall_seam_receipts: domainWallReceipts,
    active_domain_wall_count: domainWallReceipts.filter((r) => r.domain_wall_active).length,
    forced_global_consensus: false,
    seam_remains_visible: true,
    literature_provenance: ['Hoke et al. Nature Materials 2026', 'Meng, Xu & Wu arXiv:2608.30813'],
    evidence_stratum: 'ev_synthetic_benchmark',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

function solveLinearSystemGrounded(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivot = r;
      }
    }
    if (!Number.isFinite(maxVal) || maxVal < 1e-14) {
      throw new Error('SINGULAR_GROUNDED_LAPLACIAN');
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const pv = M[col][col];
    for (let c = col; c <= n; c += 1) M[col][c] /= pv;
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const f = M[r][col];
      for (let c = col; c <= n; c += 1) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row) => row[n]);
}

function modPosInt(x, q) {
  const r = x % q;
  return r < 0 ? r + q : r;
}

function modInvInt(a, p) {
  let t = 0;
  let newT = 1;
  let r = p;
  let newR = modPosInt(a, p);
  while (newR !== 0) {
    const quot = Math.floor(r / newR);
    [t, newT] = [newT, t - quot * newT];
    [r, newR] = [newR, r - quot * newR];
  }
  if (r !== 1) throw new Error(`NOT_INVERTIBLE_MOD_${p}`);
  return modPosInt(t, p);
}

function matrixRankModPrime(M, p) {
  const m = M.length;
  const n = M[0].length;
  const A = M.map((row) => row.map((v) => modPosInt(Math.round(v), p)));
  let rank = 0;
  for (let col = 0; col < n && rank < m; col += 1) {
    let pivot = -1;
    for (let r = rank; r < m; r += 1) {
      if (A[r][col] !== 0) { pivot = r; break; }
    }
    if (pivot === -1) continue;
    [A[rank], A[pivot]] = [A[pivot], A[rank]];
    const inv = modInvInt(A[rank][col], p);
    for (let c = col; c < n; c += 1) A[rank][c] = modPosInt(A[rank][c] * inv, p);
    for (let r = 0; r < m; r += 1) {
      if (r === rank || A[r][col] === 0) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c += 1) A[r][c] = modPosInt(A[r][c] - factor * A[rank][c], p);
    }
    rank += 1;
  }
  return rank;
}

/**
 * Chamber VI · General C_m Cycle Grounded Graph-Laplacian Hodge Decomposition +
 * Exact F_q (default F_613) Coboundary Rank Jump (closes CAP-05 5-agent C_5 cycle wedge).
 */
export function evaluateGeneralCycleHodgeWedge({
  cycleLengthM = 5,
  edgeCochain = [0.6, 0.2, 0.9, 0.3, 0.5],
  integerCochainModQ = null,
  modulusQ = 613,
  tolerance = 1e-12,
} = {}) {
  const m = Number(cycleLengthM);
  const q = Number(modulusQ);
  const tol = Number(tolerance);
  const rawC = Array.isArray(edgeCochain) ? edgeCochain : [];
  const c = rawC.map((v) => (v === null || v === undefined || v === '' ? NaN : Number(v)));

  if (
    !Number.isInteger(m) || m < 3 || m > 64
    || !Number.isInteger(q) || q < 2
    || !Number.isFinite(tol) || tol <= 0
    || c.length !== m
    || c.some((v) => !Number.isFinite(v))
  ) {
    return deepFreeze({
      schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:general-cycle-hodge-wedge`,
      admitted: false,
      disposition: 'INVALID_NON_FINITE_COCHAIN_INPUT',
      cycle_length_m: m,
      h1_nontrivial: true,
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }

  const delta0 = Array.from({ length: m }, (_, k) => {
    const row = new Array(m).fill(0);
    row[k] = -1;
    row[(k + 1) % m] = 1;
    return row;
  });

  // Ground vertex 0 (x_0 = 0): D is m x (m - 1) full-column-rank incidence submatrix
  const D = delta0.map((row) => row.slice(1));
  const redDim = m - 1;
  const DtD = Array.from({ length: redDim }, (_, i) =>
    Array.from({ length: redDim }, (__, j) => D.reduce((acc, row) => acc + row[i] * row[j], 0)),
  );
  const Dtc = Array.from({ length: redDim }, (_, i) => D.reduce((acc, row, e) => acc + row[i] * c[e], 0));
  const xRed = solveLinearSystemGrounded(DtD, Dtc);
  const xFull = [0, ...xRed];
  const exactPart = delta0.map((row) => row.reduce((acc, v, i) => acc + v * xFull[i], 0));
  const harmPart = c.map((v, i) => v - exactPart[i]);
  const divHarm = Array.from({ length: m }, (_, v) =>
    delta0.reduce((acc, row, e) => acc + row[v] * harmPart[e], 0),
  );
  const orthNorm = Math.sqrt(divHarm.reduce((acc, v) => acc + v * v, 0));
  const holonomySum = c.reduce((acc, v) => acc + v, 0);
  const expectedHarmonicScalar = holonomySum / m;
  const harmDevFromMean = Math.sqrt(harmPart.reduce((acc, v) => acc + (v - expectedHarmonicScalar) ** 2, 0));

  const intVec = Array.isArray(integerCochainModQ) && integerCochainModQ.length === m
    ? integerCochainModQ.map((v) => Math.round(Number(v)))
    : c.map((v) => Math.round(v * 1000));
  if (intVec.some((v) => !Number.isFinite(v))) {
    return deepFreeze({
      schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:general-cycle-hodge-wedge`,
      admitted: false,
      disposition: 'INVALID_NON_FINITE_COCHAIN_INPUT',
      cycle_length_m: m,
      h1_nontrivial: true,
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }
  const holonomyModQ = modPosInt(intVec.reduce((acc, v) => acc + v, 0), q);
  const rankDelta0ModQ = matrixRankModPrime(delta0, q);
  const augModQ = delta0.map((row, idx) => [...row, intVec[idx]]);
  const rankAugmentedModQ = matrixRankModPrime(augModQ, q);
  const h1ObstructionGfq = rankAugmentedModQ > rankDelta0ModQ;
  const h1Real = Math.abs(holonomySum) > tol;

  return deepFreeze({
    schema: `${CELLULAR_SHEAF_GLUING_SCHEMA}:general-cycle-hodge-wedge`,
    admitted: true,
    disposition: (h1Real || h1ObstructionGfq)
      ? 'NON_TRIVIAL_H1_CYCLE_HODGE_WEDGE_DETECTED'
      : 'EXACT_COBOUNDARY_H0_CONSISTENT',
    cycle_length_m: m,
    modulus_q: q,
    cochain_holonomy_sum: Number(holonomySum.toFixed(12)),
    exact_coboundary_part: exactPart.map((v) => Number(v.toFixed(12))),
    harmonic_component: harmPart.map((v) => Number(v.toFixed(12))),
    hodge_orthogonality_residual_l2: orthNorm,
    harmonic_uniformity_residual_l2: harmDevFromMean,
    hodge_orthogonality_exact: orthNorm < tol && harmDevFromMean < tol,
    holonomy_mod_q: holonomyModQ,
    rank_delta0_mod_q: rankDelta0ModQ,
    rank_augmented_mod_q: rankAugmentedModQ,
    h1_obstruction_detected_gfq: h1ObstructionGfq,
    h1_nontrivial: h1Real || h1ObstructionGfq,
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
