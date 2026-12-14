import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { APERTURE_V32_REPLAY_STABILITY } from '../app/engine/aperture-v32-typed-epistemic-deficit.js';
import {
  RECOVERY_MODES,
  verifyDualDigestEnvelope,
  clopperPearsonInterval,
  exactMcNemarTest,
  clusterAwareBootstrapCI,
  buildHierarchicalAncestryAudit,
  scanAdmittedPacketForEgressSafety,
  validateFrontierProviderResponse,
  invokeOptionalFrontierModelAdapter,
  runMockThreeArmFrontierComparison,
  runLatifaInquiryReserveSuite,
  runV21QualificationCampaign,
} from '../app/engine/reconstruction-lab/index.js';

test('DEF-11: Exact Clopper-Pearson intervals, exact paired McNemar test, degenerate bootstrap warning, and hierarchical ancestry audit', () => {
  // Exact 95% two-sided Clopper-Pearson at 6/6: lower = 0.025^(1/6) = 0.540742, upper = 1.0
  const cp6 = clopperPearsonInterval(6, 6, 0.05);
  assert.ok(Math.abs(cp6.lower - Math.pow(0.025, 1 / 6)) < 1e-4, `Got ${cp6.lower}`);
  assert.equal(cp6.upper, 1);

  // Exact one-sided upper bound at 0/10 = 1 - 0.05^(1/10) = 0.258866
  const cp0 = clopperPearsonInterval(0, 10, 0.05);
  assert.equal(cp0.lower, 0);
  assert.ok(Math.abs(cp0.one_sided_upper - (1 - Math.pow(0.05, 1 / 10))) < 1e-4);

  // Exact two-sided McNemar on (5, 0) discordant pairs = 2 * 0.5^5 = 0.0625 (NOT significant at 0.05!)
  const mc5 = exactMcNemarTest(5, 0);
  assert.equal(mc5.two_sided_p_value, 0.0625);
  assert.equal(mc5.significant_at_0_05, false);

  // Exact two-sided McNemar on (6, 0) discordant pairs = 2 * 0.5^6 = 0.03125 (significant at 0.05)
  const mc6 = exactMcNemarTest(6, 0);
  assert.equal(mc6.two_sided_p_value, 0.03125);
  assert.equal(mc6.significant_at_0_05, true);

  // Degenerate zero-variance cluster bootstrap MUST warn and pair exact Clopper-Pearson CI!
  const allOnes = [
    { clusterId: 'C1', value: 1 }, { clusterId: 'C1', value: 1 },
    { clusterId: 'C2', value: 1 }, { clusterId: 'C2', value: 1 },
    { clusterId: 'C3', value: 1 }, { clusterId: 'C3', value: 1 },
    { clusterId: 'C4', value: 1 }, { clusterId: 'C4', value: 1 },
    { clusterId: 'C5', value: 1 }, { clusterId: 'C5', value: 1 },
    { clusterId: 'C6', value: 1 }, { clusterId: 'C6', value: 1 },
  ];
  const boot = clusterAwareBootstrapCI(allOnes, { seed: 6132026 });
  assert.equal(boot.degenerate_bootstrap_warning, true);
  assert.ok(boot.exact_cluster_clopper_pearson.lower < 0.60);

  // Hierarchical ancestry audit distinguishes levels and marks DEFF strictly as planning heuristic
  const anc = buildHierarchicalAncestryAudit([
    { source_cluster_id: 'S1', variant_id: 'V1', contributor_id: 'C1', template_id: 'T1' },
    { source_cluster_id: 'S1', variant_id: 'V2', contributor_id: 'C1', template_id: 'T1' },
    { source_cluster_id: 'S2', variant_id: 'V1', contributor_id: 'C1', template_id: 'T1' },
    { source_cluster_id: 'S2', variant_id: 'V2', contributor_id: 'C1', template_id: 'T1' },
  ]);
  assert.equal(anc.raw_trial_count, 4);
  assert.equal(anc.distinct_source_clusters, 2);
  assert.equal(anc.distinct_contributors, 1);
  assert.ok(anc.super_cluster_warning !== null);
  assert.ok(anc.planning_heuristic_only.disclaimer.includes('planning heuristic ONLY'));
});

test('DEF-08 (Section X): Frontier adapter blocks PII/custody even with caller flag false, validates schemas, preserves raw errors under veto, and qualifies 3-arm mock harness', async () => {
  // 1. Automated egress firewall blocks leaked email/API key/ground_truth EVEN IF containsPrivateCustodyMaterial is false!
  let providerCalled = false;
  const shouldNotBeCalled = async () => { providerCalled = true; return {}; };
  const blockedPii = await invokeOptionalFrontierModelAdapter({
    authorizedProviderFn: shouldNotBeCalled,
    admittedPacket: { text: 'Contact alice@example.com with sk-1234567890abcdefghij' },
    targetProperty: 'input_content',
    containsPrivateCustodyMaterial: false,
  });
  assert.equal(providerCalled, false);
  assert.equal(blockedPii.recovery_mode, RECOVERY_MODES.ABSTENTION);
  assert.equal(blockedPii.admitted_evidence.egress_firewall_blocked, true);

  const blockedKey = scanAdmittedPacketForEgressSafety({ ok: 'text', nested: { custodianOpeningSecret: 'abc' } });
  assert.equal(blockedKey.admissible_for_egress, false);

  // 2. Strict schema validation rejects non-simplex posteriorDistribution
  const badSchema = validateFrontierProviderResponse({
    recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
    posteriorDistribution: { A: 0.9, B: 0.9 },
  });
  assert.equal(badSchema.valid, false);

  const badReceipt = await invokeOptionalFrontierModelAdapter({
    authorizedProviderFn: async () => ({
      recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
      posteriorDistribution: { A: 0.9, B: 0.9 },
    }),
    admittedPacket: { text: 'Clean synthetic observation.' },
    targetProperty: 'input_content',
  });
  assert.equal(badReceipt.recovery_mode, RECOVERY_MODES.FAILURE);
  assert.equal(badReceipt.adjudicated_output.rejected_fail_closed, true);

  // 3. Deterministic veto MUST preserve raw_model_output error unconcealed!
  const vetoedReceipt = await invokeOptionalFrontierModelAdapter({
    authorizedProviderFn: async () => ({
      providerId: 'local-mock',
      modelId: 'mock-v1',
      isLocalMock: true,
      recoveryMode: RECOVERY_MODES.PROBABILISTIC_INFERENCE,
      candidate: 'WRONG_HALLUCINATED_ID',
      candidates: ['WRONG_HALLUCINATED_ID'],
      posteriorDistribution: { WRONG_HALLUCINATED_ID: 0.85, OTHER: 0.15 },
      usage: { input_tokens: 100, output_tokens: 20, cost_usd: 0 },
    }),
    admittedPacket: { text: 'Clean synthetic text.' },
    targetProperty: 'input_content',
    deterministicAdjudicatorFn: async () => ({
      veto: true,
      overrideRecoveryMode: RECOVERY_MODES.ABSTENTION,
      overrideCandidate: null,
      reason: 'Insufficient deterministic support.',
    }),
  });
  assert.equal(vetoedReceipt.recovery_mode, RECOVERY_MODES.ABSTENTION);
  assert.equal(vetoedReceipt.candidate_reconstruction, null);
  assert.equal(vetoedReceipt.raw_model_output.candidate_reconstruction, 'WRONG_HALLUCINATED_ID');
  assert.equal(vetoedReceipt.adjudicated_output.deterministic_veto_applied, true);
  assert.equal(vetoedReceipt.adjudicated_output.raw_model_error_preserved, true);

  // 4. Local Mock Three-Arm Frontier Comparison (hosted execution strictly HELD!)
  const threeArm = await runMockThreeArmFrontierComparison();
  assert.equal(threeArm.hosted_execution_status, 'HELD_PENDING_HUMAN_AUTHORIZATION');
  assert.ok(threeArm.summary.arm_B_frontier_only_mock.unsupported_false_claims > 0, 'Mock Arm B exhibits realistic false claims on absent/twin cases');
  assert.ok(threeArm.summary.arm_C_hybrid_mock.vetoes_applied > 0);
  assert.equal(threeArm.summary.arm_C_hybrid_mock.all_raw_errors_preserved_separately, true);
  assert.ok(threeArm.summary.arm_C_hybrid_mock.unsupported_false_claims < threeArm.summary.arm_B_frontier_only_mock.unsupported_false_claims);
});

test('DEF-14 (Section XI): Latifa Inquiry Reserve probes all 6 open questions while preserving canonical Aperture hold untouched', async () => {
  const res = await runLatifaInquiryReserveSuite();
  assert.equal(res.canonical_aperture_hold, 'HELD_NOT_YET_WITNESSED');
  assert.equal(APERTURE_V32_REPLAY_STABILITY, 'HELD_NOT_YET_WITNESSED');
  assert.equal(res.inquiries.inquiries_1_and_2_anisotropic_and_relational.anisotropic_susceptibility_observed, true);
  assert.equal(res.inquiries.inquiry_4_epistemic_hysteresis.permutation_count, 24);
  assert.equal(res.inquiries.inquiry_4_epistemic_hysteresis.deterministic_ach_order_invariant, true);
  assert.equal(res.inquiries.inquiry_4_epistemic_hysteresis.recency_hysteresis_detected, true);
  assert.equal(res.inquiries.inquiry_5_lab_classification_stability.canonical_aperture_modified, false);
  assert.equal(res.inquiries.inquiry_5_lab_classification_stability.canonical_aperture_hold_closed, false);
  assert.equal(res.inquiries.inquiry_5_lab_classification_stability.rupture_classifier_deterministic_replay, true);
  assert.equal(res.inquiries.inquiry_6_cross_representation_generalization.anchor_free_paraphrase_probe.recovered, false);
});

test('Section IX: Custody-enforced V2.1 Qualification Campaign passes engineering checks, preserves failures, and maintains deterministic canonical digest', async () => {
  const r1 = await runV21QualificationCampaign({ seed: 6132026 });
  await new Promise((res) => setTimeout(res, 15));
  const r2 = await runV21QualificationCampaign({ seed: 6132026 });

  assert.equal(r1.scientific_claim_status.campaign_engineering_checks_passed, true, JSON.stringify(r1.scientific_claim_status.checks));
  assert.equal(r1.custody_enforcement_summary.all_closed_trials_custody_enforced, true);
  assert.ok(r1.custody_enforcement_summary.custody_sessions_executed >= 200);
  assert.equal(r1.quarantined_v2_developmental_inheritance.fresh_blind_credit_granted, 0);
  assert.equal(r1.scientific_claim_status.fresh_external_blind_qualification_status, 'UNEARNED_AWAITING_PARTICIPANT_SALON_CHALLENGES');
  assert.equal(r1.scientific_claim_status.canonical_aperture_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.equal(r1.scientific_claim_status.western_horizon_golden_egg, 'UNEARNED');

  // Genuine closed-candidate failures MUST be preserved transparently (NOT hidden to manufacture 100%!)
  assert.ok(r1.preserved_failures_and_counterexamples.length > 0);
  assert.ok(r1.comparable_closed_baselines['hybrid-philological-anchor'].top1_accuracy < 1.0, 'Hard V2.1 benchmark should expose genuine closed-candidate failures');

  // Open-candidate lane succeeds on recoverable concealed properties with 0 false reconstructions and 0 echo credit
  assert.equal(r1.open_candidate_property_lane.candidate_pool_used, false);
  assert.equal(r1.open_candidate_property_lane.observed_echo_credit_granted, 0);
  assert.equal(r1.open_candidate_property_lane.false_reconstruction_count, 0);
  assert.equal(r1.open_candidate_property_lane.supported_inferential_recovery_rate, 1);
  assert.equal(r1.open_candidate_property_lane.appropriate_uncertainty_rate, 1);

  // Dual-digest verification across two runs
  assert.equal(r1.canonical_scientific_sha256, r2.canonical_scientific_sha256);
  assert.notEqual(r1.execution_receipt_sha256, r2.execution_receipt_sha256);
  assert.equal((await verifyDualDigestEnvelope(r1.dual_digest_envelope)).valid, true);

  // CLI runner executes cleanly with real L2 OS subprocess isolation
  const cliOut = execFileSync(process.execPath, ['scripts/run-reconstruction-lab-qualification-v21.mjs', '--seed', '6132026'], {
    encoding: 'utf8',
  });
  assert.ok(cliOut.includes('ALL PASSED'));
  assert.ok(cliOut.includes('Subprocess L2 Runs: 6'));
});
