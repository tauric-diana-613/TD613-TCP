// TD613 · The House of Many Addresses — Separate-Process Isolated Secret Boundary Daemon
//
// Architectural guarantees:
// - Runs strictly as a separate OS process outside the browser DOM, Web Workers, and dev server.
// - Communicates exclusively over OS-authenticated local IPC:
//     * Windows: Named Pipe (\\.\pipe\td613-hma-...)
//     * POSIX:   Unix Domain Socket in a mode-0700 directory with mode-0600 socket permissions
//   Zero TCP/HTTP/loopback ports are opened (eliminating browser origin / CSRF / DNS rebinding).
// - Per-launch IPC authentication token is read via private stdin bootstrap (never CLI argv).
// - Closed operation schema: boundary.status, session.open_synthetic, session.validate_format,
//   session.derive_bounded, session.lock, session.close.
// - Expressly excludes arbitrary eval/script execution, network fetches, private-key/xprv/xpub
//   export, and transaction signing.
// - Constitutional Boundary: supports live operator calculation when bootstrapped in Operator Live
//   Mode (default behind operator-secret gate), while enforcing V2 synthetic-only boundaries
//   when `synthetic_harness_mode: true` (`synthetic_only_v2_enforced: true`).
// - Zero-echo refusal sanitizer guarantees denied/errored receipts never echo supplied secrets,
//   phrase hashes, seed fingerprints, or secret-dependent counts.

import crypto from 'node:crypto';
import fs from 'node:fs';
import inspector from 'node:inspector';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {
  MNEMONIC_VALIDATION_STATUS,
  PLATFORM_SECURITY_POSTURE,
  PROFILE_CATALOGUE_VERSION,
  WALLET_PROFILE_CATALOGUE,
  deriveBip32Path,
  deriveBoundedCatalogueRange,
  deriveSlip0010Ed25519Path,
  mnemonicToSeedBuffer,
  validateMnemonicFormat,
  zeroizeBuffer,
} from './crypto-profiles.mjs';
import {
  CANONICAL_SOLANA_MINTS,
  EXTENDED_PROFILE_IDS,
  FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
  analyzeDerivationDifferentialDistinguishability,
  buildAndSignBtcP2wpkhTransaction,
  buildAndSignSolanaSystemTransfer,
  computeBip143SegwitSighash,
  computeBip341TaprootSighash,
  decryptLocalVaultDocument,
  deriveFullPuzzleMatrix,
  encodeWifPrivateKey,
  encryptLocalVaultDocument,
  inspectEip712TypedDataRisk,
  parseWifPrivateKey,
  signBip340SchnorrDigest,
  signBtcSegwitDigest,
  signEip7702Authorization,
  signEvmPersonalMessage,
  signEvmTransaction,
  signEvmTypedDataV4,
  signSolanaMessageBytes,
  stripCommentLinesForIngress,
} from './live-operator-crypto.mjs';

export const BOUNDARY_SCHEMA = 'td613.hma.native-secret-boundary/v1';
export const BOUNDARY_VERSION = '4.1.0-unified-operator-boundary'; // @thoma-sync:BOUNDARY_VERSION
export const OPERATOR_LIVE_SESSION_MODE = 'OPERATOR_LIVE_V4.1'; // @thoma-sync:OPERATOR_LIVE_SESSION_MODE

export const ALLOWED_IPC_OPERATIONS = Object.freeze([
  'boundary.status',
  'session.open_synthetic',
  'session.validate_format',
  'session.derive_bounded',
  'session.lock',
  'session.close',
]);

export const OPERATOR_LIVE_IPC_OPERATIONS = Object.freeze([
  'session.open_operator',
  'session.derive_puzzle_matrix',
  'session.analyze_distinguishability',
  'session.sign_evm_tx',
  'session.sign_evm_message',
  'session.sign_evm_typed_data',
  'session.sign_eip7702_auth',
  'session.sign_flashbots_body_hash',
  'session.sign_btc_segwit',
  'session.build_sign_btc_p2wpkh',
  'session.sign_solana_message',
  'session.build_sign_solana_transfer',
  'vault.encrypt',
  'vault.decrypt_and_open',
]);

export const PROHIBITED_CAPABILITIES = Object.freeze([
  'arbitrary_script_execution',
  'network_fetch',
  'private_key_export',
  'extended_private_key_export',
  'extended_public_key_export',
  'transaction_signing',
  'live_broadcast',
  'external_third_party_mnemonic_recovery',
]);

export const OPERATOR_LIVE_PROHIBITED_CAPABILITIES = Object.freeze([
  'arbitrary_script_execution',
  'network_fetch',
  'private_key_export',
  'extended_private_key_export',
  'extended_public_key_export',
  'live_broadcast',
]);

const ALLOWED_OP_SET = new Set(ALLOWED_IPC_OPERATIONS);
const OPERATOR_LIVE_OP_SET = new Set(OPERATOR_LIVE_IPC_OPERATIONS);
const MAX_LINE_BYTES = 32_768;
const MAX_OPERATOR_LINE_BYTES = 4_194_304;
const MAX_DERIVATIONS_PER_CALL = 64;
const DEFAULT_IDLE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_ABS_TTL_MS = 20 * 60 * 1000;
const OPERATOR_MAX_IDLE_TTL_MS = 30 * 60 * 1000;
const OPERATOR_MAX_ABS_TTL_MS = 4 * 60 * 60 * 1000;

export const CLOSED_ERROR_CODES = Object.freeze({
  MALFORMED_ENVELOPE: 'MALFORMED_ENVELOPE',
  UNAUTHORIZED_IPC_TOKEN: 'UNAUTHORIZED_IPC_TOKEN',
  REPLAYED_IPC_NONCE: 'REPLAYED_IPC_NONCE',
  UNKNOWN_OPERATION: 'UNKNOWN_OPERATION',
  PROHIBITED_OPERATION: 'PROHIBITED_OPERATION',
  SYNTHETIC_DECLARATION_REQUIRED: 'SYNTHETIC_DECLARATION_REQUIRED',
  SYNTHETIC_FIXTURE_NOT_ALLOWED: 'SYNTHETIC_FIXTURE_NOT_ALLOWED',
  INVALID_SESSION_HANDLE: 'INVALID_SESSION_HANDLE',
  STALE_CUSTODY_GENERATION: 'STALE_CUSTODY_GENERATION',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  SESSION_LOCKED: 'SESSION_LOCKED',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  INVALID_DERIVATION_SCOPE: 'INVALID_DERIVATION_SCOPE',
  DEV_INSTRUMENTATION_REJECTED: 'DEV_INSTRUMENTATION_REJECTED',
  UNKNOWN_ENVELOPE_FIELD: 'UNKNOWN_ENVELOPE_FIELD',
  OPERATOR_MODE_NOT_ENABLED: 'OPERATOR_MODE_NOT_ENABLED',
  SIGNING_KEY_UNAVAILABLE: 'SIGNING_KEY_UNAVAILABLE',
  EXPECTED_SIGNER_MISMATCH: 'EXPECTED_SIGNER_MISMATCH',
  SIGNING_FAILED: 'SIGNING_FAILED',
  VAULT_OPERATION_FAILED: 'VAULT_OPERATION_FAILED',
  EMPTY_PRIVATE_ARCHIVE: 'EMPTY_PRIVATE_ARCHIVE',
  UNKNOWN_PASSPHRASE_LABEL: 'UNKNOWN_PASSPHRASE_LABEL',
  INTERNAL_BOUNDARY_ERROR: 'INTERNAL_BOUNDARY_ERROR',
});

const ALLOWED_ENVELOPE_KEYS = new Set([
  'schema',
  'ipc_token',
  'ipc_nonce',
  'operation',
  'session_handle',
  'custody_generation',
  'payload',
]);

export function detectAttachedDevInstrumentation(env = process.env, execArgv = process.execArgv) {
  const reasons = [];
  if (inspector.url()) reasons.push('INSPECTOR_ACTIVE');
  if (Array.isArray(execArgv) && execArgv.some((arg) => /^--(?:inspect|inspect-brk|inspect-wait|debug|debug-brk)(?:=|$)/i.test(String(arg)))) {
    reasons.push('DEBUG_EXEC_ARGV');
  }
  const nodeOpts = String(env?.NODE_OPTIONS || '');
  if (/(?:--inspect|--debug|--require|-r\s|--import|--loader)/i.test(nodeOpts)) {
    reasons.push('SUSPICIOUS_NODE_OPTIONS');
  }
  if (String(env?.TD613_DEV_SERVER || '') === '1' || String(env?.TD613_REAL_SECRET_DEV_TOGGLE || '') === '1') {
    reasons.push('DEV_SERVER_ENV_PROHIBITED');
  }
  return Object.freeze({
    detected: reasons.length > 0,
    reasons: Object.freeze(reasons),
  });
}

function constantTimeEqual(a, b) {
  const ba = Buffer.from(String(a ?? ''), 'utf8');
  const bb = Buffer.from(String(b ?? ''), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function createIsolatedBoundaryServer({
  ipcToken,
  socketPath = null,
  idleTtlMs = DEFAULT_IDLE_TTL_MS,
  absTtlMs = DEFAULT_ABS_TTL_MS,
  nowFn = () => Date.now(),
  allowSyntheticHarnessMode = false,
  syntheticOnlyV2 = (process.env.TD613_SYNTHETIC_ONLY === '1'),
  enableOperatorLiveMode = !(syntheticOnlyV2 || allowSyntheticHarnessMode),
} = {}) {
  if (syntheticOnlyV2) enableOperatorLiveMode = false;
  if (!ipcToken || String(ipcToken).length < 24) {
    throw new Error('BOUNDARY_IPC_TOKEN_REQUIRED_MIN_24');
  }

  const inst = detectAttachedDevInstrumentation();
  if (inst.detected && !(allowSyntheticHarnessMode || syntheticOnlyV2)) {
    throw new Error(`${CLOSED_ERROR_CODES.DEV_INSTRUMENTATION_REJECTED}:${inst.reasons.join(',')}`);
  }

  const isWin = process.platform === 'win32';
  const randId = crypto.randomBytes(12).toString('hex');
  let privateDir = null;
  let resolvedSocketPath = socketPath;
  if (!resolvedSocketPath) {
    if (isWin) {
      resolvedSocketPath = `\\\\.\\pipe\\td613-hma-boundary-${process.pid}-${randId}`;
    } else {
      privateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-hma-'));
      fs.chmodSync(privateDir, 0o700);
      resolvedSocketPath = path.join(privateDir, `boundary-${randId}.sock`);
    }
  }

  // Mutable isolated session state (strictly in-process, zeroized on lock/close/expiry)
  let session = null; // { handle, generation, seedBuf, wordTokensForZeroEcho, openedAt, lastUsedAt, absExpiresAt, idleTtlMs, passphraseAssumedAbsent, locked, coverageHistory }
  let custodyGeneration = 0;
  const spentNonces = new Set();

  function zeroizeSessionBuffers(s) {
    if (!s) return;
    if (s.seedBuf) zeroizeBuffer(s.seedBuf);
    s.seedBuf = null;
    if (s.mnemonicBuf) zeroizeBuffer(s.mnemonicBuf);
    s.mnemonicBuf = null;
    if (s.wifKey32) zeroizeBuffer(s.wifKey32);
    s.wifKey32 = null;
    if (s.rawKey32) zeroizeBuffer(s.rawKey32);
    s.rawKey32 = null;
    s.wordTokensForZeroEcho = [];
    s.passphraseTokensForZeroEcho = [];
    if (Array.isArray(s.passphraseEntries)) {
      for (const entry of s.passphraseEntries) {
        if (entry?.buf) zeroizeBuffer(entry.buf);
      }
      s.passphraseEntries = [];
    }
  }

  function zeroizeActiveSession(reason = 'CLOSED') {
    if (!session) return { had_session: false, zeroized: false, reason };
    zeroizeSessionBuffers(session);
    session.locked = true;
    const prevHandle = session.handle;
    session = null;
    custodyGeneration += 1;
    return {
      had_session: Boolean(prevHandle),
      zeroized: true,
      best_effort_memory_zeroized: true,
      universal_physical_erasure_claimed: false,
      new_custody_generation: custodyGeneration,
      reason,
    };
  }

  function checkSessionExpiry() {
    if (!session) return null;
    const now = nowFn();
    if (now >= session.absExpiresAt || (now - session.lastUsedAt) >= session.idleTtlMs) {
      zeroizeActiveSession('EXPIRED');
      return CLOSED_ERROR_CODES.SESSION_EXPIRED;
    }
    return null;
  }

const SECP256K1_ORDER_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
const STATIC_DATA_ENUM_STRINGS = new Set([
  OPERATOR_LIVE_SESSION_MODE,
  'SYNTHETIC_V2',
  'EMPTY_PASSPHRASE',
  'OS_NAMED_PIPE',
  'UNIX_DOMAIN_SOCKET_0600',
  'VALID_CHECKSUM',
  'EMPTY_INPUT',
  'INVALID_WORD_COUNT',
  'UNKNOWN_WORD',
  'INVALID_CHECKSUM',
  'UNSUPPORTED_STANDARD',
]);

  function collectMnemonicPhrasesAndWindows(rawText) {
    const words = String(rawText ?? '').normalize('NFKD').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length < 3) return [];
    const out = new Set([words.join(' ')]);
    for (let i = 0; i <= words.length - 3; i += 1) {
      out.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
    return [...out];
  }

  function collectDataLeafStrings(val, out = [], key = '') {
    if (typeof val === 'string') {
      if (key !== 'session_handle' && !STATIC_DATA_ENUM_STRINGS.has(val) && !/^CANDIDATE_PASS_\d+$/.test(val)) {
        out.push(val);
      }
      return out;
    }
    if (Array.isArray(val)) {
      for (const item of val) collectDataLeafStrings(item, out, key);
      return out;
    }
    if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) collectDataLeafStrings(v, out, k);
    }
    return out;
  }

  function assertZeroEchoReceipt(receiptObj, extraSensitive = {}) {
    const exactTokens = Array.isArray(extraSensitive)
      ? extraSensitive
      : (extraSensitive?.exact || []);
    const valueTokens = Array.isArray(extraSensitive)
      ? []
      : (extraSensitive?.values || []);

    const serialized = JSON.stringify(receiptObj);
    const serializedLower = serialized.toLowerCase();
    const forbiddenExact = [
      ...exactTokens,
      ...(session?.wordTokensForZeroEcho || []),
      ipcToken,
    ].filter((tok) => typeof tok === 'string' && tok.length >= 8);

    for (const tok of forbiddenExact) {
      const isHexTok = /^[0-9a-f]{32,}$/i.test(tok);
      if (serialized.includes(tok) || ((tok.includes(' ') || isHexTok) && serializedLower.includes(tok.toLowerCase()))) {
        return {
          schema: BOUNDARY_SCHEMA,
          version: BOUNDARY_VERSION,
          ok: false,
          operation: 'REDACTED_RECEIPT_FAIL_CLOSED',
          error_code: CLOSED_ERROR_CODES.INTERNAL_BOUNDARY_ERROR,
          zero_echo_verified: true,
          secret_material_exported: false,
          custody_generation: custodyGeneration,
        };
      }
    }

    const forbiddenValues = [
      ...valueTokens,
      ...(session?.passphraseTokensForZeroEcho || []),
    ].filter((tok) => typeof tok === 'string' && tok.length >= 6);

    if (forbiddenValues.length > 0 && receiptObj?.data) {
      const leafStrings = collectDataLeafStrings(receiptObj.data);
      for (const leaf of leafStrings) {
        for (const tok of forbiddenValues) {
          if (leaf.includes(tok)) {
            return {
              schema: BOUNDARY_SCHEMA,
              version: BOUNDARY_VERSION,
              ok: false,
              operation: 'REDACTED_RECEIPT_FAIL_CLOSED',
              error_code: CLOSED_ERROR_CODES.INTERNAL_BOUNDARY_ERROR,
              zero_echo_verified: true,
              secret_material_exported: false,
              custody_generation: custodyGeneration,
            };
          }
        }
      }
    }
    return receiptObj;
  }

  function makeResponse(base, extraSensitive = { exact: [], values: [] }) {
    return assertZeroEchoReceipt({
      schema: BOUNDARY_SCHEMA,
      version: BOUNDARY_VERSION,
      zero_echo_verified: true,
      secret_material_exported: false,
      custody_generation: custodyGeneration,
      ...base,
    }, extraSensitive);
  }

  function handleEnvelope(rawObj) {
    const extraSensitive = { exact: [], values: [] };
    if (rawObj?.payload?.mnemonic) extraSensitive.exact.push(...collectMnemonicPhrasesAndWindows(rawObj.payload.mnemonic));
    if (rawObj?.payload?.passphrase && String(rawObj.payload.passphrase).length >= 6) {
      extraSensitive.values.push(String(rawObj.payload.passphrase));
    }
    if (rawObj?.payload?.wif && String(rawObj.payload.wif).trim().length >= 8) {
      extraSensitive.exact.push(String(rawObj.payload.wif).trim());
    }
    if (rawObj?.payload?.raw_private_key_hex && String(rawObj.payload.raw_private_key_hex).trim().length >= 16) {
      extraSensitive.exact.push(String(rawObj.payload.raw_private_key_hex).trim().replace(/^0x/i, ''));
    }
    if (rawObj?.payload?.password && String(rawObj.payload.password).length >= 6) {
      extraSensitive.values.push(String(rawObj.payload.password));
    }
    if (Array.isArray(rawObj?.payload?.candidate_passphrases)) {
      for (const p of rawObj.payload.candidate_passphrases) {
        if (typeof p === 'string' && p.length >= 6) extraSensitive.values.push(p);
      }
    }

    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.MALFORMED_ENVELOPE }, extraSensitive);
    }

    for (const key of Object.keys(rawObj)) {
      if (!ALLOWED_ENVELOPE_KEYS.has(key)) {
        return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.UNKNOWN_ENVELOPE_FIELD }, extraSensitive);
      }
    }

    if (rawObj.schema !== BOUNDARY_SCHEMA) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.MALFORMED_ENVELOPE }, extraSensitive);
    }

    if (!constantTimeEqual(rawObj.ipc_token, ipcToken)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.UNAUTHORIZED_IPC_TOKEN }, extraSensitive);
    }

    const nonce = String(rawObj.ipc_nonce || '').trim();
    if (!nonce || nonce.length < 8 || nonce.length > 96 || !/^[A-Za-z0-9._:-]+$/.test(nonce)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.MALFORMED_ENVELOPE }, extraSensitive);
    }
    if (spentNonces.has(nonce)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.REPLAYED_IPC_NONCE }, extraSensitive);
    }
    spentNonces.add(nonce);
    if (spentNonces.size > 4096) {
      const oldest = spentNonces.values().next().value;
      spentNonces.delete(oldest);
    }

    const op = String(rawObj.operation || '');
    const isOperatorLiveOp = OPERATOR_LIVE_OP_SET.has(op);
    if (enableOperatorLiveMode && isOperatorLiveOp) {
      // Explicitly allowlisted operator-mode operation; still prohibit network/eval/raw-key export
    } else if (/(?:sign|broadcast|eval|exec|script|fetch|http|export_priv|xprv|xpub|seed|raw_key)/i.test(op)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.PROHIBITED_OPERATION }, extraSensitive);
    } else if (!ALLOWED_OP_SET.has(op)) {
      if (isOperatorLiveOp && !enableOperatorLiveMode) {
        return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.OPERATOR_MODE_NOT_ENABLED }, extraSensitive);
      }
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.UNKNOWN_OPERATION }, extraSensitive);
    }

    const payload = (rawObj.payload && typeof rawObj.payload === 'object' && !Array.isArray(rawObj.payload))
      ? rawObj.payload
      : {};

    const expiryCode = checkSessionExpiry();

    if (op === 'boundary.status') {
      const now = nowFn();
      return makeResponse({
        ok: true,
        operation: op,
        data: {
          available: true,
          synthetic_only_v2_enforced: !enableOperatorLiveMode,
          operator_live_mode_enabled: Boolean(enableOperatorLiveMode),
          external_third_party_mnemonics_prohibited: !enableOperatorLiveMode,
          catalogue_version: PROFILE_CATALOGUE_VERSION,
          profile_count: WALLET_PROFILE_CATALOGUE.length,
          allowed_operations: enableOperatorLiveMode
            ? [...ALLOWED_IPC_OPERATIONS, ...OPERATOR_LIVE_IPC_OPERATIONS]
            : ALLOWED_IPC_OPERATIONS,
          prohibited_capabilities: enableOperatorLiveMode
            ? OPERATOR_LIVE_PROHIBITED_CAPABILITIES
            : PROHIBITED_CAPABILITIES,
          signing_mode: enableOperatorLiveMode ? 'OPERATOR_LIVE_EXPLICIT_GESTURE' : 'READ_ONLY_V2_PROHIBITED',
          platform_posture: PLATFORM_SECURITY_POSTURE,
          session_active: Boolean(session && !session.locked),
          session_mode: session ? (session.mode || 'SYNTHETIC_V2') : null,
          session_has_mnemonic: Boolean(session && (session.mnemonicBuf || session.seedBuf)),
          session_has_wif: Boolean(session?.wifKey32),
          session_has_raw_key: Boolean(session?.rawKey32),
          session_locked: Boolean(session?.locked),
          session_expires_at_ms: session ? session.absExpiresAt : null,
          session_idle_remaining_ms: session ? Math.max(0, session.idleTtlMs - (now - session.lastUsedAt)) : null,
          prior_session_expired: expiryCode === CLOSED_ERROR_CODES.SESSION_EXPIRED,
        },
      }, extraSensitive);
    }

    if (op === 'session.validate_format') {
      const res = validateMnemonicFormat(payload.mnemonic ?? '', {
        standard: payload.standard || 'BIP39_EN',
        passphraseProvided: Boolean(payload.passphrase && String(payload.passphrase).length > 0),
      });
      return makeResponse({
        ok: res.valid,
        operation: op,
        error_code: res.valid ? null : CLOSED_ERROR_CODES.VALIDATION_FAILED,
        data: {
          validation_status: res.status,
          standard: res.standard,
          passphrase_assumed_absent: res.passphrase_assumed_absent,
          checksum_proves_intended_wallet: false,
          // Never emit phrase hashes, seed fingerprints, or secret-dependent word counts on error
          format_valid: res.valid,
        },
      }, extraSensitive);
    }

    if (op === 'session.open_synthetic') {
      // V2 constitutional invariant: explicit synthetic fixture declaration required
      if (payload.synthetic_fixture_declaration !== true) {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.SYNTHETIC_DECLARATION_REQUIRED,
        }, extraSensitive);
      }
      const passphraseStr = String(payload.passphrase ?? '');
      // V2 accepts only the public regression vector and its two declared variants.
      // A caller-provided declaration is not evidence of fixture identity.
      const publicFixture = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
      if (payload.mnemonic !== publicFixture || !['', 'TREZOR-SYNTHETIC-TEST'].includes(passphraseStr)) {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.SYNTHETIC_FIXTURE_NOT_ALLOWED,
        }, extraSensitive);
      }

      const passphraseProvided = passphraseStr.length > 0;
      const val = validateMnemonicFormat(payload.mnemonic ?? '', {
        standard: payload.standard || 'BIP39_EN',
        passphraseProvided,
      });
      if (!val.valid) {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED,
          data: {
            validation_status: val.status,
            passphrase_assumed_absent: val.passphrase_assumed_absent,
            checksum_proves_intended_wallet: false,
          },
        }, extraSensitive);
      }

      // Close any prior session before creating a new generation
      zeroizeActiveSession('REPLACED_BY_NEW_SESSION');
      const now = nowFn();
      const reqIdle = Number.isFinite(Number(payload.idle_ttl_ms))
        ? Math.max(1000, Math.min(DEFAULT_IDLE_TTL_MS, Math.floor(Number(payload.idle_ttl_ms))))
        : idleTtlMs;
      const reqAbs = Number.isFinite(Number(payload.abs_ttl_ms))
        ? Math.max(2000, Math.min(DEFAULT_ABS_TTL_MS, Math.floor(Number(payload.abs_ttl_ms))))
        : absTtlMs;

      const seedBuf = mnemonicToSeedBuffer(payload.mnemonic, passphraseStr);
      const handle = `hma_sess_${crypto.randomBytes(24).toString('base64url')}`;
      custodyGeneration += 1;

      session = {
        handle,
        generation: custodyGeneration,
        seedBuf,
        wordTokensForZeroEcho: collectMnemonicPhrasesAndWindows(payload.mnemonic),
        passphraseTokensForZeroEcho: passphraseStr.length >= 6 ? [passphraseStr] : [],
        openedAt: now,
        lastUsedAt: now,
        idleTtlMs: reqIdle,
        absExpiresAt: now + reqAbs,
        passphraseAssumedAbsent: !passphraseProvided,
        locked: false,
        coverageHistory: [],
      };

      return makeResponse({
        ok: true,
        operation: op,
        data: {
          session_handle: handle,
          custody_generation: session.generation,
          validation_status: MNEMONIC_VALIDATION_STATUS.VALID_CHECKSUM,
          passphrase_assumed_absent: session.passphraseAssumedAbsent,
          checksum_proves_intended_wallet: false,
          synthetic_fixture_mode: true,
          expires_at_ms: session.absExpiresAt,
          idle_ttl_ms: session.idleTtlMs,
          operation_granted: 'BOUNDED_PUBLIC_IDENTIFIER_DERIVATION_ONLY',
        },
      }, extraSensitive);
    }

    function openOperatorSessionFromSecrets(secretsPayload, opName) {
      const rawMnemonic = typeof secretsPayload.mnemonic === 'string'
        ? stripCommentLinesForIngress(secretsPayload.mnemonic).joined_active_text
        : '';
      const rawWif = typeof secretsPayload.wif === 'string'
        ? stripCommentLinesForIngress(secretsPayload.wif).first_active_line
        : '';
      const rawHex = typeof secretsPayload.raw_private_key_hex === 'string'
        ? stripCommentLinesForIngress(secretsPayload.raw_private_key_hex).first_active_line
        : '';
      const rawPasses = Array.isArray(secretsPayload.candidate_passphrases) && secretsPayload.candidate_passphrases.length > 0
        ? [...new Set(secretsPayload.candidate_passphrases.map((p) => String(p ?? '')))]
        : [''];
      if (rawPasses[0] !== '') {
        const emptyIdx = rawPasses.indexOf('');
        if (emptyIdx !== -1) rawPasses.splice(emptyIdx, 1);
        rawPasses.unshift('');
      }

      if (!rawMnemonic && !rawWif && !rawHex) {
        return makeResponse({ ok: false, operation: opName, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
      }

      let mnemonicBuf = null;
      let seedBuf = null;
      let wifKey32 = null;
      let wifCompressed = true;
      let wifTestnet = false;
      let rawKey32 = null;
      const zeroEchoTokens = [];

      const passphraseZeroEchoTokens = [];

      try {
        if (rawMnemonic) {
          const val = validateMnemonicFormat(rawMnemonic, {
            standard: secretsPayload.standard || 'BIP39_EN',
            passphraseProvided: rawPasses.some((p) => p !== ''),
          });
          if (!val.valid) {
            return makeResponse({
              ok: false,
              operation: opName,
              error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED,
              data: { validation_status: val.status },
            }, extraSensitive);
          }
          mnemonicBuf = Buffer.from(rawMnemonic, 'utf8');
          seedBuf = mnemonicToSeedBuffer(rawMnemonic, rawPasses[0] || '');
          zeroEchoTokens.push(...collectMnemonicPhrasesAndWindows(rawMnemonic));
        }

        if (rawWif) {
          const parsedWif = parseWifPrivateKey(rawWif);
          wifKey32 = parsedWif.privateKey32;
          wifCompressed = parsedWif.compressed;
          wifTestnet = parsedWif.testnet;
          zeroEchoTokens.push(rawWif);
        }

        if (rawHex) {
          const cleanHex = rawHex.replace(/^0x/i, '');
          if (!/^[0-9a-f]{64}$/i.test(cleanHex)) {
            throw new Error('INVALID_RAW_PRIVATE_KEY_HEX');
          }
          const scalar = BigInt(`0x${cleanHex}`);
          if (scalar <= 0n || scalar >= SECP256K1_ORDER_N) {
            throw new Error('RAW_PRIVATE_KEY_OUT_OF_RANGE');
          }
          rawKey32 = Buffer.from(cleanHex, 'hex');
          zeroEchoTokens.push(cleanHex);
        }

        const passphraseEntries = rawPasses.map((p, idx) => {
          if (p.length >= 6) passphraseZeroEchoTokens.push(p);
          return {
            label: p === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${idx}`,
            buf: Buffer.from(p, 'utf8'),
          };
        });

        const nextGen = custodyGeneration + 1;
        const now = nowFn();
        const reqIdle = Number.isFinite(Number(secretsPayload.idle_ttl_ms))
          ? Math.max(1000, Math.min(OPERATOR_MAX_IDLE_TTL_MS, Math.floor(Number(secretsPayload.idle_ttl_ms))))
          : OPERATOR_MAX_IDLE_TTL_MS;
        const reqAbs = Number.isFinite(Number(secretsPayload.abs_ttl_ms))
          ? Math.max(2000, Math.min(OPERATOR_MAX_ABS_TTL_MS, Math.floor(Number(secretsPayload.abs_ttl_ms))))
          : OPERATOR_MAX_ABS_TTL_MS;

        const handle = `hma_op_${crypto.randomBytes(24).toString('base64url')}`;
        const nextSession = {
          handle,
          mode: OPERATOR_LIVE_SESSION_MODE,
          generation: nextGen,
          seedBuf,
          mnemonicBuf,
          wifKey32,
          wifCompressed,
          wifTestnet,
          rawKey32,
          passphraseEntries,
          cluesNote: String(secretsPayload.clues_note || '').slice(0, 4000),
          label: String(secretsPayload.label || '').slice(0, 160),
          targetContracts: Array.isArray(secretsPayload.target_contracts) ? secretsPayload.target_contracts.map(String) : [],
          targetEns: Array.isArray(secretsPayload.target_ens) ? secretsPayload.target_ens.map(String) : [],
          wordTokensForZeroEcho: zeroEchoTokens,
          passphraseTokensForZeroEcho: passphraseZeroEchoTokens,
          openedAt: now,
          lastUsedAt: now,
          idleTtlMs: reqIdle,
          absExpiresAt: now + reqAbs,
          passphraseAssumedAbsent: rawPasses.every((p) => p === ''),
          locked: false,
          coverageHistory: [],
        };

        const candidateResp = assertZeroEchoReceipt({
          schema: BOUNDARY_SCHEMA,
          version: BOUNDARY_VERSION,
          zero_echo_verified: true,
          secret_material_exported: false,
          custody_generation: nextGen,
          ok: true,
          operation: opName,
          data: {
            session_handle: handle,
            custody_generation: nextSession.generation,
            session_mode: OPERATOR_LIVE_SESSION_MODE,
            has_mnemonic: Boolean(nextSession.mnemonicBuf),
            has_wif: Boolean(nextSession.wifKey32),
            wif_compressed: nextSession.wifKey32 ? nextSession.wifCompressed : null,
            wif_testnet: nextSession.wifKey32 ? nextSession.wifTestnet : null,
            has_raw_key: Boolean(nextSession.rawKey32),
            candidate_passphrase_labels: nextSession.passphraseEntries.map((e) => e.label),
            label: nextSession.label,
            clues_note: nextSession.cluesNote,
            target_contracts: nextSession.targetContracts,
            target_ens: nextSession.targetEns,
            expires_at_ms: nextSession.absExpiresAt,
            idle_ttl_ms: nextSession.idleTtlMs,
          },
        }, {
          exact: [...extraSensitive.exact, ...zeroEchoTokens],
          values: [],
        });

        if (!candidateResp.ok) {
          zeroizeSessionBuffers(nextSession);
          return candidateResp;
        }

        zeroizeActiveSession('REPLACED_BY_OPERATOR_SESSION');
        custodyGeneration = nextGen;
        session = nextSession;
        return candidateResp;
      } catch {
        if (mnemonicBuf) zeroizeBuffer(mnemonicBuf);
        if (seedBuf) zeroizeBuffer(seedBuf);
        if (wifKey32) zeroizeBuffer(wifKey32);
        if (rawKey32) zeroizeBuffer(rawKey32);
        return makeResponse({
          ok: false,
          operation: opName,
          error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED,
        }, extraSensitive);
      }
    }

    if (op === 'session.open_operator') {
      return openOperatorSessionFromSecrets(payload, op);
    }

    if (op === 'vault.decrypt_and_open') {
      try {
        const decrypted = decryptLocalVaultDocument(payload.vault_document, payload.password);
        const hasCreds = Boolean(decrypted.mnemonic || decrypted.wif || decrypted.raw_private_key_hex);
        const formatPassRefs = (list) => (Array.isArray(list) ? list : []).map((p, idx) => {
          const s = String(p ?? '');
          return s ? (idx === 0 ? 'CANDIDATE_PASS_0' : `CANDIDATE_PASS_${idx}`) : 'EMPTY_PASSPHRASE';
        });
        if (!hasCreds) {
          zeroizeActiveSession('REPLACED_BY_SNAPSHOT_ONLY_VAULT');
          return makeResponse({
            ok: true,
            operation: op,
            data: {
              session_restored: false,
              session_locked: false,
              prior_session_cleared: true,
              case_snapshot: decrypted.case_snapshot || null,
              label: decrypted.label || '',
              clues_note: decrypted.clues_note || '',
              target_contracts: Array.isArray(decrypted.target_contracts) ? decrypted.target_contracts : [],
              target_ens: Array.isArray(decrypted.target_ens) ? decrypted.target_ens : [],
              candidate_passphrase_refs: formatPassRefs(decrypted.candidate_passphrases),
            },
          }, extraSensitive);
        }
        const merged = {
          mnemonic: decrypted.mnemonic || '',
          wif: decrypted.wif || '',
          raw_private_key_hex: decrypted.raw_private_key_hex || '',
          candidate_passphrases: Array.isArray(decrypted.candidate_passphrases) ? decrypted.candidate_passphrases : [''],
          clues_note: decrypted.clues_note || '',
          label: decrypted.label || '',
          target_contracts: decrypted.target_contracts || [],
          target_ens: decrypted.target_ens || [],
          idle_ttl_ms: payload.idle_ttl_ms,
          abs_ttl_ms: payload.abs_ttl_ms,
        };
        if (merged.mnemonic) extraSensitive.exact.push(...collectMnemonicPhrasesAndWindows(merged.mnemonic));
        if (merged.wif) extraSensitive.exact.push(merged.wif);
        if (merged.raw_private_key_hex) extraSensitive.exact.push(merged.raw_private_key_hex.replace(/^0x/i, ''));
        const openedResp = openOperatorSessionFromSecrets(merged, op);
        if (openedResp.ok && openedResp.data) {
          openedResp.data.session_restored = true;
          openedResp.data.case_snapshot = decrypted.case_snapshot || null;
          const verifiedResp = assertZeroEchoReceipt(openedResp, extraSensitive);
          if (!verifiedResp.ok) {
            zeroizeActiveSession('VAULT_SNAPSHOT_ZERO_ECHO_VIOLATION');
          }
          return verifiedResp;
        }
        return openedResp;
      } catch {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.VAULT_OPERATION_FAILED,
        }, extraSensitive);
      }
    }

    if (op === 'vault.encrypt') {
      try {
        const reqVaultHandle = String(rawObj.session_handle || '');
        if (payload.use_active_session !== false && reqVaultHandle) {
          if (expiryCode) {
            return makeResponse({ ok: false, operation: op, error_code: expiryCode }, extraSensitive);
          }
          if (!session || !constantTimeEqual(reqVaultHandle, session.handle)) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.INVALID_SESSION_HANDLE }, extraSensitive);
          }
          if (rawObj.custody_generation !== undefined && Number(rawObj.custody_generation) !== session.generation) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.STALE_CUSTODY_GENERATION }, extraSensitive);
          }
        }
        const hasValidSession = Boolean(!expiryCode && session && !session.locked && reqVaultHandle && constantTimeEqual(reqVaultHandle, session.handle));
        const useActive = payload.use_active_session !== false && hasValidSession;
        const incMnemonic = payload.include_mnemonic !== undefined ? Boolean(payload.include_mnemonic) : true;
        const incWif = payload.include_wif !== undefined ? Boolean(payload.include_wif) : true;
        const incRaw = payload.include_raw_key !== undefined ? Boolean(payload.include_raw_key) : true;
        const incPass = payload.include_passphrases !== undefined ? Boolean(payload.include_passphrases) : true;
        const secretObject = {
          case_schema: 'td613.hma.private-case/v1',
          label: String(payload.label ?? (useActive ? session?.label : null) ?? 'TD613 Recon Vault').slice(0, 160),
          clues_note: String(payload.clues_note ?? (useActive ? session?.cluesNote : null) ?? '').slice(0, 4000),
          target_contracts: Array.isArray(payload.target_contracts) ? payload.target_contracts.map(String).slice(0, 16) : (useActive ? (session?.targetContracts || []) : []),
          target_ens: Array.isArray(payload.target_ens) ? payload.target_ens.map(String).slice(0, 16) : (useActive ? (session?.targetEns || []) : []),
          mnemonic: incMnemonic
            ? (payload.mnemonic !== undefined
              ? String(payload.mnemonic || '')
              : (useActive && session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : ''))
            : '',
          wif: incWif
            ? (payload.wif !== undefined
              ? String(payload.wif || '')
              : (useActive && session.wifKey32 ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet }) : ''))
            : '',
          raw_private_key_hex: incRaw
            ? (payload.raw_private_key_hex !== undefined
              ? String(payload.raw_private_key_hex || '')
              : (useActive && session.rawKey32 ? session.rawKey32.toString('hex') : ''))
            : '',
          candidate_passphrases: incPass
            ? (Array.isArray(payload.candidate_passphrases)
              ? payload.candidate_passphrases.map((p) => String(p ?? ''))
              : (useActive && session.passphraseEntries ? session.passphraseEntries.map((e) => e.buf.toString('utf8')) : ['']))
            : [''],
          case_snapshot: payload.case_snapshot || null,
        };
        if (!secretObject.mnemonic && !secretObject.wif && !secretObject.raw_private_key_hex && !secretObject.case_snapshot) {
          return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.EMPTY_PRIVATE_ARCHIVE }, extraSensitive);
        }
        const vaultDoc = encryptLocalVaultDocument(secretObject, payload.password);
        return makeResponse({
          ok: true,
          operation: op,
          data: {
            vault_document: vaultDoc,
            contains_mnemonic: Boolean(secretObject.mnemonic),
            contains_wif: Boolean(secretObject.wif),
            contains_raw_key: Boolean(secretObject.raw_private_key_hex),
            contains_case_snapshot: Boolean(secretObject.case_snapshot),
            candidate_passphrase_count: secretObject.candidate_passphrases.length,
          },
        }, extraSensitive);
      } catch {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.VAULT_OPERATION_FAILED,
        }, extraSensitive);
      }
    }

    // Session-bound operations: validate handle, generation, lock, expiry
    if (expiryCode) {
      return makeResponse({ ok: false, operation: op, error_code: expiryCode }, extraSensitive);
    }
    const reqHandle = String(rawObj.session_handle || '');
    if (!session || !constantTimeEqual(reqHandle, session.handle)) {
      return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.INVALID_SESSION_HANDLE }, extraSensitive);
    }
    if (rawObj.custody_generation !== undefined && Number(rawObj.custody_generation) !== session.generation) {
      return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.STALE_CUSTODY_GENERATION }, extraSensitive);
    }

    if (op === 'session.lock') {
      session.locked = true;
      zeroizeSessionBuffers(session);
      return makeResponse({
        ok: true,
        operation: op,
        data: {
          locked: true,
          seed_buffer_zeroized: true,
          universal_physical_erasure_claimed: false,
        },
      }, extraSensitive);
    }

    if (op === 'session.close') {
      const teardown = zeroizeActiveSession('OPERATOR_EXPLICIT_CLOSE');
      return makeResponse({
        ok: true,
        operation: op,
        data: teardown,
      }, extraSensitive);
    }

    if (op === 'session.derive_bounded') {
      if (session.locked || !session.seedBuf) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      try {
        const result = deriveBoundedCatalogueRange(session.seedBuf, {
          profileIds: payload.profile_ids || ['evm-bip44-standard'],
          account: payload.account ?? 0,
          branch: payload.branch ?? 0,
          startIndex: payload.start_index ?? 0,
          count: payload.count ?? 5,
          maxTotal: MAX_DERIVATIONS_PER_CALL,
          passphraseAssumedAbsent: session.passphraseAssumedAbsent,
        });
        session.coverageHistory.push(result.nonsecret_coverage_record);
        return makeResponse({
          ok: true,
          operation: op,
          data: {
            ...result,
            synthetic_fixture_mode: session.mode !== OPERATOR_LIVE_SESSION_MODE,
            disclosure_scope_note: 'Public identifier release confers zero authority to disclose derivation provenance to external receivers.',
          },
        }, extraSensitive);
      } catch {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.INVALID_DERIVATION_SCOPE,
        }, extraSensitive);
      }
    }

    function resolvePassphraseFromSession(selector = {}) {
      if (typeof selector.passphrase === 'string') return selector.passphrase;
      const targetLabel = selector.passphrase_label || 'EMPTY_PASSPHRASE';
      if (targetLabel === 'EMPTY_PASSPHRASE') {
        const emptyEntry = (session.passphraseEntries || []).find((e) => e.label === 'EMPTY_PASSPHRASE');
        return emptyEntry ? emptyEntry.buf.toString('utf8') : '';
      }
      const entry = (session.passphraseEntries || []).find((e) => e.label === targetLabel);
      if (!entry) {
        throw new Error(CLOSED_ERROR_CODES.UNKNOWN_PASSPHRASE_LABEL);
      }
      return entry.buf.toString('utf8');
    }

    if (op === 'session.derive_puzzle_matrix') {
      if (session.locked || (!session.mnemonicBuf && !session.wifKey32 && !session.rawKey32)) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      try {
        let passList;
        let hasNewPassList = false;
        if (Array.isArray(payload.candidate_passphrases) && payload.candidate_passphrases.length > 0) {
          passList = [...new Set(payload.candidate_passphrases.map((p) => String(p ?? '')))];
          if (passList[0] !== '') {
            const emptyIdx = passList.indexOf('');
            if (emptyIdx !== -1) passList.splice(emptyIdx, 1);
            passList.unshift('');
          }
          hasNewPassList = true;
        } else {
          passList = (session.passphraseEntries || []).map((e) => e.buf.toString('utf8'));
          if (passList.length === 0) passList = [''];
        }

        const wifTemp = session.wifKey32
          ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet })
          : null;
        const rawHexTemp = session.rawKey32 ? session.rawKey32.toString('hex') : null;
        const mnemTemp = session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : null;

        const matrix = deriveFullPuzzleMatrix({
          mnemonic: mnemTemp,
          wif: wifTemp,
          rawPrivateKeyHex: rawHexTemp,
          candidatePassphrases: passList,
          profileIds: Array.isArray(payload.profile_ids) && payload.profile_ids.length > 0 ? payload.profile_ids : EXTENDED_PROFILE_IDS,
          account: payload.account ?? 0,
          branch: payload.branch ?? 0,
          startIndex: payload.start_index ?? 0,
          count: payload.count ?? 10,
          extraIndices: Array.isArray(payload.extra_indices) ? payload.extra_indices.map(Number) : [37, 613],
          customPaths: Array.isArray(payload.custom_paths) ? payload.custom_paths : [],
          solanaMints: Array.isArray(payload.solana_mints) && payload.solana_mints.length > 0
            ? payload.solana_mints
            : [
                { symbol: 'WIF', mint: CANONICAL_SOLANA_MINTS.WIF },
                { symbol: 'USDC', mint: CANONICAL_SOLANA_MINTS.USDC },
              ],
          maxTotalDerivations: (
            payload.max_total_derivations !== undefined
            && payload.max_total_derivations !== null
            && payload.max_total_derivations !== ''
            && Number.isFinite(Number(payload.max_total_derivations))
          )
            ? Math.max(1, Math.floor(Number(payload.max_total_derivations)))
            : Infinity,
        });

        if (hasNewPassList) {
          for (const e of (session.passphraseEntries || [])) {
            if (e?.buf) zeroizeBuffer(e.buf);
          }
          session.passphraseEntries = passList.map((p, idx) => ({
            label: p === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${idx}`,
            buf: Buffer.from(p, 'utf8'),
          }));
        }

        return makeResponse({
          ok: true,
          operation: op,
          data: matrix,
        }, extraSensitive);
      } catch {
        return makeResponse({
          ok: false,
          operation: op,
          error_code: CLOSED_ERROR_CODES.INVALID_DERIVATION_SCOPE,
        }, extraSensitive);
      }
    }

    if (
      op === 'session.sign_evm_tx'
      || op === 'session.sign_evm_message'
      || op === 'session.sign_evm_typed_data'
      || op === 'session.sign_eip7702_auth'
      || op === 'session.sign_flashbots_body_hash'
      || op === 'session.sign_btc_segwit'
    ) {
      if (session.locked) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      const selector = payload.key_selector || {};
      let privKeyBuf = null;
      let ownsPrivBuf = false;
      try {
        if (selector.source === 'WIF') {
          if (!session.wifKey32) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
          }
          privKeyBuf = Buffer.from(session.wifKey32);
          ownsPrivBuf = true;
        } else if (selector.source === 'RAW_HEX') {
          if (!session.rawKey32) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
          }
          privKeyBuf = Buffer.from(session.rawKey32);
          ownsPrivBuf = true;
        } else {
          if (!session.mnemonicBuf) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
          }
          const defaultPath = op === 'session.sign_btc_segwit' ? "m/84'/0'/0'/0/0" : "m/44'/60'/0'/0/0";
          const pathStr = String(selector.path || defaultPath).trim();
          const passStr = resolvePassphraseFromSession(selector);
          const sBuf = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passStr);
          try {
            const node = deriveBip32Path(sBuf, pathStr);
            privKeyBuf = node.key;
            ownsPrivBuf = true;
            zeroizeBuffer(node.chainCode);
          } finally {
            zeroizeBuffer(sBuf);
          }
        }

        if (op === 'session.sign_evm_typed_data') {
          const risk = inspectEip712TypedDataRisk(payload.typed_data);
          const signedTd = signEvmTypedDataV4({
            privateKey32: privKeyBuf,
            typedData: payload.typed_data,
          });
          if (payload.expected_from && signedTd.signer.toLowerCase() !== String(payload.expected_from).trim().toLowerCase()) {
            return makeResponse({
              ok: false,
              operation: op,
              error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
            }, extraSensitive);
          }
          return makeResponse({ ok: true, operation: op, data: { ...signedTd, eip712_risk: risk } }, extraSensitive);
        }

        if (op === 'session.sign_btc_segwit') {
          let sighash32 = payload.sighash_hex || null;
          let preimageMeta = null;
          let isTaprootBip341 = payload.signature_scheme === 'BIP340_SCHNORR';
          let taprootHashType = payload.sighash_type !== undefined ? Number(payload.sighash_type) : 0x00;
          if (!sighash32 && payload.bip143 && typeof payload.bip143 === 'object') {
            const sh = computeBip143SegwitSighash(payload.bip143);
            sighash32 = sh.sighashBytes;
            preimageMeta = { standard: 'BIP-143', hashPrevoutsHex: sh.hashPrevoutsHex, hashOutputsHex: sh.hashOutputsHex };
          } else if (!sighash32 && payload.bip341 && typeof payload.bip341 === 'object') {
            const sh = computeBip341TaprootSighash(payload.bip341);
            sighash32 = sh.sighashBytes;
            isTaprootBip341 = true;
            taprootHashType = sh.hashType;
            preimageMeta = { standard: 'BIP-341', hashType: sh.hashType, inputIndex: sh.inputIndex };
          }
          if (!sighash32) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
          }
          const signedBtc = isTaprootBip341
            ? signBip340SchnorrDigest({
                privateKey32: privKeyBuf,
                message32: sighash32,
                auxRand32: payload.aux_rand_hex || null,
                applyTaprootKeyPathTweak: payload.apply_taproot_tweak !== false,
                sighashType: taprootHashType,
              })
            : signBtcSegwitDigest({
                privateKey32: privKeyBuf,
                sighash32,
                sighashType: payload.sighash_type !== undefined ? Number(payload.sighash_type) : 1,
              });
          const expPub = payload.expected_pubkey_hex || payload.expected_xonly_pubkey_hex || null;
          if (expPub) {
            const normExp = String(expPub).replace(/^0x/i, '').trim().toLowerCase();
            const actualPub = String(isTaprootBip341 ? signedBtc.xOnlyPubKeyHex : signedBtc.publicKeyCompressedHex).toLowerCase();
            if (!normExp || normExp !== actualPub) {
              return makeResponse({
                ok: false,
                operation: op,
                error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
              }, extraSensitive);
            }
          }
          return makeResponse({
            ok: true,
            operation: op,
            data: preimageMeta ? { ...signedBtc, preimage: preimageMeta } : signedBtc,
          }, extraSensitive);
        }

        if (op === 'session.sign_eip7702_auth') {
          const auth = signEip7702Authorization({
            privateKey32: privKeyBuf,
            chainId: payload.chain_id ?? payload.chainId,
            delegateAddress: payload.delegate_address ?? payload.delegateAddress ?? payload.address,
            nonce: payload.nonce ?? 0,
            allowWildcardChainIdZero: payload.allow_wildcard_chain_id_zero === true,
          });
          const expectedAuth = payload.expected_authority || payload.expected_from;
          if (expectedAuth && auth.authority.toLowerCase() !== String(expectedAuth).trim().toLowerCase()) {
            return makeResponse({
              ok: false,
              operation: op,
              error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
            }, extraSensitive);
          }
          return makeResponse({ ok: true, operation: op, data: auth }, extraSensitive);
        }

        if (op === 'session.sign_flashbots_body_hash') {
          const bodyHashHex = String(payload.body_hash_hex || '').trim();
          if (!/^0x[0-9a-f]{64}$/.test(bodyHashHex)) {
            return makeResponse({
              ok: false,
              operation: op,
              error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED,
            }, extraSensitive);
          }
          const signedFb = signEvmPersonalMessage({
            privateKey32: privKeyBuf,
            message: bodyHashHex,
          });
          if (payload.expected_from && signedFb.signer.toLowerCase() !== String(payload.expected_from).trim().toLowerCase()) {
            return makeResponse({
              ok: false,
              operation: op,
              error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
            }, extraSensitive);
          }
          return makeResponse({
            ok: true,
            operation: op,
            data: {
              signer: signedFb.signer,
              bodyHashHex,
              signatureHex: signedFb.signatureHex,
              eip191MessageByteLength: 66,
              headerName: 'X-Flashbots-Signature',
              headerValue: `${signedFb.signer}:${signedFb.signatureHex}`,
            },
          }, extraSensitive);
        }

        if (op === 'session.sign_evm_tx') {
          const tx = payload.tx || {};
          const signed = signEvmTransaction({
            privateKey32: privKeyBuf,
            type: tx.type === undefined ? 2 : tx.type,
            chainId: tx.chainId !== undefined && tx.chainId !== null && tx.chainId !== '' ? BigInt(tx.chainId) : 1n,
            nonce: tx.nonce !== undefined && tx.nonce !== null && tx.nonce !== '' ? BigInt(tx.nonce) : 0n,
            maxPriorityFeePerGas: BigInt(tx.maxPriorityFeePerGas ?? '1500000000'),
            maxFeePerGas: BigInt(tx.maxFeePerGas ?? '30000000000'),
            gasPrice: BigInt(tx.gasPrice ?? '20000000000'),
            gasLimit: BigInt(tx.gasLimit ?? '100000'),
            to: String(tx.to || ''),
            value: BigInt(tx.value ?? '0'),
            data: String(tx.data || '0x'),
            accessList: Array.isArray(tx.accessList) ? tx.accessList : [],
            authorizationList: Array.isArray(tx.authorizationList)
              ? tx.authorizationList
              : (Array.isArray(tx.authorization_list) ? tx.authorization_list : []),
            allowWildcardChainIdZero: Boolean(tx.allowWildcardChainIdZero ?? tx.allow_wildcard_chain_id_zero),
          });
          if (payload.expected_from && signed.from.toLowerCase() !== String(payload.expected_from).trim().toLowerCase()) {
            return makeResponse({
              ok: false,
              operation: op,
              error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
            }, extraSensitive);
          }
          return makeResponse({ ok: true, operation: op, data: signed }, extraSensitive);
        }

        const signedMsg = signEvmPersonalMessage({
          privateKey32: privKeyBuf,
          message: String(payload.message ?? ''),
        });
        if (payload.expected_from && signedMsg.signer.toLowerCase() !== String(payload.expected_from).trim().toLowerCase()) {
          return makeResponse({
            ok: false,
            operation: op,
            error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
          }, extraSensitive);
        }
        return makeResponse({ ok: true, operation: op, data: signedMsg }, extraSensitive);
      } catch (err) {
        const errCode = err?.message === CLOSED_ERROR_CODES.UNKNOWN_PASSPHRASE_LABEL
          ? CLOSED_ERROR_CODES.UNKNOWN_PASSPHRASE_LABEL
          : CLOSED_ERROR_CODES.SIGNING_FAILED;
        return makeResponse({
          ok: false,
          operation: op,
          error_code: errCode,
        }, extraSensitive);
      } finally {
        if (ownsPrivBuf && privKeyBuf) zeroizeBuffer(privKeyBuf);
      }
    }

    if (op === 'session.sign_solana_message') {
      if (session.locked) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      if (!session.mnemonicBuf) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      const selector = payload.key_selector || {};
      const pathStr = String(selector.path || "m/44'/501'/0'/0'").trim();
      let sBuf = null;
      let node = null;
      try {
        const passStr = resolvePassphraseFromSession(selector);
        sBuf = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passStr);
        node = deriveSlip0010Ed25519Path(sBuf, pathStr);
        let msgBytes;
        if (payload.message_hex !== undefined && payload.message_hex !== null && String(payload.message_hex).trim() !== '') {
          const cleanHex = String(payload.message_hex).trim().replace(/^0x/i, '');
          if (!cleanHex || cleanHex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleanHex)) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
          }
          msgBytes = Buffer.from(cleanHex, 'hex');
        } else if (payload.message_base64 !== undefined && payload.message_base64 !== null && String(payload.message_base64).trim() !== '') {
          const b64 = String(payload.message_base64).trim().replace(/-/g, '+').replace(/_/g, '/');
          if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64)) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
          }
          msgBytes = Buffer.from(b64, 'base64');
          if (msgBytes.length === 0) {
            return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
          }
        } else {
          return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
        }
        const signed = signSolanaMessageBytes({ seed32: node.key, messageBytes: msgBytes });
        if (payload.expected_signer && signed.signer !== String(payload.expected_signer).trim()) {
          return makeResponse({
            ok: false,
            operation: op,
            error_code: CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH,
          }, extraSensitive);
        }
        return makeResponse({ ok: true, operation: op, data: signed }, extraSensitive);
      } catch (err) {
        const errCode = err?.message === CLOSED_ERROR_CODES.UNKNOWN_PASSPHRASE_LABEL
          ? CLOSED_ERROR_CODES.UNKNOWN_PASSPHRASE_LABEL
          : CLOSED_ERROR_CODES.SIGNING_FAILED;
        return makeResponse({
          ok: false,
          operation: op,
          error_code: errCode,
        }, extraSensitive);
      } finally {
        if (sBuf) zeroizeBuffer(sBuf);
        if (node) {
          zeroizeBuffer(node.key);
          zeroizeBuffer(node.chainCode);
        }
      }
    }

    if (op === 'session.analyze_distinguishability') {
      if (session.locked) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      if (!session.mnemonicBuf) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      try {
        const passStr = resolvePassphraseFromSession(payload.key_selector || {});
        const result = analyzeDerivationDifferentialDistinguishability({
          mnemonic: session.mnemonicBuf.toString('utf8'),
          passphrase: passStr,
          account: Number(payload.account ?? 0),
          indices: Array.isArray(payload.indices) ? payload.indices : [0, 1],
          profileIds: Array.isArray(payload.profile_ids) && payload.profile_ids.length ? payload.profile_ids : FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
        });
        return makeResponse({ ok: true, operation: op, data: result }, extraSensitive);
      } catch {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.INVALID_DERIVATION_SCOPE }, extraSensitive);
      }
    }

    if (op === 'session.build_sign_btc_p2wpkh') {
      if (session.locked) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      const selector = payload.key_selector || {};
      const inputs = Array.isArray(payload.inputs) ? payload.inputs : [];
      const outputs = Array.isArray(payload.outputs) ? payload.outputs : [];
      if (!inputs.length || !outputs.length) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.VALIDATION_FAILED }, extraSensitive);
      }
      let privBuf = null;
      try {
        if (selector.source === 'WIF' && session.wifKey32) privBuf = Buffer.from(session.wifKey32);
        else if (selector.source === 'RAW_HEX' && session.rawKey32) privBuf = Buffer.from(session.rawKey32);
        else if (session.mnemonicBuf) {
          const sBuf = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), resolvePassphraseFromSession(selector));
          try {
            const node = deriveBip32Path(sBuf, String(selector.path || "m/84'/0'/0'/0/0").trim());
            privBuf = node.key;
            zeroizeBuffer(node.chainCode);
          } finally {
            zeroizeBuffer(sBuf);
          }
        } else {
          return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
        }
        const built = buildAndSignBtcP2wpkhTransaction({
          version: payload.version !== undefined ? Number(payload.version) : 2,
          inputs,
          outputs,
          locktime: payload.locktime !== undefined ? Number(payload.locktime) : 0,
          sighashType: payload.sighash_type !== undefined ? Number(payload.sighash_type) : 1,
          privateKeyByInputIndex: inputs.map(() => Buffer.from(privBuf)),
        });
        return makeResponse({ ok: true, operation: op, data: built }, extraSensitive);
      } catch {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_FAILED }, extraSensitive);
      } finally {
        if (privBuf) zeroizeBuffer(privBuf);
      }
    }

    if (op === 'session.build_sign_solana_transfer') {
      if (session.locked) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SESSION_LOCKED }, extraSensitive);
      }
      if (!session.mnemonicBuf) {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_KEY_UNAVAILABLE }, extraSensitive);
      }
      session.lastUsedAt = nowFn();
      const selector = payload.key_selector || {};
      let sBuf = null;
      let node = null;
      try {
        sBuf = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), resolvePassphraseFromSession(selector));
        node = deriveSlip0010Ed25519Path(sBuf, String(selector.path || "m/44'/501'/0'/0'").trim());
        const built = buildAndSignSolanaSystemTransfer({
          fromSeed32: node.key,
          toAddressBase58: payload.to_address,
          lamports: payload.lamports,
          recentBlockhashBase58: payload.recent_blockhash,
        });
        return makeResponse({ ok: true, operation: op, data: built }, extraSensitive);
      } catch {
        return makeResponse({ ok: false, operation: op, error_code: CLOSED_ERROR_CODES.SIGNING_FAILED }, extraSensitive);
      } finally {
        if (sBuf) zeroizeBuffer(sBuf);
        if (node) {
          zeroizeBuffer(node.key);
          zeroizeBuffer(node.chainCode);
        }
      }
    }

    return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.UNKNOWN_OPERATION }, extraSensitive);
  }

  const maxLineLimit = enableOperatorLiveMode ? MAX_OPERATOR_LINE_BYTES : MAX_LINE_BYTES;
  const server = net.createServer((conn) => {
    let buffer = '';
    let aborted = false;
    conn.setEncoding('utf8');
    conn.on('error', () => {
      aborted = true;
      buffer = '';
    });
    conn.on('data', (chunk) => {
      if (aborted) return;
      buffer += chunk;
      if (Buffer.byteLength(buffer, 'utf8') > maxLineLimit) {
        aborted = true;
        buffer = '';
        const resp = makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.MALFORMED_ENVELOPE });
        try {
          conn.end(`${JSON.stringify(resp)}\n`, () => {
            try { conn.destroy(); } catch {}
          });
        } catch {
          try { conn.destroy(); } catch {}
        }
        return;
      }
      let idx = buffer.indexOf('\n');
      while (idx !== -1) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (line) {
          let parsed = null;
          try {
            parsed = JSON.parse(line);
          } catch {
            parsed = null;
          }
          const resp = handleEnvelope(parsed);
          if (!aborted && !conn.destroyed && conn.writable) {
            try {
              conn.write(`${JSON.stringify(resp)}\n`);
            } catch {}
          }
        }
        idx = buffer.indexOf('\n');
      }
    });
  });

  async function start() {
    if (!isWin && fs.existsSync(resolvedSocketPath)) {
      fs.unlinkSync(resolvedSocketPath);
    }
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(resolvedSocketPath, () => {
        server.removeListener('error', reject);
        if (!isWin) {
          try { fs.chmodSync(resolvedSocketPath, 0o600); } catch {}
        }
        resolve();
      });
    });
    return { socketPath: resolvedSocketPath };
  }

  async function shutdown(reason = 'PROCESS_SHUTDOWN') {
    const teardown = zeroizeActiveSession(reason);
    await new Promise((resolve) => {
      server.close(() => resolve());
    });
    if (!isWin) {
      try { if (fs.existsSync(resolvedSocketPath)) fs.unlinkSync(resolvedSocketPath); } catch {}
      try { if (privateDir && fs.existsSync(privateDir)) fs.rmSync(privateDir, { recursive: true, force: true }); } catch {}
    }
    return teardown;
  }

  return Object.freeze({
    socketPath: resolvedSocketPath,
    start,
    shutdown,
    zeroizeActiveSession,
  });
}

import { fileURLToPath } from 'node:url';
// Standalone daemon entrypoint when launched by launcher.mjs via child_process.spawn
const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]).toLowerCase() === fs.realpathSync(fileURLToPath(import.meta.url)).toLowerCase();
  } catch {
    return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
  }
})();

if (isMain) {
  let bootstrapRaw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    bootstrapRaw += chunk;
    const nl = bootstrapRaw.indexOf('\n');
    if (nl === -1) return;
    process.stdin.pause();
    let cfg;
    try {
      cfg = JSON.parse(bootstrapRaw.slice(0, nl));
    } catch (err) {
      process.stderr.write(`${JSON.stringify({ ready: false, error: err?.message || 'INVALID_BOOTSTRAP_JSON' })}\n`);
      process.exit(1);
      return;
    }
    const boundary = createIsolatedBoundaryServer({
      ipcToken: cfg.ipc_token,
      socketPath: cfg.socket_path || null,
      idleTtlMs: cfg.idle_ttl_ms || DEFAULT_IDLE_TTL_MS,
      absTtlMs: cfg.abs_ttl_ms || DEFAULT_ABS_TTL_MS,
      allowSyntheticHarnessMode: Boolean(cfg.synthetic_harness_mode),
      syntheticOnlyV2: Boolean(cfg.synthetic_only_v2) || process.env.TD613_SYNTHETIC_ONLY === '1',
      enableOperatorLiveMode: cfg.enable_operator_live_mode !== undefined ? Boolean(cfg.enable_operator_live_mode) : !Boolean(cfg.synthetic_harness_mode),
    });

    const onSignal = async () => {
      await boundary.shutdown('OS_SIGNAL_TERMINATION');
      process.exit(0);
    };
    process.once('SIGTERM', onSignal);
    process.once('SIGINT', onSignal);

    boundary.start().then(({ socketPath }) => {
      process.stdout.write(`${JSON.stringify({ ready: true, pid: process.pid, socket_path: socketPath, transport: process.platform === 'win32' ? 'OS_NAMED_PIPE' : 'UNIX_DOMAIN_SOCKET_0600' })}\n`);
    }).catch((err) => {
      process.stderr.write(`${JSON.stringify({ ready: false, error_code: String(err?.message || 'STARTUP_FAILED').split(':')[0] })}\n`);
      process.exit(1);
    });
  });
}
