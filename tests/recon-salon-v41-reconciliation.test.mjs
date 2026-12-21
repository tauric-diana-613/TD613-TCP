import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

import {
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';
import {
  EXTENDED_PROFILE_IDS,
  computeCreate2Address,
  encryptLocalVaultDocument,
  verifyLiveOperatorCryptoVectors,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  APPROVAL_MILESTONE_STAGES,
  EVIDENCE_CLASSES,
  buildApprovalMilestoneRecord,
  classifyApprovalReceipt,
  parseExactUint256BaseUnits,
  synthesizePuzzleFindings,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import {
  generateAndVerifyProofCertificates,
  rankDiscoveryCandidates,
  runClassificationReplayStabilityAudit,
  runEpistemicCountermodelSuite,
  runMutationTestingAssay,
  runProtectiveDualityCountermodels,
  verifyProofCertificateIndependently,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';
import { APERTURE_V32_REPLAY_STABILITY } from '../app/engine/aperture-v32-typed-epistemic-deficit.js';

const ROOT = process.cwd();
const TEST_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

function resolvePythonBin() {
  const winCandidate = path.join(os.homedir(), '.local', 'bin', 'python3.12.exe');
  if (process.platform === 'win32' && fs.existsSync(winCandidate)) return winCandidate;
  for (const bin of ['python3.12', 'python3']) {
    const res = spawnSync(bin, ['--version'], { encoding: 'utf8' });
    if (res.status === 0 && /Python 3\./i.test(`${res.stdout}${res.stderr}`)) return bin;
  }
  return null;
}

test('RPB-1, RPB-2 & RPB-12: Native local Python host clean-dir startup, auth, 401/429, CSRF, Origin, occupied/invalid/missing errors, zero secret leak, zero pycache', async () => {
  const pyBin = resolvePythonBin();
  assert.ok(pyBin, 'Python 3.10+ interpreter must be available for native local-host qualification');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-v41-pyhost-'));
  const htmlPath = path.join(tmpDir, THOMA_STANDALONE_DEFAULT_FILENAME);
  const pyHostPath = path.join(tmpDir, 'td613_recon_salon_local_host.py');
  fs.writeFileSync(htmlPath, `<!doctype html><html><head><title>THOMA ${THOMA_RELEASE_VERSION}</title></head><body>OK_V41</body></html>`, 'utf8');
  fs.copyFileSync(path.join(ROOT, 'native', 'house-secret-boundary', 'local-host-template.py'), pyHostPath);

  const syntheticSecret = 'td613-synth-rpb2-secret-7731';
  const env = {
    ...process.env,
    PYTHONDONTWRITEBYTECODE: '1',
    TD613_RECON_SALON_ACCESS_SECRET: syntheticSecret,
  };

  let proc = null;
  try {
    // 1. Missing HTML produces actionable non-zero error naming Recon_Salon_Standalone_Local_V4.1.html, zero Python traceback
    const missRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', path.join(tmpDir, 'MISSING.html'), '--port', '0'], { encoding: 'utf8', env });
    assert.equal(missRes.status, 1);
    assert.match(missRes.stderr, /Recon_Salon_Standalone_Local_V4\.1\.html/);
    assert.doesNotMatch(missRes.stderr, /Traceback/);

    // 2. Invalid port produces actionable exit code 2, zero traceback
    const badPortRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', '70000'], { encoding: 'utf8', env });
    assert.equal(badPortRes.status, 2);
    assert.doesNotMatch(badPortRes.stderr, /Traceback/);

    // 3. Invalid env port produces actionable exit code 2, zero traceback
    const badEnvPort = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath], {
      encoding: 'utf8',
      env: { ...env, TD613_RECON_LOCAL_PORT: 'not-a-port' },
    });
    assert.equal(badEnvPort.status, 2);
    assert.doesNotMatch(badEnvPort.stderr, /Traceback/);

    // 4. Clean startup on loopback ephemeral port
    proc = spawn(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', '0'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
    proc.stderr.on('data', (d) => { stderr += d.toString('utf8'); });

    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Host startup timeout: ${stdout} ${stderr}`)), 10000);
      const check = () => {
        const m = stdout.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
        if (m) { clearTimeout(timer); resolve(Number(m[1])); }
      };
      proc.stdout.on('data', check);
      proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Exited early (${code}): ${stderr}`)); });
    });

    const base = `http://127.0.0.1:${port}`;

    // Occupied port while primary server is running -> exit code 3, actionable message, zero traceback
    const occRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', String(port)], { encoding: 'utf8', env, timeout: 8000 });
    assert.equal(occRes.status, 3);
    assert.doesNotMatch(occRes.stderr, /Traceback/);
    assert.match(occRes.stderr, /--port/i);

    // Unauthenticated GET / renders login membrane (not standalone body) with Cache-Control: no-store
    const gateResp = await fetch(`${base}/`);
    assert.equal(gateResp.status, 200);
    assert.match(gateResp.headers.get('cache-control') || '', /no-store/i);
    const gateHtml = await gateResp.text();
    assert.match(gateHtml, /Unlock Recon Salon Localhost/);
    assert.doesNotMatch(gateHtml, /OK_V41/);

    // Protected RPC proxy rejects unauthenticated calls with 401
    const unauthRpc = await fetch(`${base}/local-api/public-rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ url: 'https://ethereum-rpc.publicnode.com' }),
    });
    assert.equal(unauthRpc.status, 401);

    // Foreign Origin rejected with 403
    const foreignOrigin = await fetch(`${base}/local-api/status`, {
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(foreignOrigin.status, 403);

    // Wrong credentials -> 401; 5 failures -> 429 rate limit
    // First do valid login BEFORE burning rate limit, then verify logout, then test 401->429
    const bad1 = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: 'secret=wrong-secret-1',
      redirect: 'manual',
    });
    assert.equal(bad1.status, 401);

    const goodLogin = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: `secret=${encodeURIComponent(syntheticSecret)}`,
      redirect: 'manual',
    });
    assert.equal(goodLogin.status, 303);
    const setCookie = goodLogin.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Strict/i);
    const cookieHeader = setCookie.split(';')[0];

    const statusResp = await fetch(`${base}/local-api/status`, { headers: { Cookie: cookieHeader } });
    assert.equal(statusResp.status, 200);
    const statusJson = await statusResp.json();
    assert.equal(statusJson.authenticated, true);
    assert.ok(statusJson.csrf_token && statusJson.csrf_token.startsWith('pycsrf_'));

    // Authenticated GET / serves standalone HTML
    const authedHtml = await (await fetch(`${base}/`, { headers: { Cookie: cookieHeader } })).text();
    assert.match(authedHtml, /OK_V41/);

    // Missing CSRF token on logout -> 403
    const badCsrfLogout = await fetch(`${base}/local-api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, Origin: base },
    });
    assert.equal(badCsrfLogout.status, 403);

    // Valid CSRF logout revokes session
    const goodLogout = await fetch(`${base}/local-api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, Origin: base, 'X-TD613-Local-CSRF': statusJson.csrf_token },
    });
    assert.equal(goodLogout.status, 200);
    const postLogoutStatus = await (await fetch(`${base}/local-api/status`, { headers: { Cookie: cookieHeader } })).json();
    assert.equal(postLogoutStatus.authenticated, false);

    // Trigger 429 rate-limit after 5 failed attempts total (we already had 1 above)
    for (let i = 0; i < 4; i += 1) {
      const r = await fetch(`${base}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
        body: `secret=wrong-${i}`,
        redirect: 'manual',
      });
      assert.equal(r.status, 401);
    }
    const r429 = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: 'secret=wrong-6',
      redirect: 'manual',
    });
    assert.equal(r429.status, 429);

    // Secret never echoed in stdout/stderr
    assert.equal(stdout.includes(syntheticSecret), false);
    assert.equal(stderr.includes(syntheticSecret), false);

    // Zero __pycache__ created
    assert.equal(fs.existsSync(path.join(tmpDir, '__pycache__')), false);
  } finally {
    if (proc && proc.exitCode === null) {
      proc.kill();
      await new Promise((r) => setTimeout(r, 150));
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('RPB-3, RPB-4 & RPB-5: Standalone engine vault atomicity (failed decrypt never overwrites active valid case), snapshot-only clears RAM keys & triggers zero RPCs', async () => {
  let rpcCalls = 0;
  const eng = createStandaloneEngine({
    mode: 'STANDALONE_FILE',
    fetchImpl: async () => {
      rpcCalls += 1;
      throw new Error('UNEXPECTED_RPC_CALL');
    },
  });

  // Protected endpoint fails closed before session open
  const beforeOpen = await eng.handle('POST', '/local-api/derive-matrix', { count: 1 });
  assert.equal(beforeOpen.json.ok, false);

  // Open valid synthetic session
  const opened = await eng.handle('POST', '/local-api/session/open', {
    mnemonic: TEST_MNEMONIC,
    label: 'ACTIVE_VALID_CASE_V41',
  });
  assert.equal(opened.json.ok, true);
  assert.equal(opened.json.data.label, 'ACTIVE_VALID_CASE_V41');

  // Encrypt valid vault with credentials + snapshot
  const enc = await eng.handle('POST', '/local-api/vault/encrypt', {
    password: 'StrongPassword!613',
    include_mnemonic: true,
    case_snapshot: { status: 'PAUSED_INCOMPLETE', scanned_count: 17, total_planned: 40 },
  });
  assert.equal(enc.json.ok, true);
  const validVaultDoc = enc.json.data.vault_document;

  // RPB-5: Wrong password decrypt fails WITHOUT overwriting existing active valid session!
  const wrongPw = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: validVaultDoc,
    password: 'WrongPassword!999',
  });
  assert.equal(wrongPw.json.ok, false);
  const statusAfterWrong = await eng.handle('GET', '/local-api/status');
  assert.equal(statusAfterWrong.json.vault_session_active, true);

  // RPB-5: Tampered ciphertext fails WITHOUT overwriting active session!
  const tamperedDoc = { ...validVaultDoc, ciphertext_b64: 'AAAA' + String(validVaultDoc.ciphertext_b64 || '').slice(4) };
  const tamperedRes = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: tamperedDoc,
    password: 'StrongPassword!613',
  });
  assert.equal(tamperedRes.json.ok, false);
  const statusAfterTamper = await eng.handle('GET', '/local-api/status');
  assert.equal(statusAfterTamper.json.vault_session_active, true);

  // RPB-4: Snapshot-only vault restore clears RAM keys, preserves incomplete snapshot, and triggers zero RPC calls
  const snapOnlyVault = encryptLocalVaultDocument({
    label: 'SNAPSHOT_ONLY_INCOMPLETE',
    case_snapshot: { incomplete_work: true, pause_reason: 'OPERATOR_PAUSED', completed_units: 7, planned_units: 17 },
  }, 'SnapOnlyPass!613');
  const snapRestore = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: snapOnlyVault,
    password: 'SnapOnlyPass!613',
  });
  assert.equal(snapRestore.json.ok, true);
  assert.equal(snapRestore.json.data.session_restored, false);
  assert.equal(snapRestore.json.data.prior_session_cleared, true);
  assert.equal(snapRestore.json.data.case_snapshot.incomplete_work, true);
  assert.equal(rpcCalls, 0);

  const postSnapStatus = await eng.handle('GET', '/local-api/status');
  assert.equal(postSnapStatus.json.vault_session_active, false);
});

test('RPB-6, RPB-13 & RPB-14: 9 approval milestones, exact uint256 preservation, malformed rejection without access suppression, epistemic separation & non-breaking multiplicity tie', () => {
  // RPB-6: All 9 approval milestones distinct + ambiguous submission + receipt refresh non-rebroadcast + unestablished causality
  assert.equal(APPROVAL_MILESTONE_STAGES.length, 9);
  for (const expectedStage of [
    'PREPARED', 'SIMULATED', 'SIGNED_DRY_RUN', 'SUBMITTED', 'SUBMISSION_OUTCOME_UNKNOWN',
    'SUBMITTED_PENDING', 'MINED_REVERTED', 'RECEIPT_VALIDATED', 'MINED_ALLOWANCE_OBSERVED',
  ]) {
    assert.ok(APPROVAL_MILESTONE_STAGES.includes(expectedStage));
    const rec = buildApprovalMilestoneRecord({ stage: expectedStage, detail: `test-${expectedStage}` });
    assert.equal(rec.milestone, expectedStage);
  }
  const unknownRec = buildApprovalMilestoneRecord({ stage: 'SUBMISSION_OUTCOME_UNKNOWN', detail: 'RPC transport dropped after eth_sendRawTransaction' });
  assert.equal(unknownRec.receipt_refresh_re_broadcast_permitted, false);
  const stateObsRec = buildApprovalMilestoneRecord({ stage: 'MINED_ALLOWANCE_OBSERVED', detail: 'eth_call allowance() returned 0' });
  assert.equal(stateObsRec.causal_attribution, 'UNESTABLISHED');
  assert.equal(stateObsRec.finality, 'UNESTABLISHED');

  const txHash2 = `0x${'2'.repeat(64)}`;
  const txHash3 = `0x${'3'.repeat(64)}`;
  const txHash4 = `0x${'4'.repeat(64)}`;
  const blkHash = `0x${'9'.repeat(64)}`;
  const pendingReceipt = classifyApprovalReceipt({ transaction_hash: txHash2 }, null);
  assert.equal(pendingReceipt.state, 'SUBMITTED_PENDING');
  const revertedReceipt = classifyApprovalReceipt({ transaction_hash: txHash3 }, { transactionHash: txHash3, blockHash: blkHash, status: '0x0', blockNumber: '0x10' });
  assert.equal(revertedReceipt.state, 'MINED_REVERTED');
  const validatedReceipt = classifyApprovalReceipt({ transaction_hash: txHash4 }, { transactionHash: txHash4, blockHash: blkHash, status: '0x1', blockNumber: '0x11', logs: [] });
  assert.equal(validatedReceipt.state, 'RECEIPT_VALIDATED');

  // RPB-14: Exact uint256 max (2^256 - 1), malformed rejection preserving raw_input_preserved, overflow rejection
  const maxUint = '115792089237316195423570985008687907853269984665640564039457584007913129639935';
  const parsedMax = parseExactUint256BaseUnits(maxUint);
  assert.equal(parsedMax.valid, true);
  assert.equal(parsedMax.value_decimal, maxUint);

  const overflowUint = '115792089237316195423570985008687907853269984665640564039457584007913129639936';
  const parsedOver = parseExactUint256BaseUnits(overflowUint);
  assert.equal(parsedOver.valid, false);
  assert.equal(parsedOver.raw_input_preserved, overflowUint);
  assert.equal(parsedOver.rejection_reason, 'UINT256_OVERFLOW_OUT_OF_RANGE');

  const malformed = parseExactUint256BaseUnits('1.5e18');
  assert.equal(malformed.valid, false);
  assert.equal(malformed.raw_input_preserved, '1.5e18');

  // RPB-13: Epistemic class separation & non-breaking derivation multiplicity tie
  assert.equal(EVIDENCE_CLASSES.SOURCE_ASSERTION, 'SOURCE_ASSERTION');
  assert.equal(EVIDENCE_CLASSES.DIRECT_OBSERVATION, 'DIRECT_OBSERVATION');
  assert.equal(EVIDENCE_CLASSES.HYPOTHESIS, 'HYPOTHESIS');
  assert.equal(EVIDENCE_CLASSES.INFERRED_RELATIONSHIP, 'INFERRED_RELATIONSHIP');

  const synth = synthesizePuzzleFindings({ matrix: { identifiers: [] }, evmHarvests: [], btcHarvest: null, solHarvest: null });
  assert.equal(synth.epistemic_separation_preserved, true);
  assert.equal(synth.summary_never_promotes_inference_to_observation, true);

  const ranked = rankDiscoveryCandidates({
    candidates: [
      { address: '0xAAA', family: 'EVM', provenance_paths: [{ profile_id: 'p1' }, { profile_id: 'p2' }, { profile_id: 'p3' }] },
      { address: '0xBBB', family: 'EVM', provenance_paths: [{ profile_id: 'p4' }] },
    ],
    observations: [
      { address: '0xAAA', active: true, evidence_class: 'DIRECT_OBSERVATION' },
      { address: '0xBBB', active: true, evidence_class: 'DIRECT_OBSERVATION' },
    ],
  });
  assert.equal(ranked.direct_evidence_tie_ambiguous, true);
  assert.deepEqual([...ranked.tied_top_direct_candidate_ids].sort(), ['0xAAA', '0xBBB']);

  // 17 profiles + 24 vectors + CREATE2
  assert.equal(EXTENDED_PROFILE_IDS.length, 17);
  const vecs = verifyLiveOperatorCryptoVectors();
  assert.equal(vecs.all_passed, true);
  assert.equal(vecs.vector_count, 24);
  assert.equal(
    computeCreate2Address(
      '0x0000000000000000000000000000000000000000',
      '0x0000000000000000000000000000000000000000000000000000000000000000',
      '0xbc36789e7a1e281436464229828f817d6612f7b477d66591ff96a9e064bcc98a',
    ),
    '0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38',
  );
});

test('RPB-16, RPB-31, RPB-33 & RPB-34: Proof certificates + tampered rejection, 6 countermodel classes, replay stability HELD ceiling, protective duality, clean-room mutation oracle', () => {
  const certs = generateAndVerifyProofCertificates();
  assert.equal(certs.all_valid_accepted, true);
  assert.equal(certs.all_invalid_rejected, true);
  assert.equal(certs.valid_certificates_count, 5);
  assert.equal(certs.invalid_certificates_rejected, 5);
  assert.equal(verifyProofCertificateIndependently({ family: 'UNKNOWN' }).valid, false);

  const cm = runEpistemicCountermodelSuite();
  assert.equal(cm.countermodel_count, 6);
  assert.equal(cm.all_passed, true);
  assert.equal(cm.coincidence_correctness_control.coincided_with_concealed_truth, true);
  assert.equal(cm.coincidence_correctness_control.unconcealed_to_operator, true);

  const replay = runClassificationReplayStabilityAudit();
  assert.equal(replay.thoma_identical_evidence_replay_stable, true);
  assert.equal(replay.thoma_legitimate_new_evidence_transition_verified, true);
  assert.equal(replay.installed_aperture_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.equal(APERTURE_V32_REPLAY_STABILITY, 'HELD_NOT_YET_WITNESSED');
  assert.equal(replay.canonical_aperture_mutated, false);

  const prot = runProtectiveDualityCountermodels();
  assert.equal(prot.countermodels_passed, true);
  assert.equal(prot.western_horizon_empirical_credit, 0);
  assert.equal(prot.golden_egg_status, 'UNEARNED_HELD');

  const mut = runMutationTestingAssay();
  assert.equal(mut.M_generated, 20);
  assert.equal(mut.E_equivalent, 2);
  assert.equal(mut.K_killed, 18);
  assert.equal(mut.mutation_score_MS, 1);
});
