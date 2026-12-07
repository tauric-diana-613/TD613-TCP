/**
 * Section IV Constructive Mathematical Inquiry — Relational Acquisition & Objective-Relative Admissibility (v0.7)
 *
 * Examines:
 *   IV.A — Direct observation signal vs conditional innovation (a_tilde = a - M0^T Sigma_0^{-1} c),
 *          incremental Fisher information Delta J = (1/s) a_tilde a_tilde^T, exact estimation leverage h_eff,
 *          and row-anomaly model-examination non-centrality complementarity law:
 *            h_eff(a) + lambda_ncp(a; delta) / (delta^2 / s) === 1.
 *          Proves that the zero-innovation row [0.9, 0] yields Delta J = 0 (zero estimation gain for every claim)
 *          WHILE UNIQUELY MAXIMIZING unconfounded row-anomaly examination power (100% residual fraction, 5.2632 * delta^2)!
 *   IV.B — Claim-specific variance reduction across x1 vs x2 under correlated noise reference vs zero-innovation row.
 *   IV.C — Objective-Relative Candidate Admissibility across all five distinct acquisition objectives:
 *          FULL_STATE_RANK_COMPLETION, CLAIM_SPECIFIC_RESOLUTION, ESTIMATION_PRECISION_GAIN,
 *          MODEL_EXAMINATION_CAPACITY, and HIGHER_ORDER_RELATIONAL_ACCESS.
 *
 * Epistemic Firewall: Explicitly separates classical GLS / control-variate / leverage theory from
 * original TD613 architectural propositions, and enforces zero automatic correspondence between
 * synthetic observation covariance and literary/scholarly relationships.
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
  analyzeInformationVsConditioningStepV7,
  evaluateClaimRelativeV7,
  qualifyCandidatePoolByObjectiveV7
} from '../modules/exploratory_geometry_of_acquisition_v07.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = path.resolve(HERE, '..');
const sha256File = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

export function runSectionIVRelationalInquiry() {
  const M0 = [[1, 0], [0, 1]];
  const covRel = [[1, 0, 0.9], [0, 1, 0], [0.9, 0, 1]];

  // =========================================================================
  // IV.A — Parametric Sweep a = [alpha, 0] under rho_13 = 0.9 (Schur s = 0.19)
  // =========================================================================
  const alphas = [-1.0, 0.0, 0.5, 0.9, 1.0, 2.0];
  const sweep = alphas.map((alpha) => {
    const step = analyzeInformationVsConditioningStepV7(M0, [alpha, 0], covRel);
    const sch = step.schur_complement_innovation_and_examination;
    const ex = step.exact_algebraic_and_statistical_geometry_Q.after;
    assert.equal(sch.loewner_psd_update_verified, true);
    assert.equal(sch.complementarity_identity_h_plus_exam_equals_1_verified, true);
    assert.equal(step.exact_algebraic_and_statistical_geometry_Q.delta_residual_df_Q, 1);

    const claimX1 = evaluateClaimRelativeV7([...M0, [alpha, 0]], [1, 0], { observation_noise_covariance: covRel });
    const claimX2 = evaluateClaimRelativeV7([...M0, [alpha, 0]], [0, 1], { observation_noise_covariance: covRel });
    return {
      alpha,
      acquired_row: [alpha, 0],
      conditional_innovation_a_tilde: sch.conditional_innovation_vector_a_tilde,
      zero_innovation_row: sch.zero_innovation_row_detected,
      delta_J_eigenvalue_max: sch.delta_J_eigenvalues[0],
      exact_total_blue_variance_Q: ex.exact_total_blue_variance_Q,
      exact_total_blue_variance_float: ex.exact_total_blue_variance_float,
      claim_x1_exact_variance: claimX1.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_variance,
      claim_x2_exact_variance: claimX2.stratum_3_exact_claim_statistical_estimability.exact_claim_blue_variance,
      delta_residual_df_Q: step.exact_algebraic_and_statistical_geometry_Q.delta_residual_df_Q,
      estimation_leverage_h_eff: sch.estimation_leverage_h_eff,
      residual_examination_fraction_1_minus_h: sch.residual_examination_fraction_1_minus_h,
      row_anomaly_examination_ncp: sch.row_anomaly_examination_ncp_per_unit_delta_sq
    };
  });

  // Verify exact theoretical checkpoints
  const atNeg1 = sweep.find((r) => r.alpha === -1.0);
  const atZero = sweep.find((r) => r.alpha === 0.0);
  const at09 = sweep.find((r) => r.alpha === 0.9);
  const at10 = sweep.find((r) => r.alpha === 1.0);

  assert.equal(atZero.exact_total_blue_variance_Q, '119/100');
  assert.ok(Math.abs(atZero.delta_J_eigenvalue_max - 4.2631578947) < 1e-6);
  assert.ok(Math.abs(decodeMathScalar(atZero.estimation_leverage_h_eff).jsValue - 0.81) < 1e-9);
  assert.ok(Math.abs(decodeMathScalar(atZero.residual_examination_fraction_1_minus_h).jsValue - 0.19) < 1e-9);
  assert.ok(Math.abs(decodeMathScalar(atZero.row_anomaly_examination_ncp).jsValue - 1.0) < 1e-9);

  assert.equal(at09.zero_innovation_row, true);
  assert.equal(at09.delta_J_eigenvalue_max, 0);
  assert.equal(at09.exact_total_blue_variance_Q, '2');
  assert.equal(decodeMathScalar(at09.estimation_leverage_h_eff).jsValue, 0);
  assert.equal(decodeMathScalar(at09.residual_examination_fraction_1_minus_h).jsValue, 1);
  assert.ok(Math.abs(decodeMathScalar(at09.row_anomaly_examination_ncp).jsValue - (1 / 0.19)) < 1e-6);

  assert.equal(at10.exact_total_blue_variance_Q, '39/20');
  assert.ok(Math.abs(at10.delta_J_eigenvalue_max - 0.0526315789) < 1e-6);
  assert.ok(Math.abs(decodeMathScalar(at10.estimation_leverage_h_eff).jsValue - 0.05) < 1e-9);
  assert.ok(Math.abs(decodeMathScalar(at10.row_anomaly_examination_ncp).jsValue - 5.0) < 1e-6);

  assert.equal(atNeg1.exact_total_blue_variance_Q, '21/20');
  assert.ok(Math.abs(atNeg1.delta_J_eigenvalue_max - 19.0) < 1e-6);
  assert.ok(Math.abs(decodeMathScalar(atNeg1.estimation_leverage_h_eff).jsValue - 0.95) < 1e-9);

  // =========================================================================
  // IV.B — Objective-Relative Candidate Admissibility Across All Five Objectives
  // =========================================================================
  // 1 & 2. Full-State Rank Completion vs Claim-Specific Resolution on rank-1 M0 in R^3
  const M0_3d = [[1, 0, 0]];
  const cands3d = [[2, 0, 0], [0, 1, 0]];
  const labels3d = ['redundant_x1', 'resolve_x2_only'];
  const objFullRank = qualifyCandidatePoolByObjectiveV7(M0_3d, cands3d, {
    objective: 'FULL_STATE_RANK_COMPLETION', candidateLabels: labels3d
  });
  const objClaim = qualifyCandidatePoolByObjectiveV7(M0_3d, cands3d, {
    objective: 'CLAIM_SPECIFIC_RESOLUTION', candidateLabels: labels3d, claimVector: [0, 1, 0]
  });
  assert.equal(objFullRank.pool_status, 'PARTIAL_RANK_LIFT_ONLY');
  assert.equal(objFullRank.recommended_index, null);
  assert.equal(objClaim.pool_status, 'QUALIFIED_FOR_CLAIM_RESOLUTION');
  assert.equal(objClaim.recommended_label, 'resolve_x2_only');
  assert.equal(decodeMathScalar(objClaim.candidate_audits[1].exact_claim_blue_std).jsValue, 1);

  // 3 & 4. Estimation Precision Gain vs Model Examination Capacity on Amari's 3 rows ([0,0], [0.9,0], [1,0])
  const relRows = [[0, 0], [0.9, 0], [1, 0]];
  const relLabels = ['zero_signal_control_variate', 'zero_innovation_exam_pure', 'unit_repeat_signal'];
  const objPrecision = qualifyCandidatePoolByObjectiveV7(M0, relRows, {
    objective: 'ESTIMATION_PRECISION_GAIN', candidateLabels: relLabels, jointTrueCov: covRel
  });
  const objExamination = qualifyCandidatePoolByObjectiveV7(M0, relRows, {
    objective: 'MODEL_EXAMINATION_CAPACITY', candidateLabels: relLabels, jointTrueCov: covRel
  });
  assert.equal(objPrecision.pool_status, 'QUALIFIED_FOR_ESTIMATION_PRECISION_GAIN');
  assert.equal(objPrecision.recommended_label, 'zero_signal_control_variate');
  assert.equal(objPrecision.candidate_audits[1].admissible_for_objective, false); // [0.9,0] REJECTED for precision gain!
  assert.equal(objExamination.pool_status, 'QUALIFIED_FOR_MODEL_EXAMINATION_CAPACITY');
  assert.equal(objExamination.recommended_label, 'zero_innovation_exam_pure'); // [0.9,0] TOP-RANKED for model examination!

  // 5. Higher-Order Relational Access across two decoupled domains D1={0,1}, D2={2,3}
  const M0_mosaic = [[1, 0, 0, 0], [0, 0, 1, 0]];
  const objRelational = qualifyCandidatePoolByObjectiveV7(M0_mosaic, [[0, 1, 0, 0], [1, 0, -1, 0]], {
    objective: 'HIGHER_ORDER_RELATIONAL_ACCESS',
    candidateLabels: ['within_domain_D1', 'cross_domain_seam_D1_D2'],
    domains: [{ id: 'D1', cols: [0, 1] }, { id: 'D2', cols: [2, 3] }]
  });
  assert.equal(objRelational.pool_status, 'QUALIFIED_FOR_HIGHER_ORDER_RELATIONAL_ACCESS');
  assert.equal(objRelational.recommended_label, 'cross_domain_seam_D1_D2');
  assert.equal(objRelational.candidate_audits[0].admissible_for_objective, false);
  assert.equal(objRelational.candidate_audits[1].admissible_for_objective, true);

  const receipt = {
    schema: 'td613.acquisition-geometry.section-iv-relational-inquiry/v1',
    module_schema: EXPLORATORY_V07_SCHEMA,
    module_sha256: sha256File(path.join(KIT_ROOT, 'modules/exploratory_geometry_of_acquisition_v07.mjs')),
    executed_at: new Date().toISOString(),
    authority: {
      exploratory_only: true,
      empirical_replication_credit: 0,
      synthetic_covariance_corresponds_to_literary_relations: false,
      human_closure_required: true
    },
    epistemic_separation: {
      established_classical_mathematics: [
        'Gauss-Markov Schur-complement Fisher update Delta J = (1/s) a_tilde a_tilde^T under strictly SPD joint covariance',
        'Control-variate / auxiliary zero-signal correlated noise reduction (a = [0,0], corr = 0.9 => -81% Var(x1))',
        'GLS hat-matrix leverage h_eff and residual non-centrality complementarity h_eff + lambda_ncp/(delta^2/s) = 1'
      ],
      original_td613_architectural_propositions: [
        'Objective-relative candidate admissibility architecture (qualifyCandidatePoolByObjectiveV7) separating five distinct acquisition objectives rather than imposing a universal full-rank completion gate',
        'Explicit treatment of zero-innovation rows (a^T = c^T Sigma_0^{-1} M_0) as estimation-inert (Delta J = 0) yet uniquely optimal for unconfounded row-level model examination (100% residual fraction, ncp = delta^2 / s)'
      ]
    },
    section_IV_A_signal_innovation_examination_sweep: sweep,
    section_IV_B_objective_relative_admissibility: {
      full_state_rank_vs_claim_resolution: { full_state_rank: objFullRank, claim_resolution: objClaim },
      precision_gain_vs_model_examination: { precision_gain: objPrecision, model_examination: objExamination },
      higher_order_relational_access: objRelational
    }
  };

  const rt = verifyLosslessMathReceiptRoundTrip(receipt);
  assert.equal(rt.ok, true, `Lossless round-trip failed: ${rt.reason}`);
  receipt.lossless_math_scalar_roundtrip_verified = rt.ok;
  receipt.lossless_math_scalar_count = rt.checked_scalars;
  return receipt;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const receipt = runSectionIVRelationalInquiry();
  fs.writeFileSync(path.join(KIT_ROOT, 'receipts/receipt_section_iv_relational_inquiry.json'), JSON.stringify(receipt, null, 2), 'utf8');
  console.log(JSON.stringify({
    lossless_ok: receipt.lossless_math_scalar_roundtrip_verified,
    scalars: receipt.lossless_math_scalar_count,
    sweep_summary: receipt.section_IV_A_signal_innovation_examination_sweep.map((r) => ({
      alpha: r.alpha,
      a_tilde_1: r.conditional_innovation_a_tilde[0],
      delta_J: r.delta_J_eigenvalue_max,
      exact_var_Q: r.exact_total_blue_variance_Q,
      h_eff: decodeMathScalar(r.estimation_leverage_h_eff).jsValue,
      exam_frac: decodeMathScalar(r.residual_examination_fraction_1_minus_h).jsValue,
      ncp_per_delta2: decodeMathScalar(r.row_anomaly_examination_ncp).jsValue
    })),
    objective_recommendations: {
      full_rank_on_3d_partial: receipt.section_IV_B_objective_relative_admissibility.full_state_rank_vs_claim_resolution.full_state_rank.recommended_label,
      claim_resolution_on_3d_partial: receipt.section_IV_B_objective_relative_admissibility.full_state_rank_vs_claim_resolution.claim_resolution.recommended_label,
      precision_gain_on_rel: receipt.section_IV_B_objective_relative_admissibility.precision_gain_vs_model_examination.precision_gain.recommended_label,
      model_examination_on_rel: receipt.section_IV_B_objective_relative_admissibility.precision_gain_vs_model_examination.model_examination.recommended_label,
      higher_order_relational: receipt.section_IV_B_objective_relative_admissibility.higher_order_relational_access.recommended_label
    }
  }, null, 2));
}
