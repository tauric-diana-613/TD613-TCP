// TD613 · The House of Many Addresses — Separate Developer Synthetic Fixture Harness
// Exercises the exact release native IPC binary (`daemon.mjs` via `launcher.mjs`) using
// ONLY published BIP-39 / BIP-32 / BIP-44 / SLIP-0010 synthetic test fixtures.
// Includes adversarial IPC, replay, generation invalidation, leakage differential, and
// manifest tamper tests.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLOSED_ERROR_CODES } from './daemon.mjs';
import { launchIsolatedBoundary } from './launcher.mjs';
import { BOUNDARY_ARTIFACT_FILES, buildReleaseManifest, verifyReleaseManifest } from './manifest.mjs';
import { MNEMONIC_VALIDATION_STATUS, verifyPublishedCryptoVectors } from './crypto-profiles.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Official published BIP-39 test vectors (synthetic, publicly documented, zero real assets)
export const SYNTHETIC_TEST_MNEMONICS = Object.freeze({
  ABANDON_12: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
  LEGAL_WINNER_12: 'legal winner thank year wave sausage worth useful legal winner thank yellow',
  BAD_CHECKSUM_12: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon',
  UNKNOWN_WORD_12: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon zzzznotaword',
});

export async function runSyntheticNativeBoundaryQualification() {
  const vectorReport = verifyPublishedCryptoVectors();
  assert.equal(vectorReport.all_passed, true, 'Published crypto vectors must pass');

  // 1. Verify manifest integrity + tamper rejection in an isolated copy
  const liveManifestCheck = verifyReleaseManifest({ boundaryDir: __dirname });
  assert.equal(liveManifestCheck.verified, true, 'Committed native boundary manifest must verify');

  const tamperDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-hma-tamper-'));
  let tamperRejected = false;
  let tamperError = '';
  try {
    for (const rel of [...BOUNDARY_ARTIFACT_FILES, 'release-manifest.json']) {
      fs.copyFileSync(path.join(__dirname, rel), path.join(tamperDir, rel));
    }
    fs.appendFileSync(path.join(tamperDir, 'daemon.mjs'), '\n// tampered\n');
    try {
      await launchIsolatedBoundary({ boundaryDir: tamperDir, syntheticHarnessMode: true });
    } catch (err) {
      tamperError = String(err.message);
      tamperRejected = tamperError.includes('MANIFEST_VERIFICATION_FAILED');
    }
  } finally {
    fs.rmSync(tamperDir, { recursive: true, force: true });
  }
  assert.equal(tamperRejected, true, `Launcher must reject tampered native boundary artifact (got: ${tamperError})`);

  // 2. Verify attached debugger / dev-server rejection
  let debuggerRejected = false;
  try {
    await launchIsolatedBoundary({
      boundaryDir: __dirname,
      execArgvOverride: ['--inspect=9229'],
    });
  } catch (err) {
    debuggerRejected = String(err.message).includes(CLOSED_ERROR_CODES.DEV_INSTRUMENTATION_REJECTED);
  }
  assert.equal(debuggerRejected, true, 'Launcher must reject --inspect debugger');

  let devServerRejected = false;
  try {
    await launchIsolatedBoundary({
      boundaryDir: __dirname,
      envCheckOverride: { TD613_DEV_SERVER: '1' },
    });
  } catch (err) {
    devServerRejected = String(err.message).includes(CLOSED_ERROR_CODES.DEV_INSTRUMENTATION_REJECTED);
  }
  assert.equal(devServerRejected, true, 'Launcher must reject dev-server env toggle');

  // 3. Launch actual separate OS process via OS-authenticated IPC
  const boundary = await launchIsolatedBoundary({
    boundaryDir: __dirname,
    idleTtlMs: 30_000,
    absTtlMs: 60_000,
    syntheticHarnessMode: true,
  });

  try {
    const status0 = await boundary.call('boundary.status', {});
    assert.equal(status0.ok, true);
    assert.equal(status0.data.synthetic_only_v2_enforced, true);
    assert.equal(status0.data.platform_posture.loopback_tcp_port_opened, false);

    // 4. Reject unauthorized IPC token, replayed nonce, unknown field, prohibited capabilities
    const unauth = await boundary.call('boundary.status', {}, { ipcTokenOverride: 'wrong-token-123456789012345678901234' });
    assert.equal(unauth.ok, false);
    assert.equal(unauth.error_code, CLOSED_ERROR_CODES.UNAUTHORIZED_IPC_TOKEN);

    const fixedNonce = `fixed_nonce_${crypto.randomBytes(6).toString('hex')}`;
    const firstUse = await boundary.call('boundary.status', {}, { ipcNonce: fixedNonce });
    assert.equal(firstUse.ok, true);
    const replayUse = await boundary.call('boundary.status', {}, { ipcNonce: fixedNonce });
    assert.equal(replayUse.ok, false);
    assert.equal(replayUse.error_code, CLOSED_ERROR_CODES.REPLAYED_IPC_NONCE);

    for (const bannedOp of ['sign_transaction', 'export_private_key', 'eval_script', 'fetch_rpc_url', 'export_xprv']) {
      const denied = await boundary.call(bannedOp, {});
      assert.equal(denied.ok, false);
      assert.equal(denied.error_code, CLOSED_ERROR_CODES.PROHIBITED_OPERATION);
    }

    // 5. Reject opening session without explicit V2 synthetic declaration
    const missingSynthDecl = await boundary.call('session.open_synthetic', {
      mnemonic: SYNTHETIC_TEST_MNEMONICS.ABANDON_12,
    });
    assert.equal(missingSynthDecl.ok, false);
    assert.equal(missingSynthDecl.error_code, CLOSED_ERROR_CODES.SYNTHETIC_DECLARATION_REQUIRED);
    assert.equal(JSON.stringify(missingSynthDecl).includes('abandon'), false, 'Denied receipt must never echo mnemonic words');

    // A true declaration cannot turn an unlisted vector or passphrase into a fixture.
    for (const candidate of [
      { mnemonic: SYNTHETIC_TEST_MNEMONICS.LEGAL_WINNER_12, passphrase: '' },
      { mnemonic: SYNTHETIC_TEST_MNEMONICS.ABANDON_12, passphrase: 'NOT-A-DECLARED-TEST-VARIANT' },
    ]) {
      const rejected = await boundary.call('session.open_synthetic', {
        ...candidate, synthetic_fixture_declaration: true,
      });
      assert.equal(rejected.ok, false);
      assert.equal(rejected.error_code, CLOSED_ERROR_CODES.SYNTHETIC_FIXTURE_NOT_ALLOWED);
      assert.equal(JSON.stringify(rejected).includes(candidate.mnemonic), false);
    }

    // 6. Strict non-echoing format validation (bad checksum + unknown word)
    const badCheck = await boundary.call('session.validate_format', { mnemonic: SYNTHETIC_TEST_MNEMONICS.BAD_CHECKSUM_12 });
    assert.equal(badCheck.ok, false);
    assert.equal(badCheck.data.validation_status, MNEMONIC_VALIDATION_STATUS.INVALID_CHECKSUM);
    assert.equal(JSON.stringify(badCheck).includes('abandon'), false);

    const badWord = await boundary.call('session.validate_format', { mnemonic: SYNTHETIC_TEST_MNEMONICS.UNKNOWN_WORD_12 });
    assert.equal(badWord.ok, false);
    assert.equal(badWord.data.validation_status, MNEMONIC_VALIDATION_STATUS.UNKNOWN_WORD);
    assert.equal(JSON.stringify(badWord).includes('zzzznotaword'), false);

    // 7. Open synthetic session #1 and derive across BTC + EVM + SOL profiles with deduplication
    const opened1 = await boundary.call('session.open_synthetic', {
      mnemonic: SYNTHETIC_TEST_MNEMONICS.ABANDON_12,
      passphrase: '',
      synthetic_fixture_declaration: true,
    });
    assert.equal(opened1.ok, true);
    assert.equal(opened1.data.passphrase_assumed_absent, true);
    assert.equal(opened1.data.checksum_proves_intended_wallet, false);
    const handle1 = opened1.data.session_handle;
    const gen1 = opened1.data.custody_generation;

    const derived1 = await boundary.call('session.derive_bounded', {
      profile_ids: ['evm-bip44-standard', 'evm-ledger-live', 'btc-bip84-p2wpkh', 'sol-slip0010-standard'],
      account: 0,
      branch: 0,
      start_index: 0,
      count: 2,
    });
    assert.equal(derived1.ok, true);
    assert.equal(derived1.data.all_derivations_exhausted, false);
    // 4 profiles * 2 indices = 8 requested, but evm-bip44-standard[0] == evm-ledger-live[0] -> 7 unique public identifiers!
    assert.equal(derived1.data.bounded_budget_total_requested, 8);
    assert.equal(derived1.data.unique_public_identifier_count, 7);
    const eth0 = derived1.data.identifiers.find((id) => id.address === '0x9858EfFD232B4033E47d90003D41EC34EcaEda94');
    assert.ok(eth0 && eth0.multi_profile_collision === true && eth0.produced_by_paths.length === 2);
    assert.equal(eth0.provenance_class, 'DERIVATION_PROVENANCE_PRIVATE');
    assert.equal(JSON.stringify(derived1).includes('abandon'), false);
    assert.equal(JSON.stringify(derived1).includes('xprv'), false);
    assert.equal(JSON.stringify(derived1).includes('xpub'), false);

    // 8. Lock invalidates further derivation; close invalidates handle & advances generation
    const locked = await boundary.call('session.lock', {});
    assert.equal(locked.ok, true);
    const afterLock = await boundary.call('session.derive_bounded', { profile_ids: ['evm-bip44-standard'], count: 1 });
    assert.equal(afterLock.ok, false);
    assert.equal(afterLock.error_code, CLOSED_ERROR_CODES.SESSION_LOCKED);

    const closed = await boundary.call('session.close', {});
    assert.equal(closed.ok, true);
    assert.equal(closed.data.best_effort_memory_zeroized, true);
    assert.equal(closed.data.universal_physical_erasure_claimed, false);

    // Stale handle / stale generation must fail after close
    const staleTry = await boundary.call(
      'session.derive_bounded',
      { profile_ids: ['evm-bip44-standard'], count: 1 },
      { sessionHandleOverride: handle1, custodyGenerationOverride: gen1 },
    );
    assert.equal(staleTry.ok, false);
    assert.equal(staleTry.error_code, CLOSED_ERROR_CODES.INVALID_SESSION_HANDLE);

    // 9. Bounded leakage differential across two distinct synthetic secrets under error receipts
    const errA = await boundary.call('session.validate_format', { mnemonic: SYNTHETIC_TEST_MNEMONICS.BAD_CHECKSUM_12 });
    const errB = await boundary.call('session.validate_format', {
      mnemonic: 'legal winner thank year wave sausage worth useful legal winner thank abandon',
    });
    assert.deepEqual(
      { ok: errA.ok, error_code: errA.error_code, data: errA.data },
      { ok: errB.ok, error_code: errB.error_code, data: errB.data },
      'Identical error classes across distinct synthetic secrets must emit indistinguishable error envelopes',
    );

    // 10. Open synthetic session #2 with non-empty passphrase -> verify distinct address despite identical mnemonic
    const opened2 = await boundary.call('session.open_synthetic', {
      mnemonic: SYNTHETIC_TEST_MNEMONICS.ABANDON_12,
      passphrase: 'TREZOR-SYNTHETIC-TEST',
      synthetic_fixture_declaration: true,
    });
    assert.equal(opened2.ok, true);
    assert.equal(opened2.data.passphrase_assumed_absent, false);
    const derived2 = await boundary.call('session.derive_bounded', {
      profile_ids: ['evm-bip44-standard'],
      count: 1,
    });
    assert.notEqual(
      derived2.data.identifiers[0].address,
      '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
      'Passphrase changes derived wallet cleanly while checksum remains identical',
    );

    const teardown = await boundary.terminate();
    assert.equal(teardown.terminated, true);

    return Object.freeze({
      schema: 'td613.hma.native-boundary-qualification/v1',
      passed: true,
      transport: boundary.transport,
      vector_count: vectorReport.vector_count,
      manifest_sha256: liveManifestCheck.manifest_sha256,
      tamper_rejected: tamperRejected,
      debugger_rejected: debuggerRejected,
      dev_server_rejected: devServerRejected,
      error_indistinguishability_passed: true,
      passphrase_divergence_passed: true,
      fixture_allowlist_enforced: true,
      multi_profile_collision_dedup_passed: true,
      real_credentials_used: false,
      universal_noninterference_claimed: false,
    });
  } finally {
    await boundary.terminate();
  }
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]).toLowerCase() === fs.realpathSync(fileURLToPath(import.meta.url)).toLowerCase();
  } catch {
    return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
  }
})();
if (isMain) {
  runSyntheticNativeBoundaryQualification().then((report) => {
    console.log(JSON.stringify(report, null, 2));
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
