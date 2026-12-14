import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHILOLOGICAL_COORDINATES,
  DEFAULT_CALIBRATION_CORPUS,
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  extractPhilologicalFeatureVector,
  measureFinitePerturbationDisplacement,
  runPhilologicalSightSetting,
} from '../app/engine/reconstruction-lab/hush-perturbation-bench.js';
import {
  analyzeOperatorSpectrum,
  affineInvariantCovarianceDistance,
  buresWassersteinDistance,
  computeGaussianRateDistortion,
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
} from '../app/engine/reconstruction-lab/information-geometry.js';
import { runReciprocityConfrontation, runApertureSpectralInverseSolver } from '../app/engine/reconstruction-lab/reconstruction-engine.js';
import { RECOVERY_MODES } from '../app/engine/reconstruction-lab/types-and-custody.js';

test('Gate A & Section VI: 24-coordinate philological feature map & sight-setting preserve canonical Hush bit-identically', async () => {
  assert.equal(PHILOLOGICAL_COORDINATES.length, 24);
  const v = extractPhilologicalFeatureVector(DEFAULT_CALIBRATION_CORPUS[0].text);
  assert.equal(v.dimension, 24);
  assert.ok(v.vector.every((x) => Number.isFinite(x) && x >= 0 && x <= 1));

  const sight = await runPhilologicalSightSetting(DEFAULT_CALIBRATION_CORPUS);
  assert.equal(sight.canonical_hush_non_interference.preserved_bit_identical, true);
  assert.ok(sight.operator_reports.every((r) => r.test_retest_deterministic));
  assert.equal(sight.genre_topic_confounding.genre_confound_warning, true);
});

test('Section VI: Track R displacement gate rejects zero-displacement identity transform', () => {
  const txt = DEFAULT_CALIBRATION_CORPUS[0].text;
  const zeroDisp = measureFinitePerturbationDisplacement({
    sourceText: txt,
    transformedText: txt,
    perturbationId: 'T_IDENTITY',
    intendedFamilies: ['cadence'],
  });
  assert.equal(zeroDisp.displacement_verified, false);
  assert.equal(zeroDisp.norms.l2, 0);

  const tx = DEV_PERTURBATION_OPERATORS[5].apply(txt);
  const realDisp = measureFinitePerturbationDisplacement({
    sourceText: txt,
    transformedText: tx,
    perturbationId: 'T_MODEL_ASSISTED_SMOOTHING_SIM',
    intendedFamilies: ['discourse', 'register', 'orthography'],
  });
  assert.equal(realDisp.displacement_verified, true);
  assert.ok(realDisp.norms.l2 >= 0.05);
  assert.equal(HELD_OUT_NOVEL_PERTURBATIONS.length, 4);
});

test('Section X: Information geometry verifies anisotropic concealment, water-filling, SPD metrics, and contraction != erasure', () => {
  const aniso = runAnisotropicVisibilityExperiment();
  assert.ok(aniso.unconstrained_projection.aggregate_variance_retained > 0.95);
  assert.equal(aniso.unconstrained_projection.protected_coordinate_retained, 0);
  assert.equal(aniso.rate_distortion_comparison.unweighted_drops_protected, true);
  assert.equal(aniso.rate_distortion_comparison.weighted_preserves_protected, true);

  const cve = runContractionVsErasureExperiment();
  assert.equal(cve.contraction_does_not_entail_erasure_proven, true);
  assert.equal(cve.class_A_invertible_contraction.logically_reversible, true);
  assert.equal(cve.class_B_genuinely_lossy_projection.logically_reversible, false);

  // SPD covariance manifold distances satisfy identity & symmetry, reject indefinite matrices!
  const S1 = [[2, 0.5], [0.5, 1]];
  const S2 = [[3, -0.4], [-0.4, 2]];
  assert.equal(affineInvariantCovarianceDistance(S1, S1).distance, 0);
  assert.equal(buresWassersteinDistance(S1, S1).distance, 0);
  assert.equal(affineInvariantCovarianceDistance(S1, S2).distance, affineInvariantCovarianceDistance(S2, S1).distance);
  assert.equal(buresWassersteinDistance(S1, S2).distance, buresWassersteinDistance(S2, S1).distance);
  assert.equal(buresWassersteinDistance([[1, 0], [0, -1]], S1).valid, false);

  const spec = analyzeOperatorSpectrum([[2, 0], [0, 0.5]]);
  assert.equal(spec.algebraic_rank, 2);
  assert.ok(spec.entropy_effective_rank > 1 && spec.entropy_effective_rank < 2);

  const rd = computeGaussianRateDistortion({ eigenvalues: [4, 1], targetDistortion: 1.5 });
  assert.ok(rd.rate_bits > 0);
});

test('Gate H: Reciprocity confrontation exposes linkage under Hush surface shifts and utility trade-off under redaction', async () => {
  const rec = await runReciprocityConfrontation({ sourceCorpus: DEFAULT_CALIBRATION_CORPUS });
  assert.equal(rec.universal_protection_claimed, false);
  assert.equal(rec.safe_harbor_hush_loom_immunity_claimed, false);
  const t1 = rec.confrontations.find((c) => c.transformation_id === 'T1_HUSH_CHAT_SHORTHAND');
  const t4 = rec.confrontations.find((c) => c.transformation_id === 'T4_ANCHOR_REDACTED_PARAPHRASE');
  assert.ok(t1 && t4);
  assert.ok(t4.recoverability_under_qualified_reconstructor < t1.recoverability_under_qualified_reconstructor);
});

test('Aperture v3.3-alpha Fail-Closed Gate: full-rank operator abstains when uncertainty_status is UNDECLARED or INVALID', async () => {
  const undeclared = await runApertureSpectralInverseSolver({
    operatorMatrix: [[1, 0], [0, 1]],
    observationVector: [3, 4],
    uncertaintyStatus: 'UNDECLARED',
    covarianceSpace: 'NONE',
  });
  assert.equal(undeclared.recovery_mode, RECOVERY_MODES.ABSTENTION);
  assert.equal(undeclared.claim_ladder.rung, 0);

  const invalidCov = await runApertureSpectralInverseSolver({
    operatorMatrix: [[1, 0], [0, 1]],
    observationVector: [3, 4],
    uncertaintyStatus: 'VALID_DECLARED',
    covarianceSpace: 'OBSERVATION_NOISE',
    noiseCovariance: [[1, 0], [0, -1]], // indefinite!
  });
  assert.equal(invalidCov.recovery_mode, RECOVERY_MODES.ABSTENTION);
  assert.equal(invalidCov.claim_ladder.rung, 0);
});
