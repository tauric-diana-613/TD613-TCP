/**
 * Independently reproduces all four v0.6 consolidation findings verbatim against the
 * byte-for-byte untouched exploratory_geometry_of_acquisition_v06.mjs module:
 *   1. CLAIM-05 (small-coefficient numerical eclipse)
 *   2. GEO-01 (analyzeInformationVsConditioningStepV6 float64 truncation vs exact operator geometry)
 *   3. Stratum 4 omission & SEQ-01 negative-cost admission under budget=0
 *   4. Section IV three relational-acquisition comparisons ([0,0], [0.9,0], [1,0]) under rho=0.9
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EXPLORATORY_V06_SCHEMA,
  decodeMathScalar,
  evaluateClaimRelativeV6,
  solveExactBlueVarianceQ,
  analyzeInformationVsConditioningStepV6,
  searchSequentialTrajectoriesV6
} from '../historical/exploratory/exploratory_geometry_of_acquisition_v06.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = path.resolve(HERE, '..');
const sha256File = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

export function runV06ConsolidationReproduction() {
  const histDir = path.join(KIT_ROOT, 'historical/exploratory');
  const digests = {
    v01: sha256File(path.join(histDir, 'exploratory_lookahead_and_mosaic_targeting.mjs')),
    v02: sha256File(path.join(histDir, 'exploratory_lookahead_claim_mosaic_v02.mjs')),
    v03: sha256File(path.join(histDir, 'exploratory_lookahead_claim_mosaic_v03.mjs')),
    v04: sha256File(path.join(histDir, 'exploratory_geometry_of_acquisition_v04.mjs')),
    v05: sha256File(path.join(histDir, 'exploratory_geometry_of_acquisition_v05.mjs')),
    v06: sha256File(path.join(histDir, 'exploratory_geometry_of_acquisition_v06.mjs'))
  };
  assert.equal(digests.v01, '59c70b27caafbf96602289d5116978c98b851c414660fd749a0229288ac37e1c');
  assert.equal(digests.v02, '1937ddf99b1236f0f13f23896071650b0c9e5b2b67eb5930c30cf07fc98e2cbd');
  assert.equal(digests.v03, '75cf045520ccd54c7b1db9a7dc68dd4fd839a8b8f9c89dbd72ee9034d1a52519');
  assert.equal(digests.v04, '80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f');
  assert.equal(digests.v05, '12118caf04d316e237d2d295aabeeea4c12519324d1a8ed5ceb5e1220cc49a13');
  assert.equal(digests.v06, 'b8bacd582b667d215dda3456706ad1e690031fa70e3a403a3659280c0b672066');

  // 1. CLAIM-05 reproduction on untouched v0.6
  const c5Out = evaluateClaimRelativeV6([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
  const c5Kkt = solveExactBlueVarianceQ([[1, 0], [0, 1e-13]], [1, 5e-10], null);
  assert.equal(c5Out.stratum_3_exact_claim_practical_estimability.status, 'PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED');
  assert.equal(decodeMathScalar(c5Out.stratum_3_exact_claim_practical_estimability.exact_claim_blue_std).jsValue, 1);
  assert.equal(c5Out.stratum_3_exact_claim_practical_estimability.practical_recovery_refused, false);
  assert.equal(c5Out.stratum_5_substituted_or_truncated_estimator.substitution_mechanism, 'NONE_EXACT_CLAIM_RETAINED');
  assert.deepEqual(c5Kkt.exact_blue_weights_Q, ['1', '5000']);
  assert.equal(c5Kkt.exact_blue_variance_Q, '25000001');
  assert.ok(Math.abs(c5Kkt.exact_blue_sd_float - 5000.000099999998) < 1e-9);
  assert.equal(c5Kkt.kkt_identity_verified, true);

  // 2. GEO-01 reproduction on untouched v0.6
  const geo01 = analyzeInformationVsConditioningStepV6([[1, 0], [0, 1]], [1e13, 0], null);
  assert.equal(geo01.after.rank, 1);
  assert.equal(geo01.after.nullity, 1);
  assert.equal(geo01.after.residual_df, 2);
  assert.equal(decodeMathScalar(geo01.after.kappa_eff).jsValue, 1);
  assert.equal(geo01.after.exact_gls_total_mse.kind, 'UNBOUNDED_POSITIVE_INFINITY');

  // 3a. Stratum 4 omission check on untouched v0.6
  const s4Check = evaluateClaimRelativeV6([[1, 0]], [1, 1e-3], {
    noise_model: 'UNIT_ISOTROPIC',
    nullspace_latent_l2_bound: 10,
    nullspace_prior_variance: 4
  });
  const stratum4OmittedInV06 = s4Check.stratum_4_approximate_estimability === undefined;
  assert.equal(stratum4OmittedInV06, true);

  // 3b. SEQ-01 negative-cost admission check on untouched v0.6
  const seq01 = searchSequentialTrajectoriesV6([[1, 0]], [{ id: 'widen', probe: [0, 1], cost: -1 }], { horizon: 1, budget: 0 });
  assert.equal(seq01.pool_status, 'QUALIFIED_FULL_RANK_CANDIDATE');
  assert.equal(seq01.qualified_full_rank_trajectory_found, true);
  assert.equal(seq01.non_scalar_pareto_frontier.length, 1);
  assert.equal(seq01.non_scalar_pareto_frontier[0].total_cost, -1);

  // 4. Section IV three relational-acquisition comparisons on untouched v0.6
  const covRel = [[1, 0, 0.9], [0, 1, 0], [0.9, 0, 1]];
  const rel00 = analyzeInformationVsConditioningStepV6([[1, 0], [0, 1]], [0, 0], covRel);
  const rel09 = analyzeInformationVsConditioningStepV6([[1, 0], [0, 1]], [0.9, 0], covRel);
  const rel10 = analyzeInformationVsConditioningStepV6([[1, 0], [0, 1]], [1, 0], covRel);
  assert.ok(Math.abs(rel00.fisher_loewner_update.delta_J_eigenvalues[0] - 4.2631578947) < 1e-6);
  assert.ok(Math.abs(decodeMathScalar(rel00.after.exact_gls_total_mse).jsValue - 1.19) < 1e-9);
  assert.ok(Math.abs(rel09.fisher_loewner_update.delta_J_eigenvalues[0] - 0) < 1e-9);
  assert.ok(Math.abs(decodeMathScalar(rel09.after.exact_gls_total_mse).jsValue - 2.0) < 1e-9);
  assert.ok(Math.abs(rel10.fisher_loewner_update.delta_J_eigenvalues[0] - 0.0526315789) < 1e-6);
  assert.ok(Math.abs(decodeMathScalar(rel10.after.exact_gls_total_mse).jsValue - 1.95) < 1e-9);

  return {
    schema: 'td613.acquisition-geometry.v06-consolidation-reproduction-receipt/v1',
    reproduced_at: new Date().toISOString(),
    module_under_audit_schema: EXPLORATORY_V06_SCHEMA,
    preserved_historical_digests: digests,
    all_v01_to_v06_digests_verified_untouched: true,
    CLAIM_05_reproduction_on_v06: {
      input: { M: [[1, 0], [0, 1e-13]], c: [1, 5e-10], noise_model: 'UNIT_ISOTROPIC' },
      high_level_v06_output: {
        stratum_1_status: c5Out.stratum_1_exact_algebraic_Q.status,
        stratum_2_status: c5Out.stratum_2_numerical_retention.status,
        stratum_3_status: c5Out.stratum_3_exact_claim_practical_estimability.status,
        reported_exact_claim_blue_std: c5Out.stratum_3_exact_claim_practical_estimability.exact_claim_blue_std,
        practical_recovery_refused: c5Out.stratum_3_exact_claim_practical_estimability.practical_recovery_refused,
        stratum_5_mechanism: c5Out.stratum_5_substituted_or_truncated_estimator.substitution_mechanism
      },
      direct_solveExactBlueVarianceQ_truth: c5Kkt,
      reproduces_claim_05_defect: true
    },
    GEO_01_reproduction_on_v06: {
      input: { M0: [[1, 0], [0, 1]], newRow: [1e13, 0], cov: null },
      v06_reported_after: geo01.after,
      exact_declared_truth: {
        exact_rank: 2,
        exact_nullity: 0,
        exact_residual_df: 1,
        exact_total_blue_variance_Q: '100000000000000000000000002/100000000000000000000000001',
        formula: '1 + 1/(1 + 10^26)'
      },
      reproduces_geo_01_defect: true
    },
    INTERFACE_CONTINUITY_reproduction_on_v06: {
      stratum_4_omitted_in_v06: stratum4OmittedInV06,
      SEQ_01_negative_cost_admitted_in_v06: {
        input: { M0: [[1, 0]], candidateSpecs: [{ id: 'widen', probe: [0, 1], cost: -1 }], horizon: 1, budget: 0 },
        v06_pool_status: seq01.pool_status,
        v06_promoted_cost: seq01.non_scalar_pareto_frontier[0].total_cost,
        reproduces_seq_01_defect: true
      }
    },
    SECTION_IV_relational_comparisons_on_v06: {
      row_0_0: { delta_J_eig_max: rel00.fisher_loewner_update.delta_J_eigenvalues[0], gls_mse: decodeMathScalar(rel00.after.exact_gls_total_mse).jsValue, residual_df: rel00.after.residual_df },
      row_09_0: { delta_J_eig_max: rel09.fisher_loewner_update.delta_J_eigenvalues[0], gls_mse: decodeMathScalar(rel09.after.exact_gls_total_mse).jsValue, residual_df: rel09.after.residual_df },
      row_1_0: { delta_J_eig_max: rel10.fisher_loewner_update.delta_J_eigenvalues[0], gls_mse: decodeMathScalar(rel10.after.exact_gls_total_mse).jsValue, residual_df: rel10.after.residual_df }
    }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const receipt = runV06ConsolidationReproduction();
  fs.writeFileSync(path.join(KIT_ROOT, 'receipts/receipt_v06_consolidation_reproduction.json'), JSON.stringify(receipt, null, 2), 'utf8');
  console.log(JSON.stringify({
    all_v01_to_v06_untouched: receipt.all_v01_to_v06_digests_verified_untouched,
    claim_05: receipt.CLAIM_05_reproduction_on_v06.reproduces_claim_05_defect,
    geo_01: receipt.GEO_01_reproduction_on_v06.reproduces_geo_01_defect,
    stratum_4_omitted: receipt.INTERFACE_CONTINUITY_reproduction_on_v06.stratum_4_omitted_in_v06,
    seq_01: receipt.INTERFACE_CONTINUITY_reproduction_on_v06.SEQ_01_negative_cost_admitted_in_v06.reproduces_seq_01_defect,
    relational_comparisons: receipt.SECTION_IV_relational_comparisons_on_v06
  }, null, 2));
}
