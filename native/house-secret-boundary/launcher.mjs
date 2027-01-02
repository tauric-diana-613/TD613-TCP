// TD613 · The House of Many Addresses — Private Native Boundary Launcher & IPC Client
//
// Enforces:
// 1. Release manifest byte-identity verification BEFORE spawning daemon.mjs.
// 2. Rejection of attached debuggers, inspector flags, NODE_OPTIONS hooks, and dev-server env.
// 3. Scrubbed child-process environment and private stdin IPC token bootstrap (zero CLI argv secret).
// 4. OS-authenticated local IPC client (Named Pipe on Windows / mode-0600 UDS on POSIX).
// 5. Generation-scoped lifecycle termination integrated cleanly with Recon Salon Verified Exit.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOUNDARY_SCHEMA, CLOSED_ERROR_CODES, detectAttachedDevInstrumentation } from './daemon.mjs';
import { verifyReleaseManifest } from './manifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function scrubChildEnv(baseEnv = process.env) {
  const safe = {};
  const allow = ['PATH', 'Path', 'SYSTEMROOT', 'SystemRoot', 'COMSPEC', 'TEMP', 'TMP', 'TMPDIR', 'HOME', 'USERPROFILE'];
  for (const k of allow) {
    if (baseEnv[k] !== undefined) safe[k] = baseEnv[k];
  }
  return safe;
}

export function sendIpcRequest({ socketPath, ipcToken, operation, sessionHandle = null, custodyGeneration = undefined, payload = {}, ipcNonce = null, timeoutMs = 5000 }) {
  return new Promise((resolve, reject) => {
    const nonce = ipcNonce || `nonce_${crypto.randomBytes(12).toString('base64url')}`;
    const envelope = {
      schema: BOUNDARY_SCHEMA,
      ipc_token: ipcToken,
      ipc_nonce: nonce,
      operation,
      ...(sessionHandle ? { session_handle: sessionHandle } : {}),
      ...(custodyGeneration !== undefined ? { custody_generation: custodyGeneration } : {}),
      payload,
    };

    const client = net.createConnection(socketPath);
    let buf = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        client.destroy();
        reject(new Error('IPC_REQUEST_TIMEOUT'));
      }
    }, timeoutMs);

    client.setEncoding('utf8');
    client.on('connect', () => {
      client.write(`${JSON.stringify(envelope)}\n`);
    });
    client.on('data', (chunk) => {
      buf += chunk;
      const nl = buf.indexOf('\n');
      if (nl !== -1 && !settled) {
        settled = true;
        clearTimeout(timer);
        const raw = buf.slice(0, nl);
        client.end();
        try {
          resolve(JSON.parse(raw));
        } catch (err) {
          reject(err);
        }
      }
    });
    client.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
    client.on('close', () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error('IPC_SOCKET_CLOSED_WITHOUT_RESPONSE'));
      }
    });
  });
}

export async function launchIsolatedBoundary({
  boundaryDir = __dirname,
  manifestPath = path.join(boundaryDir, 'release-manifest.json'),
  trustedPublicKeyPem = null,
  idleTtlMs = 5 * 60 * 1000,
  absTtlMs = 20 * 60 * 1000,
  syntheticHarnessMode = false,
  syntheticOnlyV2 = (process.env.TD613_SYNTHETIC_ONLY === '1'),
  enableOperatorLiveMode = !syntheticHarnessMode,
  envCheckOverride = process.env,
  execArgvOverride = process.execArgv,
} = {}) {
  // 1. Reject attached development instrumentation / debuggers
  const instrumentation = detectAttachedDevInstrumentation(envCheckOverride, execArgvOverride);
  if (instrumentation.detected) {
    throw new Error(`${CLOSED_ERROR_CODES.DEV_INSTRUMENTATION_REJECTED}:${instrumentation.reasons.join(',')}`);
  }

  // 2. Verify release manifest byte identity
  const manifestCheck = verifyReleaseManifest({ boundaryDir, manifestPath, trustedPublicKeyPem });
  if (!manifestCheck.verified) {
    throw new Error(`MANIFEST_VERIFICATION_FAILED:${manifestCheck.status}:${manifestCheck.mismatches.join(',')}`);
  }

  const ipcToken = crypto.randomBytes(32).toString('base64url');
  const daemonPath = path.join(boundaryDir, 'daemon.mjs');
  const child = spawn(process.execPath, [daemonPath], {
    cwd: boundaryDir,
    env: scrubChildEnv(process.env),
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });

  const readyInfo = await new Promise((resolve, reject) => {
    let stdoutBuf = '';
    let stderrBuf = '';
    const timeout = setTimeout(() => {
      try { child.kill(); } catch {}
      reject(new Error('BOUNDARY_STARTUP_TIMEOUT'));
    }, 8000);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.on('error', (err) => {
      clearTimeout(timeout);
      try { child.kill(); } catch {}
      reject(err);
    });
    child.stdin.on('error', () => {});
    child.stdout.on('data', (chunk) => {
      stdoutBuf += chunk;
      const nl = stdoutBuf.indexOf('\n');
      if (nl !== -1) {
        clearTimeout(timeout);
        try {
          resolve(JSON.parse(stdoutBuf.slice(0, nl)));
        } catch (err) {
          try { child.kill(); } catch {}
          reject(err);
        }
      }
    });
    child.stderr.on('data', (chunk) => { stderrBuf += chunk; });
    child.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`BOUNDARY_EXITED_EARLY:${code}:${stderrBuf.trim()}`));
    });

    // Private stdin bootstrap — IPC token never appears in argv or environment variables
    const synOnly = Boolean(syntheticOnlyV2);
    child.stdin.write(`${JSON.stringify({
      ipc_token: ipcToken,
      idle_ttl_ms: idleTtlMs,
      abs_ttl_ms: absTtlMs,
      synthetic_harness_mode: Boolean(syntheticHarnessMode || synOnly),
      synthetic_only_v2: synOnly,
      enable_operator_live_mode: synOnly ? false : Boolean(enableOperatorLiveMode),
    })}\n`);
    child.stdin.end();
  });

  if (!readyInfo?.ready || !readyInfo.socket_path) {
    try { child.kill(); } catch {}
    throw new Error('BOUNDARY_NOT_READY');
  }

  let terminated = false;
  let activeHandle = null;
  let activeGeneration = 0;

  async function call(operation, payload = {}, opts = {}) {
    if (terminated) {
      throw new Error('BOUNDARY_PROCESS_TERMINATED');
    }
    const resp = await sendIpcRequest({
      socketPath: readyInfo.socket_path,
      ipcToken: opts.ipcTokenOverride ?? ipcToken,
      operation,
      sessionHandle: opts.sessionHandleOverride !== undefined ? opts.sessionHandleOverride : activeHandle,
      custodyGeneration: opts.custodyGenerationOverride !== undefined ? opts.custodyGenerationOverride : activeGeneration,
      payload,
      ipcNonce: opts.ipcNonce || null,
      timeoutMs: opts.timeoutMs || 20_000,
    });
    if ((operation === 'session.open_synthetic' || operation === 'session.open_operator' || (operation === 'vault.decrypt_and_open' && resp.data?.session_restored !== false)) && resp.ok && resp.data?.session_handle) {
      activeHandle = resp.data.session_handle;
      activeGeneration = resp.data.custody_generation;
    } else if (operation === 'vault.decrypt_and_open' && resp.ok && resp.data?.session_restored === false) {
      activeHandle = null;
      if (resp.data?.custody_generation !== undefined) activeGeneration = resp.data.custody_generation;
    } else if ((operation === 'session.close' && resp.ok) || resp.error_code === 'SESSION_EXPIRED' || resp.operation === 'REDACTED_RECEIPT_FAIL_CLOSED') {
      activeHandle = null;
      if (resp.custody_generation !== undefined) activeGeneration = resp.custody_generation;
    }
    return resp;
  }

  async function terminate() {
    if (terminated) return { terminated: true, already_terminated: true, exit_code: child.exitCode };
    try {
      if (activeHandle) {
        await call('session.close', {});
      }
    } catch {}
    terminated = true;
    activeHandle = null;
    await new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      const t = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch {}
        resolve();
      }, 2000);
      child.once('exit', () => { clearTimeout(t); resolve(); });
      try { child.kill('SIGTERM'); } catch { clearTimeout(t); resolve(); }
    });
    return {
      terminated: true,
      already_terminated: false,
      pid: child.pid,
      exit_code: child.exitCode,
      universal_physical_erasure_claimed: false,
    };
  }

  return Object.freeze({
    pid: child.pid,
    socketPath: readyInfo.socket_path,
    transport: readyInfo.transport,
    manifestVerification: manifestCheck,
    call,
    terminate,
    getActiveHandle: () => activeHandle,
    getActiveGeneration: () => activeGeneration,
  });
}
