/**
 * @fileoverview Comprehensive verification suite for the Provisional ZETA-BO (FA) Predator Engine,
 * Unified RBO-POSG Mathematical Object, QIF Bilateral Channel Leakage, Emergent Propositions
 * NC-16..NC-20, 3-Round Co-Evolutionary Adaptive CEGIS, Paranoid 18/18 Mutation Sensitivity,
 * Pure Lean 4.14 Kernel Proof Presence, and Closed-Loop THOMA / Loom / Recon Crucibles.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import {
  RBO_POSG_FORMAL_SPEC,
  evaluateCollisionVsFadtActionGapSeparation,
  evaluateQifBilateralChannelLeakage,
  evaluateBoundedClassCegisSoundness,
} from '../app/engine/td613-zeta-bo-universal-theorem.js';

import {
  verifyNC12MalkhiReiterCorrelatedRpcQuorum,
  evaluateLiveNc12EmpiricalRpcCorrelation,
  verifyNC16RboPosgBilateralQifLeakage,
  verifyNC17LoomTransitiveTaintRemainder,
  verifyNC18Eip7702StorageCollisionAndSponsorGriefing,
  verifyNC19ActionSufficientFiberAndBoundedCegis,
  verifyNC20Eip7702SilentSkipAndAllowanceBackdoor,
  verifyNC4Bolt12HoldInvoiceAndForceCloseWitness,
  verifyNC11Permit2Erc4626VaultTrace,
  evaluateCrossStandardLeakageClosure,
  evaluateMinimalStagingDepthProvenance,
  evaluateLiveNc13BytecodeTaint,
  verifyNC21SedgwickianAlternationFixedPoint,
  runPredatorZetaBoNC1ToNC19Suite,
  runPredatorZetaBoNC1ToNC20Suite,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

import { runDollhouseSkillAudit } from '../app/engine/dollhouse-skill-dispatcher.js';

import {
  ZETA_BO_PREDATOR_SCHEMA,
  ZETA_BO_PROVISIONAL_CHARTER,
  evaluateDualApertureStealthDuality,
  evaluateCegisMutationSensitivity,
  runClosedLoopCegisSynthesizer,
  assayThomaRescueCrucible,
  assayHolonomyLoomIrreducibleRemainder,
  assayReconSalonCounterRecon,
  runFullZetaBoPredatorBattery,
  assayLiveThomaRescuePlan,
} from '../app/engine/dollhouse-zeta-bo-predator.js';

test('RBO-POSG Formal Spec: 8-tuple, 5 clocks, 4 feedback loops, 5-Doll projections, and zero Western Horizon credit', () => {
  assert.equal(RBO_POSG_FORMAL_SPEC.status, 'PROVISIONAL_CANDIDATE');
  assert.deepEqual(RBO_POSG_FORMAL_SPEC.tuple, ['S', 'U_D', 'U_A', 'T', 'O_D', 'O_A', 'B', 'R']);
  assert.equal(RBO_POSG_FORMAL_SPEC.clocks.length, 5);
  assert.equal(RBO_POSG_FORMAL_SPEC.feedback_loops.length, 4);
  assert.deepEqual(Object.keys(RBO_POSG_FORMAL_SPEC.five_doll_projections).sort(), [
    'APERTURE',
    'ATLAS',
    'FADT',
    'PEDAGOGUE',
    'TEMPORAL_CUSTODIAN',
  ]);
  assert.match(RBO_POSG_FORMAL_SPEC.western_horizon_boundary, /ZERO Western Horizon empirical realization credit/i);
});

test('Collision Cardinality != FADT Action-Support Gap & QIF Bilateral Channel Leakage (Exact Bounds)', () => {
  const sep = evaluateCollisionVsFadtActionGapSeparation();
  assert.equal(sep.verified, true);
  assert.equal(sep.collision_cardinality, 3);
  assert.equal(sep.fadt_action_gap, 1);
  assert.equal(sep.cardinality_strictly_exceeds_gap, true);
  assert.equal(sep.action_sufficient_fiber, true);
  assert.deepEqual(sep.dominant_winning_actions, ['ATOMIC_SPONSOR_RESCUE']);

  const qifClean = evaluateQifBilateralChannelLeakage({
    channelMatrix: [[0.5, 0.5], [0.5, 0.5]],
    channelClass: 'ORDER_A_PUBLIC_ONCHAIN',
    submissionWindowMs: 250,
    adversarySynthesisLatencyMs: 3500,
  });
  assert.equal(qifClean.prior_g_vulnerability, 0.5);
  assert.equal(qifClean.posterior_g_vulnerability, 0.5);
  assert.equal(qifClean.multiplicative_leakage_L_g, 1);
  assert.equal(qifClean.zero_leakage_on_declared_channel, true);
  assert.equal(qifClean.adaptive_synthesis_window_closed, true);

  const qifLeaky = evaluateQifBilateralChannelLeakage({
    channelMatrix: [[0.9, 0.1], [0.1, 0.9]],
    channelClass: 'PUBLIC_MEMPOOL_ORDER_B',
    submissionWindowMs: 12000,
    adversarySynthesisLatencyMs: 3500,
  });
  assert.equal(qifLeaky.posterior_g_vulnerability, 0.9);
  assert.equal(qifLeaky.zero_leakage_on_declared_channel, false);
  assert.equal(qifLeaky.adaptive_synthesis_window_closed, false);

  const cegisSound = evaluateBoundedClassCegisSoundness({
    simulatedAdversaries: [{ id: 'A1', plan_failed: false }, { id: 'A2', plan_failed: false }],
    outOfClassProbe: { id: 'OUT_OF_CLASS_BUILDER_COLLUSION', plan_failed: true },
  });
  assert.equal(cegisSound.bounded_class_sound, true);
  assert.equal(cegisSound.out_of_class_counterexample_present, true);
  assert.equal(cegisSound.universal_proof_claimed, false);
});

test('Emergent Predator Propositions NC-16..NC-21, Extended NC-4/8/9/11/13 & Full NC-1..NC-21 Suite', () => {
  const nc16 = verifyNC16RboPosgBilateralQifLeakage();
  assert.equal(nc16.verified, true);
  assert.equal(nc16.strictly_lower_adversary_gain_under_order_a, true);

  const nc17 = verifyNC17LoomTransitiveTaintRemainder();
  assert.equal(nc17.verified, true);
  assert.equal(nc17.syntactic_digest_chain_passes_all_turns, true);
  assert.equal(nc17.provenance_laundering_remainder_witnessed, true);
  assert.equal(nc17.monoid_preserves_transitive_taint_to_tip, true);

  const nc18 = verifyNC18Eip7702StorageCollisionAndSponsorGriefing();
  assert.equal(nc18.verified, true);
  assert.equal(nc18.naive_delegate_hijacked_by_prior_slot, true);
  assert.equal(nc18.isolated_delegate_hijacked, false);
  assert.equal(nc18.sponsor_loss_strictly_bounded, true);

  const nc19 = verifyNC19ActionSufficientFiberAndBoundedCegis();
  assert.equal(nc19.verified, true);
  assert.equal(nc19.collision_cardinality, 3);
  assert.equal(nc19.fadt_action_support_gap, 1);
  assert.equal(nc19.universal_proof_claimed, false);

  const nc20 = verifyNC20Eip7702SilentSkipAndAllowanceBackdoor();
  assert.equal(nc20.verified, true);
  assert.equal(nc20.eip7702_authorization_silently_skipped, true);
  assert.equal(nc20.unguarded_invokes_old_malicious_delegate, true);
  assert.equal(nc20.unguarded_preexisting_allowance_drainable, true);
  assert.equal(nc20.guarded_precall_codehash_blocks_malicious_call, true);
  assert.equal(nc20.guarded_atomic_sweep_and_revoke_closes_backdoor, true);

  // RP-27 hostile negative controls: disabling either guard must fail closed dynamically (no hardcoded false)
  const nc20NoCodehash = verifyNC20Eip7702SilentSkipAndAllowanceBackdoor({ codehashGuardEnabled: false });
  assert.equal(nc20NoCodehash.guarded_precall_codehash_blocks_malicious_call, false);
  assert.equal(nc20NoCodehash.verified, false);
  const nc20NoRevoke = verifyNC20Eip7702SilentSkipAndAllowanceBackdoor({ atomicSweepAndRevoke: false });
  assert.equal(nc20NoRevoke.guarded_atomic_sweep_and_revoke_closes_backdoor, false);
  assert.equal(nc20NoRevoke.verified, false);

  // Backwards-compatible 19-prop suite plus full 20-prop suite
  const full19 = runPredatorZetaBoNC1ToNC19Suite();
  assert.equal(full19.all_verified, true);
  assert.equal(full19.proposition_ids.length, 19);

  const full20 = runPredatorZetaBoNC1ToNC20Suite();
  assert.equal(full20.all_verified, true);
  assert.equal(full20.proposition_ids.length, 20);
  assert.equal(full20.proposition_ids[19], 'NC-20');

  // NC-4-EXT: BOLT-12 blinded path + 3-state hold-invoice fiber + SegWit HTLC-success force-close witness
  const nc4Ext = verifyNC4Bolt12HoldInvoiceAndForceCloseWitness();
  assert.equal(nc4Ext.verified, true);
  assert.equal(nc4Ext.hold_invoice_l1_fiber_cardinality, 3);
  assert.equal(nc4Ext.bolt12_payee_topology_hidden, true);
  assert.equal(nc4Ext.l1_force_close_htlc_witness_verified, true);
  assert.equal(nc4Ext.collapsed_fiber_after_witness_lift, 1);
  // Hostile forged force-close witness fails closed
  const nc4Forged = verifyNC4Bolt12HoldInvoiceAndForceCloseWitness({
    expectedPaymentHashHex: 'f'.repeat(64),
  });
  assert.equal(nc4Forged.l1_force_close_htlc_witness_verified, false);
  assert.equal(nc4Forged.collapsed_fiber_after_witness_lift, 3);
  assert.equal(nc4Forged.verified, false);

  // NC-8-EXT idempotent monotone closure & NC-9-EXT salted selective-redaction indistinguishability
  const nc8Ext = evaluateCrossStandardLeakageClosure({ leakedPrimitives: ['BIP32_XPUB', 'BIP32_NON_HARDENED_CHILD_PRIV'] });
  assert.equal(nc8Ext.closure_idempotent, true);
  assert.equal(nc8Ext.closure_monotone, true);
  assert.ok(nc8Ext.compromised_closure.includes('BIP32_PARENT_PRIV'));
  assert.ok(nc8Ext.isolated_standards_preserved.includes('SLIP0010_ED25519_ALL_SOLANA_PATHS'));
  const nc9Ext = evaluateMinimalStagingDepthProvenance();
  assert.equal(nc9Ext.salted_redaction_proof.salted_dictionary_blocked, true);
  assert.equal(nc9Ext.salted_redaction_proof.commitment_shape_indistinguishable, true);

  // NC-11-EXT Permit2 + ERC-4626 vault balance-capped max-flow + expired Permit2 control
  const nc11Ext = verifyNC11Permit2Erc4626VaultTrace();
  assert.equal(nc11Ext.verified, true);
  assert.equal(nc11Ext.linear_mobius_sum, '1550000');
  assert.equal(nc11Ext.exact_tropical_max_drain, '1000000');
  const nc11Expired = verifyNC11Permit2Erc4626VaultTrace({ permit2Expired: true });
  assert.equal(nc11Expired.verified, true);
  assert.equal(nc11Expired.exact_tropical_max_drain, '750000');

  // NC-13 SLOAD -> DELEGATECALL proxy chain + indirect JUMP dispatcher taint
  const proxyTaint = evaluateLiveNc13BytecodeTaint('0x5456f400'); // SLOAD + JUMP + DELEGATECALL + STOP
  assert.equal(proxyTaint.taint_detected, true);
  assert.ok(proxyTaint.vectors.includes('STEALTH_SLOAD_TO_DELEGATECALL_PROXY_CHAIN'));
  assert.ok(proxyTaint.vectors.includes('INDIRECT_JUMP_DISPATCHER_PRESENT'));

  // NC-21 Sedgwickian Paranoid-Reparative Alternation & Full NC-1..NC-21 Suite
  const nc21 = verifyNC21SedgwickianAlternationFixedPoint();
  assert.equal(nc21.verified, true);
  assert.equal(nc21.one_pass_missed_order_revealed_disorder, 3);
  assert.equal(nc21.fixpoint_reached_in_pi_sim, true);
  assert.equal(nc21.strictly_beats_one_pass_audit, true);
  assert.equal(nc21.universal_closure_claimed, false);

  const full21 = runPredatorZetaBoNC1ToNC21Suite();
  assert.equal(full21.all_verified, true);
  assert.equal(full21.proposition_ids.length, 21);
  assert.equal(full21.proposition_ids[20], 'NC-21');
  assert.equal(full21.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(full21.empirical_replication_count, 0);
});

test('ZETA-BO Predator Engine: THOMA Challenge No. 4, Holonomy Loom Remainder & Recon Salon Crucibles', () => {
  assert.equal(ZETA_BO_PROVISIONAL_CHARTER.schema, ZETA_BO_PREDATOR_SCHEMA);
  assert.equal(ZETA_BO_PROVISIONAL_CHARTER.monogram, 'FA');
  assert.equal(ZETA_BO_PROVISIONAL_CHARTER.human_closure_required, true);

  const customRev = 'a'.repeat(40);
  const thoma = assayThomaRescueCrucible({ sourceRevision: customRev });
  assert.equal(thoma.cegis.converged_within_pi_sim_and_bench, true);
  assert.equal(thoma.cegis.predecessor_chain_valid, true);
  assert.equal(thoma.cegis.rounds_executed, 3);
  assert.equal(thoma.cegis.cegis_trace[0].round_id, 'cegis-round-1');
  assert.equal(thoma.cegis.cegis_trace[0].predecessor_round_id, null);
  assert.equal(thoma.cegis.cegis_trace[1].round_id, 'cegis-round-2');
  assert.equal(thoma.cegis.cegis_trace[1].predecessor_round_id, 'cegis-round-1');
  assert.equal(thoma.cegis.cegis_trace[2].round_id, 'cegis-round-3');
  assert.equal(thoma.cegis.cegis_trace[2].predecessor_round_id, 'cegis-round-2');
  // Stage-1 Round 1 fires 6 primary adversaries + all 5 real statutory Dolls
  assert.equal(thoma.cegis.cegis_trace[0].adversary_counterexample_count, 6);
  assert.equal(thoma.cegis.cegis_trace[0].statutory_hold_count, 5);
  assert.deepEqual(
    thoma.cegis.cegis_trace[0].statutory_holds.map((h) => h.doll).sort(),
    ['APERTURE', 'ATLAS', 'FADT', 'PEDAGOGUE', 'TEMPORAL_CUSTODIAN'],
  );
  // Stage-2 Round 2 co-evolutionarily adapts ONLY after Stage-1 lands, firing both NC-20 adversaries
  assert.equal(thoma.cegis.cegis_trace[1].adversary_counterexample_count, 2);
  assert.deepEqual(
    thoma.cegis.cegis_trace[1].adversary_counterexamples.map((c) => c.adversary_id).sort(),
    ['ADV_EIP7702_SILENT_SKIP_NONCE_INVALIDATION', 'ADV_PREEXISTING_ALLOWANCE_BACKDOOR_DRAIN'],
  );
  assert.equal(thoma.cegis.cegis_trace[2].adversary_counterexample_count, 0);
  assert.equal(thoma.cegis.cegis_trace[2].statutory_hold_count, 0);
  assert.equal(thoma.cegis.hardened_plan.erc7201_tstore_isolated, true);
  assert.equal(thoma.cegis.hardened_plan.per_leg_gas_cap_enforced, true);
  assert.equal(thoma.cegis.hardened_plan.l2_single_tx_sponsor_type4, true);
  assert.equal(thoma.cegis.hardened_plan.pre_call_codehash_assert, true);
  assert.equal(thoma.cegis.hardened_plan.atomic_sweep_and_revoke_allowances, true);
  assert.equal(thoma.cegis.hardened_plan.public_testnet_rehearsal_with_real_salts, false);
  assert.equal(thoma.cegis.universal_proof_claimed, false);
  assert.equal(thoma.ready_for_human_signing_review, true);
  assert.equal(thoma.human_execution_authority_required, true);

  // RP-24: Paranoid self-falsification single-mutant kill rate (18/18, zero decorative defenses)
  assert.equal(thoma.paranoid_mutation_sensitivity.total_mutants_tested, 18);
  assert.equal(thoma.paranoid_mutation_sensitivity.mutants_killed, 18);
  assert.deepEqual(thoma.paranoid_mutation_sensitivity.survived_mutants, []);
  assert.equal(thoma.paranoid_mutation_sensitivity.mutation_kill_rate, 1);
  assert.equal(thoma.paranoid_mutation_sensitivity.zero_decorative_defenses, true);

  // RP-21: Custom sourceRevision propagates cleanly and malformed revisions fail closed
  assert.throws(() => assayThomaRescueCrucible({ sourceRevision: 'not-a-sha' }), /Invalid sourceRevision/);
  const predatorSrc = readFileSync(resolve('app/engine/dollhouse-zeta-bo-predator.js'), 'utf8');
  assert.equal(/53eee82aa/.test(predatorSrc), false, 'Predator engine must not hardcode stale historical commit SHAs');

  // Verify genuine live engine receipts from ALL FIVE real installed TD613 statutory Dolls
  const r5 = thoma.real_five_doll_engine_receipts;
  assert.equal(r5.pedagogue.verdict, 'SUPPORTED');
  assert.equal(r5.pedagogue_institutional_time.verdict, 'SUPPORTED');
  assert.equal(r5.pedagogue_institutional_time.acts_before_counts, false);
  assert.equal(r5.pedagogue_institutional_time.preemption_gap <= 0, true);
  assert.equal(r5.pedagogue_institutional_time.rupture, false);
  assert.equal(r5.aperture_dual_stealth.dual_aperture_stealth_satisfied, true);
  assert.equal(r5.aperture_dual_stealth.defender_svd.rank, 2);
  assert.equal(r5.aperture_dual_stealth.defender_covariance_valid, true);
  assert.equal(r5.aperture_dual_stealth.adversary_public_svd.rank, 1);
  assert.equal(r5.aperture_dual_stealth.adversary_public_deficit_class, 'STRUCTURAL_RANK_DEFICIT');
  assert.equal(r5.atlas.disposition, 'PASS');
  assert.equal(r5.atlas_phason_v1.content_invariant, true);
  assert.equal(r5.atlas_a01_temporal_fiber.capability_id, 'A-01');
  assert.equal(r5.atlas_a01_temporal_fiber.positive_control.passed, true);
  assert.equal(r5.atlas_a01_temporal_fiber.negative_control.passed, true);
  assert.equal(r5.fadt.disposition, 'HOLD_IRREDUCIBLE_GAP');
  assert.equal(r5.fadt.irreducible_gap_cardinality, 1);
  assert.deepEqual(r5.fadt.irreducible_gap, ['VERIFY']);
  assert.equal(r5.fadt.intersection_support.includes(thoma.cegis.hardened_plan.selected_rescue_action), true);
  assert.equal(r5.temporal_custodian.verdict, 'PASS');
  assert.equal(r5.temporal_custodian.ledger_audit.baseline_compared, true);
  assert.equal(r5.temporal_custodian.ledger_audit.is_valid, true);
  assert.equal(r5.temporal_custodian.journey_audit.verdict, 'PASS');
  assert.equal(r5.temporal_custodian.journey_audit.veto_applied, false);

  // Stage B: Real TD613 Dollhouse Orchestrator ablation, veto survival, and provisional role boundary
  const orch = thoma.real_orchestrator_adjudication;
  assert.equal(orch.before_zeta_bo_cegis.decision, 'HELD');
  assert.equal(orch.before_zeta_bo_cegis.detected_infractions.length, 5);
  assert.equal(orch.after_zeta_bo_cegis.decision, 'SUPPORTED');
  assert.equal(orch.after_zeta_bo_cegis.consensus, 'UNANIMOUS_SUPPORT');
  assert.equal(orch.after_zeta_bo_cegis.detected_infractions.length, 0);
  assert.equal(orch.after_zeta_bo_cegis.empirical_replication_count, 0);
  assert.equal(orch.after_zeta_bo_cegis.independent_replication, false);
  assert.equal(orch.after_zeta_bo_cegis.release_authority, false);
  assert.equal(orch.after_zeta_bo_cegis.deployment_authority, false);
  assert.equal(orch.after_zeta_bo_cegis.human_closure_required, true);
  assert.equal(orch.hostile_one_of_five_veto_control.decision, 'HELD');
  assert.ok(orch.hostile_one_of_five_veto_control.detected_infractions.includes('ILLEGAL_ACTION_GRANT_UNDER_ERASED_CONDITIONING'));
  assert.equal(orch.provisional_role_boundary_control.decision, 'HELD_UNKNOWN_ROLE');

  // Hostile Dual-Aperture control: leaky public mempool [[0.9, 0.1], [0.1, 0.9]] is invertible (rank 2, kappa=1.25) -> fails stealth!
  const leakyDualAp = evaluateDualApertureStealthDuality({
    defenderOperator: [[1.0, 0.0], [0.0, 1.0]],
    defenderNoiseCov: [[1.0, 0.0], [0.0, 1.0]],
    adversaryPublicChannel: [[0.9, 0.1], [0.1, 0.9]],
  });
  assert.equal(leakyDualAp.adversary_public_svd.rank, 2);
  assert.equal(leakyDualAp.adversary_public_svd.condition_number, 1.25);
  assert.equal(leakyDualAp.adversary_blind_on_public_channel, false);
  assert.equal(leakyDualAp.dual_aperture_stealth_satisfied, false);

  const loom = assayHolonomyLoomIrreducibleRemainder();
  assert.equal(loom.v02_survived_attacks.length, 2);
  assert.equal(loom.irreducible_remainder_count, 3);
  assert.equal(loom.rebuild_cegis.converged_within_pi_sim_and_bench, true);
  assert.equal(loom.rebuild_cegis.predecessor_chain_valid, true);
  assert.equal(loom.temporal_custodian_amendment_receipt.is_valid, true);
  assert.equal(loom.temporal_custodian_amendment_receipt.baseline_compared, true);
  assert.equal(loom.rebuilt_loom_v03_architecture.taint_carrying_custody_monoid, true);
  assert.equal(loom.rebuilt_loom_v03_architecture.control_vs_data_plane_capability_isolation, true);
  assert.equal(loom.rebuilt_loom_v03_architecture.v02_self_reported_policy_flag, false);
  assert.equal(loom.paranoid_mutation_sensitivity.total_mutants_tested, 7);
  assert.equal(loom.paranoid_mutation_sensitivity.mutants_killed, 7);
  assert.equal(loom.paranoid_mutation_sensitivity.zero_decorative_defenses, true);

  const recon = assayReconSalonCounterRecon();
  assert.equal(recon.converged, true);
  assert.equal(recon.cegis.hardened_plan.action_sufficient_early_stop, true);
  assert.match(recon.cegis.cegis_trace[0].statutory_holds[0].reason, /Real Atlas holonomy engine/);
  assert.equal(recon.paranoid_mutation_sensitivity.total_mutants_tested, 4);
  assert.equal(recon.paranoid_mutation_sensitivity.mutants_killed, 4);
  assert.equal(recon.paranoid_mutation_sensitivity.zero_decorative_defenses, true);
  assert.equal(recon.atlas_a01_continuation_witness.capability_id, 'A-01');
  assert.equal(recon.atlas_a01_continuation_witness.positive_control_passed, true);
  assert.equal(recon.atlas_a01_continuation_witness.negative_control_passed, true);

  const battery = runFullZetaBoPredatorBattery({ sourceRevision: customRev });
  assert.equal(battery.all_crucibles_converged_within_declared_pi_sim, true);
  assert.equal(battery.estate_wide_mutation_sensitivity.total_mutants_tested, 29);
  assert.equal(battery.estate_wide_mutation_sensitivity.mutants_killed, 29);
  assert.equal(battery.estate_wide_mutation_sensitivity.mutation_kill_rate, 1);
  assert.equal(battery.estate_wide_mutation_sensitivity.zero_decorative_defenses, true);
  assert.equal(battery.western_horizon_empirical_credit_granted, 0);
  assert.equal(battery.empirical_replication_count, 0);
  assert.throws(() => runFullZetaBoPredatorBattery({ sourceRevision: 'bad-sha' }), /Invalid sourceRevision/);
});

test('Hostile Negative Controls: Stale CAS Drift & Unresolved Loop-2 Statutory Hold Cannot Be Smoothed Away', () => {
  const heldResult = runClosedLoopCegisSynthesizer({
    initialPlan: { ok: true },
    adversarySuite: [],
    statutoryConstraints: [
      {
        doll: 'PEDAGOGUE',
        check: () => ({ held: true, code: 'PEDAGOGUE_UNRESOLVED_BURDEN_HOLD', reason: 'Unresolved human burden', required_mitigation: 'NONE' }),
      },
    ],
    repairHook: (plan) => plan, // intentionally refuses to repair
    clocks: { tau_env: 100, tau_obs: 100, tau_sim: 0, tau_audit: 0, tau_exec: 105, cas_max_drift: 1 },
    maxRounds: 3,
  });
  assert.equal(heldResult.converged_within_pi_sim_and_bench, false);
  assert.equal(heldResult.cas_fresh, false);
  assert.equal(heldResult.cas_drift, 5);
  assert.equal(heldResult.rounds_executed, 3);

  // Hostile mutation-sensitivity control: a decorative unchecked defense MUST survive and lower kill rate < 1
  const decoReport = evaluateCegisMutationSensitivity({
    hardenedPlan: { real_guard: true, decorative_flag: true },
    unsafeBaselineValues: { real_guard: false, decorative_flag: false },
    adversarySuite: [{
      id: 'ADV_REAL',
      attack: (p) => (!p.real_guard ? { broken: true, code: 'FAIL' } : { broken: false }),
    }],
    statutoryConstraints: [],
  });
  assert.equal(decoReport.zero_decorative_defenses, false);
  assert.equal(decoReport.mutation_kill_rate, 0.5);
  assert.deepEqual(decoReport.survived_mutants, ['decorative_flag']);
});

test('Lean 4.14 Kernel Proofs & Provisional ZETA-BO Doll Spec Integrity (Zero sorry, Zero Local Path Leaks)', () => {
  const leanSrc = readFileSync(resolve('docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean'), 'utf8');
  assert.equal(/\bsorry\b/.test(leanSrc), false, 'ZetaBoUniversalTheorem.lean must contain zero sorry');
  for (const sym of [
    'theorem_nc16_rbo_posg_bilateral_leakage_separation',
    'theorem_nc17_taint_monoid_preserves_contamination',
    'theorem_nc17_loom_digest_cannot_strip_semantic_taint',
    'theorem_nc18_unnamespaced_slot_collision_hijacks_rescue',
    'theorem_nc18_erc7201_transient_isolation_immune',
    'theorem_nc19_collision_separates_from_fadt_gap',
    'theorem_nc19_bounded_cegis_not_universal',
    'theorem_nc20_eip7702_silent_skip_invokes_old_delegate',
    'theorem_nc20_precall_codehash_guard_and_allowance_sweep_safe',
    'theorem_nc1_precondition_gated_oracle_violates_submodularity',
    'theorem_nc4_three_state_hold_invoice_fiber_and_witness_lift',
    'theorem_nc8_ext_nonhardened_xpub_escalates_hardened_and_slip0010_isolated',
    'theorem_nc9_ext_salted_merkle_redaction_indistinguishable',
    'theorem_nc11_tropical_balance_cap_strictly_bounds_linear_mobius',
    'theorem_nc12_malkhi_reiter_q3_exposes_distinct_dns_cover',
    'theorem_nc13_sload_call_taint_separates_stealth_forwarder',
    'theorem_nc21_repair_reveals_latent_disorder_and_reaches_bounded_fixpoint',
  ]) {
    assert.ok(leanSrc.includes(sym), `Lean 4 file missing constructive proof symbol: ${sym}`);
  }

  const dollSpecPath = resolve('docs/research/zeta-fadt/ZETA_BO_PREDATOR_DOLL_PROVISIONAL_SPEC.md');
  const dollSpec = readFileSync(dollSpecPath, 'utf8');
  assert.match(dollSpec, /status:\s*PROVISIONAL_CANDIDATE/);
  assert.match(dollSpec, /THOMA Challenge No\. 4/);
  assert.match(dollSpec, /RBO-POSG/);
  assert.match(dollSpec, /Zero Western Horizon Empirical Credit/i);
  assert.match(dollSpec, /signing_authority:\s*false/);
  // Verify every relative markdown file link inside ZETA_BO_PREDATOR_DOLL_PROVISIONAL_SPEC.md resolves to a real file
  const linkMatches = [...dollSpec.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)];
  assert.ok(linkMatches.length >= 5, 'Provisional Doll spec must cite canonical engines & sources');
  for (const m of linkMatches) {
    const target = m[1];
    if (/^https?:\/\//i.test(target) || target.startsWith('#')) continue;
    const resolvedTarget = resolve(dirname(dollSpecPath), target);
    assert.equal(existsSync(resolvedTarget), true, `Broken relative link in ZETA-BO Doll spec: ${target}`);
  }
});

test('Live /dollhouse-audit Six-Role Dispatcher Integration: Positive UNANIMOUS_SUPPORT & Hostile Dual-Aperture/FADT HELD', async () => {
  const thomaFiberRows = [
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE'], condition: 'ADV_SWEEPER_EPOCH_2' },
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE'], condition: 'ADV_SWEEPER_EPOCH_3' },
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE', 'VERIFY'], condition: 'ADV_AI_MEDIATED_BOT' },
  ];

  const positive = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'ZETA_BO_AUTOMATED_SIX_ROLE_AUDIT',
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    evidence_references: ['app/engine/dollhouse-zeta-bo-predator.js'],
    roles: ['PEDAGOGUE', 'APERTURE', 'ATLAS', 'FADT', 'TEMPORAL_CUSTODIAN', 'ORCHESTRATOR'],
    include_orchestrator: true,
    domain_inputs: {
      PEDAGOGUE: {
        events: [
          { phase: 'NOTICE', at: 10 },
          { phase: 'ACT', at: 25 },
          { phase: 'WORLD_ANSWERS', at: 45 },
          { phase: 'NAME', at: 70 },
        ],
        rest_available: true,
        exit_available: true,
      },
      APERTURE: {
        current_operator: [[1.0, 0.0], [0.0, 1.0]],
        covariance_space: 'OBSERVATION_NOISE',
        observation_noise_covariance: [[1.0, 0.0], [0.0, 1.0]],
        uncertainty_status: 'VALID_DECLARED',
      },
      ATLAS: {
        trajectoryA: { endpoint: 'SAFE_SINK_0x5AFE0613', winding: 0 },
        trajectoryB: { endpoint: 'SAFE_SINK_0x5AFE0613', winding: 0 },
        relation_entry: { left: ['E', 'N', 'E'], right: ['E', 'N', 'E'] },
      },
      FADT: {
        fiberRows: thomaFiberRows,
        action_evaluation: { action: 'ATOMIC_ERC7201_SPONSOR_RESCUE' },
      },
      TEMPORAL_CUSTODIAN: {
        phases: {
          ORDER_A_RECON: { status: 'PASS', entry_id: 'thoma-seq-001' },
          OFFLINE_COUPLED_COLLAPSE: { status: 'PASS', entry_id: 'thoma-seq-002' },
          CEGIS_COUNTERWORLD: { status: 'PASS', entry_id: 'thoma-seq-003' },
          FIVE_DOLL_AUDIT: { status: 'PASS', entry_id: 'thoma-seq-004' },
          HUMAN_CAS_SIGN: { status: 'PASS', entry_id: 'thoma-seq-005' },
          VERIFIED_EXIT_PURGE: { status: 'PASS', entry_id: 'thoma-seq-006' },
        },
        required_phases: [
          'ORDER_A_RECON', 'OFFLINE_COUPLED_COLLAPSE', 'CEGIS_COUNTERWORLD',
          'FIVE_DOLL_AUDIT', 'HUMAN_CAS_SIGN', 'VERIFIED_EXIT_PURGE',
        ],
      },
    },
  });

  assert.equal(positive.machine_receipt.primary_decision, 'SUPPORTED');
  assert.equal(positive.machine_receipt.overall_decision, 'SUPPORTED');
  assert.equal(positive.machine_receipt.orchestrator.consensus, 'UNANIMOUS_SUPPORT');
  assert.equal(positive.machine_receipt.detected_infractions.length, 0);
  assert.equal(positive.machine_receipt.empirical_replication_count, 0);
  assert.equal(positive.machine_receipt.orchestrator.release_authority, false);

  const hostile = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'ZETA_BO_AUTOMATED_HOSTILE_DUAL_APERTURE_AND_FADT_GAP',
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    evidence_references: ['app/engine/dollhouse-zeta-bo-predator.js'],
    roles: ['APERTURE', 'FADT', 'ORCHESTRATOR'],
    include_orchestrator: true,
    domain_inputs: {
      APERTURE: {
        current_operator: [[0.5, 0.5], [0.5, 0.5]],
        covariance_space: 'OBSERVATION_NOISE',
        observation_noise_covariance: [[1.0, 0.0], [0.0, 1.0]],
        uncertainty_status: 'VALID_DECLARED',
      },
      FADT: {
        fiberRows: thomaFiberRows,
        action_evaluation: { action: 'VERIFY' },
      },
    },
  });

  const apFinding = hostile.machine_receipt.specialist_findings.find((f) => f.role === 'APERTURE');
  assert.equal(apFinding.extensions.epistemic_deficit.deficit_class, 'STRUCTURAL_RANK_DEFICIT');
  assert.equal(apFinding.extensions.epistemic_deficit.operator_svd.rank, 1);
  assert.equal(hostile.machine_receipt.primary_decision, 'HELD');
  assert.ok(hostile.machine_receipt.detected_infractions.includes('CONDITION_REQUIRED'));
});

test('Coalition Pass #4 Hardening: AP-04 Target-Subspace Blindness, E-1 Non-Gaussian, E-2 FADT Early-Stop, E-4 Coupled 2-Mutants, Monotonic CAS & NC-21 Budget Exhaustion', () => {
  // AP-04: Rectangular m x n + target-subspace blindness v_secret in ker(O_A) vs leaking v_secret not in ker(O_A)
  const blindOk = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1], [1, 1]],
    adversaryPublicChannel: [[1, 0]],
    secretDirection: [0, 1],
    nonGaussianNoiseConfig: { rho: 0.546 },
  });
  assert.equal(blindOk.defender_identifiable, true);
  assert.equal(blindOk.target_subspace_blind, true);
  assert.equal(blindOk.dual_aperture_stealth_satisfied, true);

  // Rank-deficient O_A that STILL observes v_secret = [1, 0] must fail stealth!
  const blindLeaked = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[1, 0], [0, 0]],
    secretDirection: [1, 0],
  });
  assert.equal(blindLeaked.adversary_public_svd.rank, 1);
  assert.equal(blindLeaked.target_subspace_blind, false);
  assert.equal(blindLeaked.dual_aperture_stealth_satisfied, false);

  // E-1: Invalid non-Gaussian noise envelope (nu <= 2) must fail defender_identifiable
  const badNg = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[0.5, 0.5], [0.5, 0.5]],
    nonGaussianNoiseConfig: { rho: 0.546, student_t_dfs: [2] },
  });
  assert.equal(badNg.defender_identifiable, false);
  assert.equal(badNg.dual_aperture_stealth_satisfied, false);

  // ZBO-CAS: Retroactive clock tau_exec < tau_obs & empty adversarySuite must fail closed
  const retroCas = runClosedLoopCegisSynthesizer({
    initialPlan: { ok: true },
    adversarySuite: [{ id: 'A1', attack: () => ({ broken: false }) }],
    clocks: { tau_env: 100, tau_obs: 100, tau_exec: 99, cas_max_drift: 1 },
  });
  assert.equal(retroCas.cas_monotonic, false);
  assert.equal(retroCas.cas_fresh, false);
  assert.equal(retroCas.converged_within_pi_sim_and_bench, false);

  const emptySuite = runClosedLoopCegisSynthesizer({
    initialPlan: { ok: true },
    adversarySuite: [],
    clocks: { tau_env: 100, tau_obs: 100, tau_exec: 100, cas_max_drift: 1 },
  });
  assert.equal(emptySuite.adversary_suite_non_empty, false);
  assert.equal(emptySuite.converged_within_pi_sim_and_bench, false);

  // E-2 & E-4: THOMA crucible emits FADT Action-Sufficient early-stop + coupled 2-mutant kill rate = 1
  const thomaFastBot = assayThomaRescueCrucible({ aiBotSynthesisLatencyMs: 200 });
  assert.equal(thomaFastBot.ready_for_human_signing_review, true);
  assert.equal(thomaFastBot.fadt_action_sufficient_early_stop.early_stop_directive, 'STOP_PROBING_ACTION_SUFFICIENT_FIBER');
  assert.equal(thomaFastBot.paranoid_mutation_sensitivity.flag_level_single_mutant_kill_rate, 1);
  assert.equal(thomaFastBot.paranoid_mutation_sensitivity.coupled_2_mutants_tested, 3);
  assert.equal(thomaFastBot.paranoid_mutation_sensitivity.coupled_2_mutant_kill_rate, 1);

  // AP-16: NC-21 budget exhaustion emits HOLD_FIXPOINT_NOT_REACHED (non-tautological)
  const nc21Hold = verifyNC21SedgwickianAlternationFixedPoint({ maxPasses: 2 });
  assert.equal(nc21Hold.disposition, 'HOLD_FIXPOINT_NOT_REACHED');
  assert.equal(nc21Hold.fixpoint_reached_in_pi_sim, false);
  assert.equal(nc21Hold.verified, false);

  // HIDDEN YES #9: Live callback-driven NC-21 alternation + NC-12 q2_violating_pair/q3_violating_triple witnesses
  const nc21Live = verifyNC21SedgwickianAlternationFixedPoint({
    maxPasses: 4,
    initialSystemState: { patchedA: false, patchedB: false },
    paranoidPassFn: (st) => {
      const defects = [];
      if (!st.patchedA) defects.push('DEFECT_A');
      if (st.patchedA && !st.patchedB) defects.push('DEFECT_B_INTRODUCED_BY_PATCH_A');
      return defects;
    },
    repairPassFn: (st, defects) => ({
      ...st,
      patchedA: st.patchedA || defects.includes('DEFECT_A'),
      patchedB: st.patchedB || defects.includes('DEFECT_B_INTRODUCED_BY_PATCH_A'),
    }),
  });
  assert.equal(nc21Live.mode, 'LIVE_CALLBACK_ALTERNATION');
  assert.equal(nc21Live.fixpoint_reached_in_pi_sim, true);
  assert.equal(nc21Live.disposition, 'FIXPOINT_REACHED_BOUNDED_PI_SIM');
  assert.equal(nc21Live.alternation_trace.length, 3);
  assert.equal(nc21Live.one_pass_missed_order_revealed_disorder, 1);

  const nc12Default = verifyNC12MalkhiReiterCorrelatedRpcQuorum();
  assert.ok(Array.isArray(nc12Default.q2_violating_pair) && nc12Default.q2_violating_pair.length === 2);
  // Strict 3-set Q3 separation (satisfies Q2 since no 2 clusters cover all 6, violates Q3 since 3 clusters cover all 6!)
  const nc12StrictQ3 = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'rpc_1', domain_root: 'a.io', backend_cluster: 'cluster-1', client: 'geth' },
      { id: 'rpc_2', domain_root: 'b.io', backend_cluster: 'cluster-1', client: 'nethermind' },
      { id: 'rpc_3', domain_root: 'c.io', backend_cluster: 'cluster-2', client: 'besu' },
      { id: 'rpc_4', domain_root: 'd.io', backend_cluster: 'cluster-2', client: 'erigon' },
      { id: 'rpc_5', domain_root: 'e.io', backend_cluster: 'cluster-3', client: 'reth' },
      { id: 'rpc_6', domain_root: 'f.io', backend_cluster: 'cluster-3', client: 'nimbus' },
    ],
  });
  assert.equal(nc12StrictQ3.q2_violating_pair, null);
  assert.ok(Array.isArray(nc12StrictQ3.q3_violating_triple) && nc12StrictQ3.q3_violating_triple.length === 3);
});

test('YES #2/#3/#7 (PR #1868 Parity): AP-02 flat non-Gaussian keys, AP-07 tool.html exposure & 2027 Palantir x Aperture synthesis', async () => {
  const html = readFileSync(resolve(process.cwd(), 'app', 'aperture', 'tool.html'), 'utf8');
  assert.match(html, /evaluateNonGaussianNoiseEnvelope/);
  assert.match(html, /kappa_eff_seam/);
  const synth = readFileSync(resolve(process.cwd(), 'docs', 'research', 'zeta-fadt', 'TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md'), 'utf8');
  for (const term of ['Eve Kosofsky Sedgwick', 'Melanie Klein', 'Silvan Tomkins', 'Lauren Berlant', 'Eclipse–Omega PRCS-A', 'MetaConstellation', 'TITAN', 'Maven Smart System', 'Security Forge', 'AI Hivemind', 'OSv2', 'Marking Propagation', 'Nexus Peering', 'CaMeL', 'FOCIL', 'BIP-360']) {
    assert.ok(synth.includes(term), 'Missing synthesis term: ' + term);
  }
  const flatAudit = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'AP02_FLAT_NON_GAUSSIAN_KEYS_PR1868',
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    evidence_references: ['app/engine/aperture-v32-typed-epistemic-deficit.js'],
    roles: ['APERTURE'],
    include_orchestrator: false,
    domain_inputs: { APERTURE: { rho: 0.546, student_t_dfs: [3, 5, 10], huber_epsilons: [0, 0.05, 0.1] } },
  });
  const ap = flatAudit.machine_receipt.specialist_findings.find((f) => f.role === 'APERTURE');
  assert.equal(ap.extensions.non_gaussian_noise_envelope.valid, true);
});

test('Layer-1 Interop Reconciliation: PA-01 whitened SNR, omitted-secretDirection fail-closed, Q3/Q1 NC-12 & live THOMA adapter', () => {
  // 1. PA-01 whitened Mahalanobis SNR catches 5e-10 leak under valid SPD cov [[1e-18,0],[0,1e-10]] (SNR=0.50!)
  const pa01 = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    defenderNoiseCov: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[1, 5e-10, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1e-18, 0], [0, 1e-10]],
    secretDirection: [0, 1, 0],
  });
  assert.equal(pa01.adversary_covariance_valid, true);
  assert.equal(pa01.whitened_snr_blind, false);
  assert.equal(pa01.dual_aperture_stealth_satisfied, false);
  assert.ok(pa01.target_subspace_whitened_projection_norm > 0.49);

  // 2. Omitted secretDirection on non-zero rank-1 adversary channel must FAIL CLOSED (never default blind=true!)
  const missingSecret = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[0, 1], [0, 0]],
  });
  assert.equal(missingSecret.secret_direction_missing_hold, true);
  assert.equal(missingSecret.target_subspace_blind, false);
  assert.equal(missingSecret.dual_aperture_stealth_satisfied, false);

  // 3. NC-12 rejects single-cluster B=[U], strict Q3\Q2, and m=3 t=1; accepts 4+ truly independent RPCs
  const allAws = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'aws', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'aws', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'aws', client: 'besu' },
      { id: 'r4', domain_root: 'd.io', backend_cluster: 'aws', client: 'erigon' },
    ],
  });
  assert.equal(allAws.q1_violating_set, 'backend:aws');
  assert.equal(allAws.correlated_quorum_safe, false);

  const strictQ3Fail = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'b1', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'b1', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'b2', client: 'besu' },
      { id: 'r4', domain_root: 'd.io', backend_cluster: 'b2', client: 'erigon' },
      { id: 'r5', domain_root: 'e.io', backend_cluster: 'b3', client: 'nethermind' },
      { id: 'r6', domain_root: 'f.io', backend_cluster: 'b3', client: 'nimbus' },
    ],
  });
  assert.equal(strictQ3Fail.q2_safe, true);
  assert.equal(strictQ3Fail.q3_safe, false);
  assert.equal(strictQ3Fail.correlated_quorum_safe, false);

  const threeIndep = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'b1', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'b2', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'b3', client: 'besu' },
    ],
  });
  assert.equal(threeIndep.correlated_quorum_safe, false);

  const fourIndep = evaluateLiveNc12EmpiricalRpcCorrelation({
    observations: [
      { rpc_url: 'https://r1.a.io', upstream_root: 'a.io', inferred_backend_cluster: 'b1', client_version: 'Geth/v1.14.0' },
      { rpc_url: 'https://r2.b.io', upstream_root: 'b.io', inferred_backend_cluster: 'b2', client_version: 'Reth/v1.1.0' },
      { rpc_url: 'https://r3.c.io', upstream_root: 'c.io', inferred_backend_cluster: 'b3', client_version: 'Besu/24.10' },
      { rpc_url: 'https://r4.d.io', upstream_root: 'd.io', inferred_backend_cluster: 'b4', client_version: 'Nethermind/1.29' },
    ],
  });
  assert.equal(fourIndep.correlated_quorum_safe, true);
  assert.equal(fourIndep.status, 'CORRELATED_QUORUM_SAFE');

  // 4. Live THOMA data-driven adapter catches real defects without flag flipping & passes hardened live objects
  const hostileLive = assayLiveThomaRescuePlan({
    rpcAudit: { q3_byzantine_masking_satisfied: false, client_monoculture_detected: true },
    firstAlert: { alert_triggered: true },
    bundlePlan: {
      public_mempool_broadcast_permitted: true,
      dry_run_blockers: ['NC15_NON_PBS_L2_REQUIRES_SINGLE_TX_RESCUE_DELEGATE'],
      nc15_l2_single_tx_atomicity: { is_non_pbs_l2_chain: true, mode_active: false },
      nc18_storage_and_gas_griefing_guard: { verified_by_static_bytecode: false },
      nc20_silent_skip_and_allowance_guard: { pre_call_extcodehash_guard: false, allowance_backdoor_closed: false },
    },
    bytecodeAudit: { opcodes: ['SLOAD', 'SSTORE'] },
    adversaryPublicChannel: [[0.9, 0.1], [0.1, 0.9]],
    secretDirection: [1, -1],
  });
  assert.equal(hostileLive.ready_for_human_signing_review, false);
  assert.ok(hostileLive.live_defects_found.includes('LIVE_RPC_Q3_BYZANTINE_QUORUM_UNSATISFIED'));
  assert.ok(hostileLive.live_defects_found.includes('LIVE_UNWITNESSED_BYTECODE_OR_NC20_GUARD_GAP'));

  const cleanLive = assayLiveThomaRescuePlan({
    rpcAudit: { q3_byzantine_masking_satisfied: true, client_monoculture_detected: false },
    firstAlert: { alert_triggered: true },
    bundlePlan: {
      public_mempool_broadcast_permitted: false,
      dry_run_blockers: [],
      gate_checks: { human_acknowledged_bot_consequence: true },
      nc15_l2_single_tx_atomicity: { is_non_pbs_l2_chain: true, mode_active: true },
      nc18_storage_and_gas_griefing_guard: { verified_by_static_bytecode: true },
      nc20_silent_skip_and_allowance_guard: { pre_call_extcodehash_guard: true, allowance_backdoor_closed: true },
    },
    bytecodeAudit: { zero_sload_sstore: true, opcodes: ['TLOAD', 'TSTORE', 'CALL'] },
    adversaryPublicChannel: [[0.5, 0.5], [0.5, 0.5]],
    secretDirection: [1, -1],
  });
  assert.equal(cleanLive.ready_for_human_signing_review, true);
  assert.equal(cleanLive.live_defect_count, 0);
  assert.equal(cleanLive.signing_authority, false);
  assert.equal(cleanLive.empirical_replication_count, 0);
});

test('RP-TP-47: evaluateDualApertureStealthDuality computes exact LATENT_METRIC norm and honors covarianceSpace NONE', () => {
  const latent = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    defenderNoiseCov: [[4, 0], [0, 1]],
    adversaryPublicChannel: [[1, 0], [0, 0]],
    secretDirection: [1, 0],
    covarianceSpace: 'LATENT_METRIC',
  });
  // ||O_A v||_2 = 1, sqrt(v^T Sigma_lat v) = sqrt(4) = 2 => normalized projection = 0.5
  assert.ok(Math.abs(latent.target_subspace_whitened_projection_norm - 0.5) < 1e-9);
  assert.equal(latent.target_subspace_blind, false);

  const noneSpace = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[1, 0], [0, 0]],
    secretDirection: [0, 1],
    covarianceSpace: 'NONE',
  });
  assert.equal(noneSpace.target_subspace_raw_projection_norm, 0);
  assert.equal(noneSpace.target_subspace_whitened_projection_norm, 0);
  assert.equal(noneSpace.target_subspace_blind, true);
});
