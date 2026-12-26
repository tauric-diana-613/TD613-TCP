import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  APERTURE_V32_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_STABILITY,
  evaluateNonGaussianNoiseEnvelope,
  runApertureV33ReplayEnvelopeQualification,
} from '../app/engine/aperture-v32-typed-epistemic-deficit.js';
import {
  evaluateApertureDroCrossEnvelope,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js';

test('RPB-B-15: Student-t (nu > 2) & Huber epsilon-contaminated noise balls reject invalid regimes and witness finite envelopes', () => {
  assert.equal(APERTURE_V32_REPLAY_STABILITY, 'HELD_NOT_YET_WITNESSED');

  const env = evaluateNonGaussianNoiseEnvelope({ rho: 0.546 });
  assert.equal(env.valid, true);
  assert.equal(env.disposition, 'BOUNDED_NON_GAUSSIAN_WITNESSED');
  assert.equal(env.student_t_envelope.length, 3);
  assert.equal(env.student_t_kappa_scale_invariant, true);
  assert.equal(env.huber_epsilon_envelope.length, 4);
  assert.equal(env.huber_monotonic_effective_rho, true);

  // Negative control 1: nu <= 2 infinite variance must REJECT
  const badNu = evaluateNonGaussianNoiseEnvelope({ rho: 0.546, student_t_dfs: [2, 5] });
  assert.equal(badNu.valid, false);
  assert.equal(badNu.disposition, 'REJECT');
  assert.equal(badNu.error_code, 'INFINITE_VARIANCE_DEGREES_OF_FREEDOM');

  // Negative control 2: epsilon >= 1 or < 0 must REJECT
  const badEpsHigh = evaluateNonGaussianNoiseEnvelope({ rho: 0.546, huber_epsilons: [0.1, 1.0] });
  assert.equal(badEpsHigh.valid, false);
  assert.equal(badEpsHigh.error_code, 'INVALID_HUBER_CONTAMINATION_EPSILON');

  const badEpsNeg = evaluateNonGaussianNoiseEnvelope({ rho: 0.546, huber_epsilons: [-0.05] });
  assert.equal(badEpsNeg.valid, false);
  assert.equal(badEpsNeg.error_code, 'INVALID_HUBER_CONTAMINATION_EPSILON');

  // AP-03 hostile controls: empty arrays & invalid adversarial_rho fail closed
  const emptyDfs = evaluateNonGaussianNoiseEnvelope({ rho: 0.546, student_t_dfs: [] });
  assert.equal(emptyDfs.valid, false);
  assert.equal(emptyDfs.disposition, 'REJECT');
  const badAdvRho = evaluateNonGaussianNoiseEnvelope({ rho: 0.546, adversarial_rho: 1.0 });
  assert.equal(badAdvRho.valid, false);
  assert.equal(badAdvRho.disposition, 'REJECT');

  // Replay envelope embeds non-Gaussian witness while preserving V3.2 immutable ceiling
  const qual = runApertureV33ReplayEnvelopeQualification();
  assert.equal(qual.status, APERTURE_V33_REPLAY_STABILITY);
  assert.equal(qual.v32_baseline_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.equal(qual.non_gaussian_noise_envelope.valid, true);
});

test('RPB-B-15: evaluateApertureDroCrossEnvelope couples Huber epsilon-ball to THOMA TV-ball DRO worst-case risk', () => {
  const cross = evaluateApertureDroCrossEnvelope({ rho: 0.546 });
  assert.equal(cross.valid, true);
  assert.equal(cross.disposition, 'COUPLED_APERTURE_DRO_ENVELOPE_WITNESSED');
  assert.equal(cross.coupled_huber_dro_curve.length, 4);
  assert.equal(cross.monotonic_dro_risk_under_contamination, true);
  assert.equal(cross.v32_baseline_replay_stability, 'HELD_NOT_YET_WITNESSED');

  const rejected = evaluateApertureDroCrossEnvelope({ rho: 0.546, studentTDfs: [1.5] });
  assert.equal(rejected.valid, false);
  assert.equal(rejected.error_code, 'INFINITE_VARIANCE_DEGREES_OF_FREEDOM');
});

test('RPB-B-14 & YES #2/#7 (AP-07 / AP-02): Aperture tool.html exposes evaluateNonGaussianNoiseEnvelope & kappa_eff_seam; dispatcher accepts flat student_t_dfs/huber_epsilons keys', async () => {
  const html = fs.readFileSync(path.join(process.cwd(), 'app', 'aperture', 'tool.html'), 'utf8');
  assert.match(html, /id="ed32ReplayEnvelopeBtn"/);
  assert.match(html, /id="ed32ReplayEnvelopeSvg"/);
  assert.match(html, /id="ed32ReplayEnvelopeOut"/);
  assert.match(html, /runReplayEnvelopeAssayUi/);
  assert.match(html, /evaluateNonGaussianNoiseEnvelope/);
  assert.match(html, /kappa_eff_seam/);

  const { runDollhouseSkillAudit } = await import('../app/engine/dollhouse-skill-dispatcher.js');
  const flatAudit = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'AP02_FLAT_NON_GAUSSIAN_KEYS_REGRESSION',
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    evidence_references: ['app/engine/aperture-v32-typed-epistemic-deficit.js'],
    roles: ['APERTURE'],
    include_orchestrator: false,
    domain_inputs: {
      APERTURE: {
        rho: 0.546,
        student_t_dfs: [3, 5, 10],
        huber_epsilons: [0, 0.05, 0.1],
      },
    },
  });
  const apFinding = flatAudit.machine_receipt.specialist_findings.find((f) => f.role === 'APERTURE');
  assert.ok(apFinding.extensions.non_gaussian_noise_envelope);
  assert.equal(apFinding.extensions.non_gaussian_noise_envelope.valid, true);
});
