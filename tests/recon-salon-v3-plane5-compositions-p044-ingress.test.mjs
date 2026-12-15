import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createReconIR,
  composeReconIR,
  verifyReconIR,
  exportReconIRBundle,
  importAndQualifyReconIRBundle,
  encodeMathScalar,
  defaultHeldFirebreaks,
  RECON_IR_SCHEMA,
  RECON_SALON_V3_VERSION,
  RECON_PLANES,
  runIngressNoninterferenceSuite,
  ELIGIBLE_PRESENTATION_REGISTERS,
  runP044RegisterInvarianceAssay,
  runAllFivePlaneCompositions,
} from '../app/engine/recon-salon-v3/index.js';
import { buildDualDigestEnvelope } from '../app/engine/reconstruction-lab/types-and-custody.js';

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

test('Plane 5: All 5 cross-plane ReconIR compositions (C1-C5) distinguish transformation vs receipt and qualify recursive bundles fail-closed', async () => {
  const res = await runAllFivePlaneCompositions({ executedAtUtc: FIXED_UTC });
  assert.equal(res.all_compositions_valid, true);
  assert.equal(res.all_bundles_recursively_qualified, true);
  assert.equal(res.all_negative_controls_triggered, true);

  // Genuine C1 P1 -> P2 mathematical transformation metrics
  assert.equal(res.composition_modes.c1, 'MATHEMATICAL_TRANSFORMATION');
  assert.equal(res.composition_modes.c4, 'AGGREGATED_EVIDENCE_RECEIPT');
  assert.equal(res.composition_modes.c5, 'HYBRID_TRANSFORMATION_AND_AUDIT');
  assert.equal(res.c1.composition.payload.decoy_clone_edge_dropped, true);
  assert.equal(res.c1.composition.payload.mobius_before, '0');
  assert.equal(res.c1.composition.payload.mobius_after, '4');
  assert.equal(res.c1.composition.payload.k1_residual_strictly_reduced, true);
  assert.equal(res.c1.composition.payload.matches_canonical_T2, true);
  assert.equal(res.c1.negative_controls.clone_propagated_admissibility, 'FALSIFIED_HOLD');
  assert.equal(res.c1.negative_controls.clone_mobius_blocked_at_zero, true);

  assert.equal(res.c2.composition.payload.inverted_order_missed_m3_negative_control, true);
  assert.equal(res.c3.composition.payload.u36_two_error_actors_refused, true);
  assert.equal(res.c4.payload.historical_chi0_deadzone_observed, true);
  assert.equal(res.c5.payload.p044_kernel_invariant, true);

  // Negative controls for recursive bundle import qualification
  const baseBundle = structuredClone(res.c1.bundle);

  // 1. Dangling missing parent
  const missingParent = structuredClone(baseBundle);
  const firstParentId = missingParent.nodes[missingParent.root_ir_id].parent_ir_ids[0];
  delete missingParent.nodes[firstParentId];
  const missRes = await importAndQualifyReconIRBundle(missingParent);
  assert.equal(missRes.valid, false);
  assert.ok(missRes.errors.some((e) => e.startsWith('UNRESOLVED_PARENT_IR:')));

  // 2. Tampered ancestor payload
  const tamperedAnc = structuredClone(baseBundle);
  tamperedAnc.nodes[firstParentId].payload.raw_count = 999;
  const tampRes = await importAndQualifyReconIRBundle(tamperedAnc);
  assert.equal(tampRes.valid, false);
  assert.ok(tampRes.errors.some((e) => e.startsWith('ANCESTOR_VERIFICATION_FAILED:')));

  // Helper to re-sign a deliberately forged child envelope (valid SHA-256, illegal lineage claim)
  const forgeResignedIR = async (child) => {
    const content = {
      schema: child.schema,
      plane: child.plane,
      instrument_id: child.instrument_id,
      parent_ir_ids: child.parent_ir_ids,
      admissibility: child.admissibility,
      epistemic_ceiling: child.epistemic_ceiling,
      intervention_authority: child.intervention_authority,
      atlas05_context: child.atlas05_context,
      math_scalars: child.math_scalars,
      ...(child.composition_lineage !== undefined ? { composition_lineage: child.composition_lineage } : {}),
      compositional_falsifiers: child.compositional_falsifiers,
      payload: child.payload,
    };
    const digests = await buildDualDigestEnvelope({
      specificationVersion: RECON_IR_SCHEMA,
      implementationVersion: RECON_SALON_V3_VERSION,
      scientificContent: content,
      executionMetadata: { elapsed_ms: 0, executed_at_utc: FIXED_UTC },
    });
    const ir_id = `ir_${String(child.plane).toLowerCase()}_${digests.canonical_scientific_sha256.slice(0, 16)}`;
    return { ...content, ir_id, digests };
  };

  // 3. Forged child claiming ADMISSIBLE over FALSIFIED_HOLD parent (even with valid SHA-256!)
  const falsifiedParent = await createReconIR({
    plane: RECON_PLANES.P1_ACQUISITION,
    instrumentId: 'test.falsified_parent',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    atlas05Context: {
      edition_provenance: { test: true },
      epistemic_coordinates: { dim: 2 },
      covariance_and_nullity_state: { spd: true },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['LIN_FAIL'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    compositionalFalsifiers: [{ id: 'F_BLOCK', passed: false, severity: 'BLOCK', message: 'forced fail' }],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(falsifiedParent.admissibility, 'FALSIFIED_HOLD');
  const forgedAdmissibleChild = await forgeResignedIR({
    schema: RECON_IR_SCHEMA,
    plane: RECON_PLANES.COMPOSITION,
    instrument_id: 'forged.admissible',
    parent_ir_ids: [falsifiedParent.ir_id],
    admissibility: 'ADMISSIBLE_WITHIN_CEILING',
    epistemic_ceiling: falsifiedParent.epistemic_ceiling,
    intervention_authority: falsifiedParent.intervention_authority,
    atlas05_context: falsifiedParent.atlas05_context,
    math_scalars: {},
    compositional_falsifiers: [],
    payload: {},
  });
  const admBundleRes = await importAndQualifyReconIRBundle(exportReconIRBundle(forgedAdmissibleChild, [falsifiedParent]));
  assert.equal(admBundleRes.valid, false);
  assert.ok(admBundleRes.errors.includes('ADMISSIBILITY_PROPAGATION_VIOLATION_PARENT_FALSIFIED'));

  // 4. Forged child amplifying ceiling above parent (even with valid SHA-256!)
  const lowParent = await createReconIR({
    plane: RECON_PLANES.P3_TOMOGRAPHY,
    instrumentId: 'test.low_ceiling_parent',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    atlas05Context: falsifiedParent.atlas05_context,
    executedAtUtc: FIXED_UTC,
  });
  const forgedCeilingChild = await forgeResignedIR({
    schema: RECON_IR_SCHEMA,
    plane: RECON_PLANES.COMPOSITION,
    instrument_id: 'forged.amplified_ceiling',
    parent_ir_ids: [lowParent.ir_id],
    admissibility: 'ADMISSIBLE_WITHIN_CEILING',
    epistemic_ceiling: {
      level: 'FORMAL_ALGEBRAIC_THEOREM',
      rank: 3,
      empirical_open_world_credit: 'R0_UNEARNED',
      non_amplification_enforced: true,
    },
    intervention_authority: lowParent.intervention_authority,
    atlas05_context: lowParent.atlas05_context,
    math_scalars: {},
    compositional_falsifiers: [],
    payload: {},
  });
  const ceilBundleRes = await importAndQualifyReconIRBundle(exportReconIRBundle(forgedCeilingChild, [lowParent]));
  assert.equal(ceilBundleRes.valid, false);
  assert.ok(ceilBundleRes.errors.includes('IMPORT_CEILING_AMPLIFICATION_VIOLATION'));

  // 5. Circular parent cycle rejection
  const cycVer = await verifyReconIR(lowParent, {
    parentResolver: () => cycChild,
    requireResolvableParents: true,
  });
  assert.equal(cycVer.valid, true); // lowParent has no parents
  const cycNode = await forgeResignedIR({
    schema: RECON_IR_SCHEMA,
    plane: RECON_PLANES.COMPOSITION,
    instrument_id: 'forged.cycle',
    parent_ir_ids: ['ir_cycle_self'],
    admissibility: 'ADMISSIBLE_WITHIN_CEILING',
    epistemic_ceiling: lowParent.epistemic_ceiling,
    intervention_authority: lowParent.intervention_authority,
    atlas05_context: lowParent.atlas05_context,
    math_scalars: {},
    compositional_falsifiers: [],
    payload: {},
  });
  const cycSelfVer = await verifyReconIR(
    { ...cycNode, ir_id: 'ir_cycle_self' },
    { parentResolver: (id) => (id === 'ir_cycle_self' ? { ...cycNode, ir_id: 'ir_cycle_self' } : undefined), requireResolvableParents: true },
  );
  assert.equal(cycSelfVer.valid, false);
  assert.ok(cycSelfVer.errors.some((e) => e.startsWith('PARENT_LINEAGE_CYCLE_DETECTED:')));
});
const cycChild = null;
