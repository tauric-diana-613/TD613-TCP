#!/usr/bin/env node
// TD613 · Recon Salon · House of Many Addresses (V3 Operator-Secret Localhost Bridge)
//
// Strictly binds to 127.0.0.1 (never 0.0.0.0) and pairs:
//   1. Static Recon Salon Observatory serving from `app/`
//   2. Operator-Secret authenticated `/local-api/*` control plane (Host + Origin + SameSite=Strict
//      HMAC cookie + per-session CSRF header to defeat DNS rebinding & cross-tab CSRF)
//   3. Separate-process OS-authenticated IPC (`daemon.mjs` via Named Pipe / mode-0600 UDS)
//      holding mnemonics, WIF keys, raw keys, and AES-256-GCM vaults strictly in volatile RAM
//   4. Live multi-chain RPC & blinded-contract forensic analyzer (`live-chain-analyzer.mjs`)
//      which receives ONLY public addresses, contract addresses, ENS names, and signed raw tx hex.
//
// Zero external npm dependencies. Never writes secrets to disk, logs, browser storage, or telemetry.

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchIsolatedBoundary } from './launcher.mjs';
import {
  DEFAULT_RPC_PRESETS,
  analyzeEvmBytecodeStatic,
  broadcastSignedEvmTransactionLive,
  harvestBitcoinAddressesLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  inspectEnsNameLive,
  inspectEvmContractLive,
  simulateEvmTransactionLive,
  synthesizePuzzleFindings,
} from './live-chain-analyzer.mjs';
import {
  CANONICAL_SOLANA_MINTS,
  EXTENDED_PROFILE_IDS,
  encodeErc20Calldata,
} from './live-operator-crypto.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_APP_DIR = path.join(REPO_ROOT, 'app');

export const LOCAL_BRIDGE_SCHEMA = 'td613.hma.operator-localhost-bridge/v3';
const COOKIE_NAME = 'td613_local_op_session';
const MAX_HTTP_BODY_BYTES = 512_000;
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
});

function constantTimeEqual(a, b) {
  const ba = Buffer.from(String(a ?? ''), 'utf8');
  const bb = Buffer.from(String(b ?? ''), 'utf8');
  if (ba.length === 0 || ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function parseCookies(cookieHeader) {
  const out = {};
  for (const part of String(cookieHeader || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

function readJsonBody(req, maxBytes = MAX_HTTP_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(new Error('HTTP_BODY_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('HTTP_INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function setSecurityHeaders(res, contentType = 'application/json; charset=utf-8') {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  setSecurityHeaders(res, 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export async function createOperatorLocalhostBridge({
  port = 6133,
  appDir = DEFAULT_APP_DIR,
  operatorSecret = null,
  ownerSecret = null,
  boundaryDir = __dirname,
  fetchImpl = globalThis.fetch,
  syntheticHarnessMode = false,
  idleTtlMs = 30 * 60 * 1000,
  absTtlMs = 4 * 60 * 60 * 1000,
} = {}) {
  const configuredAccess = String(operatorSecret || process.env.TD613_RECON_SALON_ACCESS_SECRET || '').trim();
  const configuredOwner = String(ownerSecret || process.env.TD613_RECON_SALON_OWNER_SECRET || '').trim();
  const ephemeralGenerated = !configuredAccess && !configuredOwner;
  const activeAccessSecret = configuredAccess || (ephemeralGenerated ? `td613_op_${crypto.randomBytes(24).toString('base64url')}` : '');
  const signingKey = crypto.randomBytes(32);

  // Launch separate-process native boundary daemon in explicit operator live mode
  const boundary = await launchIsolatedBoundary({
    boundaryDir,
    idleTtlMs,
    absTtlMs,
    syntheticHarnessMode,
    enableOperatorLiveMode: true,
  });

  // In-memory authenticated HTTP operator sessions (strictly local loopback)
  const sessions = new Map(); // sid -> { sid, role, csrfToken, createdAt, expiresAt }
  let lastBroadcasts = [];
  let closed = false;

  function signSessionId(sid) {
    const mac = crypto.createHmac('sha256', signingKey).update(sid).digest('base64url');
    return `${sid}.${mac}`;
  }

  function verifySessionCookie(req) {
    const cookies = parseCookies(req.headers.cookie);
    const raw = cookies[COOKIE_NAME];
    if (!raw || !raw.includes('.')) return null;
    const [sid, mac] = raw.split('.');
    if (!sid || !mac) return null;
    const expectedMac = crypto.createHmac('sha256', signingKey).update(sid).digest('base64url');
    if (!constantTimeEqual(mac, expectedMac)) return null;
    const rec = sessions.get(sid);
    if (!rec) return null;
    if (Date.now() >= rec.expiresAt) {
      sessions.delete(sid);
      return null;
    }
    return rec;
  }

  function isValidLoopbackHost(req, boundPort) {
    const host = String(req.headers.host || '').trim().toLowerCase();
    return host === `127.0.0.1:${boundPort}` || host === `localhost:${boundPort}`;
  }

  function isValidLoopbackOrigin(req, boundPort) {
    const origin = String(req.headers.origin || '').trim().toLowerCase();
    if (!origin) return true;
    return origin === `http://127.0.0.1:${boundPort}` || origin === `http://localhost:${boundPort}`;
  }

  let boundPort = port;

  const server = http.createServer(async (req, res) => {
    try {
      if (!isValidLoopbackHost(req, boundPort) || !isValidLoopbackOrigin(req, boundPort)) {
        return sendJson(res, 403, {
          schema: LOCAL_BRIDGE_SCHEMA,
          ok: false,
          error_code: 'LOOPBACK_ORIGIN_OR_HOST_REJECTED',
        });
      }

      const urlObj = new URL(req.url || '/', `http://127.0.0.1:${boundPort}`);
      const pathname = urlObj.pathname;

      // Hosted Vercel operator-session probe gracefully resolves as local-bridge anonymous on loopback
      if (pathname === '/api/khonapolit') {
        return sendJson(res, 200, {
          ok: true,
          execution_boundary: 'PUBLIC_UNAUTHENTICATED',
          session: { authenticated: false },
          receipt: { receipt_digest: 'local-operator-bridge-standalone-loopback' },
        });
      }

      // ---------------------------------------------------------------------
      // Local Operator Control Plane (`/local-api/*`)
      // ---------------------------------------------------------------------
      if (pathname.startsWith('/local-api/')) {
        const authSess = verifySessionCookie(req);

        // 1. Public loopback status (zero secrets; detects bridge presence)
        if (req.method === 'GET' && pathname === '/local-api/status') {
          const bStatus = await boundary.call('boundary.status', {});
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            local_operator_bridge: true,
            loopback_only: true,
            authenticated: Boolean(authSess),
            role: authSess?.role || null,
            csrf_token: authSess ? authSess.csrfToken : null,
            secret_source: ephemeralGenerated ? 'EPHEMERAL_TERMINAL_TOKEN' : 'OPERATOR_ENV_SECRET',
            daemon_transport: boundary.transport,
            daemon_pid: boundary.pid,
            manifest_sha256: boundary.manifestVerification.manifest_sha256,
            vault_session_active: Boolean(bStatus.ok && bStatus.data?.session_active),
            vault_session_has_mnemonic: Boolean(bStatus.ok && bStatus.data?.session_has_mnemonic),
            vault_session_has_wif: Boolean(bStatus.ok && bStatus.data?.session_has_wif),
            vault_session_has_raw_key: Boolean(bStatus.ok && bStatus.data?.session_has_raw_key),
            custody_generation: bStatus.custody_generation ?? 0,
            rpc_presets: DEFAULT_RPC_PRESETS,
            profile_ids: EXTENDED_PROFILE_IDS,
            canonical_solana_mints: CANONICAL_SOLANA_MINTS,
          });
        }

        // 2. Operator-Secret Login
        if (req.method === 'POST' && pathname === '/local-api/auth/login') {
          const body = await readJsonBody(req);
          const candidate = String(body.operator_secret || body.access_secret || '').trim();
          let role = null;
          if (configuredOwner && constantTimeEqual(candidate, configuredOwner)) {
            role = 'OWNER';
          } else if (activeAccessSecret && constantTimeEqual(candidate, activeAccessSecret)) {
            role = 'OPERATOR';
          }
          if (!role) {
            return sendJson(res, 401, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'INVALID_OPERATOR_SECRET',
            });
          }
          const sid = `loc_${crypto.randomBytes(24).toString('base64url')}`;
          const csrfToken = `csrf_${crypto.randomBytes(20).toString('base64url')}`;
          const now = Date.now();
          sessions.set(sid, { sid, role, csrfToken, createdAt: now, expiresAt: now + SESSION_TTL_MS });
          const cookieVal = `${COOKIE_NAME}=${signSessionId(sid)}; HttpOnly; SameSite=Strict; Path=/`;
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            authenticated: true,
            role,
            csrf_token: csrfToken,
            expires_at_ms: now + SESSION_TTL_MS,
          }, { 'Set-Cookie': cookieVal });
        }

        // 3. Operator Logout + Daemon Session Zeroization (always permitted even without valid CSRF if cookie matches, or requires CSRF)
        if (req.method === 'POST' && pathname === '/local-api/auth/logout') {
          if (authSess) {
            const csrf = String(req.headers['x-td613-local-csrf'] || '');
            if (!constantTimeEqual(csrf, authSess.csrfToken)) {
              return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'CSRF_TOKEN_MISMATCH' });
            }
            sessions.delete(authSess.sid);
          }
          let daemonClose = null;
          if (boundary.getActiveHandle()) {
            daemonClose = await boundary.call('session.close', {});
          }
          const clearCookie = `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            authenticated: false,
            daemon_zeroized: Boolean(daemonClose?.ok && daemonClose?.data?.zeroized),
          }, { 'Set-Cookie': clearCookie });
        }

        // All remaining `/local-api/*` operations require authenticated Operator Secret session + CSRF token
        if (!authSess) {
          return sendJson(res, 401, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: false,
            error_code: 'OPERATOR_AUTHENTICATION_REQUIRED',
          });
        }
        if (req.method !== 'GET') {
          const csrf = String(req.headers['x-td613-local-csrf'] || '');
          if (!constantTimeEqual(csrf, authSess.csrfToken)) {
            return sendJson(res, 403, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'CSRF_TOKEN_MISMATCH',
            });
          }
        }

        const body = req.method === 'POST' ? await readJsonBody(req) : {};

        // 4. Open Live Operator Secret Session inside `daemon.mjs` RAM
        if (req.method === 'POST' && pathname === '/local-api/session/open') {
          const resp = await boundary.call('session.open_operator', {
            mnemonic: body.mnemonic || '',
            wif: body.wif || '',
            raw_private_key_hex: body.raw_private_key_hex || '',
            candidate_passphrases: Array.isArray(body.candidate_passphrases) ? body.candidate_passphrases : [''],
            clues_note: body.clues_note || '',
            label: body.label || '',
            target_contracts: Array.isArray(body.target_contracts) ? body.target_contracts : [],
            target_ens: Array.isArray(body.target_ens) ? body.target_ens : [],
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.ok ? {
              custody_generation: resp.data.custody_generation,
              has_mnemonic: resp.data.has_mnemonic,
              has_wif: resp.data.has_wif,
              wif_compressed: resp.data.wif_compressed,
              wif_testnet: resp.data.wif_testnet,
              has_raw_key: resp.data.has_raw_key,
              candidate_passphrase_labels: resp.data.candidate_passphrase_labels,
              label: resp.data.label,
              clues_note: resp.data.clues_note,
              target_contracts: resp.data.target_contracts,
              target_ens: resp.data.target_ens,
              expires_at_ms: resp.data.expires_at_ms,
            } : (resp.data || null),
          });
        }

        // 5. Lock / Close Daemon Session (zeroizes all key buffers immediately)
        if (req.method === 'POST' && pathname === '/local-api/session/lock') {
          const resp = boundary.getActiveHandle()
            ? await boundary.call('session.lock', {})
            : { ok: true, data: { locked: true, seed_buffer_zeroized: false } };
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: resp.ok, data: resp.data || null });
        }
        if (req.method === 'POST' && pathname === '/local-api/session/close') {
          const resp = boundary.getActiveHandle()
            ? await boundary.call('session.close', {})
            : { ok: true, data: { had_session: false, zeroized: false } };
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: resp.ok, data: resp.data || null });
        }

        // 6. Password-Protected `.td613vault` Document Encrypt & Direct-to-RAM Decrypt
        if (req.method === 'POST' && pathname === '/local-api/vault/encrypt') {
          const resp = await boundary.call('vault.encrypt', {
            password: body.password,
            use_active_session: body.use_active_session !== false,
            mnemonic: body.mnemonic,
            wif: body.wif,
            raw_private_key_hex: body.raw_private_key_hex,
            candidate_passphrases: body.candidate_passphrases,
            clues_note: body.clues_note,
            label: body.label,
            target_contracts: body.target_contracts,
            target_ens: body.target_ens,
          }, { timeoutMs: 20_000 });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        if (req.method === 'POST' && pathname === '/local-api/vault/decrypt') {
          const resp = await boundary.call('vault.decrypt_and_open', {
            vault_document: body.vault_document,
            password: body.password,
          }, { timeoutMs: 20_000 });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.ok ? {
              custody_generation: resp.data.custody_generation,
              has_mnemonic: resp.data.has_mnemonic,
              has_wif: resp.data.has_wif,
              wif_compressed: resp.data.wif_compressed,
              wif_testnet: resp.data.wif_testnet,
              has_raw_key: resp.data.has_raw_key,
              candidate_passphrase_labels: resp.data.candidate_passphrase_labels,
              label: resp.data.label,
              clues_note: resp.data.clues_note,
              target_contracts: resp.data.target_contracts,
              target_ens: resp.data.target_ens,
              expires_at_ms: resp.data.expires_at_ms,
            } : null,
          });
        }

        // 7. Full Multi-Chain Puzzle Matrix Derivation (EVM + BTC + Taproot + WIF + Solana + $WIF ATAs)
        if (req.method === 'POST' && pathname === '/local-api/derive-matrix') {
          const resp = await boundary.call('session.derive_puzzle_matrix', {
            candidate_passphrases: body.candidate_passphrases,
            profile_ids: body.profile_ids,
            account: body.account,
            branch: body.branch,
            start_index: body.start_index,
            count: body.count,
            extra_indices: body.extra_indices,
            custom_paths: body.custom_paths,
            solana_mints: body.solana_mints,
            max_total_derivations: body.max_total_derivations,
          }, { timeoutMs: 30_000 });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        // 8. Blinded-Contract Forensic Inspection (Order A: bytecode, proxy slots, selectors, opcodes)
        if (req.method === 'POST' && pathname === '/local-api/contract/inspect') {
          if (body.bytecode_hex && !body.contract_address) {
            const analysis = analyzeEvmBytecodeStatic(body.bytecode_hex);
            return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: analysis });
          }
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          const audit = await inspectEvmContractLive({
            rpcUrl,
            contractAddress: body.contract_address,
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: audit });
        }

        // 9. EIP-137 ENS Registry / Resolver Inspection
        if (req.method === 'POST' && pathname === '/local-api/ens/inspect') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          const audit = await inspectEnsNameLive({
            rpcUrl,
            ensName: body.ens_name,
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: audit });
        }

        // 10. Multi-Chain Live Address Harvesting + Clue-Driven Puzzle Synthesis
        if (req.method === 'POST' && pathname === '/local-api/chain/harvest') {
          const evmTargets = Array.isArray(body.evm_targets) ? body.evm_targets : [];
          const evmAddresses = Array.isArray(body.evm_addresses) ? body.evm_addresses : [];
          const tokenContracts = Array.isArray(body.token_contracts) ? body.token_contracts : [];
          const btcAddresses = Array.isArray(body.btc_addresses) ? body.btc_addresses : [];
          const solAddresses = Array.isArray(body.sol_addresses) ? body.sol_addresses : [];

          const evmHarvests = [];
          for (const target of evmTargets) {
            if (!target?.rpc_url || evmAddresses.length === 0) continue;
            const resEvm = await harvestEvmAddressesLive({
              rpcUrl: String(target.rpc_url),
              chainId: Number(target.chain_id || 1),
              addresses: evmAddresses,
              tokenContracts,
              fetchImpl,
            });
            evmHarvests.push(resEvm);
          }

          let btcHarvest = null;
          if (btcAddresses.length > 0 && body.scan_btc !== false) {
            btcHarvest = await harvestBitcoinAddressesLive({
              esploraUrl: String(body.btc_esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl),
              addresses: btcAddresses,
              fetchImpl,
            });
          }

          let solHarvest = null;
          if (solAddresses.length > 0 && body.scan_sol !== false) {
            solHarvest = await harvestSolanaAddressesLive({
              rpcUrl: String(body.sol_rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl),
              addresses: solAddresses,
              fetchImpl,
            });
          }

          const synthesis = synthesizePuzzleFindings({
            matrix: body.matrix || null,
            evmHarvests,
            btcHarvest,
            solHarvest,
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            ensAudits: Array.isArray(body.ens_audits) ? body.ens_audits : [],
            cluesNote: body.clues_note || '',
          });

          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              evm_harvests: evmHarvests,
              btc_harvest: btcHarvest,
              sol_harvest: solHarvest,
              synthesis,
            },
          });
        }

        // 11. Encode ERC-20 ABI Calldata Helper
        if (req.method === 'POST' && pathname === '/local-api/evm/encode-erc20') {
          const calldata = encodeErc20Calldata(String(body.fn || ''), body.args || {});
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { calldata } });
        }

        // 12. Live EVM `eth_call` Simulation & Gas Estimation
        if (req.method === 'POST' && pathname === '/local-api/evm/simulate') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          const sim = await simulateEvmTransactionLive({
            rpcUrl,
            from: String(body.from || '').trim(),
            to: String(body.to || '').trim(),
            data: String(body.data || '0x').trim(),
            valueWei: String(body.value_wei ?? '0'),
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: sim });
        }

        // 13. Sign EVM Transaction or EIP-191 Personal Message inside `daemon.mjs` RAM
        if (req.method === 'POST' && pathname === '/local-api/evm/sign') {
          const opName = body.kind === 'personal_message' ? 'session.sign_evm_message' : 'session.sign_evm_tx';
          const resp = await boundary.call(opName, {
            key_selector: body.key_selector || {},
            expected_from: body.expected_from || null,
            tx: body.tx || {},
            message: body.message || '',
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        // 14. Broadcast Signed EVM Raw Transaction via `eth_sendRawTransaction`
        if (req.method === 'POST' && pathname === '/local-api/evm/broadcast') {
          if (body.operator_confirmed_broadcast !== true) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED',
            });
          }
          const rpcUrl = String(body.rpc_url || '').trim();
          if (!rpcUrl) {
            return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_REQUIRED' });
          }
          const receipt = await broadcastSignedEvmTransactionLive({
            rpcUrl,
            rawTransactionHex: String(body.raw_transaction_hex || '').trim(),
            fetchImpl,
          });
          lastBroadcasts = [receipt, ...lastBroadcasts].slice(0, 20);
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: receipt });
        }

        // 15. Sign Solana Ed25519 Message inside `daemon.mjs` RAM
        if (req.method === 'POST' && pathname === '/local-api/solana/sign') {
          const resp = await boundary.call('session.sign_solana_message', {
            key_selector: body.key_selector || {},
            expected_signer: body.expected_signer || null,
            message_hex: body.message_hex || null,
            message_base64: body.message_base64 || null,
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        return sendJson(res, 404, {
          schema: LOCAL_BRIDGE_SCHEMA,
          ok: false,
          error_code: 'UNKNOWN_LOCAL_API_ROUTE',
        });
      }

      // ---------------------------------------------------------------------
      // Static Recon Salon Observatory File Serving (`app/`)
      // ---------------------------------------------------------------------
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.statusCode = 405;
        res.end('Method Not Allowed');
        return;
      }

      let relPath = decodeURIComponent(pathname);
      if (relPath === '/' || relPath === '') {
        res.statusCode = 302;
        res.setHeader('Location', '/wild-field/recon-salon/');
        res.end();
        return;
      }
      if (relPath.endsWith('/')) relPath += 'index.html';
      const normalized = path.normalize(relPath).replace(/^([/\\])+/, '');
      const fullPath = path.resolve(appDir, normalized);
      if (!fullPath.startsWith(path.resolve(appDir))) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      setSecurityHeaders(res, MIME_TYPES[ext] || 'application/octet-stream');
      res.statusCode = 200;
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(fullPath).pipe(res);
    } catch (err) {
      return sendJson(res, 500, {
        schema: LOCAL_BRIDGE_SCHEMA,
        ok: false,
        error_code: String(err?.message || 'INTERNAL_LOCAL_BRIDGE_ERROR').slice(0, 120),
      });
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', reject);
      const addr = server.address();
      boundPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve();
    });
  });

  async function close() {
    if (closed) return;
    closed = true;
    sessions.clear();
    await new Promise((resolve) => server.close(() => resolve()));
    await boundary.terminate();
  }

  return Object.freeze({
    port: boundPort,
    baseUrl: `http://127.0.0.1:${boundPort}`,
    salonUrl: `http://127.0.0.1:${boundPort}/wild-field/recon-salon/`,
    ephemeralGenerated,
    operatorSecretForTerminalDisplay: ephemeralGenerated ? activeAccessSecret : null,
    daemonPid: boundary.pid,
    daemonTransport: boundary.transport,
    manifestSha256: boundary.manifestVerification.manifest_sha256,
    close,
  });
}

// Standalone CLI execution (`npm run recon:operator-local`)
const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]).toLowerCase() === fs.realpathSync(fileURLToPath(import.meta.url)).toLowerCase();
  } catch {
    return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
  }
})();

if (isMain) {
  const args = process.argv.slice(2);
  let cliPort = Number(process.env.TD613_RECON_LOCAL_PORT || 6133);
  let cliSecret = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--port' && args[i + 1]) cliPort = Number(args[++i]);
    if (args[i] === '--secret' && args[i + 1]) cliSecret = args[++i];
  }

  createOperatorLocalhostBridge({ port: cliPort, operatorSecret: cliSecret })
    .then((bridge) => {
      console.log('');
      console.log('======================================================================');
      console.log(' TD613 · RECON SALON — OPERATOR LOCAL CRYPTOGRAPHIC BRIDGE (V3)');
      console.log('======================================================================');
      console.log(` Salon URL        : ${bridge.salonUrl}`);
      console.log(` Loopback Bind    : 127.0.0.1:${bridge.port} (strict local only)`);
      console.log(` Secret Daemon    : PID ${bridge.daemonPid} via ${bridge.daemonTransport}`);
      console.log(` Manifest SHA-256 : ${bridge.manifestSha256}`);
      if (bridge.ephemeralGenerated) {
        console.log('----------------------------------------------------------------------');
        console.log(' No TD613_RECON_SALON_ACCESS_SECRET env var found; generated ephemeral');
        console.log(' one-time Operator Secret for this local session:');
        console.log(`   OPERATOR SECRET: ${bridge.operatorSecretForTerminalDisplay}`);
      } else {
        console.log('----------------------------------------------------------------------');
        console.log(' Operator Secret  : Loaded from TD613_RECON_SALON_ACCESS_SECRET / CLI');
      }
      console.log('======================================================================');
      console.log(' Press Ctrl+C to zeroize daemon RAM and shut down cleanly.');
      console.log('');

      const onShutdown = async () => {
        console.log('\n[TD613] Zeroizing isolated daemon RAM and shutting down...');
        await bridge.close();
        process.exit(0);
      };
      process.once('SIGINT', onShutdown);
      process.once('SIGTERM', onShutdown);
    })
    .catch((err) => {
      console.error('[TD613] Failed to start Operator Localhost Bridge:', err?.message || err);
      process.exit(1);
    });
}
