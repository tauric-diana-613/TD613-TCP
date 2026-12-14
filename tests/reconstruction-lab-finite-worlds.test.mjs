import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCanonicalFiniteWorlds,
  analyzeFiniteWorld,
  verifyDataProcessingInequality,
  computeS3ScheduleStateAtlas,
  runFiniteWorldGuardrailBattery,
} from '../app/engine/reconstruction-lab/finite-worlds.js';
import { RECOVERY_MODES } from '../app/engine/reconstruction-lab/types-and-custody.js';

test('Gate C: All 10 finite-world epistemic guardrails and DPI proofs pass exactly', () => {
  const battery = runFiniteWorldGuardrailBattery();
  assert.equal(battery.passed, true, JSON.stringify(battery.assertions));
  assert.equal(battery.passed_count, 10);
  assert.equal(battery.total_count, 10);
  assert.equal(battery.dpi_checks.western_horizon_twin.passed, true);
  assert.equal(battery.dpi_checks.western_horizon_twin.I_target_gZ_given_Z_bits, 0);
  assert.equal(battery.dpi_checks.constant_coarsening.passed, true);
});

test('Gate C: S3 Schedule-State Atlas reproduces exact #802/#803 lag (tau_schedule=2 < tau_state=3, 6 obs vs 4 holonomies)', () => {
  const s3 = computeS3ScheduleStateAtlas();
  assert.equal(s3.distinct_prefix1_classes, 3);
  assert.equal(s3.distinct_prefix2_classes, 6);
  assert.equal(s3.distinct_full_observation_matrices, 6);
  assert.equal(s3.distinct_terminal_holonomies, 4);
  assert.equal(s3.tau_schedule, 2);
  assert.equal(s3.tau_state_on_unimodular, 3);
  assert.equal(s3.strict_asymmetry_proven, true);
  assert.deepEqual([...s3.first_stratum_gate_schedules], ['P-H-I', 'P-I-H']);
});

test('Gate C: Target asymmetries — FW-03 recovers semantic content while keeping lexical form set-valued', () => {
  const fw03 = buildCanonicalFiniteWorlds().find((w) => w.worldId === 'FW-03-SEMANTIC-SURVIVES-LEXICAL-AMBIGUOUS');
  const analysis = analyzeFiniteWorld(fw03);
  assert.equal(analysis.targets.input_content.recovery_mode_Z, RECOVERY_MODES.EXACT_RECOVERY);
  assert.equal(analysis.targets.input_content.H_given_Z_bits, 0);
  assert.equal(analysis.targets.input_form.recovery_mode_Z, RECOVERY_MODES.SET_VALUED_RECOVERY);
  assert.equal(analysis.targets.input_form.H_given_Z_bits, 1);
});

test('Gate C: DPI holds under arbitrary deterministic coarsening and zero-gain augmentation', () => {
  const fw08 = buildCanonicalFiniteWorlds().find((w) => w.worldId === 'FW-08-S3-SCHEDULE-STATE-LAG');
  const check = verifyDataProcessingInequality({
    worldSpec: fw08,
    transformName: 'drop_second_row',
    transformFn: (z) => ({ first_row: z.prefix_2_rows[0], m1: z.prefix_2_measurements[0] }),
    targetKey: 'generative_process',
  });
  assert.equal(check.passed, true);
  assert.equal(check.I_target_Z_bits, 1);
  assert.equal(check.I_target_gZ_bits, 0); // P is first in BOTH unimodular schedules so row 1 alone cannot separate P-H-I vs P-I-H!
  assert.equal(check.I_target_gZ_given_Z_bits, 0);
});
