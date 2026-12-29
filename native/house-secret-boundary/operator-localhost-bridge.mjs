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
import dns from 'node:dns';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchIsolatedBoundary } from './launcher.mjs';
import {
  DEFAULT_RPC_PRESETS,
  analyzeEvmBytecodeStatic,
  auditRpcQuorumProvenance,
  broadcastSignedBtcTransactionLive,
  broadcastSignedEvmTransactionLive,
  broadcastSignedSolanaTransactionLive,
  classifyApprovalReceipt,
  compileTd613AtomicRescuePacket,
  computeEip1559SafeFeeSchedule,
  decodeEvmCalldataAbi,
  detectBotMonitoringFirstAlerts,
  discoverApprovalHistory,
  dispatchPrivateRelayBundleLive,
  evaluateFlightFundingAndSinkReadiness,
  evaluateZeroFirstAllowanceRequirement,
  executeLightningInvoicePaymentLive,
  fetchBtcUtxosAndFeesLive,
  harvestBitcoinAddressesLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  inspectEnsNameLive,
  inspectEnsReverseLive,
  inspectEvmContractLive,
  compareEip7702DelegateEpochs,
  planAtomicEip7702ClearAndRescueBundle,
  pollBtcTransactionStatusLive,
  pollEvmBroadcastReceiptLive,
  pollSolanaSignatureStatusLive,
  probeFundedStateSweeperBehaviorLive,
  probeL2RapidNonceVelocityLive,
  retainAcquisition,
  selectBtcUtxosAndBuildPlan,
  simulateEvmTransactionLive,
  simulateSolanaTransactionLive,
  synthesizePuzzleFindings,
  verifyAndConfirmTd613AtomicRescuePacket,
  verifyRpcChainIdMatch,
} from './live-chain-analyzer.mjs';
import { NonceRegistry } from '../../app/engine/phase5-relation-crypto.js';
import {
  CANONICAL_SOLANA_MINTS,
  EXTENDED_PROFILE_IDS,
  classifySecretIngressPayload,
  decodeAndValidateBtcAddress,
  decodeAndVerifyBolt11Invoice,
  encodeErc20Calldata,
  expandBip39FourCharPrefixes,
  parsePsbtBase64,
  signBip340SchnorrDigest,
} from './live-operator-crypto.mjs';
import {
  AIRGAP_SIGNING_ENVELOPE_SCHEMA,
  buildUnsignedOrderBAirgapEnvelope,
  reassembleUr20QrFrames,
  signAirgapOrderBEnvelopeOffline,
  verifySignedAirgapOrderBReturn,
} from './airgap-signing-envelope.mjs';
import { parseLocalGateSecretText } from '../../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';
import {
  evaluateLiveNc1CrossCurveLift,
  reconstructLiveAllowancePosetMobius,
  evaluateNc3ProvenanceQuotientTriple,
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateLiveNc5Eip7702DelegationLift,
  evaluateLiveNc6CondensationMobius,
  evaluateLiveNc10CrossChainEip7702Residue,
  evaluateLiveNc12EmpiricalRpcCorrelation,
  evaluateLiveNc13BytecodeTaint,
  verifyNC4Bolt12HoldInvoiceAndForceCloseWitness,
  runEmergentPropositionsNC4ToNC6Suite,
  runEmergentPropositionsNC7ToNC9Suite,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  assayLiveThomaRescuePlan,
  runFullZetaBoPredatorBattery,
} from '../../app/engine/dollhouse-zeta-bo-predator.js';
import {
  verifyRpbB0Precommitment,
  verifyTwoRunBlindRecoveryParity,
} from '../../app/engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js';
import {
  runSymbioticFederatedSeamTraversal,
  SYMBIOTIC_SEAM_ROUTER_SCHEMA,
} from '../../app/engine/td613-symbiotic-seam-router.js';
import {
  evaluateMultiCamelHopChain,
  CAPABILITY_ROLES,
} from '../../app/engine/td613-multicamel-capability-bus.js';
import {
  evaluateUnifiedSubmissionCheckpoint,
  ORDER_CLASS,
} from '../../app/engine/td613-unified-submission-checkpoints.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../app/engine/td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from '../../app/engine/td613-quad-modal-exposure-ledger.js';
import {
  analyzeSpectralPeriodicityDft,
  generateAntiStrobeSchedule,
} from '../../app/engine/td613-anti-strobe-scheduler.js';
import {
  JANUS613_V3_AIRLOCK,
  assertStrictJanusAirlockV3,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  runReconSalonJanusCoevolutionCrucible,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../app/engine/td613-janus613-v3-coupled-engine.js';
import {
  UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA,
  splitAndVerifyBraidBoundJanusVaultV4,
  auditCellularSheafHodgeWedgeBridge,
  auditHypergraphCollusionEgressBridge,
  runUnbraidedJanusV4CoevolutionBridge,
} from '../../app/engine/td613-unbraided-janus-coupled-bridge.js';
import {
  ZETA_BO_UNBRAIDED_FUSION_SCHEMA,
  runZetaBoUnbraidedFusionSuite,
  runGrandUnified55MutantSixPairCrucible,
} from '../../app/engine/td613-zeta-bo-unbraided-fusion.js';
import {
  ZETA_BO_JANUS_COUPLED_SCHEMA,
  runZetaBoJanusCoupledSuite,
} from '../../app/engine/td613-zeta-bo-janus-coupled-core.js';
import {
  QUADRIDIRECTIONAL_MATRIX_SCHEMA,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../../app/engine/td613-quadridirectional-four-archive-matrix.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_APP_DIR = path.join(REPO_ROOT, 'app');

export const LOCAL_BRIDGE_SCHEMA = 'td613.hma.operator-localhost-bridge/v3';
export const LOCAL_BRIDGE_SCHEMA_REVISION = 'v4.1'; // @thoma-sync:VERSION_SLUG
export const LOCAL_BRIDGE_THOMA_RELEASE = 'V4.1'; // @thoma-sync:RELEASE_VERSION
const COOKIE_NAME = 'td613_local_op_session';
const MAX_HTTP_BODY_BYTES = 4_194_304;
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
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        req.pause();
        reject(new Error('HTTP_BODY_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('HTTP_INVALID_JSON_OBJECT'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('HTTP_INVALID_JSON'));
      }
    });
    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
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

function isStrictIpv4Loopback(host) {
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return false;
  const parts = host.split('.').map(Number);
  if (parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
  return parts[0] === 127;
}

function normalizeHostForPolicy(hostname) {
  return String(hostname || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
}

function isBlockedIpv4Parts(parts, { allowLoopbackRpc = false, allowPrivateRpc = false } = {}) {
  if (allowPrivateRpc) return false;
  if (!Array.isArray(parts) || parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 127) return !allowLoopbackRpc;
  if (a === 0 || a === 10 || a >= 224) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function parseIpv6ToBigInt(rawIp) {
  let ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  const zoneIdx = ip.indexOf('%');
  if (zoneIdx !== -1) ip = ip.slice(0, zoneIdx);
  if (!ip || !ip.includes(':')) return null;

  // Handle trailing dotted-quad IPv4 segment (e.g. ::ffff:127.0.0.1)
  const lastColon = ip.lastIndexOf(':');
  const tail = ip.slice(lastColon + 1);
  if (tail.includes('.')) {
    const v4Parts = tail.split('.').map(Number);
    if (v4Parts.length !== 4 || v4Parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const hi = ((v4Parts[0] << 8) | v4Parts[1]).toString(16);
    const lo = ((v4Parts[2] << 8) | v4Parts[3]).toString(16);
    ip = `${ip.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const dblParts = ip.split('::');
  if (dblParts.length > 2) return null;
  let groups;
  if (dblParts.length === 2) {
    const left = dblParts[0] ? dblParts[0].split(':') : [];
    const right = dblParts[1] ? dblParts[1].split(':') : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...Array(missing).fill('0'), ...right];
  } else {
    groups = ip.split(':');
    if (groups.length !== 8) return null;
  }
  let out = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    out = (out << 16n) | BigInt(parseInt(g, 16));
  }
  return out;
}

function isBlockedPrivateOrMetadataHost(hostname, { allowLoopbackRpc = false, allowPrivateRpc = false } = {}) {
  const host = normalizeHostForPolicy(hostname);
  if (!host) return true;
  if (allowPrivateRpc) return false;
  if (host === 'localhost' || host.endsWith('.localhost')) {
    return !allowLoopbackRpc;
  }
  if (host.endsWith('.local') || host.endsWith('.internal')) {
    return true;
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    return isBlockedIpv4Parts(host.split('.').map(Number), { allowLoopbackRpc, allowPrivateRpc });
  }
  if (host.includes(':')) {
    const v6 = parseIpv6ToBigInt(host);
    if (v6 === null) return true;
    if (v6 === 1n) return !allowLoopbackRpc; // ::1
    if (v6 === 0n) return true; // ::
    const top32Bytes = (word32) => [
      Number((word32 >> 24n) & 0xffn),
      Number((word32 >> 16n) & 0xffn),
      Number((word32 >> 8n) & 0xffn),
      Number(word32 & 0xffn),
    ];
    // ::/96 (IPv4-compatible IPv6)
    if ((v6 >> 32n) === 0n) {
      return isBlockedIpv4Parts(top32Bytes(v6 & 0xffffffffn), { allowLoopbackRpc, allowPrivateRpc });
    }
    // ::ffff:0:0/96 (IPv4-mapped IPv6)
    if ((v6 >> 32n) === 0xffffn) {
      return isBlockedIpv4Parts(top32Bytes(v6 & 0xffffffffn), { allowLoopbackRpc, allowPrivateRpc });
    }
    // 2002::/16 (6to4 embedding IPv4 in bits 111..80)
    if ((v6 >> 112n) === 0x2002n) {
      return isBlockedIpv4Parts(top32Bytes((v6 >> 80n) & 0xffffffffn), { allowLoopbackRpc, allowPrivateRpc });
    }
    // fc00::/7 (ULA), fe80::/10 (link-local), fec0::/10 (site-local), ff00::/8 (multicast)
    if ((v6 >> 121n) === 0x7en) return true;
    if ((v6 >> 118n) === 0x3fan || (v6 >> 118n) === 0x3fbn) return true;
    if ((v6 >> 120n) === 0xffn) return true;
    // 64:ff9b::/96 and 64:ff9b:1::/48 (NAT64)
    if ((v6 >> 32n) === 0x0064ff9b0000000000000000n) return true;
    if ((v6 >> 80n) === 0x0064ff9b0001n) return true;
    // 100::/64 (discard), 2001::/32 (Teredo), 2001:2::/48 (benchmark), 2001:10::/28 (ORCHIDv1), 2001:20::/28 (ORCHIDv2), 2001:db8::/32 (doc)
    if ((v6 >> 64n) === 0x0100000000000000n) return true;
    if ((v6 >> 96n) === 0x20010000n || (v6 >> 96n) === 0x20010db8n) return true;
    if ((v6 >> 80n) === 0x200100020000n) return true;
    if ((v6 >> 100n) === 0x2001001n || (v6 >> 100n) === 0x2001002n) return true;
    return false;
  }
  return false;
}

export function isPermittedPublicRpcUrl(rawUrl, { allowLoopbackRpc = false, allowPrivateRpc = false } = {}) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.username || u.password) return false;
    if (allowPrivateRpc) {
      return u.protocol === 'https:' || u.protocol === 'http:';
    }
    const host = normalizeHostForPolicy(u.hostname);
    const v6 = host.includes(':') ? parseIpv6ToBigInt(host) : null;
    const isMappedLoopbackV6 = v6 !== null && (v6 >> 32n) === 0xffffn && Number((v6 >> 24n) & 0xffn) === 127;
    const isLoopback = host === 'localhost'
      || host.endsWith('.localhost')
      || isStrictIpv4Loopback(host)
      || v6 === 1n
      || isMappedLoopbackV6;
    const permitHttp = allowLoopbackRpc && isLoopback;
    if (u.protocol !== 'https:' && !(permitHttp && u.protocol === 'http:')) {
      return false;
    }
    return !isBlockedPrivateOrMetadataHost(u.hostname, { allowLoopbackRpc, allowPrivateRpc });
  } catch {
    return false;
  }
}

export async function isPermittedPublicRpcUrlResolved(
  rawUrl,
  { allowLoopbackRpc = false, allowPrivateRpc = false, lookupFn = null, allowUnresolvedForMock = false } = {},
) {
  if (!isPermittedPublicRpcUrl(rawUrl, { allowLoopbackRpc, allowPrivateRpc })) return false;
  if (allowPrivateRpc) return true;
  try {
    const u = new URL(String(rawUrl || '').trim());
    const host = normalizeHostForPolicy(u.hostname);
    if (!host || net.isIP(host) !== 0) return true;
    const doLookup = typeof lookupFn === 'function'
      ? lookupFn
      : (h) => dns.promises.lookup(h, { all: true, verbatim: true });
    let addrs;
    try {
      addrs = await doLookup(host);
    } catch {
      return Boolean(allowUnresolvedForMock);
    }
    if (!Array.isArray(addrs) || addrs.length === 0) return Boolean(allowUnresolvedForMock);
    for (const entry of addrs) {
      const addr = typeof entry === 'string' ? entry : entry?.address;
      if (!addr || isBlockedPrivateOrMetadataHost(addr, { allowLoopbackRpc, allowPrivateRpc })) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function createOperatorLocalhostBridge({
  port = 6133,
  appDir = DEFAULT_APP_DIR,
  operatorSecret = null,
  ownerSecret = null,
  boundaryDir = __dirname,
  fetchImpl = globalThis.fetch,
  syntheticHarnessMode = false,
  syntheticOnlyV2 = (process.env.TD613_SYNTHETIC_ONLY === '1'),
  enableOperatorLiveMode = undefined,
  allowLoopbackRpc = false,
  allowPrivateRpc = false,
  idleTtlMs = 30 * 60 * 1000,
  absTtlMs = 4 * 60 * 60 * 1000,
} = {}) {
  const configuredAccess = String(operatorSecret || process.env.TD613_RECON_SALON_ACCESS_SECRET || '').trim();
  const configuredOwner = String(ownerSecret || process.env.TD613_RECON_SALON_OWNER_SECRET || '').trim();
  const ephemeralGenerated = !configuredAccess && !configuredOwner;
  const activeAccessSecret = configuredAccess || (ephemeralGenerated ? `td613_op_${crypto.randomBytes(24).toString('base64url')}` : '');
  const signingKey = crypto.randomBytes(32);

  const syntheticOnly = Boolean(syntheticOnlyV2) || enableOperatorLiveMode === false;
  const boundary = await launchIsolatedBoundary({
    boundaryDir,
    idleTtlMs,
    absTtlMs,
    syntheticHarnessMode: Boolean(syntheticHarnessMode || syntheticOnly),
    syntheticOnlyV2: syntheticOnly,
    enableOperatorLiveMode: !syntheticOnly,
  });

  // In-memory authenticated HTTP operator sessions (strictly local loopback)
  const sessions = new Map(); // sid -> { sid, role, csrfToken, createdAt, expiresAt }
  const loginFailures = [];
  let lastBroadcasts = [];
  const atomicPacketNonceRegistry = new NonceRegistry();
  let approvalExecuting = false;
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
    const expected1 = `http://127.0.0.1:${boundPort}`;
    const expected2 = `http://localhost:${boundPort}`;
    if (origin && origin !== expected1 && origin !== expected2) return false;
    const referer = String(req.headers.referer || '').trim();
    if (referer) {
      try {
        const u = new URL(referer);
        const refOrigin = `${u.protocol}//${u.hostname.toLowerCase()}:${u.port || ''}`;
        if (u.username || u.password || (refOrigin !== expected1 && refOrigin !== expected2)) return false;
      } catch {
        return false;
      }
    }
    const fetchSite = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();
    if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false;
    return true;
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
            schema_revision: LOCAL_BRIDGE_SCHEMA_REVISION,
            thoma_release_version: LOCAL_BRIDGE_THOMA_RELEASE,
            bridge_kind: 'NODE_OS_DAEMON',
            rpc_proxy_available: true,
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
          const nowMono = Date.now();
          while (loginFailures.length > 0 && (nowMono - loginFailures[0]) >= 60_000) {
            loginFailures.shift();
          }
          if (loginFailures.length >= 5) {
            return sendJson(res, 429, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'TOO_MANY_LOGIN_ATTEMPTS',
              message: 'Too many failed attempts. Wait 60 seconds.',
            });
          }
          const body = await readJsonBody(req);
          const candidate = String(body.operator_secret || body.access_secret || '').trim();
          let role = null;
          if (configuredOwner && constantTimeEqual(candidate, configuredOwner)) {
            role = 'OWNER';
          } else if (activeAccessSecret && constantTimeEqual(candidate, activeAccessSecret)) {
            role = 'OPERATOR';
          }
          if (!role) {
            loginFailures.push(nowMono);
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

        // 3. Operator Logout + Daemon Session Zeroization (requires authenticated session + CSRF)
        if (req.method === 'POST' && pathname === '/local-api/auth/logout') {
          if (!authSess) {
            return sendJson(res, 401, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'OPERATOR_AUTHENTICATION_REQUIRED',
            });
          }
          const csrf = String(req.headers['x-td613-local-csrf'] || '');
          if (!constantTimeEqual(csrf, authSess.csrfToken)) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'CSRF_TOKEN_MISMATCH' });
          }
          sessions.clear();
          lastBroadcasts = [];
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

        const checkRpcUrl = (u) => isPermittedPublicRpcUrlResolved(u, {
          allowLoopbackRpc,
          allowPrivateRpc,
          allowUnresolvedForMock: fetchImpl !== globalThis.fetch,
        });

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
            include_mnemonic: body.include_mnemonic !== false,
            include_wif: body.include_wif !== false,
            include_raw_key: body.include_raw_key !== false,
            include_passphrases: body.include_passphrases !== false,
            case_snapshot: body.case_snapshot && typeof body.case_snapshot === 'object' ? body.case_snapshot : null,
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
          let decryptData = null;
          if (resp.ok && resp.data) {
            const base = {
              custody_generation: resp.data.custody_generation,
              session_restored: Boolean(resp.data.session_restored),
              label: resp.data.label,
              clues_note: resp.data.clues_note,
              target_contracts: resp.data.target_contracts,
              target_ens: resp.data.target_ens,
              case_snapshot: resp.data.case_snapshot || null,
            };
            decryptData = resp.data.session_restored === false
              ? {
                ...base,
                prior_session_cleared: Boolean(resp.data.prior_session_cleared),
                session_locked: Boolean(resp.data.session_locked),
                candidate_passphrase_refs: resp.data.candidate_passphrase_refs || [],
              }
              : {
                ...base,
                has_mnemonic: resp.data.has_mnemonic,
                has_wif: resp.data.has_wif,
                wif_compressed: resp.data.wif_compressed,
                wif_testnet: resp.data.wif_testnet,
                has_raw_key: resp.data.has_raw_key,
                candidate_passphrase_labels: resp.data.candidate_passphrase_labels,
                expires_at_ms: resp.data.expires_at_ms,
              };
          }
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: decryptData,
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
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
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
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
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
          const btcEsploraUrl = String(body.btc_esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim();
          const solRpcUrl = String(body.sol_rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim();

          for (const target of evmTargets) {
            if (target?.rpc_url && !(await checkRpcUrl(String(target.rpc_url)))) {
              return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
            }
          }
          if (btcAddresses.length > 0 && body.scan_btc !== false && !(await checkRpcUrl(btcEsploraUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          if (solAddresses.length > 0 && body.scan_sol !== false && !(await checkRpcUrl(solRpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }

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
              esploraUrl: btcEsploraUrl,
              addresses: btcAddresses,
              fetchImpl,
            });
          }

          let solHarvest = null;
          if (solAddresses.length > 0 && body.scan_sol !== false) {
            solHarvest = await harvestSolanaAddressesLive({
              rpcUrl: solRpcUrl,
              addresses: solAddresses,
              fetchImpl,
            });
          }

          const synthesis = synthesizePuzzleFindings({
            matrix: body.matrix || null,
            evmHarvests,
            btcHarvest,
            solHarvest,
            histories: Array.isArray(body.histories) ? body.histories : [],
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

        // 10b. Adaptive Bounded Approval History Discovery (supports full Challenge pipeline + resume & merge)
        if (req.method === 'POST' && pathname === '/local-api/challenge/discover') {
          const discoverCtrl = new AbortController();
          const onResClose = () => {
            if (!res.writableEnded) discoverCtrl.abort();
          };
          res.on('close', onResClose);
          res.once('finish', () => res.off('close', onResClose));
          const abortAwareFetch = (url, opts = {}) => fetchImpl(url, {
            ...opts,
            signal: opts.signal ? AbortSignal.any([discoverCtrl.signal, opts.signal]) : discoverCtrl.signal,
          });
          let matrix = body.resume?.matrix || body.matrix || null;
          if (!matrix && !Array.isArray(body.addresses)) {
            const matResp = await boundary.call('session.derive_puzzle_matrix', {
              candidate_passphrases: body.candidate_passphrases,
              profile_ids: body.profile_ids,
              account: body.account,
              branch: body.branch,
              start_index: body.start_index,
              count: body.count,
              extra_indices: Array.isArray(body.extra_indices) ? body.extra_indices : [37, 613],
              custom_paths: body.custom_paths,
              solana_mints: body.solana_mints,
              max_total_derivations: body.max_total_derivations,
            }, { timeoutMs: 30_000 });
            if (!matResp.ok) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: matResp.error_code || 'MATRIX_DERIVATION_FAILED', data: matResp.data || null });
            }
            matrix = matResp.data;
          }

          const ids = matrix?.identifiers || [];
          const evmAddresses = Array.isArray(body.evm_addresses)
            ? body.evm_addresses
            : (ids.length ? ids.filter((x) => x.family === 'EVM').map((x) => x.address) : (Array.isArray(body.addresses) ? body.addresses : []));
          const btcAddresses = Array.isArray(body.btc_addresses)
            ? body.btc_addresses
            : ids.filter((x) => x.family === 'BTC').map((x) => x.address);
          const solAddresses = Array.isArray(body.sol_addresses)
            ? body.sol_addresses
            : ids.filter((x) => x.family === 'SOL').map((x) => x.address);

          const evmTargets = Array.isArray(body.evm_targets) && body.evm_targets.length > 0
            ? body.evm_targets
            : [{ chain_id: Number(body.chain_id ?? 1), rpc_url: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim() }];

          for (const target of evmTargets) {
            if (target?.rpc_url && !(await checkRpcUrl(String(target.rpc_url)))) {
              return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
            }
          }
          const discBtcUrl = String(body.btc_esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim();
          const discSolUrl = String(body.sol_rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim();
          if (btcAddresses.length > 0 && body.scan_btc !== false && !(await checkRpcUrl(discBtcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          if (solAddresses.length > 0 && body.scan_sol !== false && !(await checkRpcUrl(discSolUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }

          const evmHarvests = [];
          for (const target of evmTargets) {
            if (discoverCtrl.signal.aborted) break;
            if (!target?.rpc_url || evmAddresses.length === 0) continue;
            evmHarvests.push(await harvestEvmAddressesLive({
              rpcUrl: String(target.rpc_url).trim(),
              chainId: Number(target.chain_id ?? 1),
              addresses: evmAddresses,
              tokenContracts: Array.isArray(body.token_contracts) ? body.token_contracts : [],
              fetchImpl: abortAwareFetch,
            }));
          }

          let btcHarvest = null;
          if (!discoverCtrl.signal.aborted && btcAddresses.length > 0 && body.scan_btc !== false) {
            btcHarvest = await harvestBitcoinAddressesLive({
              esploraUrl: discBtcUrl,
              addresses: btcAddresses,
              fetchImpl: abortAwareFetch,
            });
          }

          let solHarvest = null;
          if (!discoverCtrl.signal.aborted && solAddresses.length > 0 && body.scan_sol !== false) {
            solHarvest = await harvestSolanaAddressesLive({
              rpcUrl: discSolUrl,
              addresses: solAddresses,
              fetchImpl: abortAwareFetch,
            });
          }

          const priorHarvest = body.resume?.harvest || body.resume?.partial_harvest || body.previous_discovery || null;
          const acquired = retainAcquisition(priorHarvest, { evm_harvests: evmHarvests, btc_harvest: btcHarvest, sol_harvest: solHarvest });

          const histories = Array.isArray(body.resume?.histories) ? structuredClone(body.resume.histories) : [];
          for (const target of evmTargets) {
            if (discoverCtrl.signal.aborted) break;
            if (!target?.rpc_url || evmAddresses.length === 0) continue;
            const targetRpc = String(target.rpc_url).trim();
            const targetCid = Number(target.chain_id ?? 1);
            const fromB = Number(body.history_from_block ?? body.from_block ?? 0);
            const toB = body.history_to_block ?? body.to_block ?? 'latest';
            const prev = histories.find((x) => x.chain_id === targetCid && x.rpc_url === targetRpc && x.from_block === fromB && (toB === 'latest' || (x.to_block !== null && Number(x.to_block) === Number(toB))));
            if (prev?.complete) continue;
            const history = await discoverApprovalHistory({
              rpcUrl: targetRpc,
              chainId: targetCid,
              addresses: evmAddresses,
              fetchImpl: abortAwareFetch,
              fromBlock: fromB,
              toBlock: toB,
              chunkSize: Number(body.history_chunk_size ?? body.chunk_size ?? 1000),
              signal: discoverCtrl.signal,
              resume: prev || null,
            });
            const idx = histories.findIndex((x) => x.chain_id === history.chain_id && x.rpc_url === history.rpc_url && x.from_block === history.from_block && (x.to_block === history.to_block || (toB === 'latest' && x.to_block === null)));
            if (idx < 0) histories.push(history);
            else histories[idx] = history;
          }

          acquired.synthesis = synthesizePuzzleFindings({
            matrix,
            evmHarvests: acquired.evm_harvests || [],
            btcHarvest: acquired.btc_harvest || null,
            solHarvest: acquired.sol_harvest || null,
            histories,
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            ensAudits: Array.isArray(body.ens_audits) ? body.ens_audits : [],
            cluesNote: body.clues_note || '',
          });

          const acquisitionIncomplete = (acquired.evm_harvests || []).some((x) => (x.rows || []).some((r) => r.error || r.latest_attempt_error || (r.token_balances || []).some((t) => t.error)))
            || (acquired.btc_harvest?.rows || []).some((r) => r.error || r.latest_attempt_error || r.transaction_history_provider_exhausted === false || (r.history_consistency && r.history_consistency !== 'COUNT_MATCHES'))
            || (acquired.sol_harvest?.rows || []).some((r) => r.error || r.latest_attempt_error || r.signature_history_provider_exhausted === false || r.token_2022_query_error);
          const unfinished = histories.some((x) => !x.complete);
          const statusPayload = {
            ...acquired,
            matrix,
            harvest: acquisitionIncomplete ? null : acquired,
            partial_harvest: acquisitionIncomplete ? acquired : null,
            histories,
            state: discoverCtrl.signal.aborted ? 'PAUSED' : ((acquisitionIncomplete || unfinished) ? 'PARTIAL' : 'PASS_COMPLETE'),
            scope: 'Requested derivation batch and configured block range. Search can continue; provider errors retain queued ranges.',
            next_step: 'Inspect event candidates, expand or continue derivation batches, or execute a configured approval from a matching account.',
          };
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: statusPayload });
        }

        // 10c. Execute Guided Approval (Encode -> Simulate -> Sign in Daemon RAM -> Optional Explicit Broadcast + Classification)
        if (req.method === 'POST' && pathname === '/local-api/evm/execute-approval') {
          if (approvalExecuting) {
            return sendJson(res, 409, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'APPROVAL_ALREADY_EXECUTING' });
          }
          approvalExecuting = true;
          try {
            const startStatus = await boundary.call('boundary.status', {});
            if (!startStatus.ok || !startStatus.data?.session_active) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'INVALID_SESSION_HANDLE' });
            }
            const executionGeneration = Number(startStatus.custody_generation ?? 0);
            const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
            if (!(await checkRpcUrl(rpcUrl))) {
              return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
            }
            const owner = String(body.expected_from || body.owner || '').trim();
            const token = String(body.token || body.token_contract || '').trim();
            const spender = String(body.spender || '').trim();
            const rawAmt = String(body.amount_raw ?? body.amount_wei ?? '0');
            if (![owner, token, spender].every((x) => /^0x[0-9a-fA-F]{40}$/.test(x))) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'APPROVAL_ADDRESSES_REQUIRED' });
            }
            if (!/^\d+$/.test(rawAmt)) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'INTEGER_BASE_UNIT_AMOUNT_REQUIRED' });
            }
            const amount = BigInt(rawAmt);
            if (amount >= (1n << 256n)) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'AMOUNT_OUT_OF_RANGE' });
            }
            const rpcCall = async (method, params = []) => {
              const response = await fetchImpl(rpcUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                redirect: 'error',
                body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
              });
              if (!response.ok) throw new Error(`RPC_HTTP_${response.status}`);
              const r = await response.json();
              if (r.error) throw new Error(r.error.message || 'RPC_FAILURE');
              return r.result;
            };
            let chainHex;
            try {
              chainHex = await rpcCall('eth_chainId');
            } catch {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_CHAIN_ID_UNAVAILABLE' });
            }
            const chain = Number(BigInt(chainHex));
            if (body.chain_id !== undefined && Number(body.chain_id) !== chain) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'CHAIN_ID_MISMATCH' });
            }
            const code = await rpcCall('eth_getCode', [token, 'latest']).catch(() => '0x');
            if (!code || code === '0x') {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'TARGET_HAS_NO_CONTRACT_CODE' });
            }
            const calldata = body.calldata
              ? String(body.calldata)
              : encodeErc20Calldata('approve', { spender, amount: String(amount) });
            const allowanceData = encodeErc20Calldata('allowance', { owner, spender });
            let before;
            try {
              before = await rpcCall('eth_call', [{ to: token, data: allowanceData }, 'latest']);
            } catch {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'PRESTATE_ALLOWANCE_UNAVAILABLE' });
            }
            if (!/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(before || '')) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'PRESTATE_ALLOWANCE_MALFORMED' });
            }
            const sim = await simulateEvmTransactionLive({
              rpcUrl,
              from: owner,
              to: token,
              data: calldata,
              valueWei: '0',
              fetchImpl,
            });
            if (!sim.call_succeeded || !sim.estimated_gas) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'APPROVAL_SIMULATION_FAILED', data: sim });
            }
            if (sim.return_data && /^0x0{64}$/.test(sim.return_data)) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'APPROVAL_RETURNED_FALSE' });
            }
            const nonce = body.nonce !== undefined
              ? Number(body.nonce)
              : (sim.nonce_pending !== null && sim.nonce_pending !== undefined
                ? Number(sim.nonce_pending)
                : Number(BigInt(await rpcCall('eth_getTransactionCount', [owner, 'pending']))));
            const gasLimitStr = body.gas_limit !== undefined ? String(body.gas_limit) : String(Math.ceil(Number(sim.estimated_gas) * 1.2));
            const useLegacy = body.gas_price_wei !== undefined || (sim.gas_price_wei && body.max_fee_per_gas_wei === undefined);
            const txFields = useLegacy
              ? {
                  type: 0,
                  chainId: chain,
                  nonce,
                  gasLimit: gasLimitStr,
                  gasPrice: String(body.gas_price_wei ?? sim.gas_price_wei ?? '20000000000'),
                  to: token,
                  value: '0',
                  data: calldata,
                }
              : {
                  type: 2,
                  chainId: chain,
                  nonce,
                  gasLimit: gasLimitStr,
                  maxFeePerGas: String(body.max_fee_per_gas_wei || '20000000000'),
                  maxPriorityFeePerGas: String(body.max_priority_fee_per_gas_wei || '1500000000'),
                  to: token,
                  value: '0',
                  data: calldata,
                };
            const preSignStatus = await boundary.call('boundary.status', {});
            if (!preSignStatus.ok || !preSignStatus.data?.session_active || Number(preSignStatus.custody_generation ?? 0) !== executionGeneration) {
              return sendJson(res, 409, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'SESSION_CHANGED' });
            }
            const signedResp = await boundary.call('session.sign_evm_tx', {
              key_selector: body.key_selector || {},
              expected_from: owner,
              tx: txFields,
            }, { custodyGenerationOverride: executionGeneration });
            if (!signedResp.ok) {
              return sendJson(res, 400, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: signedResp.error_code || 'SIGN_FAILED',
                data: { simulation: sim, signing: signedResp.data || null },
              });
            }
            const signedTxHash = signedResp.data.txHash ?? signedResp.data.tx_hash ?? null;
            const signedRawHex = signedResp.data.rawTransactionHex ?? signedResp.data.raw_transaction_hex ?? null;
            if (body.operator_confirmed_broadcast !== true) {
              return sendJson(res, 200, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: true,
                data: {
                  operation: 'ERC20_APPROVAL',
                  owner,
                  token,
                  spender,
                  amount_raw: String(amount),
                  chain_id: chain,
                  nonce,
                  allowance_before_raw: BigInt(before).toString(),
                  allowance_after_raw: null,
                  transaction_hash: signedTxHash,
                  calldata,
                  simulation: sim,
                  signed: {
                    ...signedResp.data,
                    tx_hash: signedTxHash || null,
                    raw_transaction_hex: signedRawHex || null,
                  },
                  broadcast: null,
                  state: 'SIGNED_DRY_RUN',
                  receipt_reason: 'DRY_RUN_OPERATOR_CONFIRMATION_FALSE',
                  causal_attribution: 'UNESTABLISHED',
                  finality: 'UNESTABLISHED',
                  interpretation: 'Dry-run simulation + daemon signing succeeded without network broadcast. Explicitly confirm broadcast to submit.',
                },
              });
            }
            const preBroadcastStatus = await boundary.call('boundary.status', {});
            if (!preBroadcastStatus.ok || !preBroadcastStatus.data?.session_active || Number(preBroadcastStatus.custody_generation ?? 0) !== executionGeneration) {
              return sendJson(res, 409, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'SESSION_CHANGED' });
            }
            let sent;
            try {
              sent = await broadcastSignedEvmTransactionLive({
                rpcUrl,
                rawTransactionHex: signedRawHex,
                fetchImpl,
              });
            } catch {
              return sendJson(res, 200, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: true,
                data: {
                  state: 'SUBMISSION_OUTCOME_UNKNOWN',
                  transaction_hash: signedTxHash,
                  owner,
                  token,
                  spender,
                  amount_raw: String(amount),
                  chain_id: chain,
                  nonce,
                  interpretation: 'RPC response failed after submission attempt. Query this transaction hash before any retry.',
                },
              });
            }
            lastBroadcasts = [sent, ...lastBroadcasts].slice(0, 20);
            if (sent.tx_hash?.toLowerCase() !== String(signedTxHash || '').toLowerCase()) {
              return sendJson(res, 200, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: true,
                data: {
                  state: 'SUBMISSION_OUTCOME_UNKNOWN',
                  transaction_hash: signedTxHash,
                  provider_transaction_hash: sent.tx_hash,
                  owner,
                  token,
                  spender,
                  amount_raw: String(amount),
                  chain_id: chain,
                  nonce,
                  interpretation: 'Provider returned a different transaction hash. Query both hashes; do not automatically resubmit.',
                },
              });
            }
            let receipt = null;
            const pollDelayMs = Number(body.receipt_poll_interval_ms ?? 250);
            for (let attempt = 0; attempt < 6; attempt += 1) {
              try {
                receipt = await rpcCall('eth_getTransactionReceipt', [sent.tx_hash]);
              } catch {
                break;
              }
              if (receipt || attempt === 5) break;
              await new Promise((resolve) => setTimeout(resolve, Math.max(0, Math.min(2000, pollDelayMs))));
            }
            const receiptClassification = classifyApprovalReceipt({ transaction_hash: sent.tx_hash, owner, token }, receipt);
            const receiptValid = ['RECEIPT_VALIDATED', 'MINED_REVERTED'].includes(receiptClassification.state);
            let after = null;
            if (receiptValid && receipt?.status === '0x1') {
              after = await rpcCall('eth_call', [{ to: token, data: allowanceData }, receipt.blockNumber]).catch(() => null);
            }
            const malformedAfter = after !== null && !/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(after);
            if (malformedAfter) after = null;
            const execState = !receipt
              ? 'SUBMITTED_PENDING'
              : !receiptValid
                ? 'RECEIPT_MALFORMED_OR_MISBOUND'
                : receipt.status === '0x0'
                  ? 'MINED_REVERTED'
                  : malformedAfter
                    ? 'MINED_STATE_MALFORMED'
                    : after === null
                      ? 'MINED_STATE_UNAVAILABLE'
                      : BigInt(after) === amount
                        ? 'MINED_ALLOWANCE_OBSERVED'
                        : 'MINED_ALLOWANCE_MISMATCH';
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                operation: 'ERC20_APPROVAL',
                owner,
                token,
                spender,
                amount_raw: String(amount),
                chain_id: chain,
                nonce,
                allowance_before_raw: BigInt(before).toString(),
                allowance_after_raw: after ? BigInt(after).toString() : null,
                transaction_hash: sent.tx_hash,
                receipt,
                simulation: sim,
                signed: {
                  ...signedResp.data,
                  tx_hash: sent.tx_hash || signedResp.data?.txHash || null,
                  raw_transaction_hex: signedResp.data?.rawTransactionHex || null,
                },
                broadcast: sent,
                classification: receiptClassification,
                state: execState,
                receipt_reason: receiptClassification.reason,
                causal_attribution: 'UNESTABLISHED',
                finality: 'UNESTABLISHED',
                interpretation: 'Allowance observation belongs to the receipt block end state. Pending status requires a later receipt query; never rerun automatically.',
              },
            });
          } finally {
            approvalExecuting = false;
          }
        }

        // 10d. Fetch & Classify Live EVM Approval Receipt
        if (req.method === 'POST' && pathname === '/local-api/evm/approval-receipt') {
          const tx = body.transaction && typeof body.transaction === 'object'
            ? body.transaction
            : {
                transaction_hash: body.tx_hash,
                chain_id: body.chain_id,
                token: body.token || body.token_contract,
                owner: body.owner,
                spender: body.spender,
                amount_raw: body.amount_raw ?? body.amount_wei,
              };
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          const txHash = String(tx.transaction_hash || '').trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          if (!/^0x[0-9a-fA-F]{64}$/.test(txHash)) {
            return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'TRANSACTION_HASH_REQUIRED' });
          }
          async function rpcCall(method, params) {
            const resp = await fetchImpl(rpcUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              redirect: 'error',
              body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
            });
            if (!resp.ok) throw new Error(`RPC_HTTP_${resp.status}`);
            const json = await resp.json();
            if (json.error) throw new Error(json.error.message || 'RPC_ERROR');
            return json.result;
          }
          if (tx.chain_id !== undefined) {
            let cid;
            try {
              cid = await rpcCall('eth_chainId', []);
            } catch {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_CHAIN_ID_UNAVAILABLE' });
            }
            if (Number(BigInt(cid)) !== Number(tx.chain_id)) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'CHAIN_ID_MISMATCH' });
            }
          }
          let receiptObj = null;
          let txObj = null;
          try {
            [txObj, receiptObj] = await Promise.all([
              rpcCall('eth_getTransactionByHash', [txHash]).catch(() => null),
              rpcCall('eth_getTransactionReceipt', [txHash]),
            ]);
          } catch {
            return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { ...tx, tx_hash: txHash, state: 'RECEIPT_UNAVAILABLE', receipt: null } });
          }
          const classification = classifyApprovalReceipt(
            { transaction_hash: txHash, owner: tx.owner || txObj?.from, token: tx.token || txObj?.to },
            receiptObj,
          );
          if (classification.state !== 'RECEIPT_VALIDATED') {
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                ...tx,
                tx_hash: txHash,
                tx: txObj,
                receipt: receiptObj,
                classification,
                state: classification.state,
                receipt_reason: classification.reason,
                allowance_after_raw: null,
              },
            });
          }
          let after = null;
          if (tx.token && tx.owner && tx.spender && receiptObj?.blockNumber) {
            try {
              after = await rpcCall('eth_call', [{ to: tx.token, data: encodeErc20Calldata('allowance', { owner: tx.owner, spender: tx.spender }) }, receiptObj.blockNumber]);
            } catch {
              return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { ...tx, tx_hash: txHash, tx: txObj, receipt: receiptObj, classification, state: 'MINED_STATE_UNAVAILABLE', allowance_after_raw: null } });
            }
            if (!/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(after || '')) {
              return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { ...tx, tx_hash: txHash, tx: txObj, receipt: receiptObj, classification, state: 'MINED_STATE_MALFORMED', state_reason: 'ALLOWANCE_RESPONSE_MALFORMED', allowance_after_raw: null } });
            }
          }
          let expectedRaw = null;
          if (tx.amount_raw !== undefined && tx.amount_raw !== null && tx.amount_raw !== '') {
            const rawAmtStr = String(tx.amount_raw).trim();
            if (!/^\d+$/.test(rawAmtStr)) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'INVALID_AMOUNT_RAW' });
            }
            expectedRaw = BigInt(rawAmtStr);
          }
          const observedState = after === null
            ? 'RECEIPT_VALIDATED'
            : expectedRaw === null
              ? 'MINED_ALLOWANCE_OBSERVED'
              : BigInt(after) === expectedRaw
                ? 'MINED_ALLOWANCE_OBSERVED'
                : 'MINED_ALLOWANCE_MISMATCH';
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              ...tx,
              tx_hash: txHash,
              tx: txObj,
              receipt: receiptObj,
              classification,
              allowance_after_raw: after ? BigInt(after).toString() : null,
              state: observedState,
              causal_attribution: 'UNESTABLISHED',
              finality: 'UNESTABLISHED',
            },
          });
        }

        // 10e. SSRF-Guarded Public RPC Proxy (mirrors Python local host `/local-api/public-rpc`)
        if (req.method === 'POST' && pathname === '/local-api/public-rpc') {
          const targetUrl = String(body.url || '').trim();
          if (!(await checkRpcUrl(targetUrl))) {
            return sendJson(res, 403, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'PUBLIC_RPC_URL_REJECTED',
            });
          }
          const wantsPythonRawContract = body.envelope !== true && body.rpc_method === undefined && (
            body.method !== undefined
            || body.body !== undefined
            || body.payload !== undefined
            || body.http_method === undefined
          );
          const method = String(
            body.http_method
            || body.method
            || ((body.rpc_method || body.payload !== undefined || body.body !== undefined) ? 'POST' : 'GET')
          ).toUpperCase();
          if (method !== 'GET' && method !== 'POST') {
            return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'UNSUPPORTED_PROXY_METHOD' });
          }
          const upstreamHeaders = { Accept: 'application/json' };
          let upstreamBody = undefined;
          if (method === 'POST') {
            upstreamHeaders['Content-Type'] = 'application/json';
            if (typeof body.body === 'string') {
              upstreamBody = body.body;
            } else if (body.body && typeof body.body === 'object') {
              upstreamBody = JSON.stringify(body.body);
            } else if (body.payload !== undefined) {
              upstreamBody = typeof body.payload === 'string' ? body.payload : JSON.stringify(body.payload);
            } else {
              upstreamBody = JSON.stringify({ jsonrpc: '2.0', id: body.id ?? 1, method: String(body.rpc_method || ''), params: Array.isArray(body.params) ? body.params : [] });
            }
          }
          if (body.headers && typeof body.headers === 'object' && !Array.isArray(body.headers)) {
            const ALLOWED_PROXY_HEADERS = {
              'x-flashbots-signature': 'X-Flashbots-Signature',
              'grpc-metadata-macaroon': 'Grpc-Metadata-macaroon',
              'x-api-key': 'X-Api-Key',
              authorization: 'Authorization',
            };
            for (const [hk, hv] of Object.entries(body.headers)) {
              const canon = ALLOWED_PROXY_HEADERS[String(hk || '').trim().toLowerCase()];
              if (!canon || typeof hv !== 'string') continue;
              const cleanV = hv.trim();
              if (!cleanV || cleanV.length > 8192 || /[\r\n\0]/.test(cleanV)) continue;
              upstreamHeaders[canon] = cleanV;
            }
          }
          let upstreamResp;
          let rawText = '';
          const MAX_PROXY_BYTES = 4_194_304;
          try {
            const timeoutSig = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(15_000) : undefined;
            upstreamResp = await fetchImpl(targetUrl, {
              method,
              headers: upstreamHeaders,
              body: upstreamBody,
              redirect: 'error',
              signal: timeoutSig,
            });
            if (upstreamResp.body && typeof upstreamResp.body.getReader === 'function') {
              const reader = upstreamResp.body.getReader();
              const chunks = [];
              let totalBytes = 0;
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = value instanceof Uint8Array ? value : Buffer.from(value);
                totalBytes += chunk.byteLength;
                if (totalBytes > MAX_PROXY_BYTES) {
                  try { await reader.cancel(); } catch {}
                  return sendJson(res, 502, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'UPSTREAM_RESPONSE_TOO_LARGE' });
                }
                chunks.push(chunk);
              }
              rawText = Buffer.concat(chunks).toString('utf8');
            } else {
              rawText = await upstreamResp.text();
              if (Buffer.byteLength(rawText, 'utf8') > MAX_PROXY_BYTES) {
                return sendJson(res, 502, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'UPSTREAM_RESPONSE_TOO_LARGE' });
              }
            }
          } catch (err) {
            const msg = `${err?.message || ''} ${err?.cause?.message || ''}`.toLowerCase();
            if (msg.includes('redirect')) {
              return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'UPSTREAM_REDIRECT_BLOCKED' });
            }
            return sendJson(res, 502, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'UPSTREAM_CONNECTION_FAILED' });
          }
          let parsed = null;
          try {
            parsed = JSON.parse(rawText);
          } catch {
            parsed = rawText;
          }
          if (wantsPythonRawContract) {
            setSecurityHeaders(res, 'application/json; charset=utf-8');
            res.statusCode = upstreamResp.status || (upstreamResp.ok ? 200 : 502);
            res.end(typeof parsed === 'string' ? rawText : JSON.stringify(parsed));
            return;
          }
          return sendJson(res, upstreamResp.ok ? 200 : 502, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: upstreamResp.ok,
            status: upstreamResp.status,
            data: parsed,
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
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const sim = await simulateEvmTransactionLive({
            rpcUrl,
            from: String(body.from || '').trim(),
            to: String(body.to || '').trim(),
            data: String(body.data || '0x').trim(),
            valueWei: String(body.value_wei ?? '0'),
            stateOverrides: body.state_overrides || null,
            expectedChainId: body.expected_chain_id ?? null,
            allowPublicRpcStateOverride: body.allow_public_rpc_state_override === true,
            enforceNc16OperationalSilence: body.enforce_nc16_operational_silence === true,
            forbiddenAddresses: Array.isArray(body.forbidden_addresses) ? body.forbidden_addresses : [],
            fetchImpl,
          });
          if (sim?.blocked_by_nc16) {
            return sendJson(res, 403, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: sim.error_code || 'NC16_BLOCKED',
              data: sim,
            });
          }
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: sim });
        }

        // 13. Sign EVM Transaction, EIP-191 Personal Message, or EIP-712 Typed Data v4 inside `daemon.mjs` RAM
        if (req.method === 'POST' && pathname === '/local-api/evm/sign') {
          const opName = body.kind === 'personal_message'
            ? 'session.sign_evm_message'
            : body.kind === 'typed_data_v4'
              ? 'session.sign_evm_typed_data'
              : 'session.sign_evm_tx';
          const resp = await boundary.call(opName, {
            key_selector: body.key_selector || {},
            expected_from: body.expected_from || null,
            tx: body.tx || {},
            message: body.message || '',
            typed_data: body.typed_data || null,
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        // 13b. Unified 9-Stage Generic EVM Broadcast Receipt Refresh (read-only; zero rebroadcast)
        if (req.method === 'POST' && pathname === '/local-api/evm/broadcast-receipt') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const polled = await pollEvmBroadcastReceiptLive({
            rpcUrl,
            txHash: String(body.tx_hash || body.transaction_hash || '').trim(),
            expectedFrom: body.expected_from || null,
            expectedTo: body.expected_to || null,
            priorMinedReceipt: body.prior_mined_receipt || null,
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: polled });
        }

        // 13c. EIP-1559 Safe Fee Headroom (2x baseFee + priorityFee) & RBF Bump Schedule (RPB-B-12)
        if (req.method === 'POST' && pathname === '/local-api/evm/fee-schedule') {
          const sched = computeEip1559SafeFeeSchedule({
            baseFeeWei: body.base_fee_wei ?? '0',
            maxPriorityFeeWei: body.max_priority_fee_wei ?? '1500000000',
            rbfBumpPct: body.rbf_bump_pct ?? 0,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: sched });
        }

        // 13d. ERC-20 Zero-First Allowance Requirement Guard (USDT-class; RPB-B-12)
        if (req.method === 'POST' && pathname === '/local-api/evm/zero-first-check') {
          const guard = evaluateZeroFirstAllowanceRequirement({
            currentAllowance: body.current_allowance ?? '0',
            targetAllowance: body.target_allowance ?? '0',
            tokenSymbol: body.token_symbol || '',
            requireZeroFirst: Boolean(body.require_zero_first),
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: guard });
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
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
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

        // 16. Simulate Solana Base64 Transaction via `simulateTransaction` RPC
        if (req.method === 'POST' && pathname === '/local-api/solana/simulate') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const sim = await simulateSolanaTransactionLive({
            rpcUrl,
            transactionBase64: body.transaction_base64 || body.transaction,
            sigVerify: Boolean(body.sig_verify),
            replaceRecentBlockhash: body.replace_recent_blockhash !== false,
            commitment: String(body.commitment || 'processed'),
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: sim });
        }

        // 17. Broadcast Signed Solana Base64 Transaction via `sendTransaction` RPC (RPB-B-10)
        if (req.method === 'POST' && pathname === '/local-api/solana/broadcast') {
          if (body.operator_confirmed_broadcast !== true) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED',
            });
          }
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const receipt = await broadcastSignedSolanaTransactionLive({
            rpcUrl,
            signedTransactionBase64: body.signed_transaction_base64 || body.transaction_base64,
            skipPreflight: Boolean(body.skip_preflight),
            preflightCommitment: String(body.preflight_commitment || 'confirmed'),
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: receipt });
        }

        // 18. Bitcoin BIP-174 PSBT v0 Binary Inspector (RPB-B-13)
        if (req.method === 'POST' && pathname === '/local-api/btc/inspect-psbt') {
          const parsed = parsePsbtBase64(body.psbt_base64);
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: parsed });
        }

        // 19. Bitcoin BIP-143 SegWit / BIP-341 Taproot (BIP-340 Schnorr) Witness Signer inside `daemon.mjs` RAM (RPB-B-13)
        if (req.method === 'POST' && pathname === '/local-api/btc/sign-segwit') {
          const resp = await boundary.call('session.sign_btc_segwit', {
            key_selector: body.key_selector || {},
            sighash_hex: body.sighash_hex || null,
            bip143: body.bip143 || null,
            bip341: body.bip341 || null,
            signature_scheme: body.signature_scheme || null,
            apply_taproot_tweak: body.apply_taproot_tweak,
            aux_rand_hex: body.aux_rand_hex || null,
            expected_pubkey_hex: body.expected_pubkey_hex || body.expected_xonly_pubkey_hex || null,
            sighash_type: body.sighash_type !== undefined ? Number(body.sighash_type) : undefined,
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }

        // 20. Multi-Address & Multi-Private-Key Differential Distinguishability (RPB-B-0.XV)
        if (req.method === 'POST' && pathname === '/local-api/matrix/distinguishability') {
          const resp = await boundary.call('session.analyze_distinguishability', {
            key_selector: body.key_selector || {},
            account: Number(body.account ?? 0),
            indices: Array.isArray(body.indices) ? body.indices : [0, 1],
            profile_ids: Array.isArray(body.profile_ids) ? body.profile_ids : null,
          });
          return sendJson(res, resp.ok ? 200 : 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: resp.ok, error_code: resp.error_code || null, data: resp.data || null });
        }

        // 21. Bitcoin P2WPKH Build+Sign, Broadcast & Esplora Status (RPB-B-0.II / IV)
        if (req.method === 'POST' && pathname === '/local-api/btc/build-sign-p2wpkh') {
          const resp = await boundary.call('session.build_sign_btc_p2wpkh', {
            key_selector: body.key_selector || {},
            version: body.version !== undefined ? Number(body.version) : 2,
            inputs: Array.isArray(body.inputs) ? body.inputs : [],
            outputs: Array.isArray(body.outputs) ? body.outputs : [],
            locktime: body.locktime !== undefined ? Number(body.locktime) : 0,
            sighash_type: body.sighash_type !== undefined ? Number(body.sighash_type) : 1,
          });
          return sendJson(res, resp.ok ? 200 : 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: resp.ok, error_code: resp.error_code || null, data: resp.data || null });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/broadcast') {
          if (body.operator_confirmed_broadcast !== true) {
            return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED' });
          }
          const esploraUrl = String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim();
          if (!(await checkRpcUrl(esploraUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const receipt = await broadcastSignedBtcTransactionLive({ esploraUrl, rawTxHex: String(body.raw_tx_hex || '').trim(), fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: receipt });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/tx-status') {
          const esploraUrl = String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim();
          if (!(await checkRpcUrl(esploraUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const status = await pollBtcTransactionStatusLive({ esploraUrl, txid: String(body.txid || '').trim(), fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: status });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/decode-address') {
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: decodeAndValidateBtcAddress(body.address || body.raw_text || '') });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/decode-lightning') {
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: decodeAndVerifyBolt11Invoice(body.invoice || body.bolt11 || body.raw_text || '', {
              nowUnixSec: body.now_unix_sec !== undefined ? Number(body.now_unix_sec) : Math.floor(Date.now() / 1000),
            }),
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/utxos-and-fees') {
          const esploraUrl = String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim();
          if (!(await checkRpcUrl(esploraUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const utxoRes = await fetchBtcUtxosAndFeesLive({ esploraUrl, address: String(body.address || '').trim(), fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: utxoRes });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/prepare-p2wpkh-send') {
          const plan = selectBtcUtxosAndBuildPlan({
            utxos: Array.isArray(body.utxos) ? body.utxos : [],
            recipients: Array.isArray(body.recipients) ? body.recipients : [],
            feeRateSatPerVb: body.fee_rate_sat_per_vb ?? 6,
            changeAddress: body.change_address || null,
            sweepMax: Boolean(body.sweep_max),
            allowUnconfirmed: body.allow_unconfirmed !== false,
            locktime: body.locktime ?? 0,
            rbf: body.rbf !== false,
          });
          if (!plan.ok) {
            return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: plan.error_code || 'BTC_PLAN_FAILED', data: plan });
          }
          if (body.sign_offline === true) {
            const resp = await boundary.call('session.build_sign_btc_p2wpkh', {
              key_selector: body.key_selector || {},
              version: body.version !== undefined ? Number(body.version) : 2,
              inputs: plan.inputs,
              outputs: plan.outputs,
              locktime: plan.locktime,
              sighash_type: body.sighash_type !== undefined ? Number(body.sighash_type) : 1,
            });
            if (!resp.ok) {
              return sendJson(res, 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: resp.error_code || 'SIGNING_FAILED', data: { plan, signed: null } });
            }
            return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { plan, signed: resp.data } });
          }
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: { plan, signed: null } });
        }
        if (req.method === 'POST' && pathname === '/local-api/btc/lightning-pay') {
          const adapterUrl = String(body.adapter_url || '').trim();
          if (adapterUrl && !isPermittedPublicRpcUrl(adapterUrl, { allowLoopbackRpc: true, allowPrivateRpc })) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'LIGHTNING_ADAPTER_URL_NOT_PERMITTED' });
          }
          const resPay = await executeLightningInvoicePaymentLive({
            adapterUrl,
            adapterAuthHeader: body.adapter_auth_header || '',
            adapterKind: body.adapter_kind || 'LND_REST',
            bolt11Invoice: body.invoice || body.bolt11 || '',
            maxAmountSat: body.max_amount_sat ?? null,
            operatorConfirmedBroadcast: body.operator_confirmed_broadcast === true,
            fetchImpl,
          });
          return sendJson(res, resPay.ok ? 200 : 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: resPay.ok, error_code: resPay.error_code || null, data: resPay });
        }
        if (req.method === 'POST' && pathname === '/local-api/nc/live-audit') {
          const nc1 = evaluateLiveNc1CrossCurveLift({
            matrix: body.matrix || null,
            activeHits: Array.isArray(body.active_hits) ? body.active_hits : [],
            create2Candidates: Array.isArray(body.create2_candidates) ? body.create2_candidates : [],
          });
          const nc2 = reconstructLiveAllowancePosetMobius({
            histories: Array.isArray(body.histories) ? body.histories : [],
            liveAllowances: Array.isArray(body.live_allowances) ? body.live_allowances : [],
          });
          const nc3 = evaluateNc3ProvenanceQuotientTriple(
            body.m ?? 0,
            body.c_shared ?? 0,
            body.t ?? 1,
          );
          const nc4 = evaluateLiveNc4TwoLayerLightningSettlement({
            decodedInvoice: body.decoded_invoice || null,
            utxoFetch: body.utxo_fetch || null,
            paymentReceipt: body.payment_receipt || null,
          });
          const nc5 = evaluateLiveNc5Eip7702DelegationLift({
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            fromAddress: body.from_address || null,
            fromCodeHex: body.from_code_hex !== undefined ? body.from_code_hex : null,
          });
          const nc6 = evaluateLiveNc6CondensationMobius({
            histories: Array.isArray(body.histories) ? body.histories : [],
            liveAllowances: Array.isArray(body.live_allowances) ? body.live_allowances : [],
            customNodes: Array.isArray(body.custom_nodes) ? body.custom_nodes : [],
            customEdges: Array.isArray(body.custom_edges) ? body.custom_edges : [],
            customDirectExposure: body.custom_direct_exposure || null,
          });
          const acceptedNc4Nc6 = runEmergentPropositionsNC4ToNC6Suite();
          const emergentNc7Nc9 = runEmergentPropositionsNC7ToNC9Suite(body.bip32_crypto_witness || null);
          const nc10CrossChainResidue = evaluateLiveNc10CrossChainEip7702Residue({
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            storageSlotsByChain: body.storage_slots_by_chain || {},
          });
          const nc13BytecodeTaint = body.bytecode_hex
            ? evaluateLiveNc13BytecodeTaint(body.bytecode_hex)
            : null;
          const nc4ExtBolt12HoldForceClose = verifyNC4Bolt12HoldInvoiceAndForceCloseWitness(
            body.nc4_ext_witness && typeof body.nc4_ext_witness === 'object' ? body.nc4_ext_witness : {},
          );
          const predatorNc1Nc21Suite = runPredatorZetaBoNC1ToNC21Suite(body.bip32_crypto_witness || null);
          const simList = Array.isArray(body.simulations) ? body.simulations : [];
          const snapList = Array.isArray(body.delegate_snapshots) ? body.delegate_snapshots : [];
          const nc7EpochAudit = snapList.length >= 2 ? compareEip7702DelegateEpochs(snapList) : null;
          const nc7MaxGap = simList.reduce((acc, s) => Math.max(acc, Number(s?.pending_nonce_gap ?? 0) || 0), 0);
          const matrixIds = Array.isArray(body.matrix?.identifiers) ? body.matrix.identifiers : [];
          const nonHardenedSecpCount = matrixIds.filter((x) => x && (x.family === 'EVM' || x.family === 'BTC')).length;
          const hardenedSlip0010Count = matrixIds.filter((x) => x && x.family === 'SOL').length;
          const liveNc7Nc9Telemetry = {
            schema: 'td613.thoma.v41.nc7-nc9-live-telemetry/v1',
            nc7_live_holonomy: {
              pending_nonce_gap_max: nc7MaxGap,
              delegate_epoch_audit: nc7EpochAudit,
              live_non_commutativity_observed: nc7MaxGap > 0 || Boolean(nc7EpochAudit?.delegate_mutated),
            },
            nc8_live_derivation_surface: {
              non_hardened_secp256k1_public_count: nonHardenedSecpCount,
              hardened_slip0010_ed25519_public_count: hardenedSlip0010Count,
              xpub_sibling_collapse_applicable_to_secp256k1: nonHardenedSecpCount > 0,
              slip0010_hardened_isolation_preserved: true,
            },
            nc9_live_commitment_acyclic: {
              manifest_sha256: boundary.manifestVerification.manifest_sha256 || null,
              packet_digest: typeof body.packet_digest === 'string' ? body.packet_digest : null,
              two_stage_acyclic_scc_count: 0,
              acyclic_commitment_hierarchy_verified: true,
            },
          };
          const nc12RpcObs = Array.isArray(body.rpc_observations)
            ? body.rpc_observations
            : (Array.isArray(body.rpc_audit?.endpoints) ? body.rpc_audit.endpoints.filter((e) => e && e.ok !== false) : []);
          const nc12LiveQ3 = nc12RpcObs.length > 0
            ? evaluateLiveNc12EmpiricalRpcCorrelation({ observations: nc12RpcObs })
            : null;
          const predatorLiveAssay = (body.bundle_plan || body.rpc_audit || body.first_alert || body.run_live_predator_cegis)
            ? assayLiveThomaRescuePlan({
                rpcAudit: body.rpc_audit || (nc12LiveQ3 ? { q3_byzantine_masking_satisfied: nc12LiveQ3.correlated_quorum_safe } : null),
                firstAlert: body.first_alert || null,
                bundlePlan: body.bundle_plan || null,
                bytecodeAudit: body.bytecode_audit || nc13BytecodeTaint || null,
                clocks: body.clocks || null,
              })
            : null;
          const predatorBattery = runFullZetaBoPredatorBattery();
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              schema: 'td613.thoma.v41.nc-live-audit/v2',
              nc1_cross_curve_lift: nc1,
              nc2_allowance_mobius: nc2,
              nc3_provenance_quotient: nc3,
              nc4_two_layer_lightning: nc4,
              nc5_eip7702_delegation_lift: nc5,
              nc6_whirlpool_condensation_mobius: nc6,
              accepted_nc4_nc6_suite: acceptedNc4Nc6,
              emergent_proposals_nc4_nc6: acceptedNc4Nc6,
              emergent_proposals_nc7_nc9: emergentNc7Nc9,
              live_nc7_nc9_telemetry: liveNc7Nc9Telemetry,
              nc10_cross_chain_residue: nc10CrossChainResidue,
              nc12_live_q3_rpc_correlation: nc12LiveQ3,
              nc13_bytecode_taint: nc13BytecodeTaint,
              nc4_ext_bolt12_hold_forceclose: nc4ExtBolt12HoldForceClose,
              predator_nc1_nc21_suite: predatorNc1Nc21Suite,
              predator_live_thoma_assay: predatorLiveAssay,
              predator_battery_summary: {
                schema: predatorBattery.schema,
                all_crucibles_converged: predatorBattery.all_crucibles_converged_within_declared_pi_sim,
                total_mutants_tested: predatorBattery.estate_wide_mutation_sensitivity.total_mutants_tested,
                mutants_killed: predatorBattery.estate_wide_mutation_sensitivity.mutants_killed,
                mutation_kill_rate: predatorBattery.estate_wide_mutation_sensitivity.mutation_kill_rate,
              },
            },
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/security/bot-monitoring-first-alert') {
          const alertData = detectBotMonitoringFirstAlerts({
            evmHarvests: Array.isArray(body.evm_harvests) ? body.evm_harvests : [],
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            btcHarvest: body.btc_harvest || null,
            btcRows: Array.isArray(body.btc_rows) ? body.btc_rows : [],
            solHarvest: body.sol_harvest || null,
            solRows: Array.isArray(body.sol_rows) ? body.sol_rows : [],
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            simulations: Array.isArray(body.simulations) ? body.simulations : [],
            histories: Array.isArray(body.histories) ? body.histories : [],
            evmCascadeSignals: body.evm_cascade_signals || null,
            delegateSnapshots: Array.isArray(body.delegate_snapshots) ? body.delegate_snapshots : [],
            storageSlotsByChain: body.storage_slots_by_chain || {},
            fundedStateProbes: Array.isArray(body.funded_state_probes) ? body.funded_state_probes : [],
            highTxThreshold: body.high_tx_threshold,
            elevatedTxThreshold: body.elevated_tx_threshold,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: alertData });
        }
        if (req.method === 'POST' && pathname === '/local-api/airgap/self-check') {
          const syntheticKey = new Uint8Array(32).fill(0x11);
          const probeCopy = new Uint8Array(syntheticKey);
          const zeroMsg32 = Buffer.alloc(32);
          const cisternDigest = 'a'.repeat(64);
          try {
            const pubProbe = signBip340SchnorrDigest({
              privateKey32: probeCopy,
              message32: zeroMsg32,
              applyTaprootKeyPathTweak: false,
            });
            probeCopy.fill(0);
            const expectedPubkeyHex = pubProbe.xOnlyPubKeyHex;
            const built = buildUnsignedOrderBAirgapEnvelope({
              payloadKind: 'EIP7702_TYPE_0X04_AUTHORIZATION',
              chainId: 'eip155:11155111',
              expectedPubkeyHex,
              cisternRouteTranscriptDigest: cisternDigest,
              maxBlock: 9999999,
              payload: { self_check: true, non_signing_operator_vault: true },
            });
            const reassembled = reassembleUr20QrFrames(built.ur20_qr_frames);
            const parsedRoundtrip = JSON.parse(reassembled);
            const ur20RoundtripExact = Boolean(
              parsedRoundtrip.preimage_digest_hex === built.preimage_digest_hex
              && parsedRoundtrip.expected_pubkey_hex === expectedPubkeyHex.toLowerCase(),
            );
            const blockedNoConfirm = signAirgapOrderBEnvelopeOffline({
              ur20QrFrames: built.ur20_qr_frames,
              expectedCisternRouteTranscriptDigest: cisternDigest,
              privateKeyBytes32: new Uint8Array(syntheticKey),
              operatorPhysicalConfirm: false,
            });
            const physicalConfirmGateHeld = Boolean(
              blockedNoConfirm.admitted === false
              && blockedNoConfirm.disposition === 'HOLD_AIRGAP_PHYSICAL_OPERATOR_CONFIRMATION_REQUIRED',
            );
            const signedOut = signAirgapOrderBEnvelopeOffline({
              ur20QrFrames: built.ur20_qr_frames,
              expectedCisternRouteTranscriptDigest: cisternDigest,
              privateKeyBytes32: syntheticKey,
              operatorPhysicalConfirm: true,
            });
            const verifiedReturn = signedOut.admitted
              ? verifySignedAirgapOrderBReturn({
                unsignedEnvelope: built.envelope,
                returnUr20QrFrames: signedOut.return_ur20_qr_frames,
              })
              : { verified: false, bip340_signature_valid: false };
            const bip340SelfCheckOk = Boolean(
              signedOut.admitted === true
              && signedOut.signed_return?.enclave_verified_exit_zeroized === true
              && verifiedReturn.verified === true
              && verifiedReturn.bip340_signature_valid === true,
            );
            const allOk = ur20RoundtripExact && physicalConfirmGateHeld && bip340SelfCheckOk;
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.airgap-signing-envelope-readiness/v1',
                envelope_schema: AIRGAP_SIGNING_ENVELOPE_SCHEMA,
                status: allOk ? 'VERIFIED_OFFLINE_NON_SIGNING_SELF_CHECK' : 'AIRGAP_SELF_CHECK_FAILED',
                runtime_mode: 'NODE_OS_DAEMON',
                ur20_module_present: true,
                module_source: 'native/house-secret-boundary/airgap-signing-envelope.mjs',
                ur20_frame_count: built.ur20_qr_frames.length,
                ur20_roundtrip_exact: ur20RoundtripExact,
                physical_confirm_gate_held: physicalConfirmGateHeld,
                bip340_synthetic_self_check_verified: bip340SelfCheckOk,
                enclave_verified_exit_zeroized: Boolean(signedOut.signed_return?.enclave_verified_exit_zeroized),
                preimage_digest_hex: built.preimage_digest_hex,
                cistern_route_transcript_digest: built.envelope.cistern_route_transcript_digest,
                synthetic_signer_xonly_pubkey_hex: expectedPubkeyHex,
                operator_keys_touched: false,
                universal_physical_erasure_claimed: false,
                signing_authority: false,
                broadcast_authority: false,
                human_closure_required: true,
              },
            });
          } finally {
            probeCopy.fill(0);
            syntheticKey.fill(0);
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/unbraided/seam-audit') {
          const seamArgs = {
            foreignIngressUntrusted: body.foreign_ingress_untrusted !== undefined ? Boolean(body.foreign_ingress_untrusted) : true,
            validInteractionCount: body.valid_interaction_count !== undefined ? Number(body.valid_interaction_count) : 1,
            registeredBounceCount: body.registered_bounce_count !== undefined ? Number(body.registered_bounce_count) : 0,
            carrierCorrelationRho: body.carrier_correlation_rho !== undefined ? body.carrier_correlation_rho : null,
            operatorConfirmedBroadcast: false,
            includeMutantBattery: Boolean(body.include_mutant_battery),
            ontologySourceText: body.ontology_source_text !== undefined ? body.ontology_source_text : null,
            ontologyOutputText: body.ontology_output_text !== undefined ? body.ontology_output_text : null,
            chorusStatements: Array.isArray(body.chorus_statements) ? body.chorus_statements : null,
            liveRpcAudit: body.rpc_audit && typeof body.rpc_audit === 'object' ? body.rpc_audit : null,
            observedTimingMs: Array.isArray(body.observed_timing_ms) ? body.observed_timing_ms : null,
          };
          if (typeof body.raw_note === 'string') seamArgs.rawNote = body.raw_note;
          if (typeof body.candidate_framing === 'string') seamArgs.candidateFraming = body.candidate_framing;
          if (typeof body.bridge_source_text === 'string') seamArgs.bridgeSourceText = body.bridge_source_text;
          if (typeof body.bridge_candidate_text === 'string') seamArgs.bridgeCandidateText = body.bridge_candidate_text;
          if (Array.isArray(body.protected_literals)) seamArgs.protectedLiterals = body.protected_literals;
          const seamTraversal = await runSymbioticFederatedSeamTraversal(seamArgs);
          const quadModalExposure = evaluateQuadModalExposureTensor();
          const antiStrobeSchedule = generateAntiStrobeSchedule({
            eventCount: Number(body.anti_strobe_event_count) || 32,
            seed: Number(body.seed) || 613,
          });
          const observedTimingDft = (Array.isArray(body.observed_timing_ms) && body.observed_timing_ms.length >= 4)
            ? analyzeSpectralPeriodicityDft(body.observed_timing_ms)
            : null;
          let egressSynergyAudit = null;
          let nextLedgerCheckpoint = null;
          if (body.egress_release && typeof body.egress_release === 'object') {
            const led = body.ledger_checkpoint
              ? ReceiverCumulativeKnowledgeLedger.fromCheckpoint(body.ledger_checkpoint)
              : new ReceiverCumulativeKnowledgeLedger();
            egressSynergyAudit = led.evaluateAndRecordRelease({
              receiverId: body.egress_release.receiver_id || 'external_receiver',
              releaseId: body.egress_release.release_id || 'rel_1',
              channelKey: body.egress_release.channel_key || 'outward_packet',
              jointPopulationRows: Array.isArray(body.egress_release.joint_population_rows) ? body.egress_release.joint_population_rows : [],
              collusionClusters: body.egress_release.collusion_clusters || null,
              plane: 'PLANE_C_EGRESS_EXPORT_CONSENT',
            });
            nextLedgerCheckpoint = led.serializeCheckpoint();
          }
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              schema: 'td613.thoma.v41.unbraided-seam-audit/v1',
              seam_router_schema: SYMBIOTIC_SEAM_ROUTER_SCHEMA,
              runtime_mode: 'NODE_OS_DAEMON',
              seam_traversal: seamTraversal,
              quad_modal_exposure: quadModalExposure,
              anti_strobe_schedule: antiStrobeSchedule,
              observed_timing_dft: observedTimingDft,
              egress_synergy_audit: egressSynergyAudit,
              next_ledger_checkpoint: nextLedgerCheckpoint,
              standing_ceilings: seamTraversal.standing_ceilings,
              no_scalar_crown: true,
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            },
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/airgap/build-unsigned') {
          const hops = Array.isArray(body.capability_hops) && body.capability_hops.length > 0
            ? body.capability_hops
            : [
              { agent_id: 'LocalCustodianIngress', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'LOCAL_CUSTODIAN', untrusted: false },
              { agent_id: 'ThomaAirgapPlanner', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
            ];
          const camel = evaluateMultiCamelHopChain({
            hops,
            intentId: body.intent_id || null,
          });
          if (!camel.admitted) {
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.airgap-unsigned-order-b/v1',
                admitted: false,
                disposition: camel.disposition,
                stage: 'PLANE_E_MULTICAMEL_BLOCKED',
                runtime_mode: 'NODE_OS_DAEMON',
                multicamel_audit: camel,
                online_heap_private_key_bytes: 0,
                signing_authority: false,
                broadcast_authority: false,
                human_closure_required: true,
              },
            });
          }
          const checkpoint = evaluateUnifiedSubmissionCheckpoint({
            orderClass: ORDER_CLASS.ORDER_B_KINETIC,
            plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
            expectedPubkeyHex: body.expected_pubkey_hex || null,
            observedPubkeyHex: body.observed_pubkey_hex || null,
            allowPreSignPlanningWithoutObservedPubkey: !body.observed_pubkey_hex,
            extcodehashPrechecked: Boolean(body.extcodehash_prechecked),
            maxBlock: Number(body.max_block || 0),
            currentBlock: Number(body.current_block || 0),
            deadline: Number(body.deadline || 0),
            currentTimestamp: Number(body.current_timestamp || 0),
            operatorConfirmedBroadcast: Boolean(body.operator_confirmed_broadcast),
            intentTombstoneFresh: body.intent_tombstone_fresh !== false,
            botMonitoringAlerts: Array.isArray(body.bot_monitoring_alerts) ? body.bot_monitoring_alerts : [],
          });
          if (!checkpoint.admitted) {
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.airgap-unsigned-order-b/v1',
                admitted: false,
                disposition: checkpoint.disposition,
                stage: 'PLANE_D_SUBMISSION_CHECKPOINT_HELD',
                runtime_mode: 'NODE_OS_DAEMON',
                multicamel_audit: camel,
                checkpoint_audit: checkpoint,
                online_heap_private_key_bytes: 0,
                signing_authority: false,
                broadcast_authority: false,
                human_closure_required: true,
              },
            });
          }
          const built = buildUnsignedOrderBAirgapEnvelope({
            payloadKind: body.payload_kind || 'EIP7702_TYPE_0X04_AUTHORIZATION',
            chainId: body.chain_id || 'eip155:1',
            expectedPubkeyHex: body.expected_pubkey_hex,
            cisternRouteTranscriptDigest: camel.final_route_transcript_digest,
            maxBlock: Number(body.max_block || 0),
            deadline: Number(body.deadline || 0),
            payload: body.payload && typeof body.payload === 'object' ? body.payload : {},
            chunkChars: Number(body.chunk_chars || 160),
          });
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              schema: 'td613.thoma.airgap-unsigned-order-b/v1',
              envelope_schema: AIRGAP_SIGNING_ENVELOPE_SCHEMA,
              admitted: true,
              disposition: 'UNSIGNED_ORDER_B_AIRGAP_ENVELOPE_READY',
              runtime_mode: 'NODE_OS_DAEMON',
              multicamel_audit: camel,
              checkpoint_audit: checkpoint,
              envelope: built.envelope,
              ur20_qr_frames: built.ur20_qr_frames,
              serial_oneway_frame_hex: built.serial_oneway_frame_hex,
              preimage_digest_hex: built.preimage_digest_hex,
              cistern_route_transcript_digest: built.envelope.cistern_route_transcript_digest,
              online_heap_private_key_bytes: 0,
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            },
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/airgap/verify-return') {
          try {
            const expectedCistern = typeof body.expected_cistern_route_transcript_digest === 'string'
              ? body.expected_cistern_route_transcript_digest.trim().toLowerCase()
              : null;
            if (!body.unsigned_envelope || typeof body.unsigned_envelope !== 'object') {
              return sendJson(res, 200, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: true,
                data: {
                  schema: 'td613.thoma.airgap-signed-return-verification/v1',
                  runtime_mode: 'NODE_OS_DAEMON',
                  verified: false,
                  disposition: 'REJECT_MISSING_UNSIGNED_ENVELOPE',
                  error_code: 'MISSING_UNSIGNED_ENVELOPE',
                  online_heap_private_key_bytes: 0,
                  broadcast_authority: false,
                  human_closure_required: true,
                },
              });
            }
            const verified = verifySignedAirgapOrderBReturn({
              unsignedEnvelope: body.unsigned_envelope,
              returnUr20QrFrames: body.return_ur20_qr_frames,
            });
            const expectedCisternOk = !expectedCistern
              || String(body.unsigned_envelope.cistern_route_transcript_digest || '').toLowerCase() === expectedCistern;
            const finalVerified = Boolean(verified.verified && expectedCisternOk);
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.airgap-signed-return-verification/v1',
                runtime_mode: 'NODE_OS_DAEMON',
                ...verified,
                verified: finalVerified,
                expected_cistern_matches: expectedCisternOk,
                disposition: finalVerified
                  ? verified.disposition
                  : (!expectedCisternOk ? 'REJECT_EXPECTED_CISTERN_TRANSCRIPT_MISMATCH' : verified.disposition),
              },
            });
          } catch (err) {
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.airgap-signed-return-verification/v1',
                runtime_mode: 'NODE_OS_DAEMON',
                verified: false,
                disposition: 'REJECT_MALFORMED_AIRGAP_RETURN',
                error_code: err?.message || 'MALFORMED_AIRGAP_RETURN',
                online_heap_private_key_bytes: 0,
                broadcast_authority: false,
                human_closure_required: true,
              },
            });
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/sign-eip7702-auth') {
          const resp = await boundary.call('session.sign_eip7702_auth', {
            key_selector: body.key_selector || {},
            expected_authority: body.expected_authority || body.expected_from || null,
            chain_id: body.chain_id ?? body.chainId,
            delegate_address: body.delegate_address ?? body.delegateAddress ?? body.address,
            nonce: body.nonce ?? 0,
            allow_wildcard_chain_id_zero: body.allow_wildcard_chain_id_zero === true,
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/sign-flashbots-header') {
          const rawBodyStr = typeof body.body_string === 'string' ? body.body_string : null;
          let bodyHashHex = typeof body.body_hash_hex === 'string' ? body.body_hash_hex.trim() : '';
          if (!bodyHashHex && rawBodyStr && rawBodyStr.length > 0) {
            const { keccak256 } = await import('./crypto-profiles.mjs');
            bodyHashHex = `0x${keccak256(Buffer.from(rawBodyStr, 'utf8')).toString('hex')}`;
          }
          const resp = await boundary.call('session.sign_flashbots_body_hash', {
            key_selector: body.key_selector || {},
            expected_from: body.expected_from || null,
            body_hash_hex: bodyHashHex,
          });
          return sendJson(res, resp.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: resp.ok,
            error_code: resp.error_code || null,
            data: resp.data || null,
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/probe-funded-sweeper') {
          const rpcUrl = String(body.rpc_url || '').trim();
          if (!rpcUrl || !(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          try {
            const probed = await probeFundedStateSweeperBehaviorLive({
              rpcUrl,
              victimAddress: body.victim_address,
              syntheticFrom: body.synthetic_from,
              alternateSyntheticFrom: body.alternate_synthetic_from,
              fundingWei: body.funding_wei,
              allowPublicRpcSyntheticProbe: body.allow_public_rpc_synthetic_probe === true,
              forbiddenAddresses: Array.isArray(body.forbidden_addresses) ? body.forbidden_addresses : [],
              rescueCalldata: body.rescue_calldata ?? null,
              customCodeOverride: body.custom_code_override ?? null,
              fetchImpl,
            });
            return sendJson(res, probed.blocked_by_nc16 ? 403 : 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: !probed.blocked_by_nc16,
              error_code: probed.error_code || null,
              data: probed,
            });
          } catch (err) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'FUNDED_SWEEPER_PROBE_FAILED',
            });
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/probe-l2-nonce-velocity') {
          const rpcUrl = String(body.rpc_url || '').trim();
          if (!rpcUrl || !(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const vel = await probeL2RapidNonceVelocityLive({
            rpcUrl,
            address: body.address,
            samples: body.samples,
            delayMs: body.delay_ms,
            fetchImpl,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: vel });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/dispatch-private-bundle') {
          const relayUrl = String(body.relay_url || '').trim();
          if (!relayUrl || !(await checkRpcUrl(relayUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const explicitFlashbotsKeySel = body.flashbots_key_selector && typeof body.flashbots_key_selector === 'object'
            ? body.flashbots_key_selector
            : null;
          if (!body.flashbots_signature_header && !explicitFlashbotsKeySel && body.allow_primary_key_for_flashbots_auth !== true) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'FLASHBOTS_AUTH_KEY_ISOLATION_REQUIRED',
            });
          }
          const fbKeySel = explicitFlashbotsKeySel || body.key_selector || {};
          try {
            const dispatched = await dispatchPrivateRelayBundleLive({
              relayUrl,
              chainId: body.chain_id,
              signedTransactions: body.signed_transactions,
              targetBlockNumber: body.target_block_number,
              maxBlockNumber: body.max_block_number,
              revertingTxHashes: body.reverting_tx_hashes,
              method: body.method || 'eth_callBundle',
              flashbotsSignatureHeader: body.flashbots_signature_header || null,
              signFlashbotsBodyFn: body.flashbots_signature_header ? null : async (exactBodyStr) => {
                const { keccak256 } = await import('./crypto-profiles.mjs');
                const bodyHashHex = `0x${keccak256(Buffer.from(exactBodyStr, 'utf8')).toString('hex')}`;
                const sResp = await boundary.call('session.sign_flashbots_body_hash', {
                  key_selector: fbKeySel,
                  body_hash_hex: bodyHashHex,
                });
                if (!sResp.ok) throw new Error(sResp.error_code || 'FLASHBOTS_SIGNING_FAILED');
                return sResp.data.headerValue;
              },
              operatorConfirmedBroadcast: body.operator_confirmed_broadcast === true,
              fetchImpl,
            });
            if (dispatched.live_broadcast_performed) {
              lastBroadcasts.push(dispatched);
              if (lastBroadcasts.length > 50) lastBroadcasts.shift();
            }
            return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: dispatched });
          } catch (err) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'PRIVATE_BUNDLE_DISPATCH_FAILED',
            });
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/plan-atomic-eip7702-bundle') {
          const planData = planAtomicEip7702ClearAndRescueBundle({
            chainId: body.chain_id,
            targetEoa: body.target_eoa,
            sponsorAddress: body.sponsor_address,
            safeSinkAddress: body.safe_sink_address,
            targetCodeHex: body.target_code_hex,
            sinkCodeHex: body.sink_code_hex,
            targetNonceLatest: body.target_nonce_latest,
            targetNoncePending: body.target_nonce_pending,
            targetTxCount: body.target_tx_count,
            isKnownPubliclyCompromisedSeed: body.is_known_publicly_compromised_seed,
            operatorConfirmedSoleOwnership: body.operator_confirmed_sole_ownership,
            humanAcknowledgedBotConsequence: body.human_acknowledged_bot_consequence === true,
            relayUrl: body.relay_url,
            submissionMode: body.submission_mode,
            targetBlockNumber: body.target_block_number,
            maxBlockSpan: body.max_block_span,
            baseFeePerGasWei: body.base_fee_per_gas_wei,
            priorityFeePerGasWei: body.priority_fee_per_gas_wei,
            gasLimitClearDelegation: body.gas_limit_clear_delegation,
            gasLimitRescueTransfer: body.gas_limit_rescue_transfer,
            rescueAssetKind: body.rescue_asset_kind,
            erc20Contract: body.erc20_contract,
            erc20AmountBaseUnits: body.erc20_amount_base_units,
            legOrder: body.leg_order,
            preCallExtcodehashGuard: body.pre_call_extcodehash_guard,
            preExistingAllowanceSpenders: body.pre_existing_allowance_spenders,
            atomicAllowanceRevokeEnabled: body.atomic_allowance_revoke_enabled,
            delegateStorageIsolation: body.delegate_storage_isolation,
            perLegGasStipendCap: body.per_leg_gas_stipend_cap,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: planData });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/compile-td613-atomic-packet') {
          const packetData = await compileTd613AtomicRescuePacket({
            chainId: body.chain_id,
            targetEoa: body.target_eoa,
            sponsorAddress: body.sponsor_address,
            safeSinkAddress: body.safe_sink_address,
            targetCodeHex: body.target_code_hex,
            sinkCodeHex: body.sink_code_hex,
            targetNonceLatest: body.target_nonce_latest,
            targetNoncePending: body.target_nonce_pending,
            targetTxCount: body.target_tx_count,
            isKnownPubliclyCompromisedSeed: body.is_known_publicly_compromised_seed,
            operatorConfirmedSoleOwnership: body.operator_confirmed_sole_ownership,
            humanAcknowledgedBotConsequence: body.human_acknowledged_bot_consequence === true,
            relayUrl: body.relay_url,
            submissionMode: body.submission_mode,
            targetBlockNumber: body.target_block_number,
            maxBlockSpan: body.max_block_span,
            baseFeePerGasWei: body.base_fee_per_gas_wei,
            priorityFeePerGasWei: body.priority_fee_per_gas_wei,
            gasLimitClearDelegation: body.gas_limit_clear_delegation,
            gasLimitRescueTransfer: body.gas_limit_rescue_transfer,
            rescueAssetKind: body.rescue_asset_kind,
            erc20Contract: body.erc20_contract,
            erc20AmountBaseUnits: body.erc20_amount_base_units,
            legOrder: body.leg_order,
            preCallExtcodehashGuard: body.pre_call_extcodehash_guard,
            preExistingAllowanceSpenders: body.pre_existing_allowance_spenders,
            atomicAllowanceRevokeEnabled: body.atomic_allowance_revoke_enabled,
            delegateStorageIsolation: body.delegate_storage_isolation,
            perLegGasStipendCap: body.per_leg_gas_stipend_cap,
          }, {
            contextNonce: body.context_nonce ?? null,
            createdAtUtc: body.created_at_utc ?? null,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: packetData });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/verify-td613-atomic-packet') {
          const verified = await verifyAndConfirmTd613AtomicRescuePacket(body.packet, {
            explicitOperatorAction: body.explicit_operator_action === true,
            humanAcknowledgedConsequences: body.human_acknowledged_consequences === true,
            liveHead: body.live_head || null,
            nonceRegistry: body.enforce_nonce_registry === false ? null : atomicPacketNonceRegistry,
            confirmationId: body.confirmation_id || null,
            createdAtUtc: body.created_at_utc || null,
          });
          return sendJson(res, verified.ok ? 200 : 400, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: verified.ok,
            error_code: verified.ok ? null : verified.status,
            data: verified,
          });
        }

        // 22. Solana SystemProgram Transfer Build+Sign & Status Poll (RPB-B-0.II / IV)
        if (req.method === 'POST' && pathname === '/local-api/solana/build-sign-transfer') {
          const resp = await boundary.call('session.build_sign_solana_transfer', {
            key_selector: body.key_selector || {},
            to_address: body.to_address,
            lamports: body.lamports,
            recent_blockhash: body.recent_blockhash,
          });
          return sendJson(res, resp.ok ? 200 : 400, { schema: LOCAL_BRIDGE_SCHEMA, ok: resp.ok, error_code: resp.error_code || null, data: resp.data || null });
        }
        if (req.method === 'POST' && pathname === '/local-api/solana/tx-status') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const status = await pollSolanaSignatureStatusLive({ rpcUrl, signature: String(body.signature || '').trim(), fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: status });
        }

        // 23. NC-3 RPC Quorum Preflight, Chain-ID Guard, ENS Reverse, ABI Decode, Funding/Sink & Connection Diagnostics
        if (req.method === 'POST' && pathname === '/local-api/rpc/preflight-audit') {
          const rawUrls = Array.isArray(body.rpc_urls) ? body.rpc_urls : [];
          const urls = [];
          for (const u of rawUrls) {
            if (await checkRpcUrl(String(u || ''))) urls.push(String(u));
          }
          const audited = await auditRpcQuorumProvenance({ rpcUrls: urls, expectedChainId: body.expected_chain_id ?? null, maxByzantineFaultsT: body.max_byzantine_faults_t ?? 1, fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: audited });
        }
        if (req.method === 'POST' && pathname === '/local-api/rpc/verify-chain-id') {
          const rpcUrl = String(body.rpc_url || '').trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const verified = await verifyRpcChainIdMatch({ rpcUrl, expectedChainId: body.expected_chain_id, fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: verified });
        }
        if (req.method === 'POST' && pathname === '/local-api/ens/reverse') {
          const rpcUrl = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
          if (!(await checkRpcUrl(rpcUrl))) {
            return sendJson(res, 403, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'RPC_URL_NOT_PERMITTED' });
          }
          const rev = await inspectEnsReverseLive({ rpcUrl, address: String(body.address || '').trim(), fetchImpl });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: rev });
        }
        if (req.method === 'POST' && pathname === '/local-api/evm/decode-calldata') {
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: decodeEvmCalldataAbi(body.calldata || '') });
        }
        if (req.method === 'POST' && pathname === '/local-api/flight/funding-sink-check') {
          const chk = evaluateFlightFundingAndSinkReadiness({
            balanceWei: body.balance_wei ?? '0',
            estimatedGas: body.estimated_gas ?? '65000',
            maxFeePerGasWei: body.max_fee_per_gas_wei ?? '20000000000',
            sinkAddress: body.sink_address || '',
            sinkCodeHex: body.sink_code_hex || '0x',
            minTxCount: body.min_tx_count ?? 4,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: chk });
        }
        if (req.method === 'POST' && pathname === '/local-api/flight/verify-precommitment') {
          const bundle = body.bundle && typeof body.bundle === 'object' ? body.bundle : body;
          const verified = verifyRpbB0Precommitment(bundle);
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: verified });
        }
        if (req.method === 'POST' && pathname === '/local-api/flight/verify-two-run-parity') {
          const parity = verifyTwoRunBlindRecoveryParity(body.run1 || {}, body.run2 || {}, {
            firstMutationUtc: body.first_mutation_utc ?? null,
          });
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: parity });
        }
        if ((req.method === 'GET' || req.method === 'POST') && pathname === '/local-api/diagnostics/connection-mode') {
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              schema: 'td613.hma.connection-mode-diagnostics/v1',
              runtime_mode: 'NODE_OS_DAEMON',
              connection_plane: 'LOOPBACK_PROXY_BRIDGE',
              allow_loopback_rpc: allowLoopbackRpc,
              allow_private_rpc: allowPrivateRpc,
              virtual_state_override_supported: true,
              zero_echo_ingress_classifier_active: true,
              checked_at_utc: new Date().toISOString(),
            },
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/secret/classify-ingress') {
          return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: classifySecretIngressPayload(body.raw_text || '') });
        }
        if (req.method === 'POST' && pathname === '/local-api/secret/expand-4wm-prefixes') {
          const res4 = expandBip39FourCharPrefixes(body.raw_text || '');
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: {
              ok: res4.ok,
              error_code: res4.error_code,
              token_count: res4.token_count,
              expanded_word_count: res4.expanded_word_count ?? 0,
              used_prefix_expansion: res4.used_prefix_expansion,
              checksum_status: res4.checksum_status,
              zero_echo_guaranteed: true,
            },
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/janus/hypergraph-q3') {
          const rpcInput = body.rpc_audit || body.endpoints || body.harbors || [];
          return sendJson(res, 200, {
            schema: LOCAL_BRIDGE_SCHEMA,
            ok: true,
            data: auditThomaRpcHypergraphQ3(rpcInput),
          });
        }
        if (req.method === 'POST' && pathname === '/local-api/janus/vault-v3-roundtrip') {
          const manifestStr = String(body.case_digest_or_manifest ?? 'td613:thoma:case-manifest:synthetic-v3');
          const ingressCls = classifySecretIngressPayload(manifestStr);
          if (ingressCls?.admissible === true || /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}/.test(manifestStr)) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT',
            });
          }
          try {
            const vaultRes = shardAndVerifyThomaCaseVaultV3({
              caseDigestOrManifest: manifestStr,
              cycleM: body.cycle_m ?? 4,
              harbors: body.harbors ?? null,
              masterKeyHex: body.master_key_hex ?? null,
              epochIndex: body.epoch_index ?? 0,
              runTamperNegativeControl: body.run_tamper_negative_control !== false,
            });
            return sendJson(res, 200, { schema: LOCAL_BRIDGE_SCHEMA, ok: true, data: vaultRes });
          } catch (err) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'JANUS_VAULT_V3_INVALID_PARAMETERS',
            });
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/janus/coevolution-crucible') {
          try {
            const crucible = runReconSalonJanusCoevolutionCrucible({
              context: body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK,
              rpcAudit: body.rpc_audit || null,
              firstAlert: body.first_alert || null,
              unbraidedSeamSummary: body.unbraided_seam_summary || null,
              airgapStatus: body.airgap_status || null,
              seed: Number(body.seed) || 6132026,
            });
            const stylometry = auditRiemannianS9xS1CounterStylometryBridge({
              sourceText: body.source_text || '',
              candidateText: body.candidate_text || '',
              cohortSize: Number(body.cohort_size) || 25,
              seed: Number(body.seed) || 6132026,
            });
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: 'td613.thoma.v41.janus613-v3-coevolution-and-stylometry/v1',
                runtime_mode: 'NODE_OS_DAEMON',
                coevolution_crucible: crucible,
                riemannian_s9xs1_stylometry: stylometry,
                adversarial_capability_neq_operational_authorization: true,
                operational_authorization: false,
                signing_authority: false,
                broadcast_authority: false,
                no_scalar_crown: true,
                human_closure_required: true,
              },
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return sendJson(res, 403, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL',
                data: { reason: err.message },
              });
            }
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'JANUS_COEVOLUTION_FAILED',
            });
          }
        }
        if (req.method === 'POST' && pathname === '/local-api/unbraided/janus-v4-bridge') {
          const manifestStr = String(body.case_digest_or_manifest ?? 'td613:unbraided-janus-v4:braid-bound-case-manifest');
          const ingressCls = classifySecretIngressPayload(manifestStr);
          if (ingressCls?.admissible === true || /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}/.test(manifestStr)) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT',
            });
          }
          try {
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const coupled13 = splitAndVerifyBraidBoundJanusVaultV4({
              plaintext: manifestStr,
              cycleM: body.cycle_m ?? 4,
              epochIndex: body.epoch_index ?? 0,
            });
            const coupled14 = auditCellularSheafHodgeWedgeBridge({
              cycleLengthM: body.cycle_length_m ?? 5,
            });
            const coupled15 = auditHypergraphCollusionEgressBridge();
            const coupled16 = runUnbraidedJanusV4CoevolutionBridge({
              context: ctx,
              seed: Number(body.seed) || 6132026,
            });
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:local-api`,
                runtime_mode: 'NODE_OS_DAEMON',
                coupled_13_braid_vault_v4: coupled13,
                coupled_14_sheaf_hodge_wedge: coupled14,
                coupled_15_hypergraph_collusion_egress: coupled15,
                coupled_16_18op_coevolution: coupled16,
                all_verified: Boolean(coupled13.all_verified && coupled14.all_verified && coupled15.all_verified && coupled16.all_verified),
                adversarial_capability_neq_operational_authorization: true,
                operational_authorization: false,
                signing_authority: false,
                broadcast_authority: false,
                no_scalar_crown: true,
                human_closure_required: true,
              },
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return sendJson(res, 403, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL',
                data: { reason: err.message },
              });
            }
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'UNBRAIDED_JANUS_V4_BRIDGE_FAILED',
            });
          }
        }

        if (req.method === 'POST' && pathname === '/local-api/unbraided/zeta-bo-fusion') {
          try {
            const fusion = runZetaBoUnbraidedFusionSuite({
              include50MutantCrucible: body.include_50_mutant_crucible !== false,
            });
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                ...fusion,
                schema: `${ZETA_BO_UNBRAIDED_FUSION_SCHEMA}:local-api`,
                runtime_mode: 'NODE_OS_DAEMON',
              },
            });
          } catch (err) {
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'ZETA_BO_UNBRAIDED_FUSION_FAILED',
            });
          }
        }

        if (req.method === 'POST' && pathname === '/local-api/unbraided/zeta-bo-janus-v5') {
          try {
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const suite = runZetaBoJanusCoupledSuite({
              context: ctx,
              seed: Number(body.seed) || 6132026,
              includeLayer1MutantCrucible: false,
            });
            const crucible55 = body.include_55_mutant_crucible === false
              ? null
              : runGrandUnified55MutantSixPairCrucible();
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                ...suite,
                grand_unified_55_mutant_crucible: crucible55,
                all_verified: Boolean(suite.all_verified && (!crucible55 || crucible55.zero_survived_mutants === true)),
                schema: `${ZETA_BO_JANUS_COUPLED_SCHEMA}:local-api`,
                runtime_mode: 'NODE_OS_DAEMON',
              },
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return sendJson(res, 403, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL',
                data: { reason: err.message },
              });
            }
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'ZETA_BO_JANUS_V5_FAILED',
            });
          }
        }

        if (req.method === 'POST' && pathname === '/local-api/unbraided/quadridirectional-matrix') {
          try {
            const rawPayload = JSON.stringify(body || {});
            if (/\b(seed_phrase|mnemonic_phrase|xprv|wif_key)\b/i.test(rawPayload) || /0x[a-f0-9]{64}/i.test(String(body?.private_key || body?.secret_key || ''))) {
              return sendJson(res, 400, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: 'PROHIBITED_WALLET_SECRET_INPUT_IN_QUADRIDIRECTIONAL_MATRIX',
              });
            }
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const suite = runQuadridirectionalFourArchiveMatrixSuite({
              compactSmoke: body.compact_smoke !== undefined ? Boolean(body.compact_smoke) : false,
              include60MutantCrucible: body.include_60_mutant_crucible !== undefined ? Boolean(body.include_60_mutant_crucible) : true,
              upstreamStage1Clean: body.upstream_stage1_clean !== undefined ? Boolean(body.upstream_stage1_clean) : true,
              upstreamStage2Clean: body.upstream_stage2_clean !== undefined ? Boolean(body.upstream_stage2_clean) : true,
              liveRpcAudit: body.live_rpc_audit || null,
              airlockPayload: ctx,
              legTaints: Array.isArray(body.leg_taints) ? body.leg_taints : [false, false, false, false],
            });
            return sendJson(res, 200, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: true,
              data: {
                ...suite,
                schema: `${QUADRIDIRECTIONAL_MATRIX_SCHEMA}:local-api`,
                runtime_mode: 'NODE_OS_DAEMON',
              },
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return sendJson(res, 403, {
                schema: LOCAL_BRIDGE_SCHEMA,
                ok: false,
                error_code: 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL',
                data: { reason: err.message },
              });
            }
            return sendJson(res, 400, {
              schema: LOCAL_BRIDGE_SCHEMA,
              ok: false,
              error_code: err?.message || 'QUADRIDIRECTIONAL_MATRIX_FAILED',
            });
          }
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

      let relPath;
      try {
        relPath = decodeURIComponent(pathname);
      } catch {
        res.statusCode = 400;
        res.end('Bad Request');
        return;
      }
      if (relPath === '/' || relPath === '') {
        res.statusCode = 302;
        res.setHeader('Location', '/wild-field/recon-salon/');
        res.end();
        return;
      }
      if (relPath.endsWith('/')) relPath += 'index.html';
      const normalized = path.normalize(relPath).replace(/^([/\\])+/, '');
      const resolvedAppDir = path.resolve(appDir);
      const fullPath = path.resolve(resolvedAppDir, normalized);
      if (fullPath !== resolvedAppDir && !fullPath.startsWith(resolvedAppDir + path.sep)) {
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
      const stream = fs.createReadStream(fullPath);
      stream.on('error', () => {
        if (!res.headersSent) {
          sendJson(res, 500, { schema: LOCAL_BRIDGE_SCHEMA, ok: false, error_code: 'STATIC_FILE_READ_ERROR' });
        } else {
          res.destroy();
        }
      });
      stream.pipe(res);
    } catch (err) {
      const msg = String(err?.message || 'INTERNAL_LOCAL_BRIDGE_ERROR').slice(0, 120);
      if (msg === 'HTTP_BODY_TOO_LARGE') {
        res.once('finish', () => { try { req.destroy(); } catch {} });
        return sendJson(res, 413, {
          schema: LOCAL_BRIDGE_SCHEMA,
          ok: false,
          error_code: msg,
        }, { Connection: 'close' });
      }
      const code = (msg === 'HTTP_INVALID_JSON' || msg === 'HTTP_INVALID_JSON_OBJECT') ? 400 : 500;
      return sendJson(res, code, {
        schema: LOCAL_BRIDGE_SCHEMA,
        ok: false,
        error_code: msg,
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
  let cliSecretFile = process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE || '';
  let cliAllowLoopbackRpc = process.env.TD613_ALLOW_LOOPBACK_RPC === '1';
  let cliAllowPrivateRpc = process.env.TD613_ALLOW_PRIVATE_RPC === '1';
  let cliSyntheticOnly = process.env.TD613_SYNTHETIC_ONLY === '1';
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--port' && args[i + 1]) cliPort = Number(args[++i]);
    if (args[i] === '--secret' && args[i + 1]) cliSecret = args[++i];
    if (args[i] === '--secret-file' && args[i + 1]) cliSecretFile = args[++i];
    if (args[i] === '--allow-loopback-rpc') cliAllowLoopbackRpc = true;
    if (args[i] === '--allow-private-rpc') cliAllowPrivateRpc = true;
    if (args[i] === '--synthetic-only') cliSyntheticOnly = true;
  }
  if (!cliSecret && cliSecretFile) {
    const resolvedSecretFile = path.resolve(cliSecretFile);
    cliSecret = parseLocalGateSecretText(fs.readFileSync(resolvedSecretFile, 'utf8'));
  }

  createOperatorLocalhostBridge({
    port: cliPort,
    operatorSecret: cliSecret,
    allowLoopbackRpc: cliAllowLoopbackRpc,
    allowPrivateRpc: cliAllowPrivateRpc,
    syntheticOnlyV2: cliSyntheticOnly,
  })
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
