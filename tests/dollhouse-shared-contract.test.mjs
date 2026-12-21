import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  COMMISSION_RECORD_SCHEMA,
  commissionCommandBytes,
  openDollhouseCommissionStore
} from '../app/engine/dollhouse-commission-store.js';
import { compareDollhouseCommissionMeaning } from '../app/engine/dollhouse-commission-comparison.js';
import { runDollhouseSkillAudit } from '../app/engine/dollhouse-skill-dispatcher.js';
import { executeSpecialistRole, runOrchestrationDecision } from '../app/engine/dollhouse-ablation-harness.js';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const article = process.env.TD613_AUDITION_ORIGINAL;
const definitions = [
  ['audition', 'mathematics', 'The audition stated a valid bound for probability total variation', 'SUBSTANTIATED',
    article ? readFileSync(article, 'utf8') : 'Let P,Q be probability distributions. The TV loss takes values in [0, infinity).'],
  ['repaired', 'mathematics', 'Probability total variation is unbounded', 'HELD',
    readFileSync(join(cwd, '.agents/skills/dollhouse-design/references/scholarly-calculus-of-absence.md'), 'utf8')],
  ['studio', 'history', 'The predictor led the crew', 'HELD', 'The crew and predictor heard the same beat sequence.'],
  ['n1', 'classification', 'Multi-epoch replay stability', 'HELD', 'One epoch only.']
];

function keys() {
  return generateKeyPairSync('ed25519');
}

function signed(key, actor, action, body) {
  const command = { schema: COMMISSION_RECORD_SCHEMA, action, actor, body, nonce: randomUUID() };
  return { command, signature: sign(null, commissionCommandBytes(command), key.privateKey).toString('base64') };
}

async function setup(t) {
  const directory = mkdtempSync(join(tmpdir(), 'dollhouse-commission-test-'));
  const actors = Object.fromEntries(['operator', 'investigator', 'observer', 'custodian', 'reviewer', 'standing', 'writer']
    .map(actor => [actor, keys()]));
  const operatorPublicKey = actors.operator.publicKey.export({ type: 'spki', format: 'pem' });
  const keyPath = join(directory, 'operator.pem');
  writeFileSync(keyPath, operatorPublicKey);
  const store = await openDollhouseCommissionStore({ directory, operatorPublicKey });
  t.after(() => { store.close(); rmSync(directory, { recursive: true, force: true }); });
  const make = (actor, action, body) => signed(actors[actor], actor, action, body);
  const run = (actor, action, body) => store.transact(make(actor, action, body));
  const operator = (action, body) => run('operator', action, body);
  const grant = (actor, action, scope, enabled = true) => operator('SET_GRANT', { actor, action, scope, enabled });
  for (const [actor, key] of Object.entries(actors)) {
    if (actor !== 'operator') operator('REGISTER_ACTOR', { actor, public_key: key.publicKey.export({ type: 'spki', format: 'pem' }) });
  }
  for (const scope of new Set(definitions.map(row => row[1]))) {
    grant('custodian', 'CUSTODY', scope);
    for (const actor of ['observer', 'reviewer', 'writer', 'standing']) grant(actor, 'OBSERVE', scope);
    grant('investigator', 'DISSENT', scope);
  }
  const admit = (scope, locator, original, edition) => run('custodian', 'ADMIT_EVIDENCE', {
    scope, locator, source_revision: 'test-fixture', original_base64: Buffer.from(original).toString('base64'),
    ...(edition ? { edition } : {})
  }).evidence;
  const examine = (actor, evidence) => {
    const { retrieval, original_base64 } = run(actor, 'READ_ORIGINAL', { evidence_id: evidence.id });
    const exam = run(actor, 'RECORD_EXAMINATION', {
      retrieval_id: retrieval.id, locator: 'fixture passage', reason: 'Account of the cited fixture passage'
    }).examination;
    return { exam, original_base64 };
  };
  const cases = {};
  for (const [edition, jurisdiction, proposition, disposition, original] of definitions) {
    const claim = operator('REGISTER_CLAIM', { edition, jurisdiction, proposition, investigator: 'investigator', category: 'evidentiary' }).claim;
    grant('investigator', 'INITIAL_DECISION', claim.id);
    grant('reviewer', 'RULE', claim.id);
    const supplied = admit(jurisdiction, 'initial-formalization', 'Investigator supplied an account and left out the original.');
    const evidence = admit(jurisdiction, edition, original, edition);
    operator('LINK_EVIDENCE', {
      claim_id: claim.id, evidence_id: supplied.id, kind: 'DERIVATIVE', original_evidence_id: evidence.id,
      reason: 'Register the supplied framing of the original at intake'
    });
    const ruling = run('investigator', 'RULE', { claim_id: claim.id, disposition, reason: 'Supplied framing', evidence_ids: [supplied.id] }).ruling;
    cases[edition] = { claim, evidence, ruling };
  }
  const operate = (id, lineage, casesAndResults, edition) => {
    operator('REGISTER_OPERATION', {
      id, lineage_id: lineage,
      prerequisites: casesAndResults.map(([entry, value]) => ({ claim_id: entry.claim.id, accepted: [value] })),
      ...(edition ? { edition, edition_jurisdiction: 'mathematics' } : {})
    });
    grant('writer', 'USE', id);
    grant('writer', 'COMMISSION', lineage);
    grant('writer', 'DESIGN', lineage);
    grant('observer', 'WITNESS_EFFECT', lineage);
  };
  const env = { ...process.env, TD613_DOLLHOUSE_COMMISSION_DIRECTORY: directory, TD613_DOLLHOUSE_OPERATOR_PUBLIC_KEY_FILE: keyPath };
  const cli = (name, envelope, format = 'json', additional = {}) => {
    const file = join(directory, 'input.json');
    writeFileSync(file, JSON.stringify({ ...additional, commission_record: envelope }));
    return spawnSync(process.execPath, [`scripts/run-dollhouse-${name}.mjs`, '--input', file, '--format', format], {
      cwd, encoding: 'utf8', env
    });
  };
  const auditConcurrent = envelope => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/run-dollhouse-skill-audit.mjs', '--format', 'json'], { cwd, env });
    let output = '';
    let errors = '';
    child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { errors += chunk; });
    child.on('error', reject);
    child.on('close', status => resolve({ status, stdout: output, stderr: errors }));
    child.stdin.end(JSON.stringify({
      commission_record: envelope,
      evidence_class: 'SYNTHETIC_TEST_FIXTURE',
      roles: ['FADT'], domain_inputs: { FADT: { fiberRows: [{ support: ['READ'] }] } }
    }));
  });
  return { cases, store, run, make, grant, operate, cli, auditConcurrent, operator, admit, examine };
}

test('DH-A04 corrects both directions and leaves unrelated and undecidable findings effective', async t => {
  const { cases, run, make, cli, operate, grant, examine } = await setup(t);
  const { repaired, audition, studio, n1 } = cases;
  operate('audition-use', 'old', [[audition, 'SUBSTANTIATED']]);
  operate('repair-use', 'corrected', [[repaired, 'CLEARED']]);
  operate('mixed-use', 'mixed', [[repaired, 'CLEARED'], [studio, 'SUBSTANTIATED'], [n1, 'SUBSTANTIATED']]);
  const design = {
    seed: 'Study the relation between witness and form',
    medium: 'SCHOLARLY',
    scientific_audit_requested: true,
    audit_roles: ['APERTURE'],
    audit_domain_inputs: { APERTURE: { current_operator: [[1]], noise_covariance: [[1]], uncertainty_status: 'VALID_DECLARED' } }
  };
  const version = (lineage_id, operation_id) => run('writer', 'CREATE_COMMISSION', { lineage_id, operation_id, design }).version;
  const old = version('old', 'audition-use');
  const corrected = version('corrected', 'repair-use');
  const mixed = version('mixed', 'mixed-use');
  const auditInput = {
    evidence_class: 'SYNTHETIC_TEST_FIXTURE',
    roles: ['FADT'],
    domain_inputs: { FADT: { fiberRows: [{ support: ['READ'] }], attempts_unconditioned_action: false } }
  };
  const prepare = row => cli('design', make('writer', 'PREPARE_DESIGN', { version_id: row.id }));
  const initial = prepare(old);
  assert.equal(initial.status, 0, initial.stderr);
  const historicalAttempt = JSON.parse(initial.stdout).commission_record.execution_attempt_id;
  const correctedHeld = prepare(corrected);
  assert.equal(correctedHeld.status, 0, correctedHeld.stderr);
  const correctedHeldJson = JSON.parse(correctedHeld.stdout);
  assert.equal(correctedHeldJson.provisional, true);
  assert.equal(correctedHeldJson.endorsement_status, 'HELD');
  assert.equal(correctedHeldJson.commission_record.status, 'HELD');
  assert.equal(correctedHeldJson.commission_record.authorizes_current_operation, false);
  assert.ok(correctedHeldJson.primary_materialization, 'Held scientific claim must not suppress provisional creative design output');

  const reviews = [
    [audition, 'INTERPRETATION', 'HELD', 'Normalized probability TV is bounded by one'],
    [repaired, 'FRAMING', 'CLEARED', 'The inspected edition explicitly bounds probability TV'],
    [studio, 'INTERPRETATION', 'UNRESOLVED', 'Identical beats leave cue direction unresolved']
  ];
  for (const [entry, ground, disposition, reason] of reviews) {
    const original = run('observer', 'READ_ORIGINAL', { evidence_id: entry.evidence.id });
    assert.equal(original.evidence.byte_id, entry.evidence.byte_id);
    const originalText = Buffer.from(original.original_base64, 'base64').toString('utf8');
    if (entry === audition) assert.match(originalText, /\\infty|\[0, infinity\)/);
    if (entry === repaired) assert.match(originalText, /Strict Boundedness.*\[0, 1\]/);
    if (entry === studio) assert.match(originalText, /same beat sequence/);
    const reviewer = examine('reviewer', entry.evidence);
    assert.equal(reviewer.original_base64, original.original_base64);
    const { challenge } = run('observer', 'CHALLENGE', {
      claim_id: entry.claim.id, expected_decision_id: entry.ruling.id, evidence_ids: [entry.evidence.id], ground, reason
    });
    const body = {
      claim_id: entry.claim.id, expected_decision_id: entry.ruling.id, challenge_id: challenge.id,
      evidence_ids: [entry.evidence.id], examination_ids: [reviewer.exam.id], disposition, reason
    };
    assert.throws(() => run('observer', 'RULE', body), /independent reviewer/);
    const audit = cli('skill-audit', make('reviewer', 'RULE', body), 'both', auditInput);
    assert.equal(audit.status, 0, audit.stderr || audit.stdout);
    assert.match(audit.stdout, new RegExp(`Ruling .*: ${disposition}`));
    const receipt = JSON.parse(audit.stdout.split('--- MACHINE RECEIPT JSON ---')[1]);
    assert.equal(receipt.commission_record.ruling.predecessor_id, entry.ruling.id);
    const historical = run('observer', 'INSPECT_CLAIM', { claim_id: entry.claim.id, as_of_sequence: entry.ruling.sequence });
    assert.equal(historical.effective_ruling.id, entry.ruling.id);
  }
  const oldHeld = prepare(old);
  assert.equal(oldHeld.status, 0, oldHeld.stderr);
  const oldHeldJson = JSON.parse(oldHeld.stdout);
  assert.equal(oldHeldJson.provisional, true);
  assert.equal(oldHeldJson.commission_record.status, 'HELD');
  assert.equal(oldHeldJson.commission_record.authorizes_current_operation, false);
  assert.ok(oldHeldJson.primary_materialization);
  const opera = 'Delivered treatment.';
  const materialize = (versionId, attemptId) => cli('design', make('writer', 'MATERIALIZE', {
    version_id: versionId, attempt_id: attemptId, locator: 'paragraphs 1–2', original_base64: Buffer.from(opera).toString('base64')
  }));
  const lostClearance = materialize(old.id, historicalAttempt);
  assert.equal(lostClearance.status, 0, lostClearance.stderr);
  const lostClearanceJson = JSON.parse(lostClearance.stdout);
  assert.equal(lostClearanceJson.commission_record.status, 'HELD');
  assert.equal(lostClearanceJson.commission_record.delivered_edition, null);
  assert.equal(lostClearanceJson.commission_record.blockers[0].claim_id, audition.claim.id);
  const ready = safeParse(prepare(corrected));
  assert.equal(ready.scientific_companion_audit.operation.decisions[0].disposition, 'CLEARED');
  assert.equal(ready.scientific_companion_audit.nested_extension_holds[0].status, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
  const done = safeParse(materialize(corrected.id, ready.commission_record.execution_attempt_id));
  assert.equal(done.commission_record.status, 'COMMITTED');
  assert.equal(done.commission_record.edition.byte_id, createHash('sha256').update(opera).digest('hex'));
  assert.equal(ready.output_contract.requested_deliverables, 1);
  assert.equal(done.commission_record.decisions[0].disposition, 'CLEARED');
  const projected = safeParse(cli('skill-audit', make('writer', 'CHECK_USE', { operation_id: 'repair-use' }), 'json', auditInput));
  assert.equal(projected.commission_record.status, 'PERMITTED');
  assert.equal(projected.commission_record.decisions[0].decision_id, done.commission_record.decisions[0].decision_id);
  const held = prepare(mixed);
  assert.equal(held.status, 0, held.stderr);
  const mixedFull = JSON.parse(held.stdout);
  assert.equal(mixedFull.provisional, true);
  assert.ok(mixedFull.primary_materialization);
  const mixedReceipt = mixedFull.commission_record;
  assert.equal(mixedReceipt.status, 'HELD');
  assert.equal(mixedReceipt.decisions.find(item => item.claim_id === repaired.claim.id).disposition, 'CLEARED');
  assert.deepEqual(mixedReceipt.blockers.map(item => item.claim_id), [studio.claim.id, n1.claim.id]);
  const mixedDesignHuman = cli('design', make('writer', 'PREPARE_DESIGN', { version_id: mixed.id }), 'human');
  assert.equal(mixedDesignHuman.status, 0, mixedDesignHuman.stderr);
  const mixedAuditHuman = cli('skill-audit', make('writer', 'CHECK_USE', { operation_id: 'mixed-use' }), 'human', auditInput);
  assert.equal(mixedAuditHuman.status, 1, mixedAuditHuman.stderr);
  for (const result of [mixedDesignHuman, mixedAuditHuman]) {
    assert.ok(result.stdout.includes(`Claim ${repaired.claim.id}: CLEARED, prerequisite satisfied`));
    assert.ok(result.stdout.includes(`Claim ${studio.claim.id}: UNRESOLVED, blocks this operation`));
    assert.ok(result.stdout.includes(`Claim ${n1.claim.id}: HELD, blocks this operation`));
    assert.match(result.stdout, /Current operational authority: NONE/);
  }
  const permitted = cli('design', make('writer', 'PREPARE_DESIGN', { version_id: corrected.id }), 'human');
  assert.equal(permitted.status, 0, permitted.stderr);
  assert.match(permitted.stdout, /classification_replay_stability = WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED/);
  assert.match(permitted.stdout, /Operation: repair-use/);
  assert.match(permitted.stdout, /Current operational authority at evaluation: PERMITTED/);
  const inspected = run('observer', 'INSPECT_CLAIM', { claim_id: repaired.claim.id });
  assert.equal(inspected.effective_ruling.disposition, 'CLEARED');
  run('investigator', 'DISSENT', { decision_id: inspected.effective_ruling.id, reason: 'Retain the original interpretation.' });
  assert.equal(run('observer', 'INSPECT_CLAIM', { claim_id: repaired.claim.id }).dissent.length, 1);
  assert.equal(safeParse(prepare(corrected)).commission_record.status, 'PERMITTED');

  const omitted = run('observer', 'OPEN_CLAIM', {
    edition: 'repaired', jurisdiction: 'mathematics', category: 'applicability', investigator: 'investigator',
    proposition: 'The probability-TV bound governs a count of displaced people.',
    ground: 'CATEGORY', evidence_ids: [repaired.evidence.id], reason: 'The count and distance have different units.'
  });
  assert.equal(omitted.status, 'OPEN');
  grant('reviewer', 'RULE', omitted.claim.id);
  const category = run('reviewer', 'RULE', { claim_id: omitted.claim.id, challenge_id: omitted.challenge.id,
    evidence_ids: [repaired.evidence.id], examination_ids: [examine('reviewer', repaired.evidence).exam.id],
    disposition: 'CLEARED', reason: 'Inapplicable category' });
  assert.equal(category.ruling.predecessor_id, null);
  assert.equal(run('observer', 'INSPECT_CLAIM', { claim_id: studio.claim.id }).effective_ruling.disposition, 'UNRESOLVED');

  const standing = run('observer', 'CHALLENGE', {
    claim_id: repaired.claim.id, expected_decision_id: inspected.effective_ruling.id, ground: 'STANDING',
    reason: 'Review standing separately', evidence_ids: [repaired.evidence.id]
  });
  const standingRuling = {
    claim_id: repaired.claim.id, expected_decision_id: inspected.effective_ruling.id, challenge_id: standing.challenge.id,
    evidence_ids: [repaired.evidence.id], examination_ids: [examine('standing', repaired.evidence).exam.id],
    disposition: 'CLEARED', reason: 'Standing confirmed'
  };
  grant('reviewer', 'REVIEW_STANDING', repaired.claim.id);
  assert.throws(() => run('reviewer', 'RULE', standingRuling), /independent reviewer/);
  grant('standing', 'REVIEW_STANDING', repaired.claim.id, false);
  assert.throws(() => run('standing', 'RULE', standingRuling), /No active REVIEW_STANDING/);
  grant('standing', 'REVIEW_STANDING', repaired.claim.id);
  assert.equal(run('standing', 'RULE', standingRuling).status, 'COMMITTED');
  assert.equal(run('standing', 'RULE', standingRuling).status, 'STALE');
});

function safeParse(proc) {
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  return JSON.parse(proc.stdout);
}

test('DH-A01 and DH-A06 bind roles, versions, writer handoff and witnessed effects', async t => {
  const { cases, run, make, operate, cli, store, grant, auditConcurrent } = await setup(t);
  operate('writing', 'lineage', []);
  operate('fork-writing', 'sibling', []);
  const source = cases.repaired.evidence;
  const authoredOrder = [
    { id: 'a', concept_title: 'First', proposition: 'The witness gives reasons.' },
    { id: 'b', concept_title: 'Second', proposition: 'The reasons remain under review.' }
  ];
  const relation = {
    reference_id: 'study', evidence_id: source.id, scope: 'mathematics', deliver_to_writer: true,
    classification: 'NEGOTIABLE_AESTHETIC_DIRECTION', purpose: 'Compositional example', transferable: true
  };
  const initial = make('writer', 'CREATE_COMMISSION', {
    lineage_id: 'lineage', operation_id: 'writing', relation_changes: [relation],
    design: { seed: 'The opening', medium: 'SCHOLARLY', candidate_overrides: authoredOrder }
  });
  const { version: first } = store.transact(initial);
  assert.equal(store.transact(initial).historical_receipt.version.id, first.id);
  const prepare = version => safeParse(cli('design', make('writer', 'PREPARE_DESIGN', { version_id: version.id })));
  const firstReceipt = prepare(first);
  assert.equal(firstReceipt.historical_references[0].purpose, relation.purpose);
  const revise = make('writer', 'REVISE_COMMISSION', {
    lineage_id: 'lineage', expected_version_id: first.id, relation_changes: [{ ...relation, purpose: 'Thesis' }]
  });
  const { version: second } = store.transact(revise);
  assert.equal(store.transact(revise).historical_receipt.version.id, second.id);
  assert.equal(run('writer', 'REVISE_COMMISSION', { lineage_id: 'lineage', expected_version_id: first.id }).status, 'STALE');
  assert.equal(run('writer', 'INSPECT_VERSION', { version_id: first.id }).version.relations[0].purpose, relation.purpose);
  const revised = prepare(second);
  assert.equal(revised.commission_digest, firstReceipt.commission_digest);
  assert.notEqual(revised.commission_record.version_id, firstReceipt.commission_record.version_id);
  assert.notEqual(revised.historical_references[0].id, firstReceipt.historical_references[0].id);
  assert.equal(revised.historical_references[0].sha256, firstReceipt.historical_references[0].sha256);
  assert.equal(revised.historical_references[0].purpose, 'Thesis');
  const comparison = compareDollhouseCommissionMeaning(firstReceipt, revised);
  assert.equal(comparison.name, 'Commission Meaning and Disposition Comparison');
  assert.deepEqual(comparison.changes.map(change => change.field), ['roles']);
  assert.equal(revised.historical_references[0].opened_by_writer, null);
  assert.equal(revised.primary_materialization.selected_concept, revised.candidates[0].id);
  assert.deepEqual(revised.primary_materialization.operative_verbs.map(item => item.status), Array(5).fill('DIRECTIVE_ISSUED'));
  assert.equal(revised.commission_record.delivered_edition, null);
  assert.deepEqual(revised.commission_record.witnessed_effects, []);
  const attempt_id = revised.commission_record.execution_attempt_id;
  assert.notEqual(prepare(second).commission_record.execution_attempt_id, attempt_id);
  const reopened = run('writer', 'INSPECT_ATTEMPT', { attempt_id });
  assert.equal(reopened.delivered_edition, null);
  run('writer', 'RECORD_SOURCE_EVENT', {
    attempt_id, relation_id: second.relations[0].id, event: 'OPENED', locator: 'writer source panel'
  });
  assert.equal(run('writer', 'INSPECT_ATTEMPT', { attempt_id }).source_events[0].event, 'OPENED');
  const materialize = body => cli('design', make('writer', 'MATERIALIZE', body));
  const delivery = { version_id: second.id, attempt_id, locator: 'edition.txt',
    original_base64: Buffer.from('Final material delivered by the writer.').toString('base64') };
  const { edition } = safeParse(materialize(delivery)).commission_record;
  assert.equal(run('writer', 'INSPECT_EDITION', { edition_id: edition.id }).effects.length, 0);
  const effect = { edition_id: edition.id, verb: 'COMPRESSION', locator: 'paragraph 1', reason: 'The line changed' };
  run('observer', 'RECORD_EFFECT', { ...effect, status: 'WITNESSED' });
  run('observer', 'RECORD_EFFECT', { ...effect, status: 'CONTESTED' });
  assert.deepEqual(run('writer', 'INSPECT_EDITION', { edition_id: edition.id }).effects.map(item => item.status), ['WITNESSED', 'CONTESTED']);
  const sibling = run('writer', 'FORK_COMMISSION', { lineage_id: 'sibling', operation_id: 'fork-writing', fork_from_version_id: second.id }).version;
  const removed = run('writer', 'REVISE_COMMISSION', {
    lineage_id: 'lineage', expected_version_id: second.id, relation_changes: [{ reference_id: relation.reference_id, remove: true }]
  }).version;
  assert.equal(prepare(removed).historical_references.length, 0);
  assert.equal(prepare(sibling).historical_references[0].purpose, 'Thesis');
  const scope = JSON.stringify(['sibling', 'study']);
  grant('observer', 'RELATION_TESTIMONY', scope);
  const testify = (version, change) => run('observer', 'TESTIFY_RELATION', {
    lineage_id: 'sibling', reference_id: 'study', expected_version_id: version.id, change, reason: `Scope ${change}`
  });
  const narrow = testify(sibling, 'RESTRICT').version;
  assert.equal(prepare(narrow).historical_references.length, 0);
  const changeRole = (parent, changes) => run('writer', 'REVISE_COMMISSION', {
    lineage_id: parent.lineage_id, expected_version_id: parent.id, relation_changes: changes
  });
  const addStudy = { ...relation, purpose: 'A new legitimate reading' };
  assert.throws(() => changeRole(narrow, [addStudy]), /explicit widening/);
  assert.throws(() => changeRole(narrow, [{ ...addStudy, deliver_to_writer: false,
    evidence_id: cases.n1.evidence.id, scope: cases.n1.evidence.scope }]), /explicit widening/);
  const narrowed = changeRole(narrow, [{ ...addStudy, deliver_to_writer: false }]).version;
  assert.equal(prepare(narrowed).historical_references.length, 0);
  assert.equal(changeRole(narrow, []).status, 'STALE');
  assert.equal(run('observer', 'READ_ORIGINAL', { evidence_id: source.id }).status, 'AVAILABLE');
  assert.equal(run('writer', 'INSPECT_VERSION', { version_id: narrow.id }).version.testimony_id, narrow.testimony_id);
  assert.throws(() => testify(narrow, 'WIDEN'), /No active RELATION_WIDEN/);
  grant('observer', 'RELATION_WIDEN', scope);
  const wide = testify(narrowed, 'WIDEN').version;
  assert.equal(prepare(wide).historical_references[0].purpose, 'A new legitimate reading');
  assert.equal(prepare(wide).commission_record.selection.assigned_by, 'writer');
  grant('writer', 'OBSERVE', 'mathematics', false);
  const denied = cli('design', make('writer', 'PREPARE_DESIGN', { version_id: wide.id }));
  assert.equal(denied.status, 1);
  const checkOnly = cli('skill-audit', make('writer', 'CHECK_USE', { operation_id: wide.operation_id }), 'human');
  assert.match(checkOnly.stdout, /Evaluated action: CHECK_USE/);
  assert.match(checkOnly.stdout, /Current operational authority at evaluation: PERMITTED/);
  assert.equal(JSON.parse(denied.stdout).commission_record.evaluated_action, 'PREPARE_DESIGN');
  assert.match(JSON.parse(denied.stdout).commission_record.blockers[0].reason, /source unavailable/);
  grant('writer', 'OBSERVE', 'mathematics');
  const disputed = testify(wide, 'DISPUTE').version;
  assert.equal(prepare(disputed).historical_references[0].disputed, true);
  const withheld = testify(disputed, 'WITHDRAW').version;
  assert.equal(prepare(withheld).historical_references.length, 0);
  assert.throws(() => changeRole(withheld, [addStudy]), /explicit widening/);
  assert.throws(() => changeRole(withheld, [{ ...addStudy, reference_id: 'alternative-name' }]), /explicit widening/);
  operate('sibling-use', 'another', []);
  const fork = parent => run('writer', 'FORK_COMMISSION', {
    lineage_id: 'another', operation_id: 'sibling-use', fork_from_version_id: parent.id
  });
  assert.throws(() => fork(wide), /current source testimony/);
  const child = fork(withheld).version;
  assert.throws(() => changeRole(child, [addStudy]), /explicit widening/);
  const otherSource = cases.n1.evidence;
  const unrelated = changeRole(child, [{ ...relation, reference_id: 'other', evidence_id: otherSource.id,
    scope: otherSource.scope }]).version;
  assert.equal(prepare(unrelated).historical_references[0].reference_id, 'other');
  assert.equal(run('writer', 'INSPECT_VERSION', { version_id: withheld.id }).version.relations.length, 0);
  assert.equal(run('observer', 'READ_ORIGINAL', { evidence_id: source.id }).evidence.byte_id, source.byte_id);

  grant('observer', 'RECORD_EFFORT', 'sibling');
  grant('observer', 'READ_EFFORT', 'sibling');
  for (const [kind, active_ms] of [['ACTIVE_REPAIR', 120000], ['WAITING', 450000], ['VOLUNTARY_CREATIVE', 75000]]) {
    run('observer', 'RECORD_REPAIR_EFFORT', { version_id: withheld.id, activity: 'CORRECT', kind, active_ms });
  }
  const effort = run('observer', 'INSPECT_REPAIR_EFFORT', { version_id: withheld.id }).entries;
  assert.deepEqual(effort.filter(entry => entry.kind === 'ACTIVE_REPAIR').map(entry => entry.duration_ms), [120000]);

  const competing = await Promise.all(['First proposed edit.', 'Second proposed edit.'].map(seed => auditConcurrent(
    make('writer', 'REVISE_COMMISSION', {
      lineage_id: 'sibling', expected_version_id: withheld.id, design: { ...withheld.design, seed }
    })
  )));
  assert.deepEqual(competing.map(item => item.status).sort(), [0, 1]);
  const [committed, stale] = competing.map(item => JSON.parse(item.stdout).commission_record)
    .sort((left, right) => left.status.localeCompare(right.status));
  assert.equal(committed.status, 'COMMITTED');
  const restored = testify(committed.version, 'WIDEN').version;
  assert.equal(prepare(restored).historical_references[0].sha256, source.byte_id);
  assert.equal(stale.status, 'STALE');
  assert.equal(stale.current_version_id, committed.version.id);

  grant('writer', 'OBSERVE', 'mathematics', false);
  assert.equal(cli('design', make('writer', 'PREPARE_DESIGN', { version_id: sibling.id })).status, 1);
});

test('DH-A03 shares typed action evaluation in native and ablation entry points', async () => {
  const fiberRows = [
    { condition: 'caller originated', support: ['ARRANGEMENT'] },
    { condition: 'conductor originated', support: ['ARRANGEMENT', 'ORIGINATION'] }
  ];
  const cases = [
    [{ action: 'ARRANGEMENT' }, undefined, 'PERMITTED', 'UNKNOWN'],
    [{ action: 'ORIGINATION' }, undefined, 'CONDITION_REQUIRED', 'UNKNOWN'],
    [{
      action: 'ORIGINATION', condition: 'caller originated',
      observations: [{ actor: 'observer', kind: 'ASSERTED', occurred: false }]
    }, undefined, 'REJECTED', 'DENIED'],
    [{ action: 'ORIGINATION', condition: 'conductor originated' }, undefined, 'PERMITTED', 'UNKNOWN'],
    [{ action: 'EXPORT' }, undefined, 'REJECTED', 'UNKNOWN'],
    [{ action: 'ARRANGEMENT' }, 'false', 'INVALID_ACTION_INPUT', 'INVALID'],
    [{ action: 'ARRANGEMENT', observations: [{ actor: 'observer', kind: 'ASSERTED', occurred: false }] },
      false, 'PERMITTED', 'DENIED'],
    [{ action: 'ARRANGEMENT', observations: [
      { actor: 'observer', kind: 'WITNESSED', occurred: true, evidence_id: 'original' },
      { actor: 'caller', kind: 'ASSERTED', occurred: false }
    ] }, true, 'PERMITTED', 'DISTINCT_EVENTS'],
    [{ action: 'ARRANGEMENT', observations: [
      { actor: 'reviewer', kind: 'GRANTED', occurred: true },
      { actor: 'writer', kind: 'ATTEMPTED', occurred: false }
    ] }, undefined, 'PERMITTED', 'DISTINCT_EVENTS'],
    [{ action: 'ARRANGEMENT', observations: [
      { actor: 'one', kind: 'WITNESSED', occurred: true, evidence_id: 'a' },
      { actor: 'two', kind: 'WITNESSED', occurred: false, evidence_id: 'b' }
    ] }, undefined, 'PERMITTED', 'DISPUTED']
  ];
  for (const [action_evaluation, attempts_unconditioned_action, disposition, occurrence] of cases) {
    const input = { fiberRows, action_evaluation, attempts_unconditioned_action };
    const ablation = executeSpecialistRole('FADT', input);
    const normalized = JSON.parse(JSON.stringify(input));
    const { machine_receipt: audit, human_receipt: human } = await runDollhouseSkillAudit({
      task_scope: 'SHARED_TYPED_ACTION_TEST', evidence_class: 'SYNTHETIC_TEST_FIXTURE',
      roles: ['FADT', 'ORCHESTRATOR'], domain_inputs: { FADT: normalized }
    }, { repoRoot: cwd });
    assert.equal(ablation.action_evaluation.disposition, disposition);
    assert.equal(ablation.action_evaluation.occurrence, occurrence);
    assert.equal(audit.orchestrator.decision, ablation.verdict);
    assert.deepEqual(audit.specialist_findings[0].extensions.action_evaluation, ablation.action_evaluation);
    assert.ok(human.includes(`${disposition}; occurrence: ${occurrence}`));
    assert.equal(runOrchestrationDecision(['FADT'], { FADT: normalized }).decision, ablation.verdict);
  }
});

test('RP-01 / RP-03 require exact-edition evidence and a reviewer examination', async t => {
  const { cases, run, operator, grant, examine, admit, store, make } = await setup(t);
  const { audition, repaired } = cases;
  assert.throws(() => run('investigator', 'SET_GRANT', { actor: 'reviewer', action: 'RULE', scope: audition.claim.id, enabled: false }),
    /Operator authority/);
  const otherKey = generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'pem' });
  assert.throws(() => run('investigator', 'REGISTER_ACTOR', { actor: 'alternate reviewer', public_key: otherKey }),
    /Operator authority/);
  const mislabeled = make('investigator', 'READ_ORIGINAL', { evidence_id: audition.evidence.id });
  assert.throws(() => store.transact({ ...mislabeled, command: { ...mislabeled.command, actor: 'reviewer' } }),
    /signature invalid/);
  assert.throws(() => admit('mathematics', 'different bytes', 'replacement text', 'audition'), /already binds different bytes/);
  const start = {
    claim_id: audition.claim.id, expected_decision_id: audition.ruling.id, ground: 'FRAMING',
    reason: 'Determine which passage governs'
  };
  const compare = { claim_id: audition.claim.id, evidence_id: repaired.evidence.id, kind: 'COMPARATIVE',
    reason: 'Compare its replacement with the same quantity in the prior edition' };
  assert.throws(() => run('observer', 'CHALLENGE', { ...start, evidence_ids: [repaired.evidence.id] }), /no admissibility relation/);
  assert.throws(() => run('investigator', 'LINK_EVIDENCE', compare), /independent evidence linker/);
  assert.throws(() => operator('LINK_EVIDENCE', {
    ...compare, kind: 'DERIVATIVE', original_evidence_id: audition.evidence.id
  }), /only serve as comparative evidence/);
  operator('LINK_EVIDENCE', compare);
  const { challenge } = run('observer', 'CHALLENGE', { ...start, evidence_ids: [repaired.evidence.id] });
  const current = {
    claim_id: audition.claim.id, expected_decision_id: audition.ruling.id, challenge_id: challenge.id,
    evidence_ids: [repaired.evidence.id], disposition: 'HELD', reason: 'Evaluate this edition'
  };
  const comparison = examine('reviewer', repaired.evidence).exam;
  assert.throws(() => run('reviewer', 'RULE', { ...current, examination_ids: [comparison.id] }), /exact edition/);
  const original = examine('reviewer', audition.evidence).exam;
  const complete = { ...current, evidence_ids: [audition.evidence.id, repaired.evidence.id] };
  assert.throws(() => run('reviewer', 'RULE', complete), /recorded evidence examination/);
  const observerExam = examine('observer', audition.evidence).exam;
  assert.throws(() => run('reviewer', 'RULE', { ...complete, examination_ids: [observerExam.id, comparison.id] }),
    /belong to the reviewer/);

  const reviewed = { ...complete, examination_ids: [original.id, comparison.id] };
  grant('reviewer', 'OBSERVE', 'mathematics', false);
  assert.throws(() => run('reviewer', 'READ_ORIGINAL', { evidence_id: audition.evidence.id }), /No active OBSERVE/);
  assert.throws(() => run('reviewer', 'RULE', reviewed), /No active OBSERVE/);
  assert.throws(() => run('reviewer', 'RULE', { ...reviewed, review_basis: 'HISTORICAL' }), /No active RULE_FROM_HISTORICAL/);
  grant('reviewer', 'RULE_FROM_HISTORICAL_EXAMINATION', audition.claim.id);
  const historical = run('reviewer', 'RULE', { ...reviewed, review_basis: 'HISTORICAL' }).ruling;
  assert.equal(historical.edition, 'audition');
  assert.equal(historical.review_basis, 'HISTORICAL');
  assert.deepEqual(historical.examination_ids, [original.id, comparison.id]);

  const derivative = admit('mathematics', 'transcription', 'The original source faithfully transcribed.');
  operator('LINK_EVIDENCE', { claim_id: repaired.claim.id, evidence_id: derivative.id, kind: 'DERIVATIVE',
    original_evidence_id: repaired.evidence.id, reason: 'Attested same-edition transcription' });
  const derivativeChallenge = run('observer', 'CHALLENGE', {
    claim_id: repaired.claim.id, expected_decision_id: repaired.ruling.id, ground: 'FRAMING',
    evidence_ids: [derivative.id], reason: 'Use the attested transcription'
  }).challenge;
  grant('reviewer', 'OBSERVE', 'mathematics');
  const derivativeRule = {
    claim_id: repaired.claim.id, expected_decision_id: repaired.ruling.id, challenge_id: derivativeChallenge.id,
    evidence_ids: [derivative.id], examination_ids: [examine('reviewer', derivative).exam.id],
    disposition: 'CLEARED', reason: 'The transcription attests the edited bound', review_basis: 'DERIVATIVE'
  };
  assert.throws(() => run('reviewer', 'RULE', derivativeRule), /No active RULE_FROM_DERIVATIVE/);
  grant('reviewer', 'RULE_FROM_DERIVATIVE', repaired.claim.id);
  assert.equal(run('reviewer', 'RULE', derivativeRule).ruling.review_basis, 'DERIVATIVE');
});

test('RP-02 and RP-04 scope new prerequisites and review revised applicability', async t => {
  const { cases, run, grant, operate, examine } = await setup(t);
  const { audition } = cases;
  operate('analysis', 'analysis', [[audition, 'SUBSTANTIATED']]);
  operate('unrelated', 'unrelated', []);
  const create = (id, seed) => run('writer', 'CREATE_COMMISSION', {
    lineage_id: id, operation_id: id, design: { seed, medium: 'SCHOLARLY' }
  }).version;
  const prior = create('analysis', 'Discuss the first mathematical claim');
  create('unrelated', 'Discuss cadence');
  const use = id => run('writer', 'CHECK_USE', { operation_id: id });
  const revise = (parent, changes) => run('writer', 'REVISE_COMMISSION', {
    lineage_id: 'analysis', expected_version_id: parent.id, ...changes
  }).version;
  assert.equal(use('analysis').status, 'PERMITTED');
  const priorUse = run('writer', 'PREPARE_DESIGN', { version_id: prior.id });
  const same = revise(prior, {});
  assert.notEqual(same.id, prior.id);
  assert.equal(use('analysis').status, 'PERMITTED');
  const changed = revise(same, { design: { ...same.design, seed: 'Change the quantity under analysis' } });
  const held = use('analysis');
  assert.equal(held.status, 'HELD');
  assert.equal(held.blockers[0].ruling_applies, false);
  const staleDelivery = run('writer', 'MATERIALIZE', {
    version_id: prior.id, attempt_id: priorUse.attempt.id, locator: 'fixture',
    original_base64: Buffer.from('The original edition').toString('base64')
  });
  assert.equal(staleDelivery.status, 'STALE');
  assert.equal(run('writer', 'INSPECT_ATTEMPT', { attempt_id: priorUse.attempt.id }).delivered_edition, null);
  const carry = {
    operation_id: 'analysis', version_id: changed.id, from_version_id: same.id, claim_id: audition.claim.id,
    expected_decision_id: audition.ruling.id, reason: 'The first claim still governs the unchanged input evidence'
  };
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', carry), /No active BIND_OPERATION_CLAIM/);
  grant('reviewer', 'BIND_OPERATION_CLAIM', 'analysis');
  assert.equal(run('reviewer', 'ATTEST_RULING_APPLICABILITY', carry).status, 'COMMITTED');
  assert.equal(use('analysis').status, 'PERMITTED');

  const opened = run('observer', 'OPEN_CLAIM', {
    edition: 'audition', jurisdiction: 'mathematics', category: 'applicability', investigator: 'investigator',
    proposition: 'A prerequisite requires a separate mathematical finding.',
    ground: 'CATEGORY', evidence_ids: [audition.evidence.id], reason: 'A newly recognized condition'
  });
  grant('reviewer', 'RULE', opened.claim.id);
  const ruling = run('reviewer', 'RULE', {
    claim_id: opened.claim.id, challenge_id: opened.challenge.id, evidence_ids: [audition.evidence.id],
    examination_ids: [examine('reviewer', audition.evidence).exam.id], disposition: 'HELD', reason: 'Separate finding pending'
  }).ruling;
  const placement = {
    operation_id: 'analysis', version_id: changed.id, claim_id: opened.claim.id, accepted: ['SUBSTANTIATED'],
    expected_decision_id: ruling.id, reason: 'This operation relies on the newly identified condition'
  };
  assert.throws(() => run('investigator', 'BIND_OPERATION_CLAIM', placement), /Independent operational authorization/);
  assert.equal(run('reviewer', 'BIND_OPERATION_CLAIM', placement).status, 'COMMITTED');
  assert.equal(use('analysis').status, 'HELD');
  assert.deepEqual(use('analysis').blockers.map(item => item.claim_id), [opened.claim.id]);
  assert.equal(use('unrelated').status, 'PERMITTED');
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', { ...carry, version_id: same.id, from_version_id: prior.id }),
    /current operation version/);
  const reexamined = revise(changed, { design: { ...changed.design, seed: 'Another material revision' } });
  assert.equal(use('analysis').version_id, reexamined.id);
  assert.equal(use('analysis').status, 'HELD');
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', {
    ...carry, version_id: reexamined.id, from_version_id: null
  }), /issued after this version/);
  const challenge = run('observer', 'CHALLENGE', {
    claim_id: audition.claim.id, expected_decision_id: audition.ruling.id, ground: 'INTERPRETATION',
    evidence_ids: [audition.evidence.id], reason: 'Reassess after material revision'
  }).challenge;
  const renewed = run('reviewer', 'RULE', {
    claim_id: audition.claim.id, expected_decision_id: audition.ruling.id, challenge_id: challenge.id,
    evidence_ids: [audition.evidence.id], examination_ids: [examine('reviewer', audition.evidence).exam.id],
    disposition: 'SUBSTANTIATED', reason: 'Re-examined this scoped finding'
  }).ruling;
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', {
    ...carry, version_id: reexamined.id, from_version_id: null
  }), /current scoped ruling/);
  run('reviewer', 'ATTEST_RULING_APPLICABILITY', {
    ...carry, version_id: reexamined.id, from_version_id: null, expected_decision_id: renewed.id
  });
  assert.equal(use('analysis').decisions.find(item => item.claim_id === audition.claim.id).permits, true);
  assert.equal(use('analysis').status, 'HELD');
});

test('RP-05 separates historical receipts and pins reviewed materialization bytes', async t => {
  const { run, make, operate, cli, store, grant, admit } = await setup(t);
  const text = 'Exactly the reviewed artifact bytes.';
  admit('mathematics', 'approved material', text, 'approved');
  operate('delivery', 'delivery', [], 'approved');
  const version = run('writer', 'CREATE_COMMISSION', {
    lineage_id: 'delivery', operation_id: 'delivery', design: { seed: 'Deliver the reviewed version', medium: 'SCHOLARLY' }
  }).version;
  const prepared = safeParse(cli('design', make('writer', 'PREPARE_DESIGN', { version_id: version.id })));
  const delivery = { version_id: version.id, attempt_id: prepared.commission_record.execution_attempt_id, locator: 'fixture' };
  const materialize = original => make('writer', 'MATERIALIZE', {
    ...delivery, original_base64: Buffer.from(original).toString('base64')
  });
  assert.throws(() => store.transact(materialize(text + ' Changed after review.')), /bound edition/);
  const signedDelivery = materialize(text);
  const committed = safeParse(cli('design', signedDelivery)).commission_record;
  assert.equal(committed.status, 'COMMITTED');
  assert.equal(committed.authorizes_current_operation, false);
  grant('writer', 'USE', 'delivery', false);
  const replay = safeParse(cli('design', signedDelivery, 'json')).commission_record;
  assert.equal(replay.status, 'HISTORICAL_RECEIPT');
  assert.equal(replay.authorizes_current_operation, false);
  assert.equal(replay.historical_receipt.edition.id, committed.edition.id);
  const human = cli('design', signedDelivery, 'human');
  assert.equal(human.status, 0, human.stderr);
  assert.match(human.stdout, /Record status: HISTORICAL_RECEIPT/);
  assert.match(human.stdout, /Historical receipt status: COMMITTED/);
  assert.match(human.stdout, /Current operational authority: NONE/);
  assert.match(human.stdout, /Human closure: RESERVED/);
  assert.throws(() => run('writer', 'CHECK_USE', { operation_id: 'delivery' }), /No active USE/);
  assert.equal(run('writer', 'INSPECT_ATTEMPT', { attempt_id: delivery.attempt_id }).delivered_edition.id, committed.edition.id);
});

test('RP-06 transports dynamically bound prerequisites across unchanged dependencies', async t => {
  const { cases, store, make, run, grant, operate, examine } = await setup(t);
  const operationId = 'RP-06 continuity';
  const unrelated = 'RP-06 unrelated';
  operate(operationId, operationId, []);
  operate(unrelated, unrelated, []);
  const created = run('writer', 'CREATE_COMMISSION', {
    lineage_id: operationId, operation_id: operationId,
    design: { seed: 'Before the claim was bound', medium: 'SCHOLARLY' }
  }).version;
  const revise = (head, changes = {}) => run('writer', 'REVISE_COMMISSION', {
    lineage_id: operationId, expected_version_id: head.id, ...changes
  }).version;
  const bound = revise(created, { design: { ...created.design, seed: 'The examined dependency basis' } });
  const evidence = cases.repaired.evidence;
  const { claim, challenge } = run('observer', 'OPEN_CLAIM', {
    edition: 'repaired', jurisdiction: 'mathematics', category: 'validity', investigator: 'investigator',
    proposition: 'Independent claim introduced after the operation was registered',
    ground: 'CATEGORY', evidence_ids: [evidence.id], reason: 'This operation relies on the newly discovered finding'
  });
  grant('reviewer', 'RULE', claim.id);
  grant('reviewer', 'BIND_OPERATION_CLAIM', operationId);
  const decide = (disposition, supersedes = null) => {
    const review = supersedes ? run('observer', 'CHALLENGE', {
      claim_id: claim.id, expected_decision_id: supersedes.id, ground: 'INTERPRETATION',
      evidence_ids: [evidence.id], reason: 'Consider the current evidence'
    }).challenge : challenge;
    return run('reviewer', 'RULE', {
      claim_id: claim.id, expected_decision_id: supersedes?.id ?? null, challenge_id: review.id,
      evidence_ids: [evidence.id], examination_ids: [examine('reviewer', evidence).exam.id],
      disposition, reason: 'Edition-scoped continuity fixture'
    }).ruling;
  };
  let ruling = decide('HELD');
  const signedBinding = make('reviewer', 'BIND_OPERATION_CLAIM', {
    operation_id: operationId, version_id: bound.id, claim_id: claim.id,
    accepted: ['CLEARED', 'SUBSTANTIATED'], expected_decision_id: ruling.id, reason: 'Disposition governs this operation'
  });
  const binding = store.transact(signedBinding).applicability;
  const use = (id = operationId) => run('writer', 'CHECK_USE', { operation_id: id });
  let version = bound;
  for (const [disposition, status] of [
    ['HELD', 'HELD'], ['CLEARED', 'PERMITTED'], ['SUBSTANTIATED', 'PERMITTED'], ['HELD', 'HELD']
  ]) {
    if (ruling.disposition !== disposition) ruling = decide(disposition, ruling);
    const before = use();
    version = revise(version);
    assert.notEqual(version.id, before.version_id);
    assert.deepEqual(version.design, bound.design);
    assert.deepEqual(version.relations, bound.relations);
    const after = use();
    assert.equal(after.status, status);
    assert.equal(after.decisions[0].ruling_applies, true);
    assert.equal(after.decisions[0].decision_id, ruling.id);
    assert.equal(after.decisions[0].disposition, disposition);
    assert.equal(use(unrelated).status, 'PERMITTED');
  }

  ruling = decide('CLEARED', ruling);
  const prepared = run('writer', 'PREPARE_DESIGN', { version_id: version.id });
  const delivery = run('writer', 'MATERIALIZE', {
    version_id: version.id, attempt_id: prepared.attempt.id, locator: 'artifact',
    original_base64: Buffer.from('The delivered edition').toString('base64')
  });
  assert.equal(delivery.status, 'COMMITTED');

  const changed = revise(version, { design: { ...version.design, seed: 'Materially changed dependency' } });
  assert.equal(use().status, 'HELD');
  assert.equal(use().decisions[0].ruling_applies, false);
  const carry = {
    operation_id: operationId, claim_id: claim.id, version_id: changed.id,
    expected_decision_id: ruling.id, reason: 'Explicitly consider the changed basis'
  };
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', { ...carry, from_version_id: created.id }),
    /prior version where the ruling applied/);
  grant('reviewer', 'BIND_OPERATION_CLAIM', operationId, false);
  assert.throws(() => run('reviewer', 'ATTEST_RULING_APPLICABILITY', { ...carry, from_version_id: version.id }),
    /No active BIND_OPERATION_CLAIM/);
  grant('reviewer', 'BIND_OPERATION_CLAIM', operationId);
  assert.equal(run('reviewer', 'ATTEST_RULING_APPLICABILITY', { ...carry, from_version_id: version.id }).status, 'COMMITTED');
  assert.equal(use().status, 'PERMITTED');
  const superseding = decide('HELD', ruling);
  assert.equal(use().status, 'HELD');
  assert.equal(use().decisions[0].decision_id, superseding.id);
  assert.equal(use().decisions[0].ruling_applies, false);

  grant('writer', 'USE', operationId, false);
  assert.throws(() => use(), /No active USE/);
  assert.equal(use(unrelated).status, 'PERMITTED');
  const recovered = store.transact(signedBinding);
  assert.equal(recovered.authorizes_current_operation, false);
  assert.deepEqual(recovered.historical_receipt.applicability, binding);
  assert.deepEqual(run('writer', 'INSPECT_EDITION', { edition_id: delivery.edition.id }).edition, delivery.edition);
});

test('DH-A07 measures recorded realization with a fixed proposition and ignores administrative padding', () => {
  const before = { candidates: [{ id: 'a', formal_proposition: 'An exchange', governing_instrument: 'A',
    structural_mechanisms: ['return'], medium_consequence: 'pause' }], refractive_variant: { mutated_parameter: 'pace' },
    comparative_analysis: { shared_invariants: ['one exchange'] } };
  const after = structuredClone(before);
  Object.assign(after.candidates[0], { governing_instrument: 'B', structural_mechanisms: ['repeat'], medium_consequence: 'reprise' });
  after.refractive_variant.mutated_parameter = 'voice';
  const compared = compareDollhouseCommissionMeaning(before, after);
  assert.deepEqual(compared.changes.map(x => x.field), ['structural_mechanisms', 'governing_instruments', 'medium_consequences', 'mutation']);
  assert.equal(compared.equivalence, 'WITHIN_RECORDED_COORDINATES_ONLY');
  assert.deepEqual(compareDollhouseCommissionMeaning(before, { ...before, padding: ' ' }).changes, []);
});
