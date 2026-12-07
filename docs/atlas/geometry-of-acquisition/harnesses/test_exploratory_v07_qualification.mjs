/**
 * Standalone Qualification Suite for exploratory_geometry_of_acquisition_v07.mjs
 * Exercises Sections I–III:
 *   - Untouched preservation of v0.1..v0.6 SHA-256 digests
 *   - CLAIM-02, CLAIM-03, CLAIM-04, CLAIM-05 unified five-stratum contract + 2D parametric sweep
 *   - GEO-01 exact algebraic/statistical geometry vs float64 numerical eclipse + honest naming
 *   - Stratum 4 deterministic-bound & probabilistic-prior continuity restoration
 *   - SEQ-01 nonnegative finite resource cost enforcement (and explicit signed-cost opt-in guard)
 *   - XC-03 regression preservation & 100% lossless typed math scalar round-trip verification
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EXPLORATORY_V07_SCHEMA,
  decodeMathScalar,
  verifyLosslessMathReceiptRoundTrip,
  evaluateClaimRelativeV7,
  analyzeInformationVsConditioningStepV7,
  searchSequentialTrajectoriesV7,
  evaluateRobustSelectionPoliciesV7
} from '../modules/exploratory_geometry_of_acquisition_v07.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = path.resolve(HERE, '..');
const sha256File = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

export function runExploratoryV07Qualification() {
  // 0. Verify all six predecessor editions v0.1..v0.6 remain byte-for-byte untouched
  const histExp = path.join(KIT_ROOT, 'historical/exploratory');
  assert.equal(sha256File(path.join(histExp, 'exploratory_lookahead_and_mosaic_targeting.mjs')), '59c70b27caafbf96602289d5116978c98b851c414660fd749a0229288ac37e1c');
  assert.equal(sha256File(path.join(histExp, 'exploratory_lookahead_claim_mosaic_v02.mjs')), '1937ddf99b1236f0f13f23896071650b0c9e5b2b67eb5930c30cf07fc98e2cbd');
  assert.equal(sha256File(path.join(histExp, 'exploratory_lookahead_claim_mosaic_v03.mjs')), '75cf045520ccd54c7b1db9a7dc68dd4fd839a8b8f9c89dbd72ee9034d1a52519');
  assert.equal(sha256File(path.join(histExp, 'exploratory_geometry_of_acquisition_v04.mjs')), '80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f');
  assert.equal(sha256File(path.join(histExp, 'exploratory_geometry_of_acquisition_v05.mjs')), '12118caf04d316e237d2d295aabeeea4c12519324d1a8ed5ceb5e1220cc49a13');
  assert.equal(sha256File(path.join(histExp, 'exploratory_geometry_of_acquisition_v06.mjs')), 'b8bacd582b667d215dda3456706ad1e690031fa70e3a403a3659280c0b672066');

  // =========================================================================
  // I. CLAIM-05 & Unified CLAIM-02..05 Family Qualification
  // =========================================================================
  // 1a. Exact CLAIM-05: M=[[1,0],[0,1e-13]], c=[1,5e-10], UNIT_ISOTROPIC
  const c5 = evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
  assert.equal(c5.stratum_1_exact_algebraic_Q.status, 'EXACTLY_ESTIMABLE_OVER_Q');
  assert.equal(c5.stratum_2_numerical_retention_and_truncation.small_coefficient_truncation_exposure_detected, true);
  assert.equal(c5.stratum_2_numerical_retention_and_truncation.relative_svd_float64.operator_numerical_truncation_detected, true);
  const c5s3 = c5.stratum_3_exact_claim_statistical_estimability;
  assert.equal(c5s3.status, 'PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE');
  assert.equal(c5s3.small_coefficient_variance_eclipse_detected, true);
  assert.equal(c5s3.practical_recovery_refused, true);
  assert.equal(c5s3.exact_algebraic_nullspace_component_norm, 0);
  assert.deepEqual(c5s3.exact_kkt_q_resolution.exact_blue_weights_Q, ['1', '5000']);
  assert.equal(c5s3.exact_kkt_q_resolution.exact_blue_variance_Q, '25000001');
  assert.equal(c5s3.exact_kkt_q_resolution.kkt_identity_verified, true);
  assert.ok(Math.abs(decodeMathScalar(c5s3.exact_claim_blue_std).jsValue - 5000.000099999998) < 1e-9);
  assert.equal(decodeMathScalar(c5s3.retained_subspace_projected_std).jsValue, 1);
  assert.equal(decodeMathScalar(c5s3.truncated_direction_variance_contribution).jsValue, 25000000);
  assert.equal(c5.stratum_5_substituted_or_truncated_estimator.substitution_mechanism, 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION');
  assert.equal(c5.stratum_5_substituted_or_truncated_estimator.unbounded_latent_worst_case_truncation_bias.kind, 'UNBOUNDED_POSITIVE_INFINITY');
  assert.equal(verifyLosslessMathReceiptRoundTrip(c5).ok, true);

  // 1b. CLAIM-05 under KKT budget refusal: MUST NOT promote projected SD=1 to exact-claim standing!
  const c5Budget = evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC', exact_q_kkt_max_dim: 2 });
  assert.equal(c5Budget.stratum_3_exact_claim_statistical_estimability.status, 'UNRESOLVED_EXACT_VARIANCE_UNDER_FLOAT64_TRUNCATION_BUDGET_REFUSAL');
  assert.equal(c5Budget.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std.kind, 'MISSING_UNDECLARED');
  assert.equal(c5Budget.stratum_3_exact_claim_statistical_estimability.projected_variance_cannot_acquire_exact_standing, true);
  assert.equal(c5Budget.stratum_3_exact_claim_statistical_estimability.practical_recovery_refused, true);
  assert.equal(decodeMathScalar(c5Budget.stratum_3_exact_claim_statistical_estimability.retained_subspace_projected_std).jsValue, 1);
  assert.equal(verifyLosslessMathReceiptRoundTrip(c5Budget).ok, true);

  // 1c. CLAIM-05 with Stratum 4 restored (deterministic latent bound B=100 & Gaussian prior tau2=4)
  const c5S4 = evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], {
    noise_model: 'UNIT_ISOTROPIC',
    nullspace_latent_l2_bound: 100,
    latent_bound_justification: 'Synthetic bounded state ||x|| <= 100',
    nullspace_prior_variance: 4,
    prior_justification: 'Synthetic zero-mean Gaussian prior var=4'
  });
  // Exact Stratum 3 remains UNCHANGED (exact BLUE SD = 5000.0001), while Stratum 4 cleanly bounds truncated estimator!
  assert.ok(Math.abs(decodeMathScalar(c5S4.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std).jsValue - 5000.000099999998) < 1e-9);
  assert.equal(c5S4.stratum_4_approximate_estimability.bounded_deterministic_latent_model.declared, true);
  assert.equal(c5S4.stratum_4_approximate_estimability.bounded_deterministic_latent_model.omitted_direction_class, 'FLOAT64_TRUNCATED_SINGULAR_DIRECTION');
  assert.equal(c5S4.stratum_4_approximate_estimability.bounded_deterministic_latent_model.cannot_substitute_for_exact_claim_guarantee, true);
  assert.ok(Math.abs(decodeMathScalar(c5S4.stratum_4_approximate_estimability.bounded_deterministic_latent_model.worst_case_omitted_bias).jsValue - 5e-8) < 1e-15);
  assert.equal(c5S4.stratum_4_approximate_estimability.probabilistic_prior_model.declared, true);
  assert.ok(Math.abs(decodeMathScalar(c5S4.stratum_4_approximate_estimability.probabilistic_prior_model.prior_omitted_variance_contribution).jsValue - 1e-18) < 1e-26);
  assert.ok(Math.abs(decodeMathScalar(c5S4.stratum_5_substituted_or_truncated_estimator.bounded_latent_truncation_bias_if_stratum4_declared).jsValue - 5e-8) < 1e-15);
  assert.equal(verifyLosslessMathReceiptRoundTrip(c5S4).ok, true);

  // 1d. Connected family controls: CLAIM-02, CLAIM-03 (13D sparse & 14D dense), CLAIM-04, and orthogonal-to-truncated control
  const c2 = evaluateClaimRelativeV7([[1, 0]], [1, 1e-12], { noise_model: 'UNIT_ISOTROPIC', nullspace_latent_l2_bound: 10, nullspace_prior_variance: 9 });
  assert.equal(c2.stratum_3_exact_claim_statistical_estimability.status, 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE');
  assert.equal(c2.stratum_4_approximate_estimability.bounded_deterministic_latent_model.omitted_direction_class, 'TRUE_ALGEBRAIC_NULLSPACE');
  assert.equal(c2.stratum_4_approximate_estimability.probabilistic_prior_model.declared, true);

  const M13 = [Array.from({ length: 13 }, (_, i) => (i === 0 ? 1 : 0))];
  const c13 = Array.from({ length: 13 }, (_, i) => (i === 0 ? 1 : (i === 12 ? 1e-12 : 0)));
  const r13 = evaluateClaimRelativeV7(M13, c13, { noise_model: 'UNIT_ISOTROPIC' });
  assert.equal(r13.stratum_3_exact_claim_statistical_estimability.status, 'UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE');

  const M14 = Array.from({ length: 14 }, (_, i) => Array.from({ length: 14 }, (_, j) => (i === j ? 1 : (j === (i + 1) % 14 ? 0.25 : 0))));
  const r14 = evaluateClaimRelativeV7(M14, Array.from({ length: 14 }, (_, i) => (i === 0 ? 1 : 0)), { noise_model: 'UNIT_ISOTROPIC' });
  assert.equal(r14.stratum_3_exact_claim_statistical_estimability.status, 'NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY');

  const c4 = evaluateClaimRelativeV7([[1, 0], [1, 1e-13]], [0, 1], { noise_model: 'UNIT_ISOTROPIC' });
  assert.equal(c4.stratum_3_exact_claim_statistical_estimability.exact_algebraic_nullspace_component_norm, 0);
  assert.equal(c4.stratum_3_exact_claim_statistical_estimability.exact_kkt_q_resolution.exact_blue_variance_Q, '200000000000000000000000000');
  assert.equal(c4.stratum_3_exact_claim_statistical_estimability.practical_recovery_refused, true);

  const cOrthTrunc = evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 0], { noise_model: 'UNIT_ISOTROPIC' });
  assert.equal(cOrthTrunc.stratum_3_exact_claim_statistical_estimability.status, 'EXACT_CLAIM_CERTIFIED_ORTHOGONAL_TO_FLOAT64_TRUNCATED_DIRECTION');
  assert.equal(decodeMathScalar(cOrthTrunc.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std).jsValue, 1);
  assert.equal(cOrthTrunc.stratum_3_exact_claim_statistical_estimability.practical_recovery_refused, false);
  assert.equal(cOrthTrunc.stratum_5_substituted_or_truncated_estimator.substitution_mechanism, 'OPERATOR_TRUNCATED_BUT_CLAIM_ORTHOGONAL_TO_DROPPED_DIRECTION');

  // 1e. 2D Parametric Sweep across observation strength sigma2 AND claim coefficient alpha (both sides of thresholds!)
  const sigmaGrid = [1e-13, 1e-12, 1e-11, 1e-6, 1];
  const alphaGrid = [0, 1e-14, 1e-13, 5e-10, 1e-9, 1e-8, 1];
  const sweepCells = [];
  for (const s2 of sigmaGrid) {
    for (const alpha of alphaGrid) {
      const ev = evaluateClaimRelativeV7([[1, 0], [0, s2]], [1, alpha], { noise_model: 'UNIT_ISOTROPIC' });
      const trueSd = Math.sqrt(1 + (alpha / s2) ** 2);
      const repSd = decodeMathScalar(ev.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_std).jsValue;
      const relErr = Math.abs(repSd - trueSd) / Math.max(1e-12, trueSd);
      assert.ok(relErr < 1e-9, `Parametric sweep SD mismatch at s2=${s2}, alpha=${alpha}: rep=${repSd} vs true=${trueSd}`);
      // If alpha > 0 and s2 <= 2e-12 (SVD truncated), MUST NEVER report NONE_EXACT_CLAIM_RETAINED!
      if (alpha > 0 && s2 <= 2e-12) {
        assert.equal(ev.stratum_5_substituted_or_truncated_estimator.substitution_mechanism, 'DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION');
      }
      sweepCells.push({
        sigma2: s2,
        alpha,
        exact_sd_verified: Number(repSd.toPrecision(10)),
        projected_sd: Number(decodeMathScalar(ev.stratum_3_exact_claim_statistical_estimability.retained_subspace_projected_std).jsValue.toPrecision(10)),
        operator_truncated: ev.stratum_2_numerical_retention_and_truncation.relative_svd_float64.operator_numerical_truncation_detected,
        within_rel_tol: ev.stratum_2_numerical_retention_and_truncation.relative_svd_float64.within_retention_tolerance,
        stratum_3_status: ev.stratum_3_exact_claim_statistical_estimability.status,
        practical_refused: ev.stratum_3_exact_claim_statistical_estimability.practical_recovery_refused
      });
    }
  }

  // =========================================================================
  // II. GEO-01 Dual-Geometry Acquisition Conservation Qualification
  // =========================================================================
  const geo01 = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [1e13, 0], null);
  const gExactAfter = geo01.exact_algebraic_and_statistical_geometry_Q.after;
  const gFloatAfter = geo01.numerical_float64_retained_geometry.after;
  assert.equal(gExactAfter.status, 'EXACT_Q_FULL_RANK_FINITE_VARIANCE');
  assert.equal(gExactAfter.rank_Q, 2);
  assert.equal(gExactAfter.nullity_Q, 0);
  assert.equal(gExactAfter.residual_df_Q, 1);
  assert.equal(geo01.exact_algebraic_and_statistical_geometry_Q.delta_rank_Q, 0);
  assert.equal(geo01.exact_algebraic_and_statistical_geometry_Q.delta_residual_df_Q, 1);
  assert.equal(geo01.exact_algebraic_and_statistical_geometry_Q.exact_rank_df_conservation_verified, true);
  assert.deepEqual(gExactAfter.exact_coordinate_variances_Q, ['1/100000000000000000000000001', '1']);
  assert.equal(gExactAfter.exact_total_blue_variance_Q, '100000000000000000000000002/100000000000000000000000001');
  assert.equal(gExactAfter.all_kkt_identities_verified, true);
  // Numerical float64 retained layer preserves the eclipse cleanly without manufacturing UNBOUNDED_POSITIVE_INFINITY!
  assert.equal(gFloatAfter.numerical_rank_float64, 1);
  assert.equal(gFloatAfter.numerical_nullity_float64, 1);
  assert.equal(gFloatAfter.numerical_residual_df_float64, 2);
  assert.equal(gFloatAfter.numerical_rank_eclipse_detected, true);
  assert.equal(gFloatAfter.full_state_float64_gls_mse_status, 'COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64');
  assert.equal(gFloatAfter.full_state_float64_gls_trace_mse.kind, 'MISSING_UNDECLARED');
  assert.ok(decodeMathScalar(gFloatAfter.retained_subspace_gls_trace_mse_float64).jsValue < 1e-25);
  assert.equal(geo01.numerical_float64_retained_geometry.numerical_truncation_distorted_rank_df_appearance, true);
  assert.equal(geo01.phenomena_flags.exact_gls_variance_strictly_decreased, true);
  assert.equal(geo01.phenomena_flags.numerical_eclipse_induced_on_step, true);
  assert.equal(verifyLosslessMathReceiptRoundTrip(geo01).ok, true);

  // GEO-01 budget refusal control & true algebraically unidentifiable control
  const geoBudget = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [1e13, 0], null, { exact_q_operator_max_dim: 1 });
  assert.equal(geoBudget.exact_algebraic_and_statistical_geometry_Q.after.status, 'COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED');
  assert.equal(geoBudget.exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_float.kind, 'MISSING_UNDECLARED');
  assert.equal(verifyLosslessMathReceiptRoundTrip(geoBudget).ok, true);

  const geoUnident = analyzeInformationVsConditioningStepV7([[1, 0]], [2, 0], null);
  assert.equal(geoUnident.exact_algebraic_and_statistical_geometry_Q.after.status, 'ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED');
  assert.equal(geoUnident.exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_float.kind, 'UNBOUNDED_POSITIVE_INFINITY');
  assert.equal(verifyLosslessMathReceiptRoundTrip(geoUnident).ok, true);

  // =========================================================================
  // III. SEQ-01 Bounded Resource Cost Contract & XC-03 Regression Guard
  // =========================================================================
  const seqNeg = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: -1 }], { horizon: 1, budget: 0 });
  assert.equal(seqNeg.pool_status, 'INVALID_RESOURCE_COST_CONTRACT');
  assert.equal(seqNeg.decision_status, 'REFUSE_INVALID_RESOURCE_COST_CONTRACT');
  assert.equal(seqNeg.qualified_full_rank_trajectory_found, false);
  assert.equal(seqNeg.non_scalar_pareto_frontier.length, 0);
  assert.equal(verifyLosslessMathReceiptRoundTrip(seqNeg).ok, true);

  const seqNaN = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: NaN }], { horizon: 1, budget: 5 });
  assert.equal(seqNaN.pool_status, 'INVALID_RESOURCE_COST_CONTRACT');
  assert.equal(verifyLosslessMathReceiptRoundTrip(seqNaN).ok, true);

  const seqNegBudget = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: 1 }], { horizon: 1, budget: -2 });
  assert.equal(seqNegBudget.pool_status, 'INVALID_RESOURCE_COST_CONTRACT');
  assert.equal(verifyLosslessMathReceiptRoundTrip(seqNegBudget).ok, true);

  const seqZeroOk = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'free_widen', probe: [0, 1], cost: 0 }], { horizon: 1, budget: 0 });
  assert.equal(seqZeroOk.pool_status, 'QUALIFIED_FULL_RANK_CANDIDATE');
  assert.equal(seqZeroOk.non_scalar_pareto_frontier[0].total_cost, 0);
  assert.equal(verifyLosslessMathReceiptRoundTrip(seqZeroOk).ok, true);

  const seqSignedNoJust = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: -1 }], {
    horizon: 1, budget: 0, resource_cost_model: 'DECLARED_SIGNED_NET_COST'
  });
  assert.equal(seqSignedNoJust.pool_status, 'INVALID_RESOURCE_COST_CONTRACT');

  const seqSignedJust = searchSequentialTrajectoriesV7([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: -1 }], {
    horizon: 1, budget: 0,
    resource_cost_model: 'DECLARED_SIGNED_NET_COST',
    signed_cost_justification: 'Explicit research model testing net-credit observation rebate'
  });
  assert.equal(seqSignedJust.pool_status, 'QUALIFIED_FULL_RANK_CANDIDATE');
  assert.equal(seqSignedJust.non_scalar_pareto_frontier[0].total_cost, -1);
  assert.equal(verifyLosslessMathReceiptRoundTrip(seqSignedJust).ok, true);

  // XC-03 regression preservation on v0.7
  const xc3 = evaluateRobustSelectionPoliciesV7({ M0: [[1, 0]], candidateRows: [[2, 0]], candidateLabels: ['repeat'], rhoGrid: [0] });
  assert.equal(xc3.decision_status, 'REFUSE_EXHAUSTED_CANDIDATE_POOL');
  assert.equal(xc3.minimax_risk_pick, null);
  assert.equal(verifyLosslessMathReceiptRoundTrip(xc3).ok, true);

  const receipt = {
    schema: 'td613.acquisition-geometry.v07-qualification-receipt/v1',
    module_schema: EXPLORATORY_V07_SCHEMA,
    module_sha256: sha256File(path.join(KIT_ROOT, 'modules/exploratory_geometry_of_acquisition_v07.mjs')),
    qualified_at: new Date().toISOString(),
    overall_pass: true,
    preserved_v01_to_v06_untouched: true,
    authority: { exploratory_only: true, empirical_replication_credit: 0, promotion_authority: false, human_closure_required: true },
    claim_05_verified: {
      stratum_3_status: c5s3.status,
      exact_blue_weights_Q: c5s3.exact_kkt_q_resolution.exact_blue_weights_Q,
      exact_blue_variance_Q: c5s3.exact_kkt_q_resolution.exact_blue_variance_Q,
      exact_claim_blue_std: c5s3.exact_claim_blue_std,
      retained_subspace_projected_std: c5s3.retained_subspace_projected_std,
      truncated_direction_variance_contribution: c5s3.truncated_direction_variance_contribution,
      practical_recovery_refused: c5s3.practical_recovery_refused,
      stratum_5_mechanism: c5.stratum_5_substituted_or_truncated_estimator.substitution_mechanism,
      budget_refusal_status: c5Budget.stratum_3_exact_claim_statistical_estimability.status,
      stratum_4_restored_bounded_bias: c5S4.stratum_4_approximate_estimability.bounded_deterministic_latent_model.worst_case_omitted_bias,
      parametric_sweep_cells_verified: sweepCells.length,
      parametric_sweep_summary: sweepCells
    },
    geo_01_verified: {
      exact_rank_Q: gExactAfter.rank_Q,
      exact_nullity_Q: gExactAfter.nullity_Q,
      exact_residual_df_Q: gExactAfter.residual_df_Q,
      exact_rank_df_conservation_verified: geo01.exact_algebraic_and_statistical_geometry_Q.exact_rank_df_conservation_verified,
      exact_total_blue_variance_Q: gExactAfter.exact_total_blue_variance_Q,
      float64_numerical_rank: gFloatAfter.numerical_rank_float64,
      float64_full_state_status: gFloatAfter.full_state_float64_gls_mse_status,
      truncation_distorted_rank_df_appearance: geo01.numerical_float64_retained_geometry.numerical_truncation_distorted_rank_df_appearance
    },
    interface_continuity_verified: {
      stratum_4_restored_on_algebraic_and_truncated: true,
      seq_01_negative_cost_refused: seqNeg.decision_status,
      seq_01_zero_cost_allowed: seqZeroOk.pool_status,
      seq_01_explicit_signed_cost_opt_in_verified: seqSignedJust.pool_status,
      xc_03_regression_preserved: xc3.decision_status
    }
  };

  const rt = verifyLosslessMathReceiptRoundTrip(receipt);
  assert.equal(rt.ok, true, `Lossless round-trip failed: ${rt.reason}`);
  receipt.lossless_math_scalar_roundtrip_verified = rt.ok;
  receipt.lossless_math_scalar_count = rt.checked_scalars;
  return receipt;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const receipt = runExploratoryV07Qualification();
  fs.writeFileSync(path.join(KIT_ROOT, 'receipts/receipt_v07_qualification.json'), JSON.stringify(receipt, null, 2), 'utf8');
  console.log(JSON.stringify({
    overall_pass: receipt.overall_pass,
    preserved_v01_to_v06_untouched: receipt.preserved_v01_to_v06_untouched,
    sweep_cells_verified: receipt.claim_05_verified.parametric_sweep_cells_verified,
    claim_05_status: receipt.claim_05_verified.stratum_3_status,
    claim_05_exact_var_Q: receipt.claim_05_verified.exact_blue_variance_Q,
    geo_01_exact_var_Q: receipt.geo_01_verified.exact_total_blue_variance_Q,
    geo_01_float64_status: receipt.geo_01_verified.float64_full_state_status,
    seq_01_refused: receipt.interface_continuity_verified.seq_01_negative_cost_refused,
    lossless_ok: receipt.lossless_math_scalar_roundtrip_verified,
    lossless_scalars: receipt.lossless_math_scalar_count
  }, null, 2));
}
