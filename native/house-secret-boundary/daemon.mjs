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
// - V2 Constitutional Boundary: requires synthetic_fixture_declaration === true; rejects live
//   external third-party recovery workflows.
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
  deriveBoundedCatalogueRange,
  mnemonicToSeedBuffer,
  validateMnemonicFormat,
  zeroizeBuffer,
} from './crypto-profiles.mjs';

export const BOUNDARY_SCHEMA = 'td613.hma.native-secret-boundary/v1';
export const BOUNDARY_VERSION = '1.0.0-v2-synthetic-only';

export const ALLOWED_IPC_OPERATIONS = Object.freeze([
  'boundary.status',
  'session.open_synthetic',
  'session.validate_format',
  'session.derive_bounded',
  'session.lock',
  'session.close',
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

const ALLOWED_OP_SET = new Set(ALLOWED_IPC_OPERATIONS);
const MAX_LINE_BYTES = 32_768;
const MAX_DERIVATIONS_PER_CALL = 64;
const DEFAULT_IDLE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_ABS_TTL_MS = 20 * 60 * 1000;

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
} = {}) {
  if (!ipcToken || String(ipcToken).length < 24) {
    throw new Error('BOUNDARY_IPC_TOKEN_REQUIRED_MIN_24');
  }

  const inst = detectAttachedDevInstrumentation();
  if (inst.detected && !allowSyntheticHarnessMode) {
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

  function zeroizeActiveSession(reason = 'CLOSED') {
    if (!session) return { had_session: false, zeroized: false, reason };
    if (session.seedBuf) zeroizeBuffer(session.seedBuf);
    session.seedBuf = null;
    session.wordTokensForZeroEcho = [];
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

  function collectSensitiveWords(rawText) {
    const words = String(rawText ?? '').normalize('NFKD').trim().split(/\s+/).filter((w) => w.length >= 4);
    return [...new Set(words)];
  }

  function assertZeroEchoReceipt(receiptObj, extraSensitive = []) {
    const serialized = JSON.stringify(receiptObj);
    const forbidden = [
      ...extraSensitive,
      ...(session?.wordTokensForZeroEcho || []),
      ipcToken,
    ].filter((tok) => typeof tok === 'string' && tok.length >= 4);

    for (const tok of forbidden) {
      if (serialized.includes(tok)) {
        // Hard fail-closed replacement if any sensitive token ever touched a receipt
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
    return receiptObj;
  }

  function makeResponse(base, extraSensitive = []) {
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
    const extraSensitive = [];
    if (rawObj?.payload?.mnemonic) extraSensitive.push(...collectSensitiveWords(rawObj.payload.mnemonic));
    if (rawObj?.payload?.passphrase && String(rawObj.payload.passphrase).length >= 4) {
      extraSensitive.push(String(rawObj.payload.passphrase));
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
    if (/(?:sign|broadcast|eval|exec|script|fetch|http|export_priv|xprv|xpub|seed|raw_key)/i.test(op)) {
      return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.PROHIBITED_OPERATION }, extraSensitive);
    }
    if (!ALLOWED_OP_SET.has(op)) {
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
          synthetic_only_v2_enforced: true,
          external_third_party_mnemonics_prohibited: true,
          catalogue_version: PROFILE_CATALOGUE_VERSION,
          profile_count: WALLET_PROFILE_CATALOGUE.length,
          allowed_operations: ALLOWED_IPC_OPERATIONS,
          prohibited_capabilities: PROHIBITED_CAPABILITIES,
          platform_posture: PLATFORM_SECURITY_POSTURE,
          session_active: Boolean(session && !session.locked),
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
        wordTokensForZeroEcho: collectSensitiveWords(payload.mnemonic),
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
      if (session.seedBuf) zeroizeBuffer(session.seedBuf);
      session.seedBuf = null;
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
            synthetic_fixture_mode: true,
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

    return makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.UNKNOWN_OPERATION }, extraSensitive);
  }

  const server = net.createServer((conn) => {
    let buffer = '';
    conn.setEncoding('utf8');
    conn.on('data', (chunk) => {
      buffer += chunk;
      if (Buffer.byteLength(buffer, 'utf8') > MAX_LINE_BYTES) {
        const resp = makeResponse({ ok: false, operation: 'REJECTED', error_code: CLOSED_ERROR_CODES.MALFORMED_ENVELOPE });
        conn.end(`${JSON.stringify(resp)}\n`);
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
          conn.write(`${JSON.stringify(resp)}\n`);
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
    const cfg = JSON.parse(bootstrapRaw.slice(0, nl));
    const boundary = createIsolatedBoundaryServer({
      ipcToken: cfg.ipc_token,
      socketPath: cfg.socket_path || null,
      idleTtlMs: cfg.idle_ttl_ms || DEFAULT_IDLE_TTL_MS,
      absTtlMs: cfg.abs_ttl_ms || DEFAULT_ABS_TTL_MS,
      allowSyntheticHarnessMode: Boolean(cfg.synthetic_harness_mode),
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
