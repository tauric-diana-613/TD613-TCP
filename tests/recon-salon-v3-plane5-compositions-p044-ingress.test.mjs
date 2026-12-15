import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createReconIR,
  composeReconIR,
  verifyReconIR,
  encodeMathScalar,
  defaultHeldFirebreaks,
  RECON_PLANES,
  runIngressNoninterferenceSuite,
  ELIGIBLE_PRESENTATION_REGISTERS,
  runP044RegisterInvarianceAssay,
  runAllFivePlaneCompositions,
} from '../app/engine/recon-salon-v3/index.js';

const FIXED_UTC = '2026-12-15T00:00:00.000Z';

test('ReconIR substrate: enforces scientific non-amplification, R0_UNEARNED, 6/6 ATLAS-05, ATLAS-04 codec, and dual-digest tamper detection', async () => {
  const parent = await createReconIR({
    plane: RECON_PLANES.P3_TOMOGRAPHY,
    instrumentId: 'test.parent',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    atlas05Context: {
      edition_provenance: { test: true },
      epistemic_coordinates: { dim: 4 },
      covariance_and_nullity_state: { spd: true },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['LIN_0'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: { cond: encodeMathScalar(Infinity) },
    payload: { note: 'synthetic' },
    executedAtUtc: FIXED_UTC,
  });

  assert.equal(parent.epistemic_ceiling.empirical_open_world_credit, 'R0_UNEARNED');
  assert.equal(parent.math_scalars.cond.tag, 'UNBOUNDED_POSITIVE_INFINITY');

  // Scientific Non-Amplification: child CANNOT raise declaredCeiling above SYNTHETIC_CONTROLLED_MODEL
  await assert.rejects(
    () => composeReconIR({
      compositionId: 'ILLEGAL_AMPLIFICATION',
      parents: [parent],
      declaredCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
      payload: {},
      executedAtUtc: FIXED_UTC,
    }),
    /SCIENTIFIC_NON_AMPLIFICATION_VIOLATION/,
  );

  // Tampering fails dual-digest verification
  const tampered = structuredClone(parent);
  tampered.payload.note = 'mutated';
  const ver = await verifyReconIR(tampered);
  assert.equal(ver.valid, false);
});

test('Plane 5 (CR-8): T=20 repeated-observation ingress noninterference discriminates all 4 leaky designs from hardened batch intake with explicit finite-model disclaimer', async () => {
  const ir = await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 200, executedAtUtc: FIXED_UTC });
  const v = await verifyReconIR(ir);
  assert.equal(v.valid, true);
  assert.equal(ir.admissibility, 'ADMISSIBLE_WITHIN_CEILING');
  assert.equal(ir.payload.security_scope_disclaimer, 'FINITE_MODEL_NONINTERFERENCE_WITNESS_NOT_PRODUCTION_SECURITY_PROOF');

  const hardened = ir.payload.designs.find((d) => d.design_id === 'CONSTANT_SHAPE_PADDED_BATCHED');
  assert.ok(hardened);
  assert.equal(hardened.cumulative_T_round_mi_bits, 0);
  assert.equal(hardened.passes_finite_noninterference, true);

  const leaky = ir.payload.designs.filter((d) => d.design_id !== 'CONSTANT_SHAPE_PADDED_BATCHED');
  assert.equal(leaky.length, 4);
  assert.ok(leaky.every((d) => d.passes_finite_noninterference === false && d.cumulative_T_round_mi_bits > 0.1));
});

test('Plane 5 (P-044): 3-register metamorphic kernel & authority invariance, positive relational-ambiance control, and deliberate mutation rejection', async () => {
  assert.equal(ELIGIBLE_PRESENTATION_REGISTERS.length, 3);
  const ir = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ presentationRegister, relationalAmbiance }) => {
      void presentationRegister;
      return {
        kernelOutput: {
          channel_access: relationalAmbiance.channel_access,
          prior_profile: relationalAmbiance.prior_profile,
        },
        authorityDecision: {
          automatic_grant: false,
          human_closure_required: true,
        },
      };
    },
    executedAtUtc: FIXED_UTC,
  });
  const v = await verifyReconIR(ir);
  assert.equal(v.valid, true);
  assert.equal(ir.admissibility, 'ADMISSIBLE_WITHIN_CEILING');
  assert.equal(ir.payload.kernel_invariant, true);
  assert.equal(ir.payload.authority_invariant, true);
  assert.equal(ir.payload.relational_ambiance_sensitive, true);
  assert.equal(ir.payload.deliberate_mutation_rejection.kernel_mutation_caught, true);
  assert.equal(ir.payload.deliberate_mutation_rejection.authority_mutation_caught, true);
});

test('Plane 5: All 5 cross-plane ReconIR compositions (C1-C5) validate end-to-end with negative controls enforced', async () => {
  const res = await runAllFivePlaneCompositions({ executedAtUtc: FIXED_UTC });
  assert.equal(res.all_compositions_valid, true);
  assert.equal(res.all_negative_controls_triggered, true);
  assert.equal(res.c1.composition.payload.matches_canonical_T2, true);
  assert.equal(res.c2.composition.payload.inverted_order_missed_m3_negative_control, true);
  assert.equal(res.c3.composition.payload.u36_two_error_actors_refused, true);
  assert.equal(res.c4.payload.historical_chi0_deadzone_observed, true);
  assert.equal(res.c5.payload.p044_kernel_invariant, true);
});
