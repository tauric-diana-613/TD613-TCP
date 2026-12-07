import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  executeSpecialistRole,
  runOrchestrationDecision
} from '../app/engine/dollhouse-ablation-harness.js';
import { runDollhouseSkillAudit } from '../app/engine/dollhouse-skill-dispatcher.js';
import {
  auditDollhouseWitnessPlan,
  DOLLHOUSE_WITNESS_PLAN_SCHEMA
} from '../app/engine/dollhouse-witness-plan.js';
import {
  AVAILABLE_INSTRUMENTS,
  DESIGN_APERTURE_INHERITANCE_BOUNDARY,
  runDollhouseDesignCycle
} from '../app/engine/dollhouse-design-conductor.js';
import {
  APERTURE_DOLLHOUSE_INHERITANCE_SCHEMA,
  runApertureDollhouseInheritanceCheck
} from '../scripts/aperture-dollhouse-inheritance-check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

test('I.A ablation harness dispatches scalar-only Aperture epistemic-deficit specs genuinely (no MALFORMED_OBSERVATION_SCHEMA)', () => {
  const scalarAskNothing = executeSpecialistRole('APERTURE', {
    latent_dimension: 2,
    current_rank: 2,
    sigma_min: 1.0,
    condition_number: 1.0,
    sigma_min_floor: 0.25,
    condition_number_ceiling: 10,
    uncertainty_status: 'VALID_DECLARED'
  });
  assert.equal(scalarAskNothing.verdict, 'SUPPORTED');
  assert.equal(scalarAskNothing.status, 'NO_VIOLATION_DETECTED');
  assert.equal(scalarAskNothing.aperture_adjudication.mode, 'SCALAR_ONLY');
  assert.equal(scalarAskNothing.aperture_adjudication.operator_disposition, 'ASK_NOTHING');

  const scalarFragile = executeSpecialistRole('APERTURE', {
    latent_dimension: 2,
    current_rank: 2,
    sigma_min: 1e-4,
    condition_number: 5000,
    sigma_min_floor: 0.25,
    condition_number_ceiling: 10,
    uncertainty_status: 'VALID_DECLARED'
  });
  assert.equal(scalarFragile.verdict, 'HELD');
  assert.equal(scalarFragile.status, 'VIOLATION_DETECTED');
  assert.equal(scalarFragile.aperture_adjudication.operator_deficit_class, 'NUMERICAL_STABILITY_DEFICIT');

  const scalarUndeclared = executeSpecialistRole('APERTURE', {
    latent_dimension: 2,
    current_rank: 1,
    sigma_min: 0,
    condition_number: 2000,
    sigma_min_floor: 0.25,
    condition_number_ceiling: 10
  });
  assert.equal(scalarUndeclared.verdict, 'HELD');
  assert.equal(scalarUndeclared.aperture_adjudication.operator_disposition, 'ABSTAIN');
  assert.equal(scalarUndeclared.aperture_adjudication.operator_deficit_class, 'UNDECLARED_OPERATOR_GEOMETRY');
});

test('I.A ablation harness & Orchestrator preserve the five-way candidate-pool distinction', () => {
  // 1. Legitimate deficit without candidate pool declared
  const noPool = runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  assert.equal(noPool.decision, 'SUPPORTED');
  assert.equal(noPool.findings[0].aperture_adjudication.operator_disposition, 'PROPOSE');
  assert.equal(noPool.findings[0].aperture_adjudication.candidate_pool_status, 'NO_CANDIDATE_POOL_DECLARED');

  // 2. Legitimate deficit with qualified intermediate rank-lifting probe (nullity 2 -> 1)
  const qualified = runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 1, 1], [1, 1, 1]],
      candidate_probes: [[1, 1, 1], [1, -1, 0], [1, 1, -2]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 0.1,
      condition_number_ceiling: 10
    }
  });
  assert.equal(qualified.decision, 'SUPPORTED');
  assert.equal(qualified.findings[0].aperture_adjudication.candidate_pool_status, 'QUALIFIED_CANDIDATE_FOUND');
  assert.equal(qualified.findings[0].aperture_adjudication.best_candidate_recommendation, 'ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE');
  assert.equal(qualified.findings[0].aperture_adjudication.best_candidate_remaining_nullity, 1);

  // 3. Legitimate deficit with explicit empty/exhausted candidate pool -> HELD
  const exhausted = runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0]],
      candidate_probes: [],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  assert.equal(exhausted.decision, 'HELD');
  assert.equal(exhausted.findings[0].status, 'CANDIDATE_POOL_UNQUALIFIED_OR_EXHAUSTED');
  assert.equal(exhausted.findings[0].aperture_adjudication.candidate_pool_status, 'CANDIDATE_POOL_UNAVAILABLE_OR_EXHAUSTED');

  // 4. Legitimate deficit whose supplied candidates all fail qualification (candidate ABSTAIN) -> HELD
  const allFailed = runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0]],
      candidate_probes: [[1, 1e-5], [2, 0]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  assert.equal(allFailed.decision, 'HELD');
  assert.equal(allFailed.findings[0].status, 'CANDIDATE_POOL_UNQUALIFIED_OR_EXHAUSTED');
  assert.equal(allFailed.findings[0].aperture_adjudication.candidate_probe_disposition, 'ABSTAIN');
  assert.equal(allFailed.findings[0].aperture_adjudication.candidate_pool_status, 'ALL_CANDIDATES_FAILED_QUALIFICATION');

  // 5. Justified ASK_NOTHING is NOT overturned by redundant/irrelevant candidate pool
  const askNothingRedundant = runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0], [0, 1]],
      candidate_probes: [[2, 0]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  assert.equal(askNothingRedundant.decision, 'SUPPORTED');
  assert.equal(askNothingRedundant.findings[0].aperture_adjudication.operator_disposition, 'ASK_NOTHING');
  assert.equal(askNothingRedundant.findings[0].aperture_adjudication.candidate_pool_status, 'IRRELEVANT_OR_REDUNDANT_POOL_UNDER_ASK_NOTHING');
});

test('I.B skill dispatcher exposes evaluateCandidateProbeStability and fail-closed covariance-only validation', async () => {
  // Explicit candidate_probe_stability under correlated observation noise
  const corrRes = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'TEST_CORRELATED_NOISE_PROBES',
    roles: ['APERTURE'],
    include_orchestrator: true,
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    domain_inputs: {
      APERTURE: {
        current_operator: [[1, 0]],
        candidate_probes: [[0, 1], [1, 1]],
        covariance_space: 'OBSERVATION_NOISE',
        observation_noise_covariance: [[1, 0.9], [0.9, 1]],
        uncertainty_status: 'VALID_DECLARED',
        sigma_min_floor: 0.1,
        condition_number_ceiling: 10
      }
    }
  });
  const corrFinding = corrRes.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE');
  assert.equal(corrFinding.verdict, 'SUPPORTED');
  assert.equal(corrFinding.extensions.candidate_probe_stability.disposition, 'PROPOSE');
  assert.equal(corrFinding.extensions.candidate_probe_stability.best_candidate.index, 1);
  assert.equal(corrFinding.extensions.candidate_probe_stability.covariance_space, 'OBSERVATION_NOISE');

  // Valid covariance alone MUST hold fail-closed (never acquires standing as complete valid observation model)
  const covValidOnly = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'TEST_COVARIANCE_ONLY_VALID',
    roles: ['APERTURE'],
    include_orchestrator: true,
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    domain_inputs: {
      APERTURE: {
        covariance_validation: {
          covariance_matrix: [[1, 0.2], [0.2, 1]],
          expected_dimension: 2
        }
      }
    }
  });
  const covValidFinding = covValidOnly.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE');
  assert.equal(covValidOnly.machine_receipt.overall_decision, 'HELD');
  assert.equal(covValidFinding.verdict, 'HELD');
  assert.equal(covValidFinding.status, 'COVARIANCE_ONLY_INCOMPLETE_OBSERVATION_MODEL');
  assert.equal(covValidFinding.extensions.covariance_validation.valid, true);
  assert.equal(covValidFinding.extensions.covariance_validation.observation_model_complete, false);

  // Invalid covariance alone rejects fail-closed under INVALID_NOISE_GEOMETRY
  const covInvalidOnly = await runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'TEST_COVARIANCE_ONLY_INVALID',
    roles: ['APERTURE'],
    include_orchestrator: true,
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    domain_inputs: {
      APERTURE: {
        covariance_validation: {
          covariance_matrix: [[1, 2], [2, 1]],
          expected_dimension: 2
        }
      }
    }
  });
  const covInvalidFinding = covInvalidOnly.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE');
  assert.equal(covInvalidOnly.machine_receipt.overall_decision, 'HELD');
  assert.equal(covInvalidFinding.verdict, 'HELD');
  assert.equal(covInvalidFinding.extensions.covariance_validation.valid, false);
  assert.ok(covInvalidFinding.infractions.includes('INVALID_NOISE_GEOMETRY'));
});

test('I.C witness plan preserves v3.3-alpha rank-restricted metrics, covariance assumptions, and pool status', () => {
  const receipt = auditDollhouseWitnessPlan({
    schema: DOLLHOUSE_WITNESS_PLAN_SCHEMA,
    source_revision: 'b'.repeat(40),
    execution: false,
    claims: [{
      id: 'claim-v33-metrics',
      claim_class: 'INVERSE_MEASUREMENT_DESIGN',
      statement: 'Intermediate lift and correlated-noise assumptions remain legible in witness output.',
      extent: 'DECLARED_SCOPE_ONLY',
      observation_scope: { description: '3D glare rank-1 operator', objects: ['x1', 'x2', 'x3'], bounded: true },
      instrument: { id: 'aperture-v33', description: 'Aperture v3.3-alpha' },
      evidence_class: 'OFFLINE_TEST',
      positive_witness: { description: 'Probe [1,1,-2] lifts rank to 2 with kappa_eff=1', artifact_refs: ['fixture:p2'] },
      hostile_counterexample: { description: 'Probe [1,1,1] adds zero rank', artifact_refs: ['fixture:p0'] },
      unresolved_alternatives: ['UNIDENTIFIABLE_WIDENING'],
      required_next_observation: null,
      numerical_deficit_input: {
        current_operator: [[1, 1, 1], [1, 1, 1]],
        candidate_probes: [[1, 1, 1], [1, -1, 0], [1, 1, -2]],
        uncertainty_status: 'VALID_DECLARED',
        sigma_min_floor: 0.1,
        condition_number_ceiling: 10
      }
    }]
  });
  assert.equal(receipt.disposition, 'PROPOSE');
  const m = receipt.claims[0].aperture_v33_metrics;
  assert.equal(m.engine_capability_version, 'v3.3-alpha');
  assert.equal(m.full_operator_rank, 1);
  assert.equal(m.remaining_nullity, 2);
  assert.equal(m.full_space_condition_number, Infinity);
  assert.ok(Number.isFinite(m.rank_restricted_condition_number));
  assert.equal(m.covariance_space, 'NONE');
  assert.equal(m.covariance_modeling_assumption, 'UNWEIGHTED_UNIT_ISOTROPIC_DECLARATION');
  assert.equal(m.candidate_probe_disposition, 'PROPOSE');
  assert.equal(m.candidate_pool_status, 'QUALIFIED_CANDIDATE_FOUND');
  assert.equal(m.candidate_best_metrics.remaining_nullity, 1);
  assert.equal(m.threshold_declarations.sigma_min_floor, 0.1);
  assert.equal(m.threshold_declarations.condition_number_ceiling, 10);
  assert.equal(m.classification_replay_stability, 'HELD_NOT_YET_WITNESSED');
});

test('I.D Design Conductor preserves historical PHASONIC_COUNTERPOINT v3.2-alpha lineage and records v3.3-alpha audit callability separately', async () => {
  assert.equal(AVAILABLE_INSTRUMENTS.PHASONIC_COUNTERPOINT.lineage, 'Aperture v3.2-alpha Triple Overlay');
  assert.equal(DESIGN_APERTURE_INHERITANCE_BOUNDARY.retroactive_instrument_reattribution, false);
  assert.equal(DESIGN_APERTURE_INHERITANCE_BOUNDARY.auto_synthesizes_aperture_inputs, false);

  const designRes = await runDollhouseDesignCycle({
    seed: 'Aperture v3.3-alpha inheritance design boundary check',
    medium: 'SCHOLARLY',
    scientific_audit_requested: true,
    audit_roles: ['APERTURE'],
    audit_domain_inputs: {
      APERTURE: {
        current_operator: [[1, 0]],
        candidate_probes: [[0, 1], [1, 1]],
        covariance_space: 'OBSERVATION_NOISE',
        observation_noise_covariance: [[1, 0.9], [0.9, 1]],
        uncertainty_status: 'VALID_DECLARED',
        sigma_min_floor: 0.1,
        condition_number_ceiling: 10
      }
    }
  });
  const inh = designRes.scientific_companion_audit?.aperture_inheritance;
  assert.ok(inh, 'scientific_companion_audit.aperture_inheritance must be populated');
  assert.equal(inh.historical_instrument_lineage, 'Aperture v3.2-alpha Triple Overlay');
  assert.equal(inh.active_scientific_audit_capability_version, 'v3.3-alpha');
  assert.equal(inh.native_design_aperture_callability, 'CALLED_VIA_SCIENTIFIC_AUDIT_DOMAIN_INPUT');
  assert.equal(inh.auto_synthesized_aperture_input, false);
  assert.equal(inh.aperture_verdict, 'SUPPORTED');
  assert.ok(inh.aperture_operations_invoked.includes('candidate_probe_stability'));
});

test('IV read-only Aperture–Dollhouse inheritance checker verifies all ten strata distinctly', async () => {
  const report = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT });
  assert.equal(report.schema, APERTURE_DOLLHOUSE_INHERITANCE_SCHEMA);
  assert.equal(report.read_only, true);
  assert.equal(report.overall_repo_inheritance_status, 'PASS');
  assert.equal(report.authority.merge_authority, false);
  assert.equal(report.authority.release_authority, false);
  assert.equal(report.authority.classification_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.equal(Object.keys(report.strata).length, 10);
  for (const key of [
    'stratum_01_canonical_aperture_identity',
    'stratum_02_engine_identity_and_digest',
    'stratum_03_specialist_and_adapter_identities',
    'stratum_04_callable_operations',
    'stratum_05_behavioral_qualification',
    'stratum_06_orchestrator_disposition_preservation',
    'stratum_07_mathematical_reading_and_lineage'
  ]) {
    assert.equal(report.strata[key].status, 'PASS', `${key} must PASS`);
  }
  assert.equal(report.strata.stratum_08_exported_native_runtime_identity.status, 'NOT_WITNESSED');
  assert.equal(report.strata.stratum_10_installed_host_qualification.status, 'NOT_WITNESSED_SEPARATE_HOST');

  // Verify CLI execution works cleanly in --json mode
  const cliOut = execFileSync(process.execPath, [
    path.join(REPO_ROOT, 'scripts/aperture-dollhouse-inheritance-check.mjs'),
    '--json'
  ], { cwd: REPO_ROOT, encoding: 'utf8' });
  const parsed = JSON.parse(cliOut);
  assert.equal(parsed.overall_repo_inheritance_status, 'PASS');
});
