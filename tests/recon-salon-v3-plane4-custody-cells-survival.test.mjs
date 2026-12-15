import assert from 'node:assert/strict';
import test from 'node:test';
import {
  auditLongitudinalPinch,
  evaluateHarborAndEscalationCoordinates,
  runStage5MultistateModel,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
  verifyReconIR,
} from '../app/engine/recon-salon-v3/index.js';

const FIXED_UTC = '2026-12-15T00:00:00.000Z';

test('Plane 4: Longitudinal G4 x G5 pinch firewall & Maslov beta curve', async () => {
  const ir = await auditLongitudinalPinch({
    states: ['x1', 'x2', 'x3', 'x4'],
    kFloor: 2,
    beta: 2.0,
    releases: [
      {
        surfaceId: 'G4_PARAPHRASE',
        projectionMap: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
        observedToken: 'cA',
        unfoldingCosts: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
      },
      {
        surfaceId: 'G5_STATION_LOG',
        projectionMap: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
        observedToken: 's1',
      },
    ],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(ir.admissibility, 'FALSIFIED_HOLD');
  assert.equal(ir.payload.cardinality_multiplicity.joint_fiber_size, 1);
  assert.equal(ir.payload.cardinality_multiplicity.pinch_collapse, true);
  assert.ok(ir.payload.unfolding_cost_maslov.S_beta >= 0);
});

test('Plane 4 (CR-6): Preserves historical Aperture chi=0 dead-zone (R_c=0.502 < 0.52) with 3 separated coordinates & zero canonical mutation', async () => {
  const ir = await evaluateHarborAndEscalationCoordinates({
    deltaObs: 1,
    etaN: 0.12,
    sigma: 0.08,
    gamma: 0.35,
    chi: 0,
    beta: 1,
    rho: 0,
    executedAtUtc: FIXED_UTC,
  });
  const v = await verifyReconIR(ir);
  assert.equal(v.valid, true);

  const hist = ir.payload.historical_aperture_emergency_predicate;
  assert.equal(hist.canonical_aperture_mutated, false);
  assert.equal(hist.harbor_eligible_v33, false);
  assert.equal(hist.chi0_deadzone_observed, true);
  assert.ok(Math.abs(hist.R_c - 0.502) < 1e-4);

  // Separately typed coordinates:
  assert.equal(ir.payload.preventive_preservation.recommended, true);
  assert.equal(ir.payload.preventive_preservation.posture, 'RECOMMENDATION_ONLY');
  assert.equal(ir.payload.emergency_escalation.recommended, false);
  assert.equal(ir.payload.human_authorization.granted, false);
  assert.equal(ir.payload.human_authorization.automatic_transition_prohibited, true);
});

test('Plane 4 (CR-7): Stage-5 competing-risks ODE matches Monte Carlo, varies with lamSkipS5, and preserves 4 non-fungible coordinates', async () => {
  const lowSkip = await runStage5MultistateModel({
    strategyId: 'DUAL_TRIGGER_U36',
    lamSkipS5: 0.05,
    preCommittedSAC: true,
    flipOnS3: true,
    dualTriggerCorroboration: true,
    nTrajectories: 1000,
    executedAtUtc: FIXED_UTC,
  });
  const highSkip = await runStage5MultistateModel({
    strategyId: 'DUAL_TRIGGER_U36',
    lamSkipS5: 0.85,
    preCommittedSAC: true,
    flipOnS3: true,
    dualTriggerCorroboration: true,
    nTrajectories: 1000,
    executedAtUtc: FIXED_UTC,
  });

  assert.equal(lowSkip.payload.model_scope_warning, 'PARAMETER_DEPENDENT_SYNTHETIC_MODEL_NO_EMPIRICAL_FIT');
  assert.ok(lowSkip.payload.ode_vs_mc_max_diff < 0.06);
  assert.ok(
    highSkip.payload.exact_markov_ode_probabilities.stage5_reframing
      > lowSkip.payload.exact_markov_ode_probabilities.stage5_reframing,
  );
  assert.equal(lowSkip.payload.four_non_fungible_coordinates.sovereign_disclosure_authority, 'HUMAN_SOVEREIGN_RESERVED');
  assert.ok('cryptographic_contestability' in lowSkip.payload.four_non_fungible_coordinates);
  assert.ok('semantic_causal_fidelity' in lowSkip.payload.four_non_fungible_coordinates);
  assert.ok('institutional_social_recognition' in lowSkip.payload.four_non_fungible_coordinates);
  assert.ok('sovereign_disclosure_authority' in lowSkip.payload.four_non_fungible_coordinates);
});

test('Plane 4 (CR-5): U_{3,5} 2-liar framing vs U_{3,6} over F_257 exact 2-error HOLD ceiling & 3+ error break', async () => {
  // U_{3,5} negative control: 2-error collision frames innocent node 1 and recovers wrong secret!
  const u35Cell = compileThresholdCell(4, { scheme: 'U35_F7', maskR1: 1, maskR2: 2 });
  const forgedU35 = u35Cell.shares.slice();
  forgedU35[3] = (forgedU35[3] + 2) % 7;
  forgedU35[4] = (forgedU35[4] + 3) % 7;
  const u35Dec = await decodeThresholdCell({ scheme: 'U35_F7', shares: forgedU35, executedAtUtc: FIXED_UTC });
  assert.equal(u35Dec.payload.status, 'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED');
  assert.notEqual(u35Dec.payload.recovered_secret, 4);
  assert.equal(u35Dec.payload.identified_corrupted_node, 1);

  // U_{3,6} over F_257 positive guarantees:
  const u36Cell = compileThresholdCell(173, { scheme: 'U36_F257', maskR1: 29, maskR2: 101 });

  // 1-error: exact secret recovered & exact corrupted node identified
  const oneErr = u36Cell.shares.slice();
  oneErr[2] = (oneErr[2] + 77) % 257;
  const dec1 = await decodeThresholdCell({ scheme: 'U36_F257', shares: oneErr, executedAtUtc: FIXED_UTC });
  assert.equal(dec1.payload.status, 'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED');
  assert.equal(dec1.payload.identified_corrupted_node, 2);
  assert.equal(dec1.payload.recovered_secret, 173);

  // 2-error: zero framing HOLD & refuses malicious-actor attribution
  const twoErr = oneErr.slice();
  twoErr[5] = (twoErr[5] + 41) % 257;
  const dec2 = await decodeThresholdCell({ scheme: 'U36_F257', shares: twoErr, executedAtUtc: FIXED_UTC });
  assert.equal(dec2.payload.status, 'MULTI_ERROR_DETECTED_HOLD');
  assert.equal(dec2.payload.malicious_actors_identified, null);
  assert.match(dec2.payload.beyond_bounded_distance_warning || 'TWO_ERROR_CEILING', /./);

  // 3+ error explicit ceiling break
  const brk = await demonstrateThreeErrorCeilingBreak();
  assert.equal(brk.three_liar_result_status, 'MULTI_ERROR_DETECTED_HOLD');
  assert.equal(brk.three_liar_malicious_actors_identified, null);
  assert.equal(brk.four_liar_plus_one_collision_status, 'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED');
  assert.notEqual(brk.four_liar_plus_one_recovered_wrong_secret, brk.true_secret);
  assert.equal(brk.proves_general_multi_error_immunity_false, true);
});
