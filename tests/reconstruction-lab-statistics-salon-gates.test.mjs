import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  negativeControlUpperBound,
  wilsonScoreInterval,
  evaluateProbabilisticForecasts,
  clusterAwareBootstrapCI,
  holmBonferroniAdjust,
  buildMultidimensionalEvaluationProfile,
} from '../app/engine/reconstruction-lab/forensic-statistics.js';
import {
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  commitSalonReconstruction,
  revealSalonGroundTruth,
  transitionSalonTerminal,
  auditSalonBlindEligibility,
} from '../app/engine/reconstruction-lab/salon-packets.js';
import { runFullQualificationSuite } from '../app/engine/reconstruction-lab/qualification-suite.js';

test('Section XVI: Negative-control upper confidence bound 1 - 0.05^(1/n), Murphy decomposition, cluster bootstrap, and Holm-Bonferroni', () => {
  const b20 = negativeControlUpperBound(20, 0.05);
  assert.ok(Math.abs(b20.upper_bound - (1 - Math.pow(0.05, 1 / 20))) < 1e-5);
  assert.equal(b20.zero_failure_rate_established, false);

  const w = wilsonScoreInterval(0, 20);
  assert.equal(w.estimate, 0);
  assert.ok(w.upper > 0.14 && w.upper < 0.18);

  const forecasts = [
    { probabilities: { A: 0.9, B: 0.1 }, trueLabel: 'A' },
    { probabilities: { A: 0.9, B: 0.1 }, trueLabel: 'A' },
    { probabilities: { A: 0.2, B: 0.8 }, trueLabel: 'B' },
    { probabilities: { A: 0.2, B: 0.8 }, trueLabel: 'A' },
  ];
  const scored = evaluateProbabilisticForecasts(forecasts);
  assert.ok(scored.brier_score_multiclass > 0);
  assert.ok(scored.log_loss_bits > 0);
  assert.equal(scored.murphy_decomposition_top_event.calibration_separated_from_discrimination, true);

  // Cluster bootstrap collapses 12 variants from 3 sources into 3 independent clusters
  const obs = [
    { clusterId: 'S1', value: 1 }, { clusterId: 'S1', value: 1 }, { clusterId: 'S1', value: 1 }, { clusterId: 'S1', value: 1 },
    { clusterId: 'S2', value: 1 }, { clusterId: 'S2', value: 1 }, { clusterId: 'S2', value: 1 }, { clusterId: 'S2', value: 1 },
    { clusterId: 'S3', value: 0 }, { clusterId: 'S3', value: 0 }, { clusterId: 'S3', value: 0 }, { clusterId: 'S3', value: 0 },
  ];
  const ci = clusterAwareBootstrapCI(obs, { seed: 42 });
  assert.equal(ci.raw_observation_count, 12);
  assert.equal(ci.effective_independent_clusters, 3);
  assert.equal(ci.variants_collapsed_into_clusters, true);

  const holm = holmBonferroniAdjust([
    { id: 't1', pValue: 0.01 },
    { id: 't2', pValue: 0.04 },
    { id: 't3', pValue: 0.20 },
  ]);
  assert.equal(holm.results[0].rejected_at_alpha, true);
  assert.equal(holm.results[1].rejected_at_alpha, false); // 0.04 * 2 = 0.08 > 0.05

  const profile = buildMultidimensionalEvaluationProfile({
    unitOfAnalysis: 'cluster',
    primaryOutcome: 'content',
    baselineName: 'prior',
    totalPlannedRuns: 10,
    completedRuns: 9,
    excludedRuns: [{ id: 'run-7', reason: 'timeout' }],
    negativeControlTrials: 20,
    negativeControlFailures: 0,
  });
  assert.equal(profile.singular_aggregate_score_refused, true);
  assert.equal(profile.run_accounting.missing_or_excluded_count, 1);
});

test('Gate G: Salon rejects illegal transitions and permanently exhausts blind eligibility post-revelation', async () => {
  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-ILLEGAL-01',
    estate: EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR,
    authorCollaborator: 'Tawanna',
    targetProperty: 'input_content',
  });
  // Cannot reveal directly from DRAFT!
  await assert.rejects(
    () => revealSalonGroundTruth(draft, { groundTruthPayload: 'x', saltHex: 'a'.repeat(64) }),
    /ILLEGAL_SALON_STATE_TRANSITION/,
  );
  const { packet: committed, custodianOpeningSecret } = await commitSalonChallenge(draft, {
    groundTruthPayload: { secret: 'S1' },
  });
  const admitted = await admitSalonObservation(committed, {
    apertureController: 'Atilla',
    observationZ: { z: 'obs' },
  });
  const submitted = await commitSalonReconstruction(admitted, {
    collaboratorId: "O'Malley",
    methodologyDescriptor: 'test-method',
    apparatusRevision: '2.0',
    candidateReceipt: { target_property: 'input_content', candidate_reconstruction: 'S1' },
  });
  const revealed = await revealSalonGroundTruth(submitted, {
    groundTruthPayload: { secret: 'S1' },
    saltHex: custodianOpeningSecret.saltHex,
  });
  assert.equal(revealed.blind_evidence_exhausted, true);
  assert.equal(auditSalonBlindEligibility(revealed).eligible_as_independent_blind_evidence, false);
  await assert.rejects(
    () => commitSalonReconstruction(revealed, {
      collaboratorId: 'Latecomer',
      methodologyDescriptor: 'cheating',
      apparatusRevision: '2.1',
      candidateReceipt: { target_property: 'input_content', candidate_reconstruction: 'S1' },
    }),
    /CANNOT_COMMIT_RECONSTRUCTION_IN_STATE/,
  );
  const inv = transitionSalonTerminal(draft, SALON_LIFECYCLE_STATES.INVALIDATED, 'Contaminated before commit.');
  assert.equal(inv.state, SALON_LIFECYCLE_STATES.INVALIDATED);
});

test('Gates A-H: Full Qualification Suite passes all 8 controlled gates and operator UI assets exist cleanly', async () => {
  const report = await runFullQualificationSuite({ seed: 6132026 });
  assert.equal(report.scientific_qualification_status.overall_controlled_gates_passed, true);
  assert.equal(report.scientific_qualification_status.gates_passed_count, 8);
  assert.equal(report.scientific_qualification_status.western_horizon_status, 'UNEARNED');
  assert.ok(report.documented_counterexamples.length >= 6);
  assert.ok(report.failed_experiments_recorded.length > 0);
  assert.ok(fs.existsSync('app/wild-field/reconstruction-lab/index.html'));
  assert.ok(fs.existsSync('app/wild-field/reconstruction-lab/lab-ui.js'));
  assert.ok(fs.existsSync('app/wild-field/reconstruction-lab/styles.css'));
});
