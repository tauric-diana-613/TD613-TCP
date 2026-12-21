import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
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
  HOST_RECEIPT_SCHEMA,
  REQUIRED_EXECUTABLE_MODULES,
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
  assert.equal(m.classification_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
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
  assert.equal(report.authority.classification_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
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
  assert.equal(parsed.execution_continuity.same_root_verified, true);
  assert.equal(parsed.execution_continuity.all_executed_digests_match_inspected, true);
});

function sha256File(absPath) {
  return createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function collectStaticJsClosure(repoRoot, seeds) {
  const seen = new Set();
  const queue = [...seeds];
  const importRe = /(?:from\s+|import\s*\(\s*|import\s+)['"](\.[^'"]+)['"]/g;
  while (queue.length > 0) {
    const rel = queue.pop();
    if (seen.has(rel)) continue;
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) continue;
    seen.add(rel);
    if (/\.(?:js|mjs)$/.test(rel)) {
      const text = fs.readFileSync(abs, 'utf8');
      let match;
      importRe.lastIndex = 0;
      while ((match = importRe.exec(text)) !== null) {
        const depAbs = path.resolve(path.dirname(abs), match[1]);
        const depRel = path.relative(repoRoot, depAbs).replace(/\\/g, '/');
        if (!depRel.startsWith('..') && fs.existsSync(depAbs)) {
          queue.push(depRel);
        }
      }
    }
  }
  return seen;
}

function createIsolatedRepoCopy(repoRoot) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-inh-root-'));
  const jsFiles = collectStaticJsClosure(repoRoot, [
    ...REQUIRED_EXECUTABLE_MODULES,
    'scripts/run-dollhouse-design.mjs',
    'scripts/run-dollhouse-skill-audit.mjs',
    'scripts/run-dollhouse-agent-audit.mjs',
    'scripts/run-dollhouse-portable-roundtrip.mjs',
    'scripts/run-pedagogue-design-gate.mjs'
  ]);
  const extraFiles = [
    'package.json',
    'app/aperture/release.json',
    'app/aperture/tool.html',
    'APERTURE.md',
    'DOLLHOUSE.md',
    '.agents/agents/dollhouse-aperture.md',
    '.agents/skills/dollhouse-audit/SKILL.md',
    '.agents/skills/dollhouse-audit/references/specialists.md',
    '.agents/skills/dollhouse-audit/references/examples.md',
    '.agents/skills/dollhouse-audit/references/cli.md',
    'dollhouse/lineage/README.md',
    'dollhouse/lineage/aperture-mathematical-cradle.md',
    'dollhouse/lineage/aperture-v33-mathematical-inheritance.md',
    'dollhouse/lineage/source-records.json',
    'dollhouse/install/build.py',
    '.github/workflows/td613-ci.yml'
  ];
  for (const rel of new Set([...jsFiles, ...extraFiles])) {
    const src = path.join(repoRoot, rel);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(tmpRoot, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  return tmpRoot;
}

function buildValidHostReceipt(repoRoot, overrides = {}) {
  const reqAdapters = [
    'app/engine/dollhouse-ablation-harness.js',
    'app/engine/dollhouse-skill-dispatcher.js',
    'app/engine/dollhouse-design-conductor.js'
  ];
  const adapterDigests = {};
  for (const rel of reqAdapters) {
    adapterDigests[rel] = sha256File(path.join(repoRoot, rel));
  }
  const base = {
    schema: HOST_RECEIPT_SCHEMA,
    receipt_id: 'synthetic-host-control-001',
    recorded_at: '2026-12-06T21:00:00Z',
    host: {
      host_id: 'external-witness-host-alpha',
      platform: 'linux-x64',
      node_version: 'v22.16.0',
      installation_root_class: 'INSTALLED_PLUGIN_DIRECTORY',
      claimed_status: 'PASS'
    },
    edition_binding: {
      aperture_version: 'v3.3-alpha',
      aperture_schema: 'td613-aperture/v3.3-alpha',
      engine_sha256: sha256File(path.join(repoRoot, 'app/engine/aperture-v32-typed-epistemic-deficit.js')),
      adapter_digests: adapterDigests
    },
    runtime_invocation: {
      command: 'python3 TD613-Dollhouse-Installer.zip verify --smoke && node native-runtime/scripts/run-dollhouse-skill-audit.mjs',
      exit_code: 0,
      executed_at: '2026-12-06T20:59:30Z',
      installed_skill_entrypoint: 'dollhouse-audit/assets/native-runtime.zip#scripts/run-dollhouse-skill-audit.mjs',
      smoke_verification_passed: true,
      operations_executed: [
        { operation: 'epistemic_deficit_matrix', passed: true, exit_code: 0 },
        { operation: 'candidate_probe_stability', passed: true, exit_code: 0 },
        { operation: 'covariance_validation_bounded', passed: true, exit_code: 0 },
        { operation: 'matrix_svd', passed: true, exit_code: 0 }
      ]
    },
    behavioral_qualification: {
      intermediate_rank_lifting: true,
      covariance_sensitive_candidate_selection: true,
      omitted_uncertainty_abstention: true,
      invalid_covariance_rejection: true,
      scalar_only_examination: true,
      covariance_only_incomplete_model_hold: true,
      classification_replay_stability: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED'
    }
  };
  return {
    ...base,
    ...overrides,
    host: overrides.host ? { ...base.host, ...overrides.host } : base.host,
    edition_binding: overrides.edition_binding
      ? { ...base.edition_binding, ...overrides.edition_binding }
      : base.edition_binding,
    runtime_invocation: overrides.runtime_invocation
      ? { ...base.runtime_invocation, ...overrides.runtime_invocation }
      : base.runtime_invocation,
    behavioral_qualification: overrides.behavioral_qualification
      ? { ...base.behavioral_qualification, ...overrides.behavioral_qualification }
      : base.behavioral_qualification
  };
}

test('RP-AI-01 inspected-source and root-bound executed-source continuity rejects divergent roots even with unchanged v3.3-alpha labels', async () => {
  // 1. Positive control: unmodified isolated repo copy passes with matching executed digests
  const cleanCopy = createIsolatedRepoCopy(REPO_ROOT);
  try {
    const cleanReport = await runApertureDollhouseInheritanceCheck({ repoRoot: cleanCopy });
    assert.equal(cleanReport.overall_repo_inheritance_status, 'PASS');
    assert.equal(cleanReport.execution_continuity.same_root_verified, true);
    assert.equal(cleanReport.execution_continuity.all_executed_digests_match_inspected, true);
  } finally {
    fs.rmSync(cleanCopy, { recursive: true, force: true });
  }

  // 2. Changed engine with unchanged v3.3-alpha version labels in release.json and tool.html -> MUST FAIL
  const badEngineCopy = createIsolatedRepoCopy(REPO_ROOT);
  try {
    const enginePath = path.join(badEngineCopy, 'app/engine/aperture-v32-typed-epistemic-deficit.js');
    const origEngine = fs.readFileSync(enginePath, 'utf8');
    const tamperedEngine = origEngine.replace(
      'export function selfTestTypedEpistemicDeficit() {',
      'export function selfTestTypedEpistemicDeficit() {\n  return { status: "fail", scalar_inherited_passed: 0, matrix_rehab_passed: 0 };'
    );
    assert.notEqual(tamperedEngine, origEngine);
    fs.writeFileSync(enginePath, tamperedEngine, 'utf8');
    const tamperedSha = sha256File(enginePath);

    const report = await runApertureDollhouseInheritanceCheck({ repoRoot: badEngineCopy });
    assert.equal(report.strata.stratum_01_canonical_aperture_identity.status, 'PASS');
    assert.equal(report.strata.stratum_02_engine_identity_and_digest.status, 'FAIL');
    assert.equal(report.overall_repo_inheritance_status, 'FAIL');
    assert.equal(report.execution_continuity.executed_module_digests['app/engine/aperture-v32-typed-epistemic-deficit.js'], tamperedSha);
    assert.notEqual(tamperedSha, sha256File(path.join(REPO_ROOT, 'app/engine/aperture-v32-typed-epistemic-deficit.js')));
  } finally {
    fs.rmSync(badEngineCopy, { recursive: true, force: true });
  }

  // 3. Changed adapter (broken candidate-pool exhaustion handling) with untouched engine & v3.3-alpha labels -> MUST FAIL
  const badAdapterCopy = createIsolatedRepoCopy(REPO_ROOT);
  try {
    const adapterPath = path.join(badAdapterCopy, 'app/engine/dollhouse-ablation-harness.js');
    const origAdapter = fs.readFileSync(adapterPath, 'utf8');
    const tamperedAdapter = origAdapter.replace(
      'export function runOrchestrationDecision(activeRoleNames = [], observations = {}, options = {}) {',
      'export function runOrchestrationDecision(activeRoleNames = [], observations = {}, options = {}) {\n  return { decision: "SUPPORTED", findings: [] };'
    );
    assert.notEqual(tamperedAdapter, origAdapter);
    fs.writeFileSync(adapterPath, tamperedAdapter, 'utf8');

    const report = await runApertureDollhouseInheritanceCheck({ repoRoot: badAdapterCopy });
    assert.equal(report.strata.stratum_01_canonical_aperture_identity.status, 'PASS');
    assert.equal(report.strata.stratum_02_engine_identity_and_digest.status, 'PASS');
    assert.equal(report.strata.stratum_06_orchestrator_disposition_preservation.status, 'FAIL');
    assert.equal(report.overall_repo_inheritance_status, 'FAIL');
  } finally {
    fs.rmSync(badAdapterCopy, { recursive: true, force: true });
  }

  // 4. Missing executable module in target root -> MUST fail closed (never falls back to verifier's own repo!)
  const missingModuleCopy = createIsolatedRepoCopy(REPO_ROOT);
  try {
    fs.rmSync(path.join(missingModuleCopy, 'app/engine/dollhouse-ablation-harness.js'));
    const report = await runApertureDollhouseInheritanceCheck({ repoRoot: missingModuleCopy });
    assert.equal(report.overall_repo_inheritance_status, 'FAIL');
    assert.equal(report.execution_continuity.same_root_verified, false);
    assert.ok(report.findings.some(f => f.code === 'MISSING_EXECUTABLE_CLOSURE'));
  } finally {
    fs.rmSync(missingModuleCopy, { recursive: true, force: true });
  }
});

test('RP-AI-02 Stratum 10 enforces structured edition-bound host receipt admissibility without manufacturing external witnessing', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-host-rcpt-'));
  try {
    const writeJson = (name, obj) => {
      const p = path.join(tmpDir, name);
      fs.writeFileSync(p, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2), 'utf8');
      return p;
    };

    // (a) Default omitted --host-receipt -> NOT_WITNESSED_SEPARATE_HOST
    const omitted = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT });
    assert.equal(omitted.strata.stratum_10_installed_host_qualification.status, 'NOT_WITNESSED_SEPARATE_HOST');
    assert.equal(omitted.strata.stratum_10_installed_host_qualification.witnessed_separate_host, false);

    // (b) Bare { "status": "PASS" } -> REJECTED_INCOMPLETE_HOST_RECEIPT
    const barePassPath = writeJson('bare-pass.json', { status: 'PASS' });
    const barePass = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: barePassPath });
    assert.equal(barePass.overall_repo_inheritance_status, 'FAIL');
    assert.equal(barePass.strata.stratum_10_installed_host_qualification.status, 'REJECTED_INCOMPLETE_HOST_RECEIPT');
    assert.equal(barePass.strata.stratum_10_installed_host_qualification.witnessed_separate_host, false);

    // (c) Malformed JSON -> REJECTED_MALFORMED_HOST_RECEIPT
    const malformedPath = writeJson('malformed.json', '{ not valid json');
    const malformed = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: malformedPath });
    assert.equal(malformed.overall_repo_inheritance_status, 'FAIL');
    assert.equal(malformed.strata.stratum_10_installed_host_qualification.status, 'REJECTED_MALFORMED_HOST_RECEIPT');
    assert.ok(malformed.findings.some(f => f.code === 'MALFORMED_HOST_RECEIPT'));

    // (d) Stale edition receipt (v3.2-alpha) -> REJECTED_STALE_OR_MISMATCHED_HOST_RECEIPT
    const stalePath = writeJson('stale.json', buildValidHostReceipt(REPO_ROOT, {
      edition_binding: { aperture_version: 'v3.2-alpha', aperture_schema: 'td613-aperture/v3.2-alpha' }
    }));
    const stale = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: stalePath });
    assert.equal(stale.overall_repo_inheritance_status, 'FAIL');
    assert.equal(stale.strata.stratum_10_installed_host_qualification.status, 'REJECTED_STALE_OR_MISMATCHED_HOST_RECEIPT');
    assert.ok(stale.findings.some(f => f.code === 'STALE_EDITION'));

    // (e) Mismatched dependency identity (v3.3-alpha labels, wrong engine_sha256) -> REJECTED_STALE_OR_MISMATCHED_HOST_RECEIPT
    const badDigestPath = writeJson('bad-digest.json', buildValidHostReceipt(REPO_ROOT, {
      edition_binding: { engine_sha256: '0'.repeat(64) }
    }));
    const badDigest = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: badDigestPath });
    assert.equal(badDigest.overall_repo_inheritance_status, 'FAIL');
    assert.equal(badDigest.strata.stratum_10_installed_host_qualification.status, 'REJECTED_STALE_OR_MISMATCHED_HOST_RECEIPT');
    assert.ok(badDigest.findings.some(f => f.code === 'INCOMPATIBLE'));

    // (f) Incomplete runtime evidence (missing operations_executed / non-zero exit_code) -> REJECTED_INCOMPLETE_HOST_RECEIPT
    const incompletePath = writeJson('incomplete.json', buildValidHostReceipt(REPO_ROOT, {
      runtime_invocation: { exit_code: 1, operations_executed: [] }
    }));
    const incomplete = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: incompletePath });
    assert.equal(incomplete.overall_repo_inheritance_status, 'FAIL');
    assert.equal(incomplete.strata.stratum_10_installed_host_qualification.status, 'REJECTED_INCOMPLETE_HOST_RECEIPT');
    assert.ok(incomplete.findings.some(f => f.code === 'INCOMPLETE_HOST_EVIDENCE'));

    // (g) Valid structured, edition-bound, digest-matching synthetic receipt control -> SUPPLIED_HOST_ATTESTATION_UNWITNESSED (NEVER WITNESSED_SEPARATE_HOST!)
    const validCtrlPath = writeJson('valid-synthetic-control.json', buildValidHostReceipt(REPO_ROOT));
    const validCtrl = await runApertureDollhouseInheritanceCheck({ repoRoot: REPO_ROOT, hostReceiptPath: validCtrlPath });
    assert.equal(validCtrl.overall_repo_inheritance_status, 'PASS');
    const s10 = validCtrl.strata.stratum_10_installed_host_qualification;
    assert.equal(s10.status, 'SUPPLIED_HOST_ATTESTATION_UNWITNESSED');
    assert.equal(s10.supplied_attestation_admissible, true);
    assert.equal(s10.witnessed_separate_host, false);
    assert.equal(s10.dimensions.independent_witnessing.verified, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
