import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { runDollhouseDesignCycle } from '../app/engine/dollhouse-design-conductor.js';
import { applyApertureApprovalTransparency } from '../app/engine/aperture-approval-transparency.js';
import { revalidateDollhousePortableReturn } from '../app/engine/dollhouse-portable-aia-roundtrip.js';
import { ASH_RUNTIME_PERMISSIONS } from '../app/engine/ash-constitutional-convergence.js';
import { deriveAshLifecycle } from '../app/engine/ash-lifecycle.js';
import { assertExportAllowed, EXPORT_SURFACES } from '../app/safe-harbor/app/safe-harbor-export-policy.js';
import { findForbiddenPublicStrings } from '../app/safe-harbor/app/safe-harbor-policy-constants.js';
import { buildMarrowlinePortableTask } from '../app/dome-world/marrowline-terminal.js';
import { resolveGeminiModelPlan } from '../server/gemini-model-policy.js';
import { PUBLIC_OPERATIONS } from '../server/giving/constants.js';
import { REQUIRED_WITNESSES, verifyQualification, PRODUCT_BRANCH } from '../scripts/verify-vixen-preview-qualification.mjs';

const ROOT = resolve(import.meta.dirname, '..');

test('Restitution 1: Preview qualification does not require circular QA04-HELD CI step while keeping human acceptance reserved', () => {
  assert.equal(
    REQUIRED_WITNESSES.includes('QA04 human acceptance remains HELD'),
    false,
    'Circular QA04-HELD step must not block preview availability'
  );
  const sha = 'a'.repeat(40);
  const repository = 'tauric-diana-613/TD613-TCP';
  const receipt = verifyQualification({
    sha,
    repository,
    pr: { number: 1730, state: 'open', merged: false, head: { sha, ref: PRODUCT_BRANCH, repo: { full_name: repository } }, base: { ref: 'main' } },
    run: { id: 42, head_sha: sha, head_branch: PRODUCT_BRANCH, repository: { full_name: repository }, path: '.github/workflows/td613-ci.yml', status: 'completed', conclusion: 'success', event: 'pull_request', pull_requests: [{ number: 1730, head: { sha, ref: PRODUCT_BRANCH } }] },
    jobs: [{ id: 99, run_id: 42, name: 'Vixen source-bound engineering qualification', status: 'completed', conclusion: 'success', steps: REQUIRED_WITNESSES.map(name => ({ name, status: 'completed', conclusion: 'success', started_at: '2026-12-03T00:00:00Z', completed_at: '2026-12-03T00:01:00Z' })) }]
  });
  assert.equal(receipt.source_sha, sha);
  assert.equal(receipt.human_acceptance, 'HELD');
  assert.equal(receipt.production_authorized, false);
});

test('Restitution 2: Aperture approval transparency preserves inspectableCandidate and awaiting_human_closure when only human reclosure is pending', () => {
  const awaiting = applyApertureApprovalTransparency({
    routeState: 'human_reclosure_required',
    selectedCandidate: { id: 'CAND-1', statement: 'Provisional research candidate' },
    hardStops: [],
    humanReclosure: { required: true, confirmed: false },
    consentStatus: 'confirmed',
    claimCeiling: 'structural'
  });
  assert.deepEqual(awaiting.inspectableCandidate, { id: 'CAND-1', statement: 'Provisional research candidate' });
  assert.equal(awaiting.approvedCandidate, null, 'Sealed approval remains reserved until human confirms');
  assert.equal(awaiting.approvalStatus, 'awaiting_human_closure');
  assert.equal(awaiting.sealStatus, 'awaiting_human_closure');
  assert.equal(awaiting.approvalDiagnostics.awaitingHumanClosure, true);
});

test('Restitution 3: Unresolvable binding historical reference surfaces UNRESOLVED_BINDING_HOLD without withholding creative output', async () => {
  const receipt = await runDollhouseDesignCycle({
    seed: 'Investigate archival continuity under missing local snapshot',
    medium: 'SCHOLARLY',
    historical_references: [
      {
        reference_id: 'REF-UNFETCHED-BINDING',
        source_path: 'tests/fixtures/dollhouse/does-not-exist-restitution.md',
        source_revision: '5968eabd468a9dbc83961f3c75eb09e3d95a893f',
        classification: 'BINDING_CUSTODY_LAW'
      }
    ]
  });
  assert.equal(receipt.provisional, true);
  assert.equal(receipt.endorsement_status, 'HELD');
  assert.equal(receipt.historical_references[0].binding_resolution_hold, 'UNRESOLVED_BINDING_HOLD');
  assert.ok(receipt.candidates.length >= 2);
  assert.ok(receipt.primary_materialization);
  assert.ok(receipt.refractive_variant);
});

test('Restitution 4: Explicit operator --deliverable-count > 1 runs without redundant secondary experimental flag', () => {
  const proc = spawnSync(
    process.execPath,
    ['scripts/run-dollhouse-design.mjs', '--seed', 'Dual complementary essays', '--deliverable-count', '2', '--format', 'json'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  assert.equal(proc.status, 0, proc.stderr);
  const parsed = JSON.parse(proc.stdout);
  assert.equal(parsed.output_contract.requested_deliverables, 2);
  assert.ok(parsed.primary_materialization);
});

test('Restitution 5: Portable AIA workbench keeps held returns readable for human inspection while keeping action blocked', () => {
  const workbenchSrc = readFileSync(resolve(ROOT, 'app/dome-world/holonomy-loom/portable-workbench.js'), 'utf8');
  assert.doesNotMatch(
    workbenchSrc,
    /Returned result withheld\. The origin and its permitted actions remain unchanged\./,
    'Workbench must not wipe #lpAnswer on HOLD'
  );
  assert.match(workbenchSrc, /HELD — NOT ADMITTED FOR ACTION/);
  assert.match(workbenchSrc, /#lpApplyRest'\)\.hidden = !\(result\.status === 'PRESENT_TO_HUMAN'/);
  const roundtripSrc = readFileSync(resolve(ROOT, 'app/engine/dollhouse-portable-aia-roundtrip.js'), 'utf8');
  assert.match(roundtripSrc, /human_inspectable:\s*true/);
  assert.equal(typeof revalidateDollhousePortableReturn, 'function');
});

test('Restitution 6: Ash Keep decouples local encrypted Capsule backup and local drafting from external Release Receipt and click-capture lockouts', () => {
  assert.equal(ASH_RUNTIME_PERMISSIONS.EXPORT_CAPSULE, 'ARRIVAL_UNPERSISTED');
  assert.equal(ASH_RUNTIME_PERMISSIONS.KEEP_DRAFT, 'CASE_BOUND');
  const caseOnly = deriveAshLifecycle({
    caseMap: { case_id: 'case-1', custody_reference: null, case_map_digest: 'd1', nodes: [] }
  });
  assert.equal(caseOnly.gates.save, true, 'Local Capsule save/import tab must stay available once a case exists');
  assert.equal(caseOnly.gates.local_release, false, 'External release receipt remains separately gated');
  const lifecycleCoreSrc = readFileSync(resolve(ROOT, 'app/dome-world/ash-lifecycle-core.js'), 'utf8');
  assert.doesNotMatch(lifecycleCoreSrc, /event\.stopImmediatePropagation\(\);\s*\$\('custodyStatus'\)\.textContent = `\$\{tab\.textContent\.trim\(\)\} held/);
});

test('Restitution 7: Safe Harbor allows operator forensic/offline capsule exports on public-blocked packets and does not false-positive on negated disclaimers', () => {
  const blockedPublicPacket = {
    phase5_replay_hardening: { status: 'quarantine' },
    phase8_public_default_gate: { status: 'blocked', public_default_after: 'v2-only' },
    phase9_release_discipline: { release_class: 'blocked', claim_limits: { not_legal_proof: true } },
    packet_hash_sha256: 'b'.repeat(64)
  };
  const publicGate = assertExportAllowed(EXPORT_SURFACES.PUBLIC_SUMMARY_COPY, blockedPublicPacket);
  assert.equal(publicGate.status, 'blocked', 'Public display gate remains intact for public summaries');

  const capsuleGate = assertExportAllowed(EXPORT_SURFACES.OFFLINE_CAPSULE_EXPORT, blockedPublicPacket);
  assert.equal(capsuleGate.status, 'pass', 'Offline operator forensic export must remain available');
  const receiptGate = assertExportAllowed(EXPORT_SURFACES.OPERATOR_RECEIPT_COPY, blockedPublicPacket);
  assert.equal(receiptGate.status, 'pass', 'Operator receipt copy must remain available');

  assert.deepEqual(
    findForbiddenPublicStrings('This artifact is not legal proof and does not constitute identity verified or authorship proven.'),
    [],
    'Explicit negation disclaimers must not trigger forbidden-claim false positives'
  );
  assert.ok(
    findForbiddenPublicStrings('This badge provides legal proof of identity verified status.').length >= 2,
    'Affirmative overclaims remain detected'
  );
});

test('Restitution 8: Marrowline portable export preserves latest_answer alongside advisory review and Loom wire prompt does not leak vendor-diligence ontology globally', () => {
  const taskPacket = buildMarrowlinePortableTask({
    messages: [
      { role: 'user', text: 'Summarize our privacy tradeoffs.' },
      { role: 'model', text: 'This design provides complete privacy for local drafts.' }
    ]
  });
  assert.equal(taskPacket.latest_answer, 'This design provides complete privacy for local drafts.');
  assert.equal(taskPacket.answer_review_advisory, true);
  assert.ok(taskPacket.answer_review.conflicts.length > 0);

  const demoContractSrc = readFileSync(resolve(ROOT, 'app/dome-world/holonomy-loom/demo-contract.js'), 'utf8');
  assert.match(demoContractSrc, /const isVendorDiligenceFixture\s*=/);
});

test('Restitution 9: Giving exposes public non-donor source registry and browser-local fictional practice entry without production secrets', () => {
  assert.equal(PUBLIC_OPERATIONS.has('registry.read'), true);
  const givingHtml = readFileSync(resolve(ROOT, 'app/giving/history/index.html'), 'utf8');
  assert.match(givingHtml, /id="openPracticeLocalButton"/);
  const givingApp = readFileSync(resolve(ROOT, 'app/giving/history/giving-app.js'), 'utf8');
  assert.match(givingApp, /td613:giving-practice-load-request/);
});

test('Restitution 10: Hush PR106/PR131 guards do not destructively blank #protectedOutputInput and Gemini honors explicit operator model override', () => {
  const pr106 = readFileSync(resolve(ROOT, 'app/hush-pr106-stylometry-ontology-release-guard.js'), 'utf8');
  const pr131 = readFileSync(resolve(ROOT, 'app/hush-pr131-suppress-pr130-rescue-release.js'), 'utf8');
  assert.doesNotMatch(pr106, /output\.value\s*=\s*''/);
  assert.doesNotMatch(pr131, /output\.value\s*=\s*''/);

  const plan = resolveGeminiModelPlan({
    task: 'khonapolit-dialogue',
    env: {
      GEMINI_MODEL_OVERRIDE: 'true',
      KHONAPOLIT_GEMINI_MODEL: 'gemini-3.8-custom-experimental'
    }
  });
  assert.ok(
    plan.models.includes('gemini-3.8-custom-experimental'),
    'Explicit operator-order override must not be silently dropped by hardcoded allowlist'
  );
});

test('Restitution 11: Governing entry contracts and Dollhouse skill definitions codify Human Authority Restitution Law', () => {
  const agents = readFileSync(resolve(ROOT, 'AGENTS.md'), 'utf8');
  const dollhouse = readFileSync(resolve(ROOT, 'DOLLHOUSE.md'), 'utf8');
  const orchestrator = readFileSync(resolve(ROOT, '.agents/agents/dollhouse-orchestrator.md'), 'utf8');
  const auditSkill = readFileSync(resolve(ROOT, '.agents/skills/dollhouse-audit/SKILL.md'), 'utf8');
  const designSkill = readFileSync(resolve(ROOT, '.agents/skills/dollhouse-design/SKILL.md'), 'utf8');

  assert.match(agents, /Human Authority Restitution & Non-Obstruction Law/);
  assert.match(agents, /PREVIEW ≠ FINAL_PRODUCTION_ACCESS_ARCHITECTURE/);
  assert.match(dollhouse, /Advisory Dissent ≠ Artifact Withholding/);
  assert.match(orchestrator, /Advisory Dissent ≠ Artifact Withholding/);
  assert.match(auditSkill, /Advisory Dissent ≠ Artifact Withholding/);
  assert.match(designSkill, /UNRESOLVED_BINDING_HOLD/);
});
