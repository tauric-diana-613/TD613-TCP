import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APERTURE_V32_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_ENVELOPE_SCHEMA,
  APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA,
  auditReplayEnvelopeStability,
  auditTypedEpistemicDeficit,
  classifyTypedEpistemicDeficit,
  runApertureV33ReplayEnvelopeQualification,
  selfTestTypedEpistemicDeficit
} from '../app/engine/aperture-v32-typed-epistemic-deficit.js';
import { releaseManifestFromMetadata } from '../scripts/lib/aperture-sync-lane.mjs';

const base = {
  latent_dimension: 2,
  current_rank: 2,
  sigma_min: 1,
  condition_number: 1,
  uncertainty_status: 'VALID_DECLARED',
  sigma_min_floor: 0.25,
  condition_number_ceiling: 10
};

const cases = [
  [{ ...base, current_rank: 1 }, 'STRUCTURAL_RANK_DEFICIT', 'PROPOSE'],
  [{ ...base, sigma_min: 0.1 }, 'NUMERICAL_STABILITY_DEFICIT', 'PROPOSE'],
  [base, 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT', 'ASK_NOTHING'],
  [{ ...base, uncertainty_status: 'UNDECLARED' }, 'UNDECLARED_OPERATOR_GEOMETRY', 'ABSTAIN'],
  [{ ...base, uncertainty_status: 'INCOMPLETE' }, 'NOISE_GEOMETRY_INCOMPLETE', 'ABSTAIN'],
  [{ ...base, uncertainty_status: 'INVALID' }, 'INVALID_NOISE_GEOMETRY', 'REJECT']
];

for (const [input, deficitClass, disposition] of cases) {
  const result = classifyTypedEpistemicDeficit(input);
  assert.equal(result.deficit_class, deficitClass);
  assert.equal(result.disposition, disposition);
  assert.equal(Object.isFrozen(result), true);
}

// Adjudicated TD613.APERTURE.V33.CANONICAL.SUCCESSION/V1 §II uncertainty semantics:
// omitted, null, empty-string, and explicit UNDECLARED -> UNDECLARED_OPERATOR_GEOMETRY / ABSTAIN.
for (const rawStatus of [undefined, null, '', '   ', 'UNDECLARED']) {
  const input = { ...base };
  if (rawStatus === undefined) delete input.uncertainty_status;
  else input.uncertainty_status = rawStatus;
  const classified = classifyTypedEpistemicDeficit(input);
  assert.equal(classified.deficit_class, 'UNDECLARED_OPERATOR_GEOMETRY');
  assert.equal(classified.disposition, 'ABSTAIN');
}
// Unrecognized uncertainty_status -> INVALID_NOISE_GEOMETRY / REJECT
const unrecognized = classifyTypedEpistemicDeficit({ ...base, uncertainty_status: 'UNKNOWN_MODE' });
assert.equal(unrecognized.deficit_class, 'INVALID_NOISE_GEOMETRY');
assert.equal(unrecognized.disposition, 'REJECT');
// Rejection precedence: invalid scalar state still rejects even when uncertainty is UNDECLARED
assert.equal(
  classifyTypedEpistemicDeficit({ ...base, current_rank: 3, uncertainty_status: 'UNDECLARED' }).deficit_class,
  'INVALID_DECLARED_OPERATOR_STATE'
);
assert.equal(
  classifyTypedEpistemicDeficit({ ...base, current_rank: 3 }).deficit_class,
  'INVALID_DECLARED_OPERATOR_STATE'
);
// Distinct Pedagogue companion cues for UNDECLARED vs INCOMPLETE vs INVALID
assert.equal(
  auditTypedEpistemicDeficit({ ...base, uncertainty_status: 'UNDECLARED' }).pedagogue_companion_cue,
  'DECLARE_OPERATOR_AND_UNCERTAINTY_GEOMETRY_BEFORE_CANDIDATE_COMPARISON'
);
assert.equal(
  auditTypedEpistemicDeficit({ ...base, uncertainty_status: 'INCOMPLETE' }).pedagogue_companion_cue,
  'SUPPLY_MISSING_UNCERTAINTY_COMPONENT_BEFORE_CANDIDATE_COMPARISON'
);
assert.equal(
  auditTypedEpistemicDeficit({ ...base, uncertainty_status: 'INVALID' }).pedagogue_companion_cue,
  'REPAIR_OR_REJECT_DECLARED_GEOMETRY_BEFORE_RANKING'
);
assert.throws(() => classifyTypedEpistemicDeficit({ ...base, sigma_min: 'missing' }), /must be finite/);

const receipt = auditTypedEpistemicDeficit({ ...base, sigma_min: 0.1 });
assert.equal(receipt.schema, APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA);
assert.equal(APERTURE_V32_REPLAY_STABILITY, 'HELD_NOT_YET_WITNESSED');
assert.equal(APERTURE_V33_REPLAY_STABILITY, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
assert.equal(receipt.classification_replay_stability, APERTURE_V33_REPLAY_STABILITY);
assert.equal(receipt.v32_baseline_replay_stability, APERTURE_V32_REPLAY_STABILITY);
assert.equal(receipt.replay_envelope_audit.status, APERTURE_V33_REPLAY_STABILITY);
assert.equal(receipt.replay_envelope_audit.diagnostic_stability_implies_question_selection_stability, false);
assert.equal(receipt.no_scalar_crown, true);
assert.equal(receipt.automatic_observation, false);
assert.equal(receipt.automatic_experiment_execution, false);
assert.equal(receipt.promotion_authority, false);
assert.equal(receipt.production_mutation, false);
assert.equal(receipt.human_closure_required, true);
assert.equal(Object.hasOwn(receipt, 'score'), false);
assert.equal(Object.isFrozen(receipt), true);
assert.equal(selfTestTypedEpistemicDeficit().status, 'pass');

// Positive & negative replay-envelope stability qualification controls (RPB-B-1)
const replayQual = runApertureV33ReplayEnvelopeQualification();
assert.equal(replayQual.schema, APERTURE_V33_REPLAY_ENVELOPE_SCHEMA);
assert.equal(replayQual.status, APERTURE_V33_REPLAY_STABILITY);
assert.equal(replayQual.diagnostic_replay_stable, true);
assert.equal(replayQual.correlated_noise_boundary_exposed, true);
assert.equal(replayQual.selection_flip_boundary_detected, true);
assert.equal(replayQual.selection_seam.low_choice, 'P_ORTH');
assert.equal(replayQual.selection_seam.high_choice, 'P_DIAG');
assert.equal(replayQual.held_out_consequence_envelope_bounded, true);
assert.ok(replayQual.max_boundary_regret_delta <= 0.05);
assert.equal(replayQual.diagnostic_stability_implies_question_selection_stability, false);
assert.equal(replayQual.no_scalar_crown, true);
assert.equal(replayQual.human_closure_required, true);

const regretFail = auditReplayEnvelopeStability({
  threshold_envelope_pct: 0.10,
  max_allowed_regret_delta: 0.05,
  held_out_boundary_regret_delta: 0.12
});
assert.equal(regretFail.status, 'HELD_BOUNDARY_REGRET_EXCEEDED');
assert.equal(regretFail.held_out_consequence_envelope_bounded, false);
assert.equal(regretFail.no_scalar_crown, true);

// AP-11 hostile controls: invalid threshold_envelope_pct & zero-regret spoofing cannot suppress computed regret
const badPct = auditReplayEnvelopeStability({ threshold_envelope_pct: 1.5 });
assert.equal(badPct.status, 'HELD_INVALID_THRESHOLD_ENVELOPE_PCT');
const spoofedZero = auditReplayEnvelopeStability({
  threshold_envelope_pct: 0.10,
  max_allowed_regret_delta: 0.05,
  held_out_boundary_regret_delta: 0
});
assert.ok(spoofedZero.max_boundary_regret_delta >= replayQual.max_boundary_regret_delta);

// AP-09 & kappa_eff_seam (YES #7): receipt.input exposes condition_number_full & rank_restricted_condition_number; replay audit exposes kappa_eff_seam (0.499/0.501)
const rankDefReceipt = auditTypedEpistemicDeficit({
  current_operator: [[1, 1], [1, 1]],
  covariance_space: 'OBSERVATION_NOISE',
  observation_noise_covariance: [[1, 0], [0, 1]],
  uncertainty_status: 'VALID_DECLARED'
});
assert.equal(rankDefReceipt.deficit_class, 'STRUCTURAL_RANK_DEFICIT');
assert.equal(rankDefReceipt.input.condition_number_full, Infinity);
assert.equal(Number.isFinite(rankDefReceipt.input.rank_restricted_condition_number), true);
assert.ok(replayQual.kappa_eff_seam);
assert.equal(replayQual.kappa_eff_seam.rho_low, 0.499);
assert.equal(replayQual.kappa_eff_seam.rho_high, 0.501);
assert.notEqual(replayQual.kappa_eff_seam.low_choice, replayQual.kappa_eff_seam.high_choice);

const tool = fs.readFileSync('app/aperture/tool.html', 'utf8');
assert.match(tool, /id="apertureV32TypedEpistemicDeficitContract"/);
assert.match(tool, /id="apertureV32ScanGrammarAddendum"/);
assert.match(tool, /window\.TD613_APERTURE_V32_EXPERIMENT_DESIGN=Object\.freeze/);
assert.match(tool, /classification_replay_stability:'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED'/);
assert.match(tool, /td613\.aperture\.diagnostic-receipt\/v3\.0-alpha/);
assert.match(tool, /td613\.aperture\.round-trip-receipt\/v3\.0-alpha/);
const runtime = tool.match(/<script id="apertureV32TypedEpistemicDeficitRuntime">([\s\S]*?)<\/script>/)?.[1] || '';
assert.doesNotMatch(runtime, /MutationObserver/);

const release = JSON.parse(fs.readFileSync('app/aperture/release.json', 'utf8'));
assert.equal(release.version, 'v3.3-alpha');
assert.equal(release.releaseDescriptor, 'Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction');
assert.equal(release.compatibility.phase4ReceiptSchemaVersion, 'v3.0-alpha');
assert.equal(release.compatibility.v3ProducerMayEmitV30BridgeReceipts, true);
assert.equal(release.experimentDesign.classificationReplayStability, APERTURE_V33_REPLAY_STABILITY);
assert.equal(release.experimentDesign.scalarScore, false);
assert.equal(release.experimentDesign.exploratoryResearchIncluded, false);

const regenerated = releaseManifestFromMetadata({
  version: 'v3.3-alpha',
  schema: 'td613-aperture/v3.3-alpha',
  featureVersion: 'v3.3-alpha-sequential-observation-and-stability-aware-reconstruction-runtime',
  doctrineKernelSchema: 'td613.aperture.doctrine-kernel/v2.9.4'
}, release);
assert.equal(regenerated.domeDiagnosticReceiptSchema, 'td613.aperture.diagnostic-receipt/v3.0-alpha');
assert.equal(regenerated.roundTripReceiptSchema, 'td613.aperture.round-trip-receipt/v3.0-alpha');
assert.equal(regenerated.observatory.tomographyReceiptSchema, 'td613.aperture.admissibility-tomography-receipt/v0.2');

console.log(JSON.stringify({
  ok: true,
  schema: receipt.schema,
  states: cases.length,
  replay_stability: receipt.classification_replay_stability,
  bridge_receipt_version: release.compatibility.phase4ReceiptSchemaVersion
}, null, 2));
