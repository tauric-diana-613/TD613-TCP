import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RECONSTRUCTION_TARGETS,
  OBSERVATION_STATES,
  WESTERN_HORIZON_CONSTITUTION,
  canonicalizeLabJson,
  createSaltedCommitment,
  verifySaltedCommitment,
  createExtendedEpistemicWorld,
  observeField,
  createExperimentalCustodySession,
  verifyNonRetroactiveLedger,
  runIsolationLeakageAudit,
} from '../app/engine/reconstruction-lab/types-and-custody.js';

test('Gate B: Salted cryptographic commitments reject unsalted/short salts and distinguish identical low-entropy payloads', async () => {
  const c1 = await createSaltedCommitment({ payload: { coin: 'HEADS' } });
  const c2 = await createSaltedCommitment({ payload: { coin: 'HEADS' } });
  assert.notEqual(c1.publicCommitment.digest, c2.publicCommitment.digest);
  assert.equal(c1.publicCommitment.salt_bits, 256);

  const ok = await verifySaltedCommitment(c1.publicCommitment, { coin: 'HEADS' }, c1.openingSecret.saltHex);
  assert.equal(ok.valid, true);
  const badPayload = await verifySaltedCommitment(c1.publicCommitment, { coin: 'TAILS' }, c1.openingSecret.saltHex);
  assert.equal(badPayload.valid, false);
  const badSalt = await verifySaltedCommitment(c1.publicCommitment, { coin: 'HEADS' }, 'a'.repeat(64));
  assert.equal(badSalt.valid, false);

  await assert.rejects(
    () => createSaltedCommitment({ payload: { coin: 'HEADS' }, saltHex: '1234' }),
    /COMMITMENT_SALT_INVALID/,
  );
});

test('Gate B: Formal epistemic object model enforces lawful jurisdiction, 9 targets, and non-fabricated observation states', () => {
  assert.equal(RECONSTRUCTION_TARGETS.length, 9);
  assert.throws(
    () => createExtendedEpistemicWorld({
      worldId: 'unlawful-1',
      inputContent: 'x',
      inputForm: 'x',
      output: 'y',
      authorshipLabel: 'anon',
      mechanismId: 'm',
      lawfulJurisdiction: 'UNDISCLOSED_THIRD_PARTY',
    }),
    /UNLAWFUL_EXPERIMENTAL_JURISDICTION/,
  );
  assert.throws(
    () => observeField(OBSERVATION_STATES.MISSING, 'fabricated_value'),
    /NON_OBSERVED_FIELD_MUST_NOT_CARRY_FABRICATED_VALUE/,
  );
  assert.equal(observeField(OBSERVATION_STATES.WITHHELD, null).state, 'WITHHELD');
  assert.throws(() => canonicalizeLabJson({ bad: NaN }), /CANONICAL_JSON_NON_FINITE_NUMBER/);
  assert.throws(() => canonicalizeLabJson({ bad: Infinity }), /CANONICAL_JSON_NON_FINITE_NUMBER/);
});

test('Gate B: Isolation and leakage firewall blocks all 6 disclosure traps fail-closed', async () => {
  const audit = await runIsolationLeakageAudit();
  assert.equal(audit.passed, true, JSON.stringify(audit.checks));
  assert.equal(audit.passed_count, 6);
  assert.equal(audit.total_count, 6);
});

test('Gate B & Western Horizon: Non-retroactive ledger catches retroactive prefix mutation and keeps Golden Egg UNEARNED', async () => {
  assert.equal(WESTERN_HORIZON_CONSTITUTION.golden_egg_status, 'UNEARNED');
  assert.equal(WESTERN_HORIZON_CONSTITUTION.reopen_western_horizon_authority, false);
  assert.equal(WESTERN_HORIZON_CONSTITUTION.empirical_exteriority_credit, 0);

  let tick = 0;
  const session = createExperimentalCustodySession({
    challengeId: 'custody-nonretro-01',
    clock: () => new Date(Date.UTC(2026, 11, 13, 10, 0, tick += 1)).toISOString(),
  });
  const world = createExtendedEpistemicWorld({
    worldId: 'w-nonretro',
    inputContent: 'P1',
    inputForm: 'Exact form P1',
    output: 'Observed Y1',
    authorshipLabel: 'AUTH_X',
    mechanismId: 'M1',
  });
  session.author.supplyArtifact(world, { canaries: ['AUTH_X'] });
  await session.custodian.commitChallenge({
    targetProperty: 'input_content',
    experimentalParameters: { p: 1 },
    permittedEvidenceManifest: ['Y'],
    evaluationMethodology: 'exact',
    preregisteredThresholds: {},
  });
  const snapBefore = session.inspectState().ledger;
  await session.apertureController.admitObservation((w) => ({ Y: w.Y }));
  const snapAfter = session.inspectState().ledger;

  const validAudit = verifyNonRetroactiveLedger(snapAfter, snapBefore);
  assert.equal(validAudit.non_retroactive_integrity_valid, true);

  // Retroactively alter historical event_type in entry 0 -> MUST fail non-retroactivity!
  const tampered = snapAfter.map((row, idx) => (idx === 0 ? { ...row, event_type: 'RETROACTIVE_FORGERY' } : row));
  const invalidAudit = verifyNonRetroactiveLedger(tampered, snapBefore);
  assert.equal(invalidAudit.non_retroactive_integrity_valid, false);
});
