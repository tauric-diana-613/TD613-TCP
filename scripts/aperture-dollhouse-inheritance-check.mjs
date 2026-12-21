#!/usr/bin/env node
/**
 * TD613 Read-Only Aperture–Dollhouse Inheritance Verification Seam.
 *
 * Audits ten distinct evidentiary strata without collapsing matching imports,
 * version labels, digests, distribution builds, or separate-host executions.
 * Performs strictly read-only inspection and root-bound live bounded engine execution.
 * Grants zero merge, release, deployment, or empirical-origin authority.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';

export const APERTURE_DOLLHOUSE_INHERITANCE_SCHEMA = 'td613.aperture-dollhouse.inheritance-check/v1';
export const HOST_RECEIPT_SCHEMA = 'td613.dollhouse.installed-host-qualification-receipt/v1';

const EXPECTED_APERTURE_VERSION = 'v3.3-alpha';
const EXPECTED_APERTURE_SCHEMA = 'td613-aperture/v3.3-alpha';
const EXPECTED_REPLAY_STABILITY = 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const REQUIRED_EXECUTABLE_MODULES = Object.freeze([
  'app/engine/aperture-v32-typed-epistemic-deficit.js',
  'app/engine/dollhouse-ablation-harness.js',
  'app/engine/dollhouse-skill-dispatcher.js',
  'app/engine/dollhouse-witness-plan.js',
  'app/engine/dollhouse-design-conductor.js',
  'scripts/export-dollhouse.mjs'
]);

const REQUIRED_HOST_OPERATIONS = Object.freeze([
  'epistemic_deficit_matrix',
  'candidate_probe_stability',
  'covariance_validation_bounded',
  'matrix_svd'
]);

const REQUIRED_HOST_BEHAVIORAL_CHECKS = Object.freeze([
  'intermediate_rank_lifting',
  'covariance_sensitive_candidate_selection',
  'omitted_uncertainty_abstention',
  'invalid_covariance_rejection',
  'scalar_only_examination',
  'covariance_only_incomplete_model_hold'
]);

const KEY_INHERITANCE_PATHS = Object.freeze([
  'app/engine/aperture-v32-typed-epistemic-deficit.js',
  'app/engine/dollhouse-ablation-harness.js',
  'app/engine/dollhouse-skill-dispatcher.js',
  'app/engine/dollhouse-witness-plan.js',
  'app/engine/dollhouse-design-conductor.js',
  'dollhouse/lineage/aperture-v33-mathematical-inheritance.md'
]);

const ROOT_BOUND_PROBE_SCRIPT = `
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const targetRoot = path.resolve(process.argv[1]);
const targetRootRealpath = realpathSync(targetRoot);
const requiredModules = JSON.parse(process.argv[2]);

function isInsideRoot(rootReal, targetReal) {
  const rel = path.relative(rootReal, targetReal);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

const executedModuleDigests = {};
const moduleUrls = {};
for (const rel of requiredModules) {
  const abs = path.resolve(targetRoot, rel);
  if (!existsSync(abs)) {
    process.stdout.write(JSON.stringify({
      ok: false,
      error_code: 'MISSING_EXECUTABLE_CLOSURE',
      error_message: 'Missing required executable module: ' + rel,
      executed_repo_root_realpath: targetRootRealpath,
      executed_module_digests: executedModuleDigests
    }));
    process.exit(0);
  }
  const realAbs = realpathSync(abs);
  if (!isInsideRoot(targetRootRealpath, realAbs)) {
    process.stdout.write(JSON.stringify({
      ok: false,
      error_code: 'PATH_ESCAPE',
      error_message: 'Module escapes target repoRoot: ' + rel,
      executed_repo_root_realpath: targetRootRealpath,
      executed_module_digests: executedModuleDigests
    }));
    process.exit(0);
  }
  const bytes = readFileSync(realAbs);
  executedModuleDigests[rel] = createHash('sha256').update(bytes).digest('hex');
  moduleUrls[rel] = pathToFileURL(realAbs).href;
}

try {
  const engine = await import(moduleUrls['app/engine/aperture-v32-typed-epistemic-deficit.js']);
  const ablation = await import(moduleUrls['app/engine/dollhouse-ablation-harness.js']);
  const dispatcher = await import(moduleUrls['app/engine/dollhouse-skill-dispatcher.js']);
  const witness = await import(moduleUrls['app/engine/dollhouse-witness-plan.js']);
  const conductor = await import(moduleUrls['app/engine/dollhouse-design-conductor.js']);
  const exporter = await import(moduleUrls['scripts/export-dollhouse.mjs']);

  const selfTest = engine.selfTestTypedEpistemicDeficit();

  const callProbe = await dispatcher.runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'INHERITANCE_CALLABILITY_PROBE',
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
  const covOnlyProbe = await dispatcher.runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'INHERITANCE_COV_ONLY_PROBE',
    roles: ['APERTURE'],
    include_orchestrator: true,
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    domain_inputs: {
      APERTURE: {
        covariance_validation: { covariance_matrix: [[1, 0], [0, 1]], expected_dimension: 2 }
      }
    }
  });
  const svdProbe = await dispatcher.runDollhouseSkillAudit({
    source_revision: 'WORKING_TREE_UNCOMMITTED',
    task_scope: 'INHERITANCE_SVD_PROBE',
    roles: ['APERTURE'],
    include_orchestrator: true,
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    domain_inputs: { APERTURE: { matrix: [[1, 0], [0, 1]] } }
  });

  const b1 = ablation.executeSpecialistRole('APERTURE', {
    current_operator: [[1, 1, 1], [1, 1, 1]],
    candidate_probes: [[1, 1, 1], [1, -1, 0], [1, 1, -2]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  const b3 = ablation.executeSpecialistRole('APERTURE', {
    current_operator: [[1, 0], [0, 1]]
  });
  const b4 = ablation.executeSpecialistRole('APERTURE', {
    current_operator: [[1, 0]],
    candidate_probes: [[0, 1]],
    noise_covariance: [[1, 2], [2, 1]],
    uncertainty_status: 'VALID_DECLARED'
  });
  const b5 = ablation.executeSpecialistRole('APERTURE', {
    latent_dimension: 2,
    current_rank: 2,
    sigma_min: 1.0,
    condition_number: 1.0,
    sigma_min_floor: 0.25,
    condition_number_ceiling: 10,
    uncertainty_status: 'VALID_DECLARED'
  });
  const b6 = ablation.executeSpecialistRole('APERTURE', {
    covariance_matrix: [[1, 0], [0, 1]]
  });

  const orchFailPool = ablation.runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0]],
      candidate_probes: [[1, 1e-5], [2, 0]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  const orchEmptyPool = ablation.runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0]],
      candidate_probes: [],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });
  const orchAskNothingRedundant = ablation.runOrchestrationDecision(['APERTURE'], {
    APERTURE: {
      current_operator: [[1, 0], [0, 1]],
      candidate_probes: [[2, 0]],
      uncertainty_status: 'VALID_DECLARED',
      sigma_min_floor: 1e-3,
      condition_number_ceiling: 1e3
    }
  });

  const witnessReceipt = witness.auditDollhouseWitnessPlan({
    schema: witness.DOLLHOUSE_WITNESS_PLAN_SCHEMA,
    source_revision: 'a'.repeat(40),
    execution: false,
    claims: [{
      id: 'inheritance-check-nullity-2',
      claim_class: 'INVERSE_MEASUREMENT_DESIGN',
      statement: 'Intermediate rank-lifting probe preserves v3.3-alpha metrics in witness plan.',
      extent: 'DECLARED_SCOPE_ONLY',
      observation_scope: { description: '3D glare operator', objects: ['x1', 'x2', 'x3'], bounded: true },
      instrument: { id: 'aperture-v33', description: 'Aperture v3.3-alpha evaluator' },
      evidence_class: 'OFFLINE_TEST',
      positive_witness: { description: 'Intermediate lift probe [1,1,-2]', artifact_refs: ['fixture:lift'] },
      hostile_counterexample: { description: 'Redundant probe [1,1,1]', artifact_refs: ['fixture:redundant'] },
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
  const wm = witnessReceipt.claims[0]?.aperture_v33_metrics || null;

  process.stdout.write(JSON.stringify({
    ok: true,
    executed_repo_root_realpath: targetRootRealpath,
    executed_module_digests: executedModuleDigests,
    engine_meta: {
      candidate_version: engine.APERTURE_V33_CANDIDATE_VERSION ?? null,
      candidate_schema: engine.APERTURE_V33_CANDIDATE_SCHEMA ?? null,
      replay_stability: engine.APERTURE_V33_REPLAY_STABILITY ?? engine.APERTURE_V32_REPLAY_STABILITY ?? null,
      v32_baseline_replay_stability: engine.APERTURE_V32_REPLAY_STABILITY ?? null
    },
    self_test: selfTest,
    design_conductor: {
      phasonic_lineage: conductor.AVAILABLE_INSTRUMENTS?.PHASONIC_COUNTERPOINT?.lineage ?? null,
      boundary: conductor.DESIGN_APERTURE_INHERITANCE_BOUNDARY ?? null
    },
    exporter_entrypoints: {
      kit: exporter.DOLLHOUSE_KIT_ENTRYPOINTS ?? [],
      native_skill: exporter.DOLLHOUSE_NATIVE_SKILL_ENTRYPOINTS ?? []
    },
    call_probe: callProbe.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE') || null,
    cov_only_probe: covOnlyProbe.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE') || null,
    svd_probe: svdProbe.machine_receipt.specialist_findings.find(f => f.role === 'APERTURE') || null,
    behavioral: { b1, b3, b4, b5, b6 },
    orchestrator: { orchFailPool, orchEmptyPool, orchAskNothingRedundant },
    witness_metrics: wm ? {
      ...wm,
      full_space_condition_number_is_positive_infinity: wm.full_space_condition_number === Infinity
    } : null
  }));
} catch (err) {
  process.stdout.write(JSON.stringify({
    ok: false,
    error_code: 'RUNTIME_PROBE_ERROR',
    error_message: err instanceof Error ? err.message : String(err),
    executed_repo_root_realpath: targetRootRealpath,
    executed_module_digests: executedModuleDigests
  }));
}
`;

function sha256Bytes(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidSha256Hex(value) {
  return typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value);
}

function isValidIsoTimestamp(value) {
  if (!isNonEmptyString(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && /^\d{4}-\d{2}-\d{2}T/.test(value);
}

function isInsideRoot(rootReal, targetReal) {
  const rel = path.relative(rootReal, targetReal);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function readRepoFile(repoRoot, relPath) {
  const abs = path.join(repoRoot, relPath);
  if (!existsSync(abs)) return { exists: false, bytes: null, text: null, sha256: null, realpath: null };
  const bytes = readFileSync(abs);
  return {
    exists: true,
    bytes: bytes.length,
    text: bytes.toString('utf8'),
    sha256: sha256Bytes(bytes),
    realpath: realpathSync(abs)
  };
}

function readZipEntriesPureNode(buffer) {
  // Minimal standard ZIP reader (Store=0, Deflate=8) using built-in node:zlib only.
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('Invalid ZIP: EOCD record not found');
  const cdCount = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = new Map();
  let pos = cdOffset;
  for (let n = 0; n < cdCount; n++) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('Invalid ZIP: Central Directory header mismatch');
    }
    const method = buffer.readUInt16LE(pos + 10);
    const compSize = buffer.readUInt32LE(pos + 20);
    const nameLen = buffer.readUInt16LE(pos + 28);
    const extraLen = buffer.readUInt16LE(pos + 30);
    const commentLen = buffer.readUInt16LE(pos + 32);
    const localHeaderOffset = buffer.readUInt32LE(pos + 42);
    const name = buffer.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue;
    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Invalid ZIP: local header mismatch for ${name}`);
    }
    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const raw = buffer.subarray(dataStart, dataStart + compSize);
    const data = method === 0 ? Buffer.from(raw) : (method === 8 ? inflateRawSync(raw) : null);
    if (!data) throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);
    entries.set(name, data);
  }
  return entries;
}

function inspectZipEntries(zipPath, targetFiles) {
  const outer = readZipEntriesPureNode(readFileSync(zipPath));
  const out = { ok: true, entries: {}, estate: {}, native_runtime: {} };
  if (outer.has('PACK-MANIFEST.json')) {
    const manifest = JSON.parse(outer.get('PACK-MANIFEST.json').toString('utf8'));
    out.source = manifest.source || null;
    out.content_fingerprint = manifest.content_fingerprint || null;
  }
  for (const t of targetFiles) {
    if (outer.has(t)) {
      const b = outer.get(t);
      out.entries[t] = { bytes: b.length, sha256: sha256Bytes(b) };
    }
  }
  if (outer.has('assets/estate.zip')) {
    const estate = readZipEntriesPureNode(outer.get('assets/estate.zip'));
    for (const t of targetFiles) {
      if (estate.has(t)) {
        const b = estate.get(t);
        out.estate[t] = { bytes: b.length, sha256: sha256Bytes(b) };
      }
    }
  }
  if (outer.has('skills/dollhouse-audit.zip')) {
    const skill = readZipEntriesPureNode(outer.get('skills/dollhouse-audit.zip'));
    const nrKey = 'dollhouse-audit/assets/native-runtime.zip';
    if (skill.has(nrKey)) {
      const nr = readZipEntriesPureNode(skill.get(nrKey));
      for (const t of targetFiles) {
        if (nr.has(t)) {
          const b = nr.get(t);
          out.native_runtime[t] = { bytes: b.length, sha256: sha256Bytes(b) };
        }
      }
    }
  }
  return out;
}

function executeRootBoundProbe(repoRoot) {
  try {
    const stdout = execFileSync(
      process.execPath,
      ['--input-type=module', '-e', ROOT_BOUND_PROBE_SCRIPT, repoRoot, JSON.stringify(REQUIRED_EXECUTABLE_MODULES)],
      { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
    );
    return JSON.parse(stdout);
  } catch (err) {
    const rawOut = typeof err?.stdout === 'string' ? err.stdout.trim() : '';
    if (rawOut) {
      try {
        return JSON.parse(rawOut);
      } catch {
        // Fall through to structured subprocess error below.
      }
    }
    return {
      ok: false,
      error_code: 'ROOT_BOUND_SUBPROCESS_FAILED',
      error_message: err instanceof Error ? err.message : String(err),
      executed_repo_root_realpath: null,
      executed_module_digests: {}
    };
  }
}

function evaluateInstalledHostReceipt(hostReceiptPath, context, pushFinding) {
  const stratum = 'stratum_10_installed_host_qualification';
  if (!hostReceiptPath) {
    return {
      status: 'NOT_WITNESSED_SEPARATE_HOST',
      receipt_supplied: false,
      witnessed_separate_host: false,
      supplied_attestation_admissible: false,
      note: 'Local repository or isolated-ZIP checks never constitute installed-host qualification on an external user host.'
    };
  }

  const resolvedPath = path.resolve(hostReceiptPath);
  if (!existsSync(resolvedPath)) {
    pushFinding(stratum, 'MISSING', 'Specified --host-receipt file does not exist');
    return {
      status: 'REJECTED_MISSING_HOST_RECEIPT',
      receipt_supplied: true,
      witnessed_separate_host: false,
      supplied_attestation_admissible: false,
      receipt_sha256: null
    };
  }

  const rawBytes = readFileSync(resolvedPath);
  const receiptSha256 = sha256Bytes(rawBytes);
  let parsed;
  try {
    parsed = JSON.parse(rawBytes.toString('utf8'));
  } catch (err) {
    pushFinding(stratum, 'MALFORMED_HOST_RECEIPT', `Host receipt is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
    return {
      status: 'REJECTED_MALFORMED_HOST_RECEIPT',
      receipt_supplied: true,
      witnessed_separate_host: false,
      supplied_attestation_admissible: false,
      receipt_sha256: receiptSha256
    };
  }

  if (!isPlainObject(parsed)) {
    pushFinding(stratum, 'MALFORMED_HOST_RECEIPT', 'Host receipt root must be a plain JSON object');
    return {
      status: 'REJECTED_MALFORMED_HOST_RECEIPT',
      receipt_supplied: true,
      witnessed_separate_host: false,
      supplied_attestation_admissible: false,
      receipt_sha256: receiptSha256
    };
  }

  if (parsed.schema !== undefined && parsed.schema !== HOST_RECEIPT_SCHEMA) {
    pushFinding(stratum, 'MALFORMED_HOST_RECEIPT', `Unexpected host receipt schema ${JSON.stringify(parsed.schema)}; expected ${HOST_RECEIPT_SCHEMA}`);
    return {
      status: 'REJECTED_MALFORMED_HOST_RECEIPT',
      receipt_supplied: true,
      witnessed_separate_host: false,
      supplied_attestation_admissible: false,
      receipt_sha256: receiptSha256
    };
  }

  let hasStaleOrDigestMismatch = false;
  let hasIncompleteEvidence = false;

  // 1. Receipt integrity
  const receiptIntegrityOk = parsed.schema === HOST_RECEIPT_SCHEMA &&
    isNonEmptyString(parsed.receipt_id) &&
    isValidIsoTimestamp(parsed.recorded_at);
  if (!receiptIntegrityOk) {
    hasIncompleteEvidence = true;
    pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt lacks complete structured integrity fields (schema, receipt_id, recorded_at)');
  }

  // 2. Supplied host attestation
  const hostObj = isPlainObject(parsed.host) ? parsed.host : null;
  const claimedStatus = hostObj?.claimed_status ?? parsed.claimed_status ?? null;
  const hostAttestationOk = Boolean(
    hostObj &&
    isNonEmptyString(hostObj.host_id) &&
    isNonEmptyString(hostObj.platform) &&
    isNonEmptyString(hostObj.node_version) &&
    isNonEmptyString(hostObj.installation_root_class) &&
    hostObj.installation_root_class !== 'REPO_WORKTREE' &&
    ['PASS', 'FAIL', 'HELD'].includes(claimedStatus)
  );
  if (!hostAttestationOk) {
    hasIncompleteEvidence = true;
    pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt lacks complete external host attestation fields');
  }

  // 3. Executable dependency identity (edition + exact inspected SHA-256 bindings)
  const binding = isPlainObject(parsed.edition_binding) ? parsed.edition_binding : null;
  let dependencyBindingOk = false;
  if (!binding) {
    hasIncompleteEvidence = true;
    pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt lacks edition_binding metadata');
  } else {
    let editionMatch = true;
    if (binding.aperture_version !== context.expectedVersion || binding.aperture_schema !== context.expectedSchema) {
      editionMatch = false;
      hasStaleOrDigestMismatch = true;
      pushFinding(
        stratum,
        'STALE_EDITION',
        `Host receipt edition_binding reports ${binding.aperture_version} / ${binding.aperture_schema}; expected ${context.expectedVersion} / ${context.expectedSchema}`
      );
    }

    let digestsMatch = true;
    if (!isValidSha256Hex(binding.engine_sha256) || binding.engine_sha256.toLowerCase() !== context.expectedEngineSha256) {
      digestsMatch = false;
      hasStaleOrDigestMismatch = true;
      pushFinding(stratum, 'INCOMPATIBLE', 'Host receipt engine_sha256 does not match inspected repository engine digest');
    }

    const reqAdapters = [
      'app/engine/dollhouse-ablation-harness.js',
      'app/engine/dollhouse-skill-dispatcher.js',
      'app/engine/dollhouse-design-conductor.js'
    ];
    const suppliedAdapters = isPlainObject(binding.adapter_digests) ? binding.adapter_digests : null;
    if (!suppliedAdapters) {
      digestsMatch = false;
      hasIncompleteEvidence = true;
      pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt lacks edition_binding.adapter_digests');
    } else {
      for (const rel of reqAdapters) {
        const expectedSha = context.expectedAdapterDigests[rel];
        const actualSha = suppliedAdapters[rel];
        if (!isValidSha256Hex(actualSha) || actualSha.toLowerCase() !== expectedSha) {
          digestsMatch = false;
          hasStaleOrDigestMismatch = true;
          pushFinding(stratum, 'INCOMPATIBLE', `Host receipt adapter digest mismatch for ${rel}`);
        }
      }
    }

    if (context.expectedInstallerSha256) {
      if (!isValidSha256Hex(binding.installer_archive_sha256) || binding.installer_archive_sha256.toLowerCase() !== context.expectedInstallerSha256) {
        digestsMatch = false;
        hasStaleOrDigestMismatch = true;
        pushFinding(stratum, 'INCOMPATIBLE', 'Host receipt installer_archive_sha256 does not match specified --installer archive');
      }
    } else if (binding.installer_archive_sha256 !== undefined && !isValidSha256Hex(binding.installer_archive_sha256)) {
      digestsMatch = false;
      hasIncompleteEvidence = true;
      pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt installer_archive_sha256 is malformed');
    }

    dependencyBindingOk = editionMatch && digestsMatch;
  }

  // 4. Runtime invocation evidence
  const inv = isPlainObject(parsed.runtime_invocation) ? parsed.runtime_invocation : null;
  let runtimeEvidenceOk = false;
  if (!inv) {
    hasIncompleteEvidence = true;
    pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt lacks runtime_invocation evidence');
  } else {
    const ops = Array.isArray(inv.operations_executed) ? inv.operations_executed : null;
    const opsByName = new Map();
    if (ops) {
      for (const item of ops) {
        if (isPlainObject(item) && isNonEmptyString(item.operation)) {
          opsByName.set(item.operation, item);
        }
      }
    }
    const allOpsPresentAndPassing = ops !== null && REQUIRED_HOST_OPERATIONS.every((opName) => {
      const entry = opsByName.get(opName);
      return Boolean(entry && entry.passed === true && entry.exit_code === 0);
    });
    const exitCodeOk = Number.isInteger(inv.exit_code) && (claimedStatus !== 'PASS' || inv.exit_code === 0);
    runtimeEvidenceOk = Boolean(
      isNonEmptyString(inv.command) &&
      exitCodeOk &&
      isValidIsoTimestamp(inv.executed_at) &&
      isNonEmptyString(inv.installed_skill_entrypoint) &&
      inv.smoke_verification_passed === true &&
      allOpsPresentAndPassing
    );
    if (!runtimeEvidenceOk) {
      hasIncompleteEvidence = true;
      pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt runtime_invocation fails required command, exit_code, smoke, or operation checks');
    }
  }

  // 5. Behavioral qualification
  const beh = isPlainObject(parsed.behavioral_qualification) ? parsed.behavioral_qualification : null;
  const behavioralOk = Boolean(
    beh &&
    REQUIRED_HOST_BEHAVIORAL_CHECKS.every((key) => beh[key] === true) &&
    beh.classification_replay_stability === EXPECTED_REPLAY_STABILITY
  );
  if (!behavioralOk) {
    hasIncompleteEvidence = true;
    pushFinding(stratum, 'INCOMPLETE_HOST_EVIDENCE', 'Host receipt behavioral_qualification lacks required canonical checks or held replay stability');
  }

  // 6. Independent witnessing (never fabricated from a locally supplied JSON receipt)
  const independentWitnessing = {
    verified: false,
    status: 'UNVERIFIED_SUPPLIED_ATTESTATION_ONLY',
    reason: 'Locally inspecting a supplied host receipt JSON cannot independently verify external-host execution; independent human/remote witnessing remains required.'
  };

  let status;
  let admissible = false;
  if (hasStaleOrDigestMismatch) {
    status = 'REJECTED_STALE_OR_MISMATCHED_HOST_RECEIPT';
  } else if (hasIncompleteEvidence || !receiptIntegrityOk || !hostAttestationOk || !dependencyBindingOk || !runtimeEvidenceOk || !behavioralOk) {
    status = 'REJECTED_INCOMPLETE_HOST_RECEIPT';
  } else if (claimedStatus !== 'PASS') {
    status = 'HELD_SEPARATE_HOST_ATTESTATION';
  } else {
    status = 'SUPPLIED_HOST_ATTESTATION_UNWITNESSED';
    admissible = true;
  }

  return {
    status,
    receipt_supplied: true,
    supplied_attestation_admissible: admissible,
    witnessed_separate_host: false,
    receipt_sha256: receiptSha256,
    host: hostObj,
    dimensions: {
      receipt_integrity: { ok: receiptIntegrityOk, schema: parsed.schema ?? null },
      supplied_host_attestation: { ok: hostAttestationOk, claimed_status: claimedStatus },
      executable_dependency_identity: { ok: dependencyBindingOk },
      runtime_invocation_evidence: { ok: runtimeEvidenceOk },
      behavioral_qualification: { ok: behavioralOk },
      independent_witnessing: independentWitnessing
    }
  };
}

export async function runApertureDollhouseInheritanceCheck(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || path.resolve(HERE, '..'));
  const inspectedRepoRootRealpath = existsSync(repoRoot) ? realpathSync(repoRoot) : path.resolve(repoRoot);
  const findings = [];
  const pushFinding = (stratum, code, message, detail = null) => {
    findings.push({ stratum, code, message, ...(detail ? { detail } : {}) });
  };

  // --- RP-AI-01 Pre-Execution Closure Inspection + Root-Bound Execution ---
  const inspectedModuleDigests = {};
  const missingOrEscapingModules = [];
  for (const rel of REQUIRED_EXECUTABLE_MODULES) {
    const abs = path.resolve(repoRoot, rel);
    if (!existsSync(abs)) {
      missingOrEscapingModules.push(rel);
      inspectedModuleDigests[rel] = null;
      continue;
    }
    const realAbs = realpathSync(abs);
    if (!isInsideRoot(inspectedRepoRootRealpath, realAbs)) {
      missingOrEscapingModules.push(rel);
      inspectedModuleDigests[rel] = null;
      continue;
    }
    inspectedModuleDigests[rel] = sha256Bytes(readFileSync(realAbs));
  }

  let probe = null;
  let executionContinuity;
  if (missingOrEscapingModules.length > 0) {
    pushFinding(
      'stratum_02_engine_identity_and_digest',
      'MISSING_EXECUTABLE_CLOSURE',
      `Target repoRoot lacks required executable closure: ${missingOrEscapingModules.join(', ')}`
    );
    executionContinuity = {
      execution_mode: 'ISOLATED_ROOT_BOUND_SUBPROCESS',
      inspected_repo_root_realpath: inspectedRepoRootRealpath,
      executed_repo_root_realpath: null,
      repo_root_path_sha256: sha256Bytes(Buffer.from(inspectedRepoRootRealpath, 'utf8')),
      same_root_verified: false,
      all_executed_digests_match_inspected: false,
      inspected_module_digests: inspectedModuleDigests,
      executed_module_digests: {},
      failure_code: 'MISSING_EXECUTABLE_CLOSURE'
    };
  } else {
    probe = executeRootBoundProbe(repoRoot);
    const executedDigests = probe?.executed_module_digests || {};
    const sameRootVerified = Boolean(
      probe?.executed_repo_root_realpath &&
      probe.executed_repo_root_realpath === inspectedRepoRootRealpath
    );
    const allDigestsMatch = REQUIRED_EXECUTABLE_MODULES.every(
      (rel) => isValidSha256Hex(inspectedModuleDigests[rel]) &&
        executedDigests[rel] === inspectedModuleDigests[rel]
    );
    if (!sameRootVerified || !allDigestsMatch) {
      pushFinding(
        'stratum_02_engine_identity_and_digest',
        'INSPECTED_EXECUTED_MISMATCH',
        'Executed module closure or root path did not match inspected repoRoot'
      );
    }
    if (!probe?.ok) {
      pushFinding(
        'stratum_02_engine_identity_and_digest',
        probe?.error_code || 'RUNTIME_PROBE_ERROR',
        probe?.error_message || 'Root-bound execution probe failed'
      );
    }
    executionContinuity = {
      execution_mode: 'ISOLATED_ROOT_BOUND_SUBPROCESS',
      inspected_repo_root_realpath: inspectedRepoRootRealpath,
      executed_repo_root_realpath: probe?.executed_repo_root_realpath || null,
      repo_root_path_sha256: sha256Bytes(Buffer.from(inspectedRepoRootRealpath, 'utf8')),
      same_root_verified: sameRootVerified,
      all_executed_digests_match_inspected: allDigestsMatch,
      inspected_module_digests: inspectedModuleDigests,
      executed_module_digests: executedDigests,
      probe_ok: Boolean(probe?.ok)
    };
  }

  const continuityOk = Boolean(
    executionContinuity.same_root_verified &&
    executionContinuity.all_executed_digests_match_inspected &&
    probe?.ok
  );

  // --- Stratum 1: Canonical Aperture identity ---
  const releaseFile = readRepoFile(repoRoot, 'app/aperture/release.json');
  const toolFile = readRepoFile(repoRoot, 'app/aperture/tool.html');
  let releaseJson = null;
  if (!releaseFile.exists) {
    pushFinding('stratum_01_canonical_aperture_identity', 'MISSING', 'app/aperture/release.json is missing');
  } else {
    releaseJson = JSON.parse(releaseFile.text);
    if (releaseJson.version !== EXPECTED_APERTURE_VERSION || releaseJson.apertureSchema !== EXPECTED_APERTURE_SCHEMA) {
      pushFinding(
        'stratum_01_canonical_aperture_identity',
        'STALE_EDITION',
        `release.json reports ${releaseJson.version} / ${releaseJson.apertureSchema}; expected ${EXPECTED_APERTURE_VERSION} / ${EXPECTED_APERTURE_SCHEMA}`
      );
    }
  }
  if (!toolFile.exists) {
    pushFinding('stratum_01_canonical_aperture_identity', 'MISSING', 'app/aperture/tool.html is missing');
  } else if (!toolFile.text.includes('TD613 Aperture v3.3-alpha') || !toolFile.text.includes('td613-aperture/v3.3-alpha')) {
    pushFinding('stratum_01_canonical_aperture_identity', 'STALE_EDITION', 'app/aperture/tool.html lacks v3.3-alpha title/schema markers');
  }
  const stratum01 = {
    status: findings.some(f => f.stratum === 'stratum_01_canonical_aperture_identity') ? 'FAIL' : 'PASS',
    release_version: releaseJson?.version || null,
    release_schema: releaseJson?.apertureSchema || null,
    manifest_schema: releaseJson?.schema || null,
    tool_sha256: toolFile.sha256,
    tool_bytes: toolFile.bytes
  };

  // --- Stratum 2: Engine identity & digest (root-bound executed) ---
  const engineFile = readRepoFile(repoRoot, 'app/engine/aperture-v32-typed-epistemic-deficit.js');
  const selfTest = probe?.self_test || null;
  const engineMeta = probe?.engine_meta || null;
  if (!engineFile.exists) {
    pushFinding('stratum_02_engine_identity_and_digest', 'MISSING', 'Canonical Aperture engine missing');
  }
  if (continuityOk) {
    if (engineMeta?.candidate_version !== EXPECTED_APERTURE_VERSION || engineMeta?.candidate_schema !== EXPECTED_APERTURE_SCHEMA) {
      pushFinding('stratum_02_engine_identity_and_digest', 'STALE_EDITION', `Executed engine exports ${engineMeta?.candidate_version} / ${engineMeta?.candidate_schema}`);
    }
    if (!selfTest || selfTest.status !== 'pass') {
      pushFinding('stratum_02_engine_identity_and_digest', 'UNQUALIFIED_CAPABILITY', `Engine self-test failed: ${selfTest?.scalar_inherited_passed} / ${selfTest?.matrix_rehab_passed}`);
    }
    if (engineMeta?.replay_stability !== EXPECTED_REPLAY_STABILITY) {
      pushFinding('stratum_02_engine_identity_and_digest', 'INCOMPATIBLE', `classification_replay_stability must equal ${EXPECTED_REPLAY_STABILITY}`);
    }
  }
  const stratum02 = {
    status: findings.some(f => f.stratum === 'stratum_02_engine_identity_and_digest') ? 'FAIL' : 'PASS',
    engine_path: 'app/engine/aperture-v32-typed-epistemic-deficit.js',
    engine_sha256: engineFile.sha256,
    executed_engine_sha256: executionContinuity.executed_module_digests['app/engine/aperture-v32-typed-epistemic-deficit.js'] || null,
    engine_capability_version: engineMeta?.candidate_version || null,
    self_test_status: selfTest?.status || null,
    scalar_inherited_passed: selfTest?.scalar_inherited_passed ?? null,
    matrix_rehab_passed: selfTest?.matrix_rehab_passed ?? null,
    classification_replay_stability: engineMeta?.replay_stability || null
  };

  // --- Stratum 3: Specialist, adapter, agent & doc identities ---
  const adapterFiles = [
    'app/engine/dollhouse-ablation-harness.js',
    'app/engine/dollhouse-skill-dispatcher.js',
    'app/engine/dollhouse-witness-plan.js',
    'app/engine/dollhouse-design-conductor.js',
    '.agents/agents/dollhouse-aperture.md',
    '.agents/skills/dollhouse-audit/SKILL.md',
    '.agents/skills/dollhouse-audit/references/specialists.md',
    '.agents/skills/dollhouse-audit/references/examples.md',
    '.agents/skills/dollhouse-audit/references/cli.md',
    'APERTURE.md',
    'DOLLHOUSE.md'
  ];
  const adapterDigests = {};
  for (const rel of adapterFiles) {
    const info = readRepoFile(repoRoot, rel);
    adapterDigests[rel] = info.exists ? info.sha256 : null;
    if (!info.exists) {
      pushFinding('stratum_03_specialist_and_adapter_identities', 'MISSING', `Required adapter/doc missing: ${rel}`);
    }
  }
  const apertureMd = readRepoFile(repoRoot, 'APERTURE.md');
  if (apertureMd.exists && !apertureMd.text.includes('td613-aperture/v3.3-alpha')) {
    pushFinding('stratum_03_specialist_and_adapter_identities', 'STALE_EDITION', 'APERTURE.md does not declare active td613-aperture/v3.3-alpha release identity');
  }
  const apertureAgent = readRepoFile(repoRoot, '.agents/agents/dollhouse-aperture.md');
  if (apertureAgent.exists && /kappa\(A\)\s*>\s*10\^4/i.test(apertureAgent.text)) {
    pushFinding('stratum_03_specialist_and_adapter_identities', 'STALE_EDITION', 'dollhouse-aperture.md retains hardcoded universal 10^4 threshold prose');
  }
  const phasonicLineage = probe?.design_conductor?.phasonic_lineage || null;
  const designBoundary = probe?.design_conductor?.boundary || null;
  if (!continuityOk || phasonicLineage !== 'Aperture v3.2-alpha Triple Overlay') {
    pushFinding('stratum_03_specialist_and_adapter_identities', 'INCOMPATIBLE', 'PHASONIC_COUNTERPOINT historical v3.2-alpha Triple Overlay attribution was retroactively altered or unexecuted');
  }
  const stratum03 = {
    status: findings.some(f => f.stratum === 'stratum_03_specialist_and_adapter_identities') ? 'FAIL' : 'PASS',
    files_checked: adapterFiles.length,
    digests: adapterDigests,
    historical_phasonic_lineage_preserved: phasonicLineage === 'Aperture v3.2-alpha Triple Overlay',
    design_aperture_boundary: designBoundary
  };

  // --- Stratum 4: Callable operations via Dollhouse dispatcher (root-bound executed) ---
  const callFinding = probe?.call_probe || null;
  const covOnlyFinding = probe?.cov_only_probe || null;
  const svdFinding = probe?.svd_probe || null;
  const callableOps = {
    root_bound_execution_verified: continuityOk,
    epistemic_deficit_matrix: Boolean(callFinding?.extensions?.epistemic_deficit),
    candidate_probe_stability: Boolean(callFinding?.extensions?.candidate_probe_stability),
    covariance_validation_bounded: Boolean(covOnlyFinding?.extensions?.covariance_validation) &&
      covOnlyFinding?.extensions?.covariance_validation?.observation_model_complete === false &&
      covOnlyFinding?.verdict === 'HELD',
    matrix_svd: Boolean(svdFinding?.extensions?.matrix_svd),
    design_callability_distinguished: designBoundary?.auto_synthesizes_aperture_inputs === false
  };
  for (const [op, ok] of Object.entries(callableOps)) {
    if (!ok) {
      pushFinding('stratum_04_callable_operations', 'UNQUALIFIED_CAPABILITY', `Callable Aperture operation check failed: ${op}`);
    }
  }
  const stratum04 = {
    status: findings.some(f => f.stratum === 'stratum_04_callable_operations') ? 'FAIL' : 'PASS',
    callable_operations: callableOps
  };

  // --- Stratum 5: Live behavioral qualification (6 canonical conditions, root-bound executed) ---
  const b1 = probe?.behavioral?.b1;
  const b2 = callFinding?.extensions?.candidate_probe_stability;
  const b3 = probe?.behavioral?.b3;
  const b4 = probe?.behavioral?.b4;
  const b5 = probe?.behavioral?.b5;
  const b6 = probe?.behavioral?.b6;
  const behavioralChecks = {
    root_bound_execution_verified: continuityOk,
    intermediate_rank_lifting: b1?.verdict === 'SUPPORTED' &&
      b1?.aperture_adjudication?.best_candidate_recommendation === 'ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE' &&
      b1?.aperture_adjudication?.best_candidate_remaining_nullity === 1,
    covariance_sensitive_candidate_selection: b2?.disposition === 'PROPOSE' &&
      b2?.best_candidate?.index === 1 &&
      b2?.covariance_space === 'OBSERVATION_NOISE',
    omitted_uncertainty_abstention: b3?.verdict === 'HELD' &&
      b3?.aperture_adjudication?.operator_disposition === 'ABSTAIN' &&
      b3?.aperture_adjudication?.operator_deficit_class === 'UNDECLARED_OPERATOR_GEOMETRY',
    invalid_covariance_rejection: b4?.verdict === 'HELD' &&
      b4?.aperture_adjudication?.operator_disposition === 'REJECT' &&
      b4?.aperture_adjudication?.operator_deficit_class === 'INVALID_NOISE_GEOMETRY',
    scalar_only_examination: b5?.verdict === 'SUPPORTED' &&
      b5?.status === 'NO_VIOLATION_DETECTED' &&
      b5?.aperture_adjudication?.mode === 'SCALAR_ONLY' &&
      b5?.aperture_adjudication?.operator_disposition === 'ASK_NOTHING',
    covariance_only_incomplete_model_hold: b6?.verdict === 'HELD' &&
      b6?.status === 'COVARIANCE_ONLY_INCOMPLETE_OBSERVATION_MODEL' &&
      b6?.aperture_adjudication?.observation_model_complete === false
  };
  for (const [k, ok] of Object.entries(behavioralChecks)) {
    if (!ok) {
      pushFinding('stratum_05_behavioral_qualification', 'UNQUALIFIED_CAPABILITY', `Behavioral check failed: ${k}`);
    }
  }
  const stratum05 = {
    status: findings.some(f => f.stratum === 'stratum_05_behavioral_qualification') ? 'FAIL' : 'PASS',
    checks: behavioralChecks
  };

  // --- Stratum 6: Orchestrator disposition & witness-plan metric preservation (root-bound executed) ---
  const orchFailPool = probe?.orchestrator?.orchFailPool;
  const orchEmptyPool = probe?.orchestrator?.orchEmptyPool;
  const orchAskNothingRedundant = probe?.orchestrator?.orchAskNothingRedundant;
  const wm = probe?.witness_metrics;
  const orchChecks = {
    root_bound_execution_verified: continuityOk,
    all_candidates_failed_holds_orchestrator: orchFailPool?.decision === 'HELD' &&
      orchFailPool?.findings?.[0]?.aperture_adjudication?.candidate_pool_status === 'ALL_CANDIDATES_FAILED_QUALIFICATION',
    exhausted_empty_pool_holds_orchestrator: orchEmptyPool?.decision === 'HELD' &&
      orchEmptyPool?.findings?.[0]?.aperture_adjudication?.candidate_pool_status === 'CANDIDATE_POOL_UNAVAILABLE_OR_EXHAUSTED',
    redundant_pool_preserves_ask_nothing: orchAskNothingRedundant?.decision === 'SUPPORTED' &&
      orchAskNothingRedundant?.findings?.[0]?.aperture_adjudication?.candidate_pool_status === 'IRRELEVANT_OR_REDUNDANT_POOL_UNDER_ASK_NOTHING',
    witness_plan_preserves_v33_metrics: Boolean(wm) &&
      wm.full_operator_rank === 1 &&
      wm.remaining_nullity === 2 &&
      wm.candidate_best_metrics?.remaining_nullity === 1 &&
      Number.isFinite(wm.candidate_best_metrics?.rank_restricted_condition_number) &&
      wm.full_space_condition_number_is_positive_infinity === true &&
      wm.covariance_space === 'NONE' &&
      wm.classification_replay_stability === EXPECTED_REPLAY_STABILITY
  };
  for (const [k, ok] of Object.entries(orchChecks)) {
    if (!ok) {
      pushFinding('stratum_06_orchestrator_disposition_preservation', 'UNQUALIFIED_CAPABILITY', `Orchestrator/witness check failed: ${k}`);
    }
  }
  const stratum06 = {
    status: findings.some(f => f.stratum === 'stratum_06_orchestrator_disposition_preservation') ? 'FAIL' : 'PASS',
    checks: orchChecks
  };

  // --- Stratum 7: Mathematical reading & lineage availability ---
  const cradleFile = readRepoFile(repoRoot, 'dollhouse/lineage/aperture-mathematical-cradle.md');
  const v33ReadingFile = readRepoFile(repoRoot, 'dollhouse/lineage/aperture-v33-mathematical-inheritance.md');
  const lineageReadme = readRepoFile(repoRoot, 'dollhouse/lineage/README.md');
  const ciWorkflow = readRepoFile(repoRoot, '.github/workflows/td613-ci.yml');
  const buildPy = readRepoFile(repoRoot, 'dollhouse/install/build.py');
  const exporterKitEntrypoints = probe?.exporter_entrypoints?.kit || [];
  const exporterNativeEntrypoints = probe?.exporter_entrypoints?.native_skill || [];

  const lineageChecks = {
    historical_cradle_preserved: cradleFile.exists && cradleFile.bytes > 10000,
    v33_reading_view_present: v33ReadingFile.exists && v33ReadingFile.text.includes('OBSERVATION_NOISE') && v33ReadingFile.text.includes('INTERMEDIATE_STABLE_RANK_LIFT'),
    lineage_readme_links_v33_view: lineageReadme.exists && lineageReadme.text.includes('aperture-v33-mathematical-inheritance.md'),
    export_kit_carries_v33_view: exporterKitEntrypoints.includes('dollhouse/lineage/aperture-v33-mathematical-inheritance.md'),
    native_skill_carries_v33_view: exporterNativeEntrypoints.includes('dollhouse/lineage/aperture-v33-mathematical-inheritance.md'),
    installer_builder_carries_v33_view: buildPy.exists && buildPy.text.includes('aperture-v33-mathematical-inheritance.md'),
    ci_installer_scope_watches_lineage: ciWorkflow.exists && ciWorkflow.text.includes('dollhouse/lineage') && ciWorkflow.text.includes("':(exclude)dollhouse/lineage/originals'")
  };
  for (const [k, ok] of Object.entries(lineageChecks)) {
    if (!ok) {
      pushFinding('stratum_07_mathematical_reading_and_lineage', 'MISSING', `Lineage/reading check failed: ${k}`);
    }
  }
  const stratum07 = {
    status: findings.some(f => f.stratum === 'stratum_07_mathematical_reading_and_lineage') ? 'FAIL' : 'PASS',
    historical_cradle_sha256: cradleFile.sha256,
    v33_reading_view_sha256: v33ReadingFile.sha256,
    checks: lineageChecks
  };

  // --- Stratum 8: Exported native runtime identity (explicit witness only) ---
  let stratum08;
  if (options.exportedKitDir) {
    const kitDir = path.resolve(options.exportedKitDir);
    const manifestPath = path.join(kitDir, 'dollhouse-kit.manifest.json');
    if (!existsSync(manifestPath)) {
      pushFinding('stratum_08_exported_native_runtime_identity', 'MISSING', 'Exported kit manifest not found');
      stratum08 = { status: 'FAIL', witnessed: true, matches_repo: false };
    } else {
      const kitManifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      const comparisons = {};
      let allMatch = true;
      for (const rel of KEY_INHERITANCE_PATHS) {
        const repoInfo = readRepoFile(repoRoot, rel);
        const kitFilePath = path.join(kitDir, rel);
        const kitExists = existsSync(kitFilePath);
        const kitSha = kitExists ? sha256Bytes(readFileSync(kitFilePath)) : null;
        const ok = kitExists && kitSha === repoInfo.sha256;
        comparisons[rel] = { repo_sha256: repoInfo.sha256, exported_sha256: kitSha, exact_match: ok };
        if (!ok) {
          allMatch = false;
          pushFinding('stratum_08_exported_native_runtime_identity', kitExists ? 'STALE_EDITION' : 'MISSING', `Exported kit mismatch for ${rel}`);
        }
      }
      stratum08 = {
        status: allMatch ? 'PASS' : 'FAIL',
        witnessed: true,
        profile: kitManifest.profile || null,
        manifest_sha256: kitManifest.manifest_sha256 || null,
        comparisons
      };
    }
  } else {
    stratum08 = {
      status: 'NOT_WITNESSED',
      witnessed: false,
      note: 'Pass --exported-kit <dir> to verify an exported Dollhouse runtime closure against repository digests'
    };
  }

  // --- Stratum 9: Installer / distribution correspondence ---
  const committedInstallerPath = path.join(repoRoot, 'dollhouse/install/TD613-Dollhouse-Installer.zip');
  let committedComparison = { present: false, status: 'MISSING' };
  if (existsSync(committedInstallerPath)) {
    const info = inspectZipEntries(committedInstallerPath, KEY_INHERITANCE_PATHS);
    const engineMatches = info.native_runtime['app/engine/aperture-v32-typed-epistemic-deficit.js']?.sha256 === engineFile.sha256;
    const allMatch = KEY_INHERITANCE_PATHS.every(rel => {
      const repoSha = readRepoFile(repoRoot, rel).sha256;
      return info.estate[rel]?.sha256 === repoSha;
    });
    committedComparison = {
      present: true,
      archive_sha256: sha256Bytes(readFileSync(committedInstallerPath)),
      source_revision: info.source?.revision || null,
      engine_matches_repo: engineMatches,
      all_key_paths_match_repo: allMatch,
      status: allMatch ? 'CURRENT' : 'STALE_EDITION_PRE_MERGE_EXPECTED',
      note: allMatch
        ? 'Committed installer matches current repository digests.'
        : 'Committed pre-merge installer predates current v3.3-alpha branch; refreshed post-merge on main by td613-ci.yml dollhouse_installer.'
    };
  }
  let candidateInstaller = { witnessed: false, status: 'NOT_WITNESSED' };
  if (options.installerPath) {
    const instPath = path.resolve(options.installerPath);
    if (!existsSync(instPath)) {
      pushFinding('stratum_09_installer_distribution_correspondence', 'MISSING', 'Specified --installer ZIP does not exist');
      candidateInstaller = { witnessed: true, status: 'FAIL' };
    } else {
      const info = inspectZipEntries(instPath, KEY_INHERITANCE_PATHS);
      const comparisons = {};
      let allMatch = true;
      for (const rel of KEY_INHERITANCE_PATHS) {
        const repoSha = readRepoFile(repoRoot, rel).sha256;
        const estateSha = info.estate[rel]?.sha256 || null;
        const nativeSha = info.native_runtime[rel]?.sha256 || null;
        const ok = estateSha === repoSha && (rel === 'app/engine/dollhouse-witness-plan.js' || nativeSha === repoSha);
        comparisons[rel] = { repo_sha256: repoSha, estate_sha256: estateSha, native_runtime_sha256: nativeSha, match: ok };
        if (!ok) {
          allMatch = false;
          pushFinding('stratum_09_installer_distribution_correspondence', 'STALE_EDITION', `Candidate installer digest mismatch for ${rel}`);
        }
      }
      candidateInstaller = {
        witnessed: true,
        status: allMatch ? 'PASS' : 'FAIL',
        archive_sha256: sha256Bytes(readFileSync(instPath)),
        source_revision: info.source?.revision || null,
        comparisons
      };
    }
  }
  const stratum09 = {
    status: options.installerPath
      ? candidateInstaller.status
      : (committedComparison.all_key_paths_match_repo ? 'PASS' : 'STALE_EDITION'),
    committed_installer: committedComparison,
    candidate_installer: candidateInstaller
  };

  // --- Stratum 10: Installed-host qualification (RP-AI-02 multi-dimension admissibility) ---
  const stratum10 = evaluateInstalledHostReceipt(
    options.hostReceiptPath,
    {
      expectedVersion: EXPECTED_APERTURE_VERSION,
      expectedSchema: EXPECTED_APERTURE_SCHEMA,
      expectedEngineSha256: engineFile.sha256,
      expectedAdapterDigests: adapterDigests,
      expectedInstallerSha256: candidateInstaller.archive_sha256 || null
    },
    pushFinding
  );

  const requiredRepoStrataPass = continuityOk &&
    [stratum01, stratum02, stratum03, stratum04, stratum05, stratum06, stratum07]
      .every(s => s.status === 'PASS') &&
    (!options.exportedKitDir || stratum08.status === 'PASS') &&
    (!options.installerPath || candidateInstaller.status === 'PASS') &&
    (!options.hostReceiptPath || stratum10.supplied_attestation_admissible === true);

  return {
    schema: APERTURE_DOLLHOUSE_INHERITANCE_SCHEMA,
    read_only: true,
    checked_at: new Date().toISOString(),
    overall_repo_inheritance_status: requiredRepoStrataPass ? 'PASS' : 'FAIL',
    execution_continuity: executionContinuity,
    authority: {
      merge_authority: false,
      release_authority: false,
      deployment_authority: false,
      empirical_acquisition_credit: 0,
      classification_replay_stability: EXPECTED_REPLAY_STABILITY,
      human_closure_required: true
    },
    findings,
    strata: {
      stratum_01_canonical_aperture_identity: stratum01,
      stratum_02_engine_identity_and_digest: stratum02,
      stratum_03_specialist_and_adapter_identities: stratum03,
      stratum_04_callable_operations: stratum04,
      stratum_05_behavioral_qualification: stratum05,
      stratum_06_orchestrator_disposition_preservation: stratum06,
      stratum_07_mathematical_reading_and_lineage: stratum07,
      stratum_08_exported_native_runtime_identity: stratum08,
      stratum_09_installer_distribution_correspondence: stratum09,
      stratum_10_installed_host_qualification: stratum10
    }
  };
}

function parseArgs(argv) {
  const opts = { json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--exported-kit' && argv[i + 1]) opts.exportedKitDir = argv[++i];
    else if (arg === '--installer' && argv[i + 1]) opts.installerPath = argv[++i];
    else if (arg === '--host-receipt' && argv[i + 1]) opts.hostReceiptPath = argv[++i];
    else if (arg === '--repo-root' && argv[i + 1]) opts.repoRoot = argv[++i];
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const opts = parseArgs(process.argv.slice(2));
  const report = await runApertureDollhouseInheritanceCheck(opts);
  if (opts.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    console.log(`TD613 Aperture–Dollhouse Inheritance Check (${report.overall_repo_inheritance_status})`);
    for (const [name, data] of Object.entries(report.strata)) {
      console.log(`  - ${name}: ${data.status}`);
    }
    if (report.findings.length > 0) {
      console.log('Findings:');
      for (const f of report.findings) {
        console.log(`  [${f.code}] ${f.stratum}: ${f.message}`);
      }
    }
  }
  if (report.overall_repo_inheritance_status !== 'PASS') {
    process.exitCode = 1;
  }
}
