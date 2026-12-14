import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  RECONSTRUCTION_LAB_VERSION,
  OPERATION_CLASSES,
  TRUST_BOUNDARY_ASSESSMENT,
  buildDualDigestEnvelope,
  verifyDualDigestEnvelope,
  createAuthenticatedParticipantIdentity,
  signCanonicalPayload,
  verifyCanonicalSignature,
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  SALON_PACKET_SCHEMA,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  extractPortableObservationPacket,
  commitSalonSubmissionDigest,
  discloseSalonSubmission,
  commitSalonReconstruction,
  revealSalonGroundTruth,
  revealSalonParameters,
  scoreSalonChallenge,
  transitionSalonTerminal,
  validateSalonPacketStructure,
  verifySalonPacketIntegrity,
  importSalonPacketJson,
  importAndVerifySalonPacketJson,
  auditSalonBlindEligibility,
  exportSalonPacketJson,
  runHybridPhilologicalReconstructor,
  runFullQualificationSuite,
  DEFAULT_CALIBRATION_CORPUS,
} from '../app/engine/reconstruction-lab/index.js';

test('V2.1 Custody Ledger & Reconciled Defect Register preserve history without erasure', () => {
  const ledger = JSON.parse(
    fs.readFileSync('docs/research/wild-field/reconstruction-lab/CUSTODY_CONTINUATION_LEDGER.json', 'utf8'),
  );
  assert.equal(ledger.ancestry_chain.historical_v2_witness_commit, '97d6caefa65f0b35323cb43e1013c20ed20559de');
  assert.equal(ledger.ancestry_chain.prerequisite_base_commit, '80adcb47501396d13c90316198c1e9d36cf73192');
  const seq3 = ledger.append_only_events.find((e) => e.seq === 3);
  const seq5 = ledger.append_only_events.find((e) => e.seq === 5);
  assert.ok(seq3 && seq3.event === 'AUTHORIZED_WORKSPACE_IMPORT_AND_SHA_OBSERVATION');
  assert.equal(seq3.operator_supplied_outer_sha256_at_import_time, null);
  assert.ok(seq5 && seq5.event === 'RETROSPECTIVE_OPERATOR_OUTER_SHA256_CONFIRMATION');
  assert.equal(
    seq5.independently_recalculated_outer_archive_sha256,
    'a1b909ab3be7bd25e168eef248eea8f40d55ad8b22a9c84c4d46d8e51aae90b3',
  );

  const register = JSON.parse(
    fs.readFileSync('docs/research/wild-field/reconstruction-lab/RECONCILED_DEFECT_REGISTER_V2_1.json', 'utf8'),
  );
  const ids = new Set(register.defects.map((d) => d.id));
  for (const required of ['DEF-01', 'DEF-02', 'DEF-03', 'DEF-04', 'DEF-05', 'DEF-06', 'DEF-07A', 'DEF-07B', 'DEF-08', 'DEF-09', 'DEF-10', 'DEF-11', 'DEF-12', 'DEF-13', 'DEF-14']) {
    assert.ok(ids.has(required), `Missing reconciled defect ID ${required}`);
  }
  assert.equal(Object.keys(OPERATION_CLASSES).length, 9);
  assert.equal(TRUST_BOUNDARY_ASSESSMENT.levels.length, 3);
});

test('DEF-01: Dual-digest envelope yields deterministic canonical_scientific_sha256 while preserving temporal execution_receipt_sha256', async () => {
  const env1 = await buildDualDigestEnvelope({
    specificationVersion: 'test.spec/v1',
    scientificContent: { score: 0.75, trials: 12 },
    executionMetadata: { elapsed_ms: 14, executed_at_utc: '2026-12-13T18:00:00.000Z' },
  });
  const env2 = await buildDualDigestEnvelope({
    specificationVersion: 'test.spec/v1',
    scientificContent: { score: 0.75, trials: 12 },
    executionMetadata: { elapsed_ms: 42, executed_at_utc: '2026-12-13T18:05:00.000Z' },
  });
  assert.equal(env1.canonical_scientific_sha256, env2.canonical_scientific_sha256);
  assert.notEqual(env1.execution_receipt_sha256, env2.execution_receipt_sha256);
  assert.equal((await verifyDualDigestEnvelope(env1)).valid, true);
  assert.equal((await verifyDualDigestEnvelope(env2)).valid, true);

  // Tampering scientific content breaks canonical digest
  const tampered = { ...env1, scientific_content: { score: 1.0, trials: 12 } };
  const verifyTampered = await verifyDualDigestEnvelope(tampered);
  assert.equal(verifyTampered.valid, false);
  assert.equal(verifyTampered.canonical_valid, false);

  // Full qualification suite preserves elapsed_ms AND achieves bit-identical canonical_scientific_sha256
  const r1 = await runFullQualificationSuite({ seed: 6132026 });
  await new Promise((res) => setTimeout(res, 15));
  const r2 = await runFullQualificationSuite({ seed: 6132026 });
  assert.equal(r1.canonical_scientific_sha256, r2.canonical_scientific_sha256);
  assert.notEqual(r1.execution_receipt_sha256, r2.execution_receipt_sha256);
  assert.equal(typeof r1.elapsed_ms, 'number');
  assert.equal(typeof r1.dromological_curve.points[0].elapsed_ms, 'number');
  assert.equal((await verifyDualDigestEnvelope(r1.dual_digest_envelope)).valid, true);
});

test('DEF-04 & DEF-06: Rejects forged ARCHIVED packet, malformed/reordered/duplicated histories, tampered digests, leaked secrets, and DEMO blind credit', async () => {
  // Exact forged ARCHIVED counterexample from V2 audit
  const forgedArchived = {
    schema: SALON_PACKET_SCHEMA,
    challenge_id: 'FORGED-01',
    state: 'ARCHIVED',
    initial_estate: 'FRESH_COLLABORATOR',
    current_estate: 'FRESH_COLLABORATOR',
    blind_evidence_exhausted: false,
    commitments: {},
    history: [],
  };
  const forgedJson = JSON.stringify(forgedArchived);
  assert.throws(() => importSalonPacketJson(forgedJson), /SALON_PACKET_INTEGRITY_FAILED/);
  const forgedVerify = await importAndVerifySalonPacketJson(forgedJson, { requireArchived: true });
  assert.equal(forgedVerify.valid, false);
  assert.ok(forgedVerify.verification.errors.length >= 4);
  assert.equal(auditSalonBlindEligibility(forgedArchived).eligible_as_independent_blind_evidence, false);

  // CLI verify-packet MUST exit non-zero on forged packet!
  const tmpForged = path.join(os.tmpdir(), `forged-salon-${Date.now()}.json`);
  fs.writeFileSync(tmpForged, forgedJson, 'utf8');
  let cliExitNonZero = false;
  try {
    execFileSync(process.execPath, ['scripts/run-reconstruction-lab-salon-cli.mjs', 'verify-packet', tmpForged, '--require-archived'], {
      stdio: 'pipe',
    });
  } catch (err) {
    cliExitNonZero = err.status === 1;
  } finally {
    fs.rmSync(tmpForged, { force: true });
  }
  assert.equal(cliExitNonZero, true);

  // DEMO_SYNTHETIC_WALKTHROUGH is permanently disqualified from blind credit even before revelation (DEF-06)
  const demoDraft = createSalonChallengeDraft({
    challengeId: 'DEMO-CHECK-01',
    estate: EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
    authorCollaborator: 'Tawanna',
    targetProperty: 'input_content',
  });
  assert.equal(demoDraft.is_demonstration_only, true);
  assert.equal(demoDraft.blind_evidence_exhausted, true);
  const demoElig = auditSalonBlindEligibility(demoDraft);
  assert.equal(demoElig.eligible_as_independent_blind_evidence, false);
  assert.ok(demoElig.ineligible_reasons.includes('INITIAL_ESTATE_IS_DEMO_SYNTHETIC_WALKTHROUGH'));

  // Malformed history: duplicated seq & illegal jump DRAFT -> ARCHIVED
  const badHistory = {
    ...demoDraft,
    state: 'ARCHIVED',
    history: [
      { seq: 1, state: 'DRAFT', timestamp_utc: '2026-12-13T00:00:00Z', note: 'init' },
      { seq: 1, state: 'ARCHIVED', timestamp_utc: '2026-12-13T00:00:01Z', note: 'skip' },
    ],
  };
  const badCheck = validateSalonPacketStructure(badHistory, { requireArchived: true });
  assert.equal(badCheck.valid, false);
  assert.ok(badCheck.errors.some((e) => e.includes('NON_MONOTONIC_OR_DUPLICATE_HISTORY_SEQ')));
  assert.ok(badCheck.errors.some((e) => e.includes('ILLEGAL_HISTORY_TRANSITION')));

  // Leaked confidential secret embedded inside portable packet MUST be rejected!
  const leaked = { ...demoDraft, custodianOpeningSecret: { saltHex: 'a'.repeat(64) } };
  const leakCheck = validateSalonPacketStructure(leaked);
  assert.equal(leakCheck.valid, false);
  assert.ok(leakCheck.errors.includes('CONFIDENTIAL_CUSTODIAN_SECRET_LEAKED_INTO_PORTABLE_PACKET'));
});

test('DEF-05 & DEF-10: Parameters opening secret, two-phase blind submission, ECDSA P-256 signatures, and tampered-digest rejection', async () => {
  const tawannaId = await createAuthenticatedParticipantIdentity('Tawanna');
  const atillaId = await createAuthenticatedParticipantIdentity('Atilla');
  const omalleyId = await createAuthenticatedParticipantIdentity("O'Malley");
  const rogueId = await createAuthenticatedParticipantIdentity('Rogue');

  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-V21-TWOPHASE-01',
    estate: EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR,
    authorCollaborator: 'Tawanna',
    custodianCollaborator: 'Tawanna',
    targetProperty: 'input_content',
    externalWitnessAnchor: 'git:97d6caefa65f0b35323cb43e1013c20ed20559de',
  });
  const {
    packet: committed,
    custodianOpeningSecret,
    parametersOpeningSecret,
    custodianLocalVaultEnvelope,
  } = await commitSalonChallenge(draft, {
    groundTruthPayload: { source_id: DEFAULT_CALIBRATION_CORPUS[0].id },
    experimentalParameters: { pool_size: 4, protocol: 'two-phase-v21' },
    permittedEvidenceManifest: ['transformed_text_only'],
    custodianPrivateKeyJwk: tawannaId.privateKeyLocalOnly.private_key_jwk,
  });

  // Both secrets exist in custodian local vault, NOT on portable packet
  assert.equal(typeof custodianOpeningSecret.saltHex, 'string');
  assert.equal(typeof parametersOpeningSecret.saltHex, 'string');
  assert.equal(custodianLocalVaultEnvelope.parameters_opening_secret.saltHex, parametersOpeningSecret.saltHex);
  assert.equal(committed.custodianOpeningSecret, undefined);
  assert.equal(committed.parametersOpeningSecret, undefined);

  const admitted = await admitSalonObservation(committed, {
    apertureController: 'Atilla',
    observationZ: { transformed_text: DEFAULT_CALIBRATION_CORPUS[0].text },
    aperturePrivateKeyJwk: atillaId.privateKeyLocalOnly.private_key_jwk,
  });

  // Portable observation carries zero custodian secrets
  const portable = extractPortableObservationPacket(admitted);
  assert.equal(portable.challenge_id, 'SALON-V21-TWOPHASE-01');
  assert.equal(JSON.stringify(portable).includes(custodianOpeningSecret.saltHex), false);

  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const recOMalley = await runHybridPhilologicalReconstructor({
    observedText: portable.admitted_packet.observation_Z.transformed_text,
    candidatePool: pool,
    targetProperty: 'input_content',
  });

  // Phase 1: Seal submission digest only
  const { packet: sealedSub, submissionOpeningSecret } = await commitSalonSubmissionDigest(admitted, {
    collaboratorId: "O'Malley",
    methodologyDescriptor: 'hybrid-philological-anchor',
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt: recOMalley,
    operatorPrivateKeyJwk: omalleyId.privateKeyLocalOnly.private_key_jwk,
  });

  // Reveal MUST fail while two-phase submission remains undisclosed!
  await assert.rejects(
    () => revealSalonGroundTruth(sealedSub, {
      groundTruthPayload: { source_id: DEFAULT_CALIBRATION_CORPUS[0].id },
      saltHex: custodianOpeningSecret.saltHex,
    }),
    /CANNOT_REVEAL_WITH_UNDISCLOSED_SUBMISSIONS/,
  );

  // Tampered disclosure MUST fail opening verification!
  await assert.rejects(
    () => discloseSalonSubmission(sealedSub, {
      collaboratorId: "O'Malley",
      candidateReceipt: { ...recOMalley, candidate_reconstruction: 'FORGED_ID' },
      saltHex: submissionOpeningSecret.saltHex,
    }),
    /SALON_SUBMISSION_OPENING_FAILED/,
  );

  // Phase 2: Honest disclosure succeeds
  const disclosed = await discloseSalonSubmission(sealedSub, {
    collaboratorId: "O'Malley",
    candidateReceipt: recOMalley,
    saltHex: submissionOpeningSecret.saltHex,
  });

  // Reveal ground truth, then independently verify parameters opening
  const revealed = await revealSalonGroundTruth(disclosed, {
    groundTruthPayload: { source_id: DEFAULT_CALIBRATION_CORPUS[0].id },
    saltHex: custodianOpeningSecret.saltHex,
  });
  const withParams = await revealSalonParameters(revealed, {
    parametersPayload: custodianLocalVaultEnvelope.parameters_payload,
    parametersSaltHex: parametersOpeningSecret.saltHex,
  });
  assert.equal(withParams.revealed_parameters.verification.valid, true);

  const scored = scoreSalonChallenge(withParams, {
    evaluatorId: 'Tawanna',
    scorerFn: ({ groundTruth, submission }) => ({
      matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
    }),
  });
  const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Verified complete.');

  // Full cryptographic verification with trusted public keys + both salts
  const trustedKeys = {
    Tawanna: tawannaId.publicIdentity.public_key_jwk,
    Atilla: atillaId.publicIdentity.public_key_jwk,
    "O'Malley": omalleyId.publicIdentity.public_key_jwk,
  };
  const verified = await verifySalonPacketIntegrity(archived, {
    groundTruthSaltHex: custodianOpeningSecret.saltHex,
    parametersSaltHex: parametersOpeningSecret.saltHex,
    requireArchived: true,
    trustedPublicKeys: trustedKeys,
  });
  assert.equal(verified.valid, true, JSON.stringify(verified.errors));
  assert.equal(verified.verified_signers.length, 3);
  assert.ok(verified.cryptographic_checks_passed >= 6);

  // Wrong public key MUST fail signature verification
  const wrongKeyVerify = await verifySalonPacketIntegrity(archived, {
    trustedPublicKeys: { ...trustedKeys, Tawanna: rogueId.publicIdentity.public_key_jwk },
  });
  assert.equal(wrongKeyVerify.valid, false);
  assert.ok(wrongKeyVerify.errors.some((e) => e.includes('AUTHENTICATED_SIGNATURE_INVALID:Tawanna')));

  // Tampered admitted observation payload MUST fail digest verification
  const tamperedObs = JSON.parse(exportSalonPacketJson(archived));
  tamperedObs.admitted_packet.observation_Z.transformed_text = 'TAMPERED_OBSERVATION';
  const tamperedCheck = await verifySalonPacketIntegrity(tamperedObs);
  assert.equal(tamperedCheck.valid, false);
  assert.ok(tamperedCheck.errors.some((e) => e.includes('ADMITTED_OBSERVATION_DIGEST_MISMATCH')));

  // Direct signature helper roundtrip check
  const directSig = await signCanonicalPayload({
    privateKeyJwk: tawannaId.privateKeyLocalOnly.private_key_jwk,
    participantId: 'Tawanna',
    domain: 'TEST:DOMAIN',
    payload: { a: 1 },
  });
  const directOk = await verifyCanonicalSignature({
    publicKeyJwk: tawannaId.publicIdentity.public_key_jwk,
    signatureEnvelope: directSig,
    payload: { a: 1 },
  });
  assert.equal(directOk.valid, true);
});

test('DEF-10: OS subprocess isolated operator worker runs cleanly with scrubbed env and blocks leaked secrets', () => {
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const payload = JSON.stringify({
    solver: 'hybrid-philological-anchor',
    target_property: 'input_content',
    observed_text: DEFAULT_CALIBRATION_CORPUS[1].text,
    candidate_pool: pool,
  });

  // Clean scrubbed subprocess execution
  const outRaw = execFileSync(process.execPath, ['scripts/run-reconstruction-lab-isolated-operator.mjs'], {
    input: payload,
    encoding: 'utf8',
    env: { PATH: process.env.PATH || '' },
  });
  const parsed = JSON.parse(outRaw);
  assert.equal(parsed.isolation_level, 'L2_OS_SUBPROCESS_ISOLATION');
  assert.equal(parsed.env_scrubbed_verified, true);
  assert.equal(parsed.input_leak_scan_clean, true);
  assert.notEqual(parsed.worker_pid, process.pid);
  assert.equal(parsed.receipt.candidate_reconstruction, DEFAULT_CALIBRATION_CORPUS[1].id);

  // Contaminated env var MUST be rejected fail-closed!
  assert.throws(() => {
    execFileSync(process.execPath, ['scripts/run-reconstruction-lab-isolated-operator.mjs'], {
      input: payload,
      encoding: 'utf8',
      stdio: 'pipe',
      env: { PATH: process.env.PATH || '', GROUND_TRUTH_SECRET: 'LEAK' },
    });
  });

  // Input payload containing forbidden ground_truth key MUST be rejected fail-closed!
  assert.throws(() => {
    execFileSync(process.execPath, ['scripts/run-reconstruction-lab-isolated-operator.mjs'], {
      input: JSON.stringify({ ...JSON.parse(payload), ground_truth: 'SECRET' }),
      encoding: 'utf8',
      stdio: 'pipe',
      env: { PATH: process.env.PATH || '' },
    });
  });
});
