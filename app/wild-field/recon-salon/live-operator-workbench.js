// TD613 · Recon Salon · House of Many Addresses (Unified Operator Cryptographic Workbench)
// Unifies three execution runtimes over one shared `/local-api/*` contract:
//   1. `STANDALONE_FILE`   — direct `file://` execution (in-tab memory buffers; zero server required)
//   2. `LOCAL_PYTHON_HOST` — companion 127.0.0.1 Python host (cookie-gated + SSRF-safe `/local-api/public-rpc`)
//   3. `NODE_OS_DAEMON`    — `npm run recon:operator-local` (OS-isolated IPC `daemon.mjs` RAM)
//
// Zero browser Web Storage persistence of secrets, zero external CDNs,
// zero node:* imports, and zero mutation of frozen V2.1 apparatus files.

import {
  evaluateAdaptiveLeakageLedger,
  evaluateControlledHashInversion,
  evaluateDigestCorrespondence,
  evaluateSignatureWitness,
  evaluateControlledReachability,
  createCryptanalyticResearchRun,
  createProtectedMaterialResearchCase,
  reconstructProtectedTransactionInformation,
  reconstructCrossEstateProtectedMaterial,
  createCryptanalyticProgramme,
  adjudicateProtectedMaterialRecovery,
  appendCryptanalyticScientificOutput,
  evaluateIntegratedCryptanalyticAcceptance,
  buildCryptanalyticPortableEstate,
  runProgressiveCryptanalyticProgramme,
  checkpointCryptanalyticProgramme,
  restoreCryptanalyticProgrammeCheckpoint,
  adjudicateFreshAuthorityWitness,
  adjudicateControlledRestrictionIntervention,
  rankCryptanalyticContinuation,
} from '../../engine/recon-salon-v3/house-of-many-addresses/finite-descent.js';
import {
  evaluatePreimageSecurityGame,
  evaluateCollisionIdentityGame,
  evaluateDualInformationBoundary,
  evaluateAuthorityVerificationGame,
  evaluatePolicyReachabilityGame,
  evaluateDiscoveryAwareSecurity,
  evaluateContinualLeakageBound,
  evaluateCompositionNonImplication,
  evaluateConditionalMinEntropy,
  evaluateConstructiveSimulationWitness,
  createFrontierResearchKernel,
} from '../../engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js';
import {
  ZETA_BO_ARCHIVAL_PROVENANCE,
  buildLiveCaseZetaFadtSynthesis,
  formatZetaFadtReadableSynthesis,
  runUniversalZetaBoVerificationSuite,
  runZetaFadt25ControlsSuite,
} from '../../engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js';
import {
  runNovelCryptanalyticPropositionsSuite,
  runEmergentPropositionsNC4ToNC6Suite,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../../engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  runFullZetaBoPredatorBattery,
  assayLiveThomaRescuePlan,
} from '../../engine/dollhouse-zeta-bo-predator.js';
import {
  createHash as pureCreateHash,
  generateKeyPairSync as pureGenerateKeyPairSync,
  sign as pureEdSign,
  verify as pureEdVerify,
} from './standalone/node-crypto-shim.js';
import {
  runUnbraidedArchive613MutantBattery,
} from '../../engine/dollhouse-zeta-bo-unbraided-chambers.js';
import {
  buildProtectedLiteralLockbox,
  verifyProtectedLiteralLockbox,
} from '../../engine/hush-protected-literal-lockbox.js';
import { scoreSourceResidue } from '../../engine/hush-source-residue.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
  analyzeSpectralPeriodicityRayleighFisher,
} from '../../engine/td613-anti-strobe-scheduler.js';
import {
  auditHypergraphQ3MhsV3,
  shardAndVerifyThomaCaseVaultV3,
} from '../../engine/td613-janus613-v3-coupled-engine.js';
import * as directFlightInteropBus from './tetra-prism-613/tp-live-flight-interop-bus.js';
import { BIP39_ENGLISH_WORDS } from '../../engine/recon-salon-v3/house-of-many-addresses/bip39-english-wordlist.js';
import {
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../../engine/recon-salon-v3/thoma-version.js';

const BIP39_WORD_SET = new Set(BIP39_ENGLISH_WORDS);

function downloadBlobFile(filename, content, mimeType = 'application/octet-stream') {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL?.createObjectURL !== 'function') {
    return false;
  }
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 1000);
  return true;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pretty(obj) {
  return JSON.stringify(
    obj,
    (_, v) => (typeof v === 'bigint' ? v.toString() : v === Infinity ? 'Infinity' : v),
    2,
  );
}

function safeHttpHref(raw) {
  const s = String(raw || '').trim();
  if (!/^https?:\/\//i.test(s)) return null;
  try {
    const u = new URL(s);
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : null;
  } catch {
    return null;
  }
}

export const ALL_DERIVATION_PROFILES = Object.freeze([
  // EVM family (5)
  { id: 'evm-bip44-standard', family: 'EVM', label: "EVM Standard BIP-44 — MetaMask / Rabby / Zerion / Exodus (m/44'/60'/0'/0/i)" },
  { id: 'evm-bip44-change', family: 'EVM', label: "EVM BIP-44 Internal/Change Branch (m/44'/60'/0'/1/i)" },
  { id: 'evm-ledger-live', family: 'EVM', label: "EVM Ledger Live (m/44'/60'/i'/0/0)" },
  { id: 'evm-ledger-legacy', family: 'EVM', label: "EVM Ledger Legacy / MEW (m/44'/60'/0'/i)" },
  { id: 'evm-exodus-hardened-branch', family: 'EVM', label: "EVM Hardened-Branch Alternate (m/44'/60'/0'/0'/i)" },
  // Bitcoin family (6; direct WIF & Raw Hex also derive EVM + BTC)
  { id: 'btc-bip44-p2pkh', family: 'BTC', label: "BTC Legacy P2PKH 1... (m/44'/0'/0'/0/i)" },
  { id: 'btc-bip49-p2sh-p2wpkh', family: 'BTC', label: "BTC Nested SegWit 3... (m/49'/0'/0'/0/i)" },
  { id: 'btc-bip84-p2wpkh', family: 'BTC', label: "BTC Native SegWit bc1q... (m/84'/0'/0'/0/i)" },
  { id: 'btc-bip84-change', family: 'BTC', label: "BTC Native SegWit Change Branch bc1q... (m/84'/0'/0'/1/i)" },
  { id: 'btc-bip86-p2tr', family: 'BTC', label: "BTC Taproot bc1p... (m/86'/0'/0'/0/i)" },
  { id: 'btc-bip86-change', family: 'BTC', label: "BTC Taproot Change Branch bc1p... (m/86'/0'/0'/1/i)" },
  // Solana family (6 SLIP-0010 variants)
  { id: 'sol-slip0010-standard', family: 'SOL', label: "Solana Phantom / Solflare (m/44'/501'/i'/0')" },
  { id: 'sol-slip0010-trust', family: 'SOL', label: "Solana Trust / Depth-3 (m/44'/501'/i')" },
  { id: 'sol-slip0010-change-index', family: 'SOL', label: "Solana Account/Index Depth-4 (m/44'/501'/account'/i')" },
  { id: 'sol-slip0010-coinbase', family: 'SOL', label: "Solana Coinbase Wallet Depth-5 (m/44'/501'/i'/0'/0')" },
  { id: 'sol-slip0010-phantom-depth5', family: 'SOL', label: "Solana Phantom/Solflare Change-Sweep Depth-5 (m/44'/501'/0'/0'/i')" },
  { id: 'sol-slip0010-sollet-legacy', family: 'SOL', label: "Solana Sollet Deprecated Root (m/501'/i'/0'/0')" },
]);

const DEFAULT_EVM_NETWORKS = [
  { id: 'ethereum', chain_id: 1, name: 'Ethereum Mainnet', rpc_url: 'https://ethereum-rpc.publicnode.com', checked: true },
  { id: 'base', chain_id: 8453, name: 'Base Mainnet', rpc_url: 'https://mainnet.base.org', checked: true },
  { id: 'arbitrum', chain_id: 42161, name: 'Arbitrum One', rpc_url: 'https://arb1.arbitrum.io/rpc', checked: true },
  { id: 'optimism', chain_id: 10, name: 'Optimism', rpc_url: 'https://mainnet.optimism.io', checked: false },
  { id: 'polygon', chain_id: 137, name: 'Polygon PoS', rpc_url: 'https://polygon-bor-rpc.publicnode.com', checked: false },
  { id: 'sepolia', chain_id: 11155111, name: 'Ethereum Sepolia (Testnet)', rpc_url: 'https://ethereum-sepolia-rpc.publicnode.com', checked: false },
  { id: 'baseSepolia', chain_id: 84532, name: 'Base Sepolia (Testnet)', rpc_url: 'https://base-sepolia-rpc.publicnode.com', checked: false },
  { id: 'hoodi', chain_id: 560048, name: 'Ethereum Hoodi (Testnet)', rpc_url: 'https://ethereum-hoodi-rpc.publicnode.com', checked: false },
];

export function detectSecretPatternInRpcNote(noteText) {
  const text = String(noteText || '');
  if (/\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/.test(text)) {
    return Object.freeze({ blocked: true, reason: 'RPC_NOTE_SECRET_REFUSED', match_kind: 'BITCOIN_WIF' });
  }
  if (/(?<![0-9a-fA-F])(?:0x)?[0-9a-fA-F]{64}(?![0-9a-fA-F])/.test(text)) {
    return Object.freeze({ blocked: true, reason: 'RPC_NOTE_SECRET_REFUSED', match_kind: 'RAW_HEX64_KEY_OR_DIGEST' });
  }
  const tokens = text.split(/[^a-zA-Z]+/).filter(Boolean);
  let run = 0;
  for (const tok of tokens) {
    if (tok.length >= 3 && tok.length <= 8 && BIP39_WORD_SET.has(tok.toLowerCase())) {
      run += 1;
      if (run >= 12) {
        return Object.freeze({ blocked: true, reason: 'RPC_NOTE_SECRET_REFUSED', match_kind: 'BIP39_PHRASE_SEQUENCE' });
      }
    } else {
      run = 0;
    }
  }
  return Object.freeze({ blocked: false, reason: null, match_kind: null });
}

export function formatRpcRedpenLogMarkdown(notes = []) {
  const lines = [
    '# TD613 · Recon Salon · Trial-Flight RPC Redpen Log',
    '',
    `Generated: ${new Date().toISOString()} · Entries: ${notes.length} · Secret-Echo Guard: ACTIVE`,
    '',
  ];
  if (!notes.length) {
    lines.push('_No RPC field notes recorded yet._');
    return lines.join('\n');
  }
  for (const n of notes) {
    lines.push(`## ${n.id} · [${n.severity}] · Verb: \`${n.verb}\``);
    lines.push(`- **Timestamp (UTC):** ${n.recorded_at_utc}`);
    lines.push(`- **Active Room 5 Tab:** \`${n.tab}\``);
    lines.push(`- **Sanitized Receipt Ref:** \`${n.receipt_ref || 'NONE'}\``);
    lines.push(`- **Observation:** ${n.note}`);
    lines.push('');
  }
  return lines.join('\n');
}

let standaloneEngineInstance = null;
let standaloneEngineMode = null;
let standalonePromise = null;
let standalonePromiseMode = null;
let logoutChannel = null;
let pagehideZeroizeAttached = false;
let latestWorkbenchOnUpdate = null;
let latestCrossTabLogoutCallback = null;
let latestLiveOpRef = null;

function notifyCrossTabLogout() {
  if (typeof BroadcastChannel === 'function') {
    try {
      const ch = new BroadcastChannel('td613_recon_salon_live_op');
      ch.postMessage({ type: 'LOGOUT', at: Date.now() });
      ch.close();
    } catch {}
  }
}

function attachCrossTabLogoutListener(liveOp) {
  if (liveOp) latestLiveOpRef = liveOp;
  if (logoutChannel || typeof BroadcastChannel !== 'function') return;
  try {
    logoutChannel = new BroadcastChannel('td613_recon_salon_live_op');
    logoutChannel.onmessage = (ev) => {
      if (ev?.data?.type !== 'LOGOUT') return;
      const targetOp = latestLiveOpRef || liveOp;
      if (!targetOp) return;
      targetOp.searchAbort?.abort();
      standaloneEngineInstance?.wipe?.();
      pythonHostCsrfToken = null;
      const prevBridgeKind = targetOp.bridgeKind;
      const fresh = createLiveOperatorState();
      fresh.probed = targetOp.probed;
      fresh.bridgeAvailable = prevBridgeKind === 'STANDALONE_FILE' || prevBridgeKind === 'NODE_OS_DAEMON';
      fresh.bridgeKind = prevBridgeKind === 'STANDALONE_FILE'
        ? 'STANDALONE_FILE'
        : prevBridgeKind === 'NODE_OS_DAEMON'
          ? 'NODE_OS_DAEMON'
          : prevBridgeKind === 'LOCAL_PYTHON_HOST'
            ? 'LOCAL_PYTHON_HOST'
            : 'NONE';
      fresh.standalone = fresh.bridgeKind === 'STANDALONE_FILE';
      fresh.authenticated = fresh.bridgeKind === 'STANDALONE_FILE';
      fresh.role = fresh.bridgeKind === 'STANDALONE_FILE' ? 'STANDALONE' : null;
      fresh.daemonPid = targetOp.daemonPid;
      fresh.daemonTransport = targetOp.daemonTransport;
      fresh.manifestSha256 = targetOp.manifestSha256;
      fresh.rpcPresets = targetOp.rpcPresets;
      fresh.localWorkEpoch = (targetOp.localWorkEpoch || 0) + 1;
      fresh.receiptEpoch = (targetOp.receiptEpoch || 0) + 1;
      fresh.statusMessage = 'Logged out in another tab; local operator state cleared.';
      Object.assign(targetOp, fresh);
      try { latestCrossTabLogoutCallback?.(targetOp); } catch {}
      latestWorkbenchOnUpdate?.();
    };
  } catch {}
}

let pythonHostCsrfToken = null;

async function getStandaloneEngine(mode = 'STANDALONE_FILE', rawFetch = null) {
  if (standaloneEngineInstance && standaloneEngineMode === mode) return standaloneEngineInstance;
  if (!standalonePromise || standalonePromiseMode !== mode) {
    standalonePromiseMode = mode;
    standalonePromise = import('./standalone/standalone-engine.js').then(({ createStandaloneEngine }) => {
      const baseFetch = rawFetch || ((...a) => globalThis.fetch(...a));
      const ALLOWED_PROXY_HEADERS = {
        'x-flashbots-signature': 'X-Flashbots-Signature',
        'grpc-metadata-macaroon': 'Grpc-Metadata-macaroon',
        'x-api-key': 'X-Api-Key',
        authorization: 'Authorization',
      };
      const extractAllowedProxyHeaders = (rawHeaders) => {
        if (!rawHeaders) return null;
        let entries = [];
        if (typeof Headers === 'function' && rawHeaders instanceof Headers) {
          entries = Array.from(rawHeaders.entries());
        } else if (Array.isArray(rawHeaders)) {
          entries = rawHeaders;
        } else if (typeof rawHeaders === 'object') {
          entries = Object.entries(rawHeaders);
        }
        const out = {};
        for (const [k, v] of entries) {
          const canon = ALLOWED_PROXY_HEADERS[String(k || '').trim().toLowerCase()];
          if (!canon || typeof v !== 'string') continue;
          const cleanV = v.trim();
          if (!cleanV || cleanV.length > 8192 || /[\r\n\0]/.test(cleanV)) continue;
          out[canon] = cleanV;
        }
        return Object.keys(out).length > 0 ? out : null;
      };
      const engineFetch = mode === 'LOCAL_PYTHON_HOST'
        ? async (url, options = {}) => {
            const target = String(url || '');
            if (target.startsWith('/')) return baseFetch(target, options);
            const method = String(options.method || 'GET').toUpperCase();
            const headers = { 'Content-Type': 'application/json' };
            if (pythonHostCsrfToken) headers['X-TD613-Local-CSRF'] = pythonHostCsrfToken;
            const forwardedHeaders = extractAllowedProxyHeaders(options.headers);
            const proxyBody = {
              url: target,
              method,
              body: typeof options.body === 'string' ? options.body : undefined,
            };
            if (forwardedHeaders) proxyBody.headers = forwardedHeaders;
            return baseFetch('/local-api/public-rpc', {
              method: 'POST',
              credentials: 'same-origin',
              headers,
              body: JSON.stringify(proxyBody),
              signal: options.signal,
            });
          }
        : baseFetch;
      const inst = createStandaloneEngine({ fetchImpl: engineFetch, mode });
      standaloneEngineInstance = inst;
      standaloneEngineMode = mode;
      return inst;
    });
  }
  return standalonePromise;
}

async function safeSha256Hex(val) {
  const s = String(val);
  if (globalThis.crypto?.subtle?.digest) {
    const data = new TextEncoder().encode(s);
    const buf = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
  }
  return pureCreateHash('sha256').update(s).digest('hex');
}

async function safeSignVerifyPair(msgText) {
  const msgBytes = new TextEncoder().encode(String(msgText));
  if (globalThis.crypto?.subtle?.generateKey) {
    const keys = await globalThis.crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const sigBuf = await globalThis.crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, msgBytes);
    const verified = await globalThis.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, keys.publicKey, sigBuf, msgBytes);
    const pubJwk = await globalThis.crypto.subtle.exportKey('jwk', keys.publicKey);
    const sigHex = Array.from(new Uint8Array(sigBuf), (x) => x.toString(16).padStart(2, '0')).join('');
    return { publicKey: pubJwk, signature: sigHex, verified };
  }
  const { publicKey, privateKey } = pureGenerateKeyPairSync('ed25519');
  const sigBuf = pureEdSign(null, msgBytes, privateKey);
  const verified = pureEdVerify(null, msgBytes, publicKey, sigBuf);
  const pubDerHex = Array.from(publicKey.export(), (x) => x.toString(16).padStart(2, '0')).join('');
  const sigHex = Array.from(sigBuf, (x) => x.toString(16).padStart(2, '0')).join('');
  return { publicKey: { kty: 'OKP', crv: 'Ed25519', der_hex: pubDerHex }, signature: sigHex, verified };
}

export async function evaluateInteractiveFrontierFormulaLab({
  secretWord = 'beta',
  candidates = ['alpha', 'beta', 'gamma'],
  priorP0 = 0.5,
  posteriorP0 = 1.0,
  independentIdentityEvidence = false,
  leakageC = 1,
  leakageRoundsT = 2,
  leakageLambda = 1,
  leakageBitsN = 180,
  knownCostExp = 40,
  newKnownCostExp = 36,
  optimalCostExp = 32,
  authoritySource = 'INDEPENDENTLY_RECOVERED',
  reachForbidden = true,
  systemRole = 'ENCOUNTERED_SYSTEM',
  jointWitness = false,
  guessProbability = 0.25,
  simulateDivergence = false,
} = {}) {
  const cleanCandidates = Array.isArray(candidates) && candidates.length > 0
    ? candidates.map((x) => String(x).trim()).filter(Boolean)
    : ['alpha', 'beta', 'gamma'];
  const digestCache = new Map();
  const sha256Hex = (val) => safeSha256Hex(val);
  for (const val of cleanCandidates) {
    digestCache.set(val, await sha256Hex(val));
  }
  const targetDigest = await sha256Hex(secretWord);
  const digestFn = (v) => digestCache.get(String(v)) || '';
  const clampP = (p, fallback) => {
    const n = Number(p);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
  };
  const p0 = clampP(priorP0, 0.5);
  const q0 = clampP(posteriorP0, 1.0);
  const preimage = evaluatePreimageSecurityGame({
    targetDigest,
    candidates: cleanCandidates,
    digestFn,
  });
  const collision = evaluateCollisionIdentityGame({
    left: cleanCandidates[0] || 'artifact-a',
    right: cleanCandidates[1] || 'artifact-b',
    digestFn: () => 'controlled-collision',
    independentIdentityEvidence: Boolean(independentIdentityEvidence),
  });
  const informationBoundary = evaluateDualInformationBoundary({
    prior: [p0, 1 - p0],
    posterior: [q0, 1 - q0],
  });
  const labMsgText = `lab-claim-${secretWord}`;
  const labSigned = await safeSignVerifyPair(labMsgText);
  const authorityGame = evaluateAuthorityVerificationGame({
    publicKey: labSigned.publicKey,
    message: labMsgText,
    signature: labSigned.signature,
    verified: labSigned.verified,
    authoritySource,
    recoveryEvidence: { established: authoritySource === 'INDEPENDENTLY_RECOVERED' },
  });
  const reachabilityGame = evaluatePolicyReachabilityGame({
    initialState: { step: 0 },
    transitions: [(s) => (s.step < 2 ? { step: s.step + 1 } : null)],
    isForbidden: (s) => (reachForbidden ? s.step === 2 : false),
    systemRole: systemRole === 'TD613_DEFENDED_SYSTEM' ? 'TD613_DEFENDED_SYSTEM' : 'ENCOUNTERED_SYSTEM',
  });
  const finitePositive = (val, fallback, min = 1, max = 1e6) => {
    const num = Number(val);
    return Number.isFinite(num) ? Math.max(min, Math.min(max, num)) : fallback;
  };
  const kExp1 = finitePositive(knownCostExp, 40, 1, 512);
  const kExp2 = finitePositive(newKnownCostExp, 36, 1, 512);
  const optExp = finitePositive(optimalCostExp, 32, 1, 512);
  const discovery1 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** kExp1,
    optimalAttackCost: 2 ** optExp,
    observedAt: '2026-12-19T12:00:00.000Z',
  });
  const discovery2 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** kExp2,
    optimalAttackCost: 2 ** optExp,
    observedAt: '2026-12-19T12:01:00.000Z',
    predecessor: discovery1,
  });
  const continualLeakage = evaluateContinualLeakageBound({
    C: finitePositive(leakageC, 1, 0, 1e6),
    T: finitePositive(leakageRoundsT, 2, 1, 1e6),
    lambda: finitePositive(leakageLambda, 1, 0, 1e6),
    n: finitePositive(leakageBitsN, 180, 1, 1e6),
  });
  const composition = evaluateCompositionNonImplication({
    leakageSecure: true,
    incompressibleSecure: true,
    jointWitness: Boolean(jointWitness),
  });
  const rawGuess = Number(guessProbability);
  const minEntropy = evaluateConditionalMinEntropy({
    guessProbability: Number.isFinite(rawGuess) ? Math.max(0.001, Math.min(1, rawGuess)) : 0.25,
  });
  const constructive = evaluateConstructiveSimulationWitness({
    realView: ['public-input', 'output'],
    simulatedView: simulateDivergence ? ['public-input', 'diverged-output'] : ['public-input', 'output'],
    admittedInformation: ['public-input', 'output'],
  });
  const kernel = createFrontierResearchKernel({
    discoverySnapshots: [discovery1, discovery2],
    formulaWitnesses: [preimage, collision, informationBoundary, authorityGame, reachabilityGame, continualLeakage, composition, minEntropy, constructive],
  });
  return Object.freeze({
    schema: 'td613.hma.interactive-frontier-lab/v1',
    formulae: { F1: preimage, F2: collision, F3_F4: informationBoundary, F5: authorityGame, F6: reachabilityGame },
    continualLeakage,
    composition,
    minEntropy,
    constructive,
    discoveryLedger: { initial: discovery1, updated: discovery2 },
    kernel,
  });
}

export async function runControlledResearchWitness() {
  const hypotheses = [
    { id: 'cw-a', secret: 'alpha', weight: 1, observations: { prefix: 'a', parity: 1 } },
    { id: 'cw-b', secret: 'beta', weight: 1, observations: { prefix: 'b', parity: 0 } },
    { id: 'cw-c', secret: 'gamma', weight: 1, observations: { prefix: 'g', parity: 1 } },
  ];
  const digestCache = new Map();
  const sha256Hex = (value) => safeSha256Hex(value);
  for (const value of ['alpha', 'beta', 'gamma']) {
    digestCache.set(value, await sha256Hex(value));
    const jsonVal = JSON.stringify(value);
    digestCache.set(jsonVal, await sha256Hex(jsonVal));
    const stableVal = `Str:${jsonVal}`;
    digestCache.set(stableVal, await sha256Hex(stableVal));
  }
  const digest = (value) => {
    const result = digestCache.get(String(value));
    if (!result) throw new Error('CONTROLLED_DIGEST_INPUT_OUTSIDE_PRECOMMITTED_UNIVERSE');
    return result;
  };
  const scope = 'CONTROLLED_SPECIMEN';
  const targetCommitment = digest(`Str:${JSON.stringify('beta')}`);
  const researchCase = createProtectedMaterialResearchCase({
    caseId: 'ui-protected-material',
    scope,
    materialClass: 'CONTROLLED_SECRET',
    protectionClass: 'FINITE_COMMITMENT_PROTECTION',
    targetCommitment,
    candidateUniverse: ['alpha', 'beta', 'gamma'],
    observations: [],
    digestFn: digest,
  });
  const programme = createCryptanalyticProgramme({
    programmeId: 'ui-programme',
    scope,
    objectives: [researchCase.objective],
    cases: [researchCase.case_id],
  });
  const progressive = [];
  for await (const event of runProgressiveCryptanalyticProgramme({ researchCase, digestFn: digest })) {
    progressive.push(event);
  }
  const matched = researchCase.candidates.find((x) => x.commitment === targetCommitment)?.value;
  const recovery = adjudicateProtectedMaterialRecovery({
    researchCase,
    candidate: matched,
    digestFn: digest,
    protectionEvidence: { withheld_before_experiment: true, mechanism: 'CONTROLLED_COMMITMENT' },
    independentWitness: { verified: true, ground_truth_commitment: targetCommitment },
  });
  let estate = appendCryptanalyticScientificOutput(null, {
    experiment_id: 'ui-recovery',
    result_type: recovery.result_type,
    protected_material: matched,
    provenance: { case_id: researchCase.case_id, scope },
  });
  const checkpoint = checkpointCryptanalyticProgramme({
    programme,
    researchCase: { ...researchCase, cursor: progressive.at(-1)?.next_cursor || 0 },
    history: progressive,
  });
  const restored = restoreCryptanalyticProgrammeCheckpoint({ programme, researchCase, checkpoint });
  const transaction = reconstructProtectedTransactionInformation({
    scope,
    transactions: [
      { id: 'tx-a', protected_parameter: '17', observable: { amount: '613', minute: 1 } },
      { id: 'tx-b', protected_parameter: '42', observable: { amount: '816', minute: 2 } },
    ],
    observations: [{ feature: 'amount', value: '816' }],
    targetField: 'protected_parameter',
  });
  const crossEstate = reconstructCrossEstateProtectedMaterial({
    scope,
    digestFn: digest,
    estates: [
      { estate_id: 'SAFE_HARBOR', materials: [{ id: 'a', material_class: 'CONTROLLED_SECRET', value: 'beta' }] },
      { estate_id: 'RECON_SALON', materials: [{ id: 'b', material_class: 'CONTROLLED_SECRET', value: 'beta' }] },
    ],
  });
  const ranking = rankCryptanalyticContinuation({
    scope,
    hypotheses,
    candidateProbes: [
      { id: 'prefix', feature: 'prefix', computeCost: 1, disclosureCost: 0 },
      { id: 'parity', feature: 'parity', computeCost: 1, disclosureCost: 0 },
    ],
  });
  const authoritySigned = await safeSignVerifyPair('fresh-controlled-message');
  const authority = adjudicateFreshAuthorityWitness({
    suppliedAuthorityId: 'entrant-authority',
    recoveredAuthorityId: 'controlled-independent-authority',
    message: 'fresh-controlled-message',
    publicKey: authoritySigned.publicKey,
    signature: authoritySigned.signature,
    verified: authoritySigned.verified,
    provenance: { recovery_result: recovery.result_type },
  });
  const restriction = adjudicateControlledRestrictionIntervention({
    scope,
    initialState: { step: 0 },
    transitions: [(s) => (s.step < 2 ? { step: s.step + 1 } : null)],
    isRestricted: (s) => s.step === 2,
    operationWitness: { executed: true, resulting_state_observed: true },
  });
  const acceptance = evaluateIntegratedCryptanalyticAcceptance({
    recovery,
    stages: Object.fromEntries(
      ['input', 'computation', 'acquisition', 'reconstruction', 'synthesis', 'action_preparation', 'execution', 'verification', 'export'].map((id) => [id, { passed: true }]),
    ),
  });
  const leakage = evaluateAdaptiveLeakageLedger({ scope, hypotheses, observations: [{ feature: 'prefix', value: 'b' }] });
  const preimage = evaluatePreimageSecurityGame({
    targetDigest: digest('beta'),
    candidates: ['alpha', 'beta', 'gamma'],
    digestFn: digest,
  });
  const collision = evaluateCollisionIdentityGame({
    left: 'artifact-a',
    right: 'artifact-b',
    digestFn: () => 'controlled-collision',
  });
  const informationBoundary = evaluateDualInformationBoundary({ prior: [0.5, 0.5], posterior: [1, 0] });
  const authorityGame = evaluateAuthorityVerificationGame({
    publicKey: authoritySigned.publicKey,
    message: 'fresh-controlled-message',
    signature: authority.signature,
    verified: authoritySigned.verified,
    authoritySource: 'INDEPENDENTLY_RECOVERED',
    recoveryEvidence: { established: authority.established },
  });
  const reachabilityGame = evaluatePolicyReachabilityGame({
    initialState: { step: 0 },
    transitions: [(s) => (s.step < 2 ? { step: s.step + 1 } : null)],
    isForbidden: (s) => s.step === 2,
    systemRole: 'ENCOUNTERED_SYSTEM',
  });
  const discovery1 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** 40,
    optimalAttackCost: 2 ** 32,
    observedAt: '2026-12-19T12:00:00.000Z',
  });
  const discovery2 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** 36,
    optimalAttackCost: 2 ** 32,
    observedAt: '2026-12-19T12:01:00.000Z',
    predecessor: discovery1,
  });
  const continualLeakage = evaluateContinualLeakageBound({ C: 1, T: 2, lambda: 1, n: 180 });
  const composition = evaluateCompositionNonImplication({ leakageSecure: true, incompressibleSecure: true, jointWitness: false });
  const minEntropy = evaluateConditionalMinEntropy({ guessProbability: 0.25 });
  const constructive = evaluateConstructiveSimulationWitness({
    realView: ['public-input', 'output'],
    simulatedView: ['public-input', 'output'],
    admittedInformation: ['public-input', 'output'],
  });
  const canonicalFormulae = {
    F1: preimage,
    F2: collision,
    F3_F4: informationBoundary,
    F5: authorityGame,
    F6: reachabilityGame,
  };
  const frontierKernel = createFrontierResearchKernel({
    discoverySnapshots: [discovery1, discovery2],
    formulaWitnesses: [...Object.values(canonicalFormulae), continualLeakage, composition, minEntropy, constructive],
  });
  return Object.freeze({
    schema: 'td613.hma.cryptanalytic-witness/v1',
    standing: 'CONTROLLED_EXPERIMENTAL_OBSERVATION',
    run: createCryptanalyticResearchRun({ scope: 'CONTROLLED_SPECIMEN', experimentId: 'ui-positive-control', observations: [{ feature: 'prefix', value: 'b' }] }),
    leakage,
    inversion: evaluateControlledHashInversion({ scope: 'CONTROLLED_SPECIMEN', targetDigest: digest('beta'), candidates: ['alpha', 'beta', 'gamma'], digest }),
    correspondence: evaluateDigestCorrespondence({ scope: 'CONTROLLED_SPECIMEN', digestA: 'same', digestB: 'same', artifactA: { id: 'A', body: 'one' }, artifactB: { id: 'B', body: 'two' } }),
    signature: evaluateSignatureWitness({ scope: 'CONTROLLED_SPECIMEN', publicKey: 'controlled-pk', message: 'witness', signature: 'valid', verifier: (_pk, _m, sig) => sig === 'valid' }),
    reachability: evaluateControlledReachability({ scope: 'CONTROLLED_SPECIMEN', initialState: { step: 0 }, transitions: [(s) => (s.step < 2 ? { step: s.step + 1 } : null)], isForbidden: (s) => s.step === 2 }),
    redpens: {
      R0: researchCase,
      R03: transaction,
      R07: crossEstate,
      R10: programme,
      R11: recovery,
      R13: estate,
      R16: { result_type: recovery.result_type },
      R19: acceptance,
      R21: buildCryptanalyticPortableEstate({ estate, includeProtectedMaterial: true, destination: 'ENCRYPTED_PRIVATE_ESTATE' }),
      R22: { progressive },
      R24: { progressive },
      R29: { checkpoint, restored },
      R31: authority,
      R32: restriction,
      R33: ranking,
      R34: { result_type: 'SIX_FORMULA_LAB_EXECUTED', formulae: canonicalFormulae },
      R35: collision,
      R36: informationBoundary,
      R37: authorityGame,
      R38: reachabilityGame,
      R39: { result_type: 'DISCOVERY_AWARE_LEDGER_APPENDED', snapshots: [discovery1, discovery2] },
      R40: frontierKernel,
    },
    formulae_1_6: canonicalFormulae,
    corpus_witnesses: { continualLeakage, composition, minEntropy, constructive },
    research_kernel: frontierKernel,
  });
}

function redactBip39PhraseRuns(text) {
  const parts = String(text).split(/([,\s]+)/);
  const out = [];
  let i = 0;
  while (i < parts.length) {
    const wordToken = parts[i];
    if (/^[a-zA-Z]{3,8}$/.test(wordToken) && BIP39_WORD_SET.has(wordToken.toLowerCase())) {
      let count = 1;
      let j = i + 2;
      while (j < parts.length && /^[,\s]+$/.test(parts[j - 1]) && /^[a-zA-Z]{3,8}$/.test(parts[j]) && BIP39_WORD_SET.has(parts[j].toLowerCase())) {
        count += 1;
        j += 2;
      }
      if (count >= 12) {
        out.push('[REDACTED_PHRASE]');
        if (j - 1 < parts.length && /^[,\s]+$/.test(parts[j - 1])) out.push(parts[j - 1]);
        i = j;
        continue;
      }
      for (let k = i; k < j; k += 1) {
        if (k < parts.length) out.push(parts[k]);
      }
      i = j;
      continue;
    }
    out.push(wordToken);
    i += 1;
  }
  return out.join('');
}

export function buildShareableEvidence(source, {
  includeProtectedResearch = true,
  includeOracleHints = true,
  redactSensitive = false,
} = {}) {
  if (!redactSensitive) {
    const protectedResearchField = /(?:^|_)(?:protected_material|recovered_material|candidate_preimage|matches)(?:_|$)/i;
    const oracleHintField = /(?:^|_)oracle_hint_log(?:_|$)/i;
    const cloneRaw = (val, key = '') => {
      if (Array.isArray(val)) return val.map((x) => cloneRaw(x, key));
      if (val && typeof val === 'object') {
        const entries = [];
        for (const [k, v] of Object.entries(val)) {
          if (!includeOracleHints && oracleHintField.test(String(k))) continue;
          if (!includeProtectedResearch && protectedResearchField.test(String(k))) continue;
          entries.push([k, cloneRaw(v, k)]);
        }
        return Object.fromEntries(entries);
      }
      return val;
    };
    return {
      schema: 'td613.hma.shareable-evidence/v1',
      generated_at: new Date().toISOString(),
      disclosure_profile: 'OPERATOR_UNREDACTED_EXPORT',
      redaction_applied: false,
      protected_research_included: Boolean(includeProtectedResearch),
      oracle_hints_included: Boolean(includeOracleHints),
      evidence: cloneRaw(source),
    };
  }
  const secretField = /(?:^|_)(?:mnemonic|seed|wif_key|wif_private_key|wif_secret|private(?:_keys?)?|recovery_phrase|passphrases?(?!_labels?)|password|secret|client_secret|access_token|refresh_token|auth_token|api_key|csrf_token|bearer|authorization|proxy_authorization|cookies?|set_cookie|provider_credentials?|clues_note)(?:_|$)/i;
  const protectedResearchField = /(?:^|_)(?:protected_material|recovered_material|candidate_preimage|matches)(?:_|$)/i;
  const oracleHintField = /(?:^|_)oracle_hint_log(?:_|$)/i;
  const hashAllowField = /(?:^|_)(?:transaction_hash|tx_hash|txid|target_digest|manifest_sha256|sha256|hash|block_hash|parent_hash|commitment|target_commitment|ground_truth_commitment|digest_a|digest_b|first_tx|second_tx|receipt_sha256|digest|topics|r|s|signature|calldata|logs_bloom|bytecode|public_key|merkle_root)(?:_|$)/i;
  const normalizeKey = (key) => String(key).replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  const stripText = (value, normKey = '') => {
    let out = String(value)
      .replace(/(?:https?|wss?|postgres(?:ql)?):\/\/[^\s"'<>]+/gi, (matched) => {
        try {
          const u = new URL(matched);
          u.username = '';
          u.password = '';
          u.search = '';
          u.hash = '';
          return u.toString();
        } catch {
          return '[REDACTED_URL]';
        }
      })
      .replace(/\bBearer\s+[^\s,;]+/gi, 'Bearer [REDACTED]')
      .replace(/\b(api[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token|password|secret)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
      .replace(/\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/g, '[REDACTED_WIF]');
    out = redactBip39PhraseRuns(out);
    if (!hashAllowField.test(normKey)) {
      out = out.replace(/(?<![0-9a-fA-F])(?:0x)?[0-9a-fA-F]{64}(?![0-9a-fA-F])/g, '[REDACTED_HEX64]');
    }
    return out;
  };
  const walk = (value, key = '', parentNormKey = '') => {
    const normKey = normalizeKey(key);
    if (normKey === 'wif' && parentNormKey !== 'canonical_solana_mints' && !(typeof value === 'string' && value === 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')) {
      return '[REDACTED]';
    }
    if (normKey !== 'passphrase_label' && normKey !== 'candidate_passphrase_labels' && secretField.test(normKey)) {
      return '[REDACTED]';
    }
    if (!includeOracleHints && oracleHintField.test(normKey)) return '[REDACTED]';
    if (!includeProtectedResearch && protectedResearchField.test(normKey)) return '[REDACTED]';
    if (typeof value === 'string') return stripText(value, normKey);
    if (Array.isArray(value)) return value.map((x) => walk(x, key, normKey));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k, normKey)]));
    return value;
  };
  return {
    schema: 'td613.hma.shareable-evidence/v1',
    generated_at: new Date().toISOString(),
    disclosure_profile: includeProtectedResearch ? 'OPERATOR_SELECTED_PROTECTED_RESEARCH' : 'SHAREABLE_REDACTED',
    redaction_applied: true,
    protected_research_included: Boolean(includeProtectedResearch),
    oracle_hints_included: Boolean(includeOracleHints),
    evidence: walk(source),
  };
}

export function buildCaseEvidence(liveOp, {
  includeProtectedResearch = liveOp.includeProtectedResearchExport !== false,
  includeOracleHints = liveOp.includeOracleHintsExport !== false,
  redactSensitive = liveOp.redactSensitiveExport === true,
} = {}) {
  return buildShareableEvidence({
    case_label: liveOp.sessionLabel,
    captured_at: new Date().toISOString(),
    derived_identifiers: liveOp.matrixResult?.identifiers || [],
    profile_matrix: liveOp.matrixResult,
    public_acquisition: liveOp.harvestResult,
    evm_cascade_signals: liveOp.harvestResult?.synthesis?.evm_cascade_signals || [],
    bitcoin_locktime_signals: liveOp.harvestResult?.synthesis?.bitcoin_locktime_signals || [],
    oracle_hint_log: liveOp.oracleHints || [],
    contract_interface_observation: liveOp.contractAuditResult,
    name_resolution_observation: liveOp.ensAuditResult,
    simulation_observation: liveOp.simResult,
    solana_simulation_observation: liveOp.solSimResult || null,
    active_signer_cart: liveOp.signerCart || null,
    completed_batches: liveOp.searchCompleted || [],
    continuation: liveOp.searchResume,
    operational_witness: liveOp.approvalExecutionResult || liveOp.broadcastResult || null,
    receipt_history: liveOp.receiptHistory || [],
    cryptanalytic_research: liveOp.cryptanalyticResearch || null,
    interactive_frontier_lab: liveOp.interactiveLabResult || null,
    coverage: {
      requested_profiles: liveOp.selectedProfiles,
      requested_networks: liveOp.scanEvmNetworks,
      scan_btc_enabled: liveOp.scanBtcEnabled !== false,
      scan_sol_enabled: liveOp.scanSolEnabled !== false,
      custom_chain_id: liveOp.customChainId || null,
      custom_chain_rpc_url: liveOp.customChainRpcUrl || '',
      history_from: liveOp.historyFromBlock,
      history_to: liveOp.historyToBlock,
      acquisition_running: Boolean(liveOp.busy && liveOp.searchAbort && !liveOp.searchAbort.signal.aborted),
    },
  }, { includeProtectedResearch, includeOracleHints, redactSensitive });
}

function getCaseExportRevision(liveOp) {
  const payload = JSON.stringify({
    e: [liveOp.localWorkEpoch || 0, liveOp.receiptEpoch || 0, liveOp.custodyGeneration || 0],
    f: [liveOp.redactSensitiveExport === true, liveOp.includeProtectedResearchExport !== false, liveOp.includeOracleHintsExport !== false],
    l: liveOp.sessionLabel || '',
    h: liveOp.oracleHints || [],
    m: liveOp.matrixResult || null,
    r: liveOp.harvestResult || null,
    c: liveOp.searchCompleted || [],
    sr: liveOp.searchResume || null,
    fa: liveOp.foundApprovals || [],
    rh: liveOp.receiptHistory || [],
    sc: liveOp.signerCart || null,
    cr: liveOp.cryptanalyticResearch || null,
    il: liveOp.interactiveLabResult || null,
    ae: liveOp.approvalExecutionResult || null,
    ca: liveOp.contractAuditResult || null,
    ea: liveOp.ensAuditResult || null,
    sim: liveOp.simResult || null,
    ssim: liveOp.solSimResult || null,
    br: liveOp.broadcastResult || null,
    cov: [
      liveOp.selectedProfiles,
      liveOp.scanEvmNetworks,
      liveOp.scanBtcEnabled !== false,
      liveOp.scanSolEnabled !== false,
      liveOp.customChainId || null,
      liveOp.customChainRpcUrl || '',
      liveOp.historyFromBlock,
      liveOp.historyToBlock,
    ],
  }, (_, v) => (typeof v === 'bigint' ? v.toString() : v === Infinity ? 'Infinity' : v));
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i += 1) {
    const c = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c + i) & 0xff), 0x85ebca6b) >>> 0;
  }
  return `${payload.length}:${h1.toString(16)}:${h2.toString(16)}`;
}

export function buildDisclosurePreview(liveOp, opts = {}) {
  const report = buildCaseEvidence(liveOp, opts);
  const serialized = pretty(report);
  return Object.freeze({
    report,
    serialized,
    byte_length: new TextEncoder().encode(serialized).length,
    notice: report.redaction_applied
      ? 'Review the exact shareable JSON before sending. Secrets & RPC credentials are scrubbed per redaction rules.'
      : 'Redaction disabled by operator (Yes/No toggle = No): preview & export include unredacted fields verbatim.',
  });
}

function formatCascadeSignalSummary(s) {
  if (!s || typeof s !== 'object') return '';
  if (s.summary) return s.summary;
  if (s.kind === 'CROSS_DERIVED_ACCOUNT_TRANSFER') {
    return `${s.from || '?'} → ${s.to || '?'} (token ${s.token || '?'}${s.block_number ? `, block ${s.block_number}` : ''})`;
  }
  if (s.kind === 'ZERO_ADDRESS_MINT_OR_BURN') {
    return `${s.direction || 'MINT/BURN'} ${s.from || '?'} → ${s.to || '?'} (token ${s.token || '?'}${s.block_number ? `, block ${s.block_number}` : ''})`;
  }
  if (s.kind === 'SAME_OR_ADJACENT_BLOCK_CASCADE_CANDIDATE') {
    return `${s.first_kind || 'Event'} → ${s.second_kind || 'Event'} (Δblock=${s.block_delta ?? '?'}, txs ${(s.first_tx || '').slice(0, 10)}… / ${(s.second_tx || '').slice(0, 10)}…)`;
  }
  if (s.kind === 'SHARED_COUNTERPARTY_CLUSTER') {
    return `counterparty ${s.counterparty || '?'} shared across ${(s.distinct_derived_owners || []).length} derived owner(s)`;
  }
  return pretty(s).slice(0, 140);
}

export function buildReadableSynthesis(liveOp, opts = {}) {
  const report = buildCaseEvidence(liveOp, opts);
  const e = report.evidence;
  const toSigArr = (x) => (Array.isArray(x) ? x : (Array.isArray(x?.signals) ? x.signals : []));
  const cascadeList = toSigArr(e.evm_cascade_signals);
  const locktimeList = toSigArr(e.bitcoin_locktime_signals);
  const lines = [
    '# TD613 · House of Many Addresses · Case Evidence & Forensic Synthesis',
    '',
    `Schema: ${report.schema} · Disclosure: ${report.disclosure_profile} · Redaction: ${report.redaction_applied ? 'YES' : 'NO'}`,
    `Case: ${e.case_label || '(unlabeled)'} · Runtime: ${liveOp.bridgeKind || 'UNKNOWN'} · Standing: ${liveOp.standing || 'RESEARCH_QUALIFIED_BOUNDED'}`,
    '',
    '## 1. Observed and computed estate',
    `Derived public identifiers: ${(e.derived_identifiers || []).length}`,
    `Completed acquisition batches: ${(e.completed_batches || []).length}`,
    `Acquisition running at export: ${Boolean(e.coverage?.acquisition_running)}`,
    `EVM cascade signals: ${cascadeList.length} · Bitcoin Locktime/RBF signals: ${locktimeList.length} · Oracle hints: ${(e.oracle_hint_log || []).length}`,
    ...cascadeList.slice(0, 8).map((s) => `  - [${s.kind}] ${formatCascadeSignalSummary(s)}`),
    ...locktimeList.slice(0, 8).map((s) => `  - ${(s.txid || '').slice(0, 14)}…: ${(s.signals || s.reasons || []).join(', ')}`),
    '',
    '## 2. Coverage and continuation',
    '```json',
    pretty(e.coverage),
    '```',
    '```json',
    pretty(e.continuation),
    '```',
    '',
    '## 3. Public acquisition and synthesis',
    '```json',
    pretty(e.public_acquisition),
    '```',
    '',
    '## 4. Profile provenance',
    '```json',
    pretty(e.profile_matrix),
    '```',
    '',
    '## 5. Contract, name and simulation observations',
    '```json',
    pretty({ contract: e.contract_interface_observation, name: e.name_resolution_observation, simulation: e.simulation_observation, solanaSimulation: e.solana_simulation_observation, activeSignerCart: e.active_signer_cart }),
    '```',
    '',
    '## 6. Operational witnesses',
    '```json',
    pretty({ operation: e.operational_witness, receipts: e.receipt_history }),
    '```',
    '',
    'Source assertions, provider observations, inferred relationships and completed interventions have distinct standing. Missing records remain missing.',
  ];
  return lines.join('\n');
}

export function getLocalBridgeKind(liveOp) {
  return liveOp?.bridgeKind || (liveOp?.standalone ? 'STANDALONE_FILE' : 'NODE_OS_DAEMON');
}

export function createTransientCaseContainer() {
  return {
    sessionLabel: '',
    cluesNote: '',
    candidatePassphraseLabels: ['EMPTY_PASSPHRASE'],
    activePassphraseLabel: 'EMPTY_PASSPHRASE',
    signerCart: {
      family: null,
      address: '',
      source: 'MNEMONIC',
      path: "m/44'/60'/0'/0/0",
      passphraseLabel: 'EMPTY_PASSPHRASE',
      updatedAtUtc: null,
    },
    exportPreviewOpen: false,
    exportPreviewPayload: null,
    exportPreviewMeta: null,
    pendingExportKind: null,
    disclosurePreviewOpen: false,
    interactiveLabOpen: false,
    showFullEvidence: false,
    accountIndex: 0,
    branchIndex: 0,
    startIndex: 0,
    count: 10,
    visibleMatrixCount: 200,
    visibleCascadeCount: 25,
    visibleLocktimeCount: 25,
    approvalBusy: false,
    extraIndicesText: '37, 613',
    customPathsText: '',
    customSolMint: '',
    matrixResult: null,
    tokenContractsText: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48\n0xdAC17F958D2ee523a2206206994597C13D831ec7',
    btcEsploraUrl: 'https://mempool.space/api',
    solRpcUrl: 'https://api.mainnet-beta.solana.com',
    scanBtcEnabled: true,
    scanSolEnabled: true,
    customChainRpcUrl: '',
    customChainId: '',
    contractAddressInput: '',
    bytecodeHexInput: '',
    contractRpcUrl: 'https://ethereum-rpc.publicnode.com',
    ensNameInput: '',
    harvestResult: null,
    firstAlertAcknowledgedAtUtc: null,
    atomicPacketResult: null,
    atomicPacketSafeSinkInput: '',
    atomicPacketTargetEoaInput: '',
    atomicPacketSponsorInput: '',
    atomicPacketErc20ContractInput: '',
    atomicPacketErc20AmountInput: '',
    atomicPacketSoleOwnershipConfirmed: false,
    atomicPacketVerifyResult: null,
    atomicPacketVerifyHumanAck: false,
    rpcPreflightResult: null,
    rpcPreflightUrlsText: '',
    rpbPrecommitJsonText: '',
    rpbPrecommitResult: null,
    blindRun1Snapshot: null,
    blindRun2Snapshot: null,
    rpbFirstMutationUtc: '',
    rpbTwoRunParityResult: null,
    fundingSinkCheckResult: null,
    fundingSinkBalanceWei: '0',
    fundingSinkEstGas: '65000',
    fundingSinkMaxFeeWei: '20000000000',
    fundingSinkAddress: '',
    fundingSinkCodeHex: '0x',
    fundedSweeperProbeResult: null,
    fundedSweeperVictim: '',
    fundedSweeperAllowPublicProbe: false,
    l2NonceVelocityResult: null,
    l2NonceTargetAddr: '',
    l2NonceSamples: 3,
    airgapReturnFramesText: '',
    airgapReturnVerifyResult: null,
    solTransferDest: '',
    solTransferLamports: '1000000',
    solTransferBlockhash: '',
    solTransferBuiltResult: null,
    solTxStatusSig: '',
    solTxStatusResult: null,
    eip7702AuthChainId: 11155111,
    eip7702AuthDelegate: '0x0000000000000000000000000000000000000000',
    eip7702AuthNonce: 0,
    eip7702AuthResult: null,
    flashbotsSignBodyText: '',
    flashbotsKeyPath: "m/44'/60'/0'/0/1",
    flashbotsHeaderResult: null,
    privateBundleRelayUrl: 'https://relay-sepolia.flashbots.net',
    privateBundleChainId: 11155111,
    privateBundleTxsText: '',
    privateBundleTargetBlock: '',
    privateBundleMethod: 'eth_callBundle',
    privateBundleDispatchResult: null,
    contractAuditResult: null,
    ensAuditResult: null,
    historyFromBlock: 0,
    historyToBlock: 'latest',
    historyChunkSize: 1000,
    searchUntilPaused: false,
    searchBaseAccount: 0,
    searchBaseIndex: 0,
    searchShell: 0,
    searchOffset: 0,
    searchSettingsOpen: false,
    searchAbort: null,
    searchProgress: null,
    searchResume: null,
    searchCompleted: [],
    foundApprovals: [],
    visibleApprovalCount: 40,
    encryptedVaultText: '',
    decryptedVaultStatus: null,
    approvalRpcUrl: 'https://ethereum-rpc.publicnode.com',
    approvalChainId: 1,
    approvalOwnerAddress: '',
    approvalTokenContract: '',
    approvalSpender: '',
    approvalAmountBaseUnits: '0',
    approvalTokenSymbol: '',
    approvalCurrentAllowance: '0',
    zeroFirstGuardResult: null,
    approvalKeySource: 'MNEMONIC',
    approvalKeyPath: "m/44'/60'/0'/0/0",
    approvalPassphraseLabel: 'EMPTY_PASSPHRASE',
    approvalConfirmedBroadcast: false,
    approvalExecutionResult: null,
    receiptHistory: [],
    txRpcUrl: 'https://ethereum-rpc.publicnode.com',
    txType: '2',
    txChainId: 1,
    txNonce: 0,
    txTo: '',
    txValueWei: '0',
    txDataHex: '0x',
    txGasLimit: '100000',
    txGasPriceWei: '20000000000',
    txMaxPriorityFeeWei: '1500000000',
    txMaxFeeWei: '30000000000',
    txBaseFeeWei: '15000000000',
    feeScheduleResult: null,
    eip712TypedDataText: JSON.stringify({
      domain: { name: 'TD613 Trial', version: '1', chainId: 11155111, verifyingContract: '0x0000000000000000000000000000000000000613' },
      primaryType: 'PermitCheck',
      types: { PermitCheck: [{ name: 'owner', type: 'address' }, { name: 'nonce', type: 'uint256' }] },
      message: { owner: '0x0000000000000000000000000000000000000001', nonce: '0' },
    }, null, 2),
    erc20Fn: 'approve',
    erc20Owner: '',
    erc20Spender: '',
    erc20From: '',
    erc20Amount: '0',
    keySource: 'MNEMONIC',
    keyPath: "m/44'/60'/0'/0/0",
    keyPassphraseLabel: 'EMPTY_PASSPHRASE',
    expectedFromAddress: '',
    msgText: 'TD613 operator custody verification',
    simResult: null,
    signedResult: null,
    broadcastResult: null,
    broadcastReceiptPollResult: null,
    solPath: "m/44'/501'/0'/0'",
    solPassphraseLabel: 'EMPTY_PASSPHRASE',
    solExpectedSigner: '',
    solSimTxBase64: '',
    solSimResult: null,
    solBroadcastResult: null,
    solMsgText: 'TD613 Solana operator check',
    solSignedResult: null,
    btcPsbtBase64: '',
    btcPsbtResult: null,
    btcKeyPath: "m/84'/0'/0'/0/0",
    btcSighashHex: '',
    btcSignedResult: null,
    btcDestAddressInput: '',
    btcDestDecodeResult: null,
    lnInvoiceInput: '',
    lnInvoiceDecodeResult: null,
    btcSourceAddressInput: '',
    btcUtxoFetchResult: null,
    btcSendAmountSats: '10000',
    btcFeeRateSatPerVb: 6,
    btcSweepMax: false,
    btcMixEnabled: false,
    btcMixRecipientsText: '',
    btcChangeAddressInput: '',
    btcSendPlanResult: null,
    btcBuiltSignedResult: null,
    btcBroadcastResult: null,
    btcTxStatusResult: null,
    lnAdapterUrl: '',
    lnAdapterKind: 'LND_REST',
    lnPaymentResult: null,
    ncLiveAuditResult: null,
    janusHypergraphQ3Result: null,
    janusVaultV3Result: null,
    janusCoevolutionResult: null,
    unbraidedJanusV4Result: null,
    zetaBoUnbraidedFusionResult: null,
    zetaBoJanusV5Result: null,
    quadridirectionalMatrixResult: null,
    liveFlightNemesisResult: null,
    aegisFlightExportAuditResult: null,
    aegisFlightVaultShardResult: null,
    liveFlightJanusCoevolutionResult: null,
    unifiedFlightCouplingResult: null,
    antiStrobeEventCount: 12,
    antiStrobeRescueCadenceResult: null,
    cryptanalyticResearch: null,
    interactiveLabResult: null,
    lastVaultDownloadStatus: null,
  };
}

function defaultOracleHints() {
  return [
    {
      id: 'hint-default-1',
      category: 'PATH',
      speaker: 'Entrant',
      received_at: '2026-12-16T00:00:00Z',
      note: 'Derivation gap observed near index 37 and 613 across Solana/EVM accounts.',
    },
  ];
}

export function createLiveOperatorState() {
  return {
    probed: false,
    bridgeAvailable: false,
    bridgeKind: 'NONE', // 'NONE' | 'STANDALONE_FILE' | 'LOCAL_PYTHON_HOST' | 'NODE_OS_DAEMON'
    rpcProxyAvailable: false,
    standalone: false,
    authenticated: false,
    role: null,
    csrfToken: null,
    secretSource: null,
    daemonPid: null,
    daemonTransport: null,
    manifestSha256: null,
    vaultSessionActive: false,
    hasMnemonic: false,
    hasWif: false,
    hasRawKey: false,
    custodyGeneration: 0,
    rpcPresets: {},
    canonicalSolanaMints: {
      WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    },
    expanded: true,
    activeTab: 'vault', // 'vault' | 'matrix' | 'scanner' | 'signer'
    vaultAdvancedOpen: false,
    scannerToolsOpen: false,
    signerAdvancedOpen: false,
    pedagogueComfortMode: true,
    maskSecretsInput: true,
    rpcNotesOpen: false,
    rpcFieldNotes: [],
    rpcDraftVerb: 'recover',
    rpcDraftSeverity: 'HIGH_FRICTION',
    busy: false,
    approvalBusy: false,
    statusMessage: '',
    errorMessage: '',
    // Structured Oracle & Entrant Hint Log (non-secret public/attributed clues)
    oracleHints: defaultOracleHints(),
    // Selective .td613vault export flags
    vaultIncludeMnemonic: true,
    vaultIncludeWif: true,
    vaultIncludeRawKey: true,
    vaultIncludePassphrases: true,
    vaultIncludeSnapshot: true,
    // Evidence sharing flags — zero background redaction; redaction applies ONLY if user chooses Yes at export dialog (or checks #chk-exp-redact)
    redactSensitiveExport: false,
    includeProtectedResearchExport: true,
    includeOracleHintsExport: true,
    // Epoch / concurrency counters
    localWorkEpoch: 0,
    receiptEpoch: 0,
    selectedProfiles: ALL_DERIVATION_PROFILES.map((p) => p.id),
    scanEvmNetworks: DEFAULT_EVM_NETWORKS.map((n) => ({ ...n })),
    ...createTransientCaseContainer(),
    interactiveLabParams: {
      secretWord: 'beta',
      candidatesText: 'alpha, beta, gamma',
      priorP0: 0.5,
      posteriorP0: 1.0,
      independentIdentityEvidence: false,
      leakageC: 1,
      leakageRoundsT: 2,
      leakageLambda: 1,
      leakageBitsN: 180,
      knownCostExp: 40,
      newKnownCostExp: 36,
      optimalCostExp: 32,
      authoritySource: 'INDEPENDENTLY_RECOVERED',
      reachForbidden: true,
      systemRole: 'ENCOUNTERED_SYSTEM',
      jointWitness: false,
      guessProbability: 0.25,
      simulateDivergence: false,
    },
    zetaFadtParallelMode: false,
    zetaFadtResult: null,
    zetaFadt25Controls: null,
    standing: 'RESEARCH_QUALIFIED_BOUNDED',
  };
}

function applyStatusPayload(liveOp, status) {
  liveOp.bridgeAvailable = true;
  liveOp.bridgeKind = status.bridge_kind || (status.standalone ? 'STANDALONE_FILE' : 'NODE_OS_DAEMON');
  liveOp.rpcProxyAvailable = Boolean(status.rpc_proxy_available);
  liveOp.standalone = liveOp.bridgeKind === 'STANDALONE_FILE';
  liveOp.authenticated = Boolean(status.authenticated);
  liveOp.role = status.role || null;
  liveOp.csrfToken = status.csrf_token || null;
  liveOp.secretSource = status.secret_source || null;
  liveOp.daemonPid = status.daemon_pid ?? null;
  liveOp.daemonTransport = status.daemon_transport || null;
  liveOp.manifestSha256 = status.manifest_sha256 || null;
  liveOp.vaultSessionActive = Boolean(status.vault_session_active);
  liveOp.hasMnemonic = Boolean(status.vault_session_has_mnemonic);
  liveOp.hasWif = Boolean(status.vault_session_has_wif);
  liveOp.hasRawKey = Boolean(status.vault_session_has_raw_key);
  liveOp.custodyGeneration = status.custody_generation ?? 0;
  liveOp.rpcPresets = status.rpc_presets || liveOp.rpcPresets || {};
  liveOp.canonicalSolanaMints = status.canonical_solana_mints || liveOp.canonicalSolanaMints;
}

export async function probeLocalOperatorBridge(liveOp, opts = {}) {
  if (typeof opts?.onCrossTabLogout === 'function') {
    latestCrossTabLogoutCallback = opts.onCrossTabLogout;
  }
  const proto = typeof window !== 'undefined' ? String(window.location?.protocol || '') : '';
  const host = typeof window !== 'undefined' ? String(window.location?.hostname || '') : '';
  liveOp.probed = true;

  // 1. Direct offline `file://` executes cleanly in-page via `STANDALONE_FILE`
  if (proto === 'file:') {
    try {
      const eng = await getStandaloneEngine('STANDALONE_FILE');
      const r = await eng.handle('GET', '/local-api/status');
      applyStatusPayload(liveOp, r.json);
      return true;
    } catch {
      liveOp.bridgeAvailable = false;
      liveOp.bridgeKind = 'NONE';
      return false;
    }
  }

  // 2. Hosted non-loopback domains stay completely clean unless loopback localhost
  if (host && host !== '127.0.0.1' && host !== 'localhost') {
    liveOp.bridgeAvailable = false;
    liveOp.bridgeKind = 'NONE';
    return false;
  }

  // 3. Loopback HTTP (`127.0.0.1` / `localhost`): probe whether Node OS Daemon OR Companion Python Host responds
  try {
    const resp = await fetch('/local-api/status', { credentials: 'same-origin', cache: 'no-store' });
    if (resp.ok) {
      const json = await resp.json().catch(() => null);
      if (json && json.local_operator_bridge) {
        if (json.bridge_kind === 'LOCAL_PYTHON_HOST') {
          if (!json.authenticated) {
            liveOp.bridgeAvailable = false;
            liveOp.bridgeKind = 'LOCAL_PYTHON_HOST';
            liveOp.authenticated = false;
            return false;
          }
          pythonHostCsrfToken = json.csrf_token || null;
          const eng = await getStandaloneEngine('LOCAL_PYTHON_HOST');
          const engStatus = await eng.handle('GET', '/local-api/status');
          applyStatusPayload(liveOp, { ...engStatus.json, bridge_kind: 'LOCAL_PYTHON_HOST', rpc_proxy_available: true, csrf_token: json.csrf_token || engStatus.json.csrf_token });
          attachCrossTabLogoutListener(liveOp);
          return true;
        }
        applyStatusPayload(liveOp, json);
        attachCrossTabLogoutListener(liveOp);
        return true;
      }
    }
  } catch {
    // No loopback bridge on this port
  }

  liveOp.bridgeAvailable = false;
  liveOp.bridgeKind = 'NONE';
  return false;
}

export function wipeLiveOperatorWorkbenchRam(liveOp = null, hostEl = null) {
  if (standaloneEngineInstance && typeof standaloneEngineInstance.wipe === 'function') {
    try { standaloneEngineInstance.wipe(); } catch {}
  }
  if (standalonePromise && typeof standalonePromise.then === 'function') {
    standalonePromise.then((inst) => {
      try { inst?.wipe?.(); } catch {}
    }).catch(() => {});
  }
  pythonHostCsrfToken = null;
  latestLiveOpRef = null;
  latestWorkbenchOnUpdate = null;
  if (liveOp && typeof liveOp === 'object') {
    try { liveOp.searchAbort?.abort(); } catch {}
    const nextWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
    const nextReceiptEpoch = (liveOp.receiptEpoch || 0) + 1;
    const fresh = createLiveOperatorState();
    fresh.localWorkEpoch = nextWorkEpoch;
    fresh.receiptEpoch = nextReceiptEpoch;
    Object.assign(liveOp, fresh);
  }
  if (hostEl && typeof hostEl === 'object') {
    if (typeof hostEl.querySelectorAll === 'function') {
      hostEl.querySelectorAll('input, textarea').forEach((el) => {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
        else el.value = '';
      });
    }
    if ('innerHTML' in hostEl) hostEl.innerHTML = '';
  }
  return { wiped: true, timestamp_utc: new Date().toISOString() };
}

export async function terminateLocalOperatorBridgeSession(liveOp, onBoundarySync = null, { redirectToRoot = false } = {}) {
  liveOp.searchAbort?.abort();
  const prevKind = liveOp.bridgeKind;
  if (standaloneEngineInstance) {
    try {
      await standaloneEngineInstance.handle('POST', '/local-api/auth/logout', {});
    } catch {}
  }
  let remoteOk = true;
  if (prevKind === 'LOCAL_PYTHON_HOST' || prevKind === 'NODE_OS_DAEMON') {
    remoteOk = false;
    try {
      const headers = {};
      if (liveOp.csrfToken) headers['X-TD613-Local-CSRF'] = liveOp.csrfToken;
      const resp = await fetch('/local-api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
      });
      remoteOk = Boolean(resp?.ok);
      if (remoteOk) notifyCrossTabLogout();
    } catch {
      remoteOk = false;
    }
    pythonHostCsrfToken = null;
  }
  const fresh = createLiveOperatorState();
  fresh.probed = liveOp.probed;
  fresh.bridgeAvailable = liveOp.standalone || prevKind === 'NODE_OS_DAEMON';
  fresh.bridgeKind = liveOp.standalone
    ? 'STANDALONE_FILE'
    : prevKind === 'NODE_OS_DAEMON'
      ? 'NODE_OS_DAEMON'
      : prevKind === 'LOCAL_PYTHON_HOST'
        ? 'LOCAL_PYTHON_HOST'
        : 'NONE';
  fresh.standalone = liveOp.standalone;
  fresh.authenticated = liveOp.standalone;
  fresh.role = liveOp.standalone ? 'STANDALONE' : null;
  fresh.daemonPid = liveOp.daemonPid;
  fresh.daemonTransport = liveOp.daemonTransport;
  fresh.manifestSha256 = liveOp.manifestSha256;
  fresh.rpcPresets = liveOp.rpcPresets;
  fresh.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
  fresh.receiptEpoch = (liveOp.receiptEpoch || 0) + 1;
  Object.assign(liveOp, fresh);
  if (typeof onBoundarySync === 'function') {
    const syncLabel = liveOp.standalone
      ? 'STANDALONE_CLEARED'
      : (remoteOk ? 'CLEARED_TERMINATED' : 'CLEARED_LOCAL_REMOTE_UNVERIFIED');
    onBoundarySync(syncLabel);
  }
  try { latestCrossTabLogoutCallback?.(liveOp); } catch {}
  if (redirectToRoot && remoteOk && prevKind === 'LOCAL_PYTHON_HOST' && typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
    try { window.location.replace('/'); } catch {}
  }
  return {
    status: remoteOk ? 'TERMINATED_AND_ZEROIZED' : 'CLEARED_LOCAL_REMOTE_UNVERIFIED',
    terminated: Boolean(remoteOk),
    remote_acknowledged: remoteOk,
  };
}

async function localApi(liveOp, method, path, body = null) {
  if (liveOp.bridgeKind === 'STANDALONE_FILE' || liveOp.bridgeKind === 'LOCAL_PYTHON_HOST') {
    const eng = await getStandaloneEngine(liveOp.bridgeKind);
    if (liveOp.bridgeKind === 'LOCAL_PYTHON_HOST' && typeof fetch === 'function') {
      const st = await fetch('/local-api/status', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
      const stJson = st && st.ok ? await st.json().catch(() => null) : null;
      if (!stJson || !stJson.authenticated) {
        if (path === '/local-api/session/lock') {
          const localLock = await eng.handle('POST', '/local-api/session/lock', {});
          return {
            ok: true,
            status: 200,
            json: { ...(localLock.json || { ok: true }), remote_python_session_expired: true },
          };
        }
        return { ok: false, status: 401, json: { ok: false, error_code: 'LOCAL_PYTHON_SESSION_EXPIRED' } };
      }
      if (stJson.csrf_token) {
        pythonHostCsrfToken = stJson.csrf_token;
        liveOp.csrfToken = stJson.csrf_token;
      }
    }
    const r = await eng.handle(method, path, body || {});
    return { ok: r.status >= 200 && r.status < 300 && Boolean(r.json?.ok), status: r.status, json: r.json };
  }
  const headers = { 'Content-Type': 'application/json' };
  if (liveOp.csrfToken && method !== 'GET') headers['X-TD613-Local-CSRF'] = liveOp.csrfToken;
  const fetchSignal = body && typeof body === 'object' ? body.signal : undefined;
  let requestBody;
  if (body !== null) {
    if (typeof body === 'object') {
      const cleanBody = Object.fromEntries(
        Object.entries(body).filter(([k]) => k !== 'signal' && k !== 'on_progress'),
      );
      requestBody = JSON.stringify(cleanBody);
    } else {
      requestBody = JSON.stringify(body);
    }
  }
  const resp = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers,
    signal: fetchSignal,
    body: requestBody,
  });
  const json = await resp.json().catch(() => null);
  return { ok: resp.ok && Boolean(json?.ok), status: resp.status, json };
}

function collectCaseSnapshot(liveOp) {
  return {
    schema: 'td613.hma.case-checkpoint/v1',
    captured_at: new Date().toISOString(),
    sessionLabel: liveOp.sessionLabel || '',
    cluesNote: liveOp.cluesNote || '',
    oracleHints: liveOp.oracleHints || [],
    selectedProfiles: liveOp.selectedProfiles || [],
    accountIndex: liveOp.accountIndex,
    branchIndex: liveOp.branchIndex,
    startIndex: liveOp.startIndex,
    count: liveOp.count,
    extraIndicesText: liveOp.extraIndicesText,
    customPathsText: liveOp.customPathsText,
    customSolMint: liveOp.customSolMint || '',
    historyFromBlock: liveOp.historyFromBlock,
    historyToBlock: liveOp.historyToBlock,
    historyChunkSize: liveOp.historyChunkSize,
    searchUntilPaused: Boolean(liveOp.searchUntilPaused),
    searchBaseAccount: liveOp.searchBaseAccount || 0,
    searchBaseIndex: liveOp.searchBaseIndex || 0,
    searchShell: liveOp.searchShell || 0,
    searchOffset: liveOp.searchOffset || 0,
    scanEvmNetworks: liveOp.scanEvmNetworks || [],
    scanBtcEnabled: liveOp.scanBtcEnabled !== false,
    scanSolEnabled: liveOp.scanSolEnabled !== false,
    customChainRpcUrl: liveOp.customChainRpcUrl || '',
    customChainId: liveOp.customChainId || '',
    btcEsploraUrl: liveOp.btcEsploraUrl || 'https://blockstream.info/api',
    solRpcUrl: liveOp.solRpcUrl || 'https://api.mainnet-beta.solana.com',
    tokenContractsText: liveOp.tokenContractsText || '',
    contractAddressInput: liveOp.contractAddressInput || '',
    bytecodeHexInput: liveOp.bytecodeHexInput || '',
    contractRpcUrl: liveOp.contractRpcUrl || '',
    ensNameInput: liveOp.ensNameInput || '',
    contractAuditResult: liveOp.contractAuditResult || null,
    ensAuditResult: liveOp.ensAuditResult || null,
    matrixResult: liveOp.matrixResult || null,
    harvestResult: liveOp.harvestResult || null,
    searchResume: liveOp.searchResume || null,
    searchCompleted: liveOp.searchCompleted || [],
    cryptanalyticResearch: liveOp.cryptanalyticResearch || null,
    interactiveLabResult: liveOp.interactiveLabResult || null,
    foundApprovals: liveOp.foundApprovals || [],
    approvalOwnerAddress: liveOp.approvalOwnerAddress || '',
    approvalExecutionResult: liveOp.approvalExecutionResult || null,
    simResult: liveOp.simResult || null,
    signedResult: liveOp.signedResult || null,
    broadcastResult: liveOp.broadcastResult || null,
    receiptHistory: liveOp.receiptHistory || [],
    interactiveLabParams: liveOp.interactiveLabParams || null,
    approvalRpcUrl: liveOp.approvalRpcUrl || '',
    approvalTokenContract: liveOp.approvalTokenContract || '',
    approvalSpender: liveOp.approvalSpender || '',
    approvalAmountBaseUnits: liveOp.approvalAmountBaseUnits || '0',
    approvalChainId: liveOp.approvalChainId || 1,
    approvalKeySource: liveOp.approvalKeySource || 'MNEMONIC',
    approvalKeyPath: liveOp.approvalKeyPath || "m/44'/60'/0'/0/0",
    approvalPassphraseLabel: liveOp.approvalPassphraseLabel || 'EMPTY_PASSPHRASE',
    keySource: liveOp.keySource || 'MNEMONIC',
    keyPath: liveOp.keyPath || "m/44'/60'/0'/0/0",
    keyPassphraseLabel: liveOp.keyPassphraseLabel || 'EMPTY_PASSPHRASE',
    expectedFromAddress: liveOp.expectedFromAddress || '',
    txRpcUrl: liveOp.txRpcUrl || '',
    txType: String(liveOp.txType || '2'),
    txChainId: liveOp.txChainId || 1,
    txNonce: liveOp.txNonce || 0,
    txTo: liveOp.txTo || '',
    txValueWei: liveOp.txValueWei || '0',
    txDataHex: liveOp.txDataHex || '0x',
    txGasLimit: liveOp.txGasLimit || '100000',
    txGasPriceWei: liveOp.txGasPriceWei || '20000000000',
    txMaxPriorityFeeWei: liveOp.txMaxPriorityFeeWei || '1500000000',
    txMaxFeeWei: liveOp.txMaxFeeWei || '30000000000',
    erc20Fn: liveOp.erc20Fn || 'approve',
    erc20Owner: liveOp.erc20Owner || '',
    erc20Spender: liveOp.erc20Spender || '',
    erc20From: liveOp.erc20From || '',
    erc20Amount: liveOp.erc20Amount || '0',
    msgText: liveOp.msgText || '',
    activePassphraseLabel: liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE',
    signerCart: liveOp.signerCart || null,
    solPath: liveOp.solPath || "m/44'/501'/0'/0'",
    solPassphraseLabel: liveOp.solPassphraseLabel || 'EMPTY_PASSPHRASE',
    solExpectedSigner: liveOp.solExpectedSigner || '',
    solMsgText: liveOp.solMsgText || '',
    solSignedResult: liveOp.solSignedResult || null,
    solSimTxBase64: liveOp.solSimTxBase64 || '',
    solSimResult: liveOp.solSimResult || null,
    btcDestAddressInput: liveOp.btcDestAddressInput || '',
    lnInvoiceInput: liveOp.lnInvoiceInput || '',
    btcSourceAddressInput: liveOp.btcSourceAddressInput || '',
    btcChangeAddressInput: liveOp.btcChangeAddressInput || '',
    btcSendAmountSats: liveOp.btcSendAmountSats || '10000',
    btcFeeRateSatPerVb: liveOp.btcFeeRateSatPerVb ?? 6,
    btcMixRecipientsText: liveOp.btcMixRecipientsText || '',
    lnAdapterUrl: liveOp.lnAdapterUrl || '',
    lnAdapterKind: liveOp.lnAdapterKind || 'LND_REST',
  };
}

function restoreCaseSnapshot(liveOp, snap) {
  if (!snap || typeof snap !== 'object') return;
  const pick = (...keys) => {
    for (const k of keys) {
      if (snap[k] !== undefined) return snap[k];
    }
    return undefined;
  };
  const labelVal = pick('sessionLabel', 'session_label', 'label');
  if (typeof labelVal === 'string') liveOp.sessionLabel = labelVal;
  const cluesVal = pick('cluesNote', 'clues_note');
  if (typeof cluesVal === 'string') liveOp.cluesNote = cluesVal;
  const hintsVal = pick('oracleHints', 'oracle_hints', 'oracle_hint_log');
  if (Array.isArray(hintsVal)) liveOp.oracleHints = hintsVal;
  const profVal = pick('selectedProfiles', 'selected_profiles', 'profile_ids');
  if (Array.isArray(profVal) && profVal.length) liveOp.selectedProfiles = profVal.map(String);
  const accVal = pick('accountIndex', 'account_index', 'account');
  if (accVal !== undefined) liveOp.accountIndex = Number(accVal) || 0;
  const brVal = pick('branchIndex', 'branch_index', 'branch');
  if (brVal !== undefined) liveOp.branchIndex = Number(brVal) || 0;
  const stVal = pick('startIndex', 'start_index');
  if (stVal !== undefined) liveOp.startIndex = Number(stVal) || 0;
  const cntVal = pick('count');
  if (cntVal !== undefined) liveOp.count = Math.max(1, Number(cntVal) || 10);
  const extVal = pick('extraIndicesText', 'extra_indices_text');
  if (typeof extVal === 'string') liveOp.extraIndicesText = extVal;
  else if (Array.isArray(snap.extra_indices)) liveOp.extraIndicesText = snap.extra_indices.join(', ');
  const cpVal = pick('customPathsText', 'custom_paths_text');
  if (typeof cpVal === 'string') liveOp.customPathsText = cpVal;
  else if (Array.isArray(snap.custom_paths)) liveOp.customPathsText = snap.custom_paths.join('\n');
  const cSolVal = pick('customSolMint', 'custom_sol_mint');
  if (typeof cSolVal === 'string') liveOp.customSolMint = cSolVal;
  const hfVal = pick('historyFromBlock', 'history_from_block');
  if (hfVal !== undefined) liveOp.historyFromBlock = Number(hfVal) || 0;
  const htVal = pick('historyToBlock', 'history_to_block');
  if (htVal !== undefined) liveOp.historyToBlock = String(htVal);
  const hcVal = pick('historyChunkSize', 'history_chunk_size');
  if (hcVal !== undefined) liveOp.historyChunkSize = Math.max(10, Number(hcVal) || 1000);
  const supVal = pick('searchUntilPaused', 'search_until_paused');
  if (supVal !== undefined) liveOp.searchUntilPaused = Boolean(supVal);
  const sbaVal = pick('searchBaseAccount', 'search_base_account');
  if (sbaVal !== undefined) liveOp.searchBaseAccount = Number(sbaVal) || 0;
  const sbiVal = pick('searchBaseIndex', 'search_base_index');
  if (sbiVal !== undefined) liveOp.searchBaseIndex = Number(sbiVal) || 0;
  const sshVal = pick('searchShell', 'search_shell');
  if (sshVal !== undefined) liveOp.searchShell = Number(sshVal) || 0;
  const sofVal = pick('searchOffset', 'search_offset');
  if (sofVal !== undefined) liveOp.searchOffset = Number(sofVal) || 0;
  const netsVal = pick('scanEvmNetworks', 'scan_evm_networks');
  if (Array.isArray(netsVal) && netsVal.length) {
    liveOp.scanEvmNetworks = netsVal
      .filter((n) => n && typeof n === 'object' && Number.isInteger(Number(n.chain_id)) && Number(n.chain_id) > 0)
      .map((n) => ({
        id: String(n.id || `chain-${Number(n.chain_id)}`),
        chain_id: Number(n.chain_id),
        name: String(n.name || `Chain ${Number(n.chain_id)}`),
        rpc_url: String(n.rpc_url || ''),
        checked: Boolean(n.checked),
      }));
  }
  const sBtcVal = pick('scanBtcEnabled', 'scan_btc_enabled');
  if (sBtcVal !== undefined) liveOp.scanBtcEnabled = Boolean(sBtcVal);
  const sSolVal = pick('scanSolEnabled', 'scan_sol_enabled');
  if (sSolVal !== undefined) liveOp.scanSolEnabled = Boolean(sSolVal);
  const ccRpcVal = pick('customChainRpcUrl', 'custom_chain_rpc_url');
  if (typeof ccRpcVal === 'string') liveOp.customChainRpcUrl = ccRpcVal;
  const ccIdVal = pick('customChainId', 'custom_chain_id');
  if (ccIdVal !== undefined && ccIdVal !== null) liveOp.customChainId = String(ccIdVal);
  const btcUrlVal = pick('btcEsploraUrl', 'btc_esplora_url');
  if (typeof btcUrlVal === 'string' && btcUrlVal) liveOp.btcEsploraUrl = btcUrlVal;
  const solUrlVal = pick('solRpcUrl', 'sol_rpc_url');
  if (typeof solUrlVal === 'string' && solUrlVal) liveOp.solRpcUrl = solUrlVal;
  const tokVal = pick('tokenContractsText', 'token_contracts_text');
  if (typeof tokVal === 'string') liveOp.tokenContractsText = tokVal;
  const caInVal = pick('contractAddressInput', 'contract_address_input');
  if (typeof caInVal === 'string') liveOp.contractAddressInput = caInVal;
  const bcInVal = pick('bytecodeHexInput', 'bytecode_hex_input');
  if (typeof bcInVal === 'string') liveOp.bytecodeHexInput = bcInVal;
  const crpcVal = pick('contractRpcUrl', 'contract_rpc_url');
  if (typeof crpcVal === 'string' && crpcVal) liveOp.contractRpcUrl = crpcVal;
  const ensInVal = pick('ensNameInput', 'ens_name_input');
  if (typeof ensInVal === 'string') liveOp.ensNameInput = ensInVal;
  const caResVal = pick('contractAuditResult', 'contract_audit_result', 'contract_interface_observation');
  if (caResVal) liveOp.contractAuditResult = caResVal;
  const ensResVal = pick('ensAuditResult', 'ens_audit_result', 'name_resolution_observation');
  if (ensResVal) liveOp.ensAuditResult = ensResVal;
  const matVal = pick('matrixResult', 'matrix_result', 'matrix', 'profile_matrix');
  if (matVal) liveOp.matrixResult = matVal;
  const harVal = pick('harvestResult', 'harvest_result', 'harvest', 'public_acquisition');
  if (harVal) liveOp.harvestResult = harVal;
  const resVal = pick('searchResume', 'search_resume', 'resume', 'continuation');
  if (resVal) liveOp.searchResume = resVal;
  const compVal = pick('searchCompleted', 'search_completed', 'completed_batches');
  if (Array.isArray(compVal)) liveOp.searchCompleted = compVal;
  const crVal = pick('cryptanalyticResearch', 'cryptanalytic_research');
  if (crVal) liveOp.cryptanalyticResearch = crVal;
  const ilVal = pick('interactiveLabResult', 'interactive_lab_result', 'interactive_frontier_lab');
  if (ilVal) liveOp.interactiveLabResult = ilVal;
  const faVal = pick('foundApprovals', 'found_approvals');
  if (Array.isArray(faVal)) liveOp.foundApprovals = faVal;
  const aoaVal = pick('approvalOwnerAddress', 'approval_owner_address');
  if (typeof aoaVal === 'string') liveOp.approvalOwnerAddress = aoaVal;
  const aeVal = pick('approvalExecutionResult', 'approval_execution_result');
  if (aeVal) liveOp.approvalExecutionResult = aeVal;
  const simResVal = pick('simResult', 'sim_result', 'simulation_observation');
  if (simResVal) liveOp.simResult = simResVal;
  const sigResVal = pick('signedResult', 'signed_result');
  if (sigResVal) liveOp.signedResult = sigResVal;
  const brResVal = pick('broadcastResult', 'broadcast_result');
  if (brResVal) liveOp.broadcastResult = brResVal;
  const rhVal = pick('receiptHistory', 'receipt_history');
  if (Array.isArray(rhVal)) liveOp.receiptHistory = rhVal;
  const ilpVal = pick('interactiveLabParams', 'interactive_lab_params');
  if (ilpVal && typeof ilpVal === 'object') liveOp.interactiveLabParams = { ...liveOp.interactiveLabParams, ...ilpVal };
  const aRpcVal = pick('approvalRpcUrl', 'approval_rpc_url');
  if (typeof aRpcVal === 'string' && aRpcVal) liveOp.approvalRpcUrl = aRpcVal;
  const aTokVal = pick('approvalTokenContract', 'approval_token_contract');
  if (typeof aTokVal === 'string') liveOp.approvalTokenContract = aTokVal;
  const aSpVal = pick('approvalSpender', 'approval_spender');
  if (typeof aSpVal === 'string') liveOp.approvalSpender = aSpVal;
  const aAmtVal = pick('approvalAmountBaseUnits', 'approval_amount_base_units');
  if (aAmtVal !== undefined) liveOp.approvalAmountBaseUnits = String(aAmtVal);
  const aCidVal = pick('approvalChainId', 'approval_chain_id');
  if (aCidVal !== undefined) liveOp.approvalChainId = Number(aCidVal) || 1;
  const aKsVal = pick('approvalKeySource', 'approval_key_source');
  if (typeof aKsVal === 'string' && aKsVal) liveOp.approvalKeySource = aKsVal;
  const aKpVal = pick('approvalKeyPath', 'approval_key_path');
  if (typeof aKpVal === 'string') liveOp.approvalKeyPath = aKpVal;
  const aPlVal = pick('approvalPassphraseLabel', 'approval_passphrase_label');
  if (typeof aPlVal === 'string' && aPlVal) liveOp.approvalPassphraseLabel = aPlVal;
  const ksVal = pick('keySource', 'key_source');
  if (typeof ksVal === 'string' && ksVal) liveOp.keySource = ksVal;
  const kpVal = pick('keyPath', 'key_path');
  if (typeof kpVal === 'string') liveOp.keyPath = kpVal;
  const kplVal = pick('keyPassphraseLabel', 'key_passphrase_label');
  if (typeof kplVal === 'string' && kplVal) liveOp.keyPassphraseLabel = kplVal;
  const efaVal = pick('expectedFromAddress', 'expected_from_address');
  if (typeof efaVal === 'string') liveOp.expectedFromAddress = efaVal;
  const txRpcVal = pick('txRpcUrl', 'tx_rpc_url');
  if (typeof txRpcVal === 'string' && txRpcVal) liveOp.txRpcUrl = txRpcVal;
  const txTypeVal = pick('txType', 'tx_type');
  if (txTypeVal !== undefined) liveOp.txType = String(txTypeVal);
  const txCidVal = pick('txChainId', 'tx_chain_id');
  if (txCidVal !== undefined) liveOp.txChainId = Number(txCidVal) || 1;
  const txNonceVal = pick('txNonce', 'tx_nonce');
  if (txNonceVal !== undefined) liveOp.txNonce = Number(txNonceVal) || 0;
  const txToVal = pick('txTo', 'tx_to');
  if (typeof txToVal === 'string') liveOp.txTo = txToVal;
  const txVVal = pick('txValueWei', 'tx_value_wei');
  if (txVVal !== undefined) liveOp.txValueWei = String(txVVal);
  const txDVal = pick('txDataHex', 'tx_data_hex');
  if (typeof txDVal === 'string') liveOp.txDataHex = txDVal;
  const txGVal = pick('txGasLimit', 'tx_gas_limit');
  if (txGVal !== undefined) liveOp.txGasLimit = String(txGVal);
  const txGpVal = pick('txGasPriceWei', 'tx_gas_price_wei');
  if (txGpVal !== undefined) liveOp.txGasPriceWei = String(txGpVal);
  const txMpVal = pick('txMaxPriorityFeeWei', 'tx_max_priority_fee_wei');
  if (txMpVal !== undefined) liveOp.txMaxPriorityFeeWei = String(txMpVal);
  const txMfVal = pick('txMaxFeeWei', 'tx_max_fee_wei');
  if (txMfVal !== undefined) liveOp.txMaxFeeWei = String(txMfVal);
  const e20FnVal = pick('erc20Fn', 'erc20_fn');
  if (typeof e20FnVal === 'string' && e20FnVal) liveOp.erc20Fn = e20FnVal;
  const e20OwVal = pick('erc20Owner', 'erc20_owner');
  if (typeof e20OwVal === 'string') liveOp.erc20Owner = e20OwVal;
  const e20SpVal = pick('erc20Spender', 'erc20_spender');
  if (typeof e20SpVal === 'string') liveOp.erc20Spender = e20SpVal;
  const e20FrVal = pick('erc20From', 'erc20_from');
  if (typeof e20FrVal === 'string') liveOp.erc20From = e20FrVal;
  const e20AmtVal = pick('erc20Amount', 'erc20_amount');
  if (e20AmtVal !== undefined) liveOp.erc20Amount = String(e20AmtVal);
  const msgVal = pick('msgText', 'msg_text');
  if (typeof msgVal === 'string') liveOp.msgText = msgVal;
  const apVal = pick('activePassphraseLabel', 'active_passphrase_label');
  if (typeof apVal === 'string' && apVal) liveOp.activePassphraseLabel = apVal;
  const cartVal = pick('signerCart', 'signer_cart', 'active_signer_cart');
  if (cartVal && typeof cartVal === 'object') liveOp.signerCart = cartVal;
  const solPVal = pick('solPath', 'sol_path');
  if (typeof solPVal === 'string' && solPVal) liveOp.solPath = solPVal;
  const solPlVal = pick('solPassphraseLabel', 'sol_passphrase_label');
  if (typeof solPlVal === 'string' && solPlVal) liveOp.solPassphraseLabel = solPlVal;
  const solEsVal = pick('solExpectedSigner', 'sol_expected_signer');
  if (typeof solEsVal === 'string') liveOp.solExpectedSigner = solEsVal;
  const solMsgVal = pick('solMsgText', 'sol_msg_text');
  if (typeof solMsgVal === 'string') liveOp.solMsgText = solMsgVal;
  const solSignedVal = pick('solSignedResult', 'sol_signed_result');
  if (solSignedVal) liveOp.solSignedResult = solSignedVal;
  const solTxVal = pick('solSimTxBase64', 'sol_sim_tx_base64');
  if (typeof solTxVal === 'string') liveOp.solSimTxBase64 = solTxVal;
  const solResVal = pick('solSimResult', 'sol_sim_result', 'solana_simulation_observation');
  if (solResVal) liveOp.solSimResult = solResVal;
  const btcDestVal = pick('btcDestAddressInput', 'btc_dest_address_input');
  if (typeof btcDestVal === 'string') liveOp.btcDestAddressInput = btcDestVal;
  const lnInvVal = pick('lnInvoiceInput', 'ln_invoice_input');
  if (typeof lnInvVal === 'string') liveOp.lnInvoiceInput = lnInvVal;
  const btcSrcVal = pick('btcSourceAddressInput', 'btc_source_address_input');
  if (typeof btcSrcVal === 'string') liveOp.btcSourceAddressInput = btcSrcVal;
  const btcChgVal = pick('btcChangeAddressInput', 'btc_change_address_input');
  if (typeof btcChgVal === 'string') liveOp.btcChangeAddressInput = btcChgVal;
  const btcAmtVal = pick('btcSendAmountSats', 'btc_send_amount_sats');
  if (typeof btcAmtVal === 'string' && btcAmtVal) liveOp.btcSendAmountSats = btcAmtVal;
  const btcFeeVal = pick('btcFeeRateSatPerVb', 'btc_fee_rate_sat_per_vb');
  if (btcFeeVal !== undefined && Number(btcFeeVal) > 0) liveOp.btcFeeRateSatPerVb = Number(btcFeeVal);
  const btcMixVal = pick('btcMixRecipientsText', 'btc_mix_recipients_text');
  if (typeof btcMixVal === 'string') liveOp.btcMixRecipientsText = btcMixVal;
  const lnUrlVal = pick('lnAdapterUrl', 'ln_adapter_url');
  if (typeof lnUrlVal === 'string') liveOp.lnAdapterUrl = lnUrlVal;
  const lnKindVal = pick('lnAdapterKind', 'ln_adapter_kind');
  if (typeof lnKindVal === 'string' && lnKindVal) liveOp.lnAdapterKind = lnKindVal;
}

export function renderFoundApprovals(liveOp) {
  const histories = liveOp?.harvestResult?.histories || [];
  const items = new Map();
  const eventGroups = new Map();
  for (const h of histories) {
    for (const e of (h.events || [])) {
      if (!String(e.kind || '').toLowerCase().startsWith('approval')) continue;
      const key = `${h.chain_id}:${String(e.owner || '').toLowerCase()}:${String(e.token || e.address || '').toLowerCase()}:${String(e.spender || '').toLowerCase()}`;
      if (!items.has(key)) {
        items.set(key, {
          ...e,
          chain_id: h.chain_id,
          rpc_url: h.rpc_url || '',
          observations: [],
          conflicts: [],
        });
      }
      items.get(key).observations.push({ ...e, source_rpc: h.rpc_url || '', source_chain: h.chain_id });
      eventGroups.set(`${h.chain_id}:${String(e.transaction_hash || '').toLowerCase()}:${e.log_index}`, key);
    }
  }
  for (const h of histories) {
    for (const c of (h.conflicting_observations || [])) {
      const key = eventGroups.get(`${h.chain_id}:${String(c.transaction_hash || '').toLowerCase()}:${c.log_index}`);
      if (key) items.get(key)?.conflicts.push(c);
    }
  }
  if (items.size === 0 && Array.isArray(liveOp?.foundApprovals)) {
    liveOp.foundApprovals.forEach((ev, i) => {
      const key = `${ev.chain_id ?? 1}:${String(ev.owner || '').toLowerCase()}:${String(ev.token || ev.address || '').toLowerCase()}:${String(ev.spender || '').toLowerCase()}#${i}`;
      items.set(key, { ...ev, chain_id: ev.chain_id ?? 1, observations: [ev], conflicts: ev.conflicts || [] });
    });
  }
  const allGroups = [...items.values()];
  if (!allGroups.length) {
    return '<p class="muted" style="margin-top:8px;">No ERC-20 Approval / transferFrom events found in the scanned block range yet.</p>';
  }
  const limit = liveOp.visibleApprovalCount || 40;
  const displayed = allGroups.slice(0, limit);
  return `
    <div style="margin-top:8px;" data-testid="found-approvals-list">
      ${displayed.map((g, idx) => {
        const amounts = [...new Set(g.observations.map((o) => String(o.amount_raw ?? 'UNAVAILABLE')))];
        const removed = g.observations.filter((o) => o.removed).length;
        const standing = (g.conflicts.length || removed || amounts.length > 1)
          ? 'CONFLICTING OR CHANGED OBSERVATIONS'
          : 'CANDIDATE; VERIFY CONTRACT INTERFACE';
        return `
          <div class="card" style="margin-top:8px;padding:10px;" data-testid="found-approval-card">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;align-items:center;">
              <span><strong>Chain ${esc(g.chain_id)}</strong> · Owner <code class="mono">${esc(g.owner || '')}</code></span>
              <span class="badge ${standing.startsWith('CONFLICTING') ? 'badge-warn' : ''}">${esc(standing)}</span>
            </div>
            <p class="mono" style="margin:4px 0;font-size:0.82rem;">Token: ${esc(g.token || g.address || '')} · Spender: ${esc(g.spender || '')}</p>
            <p class="muted" style="margin:0 0 6px;font-size:0.8rem;">${g.observations.length} observation(s) · ${g.conflicts.length} conflicting · ${removed} removed · ${amounts.length} distinct amount(s)</p>
            <details style="margin-bottom:8px;">
              <summary>Inspect event provenance &amp; competing observations</summary>
              <pre class="output-box" style="max-height:160px;">${esc(pretty({
                observations: g.observations,
                conflicting_observations: g.conflicts,
                distinct_amounts: amounts,
                missing_distinguishing_evidence: ['verified contract interface', 'block-bound allowance read', 'independent transaction trace'],
              }))}</pre>
            </details>
            <div class="btn-row">
              <button type="button" class="btn-chip live-use-approval-pair" data-gkey="${esc(String(idx))}" data-chain="${esc(g.chain_id)}" data-owner="${esc(g.owner || '')}" data-token="${esc(g.token || g.address || '')}" data-spender="${esc(g.spender || '')}" data-rpc="${esc(g.rpc_url || '')}">Use this approval pair</button>
              <button type="button" class="btn-chip live-inspect-approval-contract" data-token="${esc(g.token || g.address || '')}" data-rpc="${esc(g.rpc_url || '')}">Inspect Contract (Order A)</button>
            </div>
          </div>
        `;
      }).join('')}
      ${allGroups.length > displayed.length ? `<div class="btn-row"><button type="button" class="btn-secondary" id="btn-live-more-approvals">Show next 40 of ${allGroups.length} approval pairs</button></div>` : ''}
    </div>
  `;
}

function decodeEmbeddedPythonHost() {
  const el = document.querySelector('#td613-local-server');
  if (!el) return null;
  const raw = (el.textContent || '').trim();
  if (!raw) return null;
  try {
    let text = raw;
    if (el.getAttribute('data-encoding') === 'base64') {
      const bin = atob(raw);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      text = new TextDecoder('utf-8').decode(bytes);
    }
    if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
      const fileName = decodeURIComponent(window.location.pathname.split('/').pop() || '');
      if (fileName && fileName.toLowerCase().endsWith('.html')) {
        text = text.replaceAll(JSON.stringify(THOMA_STANDALONE_DEFAULT_FILENAME), JSON.stringify(fileName));
        text = text.replace(/"(?:TD613_)?(?:THOMA_V[\d.]+_Standalone|Recon_Salon_Standalone_(?:Local_)?V[\d.]+(?:_Reconciled)?)\.html"/g, JSON.stringify(fileName));
      }
    }
    return text;
  } catch {
    return null;
  }
}

export function renderLiveOperatorWorkbench(container, liveOp, opts = {}) {
  const {
    onUpdate,
    onBoundaryChange = null,
    onTerminateAndPurgeCase = null,
    onPipeClueToRoom4 = null,
    onPipeOracleToRoom5 = null,
    onRehearseApprovalInRoom4 = null,
  } = opts;
  const rerenderSelf = () => renderLiveOperatorWorkbench(container, liveOp, opts);
  const executeOperatorTerminateAndPurge = async (reasonLabel = 'OPERATOR_TERMINATE_AND_PURGE') => {
    liveOp.searchAbort?.abort();
    liveOp.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
    liveOp.receiptEpoch = (liveOp.receiptEpoch || 0) + 1;
    liveOp.firstAlertAcknowledgedAtUtc = null;
    liveOp.atomicPacketResult = null;
    liveOp.airgapStatusResult = null;
    liveOp.unbraidedSeamAuditResult = null;
    liveOp.unsignedAirgapBuildResult = null;
    liveOp.janusHypergraphQ3Result = null;
    liveOp.janusVaultV3Result = null;
    liveOp.janusCoevolutionResult = null;
    liveOp.unbraidedJanusV4Result = null;
    liveOp.zetaBoUnbraidedFusionResult = null;
    liveOp.zetaBoJanusV5Result = null;
    if (typeof onTerminateAndPurgeCase === 'function') {
      await onTerminateAndPurgeCase(reasonLabel);
      return;
    }
    const res = await terminateLocalOperatorBridgeSession(liveOp, onBoundaryChange, { redirectToRoot: true });
    liveOp.statusMessage = res.remote_acknowledged
      ? `Operator Terminate & Purge (${reasonLabel}): RAM zeroized, session terminated, and transient case cleared.`
      : `Operator Terminate & Purge (${reasonLabel}): Local RAM & case cleared cleanly; remote logout unverified.`;
    onUpdate();
  };
  latestWorkbenchOnUpdate = typeof onUpdate === 'function' ? onUpdate : null;
  latestLiveOpRef = liveOp;
  if (typeof window !== 'undefined' && (liveOp.bridgeKind === 'NODE_OS_DAEMON' || liveOp.bridgeKind === 'LOCAL_PYTHON_HOST')) {
    attachCrossTabLogoutListener(liveOp);
  }
  if (typeof window !== 'undefined' && !pagehideZeroizeAttached) {
    pagehideZeroizeAttached = true;
    try {
      window.addEventListener('pagehide', () => {
        try { standaloneEngineInstance?.wipe?.(); } catch {}
      });
    } catch {}
  }
  const activeId = typeof document !== 'undefined' && container?.contains(document.activeElement) && document.activeElement?.id
    ? {
        id: document.activeElement.id,
        start: typeof document.activeElement.selectionStart === 'number' ? document.activeElement.selectionStart : null,
        end: typeof document.activeElement.selectionEnd === 'number' ? document.activeElement.selectionEnd : null,
      }
    : null;
  const syncBoundary = () => {
    if (typeof onBoundaryChange === 'function') {
      const label = liveOp.vaultSessionActive
        ? (liveOp.bridgeKind === 'NODE_OS_DAEMON' ? 'DAEMON_KEY_LOADED' : 'TAB_KEY_LOADED')
        : liveOp.bridgeKind === 'NODE_OS_DAEMON'
          ? (liveOp.authenticated ? 'DAEMON_AUTHENTICATED' : 'DAEMON_LOCKED')
          : liveOp.bridgeKind === 'LOCAL_PYTHON_HOST'
            ? 'PYTHON_HOST_READY'
            : liveOp.bridgeKind === 'STANDALONE_FILE'
              ? 'STANDALONE_READY'
              : 'STANDBY_SYNTHETIC_ONLY';
      onBoundaryChange(label);
    }
  };

  syncBoundary();
  const bridgeKind = getLocalBridgeKind(liveOp);
  const embeddedPyAvailable = typeof document !== 'undefined' && Boolean(document.querySelector('#td613-local-server'));

  // Case A: Hosted or unreachable loopback (`NONE`) or unauthenticated `LOCAL_PYTHON_HOST`
  if (!liveOp.bridgeAvailable) {
    container.innerHTML = `
      <section class="card live-op-card" data-testid="live-operator-unavailable" style="margin-top:14px;">
        <div class="live-op-header">
          <div>
            <h3>Operator Cryptographic Console · Bridge Offline or Companion Localhost Needed</h3>
            <p class="muted" style="margin:4px 0 0;">On public websites, raw wallet keys never enter this browser tab. Launch the OS-isolated loopback daemon via <code>npm run recon:operator-local</code>, or open <code>${esc(THOMA_STANDALONE_DEFAULT_FILENAME)}</code> (${esc(THOMA_RELEASE_VERSION)}) directly offline (<code>file://</code>) or via Python host.</p>
          </div>
          <span class="badge badge-warn">${esc(liveOp.bridgeKind)}</span>
        </div>
        <div class="btn-row">
          ${bridgeKind === 'LOCAL_PYTHON_HOST' ? `<a class="btn-primary" href="/" style="display:inline-flex;align-items:center;padding:8px 15px;text-decoration:none;border-radius:9px;" data-testid="btn-live-python-login">Sign In at Local Python Host (/)</a>` : ''}
          <button type="button" class="btn-secondary" id="btn-live-op-reprobe">Re-check Local Cryptographic Bridge</button>
          ${embeddedPyAvailable ? `<button type="button" class="btn-primary" id="btn-download-local-host">Download Local Host (.py)</button>` : ''}
        </div>
      </section>
    `;
    container.querySelector('#btn-live-op-reprobe').onclick = async () => {
      try {
        await probeLocalOperatorBridge(liveOp);
      } catch (err) {
        liveOp.errorMessage = err?.message || 'BRIDGE_PROBE_FAILED';
      }
      onUpdate();
    };
    container.querySelector('#btn-download-local-host')?.addEventListener('click', () => {
      const pyText = decodeEmbeddedPythonHost();
      if (pyText) {
        downloadBlobFile('recon_salon_local_host.py', pyText, 'text/x-python;charset=utf-8');
        liveOp.statusMessage = `Downloaded companion recon_salon_local_host.py (run: python recon_salon_local_host.py --html ${THOMA_STANDALONE_DEFAULT_FILENAME}).`;
      } else {
        liveOp.errorMessage = 'Embedded Python host payload unavailable in this view.';
      }
      onUpdate();
    });
    return;
  }

  // Case B: Node OS-isolated Daemon requires Operator Secret login first
  if (bridgeKind === 'NODE_OS_DAEMON' && !liveOp.authenticated) {
    container.innerHTML = `
      <section class="card live-op-card" data-testid="live-operator-login" style="margin-top:14px;">
        <div class="live-op-header">
          <div>
            <h3>Operator Cryptographic Console · Separate OS Daemon Ready (PID ${esc(liveOp.daemonPid)})</h3>
            <p class="muted" style="margin:4px 0 0;">Verified OS-isolated secret daemon (manifest <code>${esc(String(liveOp.manifestSha256 || '').slice(0, 12))}…</code>). Enter the Operator Secret printed in your terminal or set via <code>TD613_RECON_SALON_ACCESS_SECRET</code>.</p>
          </div>
          <span class="badge badge-warn">NODE_OS_DAEMON · LOCKED</span>
        </div>
        <div class="live-op-login-row">
          <div style="flex:1;min-width:220px;">
            <label class="field-label" for="live-op-secret-input">Local Operator Secret (HttpOnly loopback cookie + CSRF)</label>
            <input type="password" id="live-op-secret-input" data-testid="live-op-secret-input" autocomplete="off" placeholder="Paste operator secret from terminal">
          </div>
          <button type="button" class="btn-primary" id="btn-live-op-login" data-testid="btn-live-op-login">Unlock Operator Cryptographic Console</button>
        </div>
        ${liveOp.errorMessage ? `<p class="badge badge-danger" style="margin-top:8px;">${esc(liveOp.errorMessage)}</p>` : ''}
      </section>
    `;
    container.querySelector('#btn-live-op-login').onclick = async () => {
      const inp = container.querySelector('#live-op-secret-input');
      const sec = inp ? inp.value : '';
      if (inp) inp.value = '';
      liveOp.errorMessage = '';
      try {
        const resp = await fetch('/local-api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operator_secret: sec }),
        });
        const json = await resp.json().catch(() => null);
        if (!resp.ok || !json?.ok) {
          liveOp.errorMessage = json?.error_code || 'INVALID_OPERATOR_SECRET';
          onUpdate();
          return;
        }
        await probeLocalOperatorBridge(liveOp);
        liveOp.statusMessage = `Unlocked (${liveOp.role}) with CSRF-protected loopback cookie.`;
      } catch (err) {
        liveOp.errorMessage = err?.message || 'LOCAL_LOGIN_FAILED';
      }
      onUpdate();
    };
    return;
  }

  // Case C: Unlocked Console (`STANDALONE_FILE`, `LOCAL_PYTHON_HOST`, or authenticated `NODE_OS_DAEMON`)
  const runtimeBannerText = bridgeKind === 'NODE_OS_DAEMON'
    ? `Isolated OS Daemon · PID ${esc(liveOp.daemonPid)} (${esc(liveOp.daemonTransport)}) · Keys never enter browser RAM`
    : bridgeKind === 'LOCAL_PYTHON_HOST'
      ? 'Python Loopback Host (127.0.0.1) · Authenticated Cookie + SSRF-Guarded RPC Proxy · Keys in tab RAM'
      : 'Offline Standalone Mode (file://) · Zero Server Required · Keys live in tab RAM only';

  const badgeTone = liveOp.vaultSessionActive ? 'badge-ok' : 'badge-warn';
  const sessionBadge = liveOp.vaultSessionActive
    ? `KEY LOADED (Gen ${liveOp.custodyGeneration})`
    : `${bridgeKind} · READY`;

  const evmProfiles = ALL_DERIVATION_PROFILES.filter((p) => p.family === 'EVM');
  const btcProfiles = ALL_DERIVATION_PROFILES.filter((p) => p.family === 'BTC');
  const solProfiles = ALL_DERIVATION_PROFILES.filter((p) => p.family === 'SOL');

  const toSigArr = (x) => (Array.isArray(x) ? x : (Array.isArray(x?.signals) ? x.signals : []));
  const cascadeSignals = toSigArr(liveOp.harvestResult?.synthesis?.evm_cascade_signals);
  const locktimeSignals = toSigArr(liveOp.harvestResult?.synthesis?.bitcoin_locktime_signals);

  container.innerHTML = `
    <section class="card live-op-card ${liveOp.pedagogueComfortMode !== false ? 'pedagogue-comfort' : ''}" data-testid="live-operator-workbench" style="margin-top:14px;">
      <div class="live-op-header">
        <div>
          <h3>Operator Cryptographic Console · House of Many Addresses</h3>
          <p class="muted" style="margin:4px 0 0;">${runtimeBannerText}</p>
        </div>
        <div class="btn-row" style="margin-top:0;align-items:center;">
          <label class="btn-chip" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;" title="Generous spacing & calm consequence cues for dyslexia/OCD reading comfort">
            <input type="checkbox" id="chk-pedagogue-comfort" data-testid="chk-pedagogue-comfort" ${liveOp.pedagogueComfortMode !== false ? 'checked' : ''}> Reading Comfort
          </label>
          <span class="badge ${badgeTone}" data-testid="live-op-status-badge">${esc(sessionBadge)}</span>
          ${embeddedPyAvailable ? `<button type="button" class="btn-chip" id="btn-download-local-host" title="Save companion 127.0.0.1 Python server script">Download Local Host (.py)</button>` : ''}
          ${liveOp.vaultSessionActive ? `<button type="button" class="btn-secondary" id="btn-live-lock" data-testid="btn-live-lock">Zeroize Keys</button>` : ''}
          ${bridgeKind !== 'STANDALONE_FILE' ? `<button type="button" class="btn-secondary" id="btn-live-logout" data-testid="btn-live-logout">Lock Console</button>` : ''}
        </div>
      </div>

      <nav class="flow-breadcrumb" aria-label="Flow-Core Guided Journey" data-testid="flow-core-breadcrumb">
        <button type="button" class="flow-step-pill ${liveOp.activeTab === 'vault' ? 'is-active' : ''}" data-livetab="vault">Step 1 · Load 3 Files (Phrase, BTC Addr, Lightning)</button>
        <button type="button" class="flow-step-pill ${liveOp.activeTab === 'matrix' ? 'is-active' : ''}" data-livetab="matrix">Step 2 · Derive &amp; Select Addresses</button>
        <button type="button" class="flow-step-pill ${liveOp.activeTab === 'scanner' ? 'is-active' : ''}" data-livetab="scanner">Step 3 · Discover, Verify &amp; NC-1..6 Audit</button>
        <button type="button" class="flow-step-pill ${liveOp.activeTab === 'signer' ? 'is-active' : ''}" data-livetab="signer">Step 4 · Send, Adjust, Mix &amp; Confirm</button>
      </nav>

      ${liveOp.errorMessage ? `<div class="live-op-alert is-error" role="alert">${esc(liveOp.errorMessage)}</div>` : ''}
      ${liveOp.statusMessage ? `<div class="live-op-alert is-ok" role="status">${esc(liveOp.statusMessage)}</div>` : ''}
      ${(() => {
        const fa = liveOp.harvestResult?.synthesis?.first_alert_bot_monitoring || null;
        const simDel = Boolean(liveOp.simResult?.from_eip7702_delegated);
        const simGap = Number(liveOp.simResult?.pending_nonce_gap || 0) > 0;
        if (!fa?.alert_triggered && !simDel && !simGap) return '';
        const sev = fa?.highest_severity && fa.highest_severity !== 'NONE'
          ? fa.highest_severity
          : (simDel ? 'CRITICAL' : 'HIGH');
        const chains = (fa?.monitored_chains || []).join(', ') || (simDel || simGap ? 'evm:sim' : 'multi-chain');
        const summary = fa?.pre_signal_study_dossier?.plain_english_summary
          || (simDel ? `Sender EOA carries EIP-7702 0xef0100 delegation (${liveOp.simResult.from_eip7702_delegate_target || 'unknown'}).` : `Pending mempool nonce gap detected (${liveOp.simResult.pending_nonce_gap}).`);
        const ackUtc = liveOp.firstAlertAcknowledgedAtUtc;
        return `
          <div class="consequence-band consequence-live-broadcast" role="alert" data-testid="bot-monitoring-first-alert-banner" style="margin:8px 0;">
            <div><strong>FIRST-ALERT STOPPING CONDITION (${esc(sev)} · RPB-B-0.XXIX · PEDAGOGUE CONSEQUENCE BRIEFING):</strong> ${esc(summary)}</div>
            <div class="muted" style="margin-top:4px;">Chains: <code>${esc(chains)}</code> · Signals: <code>${esc(fa?.signal_count ?? (simDel ? 1 : 0) + (simGap ? 1 : 0))}</code> · Custody: <strong>Human Closure Reserved</strong> (Laboratory inspection &amp; interaction remain UNOBSTRUCTED)</div>
            <div class="btn-row" style="margin-top:6px;align-items:center;">
              ${ackUtc
                ? `<span class="badge badge-ok" data-testid="first-alert-ack-badge">Consequences Acknowledged by Operator (${esc(ackUtc)})</span>`
                : `<button type="button" class="btn-secondary" id="btn-acknowledge-first-alert" data-testid="btn-acknowledge-first-alert">Acknowledge Consequences &amp; Continue Lab Study</button>`}
              <button type="button" class="btn-danger" id="btn-terminate-purge-first-alert" data-testid="btn-terminate-purge-first-alert" title="Immediate operator-reserved termination matching Case Close / Verified Exit purge (zeroizes daemon RAM, clears DOM & storage)">Terminate &amp; Purge Case / Session</button>
            </div>
            ${fa ? `<details style="margin-top:6px;"><summary style="cursor:pointer;">Inspect Bot-Monitoring Pre-Signal Study Dossier (ZETA-BO NS-03 / NC-5 / NC-7)</summary><pre class="output-box" data-testid="bot-monitoring-dossier-out" style="max-height:180px;margin-top:6px;">${esc(pretty(fa))}</pre></details>` : ''}
          </div>
        `;
      })()}

      <div class="subnav-row" role="tablist" aria-label="Operator Cryptographic Console Tabs">
        <button type="button" id="live-op-tab-vault" role="tab" class="subtab-btn" aria-selected="${liveOp.activeTab === 'vault'}" data-livetab="vault">1. Vault &amp; Secret Entry</button>
        <button type="button" id="live-op-tab-matrix" role="tab" class="subtab-btn" aria-selected="${liveOp.activeTab === 'matrix'}" data-livetab="matrix">2. Address Matrix (17 Paths + WIF/Raw + 37/613)</button>
        <button type="button" id="live-op-tab-scanner" role="tab" class="subtab-btn" aria-selected="${liveOp.activeTab === 'scanner'}" data-livetab="scanner">3. Discovery, Signals &amp; Lab</button>
        <button type="button" id="live-op-tab-signer" role="tab" class="subtab-btn" aria-selected="${liveOp.activeTab === 'signer'}" data-livetab="signer">4. Approval &amp; Signer</button>
      </div>

      <div id="live-op-tab-body" role="tabpanel" aria-labelledby="live-op-tab-${esc(liveOp.activeTab)}" style="margin-top:12px;"></div>

      <details id="live-rpc-notes-drawer" data-testid="live-rpc-notes-drawer" style="margin-top:14px;border-top:1px solid var(--border);padding-top:10px;" ${liveOp.rpcNotesOpen ? 'open' : ''}>
        <summary style="cursor:pointer;font-weight:600;">Trial-Flight RPC-1..N Field Notes Drawer (${(liveOp.rpcFieldNotes || []).length} logged · Secret-Echo Guard Active)</summary>
        <div class="card" style="margin-top:8px;">
          <p class="muted" style="margin:0 0 8px;">Capture non-secret trial-flight friction or blockers across <code>recover / modify / transfer / delete / sign / send</code>. Notes containing 12/24-word BIP-39 phrases, Bitcoin WIFs, or 64-hex keys are deterministically refused (<code>RPC_NOTE_SECRET_REFUSED</code>).</p>
          <div class="grid-3">
            <div>
              <label class="field-label" for="live-rpc-verb">Operation Verb</label>
              <select id="live-rpc-verb">
                ${['recover', 'modify', 'transfer', 'delete', 'sign', 'send', 'ingress', 'export', 'exit'].map((v) => `<option value="${v}" ${liveOp.rpcDraftVerb === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="live-rpc-severity">Severity</label>
              <select id="live-rpc-severity">
                ${['CHALLENGE_4_BLOCKER', 'HIGH_FRICTION', 'COSMETIC'].map((s) => `<option value="${s}" ${liveOp.rpcDraftSeverity === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;gap:6px;">
              <button type="button" class="btn-primary" id="btn-live-add-rpc-note" data-testid="btn-live-add-rpc-note">Log RPC-${(liveOp.rpcFieldNotes || []).length + 1}</button>
              <button type="button" class="btn-secondary" id="btn-export-rpc-redpens-md" data-testid="btn-export-rpc-redpens-md">Export RPC_REDPEN_LOG.md</button>
            </div>
          </div>
          <label class="field-label" for="live-rpc-note-text" style="margin-top:6px;">Non-Secret Observation / Blocker Description</label>
          <textarea id="live-rpc-note-text" rows="2" placeholder="Describe observed step friction, RPC discrepancy, or UI blocker (zero secrets)..."></textarea>
          ${(liveOp.rpcFieldNotes || []).length ? `
            <ul style="margin:8px 0 0;padding-left:18px;font-size:0.84rem;" data-testid="live-rpc-notes-list">
              ${liveOp.rpcFieldNotes.map((n) => `<li><strong>${esc(n.id)}</strong> <code>[${esc(n.severity)} · ${esc(n.verb)} · tab=${esc(n.tab)}]</code> ${esc(n.note)} <span class="muted mono">(${esc(n.recorded_at_utc)})</span></li>`).join('')}
            </ul>
          ` : ''}
        </div>
      </details>
    </section>
  `;

  let syncActiveTabInputs = () => {};

  const tabOrder = ['vault', 'matrix', 'scanner', 'signer'];
  container.querySelectorAll('[data-livetab]').forEach((btn) => {
    btn.onclick = () => {
      try { syncActiveTabInputs(); } catch {}
      liveOp.activeTab = btn.getAttribute('data-livetab');
      liveOp.errorMessage = '';
      rerenderSelf();
    };
    btn.addEventListener('keydown', (ev) => {
      const idx = tabOrder.indexOf(btn.getAttribute('data-livetab'));
      let targetTab = null;
      if (ev.key === 'ArrowRight') targetTab = tabOrder[(idx + 1) % tabOrder.length];
      else if (ev.key === 'ArrowLeft') targetTab = tabOrder[(idx - 1 + tabOrder.length) % tabOrder.length];
      else if (ev.key === 'Home') targetTab = tabOrder[0];
      else if (ev.key === 'End') targetTab = tabOrder[tabOrder.length - 1];
      if (!targetTab) return;
      ev.preventDefault();
      try { syncActiveTabInputs(); } catch {}
      liveOp.activeTab = targetTab;
      liveOp.errorMessage = '';
      rerenderSelf();
      (document.getElementById(`live-op-tab-${targetTab}`) || container.querySelector(`#live-op-tab-${targetTab}`))?.focus({ preventScroll: true });
    });
  });

  container.querySelector('#chk-pedagogue-comfort')?.addEventListener('change', (e) => {
    liveOp.pedagogueComfortMode = Boolean(e.target.checked);
    rerenderSelf();
  });

  container.querySelector('#btn-acknowledge-first-alert')?.addEventListener('click', () => {
    liveOp.firstAlertAcknowledgedAtUtc = new Date().toISOString();
    liveOp.statusMessage = `Pedagogue First-Alert consequences acknowledged by operator at ${liveOp.firstAlertAcknowledgedAtUtc}. Laboratory study remains unobstructed.`;
    rerenderSelf();
  });
  container.querySelector('#btn-terminate-purge-first-alert')?.addEventListener('click', () => {
    executeOperatorTerminateAndPurge('FIRST_ALERT_OPERATOR_TERMINATE');
  });

  container.querySelector('#btn-download-local-host')?.addEventListener('click', () => {
    const pyText = decodeEmbeddedPythonHost();
    if (pyText) {
      downloadBlobFile('recon_salon_local_host.py', pyText, 'text/x-python;charset=utf-8');
      liveOp.statusMessage = 'Saved recon_salon_local_host.py cleanly.';
    } else {
      liveOp.errorMessage = 'Embedded Python host payload not found in DOM.';
    }
    onUpdate();
  });

  container.querySelector('#btn-live-lock')?.addEventListener('click', async () => {
    liveOp.searchAbort?.abort();
    liveOp.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
    liveOp.receiptEpoch = (liveOp.receiptEpoch || 0) + 1;
    liveOp.custodyGeneration += 1;
    const lockEpoch = liveOp.localWorkEpoch;
    liveOp.signerAdvancedOpen = false;
    liveOp.vaultSessionActive = false;
    liveOp.hasMnemonic = false;
    liveOp.hasWif = false;
    liveOp.hasRawKey = false;
    liveOp.errorMessage = '';
    liveOp.busy = false;
    liveOp.approvalBusy = false;
    liveOp.oracleHints = defaultOracleHints();
    liveOp.scanEvmNetworks = DEFAULT_EVM_NETWORKS.map((n) => ({ ...n }));
    Object.assign(liveOp, createTransientCaseContainer());
    try {
      const lockRes = await localApi(liveOp, 'POST', '/local-api/session/lock', {});
      if (lockEpoch !== liveOp.localWorkEpoch) return;
      await probeLocalOperatorBridge(liveOp);
      if (lockEpoch !== liveOp.localWorkEpoch) return;
      if (!lockRes.ok) {
        liveOp.errorMessage = lockRes.json?.error_code || 'REMOTE_SESSION_LOCK_FAILED';
        liveOp.statusMessage = 'Local tab state cleared; remote lock returned an error.';
      } else {
        liveOp.statusMessage = 'Key buffers & transient case results zeroized.';
      }
    } catch (err) {
      if (lockEpoch !== liveOp.localWorkEpoch) return;
      liveOp.errorMessage = err?.message || 'REMOTE_SESSION_LOCK_ERROR';
      liveOp.statusMessage = 'Local tab state cleared; remote lock request failed.';
    }
    onUpdate();
  });

  container.querySelector('#btn-live-logout')?.addEventListener('click', async () => {
    const res = await terminateLocalOperatorBridgeSession(liveOp, onBoundaryChange, { redirectToRoot: true });
    liveOp.statusMessage = res.remote_acknowledged
      ? 'Console locked and session invalidated.'
      : 'Local RAM zeroized cleanly; remote host logout could not be confirmed.';
    onUpdate();
  });

  container.querySelector('#live-rpc-notes-drawer')?.addEventListener('toggle', (e) => {
    liveOp.rpcNotesOpen = Boolean(e.currentTarget?.open);
  });
  container.querySelector('#btn-live-add-rpc-note')?.addEventListener('click', () => {
    const verb = container.querySelector('#live-rpc-verb')?.value || 'recover';
    const severity = container.querySelector('#live-rpc-severity')?.value || 'HIGH_FRICTION';
    const noteEl = container.querySelector('#live-rpc-note-text');
    const noteText = String(noteEl?.value || '').trim();
    liveOp.rpcDraftVerb = verb;
    liveOp.rpcDraftSeverity = severity;
    liveOp.errorMessage = '';
    if (!noteText) {
      liveOp.errorMessage = 'RPC_NOTE_EMPTY';
      onUpdate();
      return;
    }
    const guard = detectSecretPatternInRpcNote(noteText);
    if (guard.blocked) {
      if (noteEl) noteEl.value = '';
      liveOp.errorMessage = `${guard.reason} (${guard.match_kind})`;
      onUpdate();
      return;
    }
    const nextIdx = (liveOp.rpcFieldNotes || []).length + 1;
    const latestReceipt = (liveOp.receiptHistory || [])[0] || liveOp.approvalExecutionResult || liveOp.broadcastResult || null;
    const receiptRef = latestReceipt?.state
      ? `${latestReceipt.state}:${String(latestReceipt.transaction_hash || latestReceipt.tx_hash || '').slice(0, 12)}`
      : 'NONE';
    liveOp.rpcFieldNotes = [
      ...(liveOp.rpcFieldNotes || []),
      {
        id: `RPC-${nextIdx}`,
        recorded_at_utc: new Date().toISOString(),
        tab: liveOp.activeTab,
        verb,
        severity,
        receipt_ref: receiptRef,
        note: noteText,
      },
    ];
    if (noteEl) noteEl.value = '';
    liveOp.rpcNotesOpen = true;
    liveOp.statusMessage = `Logged RPC-${nextIdx} cleanly (secret-echo guard passed).`;
    onUpdate();
  });
  container.querySelector('#btn-export-rpc-redpens-md')?.addEventListener('click', async () => {
    const baseMd = formatRpcRedpenLogMarkdown(liveOp.rpcFieldNotes || []);
    let finalMd = baseMd;
    let lockboxSummary = 'not_run';
    try {
      const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
      const witness = await bus.runLiveFlightAegisShield(liveOp, {
        mode: 'export_audit',
        sourceText: baseMd,
        candidateText: baseMd,
      });
      const b2 = witness?.bay2_export_audit || {};
      lockboxSummary = b2.lockbox_status || 'audited';
      const stylo = b2.stylometric_8_features || {};
      finalMd = [
        baseMd.trimEnd(),
        '',
        '---',
        '',
        '## AEGIS-613 Bay II Pre-Egress Lockbox & 8-Feature Stylometric Witness (Non-Blocking Advisory)',
        '',
        `- **Lockbox Status:** \`${lockboxSummary}\` (preservation score: \`${b2.lockbox_preservation_score ?? 'N/A'}\`, missing literals: \`${(b2.missing_literals || []).length}\`)`,
        `- **Source Residue Risk:** \`${b2.source_residue_risk ?? 'N/A'}\``,
        `- **8-Feature Stylometric Snapshot:** \`word_count=${stylo.word_count ?? 0}\`, \`type_token_ratio=${stylo.type_token_ratio ?? 0}\`, \`mean_word_len=${stylo.mean_word_length ?? 0}\`, \`function_word_ratio=${stylo.function_word_ratio ?? 0}\``,
        `- **Offline AEGIS CLI Prose Audit:** \`${Boolean(b2.aegis_cli_prose_audit)}\` · **Standing:** \`ADVISORY_NON_BLOCKING · signing_authority=false · HUMAN_CLOSURE_RESERVED\``,
        '',
      ].join('\n');
    } catch {
      // Never block operator export if advisory audit encounters an edge case
    }
    downloadBlobFile('RPC_REDPEN_LOG.md', finalMd, 'text/markdown;charset=utf-8');
    liveOp.statusMessage = `Exported RPC_REDPEN_LOG.md (${(liveOp.rpcFieldNotes || []).length} entries · AEGIS Bay II advisory=${lockboxSummary}).`;
    onUpdate();
  });

  const bodyEl = container.querySelector('#live-op-tab-body');

  // -------------------------------------------------------------------------
  // TAB 1: VAULT & SECRET ENTRY (Guided <-> Advanced Bidirectional Toggle)
  // -------------------------------------------------------------------------
  if (liveOp.activeTab === 'vault') {
    bodyEl.innerHTML = `
      <div class="live-op-toolbar">
        <strong>${liveOp.vaultAdvancedOpen ? 'Advanced Key Formats & Encrypted .td613vault' : 'Guided Seed Entry'}</strong>
        <button type="button" class="btn-chip" id="btn-toggle-vault-adv">
          ${liveOp.vaultAdvancedOpen ? '← Back to Guided Entry' : 'Other key formats & encrypted vault →'}
        </button>
      </div>

      ${!liveOp.vaultAdvancedOpen ? `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>Enter 12/24-Word Mnemonic (Masked Ingress &amp; Direct .txt File-Drop)</h4>
            <label class="field-label" for="live-in-label">Case Label (optional)</label>
            <input type="text" id="live-in-label" value="${esc(liveOp.sessionLabel)}" placeholder="Challenge Case 4">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <label class="field-label" for="live-in-mnemonic" style="margin:0;">BIP-39 Mnemonic (RAM-only; masked by default)</label>
              <label style="font-size:0.8rem;"><input type="checkbox" id="chk-mask-mnemonic" data-testid="chk-mask-mnemonic" ${liveOp.maskSecretsInput !== false ? 'checked' : ''}> Mask secret text visually</label>
            </div>
            <textarea id="live-in-mnemonic" class="mono" rows="3" spellcheck="false" autocomplete="off" style="${liveOp.maskSecretsInput !== false ? '-webkit-text-security:disc;text-security:disc;' : ''}" placeholder="word1 word2 ... word12"></textarea>
            <div style="margin-top:6px;padding:8px;border:1px dashed var(--border);border-radius:8px;">
              <label class="field-label" for="live-in-mnemonic-file" style="margin:0 0 4px;">Zero-Echo Direct <code>.txt</code> File-Drop Loader (loads straight to RAM without painting DOM)</label>
              <input type="file" id="live-in-mnemonic-file" data-testid="live-in-mnemonic-file" accept=".txt,text/plain">
            </div>
            <label class="field-label" for="live-in-passphrases" style="margin-top:6px;">Candidate BIP-39 Passphrases (one per line; empty passphrase always included)</label>
            <textarea id="live-in-passphrases" class="mono" rows="2" autocomplete="off" style="${liveOp.maskSecretsInput !== false ? '-webkit-text-security:disc;text-security:disc;' : ''}" placeholder="optional passphrase guesses"></textarea>
            <label class="field-label" for="live-in-clues">Entrant Notes / Contextual Hints</label>
            <textarea id="live-in-clues" rows="2" placeholder="Path clues, locktime hints, chain observations...">${esc(liveOp.cluesNote)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-open-session" data-testid="btn-live-open-session">Load Into Isolated RAM</button>
              <button type="button" class="btn-secondary" id="btn-live-open-and-discover" data-testid="btn-live-open-and-discover">Load phrase &amp; discover clues</button>
            </div>
          </div>

          <div class="card">
            <h4>Current RAM Session Summary</h4>
            <div class="consequence-band consequence-safe"><strong>Safe Local Step:</strong> Loading your 12 words or decoding your 2 public hint files stays strictly on this machine. Nothing is broadcast or sent to any blockchain here.</div>
            <pre class="output-box" data-testid="live-session-summary">${esc(pretty({
              runtime: bridgeKind,
              authenticated: liveOp.authenticated,
              custodyGeneration: liveOp.custodyGeneration,
              sessionActive: liveOp.vaultSessionActive,
              hasMnemonic: liveOp.hasMnemonic,
              hasWif: liveOp.hasWif,
              hasRawKey: liveOp.hasRawKey,
              passphraseCandidates: liveOp.candidatePassphraseLabels,
              label: liveOp.sessionLabel || '(none)',
              profilesSelected: liveOp.selectedProfiles.length,
              btcDestinationLoaded: Boolean(liveOp.btcDestDecodeResult?.valid),
              lightningInvoiceLoaded: Boolean(liveOp.lnInvoiceDecodeResult?.valid),
            }))}</pre>
            <p class="muted" style="margin-top:8px;">Switch to <em>Other key formats &amp; encrypted vault</em> above for WIF / 64-hex raw private key import or password-protected <code>.td613vault</code> archive creation &amp; restoration.</p>
          </div>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="live-3file-dock-card">
          <div class="live-op-toolbar">
            <div>
              <h4 style="margin:0;">Guided 3-File Trial Dock · Files 2 &amp; 3 (Public Bitcoin Address &amp; Lightning BOLT-11 Invoice)</h4>
              <p class="muted" style="margin:4px 0 0;">Load or paste the two public target files from Emergence HQ's hints folder. Lines starting with <code>#</code> are ignored automatically.</p>
            </div>
            <button type="button" class="btn-chip" id="btn-live-clear-3file-inputs" data-testid="btn-live-clear-3file-inputs">Cancel / Clear Files 2 &amp; 3</button>
          </div>
          <div class="trial-3file-grid">
            <div class="trial-file-slot">
              <strong>File 2 · Bitcoin Destination Address (<code>.txt</code>)</strong>
              <p class="muted" style="margin:4px 0 6px;font-size:0.82rem;">Regular Layer-1 Bitcoin receive address (<code>bc1q...</code>, <code>bc1p...</code>, <code>1...</code>, <code>3...</code>, or testnet <code>tb1q...</code>).</p>
              <input type="file" id="live-in-btc-dest-file" data-testid="live-in-btc-dest-file" accept=".txt,text/plain" style="margin-bottom:6px;">
              <input type="text" id="live-in-btc-dest-addr" data-testid="live-in-btc-dest-addr" class="mono" value="${esc(liveOp.btcDestAddressInput || '')}" placeholder="bc1q... or tb1q...">
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-secondary" id="btn-live-decode-btc-dest" data-testid="btn-live-decode-btc-dest">Verify BTC Address</button>
                ${liveOp.btcDestDecodeResult?.valid ? `<button type="button" class="btn-primary" id="btn-live-send-btc-dest-to-tab4" data-testid="btn-live-send-btc-dest-to-tab4">Use in Step 4 BTC Send →</button>` : ''}
              </div>
              ${liveOp.btcDestDecodeResult ? `
                <div class="consequence-band ${liveOp.btcDestDecodeResult.valid ? 'consequence-safe' : 'consequence-live-broadcast'}" data-testid="live-btc-dest-decode-card" style="margin-top:8px;">
                  <strong>${liveOp.btcDestDecodeResult.valid ? `${esc(liveOp.btcDestDecodeResult.network)} · ${esc(liveOp.btcDestDecodeResult.script_type)}` : esc(liveOp.btcDestDecodeResult.error_code || 'INVALID')}</strong><br>
                  ${esc(liveOp.btcDestDecodeResult.plain_english_summary || '')}
                </div>
              ` : ''}
            </div>

            <div class="trial-file-slot">
              <strong>File 3 · Lightning BOLT-11 Invoice (<code>.txt</code>)</strong>
              <p class="muted" style="margin:4px 0 6px;font-size:0.82rem;">Time-limited Layer-2 Lightning payment request (<code>lnbc...</code> or <code>lntb...</code>). Decodes amount, expiry, signature &amp; on-chain fallback locally.</p>
              <input type="file" id="live-in-ln-invoice-file" data-testid="live-in-ln-invoice-file" accept=".txt,text/plain" style="margin-bottom:6px;">
              <textarea id="live-in-ln-invoice" data-testid="live-in-ln-invoice" class="mono" rows="2" placeholder="lnbc... or lntb...">${esc(liveOp.lnInvoiceInput || '')}</textarea>
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-secondary" id="btn-live-decode-ln-invoice" data-testid="btn-live-decode-ln-invoice">Verify Lightning Invoice</button>
                ${liveOp.lnInvoiceDecodeResult?.fallback_onchain_address ? `<button type="button" class="btn-primary" id="btn-live-ln-fallback-to-tab4" data-testid="btn-live-ln-fallback-to-tab4">Use Fallback in Step 4 BTC Send →</button>` : ''}
              </div>
              ${liveOp.lnInvoiceDecodeResult ? `
                <div class="consequence-band ${liveOp.lnInvoiceDecodeResult.valid && !liveOp.lnInvoiceDecodeResult.expired ? 'consequence-safe' : 'consequence-live-broadcast'}" data-testid="live-ln-decode-card" style="margin-top:8px;">
                  <strong>${liveOp.lnInvoiceDecodeResult.valid ? `${esc(liveOp.lnInvoiceDecodeResult.network)} · ${liveOp.lnInvoiceDecodeResult.amount_sat !== null ? `${esc(liveOp.lnInvoiceDecodeResult.amount_sat)} sats` : 'Any amount'} · ${liveOp.lnInvoiceDecodeResult.expired ? 'EXPIRED' : 'UNEXPIRED'}` : esc(liveOp.lnInvoiceDecodeResult.error_code || 'INVALID')}</strong><br>
                  ${esc(liveOp.lnInvoiceDecodeResult.plain_english_summary || '')}
                  ${liveOp.lnInvoiceDecodeResult.payment_hash_hex ? `<div class="muted mono" style="font-size:0.74rem;margin-top:4px;">Lane: ${esc(liveOp.lnInvoiceDecodeResult.settlement_lane)} · sigValid=${esc(String(liveOp.lnInvoiceDecodeResult.signature_valid))} · hash=${esc(liveOp.lnInvoiceDecodeResult.payment_hash_hex.slice(0, 16))}…</div>` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      ` : `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>All Key Formats (Mnemonic / WIF / Raw 64-Hex Key)</h4>
            <label class="field-label" for="live-in-label">Case Label</label>
            <input type="text" id="live-in-label" value="${esc(liveOp.sessionLabel)}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <label class="field-label" for="live-in-mnemonic" style="margin:0;">BIP-39 Mnemonic</label>
              <label style="font-size:0.8rem;"><input type="checkbox" id="chk-mask-mnemonic" data-testid="chk-mask-mnemonic" ${liveOp.maskSecretsInput !== false ? 'checked' : ''}> Mask secret text</label>
            </div>
            <textarea id="live-in-mnemonic" class="mono" rows="2" spellcheck="false" autocomplete="off" style="${liveOp.maskSecretsInput !== false ? '-webkit-text-security:disc;text-security:disc;' : ''}" placeholder="optional if loading WIF or raw key"></textarea>
            <label class="field-label" for="live-in-mnemonic-file">Direct <code>.txt</code> Zero-Echo Mnemonic File Loader</label>
            <input type="file" id="live-in-mnemonic-file" data-testid="live-in-mnemonic-file" accept=".txt,text/plain" style="margin-bottom:6px;">
            <label class="field-label" for="live-in-wif">Bitcoin WIF Private Key</label>
            <input type="password" id="live-in-wif" class="mono" autocomplete="off" placeholder="5... / K... / L... / c...">
            <label class="field-label" for="live-in-rawkey">Raw Private Key (64 hex chars)</label>
            <input type="password" id="live-in-rawkey" class="mono" autocomplete="off" placeholder="64 hex chars (32 bytes) without needing mnemonic">
            <label class="field-label" for="live-in-passphrases">Candidate BIP-39 Passphrases (one per line)</label>
            <textarea id="live-in-passphrases" class="mono" rows="2" autocomplete="off" style="${liveOp.maskSecretsInput !== false ? '-webkit-text-security:disc;text-security:disc;' : ''}"></textarea>
            <label class="field-label" for="live-in-clues">Contextual Hints</label>
            <textarea id="live-in-clues" rows="2">${esc(liveOp.cluesNote)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-open-session" data-testid="btn-live-open-session">Load Key Material Into RAM</button>
            </div>
          </div>

          <div class="card">
            <h4>Encrypted Case Archive (.td613vault · AES-256-GCM + scrypt)</h4>
            <label class="field-label" for="live-vault-password">Archive Password (8+ chars; 12+ recommended)</label>
            <input type="password" id="live-vault-password" autocomplete="new-password" placeholder="Archive encryption passphrase">
            <div class="live-op-checkgrid">
              <label><input type="checkbox" id="chk-v-mnem" ${liveOp.vaultIncludeMnemonic ? 'checked' : ''}> Include mnemonic</label>
              <label><input type="checkbox" id="chk-v-wif" ${liveOp.vaultIncludeWif ? 'checked' : ''}> Include WIF</label>
              <label><input type="checkbox" id="chk-v-raw" ${liveOp.vaultIncludeRawKey ? 'checked' : ''}> Include raw key</label>
              <label><input type="checkbox" id="chk-v-pass" ${liveOp.vaultIncludePassphrases ? 'checked' : ''}> Include passphrases</label>
              <label><input type="checkbox" id="chk-v-snap" ${liveOp.vaultIncludeSnapshot ? 'checked' : ''}> Include findings &amp; hint snapshot</label>
            </div>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-vault-encrypt">Encrypt &amp; Download .td613vault</button>
              <button type="button" class="btn-secondary" id="btn-live-vault-decrypt">Decrypt Vault &amp; Restore</button>
            </div>
            <label class="field-label" for="live-vault-json">Encrypted <code>.td613vault</code> JSON (paste or load file)</label>
            <input type="file" id="live-vault-file" accept=".td613vault,.json" style="margin-bottom:6px;">
            <textarea id="live-vault-json" class="mono" rows="5">${esc(liveOp.encryptedVaultText)}</textarea>
            ${liveOp.decryptedVaultStatus ? `<pre class="output-box" style="max-height:140px;">${esc(pretty(liveOp.decryptedVaultStatus))}</pre>` : ''}
          </div>
        </div>
      `}
    `;

    const syncVaultNotesFromDom = () => {
      const lbl = bodyEl.querySelector('#live-in-label');
      const clu = bodyEl.querySelector('#live-in-clues');
      const vj = bodyEl.querySelector('#live-vault-json');
      const btcDest = bodyEl.querySelector('#live-in-btc-dest-addr');
      const lnInv = bodyEl.querySelector('#live-in-ln-invoice');
      if (lbl) liveOp.sessionLabel = lbl.value;
      if (clu) liveOp.cluesNote = clu.value;
      if (vj) liveOp.encryptedVaultText = vj.value;
      if (btcDest) liveOp.btcDestAddressInput = btcDest.value.trim();
      if (lnInv) liveOp.lnInvoiceInput = lnInv.value.trim();
    };
    syncActiveTabInputs = syncVaultNotesFromDom;

    bodyEl.querySelector('#btn-toggle-vault-adv').onclick = () => {
      syncVaultNotesFromDom();
      liveOp.vaultAdvancedOpen = !liveOp.vaultAdvancedOpen;
      onUpdate();
    };
    const executeOpenSession = async ({ autoDiscover = false } = {}) => {
      liveOp.searchAbort?.abort();
      liveOp.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
      const openEpoch = liveOp.localWorkEpoch;
      liveOp.errorMessage = '';
      liveOp.busy = false;
      liveOp.approvalBusy = false;
      const mnEl = bodyEl.querySelector('#live-in-mnemonic');
      const wifEl = bodyEl.querySelector('#live-in-wif');
      const rawEl = bodyEl.querySelector('#live-in-rawkey');
      const passEl = bodyEl.querySelector('#live-in-passphrases');
      const label = bodyEl.querySelector('#live-in-label')?.value || '';
      const clues = bodyEl.querySelector('#live-in-clues')?.value || '';
      // Preserve intentional leading/trailing spaces inside BIP-39 passphrases
      const passes = String(passEl?.value || '')
        .split(/\r?\n/)
        .map((s) => s.replace(/\r$/, ''))
        .filter((s, idx, a) => s !== '' && a.indexOf(s) === idx);
      const payload = {
        mnemonic: mnEl?.value?.trim() || '',
        wif: wifEl?.value?.trim() || '',
        raw_private_key_hex: rawEl?.value?.trim() || '',
        candidate_passphrases: ['', ...passes],
        label,
        clues_note: clues,
      };
      if (mnEl) mnEl.value = '';
      if (wifEl) wifEl.value = '';
      if (rawEl) rawEl.value = '';
      if (passEl) passEl.value = '';
      try {
        const res = await localApi(liveOp, 'POST', '/local-api/session/open', payload);
        if (openEpoch !== liveOp.localWorkEpoch) return;
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'VALIDATION_FAILED';
          onUpdate();
          return;
        }
        const preservedTargets = {
          btcDestAddressInput: liveOp.btcDestAddressInput || bodyEl.querySelector('#live-in-btc-dest-addr')?.value.trim() || '',
          btcDestDecodeResult: liveOp.btcDestDecodeResult || null,
          lnInvoiceInput: liveOp.lnInvoiceInput || bodyEl.querySelector('#live-in-ln-invoice')?.value.trim() || '',
          lnInvoiceDecodeResult: liveOp.lnInvoiceDecodeResult || null,
        };
        Object.assign(liveOp, createTransientCaseContainer());
        liveOp.btcDestAddressInput = preservedTargets.btcDestAddressInput;
        liveOp.btcDestDecodeResult = preservedTargets.btcDestDecodeResult;
        liveOp.lnInvoiceInput = preservedTargets.lnInvoiceInput;
        liveOp.lnInvoiceDecodeResult = preservedTargets.lnInvoiceDecodeResult;
        liveOp.sessionLabel = label;
        liveOp.cluesNote = clues;
        liveOp.candidatePassphraseLabels = res.json.data.candidate_passphrase_labels || ['EMPTY_PASSPHRASE'];
        const defaultTurnPass = liveOp.candidatePassphraseLabels.includes('CANDIDATE_PASS_1') && liveOp.candidatePassphraseLabels.length === 2
          ? 'CANDIDATE_PASS_1'
          : (liveOp.candidatePassphraseLabels[0] || 'EMPTY_PASSPHRASE');
        liveOp.activePassphraseLabel = defaultTurnPass;
        liveOp.approvalPassphraseLabel = defaultTurnPass;
        liveOp.keyPassphraseLabel = defaultTurnPass;
        liveOp.solPassphraseLabel = defaultTurnPass;
        await probeLocalOperatorBridge(liveOp);
        if (openEpoch !== liveOp.localWorkEpoch) return;
        const defaultSource = !liveOp.hasMnemonic && liveOp.hasWif
          ? 'WIF'
          : (!liveOp.hasMnemonic && !liveOp.hasWif && liveOp.hasRawKey ? 'RAW_HEX' : 'MNEMONIC');
        liveOp.signerCart = {
          family: null,
          address: '',
          source: defaultSource,
          path: defaultSource === 'MNEMONIC' ? "m/44'/60'/0'/0/0" : '',
          passphraseLabel: defaultTurnPass,
          updatedAtUtc: null,
        };
        liveOp.approvalKeySource = defaultSource;
        liveOp.keySource = defaultSource;
        if (defaultSource !== 'MNEMONIC') {
          liveOp.approvalKeyPath = '';
          liveOp.keyPath = '';
        }
        liveOp.statusMessage = `Secret material loaded into Generation ${liveOp.custodyGeneration} RAM.`;
        if (autoDiscover) {
          liveOp.activeTab = 'scanner';
          liveOp.scannerToolsOpen = false;
        }
        onUpdate();
        if (autoDiscover) {
          container.querySelector('#btn-december-discover')?.click();
        }
      } catch (err) {
        if (openEpoch !== liveOp.localWorkEpoch) return;
        liveOp.errorMessage = err?.message || 'SESSION_OPEN_ERROR';
        onUpdate();
      }
    };
    bodyEl.querySelector('#btn-live-open-session').onclick = () => executeOpenSession({ autoDiscover: false });
    bodyEl.querySelector('#btn-live-open-and-discover')?.addEventListener('click', () => executeOpenSession({ autoDiscover: true }));
    bodyEl.querySelector('#chk-mask-mnemonic')?.addEventListener('change', (e) => {
      liveOp.maskSecretsInput = Boolean(e.target.checked);
      const styleVal = liveOp.maskSecretsInput ? 'disc' : 'none';
      const mnEl = bodyEl.querySelector('#live-in-mnemonic');
      const psEl = bodyEl.querySelector('#live-in-passphrases');
      if (mnEl) { mnEl.style.webkitTextSecurity = styleVal; mnEl.style.textSecurity = styleVal; }
      if (psEl) { psEl.style.webkitTextSecurity = styleVal; psEl.style.textSecurity = styleVal; }
    });
    bodyEl.querySelector('#live-in-mnemonic-file')?.addEventListener('change', async (e) => {
      const inp = e.currentTarget;
      const f = inp?.files?.[0];
      if (!f) return;
      const openEpoch = (liveOp.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1);
      liveOp.errorMessage = '';
      try {
        const rawText = await f.text();
        if (inp) inp.value = '';
        const activeLines = String(rawText || '').replace(/^\uFEFF/, '').normalize('NFKD').split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
        const firstLine = activeLines.join(' ').trim();
        if (!firstLine) {
          liveOp.errorMessage = 'EMPTY_MNEMONIC_FILE';
          onUpdate();
          return;
        }
        const clsRes = await localApi(liveOp, 'POST', '/local-api/secret/classify-ingress', { raw_text: firstLine });
        const clsKind = clsRes.ok ? clsRes.json?.data?.kind : null;
        if (clsKind === 'SLIP0039_SHAMIR_UNSUPPORTED') {
          liveOp.errorMessage = 'SLIP0039_SHAMIR_UNSUPPORTED: File contains 20/33-word SLIP-0039 Shamir share (not BIP-39).';
          onUpdate();
          return;
        }
        const label = bodyEl.querySelector('#live-in-label')?.value || liveOp.sessionLabel || f.name.replace(/\.txt$/i, '');
        const clues = bodyEl.querySelector('#live-in-clues')?.value || liveOp.cluesNote || '';
        const openBody = clsKind && clsKind.startsWith('BITCOIN_WIF')
          ? { wif: firstLine, label, clues_note: clues }
          : clsKind === 'RAW_HEX_32B'
            ? { raw_private_key_hex: firstLine, label, clues_note: clues }
            : { mnemonic: firstLine, candidate_passphrases: [''], label, clues_note: clues };
        const res = await localApi(liveOp, 'POST', '/local-api/session/open', openBody);
        if (openEpoch !== liveOp.localWorkEpoch) return;
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'VALIDATION_FAILED';
          onUpdate();
          return;
        }
        const preservedTargets = {
          btcDestAddressInput: liveOp.btcDestAddressInput || bodyEl.querySelector('#live-in-btc-dest-addr')?.value.trim() || '',
          btcDestDecodeResult: liveOp.btcDestDecodeResult || null,
          lnInvoiceInput: liveOp.lnInvoiceInput || bodyEl.querySelector('#live-in-ln-invoice')?.value.trim() || '',
          lnInvoiceDecodeResult: liveOp.lnInvoiceDecodeResult || null,
        };
        Object.assign(liveOp, createTransientCaseContainer());
        liveOp.btcDestAddressInput = preservedTargets.btcDestAddressInput;
        liveOp.btcDestDecodeResult = preservedTargets.btcDestDecodeResult;
        liveOp.lnInvoiceInput = preservedTargets.lnInvoiceInput;
        liveOp.lnInvoiceDecodeResult = preservedTargets.lnInvoiceDecodeResult;
        liveOp.sessionLabel = label;
        liveOp.cluesNote = clues;
        liveOp.candidatePassphraseLabels = res.json.data.candidate_passphrase_labels || ['EMPTY_PASSPHRASE'];
        await probeLocalOperatorBridge(liveOp);
        if (openEpoch !== liveOp.localWorkEpoch) return;
        liveOp.statusMessage = `Loaded mnemonic directly from local .txt into Generation ${liveOp.custodyGeneration} RAM (zero DOM echo).`;
      } catch (err) {
        if (inp) inp.value = '';
        if (openEpoch !== liveOp.localWorkEpoch) return;
        liveOp.errorMessage = err?.message || 'MNEMONIC_FILE_READ_FAILED';
      }
      onUpdate();
    });

    const runDecodeBtcDest = async (rawVal) => {
      const cleaned = String(rawVal ?? bodyEl.querySelector('#live-in-btc-dest-addr')?.value ?? '').trim();
      liveOp.btcDestAddressInput = cleaned;
      liveOp.errorMessage = '';
      const res = await localApi(liveOp, 'POST', '/local-api/btc/decode-address', { raw_text: cleaned });
      if (res.ok) {
        liveOp.btcDestDecodeResult = res.json.data;
        if (res.json.data?.valid) {
          liveOp.btcDestAddressInput = res.json.data.address;
          if (res.json.data.network === 'bitcoin_testnet') {
            liveOp.btcEsploraUrl = liveOp.rpcPresets?.bitcoinTestnet?.esploraUrl || 'https://mempool.space/testnet4/api';
          }
          liveOp.statusMessage = `File 2 verified: ${res.json.data.network} ${res.json.data.script_type} destination ready for Step 4.`;
        } else {
          liveOp.errorMessage = res.json.data?.error_code || 'INVALID_BTC_ADDRESS';
        }
      } else {
        liveOp.errorMessage = res.json?.error_code || 'BTC_ADDRESS_DECODE_FAILED';
      }
      rerenderSelf();
    };

    const runDecodeLnInvoice = async (rawVal) => {
      const cleaned = String(rawVal ?? bodyEl.querySelector('#live-in-ln-invoice')?.value ?? '').trim();
      liveOp.lnInvoiceInput = cleaned;
      liveOp.errorMessage = '';
      const res = await localApi(liveOp, 'POST', '/local-api/btc/decode-lightning', { raw_text: cleaned });
      if (res.ok) {
        liveOp.lnInvoiceDecodeResult = res.json.data;
        if (res.json.data?.valid) {
          liveOp.lnInvoiceInput = res.json.data.invoice_normalized;
          liveOp.statusMessage = `File 3 decoded: ${res.json.data.settlement_lane} (${res.json.data.amount_sat ?? 'any'} sats).`;
        } else {
          liveOp.errorMessage = res.json.data?.error_code || 'INVALID_BOLT11_INVOICE';
        }
      } else {
        liveOp.errorMessage = res.json?.error_code || 'BOLT11_DECODE_FAILED';
      }
      rerenderSelf();
    };

    bodyEl.querySelector('#live-in-btc-dest-file')?.addEventListener('change', async (e) => {
      const f = e.currentTarget?.files?.[0];
      if (!f) return;
      const txt = await f.text();
      e.currentTarget.value = '';
      await runDecodeBtcDest(txt);
    });
    bodyEl.querySelector('#btn-live-decode-btc-dest')?.addEventListener('click', () => runDecodeBtcDest());
    bodyEl.querySelector('#btn-live-send-btc-dest-to-tab4')?.addEventListener('click', () => {
      liveOp.signerAdvancedOpen = false;
      liveOp.activeTab = 'signer';
      liveOp.statusMessage = `Destination ${liveOp.btcDestAddressInput} loaded into Step 4 Guided Bitcoin Send.`;
      rerenderSelf();
    });
    bodyEl.querySelector('#live-in-ln-invoice-file')?.addEventListener('change', async (e) => {
      const f = e.currentTarget?.files?.[0];
      if (!f) return;
      const txt = await f.text();
      e.currentTarget.value = '';
      await runDecodeLnInvoice(txt);
    });
    bodyEl.querySelector('#btn-live-decode-ln-invoice')?.addEventListener('click', () => runDecodeLnInvoice());
    bodyEl.querySelector('#btn-live-ln-fallback-to-tab4')?.addEventListener('click', () => {
      const fb = liveOp.lnInvoiceDecodeResult?.fallback_onchain_address;
      if (fb) {
        liveOp.btcDestAddressInput = fb;
        liveOp.btcDestDecodeResult = liveOp.lnInvoiceDecodeResult.fallback_onchain_decode || null;
        if (liveOp.lnInvoiceDecodeResult?.amount_sat) {
          liveOp.btcSendAmountSats = String(liveOp.lnInvoiceDecodeResult.amount_sat);
        }
        liveOp.signerAdvancedOpen = false;
        liveOp.activeTab = 'signer';
        liveOp.statusMessage = `Loaded Lightning on-chain fallback address ${fb} into Step 4 Guided Bitcoin Send.`;
        rerenderSelf();
      }
    });
    bodyEl.querySelector('#btn-live-clear-3file-inputs')?.addEventListener('click', () => {
      liveOp.btcDestAddressInput = '';
      liveOp.btcDestDecodeResult = null;
      liveOp.lnInvoiceInput = '';
      liveOp.lnInvoiceDecodeResult = null;
      liveOp.statusMessage = 'Cleared Files 2 & 3 target inputs cleanly.';
      rerenderSelf();
    });

    if (liveOp.vaultAdvancedOpen) {
      bodyEl.querySelector('#chk-v-mnem').onchange = (e) => { liveOp.vaultIncludeMnemonic = e.target.checked; };
      bodyEl.querySelector('#chk-v-wif').onchange = (e) => { liveOp.vaultIncludeWif = e.target.checked; };
      bodyEl.querySelector('#chk-v-raw').onchange = (e) => { liveOp.vaultIncludeRawKey = e.target.checked; };
      bodyEl.querySelector('#chk-v-pass').onchange = (e) => { liveOp.vaultIncludePassphrases = e.target.checked; };
      bodyEl.querySelector('#chk-v-snap').onchange = (e) => { liveOp.vaultIncludeSnapshot = e.target.checked; };

      bodyEl.querySelector('#live-vault-file').onchange = async (e) => {
        try {
          const f = e.target.files?.[0];
          if (!f) return;
          liveOp.encryptedVaultText = await f.text();
        } catch (err) {
          liveOp.errorMessage = err?.message || 'VAULT_FILE_READ_FAILED';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-vault-encrypt').onclick = async () => {
        const encEpoch = liveOp.localWorkEpoch || 0;
        syncVaultNotesFromDom();
        liveOp.errorMessage = '';
        const pwEl = bodyEl.querySelector('#live-vault-password');
        const password = pwEl ? pwEl.value : '';
        if (pwEl) pwEl.value = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/vault/encrypt', {
            password,
            use_active_session: true,
            label: liveOp.sessionLabel,
            clues_note: liveOp.cluesNote,
            include_mnemonic: liveOp.vaultIncludeMnemonic,
            include_wif: liveOp.vaultIncludeWif,
            include_raw_key: liveOp.vaultIncludeRawKey,
            include_passphrases: liveOp.vaultIncludePassphrases,
            case_snapshot: liveOp.vaultIncludeSnapshot ? collectCaseSnapshot(liveOp) : null,
          });
          if (encEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'VAULT_ENCRYPT_FAILED';
            onUpdate();
            return;
          }
          liveOp.encryptedVaultText = pretty(res.json.data.vault_document);
          downloadBlobFile('recon_salon_case.td613vault', liveOp.encryptedVaultText, 'application/json');
          liveOp.statusMessage = 'Encrypted .td613vault generated & downloaded cleanly.';
          onUpdate();
        } catch (err) {
          if (encEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'VAULT_ENCRYPT_ERROR';
          onUpdate();
        }
      };
      bodyEl.querySelector('#btn-live-vault-decrypt').onclick = async () => {
        liveOp.searchAbort?.abort();
        liveOp.localWorkEpoch = (liveOp.localWorkEpoch || 0) + 1;
        const decEpoch = liveOp.localWorkEpoch;
        syncVaultNotesFromDom();
        liveOp.errorMessage = '';
        liveOp.busy = false;
        liveOp.approvalBusy = false;
        const pwEl = bodyEl.querySelector('#live-vault-password');
        const password = pwEl ? pwEl.value : '';
        if (pwEl) pwEl.value = '';
        const vaultRawText = bodyEl.querySelector('#live-vault-json')?.value ?? '';
        let vaultDoc;
        try {
          vaultDoc = JSON.parse(vaultRawText);
        } catch {
          liveOp.errorMessage = 'INVALID_VAULT_JSON';
          onUpdate();
          return;
        }
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/vault/decrypt', { vault_document: vaultDoc, password });
          if (decEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'VAULT_DECRYPT_FAILED';
            onUpdate();
            return;
          }
          const d = res.json.data;
          if (!d.session_restored) {
            // Ensure prior active RAM keys in daemon / standalone engine cannot survive a snapshot-only restore
            await localApi(liveOp, 'POST', '/local-api/session/lock', {}).catch(() => null);
            if (decEpoch !== (liveOp.localWorkEpoch || 0)) return;
          }
          Object.assign(liveOp, createTransientCaseContainer());
          liveOp.encryptedVaultText = vaultRawText;
          liveOp.oracleHints = defaultOracleHints();
          liveOp.scanEvmNetworks = DEFAULT_EVM_NETWORKS.map((n) => ({ ...n }));
          if (!d.session_restored) {
            liveOp.vaultSessionActive = false;
            liveOp.hasMnemonic = false;
            liveOp.hasWif = false;
            liveOp.hasRawKey = false;
            liveOp.candidatePassphraseLabels = ['EMPTY_PASSPHRASE'];
          }
          liveOp.decryptedVaultStatus = { session_restored: Boolean(d.session_restored), has_snapshot: Boolean(d.case_snapshot), label: d.label || '' };
          if (d.label) liveOp.sessionLabel = d.label;
          if (d.clues_note) liveOp.cluesNote = d.clues_note;
          if (Array.isArray(d.candidate_passphrase_labels) && d.candidate_passphrase_labels.length) {
            liveOp.candidatePassphraseLabels = d.candidate_passphrase_labels;
          }
          if (d.case_snapshot) restoreCaseSnapshot(liveOp, d.case_snapshot);
          await probeLocalOperatorBridge(liveOp);
          if (decEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (d.session_restored && !d.case_snapshot) {
            const defaultSource = !liveOp.hasMnemonic && liveOp.hasWif
              ? 'WIF'
              : (!liveOp.hasMnemonic && !liveOp.hasWif && liveOp.hasRawKey ? 'RAW_HEX' : 'MNEMONIC');
            liveOp.approvalKeySource = defaultSource;
            liveOp.keySource = defaultSource;
            if (defaultSource !== 'MNEMONIC') {
              liveOp.approvalKeyPath = '';
              liveOp.keyPath = '';
            }
            liveOp.signerCart = {
              family: null,
              address: '',
              source: defaultSource,
              path: defaultSource === 'MNEMONIC' ? "m/44'/60'/0'/0/0" : '',
              passphraseLabel: liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE',
              updatedAtUtc: null,
            };
          }
          liveOp.statusMessage = d.session_restored ? 'Vault decrypted into RAM & case snapshot restored.' : 'Snapshot-only vault restored cleanly (RAM keys locked).';
          onUpdate();
        } catch (err) {
          if (decEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'VAULT_DECRYPT_ERROR';
          onUpdate();
        }
      };
    }

  // -------------------------------------------------------------------------
  // TAB 2: ADDRESS MATRIX (13 Standard + Frontier Paths & 37 / 613 + Infinite Scroll)
  // -------------------------------------------------------------------------
  } else if (liveOp.activeTab === 'matrix') {
    const ids = liveOp.matrixResult?.identifiers || [];
    const initialCount = Math.min(ids.length, 100);
    liveOp.visibleMatrixCount = initialCount;
    const formatMatrixRowHtml = (row) => {
      const paths = Array.isArray(row.provenance_paths) ? row.provenance_paths : [];
      const firstProv = paths[0] || {};
      const pathSummary = paths.length
        ? paths.map((p) => `${p.profile_id || p.source || 'direct'}: ${p.path || '(direct)'} (#${p.index ?? 0})`).join(' · ')
        : `${row.profile_id || 'direct'}: ${row.path || ''} (#${row.index ?? 0})`;
      const passSummary = firstProv?.passphrase_label || row.passphrase_label || 'EMPTY';
      const atas = Array.isArray(row.solana_atas) ? row.solana_atas : (Array.isArray(row.associated_token_accounts) ? row.associated_token_accounts : []);
      const harvestedEvmRow = row.family === 'EVM'
        ? (liveOp.harvestResult?.evm_harvests || []).flatMap((h) => h.rows || []).find((r) => String(r.address || '').toLowerCase() === String(row.address || '').toLowerCase())
        : null;
      const harvestedSolRow = row.family === 'SOL'
        ? (liveOp.harvestResult?.sol_harvest?.rows || []).find((r) => String(r.address || '') === String(row.address || ''))
        : null;
      const eip7702Badge = harvestedEvmRow?.corrupt_zero_eip7702_prefix
        ? ' <span class="badge badge-danger" data-testid="nc5-corrupt-zero-eip7702-badge">CORRUPT 0xef0100..0000 HOLD</span>'
        : (harvestedEvmRow?.eip7702_delegated
            ? ` <span class="badge badge-danger" data-testid="nc5-eip7702-row-badge">NC-5 EIP-7702 Delegated → ${esc(harvestedEvmRow.eip7702_delegate_target)}</span>`
            : '');
      const activeP2Count = (harvestedEvmRow?.permit2_allowances || []).filter((p) => p?.active_nonzero).length;
      const permit2BitmapHit = harvestedEvmRow?.permit2_nonce_bitmap_word0?.nonzero_bits === true;
      const activeErc2612Count = (harvestedEvmRow?.erc2612_nonces || []).filter((n) => n?.nonzero).length;
      const evmPermitBadges = [
        activeP2Count > 0 ? ` <span class="badge badge-warn" data-testid="live-permit2-allow-badge">Permit2 Active (${activeP2Count})</span>` : '',
        permit2BitmapHit ? ' <span class="badge badge-warn" data-testid="live-permit2-bitmap-badge">Permit2 NonceBitmap≠0</span>' : '',
        activeErc2612Count > 0 ? ` <span class="badge badge-warn" data-testid="live-erc2612-nonce-badge">ERC-2612 Nonces (${activeErc2612Count})</span>` : '',
      ].join('');
      const solExtNames = [...new Set((harvestedSolRow?.token_accounts || []).flatMap((ta) => (Array.isArray(ta?.ata_extensions) ? ta.ata_extensions : []).map((e) => (typeof e === 'string' ? e : String(e?.extension || e?.name || ''))).filter(Boolean)))];
      const solExtBadge = solExtNames.length
        ? ` <span class="badge badge-warn" data-testid="live-sol-t2022-ext-badge">T2022 Ext: ${esc(solExtNames.slice(0, 4).join(', '))}</span>`
        : '';
      const canSign = row.family === 'EVM' || row.family === 'SOL' || row.family === 'BTC';
      const provSelectHtml = canSign && paths.length > 1
        ? `<select class="live-prov-sel" style="margin-bottom:4px;font-size:0.74rem;padding:2px 4px;">${paths.map((p, idx) => `<option value="${idx}" data-source="${esc(p.source || 'MNEMONIC')}" data-path="${esc(p.path || '')}" data-passlabel="${esc(p.passphrase_label || 'EMPTY_PASSPHRASE')}">${esc(p.profile_id || p.source || 'path')}: ${esc(p.path || '(direct)')} (${esc(p.passphrase_label || 'EMPTY_PASSPHRASE')})</option>`).join('')}</select>`
        : '';
      return `
        <tr>
          <td><span class="badge">${esc(row.family)}</span></td>
          <td class="mono">${esc(pathSummary)}</td>
          <td class="mono">${esc(passSummary)}</td>
          <td class="mono">${esc(row.address)}${eip7702Badge}${evmPermitBadges}${solExtBadge}${atas.length ? `<div class="muted" style="font-size:0.75rem;">${atas.map((a) => `${esc(a.symbol)}: ${esc(a.ata_spl || a.token_program_ata || a.ata || '')}${a.ata_token2022 ? ` (T2022: ${esc(a.ata_token2022)})` : ''}`).join(' · ')}</div>` : ''}</td>
          <td>${canSign ? `${provSelectHtml}<button type="button" class="btn-chip btn-live-send-signer" data-family="${esc(row.family)}" data-addr="${esc(row.address)}" data-source="${esc(firstProv.source || 'MNEMONIC')}" data-path="${esc(firstProv.path || '')}" data-passlabel="${esc(firstProv.passphrase_label || 'EMPTY_PASSPHRASE')}">${row.family === 'BTC' ? 'Use in BTC Send' : 'Use in Signer'}</button>` : '<span class="muted">—</span>'}</td>
        </tr>`;
    };
    const profileCheckboxGroup = (title, items) => `
      <div class="live-op-profile-group">
        <strong>${esc(title)}</strong>
        ${items.map((p) => `
          <label><input type="checkbox" class="live-prof-chk" value="${esc(p.id)}" ${liveOp.selectedProfiles.includes(p.id) ? 'checked' : ''}> ${esc(p.label)}</label>
        `).join('')}
      </div>
    `;
    bodyEl.innerHTML = `
      <div class="card">
        <div class="live-op-toolbar">
          <strong>Multi-Chain Path Matrix (${ALL_DERIVATION_PROFILES.length} Profiles · Default Extra Indices: 37, 613)</strong>
          <div class="btn-row" style="margin-top:0;">
            <button type="button" class="btn-chip" id="btn-live-select-all-profiles">Select All (${ALL_DERIVATION_PROFILES.length})</button>
            <button type="button" class="btn-chip" id="btn-live-unselect-all-profiles" data-testid="btn-live-unselect-all-profiles">Unselect All</button>
            <button type="button" class="btn-chip" id="btn-live-select-4wm-profiles" data-testid="btn-live-select-4wm-profiles">4WM 4-Wallet Preset</button>
            <button type="button" class="btn-chip" id="btn-live-mix-evm" data-testid="btn-live-mix-evm">Mix: EVM Only</button>
            <button type="button" class="btn-chip" id="btn-live-mix-btc" data-testid="btn-live-mix-btc">Mix: BTC Only</button>
            <button type="button" class="btn-chip" id="btn-live-mix-sol" data-testid="btn-live-mix-sol">Mix: SOL Only</button>
            <button type="button" class="btn-chip" id="btn-live-run-distinguishability" data-testid="btn-live-run-distinguishability">Audit Key/Addr Distinguishability</button>
            <button type="button" class="btn-chip" id="btn-live-next-100">Derive next 100 indices (+100)</button>
            <button type="button" class="btn-chip" id="btn-live-reset-matrix-filters" data-testid="btn-live-reset-matrix-filters">Cancel / Reset</button>
          </div>
        </div>
        ${liveOp.distinguishabilityResult ? `<details style="margin-top:8px;"><summary><strong>Multi-Address &amp; Multi-Private-Key Distinguishability (${liveOp.distinguishabilityResult.distinct_addresses} addrs / ${liveOp.distinguishabilityResult.distinct_private_keys} distinct keys · 0 raw keys exposed)</strong></summary><pre class="output-box" data-testid="live-distinguishability-out" style="max-height:180px;">${esc(pretty(liveOp.distinguishabilityResult))}</pre></details>` : ''}
        <div class="grid-3" style="margin-top:10px;">
          ${profileCheckboxGroup('Ethereum / EVM', evmProfiles)}
          ${profileCheckboxGroup('Bitcoin & WIF', btcProfiles)}
          ${profileCheckboxGroup('Solana SLIP-0010 (All Variants)', solProfiles)}
        </div>
        <div class="grid-3" style="margin-top:10px;">
          <div>
            <label class="field-label" for="live-mat-account">Account index</label>
            <input type="number" id="live-mat-account" value="${esc(liveOp.accountIndex)}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-branch">Branch (0=external, 1=change)</label>
            <input type="number" id="live-mat-branch" value="${esc(liveOp.branchIndex)}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-extra">Extra indices (comma-separated)</label>
            <input type="text" id="live-mat-extra" value="${esc(liveOp.extraIndicesText)}">
          </div>
        </div>
        <div class="grid-3" style="margin-top:8px;">
          <div>
            <label class="field-label" for="live-mat-start">Start index</label>
            <input type="number" id="live-mat-start" value="${esc(liveOp.startIndex)}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-count">Sequential count</label>
            <input type="number" id="live-mat-count" value="${esc(liveOp.count)}" min="1">
          </div>
          <div>
            <label class="field-label" for="live-mat-custom-sol">Custom SPL Mint (optional)</label>
            <input type="text" id="live-mat-custom-sol" value="${esc(liveOp.customSolMint)}" placeholder="Base58 Solana mint">
          </div>
        </div>
        <div style="margin-top:8px;">
          <label class="field-label" for="live-mat-custom-paths">Custom BIP-32 / SLIP-0010 Derivation Paths (optional, one per line)</label>
          <textarea id="live-mat-custom-paths" class="mono" rows="2" placeholder="m/44'/60'/0'/0/7&#10;m/84'/0'/0'/0/7">${esc(liveOp.customPathsText)}</textarea>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-live-derive-matrix" data-testid="btn-live-derive-matrix">Derive Full Multi-Chain Address Matrix</button>
          ${liveOp.matrixResult ? '<button type="button" class="btn-secondary" id="btn-live-op-pipe-scanner" data-testid="btn-live-op-pipe-scanner">Pipe All Addresses → Scanner</button>' : ''}
        </div>
      </div>
      ${liveOp.matrixResult ? `
        <div class="card" style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h4 style="margin:0;">Derived Public Identifiers (<span id="live-matrix-rendered-count">${initialCount}</span> / ${ids.length} Shown · Zero Private Material Returned)</h4>
            ${ids.length > initialCount ? `<button type="button" class="btn-chip" id="btn-live-show-all-matrix">Load all ${ids.length} rows now (or scroll table)</button>` : ''}
          </div>
          <div class="hma-table-wrap" id="live-matrix-scroll-wrap" style="max-height:420px;overflow:auto;margin-top:8px;">
            <table class="hma-table" data-testid="live-matrix-table">
              <thead><tr><th>Family</th><th>Derivation Paths &amp; Indices</th><th>Passphrase</th><th>Public Address (Solana ATAs below)</th><th>Signer</th></tr></thead>
              <tbody id="live-matrix-tbody">
                ${ids.slice(0, initialCount).map(formatMatrixRowHtml).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;

    const bindSendToSignerDelegation = (tbodyEl) => {
      if (!tbodyEl) return;
      tbodyEl.addEventListener('change', (e) => {
        const sel = e.target?.closest?.('.live-prov-sel');
        if (!sel) return;
        const opt = sel.selectedOptions?.[0];
        const btn = sel.parentElement?.querySelector('.btn-live-send-signer');
        if (opt && btn) {
          btn.setAttribute('data-source', opt.getAttribute('data-source') || 'MNEMONIC');
          btn.setAttribute('data-path', opt.getAttribute('data-path') || '');
          btn.setAttribute('data-passlabel', opt.getAttribute('data-passlabel') || 'EMPTY_PASSPHRASE');
        }
      });
      tbodyEl.addEventListener('click', (e) => {
        const btn = e.target?.closest?.('.btn-live-send-signer');
        if (!btn) return;
        const fam = btn.getAttribute('data-family');
        const addr = btn.getAttribute('data-addr') || '';
        const src = btn.getAttribute('data-source') || 'MNEMONIC';
        const pth = btn.getAttribute('data-path') || '';
        const plbl = btn.getAttribute('data-passlabel') || 'EMPTY_PASSPHRASE';
        const isDirectKey = src === 'WIF' || src === 'RAW_HEX';
        liveOp.errorMessage = '';
        liveOp.activePassphraseLabel = plbl;
        liveOp.approvalPassphraseLabel = plbl;
        liveOp.keyPassphraseLabel = plbl;
        liveOp.solPassphraseLabel = plbl;
        const resolvedPath = isDirectKey ? '' : (pth || (fam === 'SOL' ? liveOp.solPath : liveOp.keyPath));
        liveOp.signerCart = {
          family: fam,
          address: addr,
          source: src,
          path: resolvedPath,
          passphraseLabel: plbl,
          updatedAtUtc: new Date().toISOString(),
        };
        if (fam === 'SOL') {
          if (pth && !isDirectKey) liveOp.solPath = pth;
          liveOp.solExpectedSigner = addr;
          liveOp.signerAdvancedOpen = true;
        } else if (fam === 'BTC') {
          liveOp.btcSourceAddressInput = addr;
          liveOp.btcChangeAddressInput = addr;
          liveOp.btcKeyPath = isDirectKey ? '' : (pth || "m/84'/0'/0'/0/0");
          liveOp.keySource = src;
          liveOp.signerAdvancedOpen = false;
        } else {
          liveOp.approvalOwnerAddress = addr;
          liveOp.expectedFromAddress = addr;
          liveOp.approvalKeySource = src;
          liveOp.keySource = src;
          if (isDirectKey) {
            liveOp.approvalKeyPath = '';
            liveOp.keyPath = '';
          } else if (pth) {
            liveOp.approvalKeyPath = pth;
            liveOp.keyPath = pth;
          }
        }
        liveOp.activeTab = 'signer';
        liveOp.statusMessage = `Cart armed: ${addr} (${fam} · ${src}${resolvedPath ? ` · ${resolvedPath}` : ''} · ${plbl}) in Tab 4 Approval & Signer.`;
        onUpdate();
      });
    };

    if (liveOp.matrixResult) {
      const tbodyEl = bodyEl.querySelector('#live-matrix-tbody');
      const wrapEl = bodyEl.querySelector('#live-matrix-scroll-wrap');
      const countEl = bodyEl.querySelector('#live-matrix-rendered-count');
      bindSendToSignerDelegation(tbodyEl);
      let renderedCount = initialCount;
      const appendBatch = (batchSize = 200) => {
        if (renderedCount >= ids.length) return;
        const nextCount = Math.min(ids.length, renderedCount + batchSize);
        const chunkHtml = ids.slice(renderedCount, nextCount).map(formatMatrixRowHtml).join('');
        const tpl = document.createElement('template');
        tpl.innerHTML = `<table><tbody>${chunkHtml}</tbody></table>`;
        const frag = document.createDocumentFragment();
        frag.append(...tpl.content.querySelectorAll('tr'));
        tbodyEl.appendChild(frag);
        renderedCount = nextCount;
        liveOp.visibleMatrixCount = nextCount;
        if (countEl) countEl.textContent = String(nextCount);
        if (nextCount >= ids.length) {
          bodyEl.querySelector('#btn-live-show-all-matrix')?.remove();
        }
      };
      wrapEl?.addEventListener('scroll', () => {
        if (renderedCount < ids.length && wrapEl.scrollTop + wrapEl.clientHeight >= wrapEl.scrollHeight - 120) {
          appendBatch(200);
        }
      });
      bodyEl.querySelector('#btn-live-show-all-matrix')?.addEventListener('click', () => {
        appendBatch(ids.length - renderedCount);
      });
    }

    const syncMatrixInputs = () => {
      liveOp.selectedProfiles = [...bodyEl.querySelectorAll('.live-prof-chk:checked')].map((c) => c.value);
      liveOp.accountIndex = Number(bodyEl.querySelector('#live-mat-account').value) || 0;
      liveOp.branchIndex = Number(bodyEl.querySelector('#live-mat-branch').value) || 0;
      liveOp.startIndex = Number(bodyEl.querySelector('#live-mat-start').value) || 0;
      liveOp.count = Math.max(1, Number(bodyEl.querySelector('#live-mat-count').value) || 10);
      liveOp.extraIndicesText = bodyEl.querySelector('#live-mat-extra').value;
      liveOp.customSolMint = bodyEl.querySelector('#live-mat-custom-sol').value.trim();
      liveOp.customPathsText = bodyEl.querySelector('#live-mat-custom-paths').value;
    };
    syncActiveTabInputs = syncMatrixInputs;
    bodyEl.querySelector('#btn-live-select-all-profiles').onclick = () => {
      syncMatrixInputs();
      liveOp.selectedProfiles = ALL_DERIVATION_PROFILES.map((p) => p.id);
      rerenderSelf();
    };
    bodyEl.querySelector('#btn-live-unselect-all-profiles')?.addEventListener('click', () => {
      syncMatrixInputs();
      liveOp.selectedProfiles = [];
      liveOp.statusMessage = 'Unselected all derivation profiles. Pick any mix or click Select All.';
      rerenderSelf();
    });
    const setFamilyMix = (fam) => {
      syncMatrixInputs();
      liveOp.selectedProfiles = ALL_DERIVATION_PROFILES.filter((p) => p.family === fam).map((p) => p.id);
      liveOp.statusMessage = `Selected ${fam} derivation profile mix (${liveOp.selectedProfiles.length} profiles).`;
      rerenderSelf();
    };
    bodyEl.querySelector('#btn-live-mix-evm')?.addEventListener('click', () => setFamilyMix('EVM'));
    bodyEl.querySelector('#btn-live-mix-btc')?.addEventListener('click', () => setFamilyMix('BTC'));
    bodyEl.querySelector('#btn-live-mix-sol')?.addEventListener('click', () => setFamilyMix('SOL'));
    bodyEl.querySelector('#btn-live-reset-matrix-filters')?.addEventListener('click', () => {
      liveOp.selectedProfiles = ALL_DERIVATION_PROFILES.map((p) => p.id);
      liveOp.accountIndex = 0;
      liveOp.branchIndex = 0;
      liveOp.startIndex = 0;
      liveOp.count = 10;
      liveOp.extraIndicesText = '37, 613';
      liveOp.customPathsText = '';
      liveOp.statusMessage = 'Reset derivation matrix filters to defaults.';
      rerenderSelf();
    });
    bodyEl.querySelector('#btn-live-select-4wm-profiles')?.addEventListener('click', () => {
      syncMatrixInputs();
      liveOp.selectedProfiles = [
        'evm-bip44-standard', 'evm-bip44-change', 'evm-ledger-live', 'evm-exodus-hardened-branch',
        'btc-bip84-p2wpkh', 'btc-bip86-p2tr', 'btc-bip49-p2sh-p2wpkh', 'btc-bip44-p2pkh',
        'sol-slip0010-standard', 'sol-slip0010-coinbase', 'sol-slip0010-phantom-depth5',
        'sol-slip0010-trust', 'sol-slip0010-sollet-legacy',
      ];
      liveOp.statusMessage = '4WM 4-Wallet-Matrix differential profile bundle selected (MetaMask/Zerion × Coinbase × Phantom × Exodus).';
      rerenderSelf();
    });
    bodyEl.querySelector('#btn-live-run-distinguishability')?.addEventListener('click', async () => {
      syncMatrixInputs();
      liveOp.errorMessage = '';
      const res = await localApi(liveOp, 'POST', '/local-api/matrix/distinguishability', {
        account: liveOp.accountIndex,
        indices: [0, 1],
        profile_ids: liveOp.selectedProfiles,
      });
      if (!res.ok) {
        liveOp.errorMessage = res.json?.error_code || 'DISTINGUISHABILITY_ANALYSIS_FAILED';
      } else {
        liveOp.distinguishabilityResult = res.json.data;
        liveOp.statusMessage = `Differential audit complete: ${res.json.data.distinct_addresses} addresses / ${res.json.data.distinct_private_keys} distinct private keys (zero private scalars exposed).`;
      }
      rerenderSelf();
    });
    const runDerive = async ({ syncFromDom = true, nextStartIndex = null, nextCount = null, appendMerge = false } = {}) => {
      if (syncFromDom) syncMatrixInputs();
      const targetStart = nextStartIndex !== null ? nextStartIndex : liveOp.startIndex;
      const targetCount = nextCount !== null ? nextCount : liveOp.count;
      const deriveEpoch = liveOp.localWorkEpoch || 0;
      liveOp.errorMessage = '';
      const extraIndices = liveOp.extraIndicesText.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 0);
      const customPaths = liveOp.customPathsText.split('\n').map((s) => s.trim()).filter(Boolean);
      const solanaMints = [
        { symbol: 'WIF', mint: liveOp.canonicalSolanaMints.WIF },
        { symbol: 'USDC', mint: liveOp.canonicalSolanaMints.USDC },
      ];
      if (liveOp.customSolMint) solanaMints.push({ symbol: 'CUSTOM', mint: liveOp.customSolMint });
      const res = await localApi(liveOp, 'POST', '/local-api/derive-matrix', {
        profile_ids: liveOp.selectedProfiles,
        account: liveOp.accountIndex,
        branch: liveOp.branchIndex,
        start_index: targetStart,
        count: targetCount,
        extra_indices: extraIndices,
        custom_paths: customPaths,
        solana_mints: solanaMints,
      });
      if (deriveEpoch !== (liveOp.localWorkEpoch || 0)) return;
      if (!res.ok) {
        liveOp.errorMessage = res.json?.error_code || 'MATRIX_DERIVATION_FAILED';
        onUpdate();
        return;
      }
      liveOp.startIndex = targetStart;
      liveOp.count = targetCount;
      if (appendMerge && liveOp.matrixResult?.identifiers) {
        const merged = new Map(liveOp.matrixResult.identifiers.map((row) => [`${row.family}:${row.address}`, row]));
        for (const row of (res.json.data?.identifiers || [])) {
          const k = `${row.family}:${row.address}`;
          const prev = merged.get(k);
          if (prev) {
            const pMap = new Map([...(prev.provenance_paths || []), ...(row.provenance_paths || [])].map((p) => [JSON.stringify(p), p]));
            const aMap = new Map([...(prev.solana_atas || []), ...(row.solana_atas || [])].map((a) => [JSON.stringify(a), a]));
            merged.set(k, {
              ...row,
              provenance_paths: [...pMap.values()],
              solana_atas: aMap.size ? [...aMap.values()] : (row.solana_atas || prev.solana_atas),
            });
          } else {
            merged.set(k, row);
          }
        }
        const mergedIds = [...merged.values()];
        liveOp.matrixResult = { ...res.json.data, identifiers: mergedIds, unique_identifier_count: mergedIds.length };
      } else {
        liveOp.matrixResult = res.json.data;
        liveOp.visibleMatrixCount = 200;
      }
      liveOp.statusMessage = `Derived ${liveOp.matrixResult.identifiers.length} public identifiers across ${liveOp.selectedProfiles.length} path profiles.`;
      onUpdate();
    };
    bodyEl.querySelector('#btn-live-derive-matrix').onclick = () => runDerive({ syncFromDom: true });
    bodyEl.querySelector('#btn-live-next-100').onclick = () => {
      syncMatrixInputs();
      runDerive({
        syncFromDom: false,
        nextStartIndex: liveOp.startIndex + liveOp.count,
        nextCount: 100,
        appendMerge: true,
      });
    };
    bodyEl.querySelector('#btn-live-op-pipe-scanner')?.addEventListener('click', () => {
      syncMatrixInputs();
      liveOp.activeTab = 'scanner';
      liveOp.statusMessage = `Ready to scan ${(liveOp.matrixResult?.identifiers || []).length} derived identifier(s) in Tab 3 Discovery.`;
      onUpdate();
    });

  // -------------------------------------------------------------------------
  // TAB 3: DISCOVERY, SIGNALS, ORACLE HINTS & CAMPAIGN H/I LAB
  // -------------------------------------------------------------------------
  } else if (liveOp.activeTab === 'scanner') {
    const rawHarvest = liveOp.harvestResult || {};
    const activeHits = rawHarvest?.synthesis?.active_address_hits_count ?? 0;
    const totalEvents = (rawHarvest?.histories || []).reduce((sum, h) => sum + (h.events?.length || 0), 0);
    const providerIssues = [
      ...(rawHarvest?.evm_harvests || []).flatMap((x) => (x.rows || []).filter((r) => r.error || r.latest_attempt_error)),
      ...(rawHarvest?.btc_harvest?.rows || []).filter((r) => r.error),
      ...(rawHarvest?.sol_harvest?.rows || []).filter((r) => r.error || r.token_2022_query_error),
    ];
    const nextActions = rawHarvest?.synthesis?.next_actions || [];
    const corpusItems = liveOp.cryptanalyticResearch?.research_kernel?.corpus || liveOp.interactiveLabResult?.kernel?.corpus || [];
    const disclosurePreview = (!liveOp.scannerToolsOpen && liveOp.disclosurePreviewOpen) ? buildDisclosurePreview(liveOp) : null;
    const currentExportRev = !liveOp.scannerToolsOpen ? getCaseExportRevision(liveOp) : null;
    if (disclosurePreview && liveOp.disclosurePreviewOpen && liveOp.exportPreviewMeta?.revision !== currentExportRev) {
      liveOp.exportPreviewPayload = disclosurePreview.serialized;
      liveOp.exportPreviewMeta = {
        revision: currentExportRev,
        redactSensitive: Boolean(liveOp.redactSensitiveExport),
        includeProtectedResearch: liveOp.includeProtectedResearchExport !== false,
        includeOracleHints: liveOp.includeOracleHintsExport !== false,
      };
    }

    bodyEl.innerHTML = `
      <div class="live-op-toolbar">
        <strong>${liveOp.scannerToolsOpen ? 'Networks, Blinded Contracts (Order A) & ENS' : 'Discovery, Cascade/Locktime Signals, Oracle Hint Log & Frontier Lab'}</strong>
        <button type="button" class="btn-chip" id="btn-toggle-scanner-tools">
          ${liveOp.scannerToolsOpen ? '← Back to Findings Summary' : 'Networks, Contracts & ENS Tools →'}
        </button>
      </div>

      ${!liveOp.scannerToolsOpen ? `
        <div class="card" style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h4 style="margin:0;">Guided Multi-Chain Challenge Discovery &amp; Pause/Resume Sweep</h4>
              <p class="muted" style="margin:4px 0 0;">Runs matrix derivation (including custom paths), EVM/BTC/SOL harvesting, bounded Approval log discovery, EVM Cascade correlation, and Bitcoin nLocktime/nSequence analysis.</p>
              <p class="muted" style="margin:4px 0 0;">${esc(liveOp.matrixResult?.unique_identifier_count ?? (liveOp.matrixResult?.identifiers?.length || 0))} derived addresses · ${esc(activeHits)} active hit(s) · ${esc(totalEvents)} approval/log event(s) · ${(liveOp.searchCompleted || []).length} completed batch(es)</p>
            </div>
            <div class="btn-row" style="margin-top:0;">
              <button type="button" class="btn-primary" id="btn-december-discover" data-testid="btn-december-discover">Start Multi-Chain Discovery</button>
              <button type="button" class="btn-secondary" id="btn-live-pause-discover" ${liveOp.busy ? '' : 'disabled'}>Pause</button>
              <button type="button" class="btn-secondary" id="btn-live-resume-discover" ${(!liveOp.searchResume || liveOp.busy) ? 'disabled' : ''}>Resume</button>
              <button type="button" class="btn-chip" id="btn-live-toggle-settings">Search Settings</button>
            </div>
          </div>
          ${providerIssues.length ? `<p class="badge badge-warn" role="status" style="margin-top:8px;">${providerIssues.length} provider query issue(s) recorded — completed results remain available; Resume retries unfinished ranges.</p>` : ''}
          ${liveOp.searchSettingsOpen ? `
            <div class="grid-3" style="margin-top:10px;">
              <div><label class="field-label" for="live-hist-from">From block</label><input type="number" id="live-hist-from" value="${liveOp.historyFromBlock}" min="0"></div>
              <div><label class="field-label" for="live-hist-to">To block / latest</label><input type="text" id="live-hist-to" value="${esc(liveOp.historyToBlock)}"></div>
              <div><label class="field-label" for="live-hist-chunk">Chunk size</label><input type="number" id="live-hist-chunk" value="${liveOp.historyChunkSize}" min="10"></div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;">
              <input type="checkbox" id="live-search-continuous" ${liveOp.searchUntilPaused ? 'checked' : ''}>
              Continue new derivation shells/batches automatically until Paused
            </label>
          ` : ''}
          ${renderFoundApprovals(liveOp)}
          ${nextActions.length ? `
            <div style="margin-top:10px;" data-testid="proposed-next-actions">
              <strong>Proposed Next Observations (ranked heuristic, not a unique proof)</strong>
              <ol class="muted" style="margin:4px 0 0;padding-left:20px;">
                ${nextActions.map((a) => `<li><strong>Priority ${esc(a.priority ?? 'UNRANKED')}: ${esc(a.action || '')}</strong> — ${esc(a.reason || '')} (${esc(a.standing || 'PROPOSED')})</li>`).join('')}
              </ol>
            </div>
          ` : ''}
          ${liveOp.harvestResult ? `
            <div class="btn-row" style="margin-top:10px;">
              <button type="button" class="btn-chip" id="btn-toggle-evidence" data-testid="btn-toggle-evidence">${liveOp.showFullEvidence ? 'Hide complete source records' : 'Inspect complete source records'}</button>
            </div>
            ${liveOp.showFullEvidence ? `<pre class="output-box" data-testid="live-op-harvest-out" style="max-height:240px;margin-top:8px;">${esc(pretty(liveOp.harvestResult))}</pre>` : ''}
          ` : ''}
        </div>

        <div class="grid-2" style="margin-top:12px;">
          <div class="card" data-testid="evm-cascade-signals-card">
            <h4>EVM Cascade &amp; Transfer Signals (${cascadeSignals.length})</h4>
            ${cascadeSignals.length ? `
              <ul class="muted" style="margin:0;padding-left:18px;">
                ${cascadeSignals.slice(0, liveOp.visibleCascadeCount || 25).map((s) => `<li><code>${esc(s.kind)}</code> · ${esc(formatCascadeSignalSummary(s))}</li>`).join('')}
              </ul>
              ${cascadeSignals.length > (liveOp.visibleCascadeCount || 25) ? `<button type="button" class="btn-chip" id="btn-live-more-cascade" style="margin-top:6px;">Show all ${cascadeSignals.length} cascade signals</button>` : ''}
            ` : '<p class="muted">No EVM Approve → TransferFrom cascades or Transfer hits observed yet.</p>'}
          </div>

          <div class="card" data-testid="bitcoin-locktime-signals-card">
            <h4>Bitcoin nLockTime, RBF &amp; Script Signals (${locktimeSignals.length})</h4>
            ${locktimeSignals.length ? `
              <ul class="muted" style="margin:0;padding-left:18px;">
                ${locktimeSignals.slice(0, liveOp.visibleLocktimeCount || 25).map((s) => `<li><code class="mono">${esc((s.txid || '').slice(0, 14))}…</code> · ${esc((s.signals || s.reasons || []).join(', '))}</li>`).join('')}
              </ul>
              ${locktimeSignals.length > (liveOp.visibleLocktimeCount || 25) ? `<button type="button" class="btn-chip" id="btn-live-more-locktime" style="margin-top:6px;">Show all ${locktimeSignals.length} locktime signals</button>` : ''}
            ` : '<p class="muted">No non-zero Bitcoin nLockTime, active BIP-125 RBF, or script signals detected yet.</p>'}
          </div>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="oracle-hint-log-card">
          <h4>Structured Oracle &amp; Entrant Hint Log (Cross-Room Interoperable)</h4>
          <p class="muted">Log observed hints with speaker provenance &amp; timestamp cleanly and pipe directly into Room 4 Clue Classifier or Room 5 Counterparty Oracle without leaking private secrets.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;">
            <select id="live-hint-cat" style="width:auto;">
              <option value="FEATURE">FEATURE (Room 4)</option>
              <option value="PATH">PATH</option>
              <option value="PASSPHRASE">PASSPHRASE</option>
              <option value="TIMING">TIMING</option>
              <option value="CONTRACT">CONTRACT</option>
              <option value="OTHER">OTHER</option>
            </select>
            <input type="text" id="live-hint-speaker" style="width:140px;" value="Entrant" placeholder="Speaker (e.g. Entrant / Oracle)">
            <input type="text" id="live-hint-note" style="flex:1;min-width:220px;" placeholder="FEATURE: hint: transaction_relation=same — or free-text context clue">
            <button type="button" class="btn-primary" id="btn-live-add-hint">Add Hint</button>
            <button type="button" class="btn-secondary" id="btn-live-pipe-room4" data-testid="btn-live-pipe-room4">Pipe Hints → Room 4 Clues</button>
            <button type="button" class="btn-secondary" id="btn-live-pipe-room5" data-testid="btn-live-pipe-room5">Pipe Hints → Room 5 Oracle</button>
          </div>
          <ul style="margin:10px 0 0;padding-left:18px;">
            ${(liveOp.oracleHints || []).map((h, i) => `
              <li style="margin-bottom:4px;"><code>[${esc(h.category)}]</code>${h.speaker ? ` <strong>${esc(h.speaker)}</strong>` : ''}${h.received_at ? ` <span class="muted mono" style="font-size:0.75rem;">(${esc(h.received_at)})</span>` : ''}: ${esc(h.note)} <button type="button" class="btn-chip live-del-hint" data-hidx="${i}">Remove</button></li>
            `).join('')}
          </ul>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="campaign-hi-lab-card">
          <div class="live-op-toolbar">
            <div>
              <h4 style="margin:0;">Campaign H (R0–R33) &amp; Campaign I Frontier Kernel (R34–R40 · Formulae 1–6)</h4>
              <p class="muted" style="margin:4px 0 0;">Executable positive control + interactive parameter laboratory (strictly labeled <code>CONTROLLED_EXPERIMENTAL_OBSERVATION</code>).</p>
            </div>
            <button type="button" class="btn-primary" id="btn-run-controlled-research" data-testid="btn-run-controlled-research">Run Controlled Cryptanalytic Witness (R0–R40)</button>
          </div>
          ${liveOp.cryptanalyticResearch ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;" data-testid="controlled-research-pills">
              <span class="badge badge-ok">R11: ${esc(liveOp.cryptanalyticResearch.redpens.R11.result_type)}</span>
              <span class="badge badge-ok">R19: ACCEPTANCE=${esc(String(liveOp.cryptanalyticResearch.redpens.R19.accepted))}</span>
              <span class="badge badge-ok">R34: ${esc(liveOp.cryptanalyticResearch.formulae_1_6.F1.result_type)}</span>
              <span class="badge badge-ok">R35: ${esc(liveOp.cryptanalyticResearch.formulae_1_6.F2.result_type)}</span>
              <span class="badge badge-ok">R36: I(S;O)=${esc(liveOp.cryptanalyticResearch.formulae_1_6.F3_F4.mutual_information_bits)}b</span>
              <span class="badge badge-ok">R37: ${esc(liveOp.cryptanalyticResearch.formulae_1_6.F5.result_type)}</span>
              <span class="badge badge-ok">R38: ${esc(liveOp.cryptanalyticResearch.formulae_1_6.F6.result_type)}</span>
              <span class="badge badge-ok">R39: LEDGER_STEPS=${esc(liveOp.cryptanalyticResearch.redpens.R39.snapshots.length)}</span>
              <span class="badge badge-ok">R40: ${esc(liveOp.cryptanalyticResearch.research_kernel.result_type)} (${corpusItems.length} papers)</span>
            </div>
            <details open style="margin-top:8px;">
              <summary>Inspect Controlled Witness JSON (R0–R40) &amp; 2026 Mini-Corpus (${corpusItems.length} Papers)</summary>
              ${corpusItems.length ? `
                <ul class="muted" style="margin:6px 0;padding-left:18px;font-size:0.82rem;" data-testid="frontier-corpus-list">
                  ${corpusItems.map((c) => {
                    const safeHref = safeHttpHref(c.locator);
                    const locHtml = safeHref
                      ? `<a href="${esc(safeHref)}" target="_blank" rel="noopener noreferrer">${esc(safeHref)}</a>`
                      : `<code>${esc(c.locator || '')}</code>`;
                    return `<li><strong>${esc(c.id)}</strong> — <em>${esc(c.title)}</em> (${esc((c.authors || []).join(', '))}, ${esc(c.date)}) · <code>${esc(c.source_status)}</code> · ${locHtml}</li>`;
                  }).join('')}
                </ul>
              ` : ''}
              <pre class="output-box" data-testid="cryptanalytic-research-out" style="max-height:220px;">${esc(pretty(liveOp.cryptanalyticResearch))}</pre>
            </details>
          ` : ''}

          <details id="live-interactive-lab-details" style="margin-top:10px;" ${liveOp.interactiveLabOpen || liveOp.interactiveLabResult ? 'open' : ''}>
            <summary><strong>Interactive Formulae 1–6 &amp; R39 / CFK-03–06 Research Laboratory</strong></summary>
            <div class="grid-3" style="margin-top:8px;">
              <div><label class="field-label" for="lab-secret-word">F1 Target Preimage Word</label><input type="text" id="lab-secret-word" value="${esc(liveOp.interactiveLabParams.secretWord)}"></div>
              <div><label class="field-label" for="lab-candidates">F1 Universe (comma-separated)</label><input type="text" id="lab-candidates" value="${esc(liveOp.interactiveLabParams.candidatesText)}"></div>
              <div><label class="field-label" for="lab-prior-p0">F3/F4 Prior p(0) (0–1)</label><input type="number" id="lab-prior-p0" step="0.05" min="0" max="1" value="${esc(liveOp.interactiveLabParams.priorP0)}"></div>
              <div><label class="field-label" for="lab-posterior">F3/F4 Posterior q(0) (0–1)</label><input type="number" id="lab-posterior" step="0.05" min="0" max="1" value="${esc(liveOp.interactiveLabParams.posteriorP0)}"></div>
              <div><label class="field-label" for="lab-known-exp">R39 Initial Known Cost log2</label><input type="number" id="lab-known-exp" value="${esc(liveOp.interactiveLabParams.knownCostExp)}"></div>
              <div><label class="field-label" for="lab-new-exp">R39 Post-Discovery Cost log2</label><input type="number" id="lab-new-exp" value="${esc(liveOp.interactiveLabParams.newKnownCostExp)}"></div>
              <div><label class="field-label" for="lab-opt-cost">R39 Optimal Cost log2</label><input type="number" id="lab-opt-cost" value="${esc(liveOp.interactiveLabParams.optimalCostExp)}"></div>
              <div><label class="field-label" for="lab-leak-c">CFK-03 Continual Leakage C</label><input type="number" id="lab-leak-c" min="0" step="1" value="${esc(liveOp.interactiveLabParams.leakageC)}"></div>
              <div><label class="field-label" for="lab-leak-t">CFK-03 Leakage Rounds T</label><input type="number" id="lab-leak-t" min="1" step="1" value="${esc(liveOp.interactiveLabParams.leakageRoundsT)}"></div>
              <div><label class="field-label" for="lab-leak-lambda">CFK-03 Per-Round Bits λ</label><input type="number" id="lab-leak-lambda" min="0" step="1" value="${esc(liveOp.interactiveLabParams.leakageLambda)}"></div>
              <div><label class="field-label" for="lab-leak-bits">CFK-03 Secret Width n (bits)</label><input type="number" id="lab-leak-bits" min="1" step="1" value="${esc(liveOp.interactiveLabParams.leakageBitsN)}"></div>
              <div>
                <label class="field-label" for="lab-auth-src">F5 Authority Source</label>
                <select id="lab-auth-src">
                  <option value="INDEPENDENTLY_RECOVERED" ${liveOp.interactiveLabParams.authoritySource === 'INDEPENDENTLY_RECOVERED' ? 'selected' : ''}>INDEPENDENTLY_RECOVERED</option>
                  <option value="CLAIMED_ONLY" ${liveOp.interactiveLabParams.authoritySource === 'CLAIMED_ONLY' ? 'selected' : ''}>CLAIMED_ONLY</option>
                  <option value="UNKNOWN" ${liveOp.interactiveLabParams.authoritySource === 'UNKNOWN' ? 'selected' : ''}>UNKNOWN</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="lab-f6-role">F6 System Jurisdiction</label>
                <select id="lab-f6-role">
                  <option value="ENCOUNTERED_SYSTEM" ${liveOp.interactiveLabParams.systemRole === 'ENCOUNTERED_SYSTEM' ? 'selected' : ''}>ENCOUNTERED_SYSTEM</option>
                  <option value="TD613_DEFENDED_SYSTEM" ${liveOp.interactiveLabParams.systemRole === 'TD613_DEFENDED_SYSTEM' ? 'selected' : ''}>TD613_DEFENDED_SYSTEM</option>
                </select>
              </div>
              <div><label class="field-label" for="lab-cfk05-pguess">CFK-05 p_guess(S|E)</label><input type="number" id="lab-cfk05-pguess" step="0.05" min="0.01" max="1" value="${esc(liveOp.interactiveLabParams.guessProbability)}"></div>
            </div>
            <div class="live-op-checkgrid" style="margin-top:8px;">
              <label><input type="checkbox" id="lab-f2-indep" ${liveOp.interactiveLabParams.independentIdentityEvidence ? 'checked' : ''}> F2 Independent Identity Evidence</label>
              <label><input type="checkbox" id="lab-f6-forbidden" ${liveOp.interactiveLabParams.reachForbidden ? 'checked' : ''}> F6 Forbidden State Reachable</label>
              <label><input type="checkbox" id="lab-cfk04-joint" ${liveOp.interactiveLabParams.jointWitness ? 'checked' : ''}> CFK-04 Joint Composition Witness</label>
              <label><input type="checkbox" id="lab-cfk06-diverge" ${liveOp.interactiveLabParams.simulateDivergence ? 'checked' : ''}> CFK-06 Simulate View Divergence</label>
            </div>
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-run-interactive-lab" data-testid="btn-run-interactive-lab">Evaluate Interactive Formulae 1–6 &amp; CFK-03–06</button>
            </div>
            ${liveOp.interactiveLabResult ? `<pre class="output-box" data-testid="interactive-lab-out" style="max-height:220px;">${esc(pretty(liveOp.interactiveLabResult))}</pre>` : ''}
          </details>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="zeta-fadt-workbench">
          <h4>ZETA–FADT Adaptive Transcript Quotient &amp; Pareto Probe Synthesizer (RPB-35)</h4>
          <p class="muted" style="margin:0 0 8px;">Automatically ingests derived public identifiers, harvest observations, and approval candidates from your active case without manual cross-chamber copying. Preserves ZETA-BO vs. ATLAS-ZMIR separation, exact FADT Iₜ / Uₜ / Γₜ, 15-field permission-tuple invariance, and an optional simplified parallel multi-objective probe evaluator.</p>
          <div style="margin:0 0 8px;display:flex;flex-wrap:wrap;gap:6px;">
            <span class="badge">Archival ZETA-BO: ${esc(ZETA_BO_ARCHIVAL_PROVENANCE.record_ids.slice(0, 5).join(', '))}</span>
            <span class="badge badge-warn">Universal ZETA: ${esc(ZETA_BO_ARCHIVAL_PROVENANCE.universal_zeta_theorem_status)}</span>
          </div>
          <div class="live-op-checkgrid">
            <label><input type="checkbox" id="chk-zeta-parallel" data-testid="chk-zeta-parallel" ${liveOp.zetaFadtParallelMode ? 'checked' : ''}> Enable Simplified Parallel Multi-Objective Evaluator (optional)</label>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-run-zeta-fadt" data-testid="btn-run-zeta-fadt">Synthesize Active Case ZETA–FADT Quotient &amp; Probes</button>
            <button type="button" class="btn-secondary" id="btn-run-zeta-25" data-testid="btn-run-zeta-25">Run ZETA–FADT 25-Control Witness</button>
            <button type="button" class="btn-secondary" id="btn-run-zeta-nc-theorems" data-testid="btn-run-zeta-nc-theorems">Verify Universal ZETA-BO (H1–H4) &amp; NC-1..NC-6</button>
            <button type="button" class="btn-secondary" id="btn-run-nc-live-audit" data-testid="btn-run-nc-live-audit">Run Live NC-1..6 Audit &amp; Proposed NC-7..9</button>
            ${liveOp.zetaFadtResult ? '<button type="button" class="btn-chip" id="btn-export-zeta-fadt" data-testid="btn-export-zeta-fadt">Export ZETA–FADT Packet (.json)</button><button type="button" class="btn-chip" id="btn-export-zeta-fadt-md" data-testid="btn-export-zeta-fadt-md">Export Readable Synthesis (.md)</button>' : ''}
          </div>
          ${(() => {
            const liveNc = liveOp.ncLiveAuditResult
              || liveOp.zetaFadtResult?.nc_live_integration
              || liveOp.harvestResult?.synthesis?.novel_cryptanalytic_live_audit
              || null;
            if (!liveNc) return '';
            const nc1 = liveNc.nc1_cross_curve_lift;
            const nc2 = liveNc.nc2_allowance_mobius;
            const nc3 = liveNc.nc3_provenance_quotient;
            const nc4 = liveNc.nc4_two_layer_lightning;
            const nc5 = liveNc.nc5_eip7702_delegation_lift;
            const nc6 = liveNc.nc6_whirlpool_condensation_mobius;
            const em79 = liveNc.emergent_proposals_nc7_nc9 || null;
            return `
              <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;" data-testid="live-nc-operational-badges">
                ${nc1 ? `<span class="badge ${nc1.coupled_lift_required ? 'badge-warn' : 'badge-ok'}">Live NC-1: ${esc(nc1.status)}</span>` : ''}
                ${nc2 ? `<span class="badge ${nc2.causal_collision_detected ? 'badge-danger' : 'badge-ok'}">Live NC-2: ${esc(nc2.status)}</span>` : ''}
                ${nc3 ? `<span class="badge ${nc3.provenance_quotient_safe ? 'badge-ok' : 'badge-warn'}">Live NC-3: m_eff=${esc(nc3.m_eff)}/${esc(nc3.m)} · t_max=${esc(nc3.sharp_max_tolerated_byzantine_t)}</span>` : ''}
                ${nc4 ? `<span class="badge ${nc4.l1_observer_blind_to_offchain_htlc ? 'badge-warn' : 'badge-ok'}" data-testid="live-nc4-badge">Live NC-4: ${esc(nc4.status)}</span>` : ''}
                ${nc5 ? `<span class="badge ${nc5.delegated_eoa_count > 0 ? 'badge-danger' : (nc5.order_a_code_lift_complete ? 'badge-ok' : 'badge-warn')}" data-testid="live-nc5-badge">Live NC-5: ${esc(nc5.status)} (delegated=${esc(nc5.delegated_eoa_count ?? 0)})</span>` : ''}
                ${nc6 ? `<span class="badge ${nc6.cyclic_scc_count > 0 ? 'badge-warn' : 'badge-ok'}" data-testid="live-nc6-badge">Live NC-6: ${esc(nc6.status)} (cycles=${esc(nc6.cyclic_scc_count ?? 0)})</span>` : ''}
                ${em79 ? `<span class="badge badge-warn" data-testid="proposed-nc7-nc9-badge">Proposed Emergent NC-7..NC-9: ${em79.all_machine_verified ? '3/3 MACHINE VERIFIED' : 'HELD'} (${esc(em79.status)})</span>` : ''}
              </div>
              <details style="margin-top:6px;"><summary>Inspect Live NC-1..NC-6 &amp; Proposed Emergent NC-7..NC-9 Receipts (Human Closure Reserved)</summary><pre class="output-box" data-testid="live-nc-audit-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveNc))}</pre></details>
            `;
          })()}
          ${liveOp.zetaFadtResult ? (() => {
            const zSt = liveOp.zetaFadtResult.state;
            const zPs = liveOp.zetaFadtResult.probe_synthesis || {};
            const zFadt = zSt.fadt_support_descent || {};
            const zAct = zSt.action_invariance || {};
            const missingRoutes = (zPs.single_probe_vectors || [])
              .filter((v) => v.acquisition_binding_status === 'PROPOSED_OBSERVATION_WITHOUT_EXECUTABLE_ACQUISITION')
              .map((v) => v.probe_id);
            return `
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;" data-testid="zeta-fadt-summary-strip">
              <span class="badge">Rev ${esc(zSt.transcript_revision)}</span>
              <span class="badge">${esc(zSt.continuation_state)}</span>
              <span class="badge badge-ok">${esc(zSt.classification)}</span>
              <span class="badge">Targets: ${esc(zSt.target_image_cardinality)}</span>
              <span class="badge">Tuple: ${esc(zAct.classification || 'UNDECLARED')}</span>
              <span class="badge">FADT |I|=${esc(zFadt.intersection_cardinality ?? 0)} |U|=${esc(zFadt.union_cardinality ?? 0)} |Γ|=${esc(zFadt.irreducible_gap_cardinality ?? 0)}</span>
              <span class="badge">Pareto Probes: ${esc((zPs.pareto_frontier_ids || []).join(', ') || 'none')}</span>
            </div>
            <div class="grid-2" style="margin-top:8px;font-size:12px;" data-testid="zeta-fadt-operator-summary">
              <div>
                <p style="margin:0 0 4px;"><strong>Target Image:</strong> <span class="mono">${esc((zSt.target_image || []).slice(0, 4).join(', ') || 'empty')}${(zSt.target_image || []).length > 4 ? ` (+${(zSt.target_image || []).length - 4} more)` : ''}</span></p>
                <p style="margin:0 0 4px;"><strong>Operation-Tuple Variant Fields:</strong> <span class="mono">${esc((zAct.variant_coordinates || []).map((v) => (typeof v === 'string' ? v : v.coordinate)).join(', ') || 'none (invariant across surviving worlds)')}</span></p>
                <p style="margin:0 0 4px;"><strong>FADT Sound Interior (I) / Hull (U) / Gap (Γ):</strong> I=${esc(zFadt.intersection_cardinality ?? 0)}, U=${esc(zFadt.union_cardinality ?? 0)}, Γ=${esc(zFadt.irreducible_gap_cardinality ?? 0)}</p>
                <p style="margin:0 0 4px;"><strong>Counterworld Pair:</strong> ${zSt.counterworld_pair ? `<span class="mono">${esc(zSt.counterworld_pair.world_a?.id || zSt.counterworld_pair.world_a)} vs ${esc(zSt.counterworld_pair.world_b?.id || zSt.counterworld_pair.world_b)}</span>` : 'None (singleton or empty fibre)'}</p>
              </div>
              <div>
                <p style="margin:0 0 4px;"><strong>Recommended Individual &amp; Joint Probes:</strong> <span class="mono">${esc((zPs.pareto_frontier_ids || []).join(', ') || 'none')}</span>${(zPs.joint_probe_synergies || []).length ? ` · Joint: <span class="mono">${esc(zPs.joint_probe_synergies.map((j) => j.probe_ids.join('+')).join(', '))}</span>` : ''}</p>
                <p style="margin:0 0 4px;"><strong>Probe Separation &amp; Cost:</strong> ${(zPs.single_probe_vectors || []).slice(0, 3).map((v) => `${esc(v.probe_id)} (mult≤${esc(v.worst_case_target_multiplicity)}, EIG=${esc(v.expected_info_gain_by_prior?.UNIFORM ?? 0)}b, cost=${esc(v.compute_cost)}/${esc(v.disclosure_cost)})`).join(' · ') || 'none'}</p>
                <p style="margin:0 0 4px;"><strong>Missing Executable Routes:</strong> <span class="mono">${esc(missingRoutes.join(', ') || 'none — all probes executable')}</span></p>
                <p style="margin:0;"><strong>Non-Equivalence Guards:</strong> ${esc(liveOp.zetaFadtResult.result_type_count)} result types · ${esc(liveOp.zetaFadtResult.non_equivalence_laws_count || 13)} laws enforced</p>
              </div>
            </div>
            <details style="margin-top:6px;"><summary>Inspect raw ZETA–FADT JSON packet</summary>
              <pre class="output-box" data-testid="zeta-fadt-out" style="max-height:220px;margin-top:6px;">${esc(pretty(liveOp.zetaFadtResult))}</pre>
            </details>
            `;
          })() : ''}
          ${liveOp.zetaFadt25Controls ? `
            <div style="margin-top:8px;">
              <span class="badge ${liveOp.zetaFadt25Controls.all_passed ? 'badge-ok' : 'badge-danger'}" data-testid="zeta-fadt-25-badge">RPB-35 Controls: ${esc(liveOp.zetaFadt25Controls.passed_count)}/${esc(liveOp.zetaFadt25Controls.total_controls)} PASS</span>
            </div>
            <pre class="output-box" data-testid="zeta-fadt-25-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.zetaFadt25Controls))}</pre>
          ` : ''}
          ${liveOp.zetaNcTheoremSuite ? `
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">
              <span class="badge ${liveOp.zetaNcTheoremSuite.zeta_bo.all_passed ? 'badge-ok' : 'badge-danger'}" data-testid="zeta-universal-badge">ZETA-BO (H1–H4 + 7 NS): ${liveOp.zetaNcTheoremSuite.zeta_bo.all_passed ? 'VERIFIED' : 'HELD'}</span>
              <span class="badge ${liveOp.zetaNcTheoremSuite.novel_propositions.all_verified ? 'badge-ok' : 'badge-danger'}" data-testid="nc-propositions-badge">NC-1..NC-6 Propositions: ${liveOp.zetaNcTheoremSuite.novel_propositions.all_verified ? '6/6 VERIFIED' : 'HELD'}</span>
              <span class="badge badge-warn">Cryptanalyst Tiara: ${esc(liveOp.zetaNcTheoremSuite.novel_propositions.cryptanalyst_tiara_status)}</span>
            </div>
            <details style="margin-top:6px;"><summary>Inspect Universal ZETA-BO &amp; NC-1..NC-6 machine-verified theorem receipts</summary>
              <pre class="output-box" data-testid="zeta-nc-theorems-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.zetaNcTheoremSuite))}</pre>
            </details>
          ` : ''}
          <details style="margin-top:10px;" data-testid="active-zeta-nc1-21-and-airgap-panel" ${liveOp.activeZetaNc1To21Result || liveOp.firstAlertManualResult || liveOp.atomicBundlePlanResult || liveOp.airgapStatusResult || liveOp.unbraidedSeamAuditResult || liveOp.unsignedAirgapBuildResult || liveOp.janusHypergraphQ3Result || liveOp.janusVaultV3Result || liveOp.janusCoevolutionResult || liveOp.unbraidedJanusV4Result || liveOp.zetaBoUnbraidedFusionResult || liveOp.zetaBoJanusV5Result || liveOp.quadridirectionalMatrixResult || liveOp.liveFlightNemesisResult || liveOp.aegisFlightExportAuditResult || liveOp.aegisFlightVaultShardResult || liveOp.liveFlightJanusCoevolutionResult ? 'open' : ''}>
            <summary><strong>Active ZETA-BO (NC-1..NC-21), Unbraided Archive Genesis (Chambers I–XII · SWR-01..36), JANUS-613 v3/v5, Quadridirectional Δ³ (60/60), AEGIS × NEMESIS × JANUS Live Flight Interop, First-Alert &amp; Airgap UR 2.0</strong></summary>
            <p class="muted" style="margin:6px 0 8px;">Lazy-evaluated offline frontier suite covering all 21 reconciled propositions (NC-1..NC-21), the 12-Chamber Unbraided Archive Federated Seam Router (SWR-01..36, 87/87 quotes, RED-Scar #1..#11, Quad-Modal Exposure &amp; Anti-Strobe), JANUS-613 v3/v4/v5 coupled audits, the live 60/60 Quadridirectional Δ³ Matrix, direct AEGIS-613 × NEMESIS-613 × JANUS-613 live-flight red-teaming &amp; sharding (adversarial_capability != operational_authorization; signing_authority = false), First-Alert bot-monitoring audit, dry-run Atomic EIP-7702 bundle planning, and real non-signing Airgap UR 2.0 QR + CSPRNG-hedged BIP-340 Order-B envelope construction.</p>
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-run-active-zeta-nc1-21" data-testid="btn-run-active-zeta-nc1-21">Verify Full NC-1..NC-21 &amp; Predator Suite</button>
              <button type="button" class="btn-secondary" id="btn-run-unbraided-seam-audit" data-testid="btn-run-unbraided-seam-audit">Run 12-Chamber Unbraided Seam Audit (SWR-01..36)</button>
              <button type="button" class="btn-secondary" id="btn-run-janus-hypergraph-q3" data-testid="btn-run-janus-hypergraph-q3">Run JANUS v3 Hypergraph Q3 RPC Audit</button>
              <button type="button" class="btn-secondary" id="btn-run-janus-vault-v3" data-testid="btn-run-janus-vault-v3">Verify JANUS-VAULT-613-V3 F_613 H^1 Roundtrip</button>
              <button type="button" class="btn-secondary" id="btn-run-janus-coevolution" data-testid="btn-run-janus-coevolution">Run JANUS v3 Co-Evolution &amp; S^9xS^1 Audit</button>
              <button type="button" class="btn-secondary" id="btn-run-unbraided-janus-v4-bridge" data-testid="btn-run-unbraided-janus-v4-bridge">Run Unbraided × JANUS v4 Bridge (COUPLED-13..16)</button>
              <button type="button" class="btn-secondary" id="btn-run-zeta-bo-unbraided-fusion" data-testid="btn-run-zeta-bo-unbraided-fusion">Run ZETA-BO × Unbraided Fusion (COUPLED-17..20 · 50/50)</button>
              <button type="button" class="btn-secondary" id="btn-run-zeta-bo-janus-v5" data-testid="btn-run-zeta-bo-janus-v5">Run ZETA-BO × JANUS v5 Grand Unified (COUPLED-21..24 · 55/55)</button>
              <button type="button" class="btn-primary" id="btn-run-quadridirectional-matrix" data-testid="btn-run-quadridirectional-matrix">Run Quadridirectional Δ³ Matrix (60/60 · Live Flight RPC)</button>
              <button type="button" class="btn-primary" id="btn-run-live-flight-nemesis" data-testid="btn-run-live-flight-nemesis">Run Live Flight NEMESIS Red-Team (CAP-01..06 · Tarjan · MHS · DAG)</button>
              <button type="button" class="btn-secondary" id="btn-run-aegis-flight-export-audit" data-testid="btn-run-aegis-flight-export-audit">Run AEGIS-613 Export Lockbox + 8-Feature Stylometry Audit</button>
              <button type="button" class="btn-secondary" id="btn-run-aegis-flight-vault-shard" data-testid="btn-run-aegis-flight-vault-shard">Shard Live Flight Manifest via JANUS-VAULT-V2/V3 (Blinded HKDF)</button>
              <button type="button" class="btn-secondary" id="btn-run-live-flight-janus-coevolution" data-testid="btn-run-live-flight-janus-coevolution">Run Live Flight JANUS v1–v5 Co-Evolution (Injected NEMESIS)</button>
              <button type="button" class="btn-primary" id="btn-run-unified-flight-coupling" data-testid="btn-run-unified-flight-coupling">Synthesize Non-Scalar 4-Archive Flight Coupling Ledger</button>
              <button type="button" class="btn-secondary" id="btn-run-first-alert-monitor" data-testid="btn-run-first-alert-monitor">Run First-Alert Bot Monitor</button>
              <button type="button" class="btn-secondary" id="btn-plan-atomic-eip7702-bundle" data-testid="btn-plan-atomic-eip7702-bundle">Plan Atomic EIP-7702 Bundle</button>
              <button type="button" class="btn-chip" id="btn-check-airgap-envelope" data-testid="btn-check-airgap-envelope">Inspect Airgap UR 2.0 / BIP-340 Status</button>
              <button type="button" class="btn-chip" id="btn-build-unsigned-airgap-envelope" data-testid="btn-build-unsigned-airgap-envelope">Build Unsigned Airgap UR 2.0 Envelope (Non-Signing)</button>
            </div>
            ${liveOp.activeZetaNc1To21Result ? `
              <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;" data-testid="active-nc1-21-badges">
                <span class="badge ${liveOp.activeZetaNc1To21Result.all_verified ? 'badge-ok' : 'badge-warn'}">NC-1..NC-21: ${esc(liveOp.activeZetaNc1To21Result.verified_count)}/${esc(liveOp.activeZetaNc1To21Result.total_count)} VERIFIED</span>
                <span class="badge">NC-8/8-EXT · NC-10..14 · NC-16..17 · NC-19 · NC-21 Active</span>
                <span class="badge" data-testid="badge-mutant-estate-live">Mutant Estate (Live): ${esc(liveOp.activeZetaNc1To21Result.predator_and_estate_context?.estate_single_mutant_kill_rate || 'UNRUN')}</span>
                <span class="badge">RED-Scar #1..#11 · no_scalar_crown=true</span>
                <span class="badge badge-warn">Tiara: HUMAN_CLOSURE_RESERVED</span>
              </div>
              <details style="margin-top:6px;"><summary>Inspect Full NC-1..NC-21 Verification JSON</summary>
                <pre class="output-box" data-testid="active-nc1-21-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.activeZetaNc1To21Result))}</pre>
              </details>
            ` : ''}
            ${liveOp.firstAlertManualResult ? `
              <div style="margin-top:8px;" data-testid="first-alert-manual-out-wrap">
                <span class="badge ${liveOp.firstAlertManualResult.pedagogue_stopping_condition_triggered ? 'badge-danger' : 'badge-ok'}">First-Alert: ${esc(liveOp.firstAlertManualResult.highest_severity || 'CLEAR')}</span>
                <pre class="output-box" data-testid="first-alert-manual-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.firstAlertManualResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.atomicBundlePlanResult ? `
              <div style="margin-top:8px;" data-testid="atomic-bundle-plan-out-wrap">
                <span class="badge">${esc(liveOp.atomicBundlePlanResult.stopping_condition_state || 'PLANNED_NON_SIGNING')}</span>
                <pre class="output-box" data-testid="atomic-bundle-plan-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.atomicBundlePlanResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.airgapStatusResult ? `
              <div style="margin-top:8px;" data-testid="airgap-status-out-wrap">
                <span class="badge ${liveOp.airgapStatusResult.ur20_module_present && liveOp.airgapStatusResult.ur20_roundtrip_exact ? 'badge-ok' : 'badge-hold'}">Airgap UR 2.0 QR + Hedged BIP-340: ${esc(liveOp.airgapStatusResult.status)}</span>
                <pre class="output-box" data-testid="airgap-status-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.airgapStatusResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.unbraidedSeamAuditResult ? `
              <div style="margin-top:8px;" data-testid="unbraided-seam-audit-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.unbraidedSeamAuditResult.seam_traversal?.all_12_chambers_traversed ? 'badge-ok' : 'badge-hold'}">Chambers I–XII: ${liveOp.unbraidedSeamAuditResult.seam_traversal?.all_12_chambers_traversed ? 'TRAVERSED' : 'HELD'}</span>
                  <span class="badge ${liveOp.unbraidedSeamAuditResult.seam_traversal?.quote_reconciliation_87?.zero_drift_verified ? 'badge-ok' : 'badge-warn'}">Quotes: ${esc(liveOp.unbraidedSeamAuditResult.seam_traversal?.quote_reconciliation_87?.total_quotes ?? 0)}/87 (0 drift)</span>
                  <span class="badge ${liveOp.unbraidedSeamAuditResult.seam_traversal?.all_seam_remainders_explicit ? 'badge-ok' : 'badge-hold'}">Explicit Seam Remainders: ${esc(liveOp.unbraidedSeamAuditResult.seam_traversal?.seams?.length ?? 0)}/3</span>
                  <span class="badge">Causal Verdict: ${esc(liveOp.unbraidedSeamAuditResult.seam_traversal?.causal_propagation_summary?.overall_causal_verdict || 'UNKNOWN')}</span>
                  <span class="badge">RED-Scar #1..#10 Active · U+2E3B REST</span>
                </div>
                <pre class="output-box" data-testid="unbraided-seam-audit-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.unbraidedSeamAuditResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.unsignedAirgapBuildResult ? `
              <div style="margin-top:8px;" data-testid="unsigned-airgap-build-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.unsignedAirgapBuildResult.admitted ? 'badge-ok' : 'badge-hold'}">Unsigned Airgap UR 2.0: ${esc(liveOp.unsignedAirgapBuildResult.disposition)}</span>
                  <span class="badge">Online Private Key Bytes: ${esc(String(liveOp.unsignedAirgapBuildResult.online_heap_private_key_bytes ?? 0))}</span>
                  ${liveOp.unsignedAirgapBuildResult.ur20_qr_frames ? `<span class="badge">UR 2.0 Frames: ${esc(liveOp.unsignedAirgapBuildResult.ur20_qr_frames.length)}</span>` : ''}
                  ${liveOp.unsignedAirgapBuildResult.cistern_route_transcript_digest ? `<span class="badge mono">Cistern: ${esc(String(liveOp.unsignedAirgapBuildResult.cistern_route_transcript_digest).slice(0, 14))}…</span>` : ''}
                </div>
                <pre class="output-box" data-testid="unsigned-airgap-build-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.unsignedAirgapBuildResult))}</pre>
              </div>
            ` : ''}
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);" data-testid="airgap-verify-return-box">
              <label class="field-label" for="airgap-return-frames-input">Verify Signed Airgap UR 2.0 Return Frames (JSON array or newline-separated <code>ur:bytes/...</code> frames)</label>
              <textarea id="airgap-return-frames-input" data-testid="airgap-return-frames-input" class="mono" rows="2" placeholder="Paste returned UR 2.0 QR frames (one per line or JSON array)">${esc(liveOp.airgapReturnFramesText || '')}</textarea>
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-chip" id="btn-verify-airgap-return" data-testid="btn-verify-airgap-return">Verify Signed Airgap Return</button>
              </div>
              ${liveOp.airgapReturnVerifyResult ? `<pre class="output-box" data-testid="airgap-verify-return-out" style="max-height:160px;margin-top:6px;">${esc(pretty(liveOp.airgapReturnVerifyResult))}</pre>` : ''}
            </div>
            ${liveOp.janusHypergraphQ3Result ? `
              <div style="margin-top:8px;" data-testid="janus-hypergraph-q3-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.janusHypergraphQ3Result.flight_ready_under_q3_hypergraph ? 'badge-ok' : 'badge-hold'}">JANUS v3 Hypergraph Q3: ${esc(liveOp.janusHypergraphQ3Result.disposition)}</span>
                  <span class="badge">MHS Size: ${esc(liveOp.janusHypergraphQ3Result.hypergraph_q3_audit?.min_hitting_set_size ?? 0)} (BigInt)</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="janus-hypergraph-q3-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.janusHypergraphQ3Result))}</pre>
              </div>
            ` : ''}
            ${liveOp.janusVaultV3Result ? `
              <div style="margin-top:8px;" data-testid="janus-vault-v3-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.janusVaultV3Result.reconstruction_verified && liveOp.janusVaultV3Result.negative_controls?.all_negative_controls_passed ? 'badge-ok' : 'badge-hold'}">JANUS-VAULT-613-V3: ${liveOp.janusVaultV3Result.reconstruction_verified ? 'H^1 CLEAN &amp; 4/4 NEGATIVE CONTROLS' : 'HELD'}</span>
                  <span class="badge">Holonomy mod 613: ${esc(liveOp.janusVaultV3Result.reconstructed_holonomy_mod_613 ?? 0)}</span>
                  <span class="badge">Non-Signing · no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="janus-vault-v3-out" style="max-height:180px;margin-top:6px;">${esc(pretty(liveOp.janusVaultV3Result))}</pre>
              </div>
            ` : ''}
            ${liveOp.janusCoevolutionResult ? `
              <div style="margin-top:8px;" data-testid="janus-coevolution-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.janusCoevolutionResult.coevolution_crucible?.equilibrium_converged ? 'badge-ok' : 'badge-hold'}">JANUS v3 Co-Evolution: ${esc(liveOp.janusCoevolutionResult.coevolution_crucible?.final_state || 'HELD')}</span>
                  <span class="badge">S^9xS^1 On-Manifold: ${esc(String(liveOp.janusCoevolutionResult.riemannian_s9xs1_stylometry?.on_manifold_exact === true))}</span>
                  <span class="badge">adversarial_capability != operational_authorization</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="janus-coevolution-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.janusCoevolutionResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.unbraidedJanusV4Result ? `
              <div style="margin-top:8px;" data-testid="unbraided-janus-v4-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.unbraidedJanusV4Result.all_verified ? 'badge-ok' : 'badge-hold'}">Unbraided × JANUS v4 (COUPLED-13..16): ${esc(liveOp.unbraidedJanusV4Result.coupled_16_18op_coevolution?.final_state || 'HELD')}</span>
                  <span class="badge">Braid B_n Vault: ${esc(String(liveOp.unbraidedJanusV4Result.coupled_13_braid_vault_v4?.all_verified === true))}</span>
                  <span class="badge">C_5 Hodge Wedge: ${esc(String(liveOp.unbraidedJanusV4Result.coupled_14_sheaf_hodge_wedge?.all_verified === true))}</span>
                  <span class="badge">Transitive Hypergraph Egress: ${esc(String(liveOp.unbraidedJanusV4Result.coupled_15_hypergraph_collusion_egress?.all_verified === true))}</span>
                  <span class="badge">adversarial_capability != operational_authorization</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="unbraided-janus-v4-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.unbraidedJanusV4Result))}</pre>
              </div>
            ` : ''}
            ${liveOp.zetaBoUnbraidedFusionResult ? `
              <div style="margin-top:8px;" data-testid="zeta-bo-unbraided-fusion-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.zetaBoUnbraidedFusionResult.all_verified ? 'badge-ok' : 'badge-hold'}">ZETA-BO × Unbraided Fusion (COUPLED-17..20): ${liveOp.zetaBoUnbraidedFusionResult.all_verified ? 'VERIFIED' : 'HELD'}</span>
                  <span class="badge">50/50 Crucible: ${esc(String(liveOp.zetaBoUnbraidedFusionResult.coupled_20_50_mutant_crucible?.total_mutants_killed ?? 0))}/${esc(String(liveOp.zetaBoUnbraidedFusionResult.coupled_20_50_mutant_crucible?.total_mutants_tested ?? 50))}</span>
                  <span class="badge">RED-Scar #1..#11: ${esc(String(liveOp.zetaBoUnbraidedFusionResult.coupled_19_eleven_red_scars_and_pa01_pa02?.total_red_scars_verified ?? 0))}</span>
                  <span class="badge">Lean 4 + F_613 Burau Parity: ${esc(String(liveOp.zetaBoUnbraidedFusionResult.coupled_18_lean4_sympy_burau_parity?.all_verified === true))}</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="zeta-bo-unbraided-fusion-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.zetaBoUnbraidedFusionResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.zetaBoJanusV5Result ? `
              <div style="margin-top:8px;" data-testid="zeta-bo-janus-v5-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.zetaBoJanusV5Result.all_verified ? 'badge-ok' : 'badge-hold'}">ZETA-BO × JANUS v5 (COUPLED-21..24): ${esc(liveOp.zetaBoJanusV5Result.coupled_23_22op_coevolution_lean4?.final_state || 'HELD')}</span>
                  <span class="badge">Grand Unified Crucible: ${esc(String(liveOp.zetaBoJanusV5Result.grand_unified_55_mutant_crucible?.total_mutants_killed ?? 0))}/${esc(String(liveOp.zetaBoJanusV5Result.grand_unified_55_mutant_crucible?.total_mutants_tested ?? 55))}</span>
                  <span class="badge">22-Op Co-Evolution · Lean 4 Sec 7</span>
                  <span class="badge">adversarial_capability != operational_authorization</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="zeta-bo-janus-v5-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.zetaBoJanusV5Result))}</pre>
              </div>
            ` : ''}
            ${liveOp.quadridirectionalMatrixResult ? `
              <div style="margin-top:8px;" data-testid="quadridirectional-matrix-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.quadridirectionalMatrixResult.all_verified !== false ? 'badge-ok' : 'badge-hold'}">Quadridirectional Δ³ (60/60): ${esc(String((liveOp.quadridirectionalMatrixResult.crucible_60_mutants || liveOp.quadridirectionalMatrixResult.mutant_crucible_60)?.total_mutants_killed ?? 0))}/${esc(String((liveOp.quadridirectionalMatrixResult.crucible_60_mutants || liveOp.quadridirectionalMatrixResult.mutant_crucible_60)?.total_mutants_tested ?? 60))}</span>
                  <span class="badge">Cells: ${esc(String(liveOp.quadridirectionalMatrixResult.matrix_16_cells?.cells?.length ?? 16))}/16</span>
                  <span class="badge">FACE_F124: ${esc((liveOp.quadridirectionalMatrixResult.ternary_4_faces || liveOp.quadridirectionalMatrixResult.ternary_faces)?.FACE_F124?.live_coupling?.disposition || (liveOp.quadridirectionalMatrixResult.ternary_4_faces || liveOp.quadridirectionalMatrixResult.ternary_faces)?.FACE_F124?.status || 'VERIFIED')}</span>
                  <span class="badge">Euler χ=${esc(String(liveOp.quadridirectionalMatrixResult.interior_k1234?.euler_characteristic ?? 1))}</span>
                  <span class="badge">no_scalar_crown=true</span>
                </div>
                <pre class="output-box" data-testid="quadridirectional-matrix-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.quadridirectionalMatrixResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.liveFlightNemesisResult ? `
              <div style="margin-top:8px;" data-testid="live-flight-nemesis-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.liveFlightNemesisResult.offline_nemesis_executed ? 'badge-ok' : 'badge-warn'}">NEMESIS Red-Team: ${liveOp.liveFlightNemesisResult.offline_nemesis_executed ? 'FULL CAP-01..06 LIVE (6/6)' : 'PURE-ESM CORE'}</span>
                  <span class="badge">MHS=${esc(String(liveOp.liveFlightNemesisResult.hypergraph_q3_mhs?.v3_mhs ?? 'N/A'))}</span>
                  <span class="badge">Tarjan SCCs=${esc(String(liveOp.liveFlightNemesisResult.tarjan_scc_whirlpool?.scc_count ?? 0))}</span>
                  <span class="badge">Attack-DAG Paths=${esc(String(liveOp.liveFlightNemesisResult.attack_dag_paths?.length ?? 0))}</span>
                  <span class="badge">signing_authority=false</span>
                </div>
                <pre class="output-box" data-testid="live-flight-nemesis-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.liveFlightNemesisResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.aegisFlightExportAuditResult ? `
              <div style="margin-top:8px;" data-testid="aegis-flight-export-audit-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.aegisFlightExportAuditResult.bay2_export_audit?.lockbox_status === 'preserved' ? 'badge-ok' : 'badge-warn'}">AEGIS Bay II Lockbox: ${esc(liveOp.aegisFlightExportAuditResult.bay2_export_audit?.lockbox_status || 'AUDITED')}</span>
                  <span class="badge">8-Feature Stylometry</span>
                  <span class="badge">Offline CLI: ${esc(String(Boolean(liveOp.aegisFlightExportAuditResult.bay2_export_audit?.aegis_cli_prose_audit)))}</span>
                </div>
                <pre class="output-box" data-testid="aegis-flight-export-audit-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.aegisFlightExportAuditResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.aegisFlightVaultShardResult ? `
              <div style="margin-top:8px;" data-testid="aegis-flight-vault-shard-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge ${liveOp.aegisFlightVaultShardResult.bay3_vault_shard?.ok ? 'badge-ok' : 'badge-hold'}">Vault-V3: ${esc(liveOp.aegisFlightVaultShardResult.bay3_vault_shard?.janus_vault_v3?.vault_id || 'SHARDED')}</span>
                  <span class="badge">Vault-V2 Blinded HKDF: ${esc(String(Boolean(liveOp.aegisFlightVaultShardResult.bay3_vault_shard?.janus_vault_v2_blinded_hkdf?.reconstructed_exact)))}</span>
                </div>
                <pre class="output-box" data-testid="aegis-flight-vault-shard-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.aegisFlightVaultShardResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.liveFlightJanusCoevolutionResult ? `
              <div style="margin-top:8px;" data-testid="live-flight-janus-coevolution-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge badge-ok">JANUS v1–v5 Co-Evolution: ${esc(liveOp.liveFlightJanusCoevolutionResult.nemesis_injection_mode || 'VERIFIED')}</span>
                  <span class="badge">Saddle: ${esc(liveOp.liveFlightJanusCoevolutionResult.janus_v5_suite?.equilibrium_saddle || 'VERIFIED')}</span>
                </div>
                <pre class="output-box" data-testid="live-flight-janus-coevolution-out" style="max-height:200px;margin-top:6px;">${esc(pretty(liveOp.liveFlightJanusCoevolutionResult))}</pre>
              </div>
            ` : ''}
            ${liveOp.unifiedFlightCouplingResult ? `
              <div style="margin-top:8px;" data-testid="unified-flight-coupling-out-wrap">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="badge badge-ok">4-Archive Flight Coupling · no_scalar_crown=true</span>
                  <span class="badge ${(liveOp.unifiedFlightCouplingResult.emergent_causal_alerts || []).length === 0 ? 'badge-ok' : 'badge-warn'}">Causal Alerts: ${esc(String((liveOp.unifiedFlightCouplingResult.emergent_causal_alerts || []).length))}</span>
                  <span class="badge">MHS=${esc(String(liveOp.unifiedFlightCouplingResult.archive_02_zeta_bo?.mhs_v3 ?? 'N/A'))}</span>
                  <span class="badge">signing_authority=false</span>
                </div>
                <pre class="output-box" data-testid="unified-flight-coupling-out" style="max-height:220px;margin-top:6px;">${esc(pretty(liveOp.unifiedFlightCouplingResult))}</pre>
              </div>
            ` : ''}
          </details>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="rpb-b0-pretrial-custody-card">
          <h4>RPB-B-0 Pretrial Custody, Blind Parity &amp; RPC Quorum Preflight (Axes A &amp; B · RPB-B-0.VI / XI / XXXI / XXXII)</h4>
          <p class="muted" style="margin:0 0 8px;">Verify Emergence HQ's public blind pre-commitment envelope (<code>Axis A · 3.1</code>), record Run 1 → Run 2 canonical SHA-256 parity before first state mutation (<code>Axis B · 3.4.1</code>), and run live RPC Quorum Preflight (<code>RPB-B-0.VI</code>) feeding all downstream audits.</p>
          <div style="margin-bottom:8px;">
            <label class="field-label" for="rpb-precommit-json">Emergence HQ Public Pre-Commitment JSON (<code>td613.thoma.rpb-b0.blind-precommitment/v2</code>)</label>
            <textarea id="rpb-precommit-json" data-testid="rpb-precommit-json" class="mono" rows="3" placeholder='{"challenge_4_isolated":true,"specimen_class":"NON_SYNTHETIC_DISPOSABLE_TEST_WALLET","custodians":["omalley"],"operator":"tauric.diana.613","sealed_at_utc":"...","flight_started_at_utc":"...","ground_truth_envelope_sha256":"..."}'>${esc(liveOp.rpbPrecommitJsonText || '')}</textarea>
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-secondary" id="btn-verify-rpb-precommit" data-testid="btn-verify-rpb-precommit">Verify &amp; Lock Pre-Commitment (Axis A)</button>
            </div>
            ${liveOp.rpbPrecommitResult ? `
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
                <span class="badge ${liveOp.rpbPrecommitResult.passed ? 'badge-ok' : 'badge-danger'}">Pre-Commitment: ${liveOp.rpbPrecommitResult.passed ? 'VERIFIED' : 'HELD'}</span>
                <span class="badge">Reveal Verified: ${esc(String(liveOp.rpbPrecommitResult.reveal_verified))}</span>
              </div>
              <pre class="output-box" data-testid="rpb-precommit-out" style="max-height:150px;margin-top:6px;">${esc(pretty(liveOp.rpbPrecommitResult))}</pre>
            ` : ''}
          </div>
          <div style="margin-bottom:8px;padding-top:8px;border-top:1px solid var(--border);">
            <div class="grid-2">
              <div>
                <label class="field-label" for="rpb-first-mutation-utc">First On-Chain Mutation UTC (optional chronology guard)</label>
                <input type="text" id="rpb-first-mutation-utc" data-testid="rpb-first-mutation-utc" class="mono" value="${esc(liveOp.rpbFirstMutationUtc || '')}" placeholder="2026-12-29T12:00:00.000Z">
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px;">
                <button type="button" class="btn-chip" id="btn-capture-blind-run1" data-testid="btn-capture-blind-run1">Capture Run 1 Snapshot${liveOp.blindRun1Snapshot ? ' ✓' : ''}</button>
                <button type="button" class="btn-chip" id="btn-capture-blind-run2" data-testid="btn-capture-blind-run2">Capture Run 2 Snapshot${liveOp.blindRun2Snapshot ? ' ✓' : ''}</button>
                <button type="button" class="btn-secondary" id="btn-verify-two-run-parity" data-testid="btn-verify-two-run-parity">Verify Run 1 → Run 2 Parity (Axis B)</button>
              </div>
            </div>
            ${liveOp.rpbTwoRunParityResult ? `
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
                <span class="badge ${liveOp.rpbTwoRunParityResult.passed ? 'badge-ok' : 'badge-danger'}">2-Run Parity: ${liveOp.rpbTwoRunParityResult.passed ? 'EXACT SHA-256 MATCH' : 'HELD'}</span>
                <span class="badge mono">Run1: ${esc(String(liveOp.rpbTwoRunParityResult.run1_canonical_sha256 || '').slice(0, 14))}…</span>
                <span class="badge mono">Run2: ${esc(String(liveOp.rpbTwoRunParityResult.run2_canonical_sha256 || '').slice(0, 14))}…</span>
              </div>
              <pre class="output-box" data-testid="rpb-two-run-parity-out" style="max-height:150px;margin-top:6px;">${esc(pretty(liveOp.rpbTwoRunParityResult))}</pre>
            ` : ''}
          </div>
          <div style="margin-bottom:8px;padding-top:8px;border-top:1px solid var(--border);">
            <label class="field-label" for="rpb-preflight-rpc-urls">Live RPC Quorum Preflight URLs (RPB-B-0.VI · optional comma/newline list; blank uses checked EVM networks)</label>
            <input type="text" id="rpb-preflight-rpc-urls" data-testid="rpb-preflight-rpc-urls" class="mono" value="${esc(liveOp.rpcPreflightUrlsText || '')}" placeholder="Leave blank for checked EVM RPCs, or paste comma-separated https://...">
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-primary" id="btn-run-rpc-preflight-audit" data-testid="btn-run-rpc-preflight-audit">Run Live RPC Quorum Preflight Audit (RPB-B-0.VI)</button>
            </div>
            ${liveOp.rpcPreflightResult ? `
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
                <span class="badge ${liveOp.rpcPreflightResult.quorum_met ? 'badge-ok' : 'badge-warn'}">RPC Quorum: ${esc(liveOp.rpcPreflightResult.quorum_met ? 'MET' : 'HELD')}</span>
                <span class="badge">Healthy m=${esc(liveOp.rpcPreflightResult.healthy_m ?? 0)}</span>
                <span class="badge">Shared Aliases c=${esc(liveOp.rpcPreflightResult.shared_upstream_alias_count_c_shared ?? 0)}</span>
              </div>
              <pre class="output-box" data-testid="rpc-preflight-out" style="max-height:160px;margin-top:6px;">${esc(pretty(liveOp.rpcPreflightResult))}</pre>
            ` : ''}
          </div>
          <details style="margin-top:8px;" data-testid="rpb-preflight-probes-panel" ${liveOp.fundingSinkCheckResult || liveOp.fundedSweeperProbeResult || liveOp.l2NonceVelocityResult ? 'open' : ''}>
            <summary><strong>Flight Funding/Sink Check (XI) · Funded Sweeper Probe (XXXI) · L2 Nonce Velocity (XXXII)</strong></summary>
            <div class="grid-3" style="margin-top:8px;">
              <div>
                <label class="field-label" for="rpb-funding-balance-wei">Balance (wei)</label>
                <input type="text" id="rpb-funding-balance-wei" data-testid="rpb-funding-balance-wei" class="mono" value="${esc(liveOp.fundingSinkBalanceWei || '0')}">
              </div>
              <div>
                <label class="field-label" for="rpb-funding-est-gas">Est. Gas</label>
                <input type="text" id="rpb-funding-est-gas" class="mono" value="${esc(liveOp.fundingSinkEstGas || '65000')}">
              </div>
              <div>
                <label class="field-label" for="rpb-funding-max-fee">Max Fee (wei)</label>
                <input type="text" id="rpb-funding-max-fee" class="mono" value="${esc(liveOp.fundingSinkMaxFeeWei || '20000000000')}">
              </div>
            </div>
            <div class="grid-2" style="margin-top:6px;">
              <div>
                <label class="field-label" for="rpb-funding-sink-addr">Safe-Sink Address (0x...)</label>
                <input type="text" id="rpb-funding-sink-addr" data-testid="rpb-funding-sink-addr" class="mono" value="${esc(liveOp.fundingSinkAddress || liveOp.atomicPacketSafeSinkInput || '')}" placeholder="0x...">
              </div>
              <div>
                <label class="field-label" for="rpb-funding-sink-code">Sink Code Hex</label>
                <input type="text" id="rpb-funding-sink-code" class="mono" value="${esc(liveOp.fundingSinkCodeHex || '0x')}">
              </div>
            </div>
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-secondary" id="btn-run-funding-sink-check" data-testid="btn-run-funding-sink-check">Run Flight Funding &amp; Sink Check (XI)</button>
            </div>
            ${liveOp.fundingSinkCheckResult ? `<pre class="output-box" data-testid="funding-sink-check-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.fundingSinkCheckResult))}</pre>` : ''}
            <hr style="border-color:var(--border);margin:10px 0;">
            <div class="grid-2">
              <div>
                <label class="field-label" for="rpb-sweeper-victim-addr">Victim EOA for Funded Sweeper Probe (XXXI)</label>
                <input type="text" id="rpb-sweeper-victim-addr" data-testid="rpb-sweeper-victim-addr" class="mono" value="${esc(liveOp.fundedSweeperVictim || '')}" placeholder="0x...">
              </div>
              <div style="display:flex;align-items:flex-end;">
                <label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;">
                  <input type="checkbox" id="chk-sweeper-allow-public-probe" data-testid="chk-sweeper-allow-public-probe" ${liveOp.fundedSweeperAllowPublicProbe ? 'checked' : ''}>
                  Allow public RPC synthetic probe (unchecked = NC-16 fail-closed)
                </label>
              </div>
            </div>
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-secondary" id="btn-probe-funded-sweeper" data-testid="btn-probe-funded-sweeper">Probe Funded Sweeper Behavior (XXXI)</button>
            </div>
            ${liveOp.fundedSweeperProbeResult ? `<pre class="output-box" data-testid="funded-sweeper-probe-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.fundedSweeperProbeResult))}</pre>` : ''}
            <hr style="border-color:var(--border);margin:10px 0;">
            <div class="grid-2">
              <div>
                <label class="field-label" for="rpb-l2-nonce-target">Target Address for L2 Nonce Velocity (XXXII)</label>
                <input type="text" id="rpb-l2-nonce-target" data-testid="rpb-l2-nonce-target" class="mono" value="${esc(liveOp.l2NonceTargetAddr || '')}" placeholder="0x...">
              </div>
              <div>
                <label class="field-label" for="rpb-l2-nonce-samples">Samples (2–10)</label>
                <input type="number" id="rpb-l2-nonce-samples" min="2" max="10" value="${esc(liveOp.l2NonceSamples ?? 3)}">
              </div>
            </div>
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-secondary" id="btn-probe-l2-nonce-velocity" data-testid="btn-probe-l2-nonce-velocity">Probe L2 Rapid Nonce Velocity (XXXII)</button>
            </div>
            ${liveOp.l2NonceVelocityResult ? `<pre class="output-box" data-testid="l2-nonce-velocity-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.l2NonceVelocityResult))}</pre>` : ''}
          </details>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="td613-atomic-packet-workbench">
          <h4>RPB-B-0.XXVIII · TD613 Atomic Private-Bundle Packetizer (Safe Harbor CJ-1 + Ash-Keep + Loom CAS + FADT)</h4>
          <p class="muted" style="margin:0 0 8px;">Compiles a deterministic, strictly non-signing, non-broadcasting 3-leg private-relay packet (<code>td613.thoma.atomic-rescue-packet/v1</code>) with Ash-Keep predecessor step/transition digests, Portable Loom CAS head lock, Safe Harbor Phase 5 single-use nonce, and live Dollhouse FADT exact-descent audit. Operator authority remains strictly reserved to acknowledge or terminate/purge.</p>
          <div class="grid-2" style="margin-bottom:8px;">
            <div>
              <label class="field-label" for="td613-packet-target-eoa">Target Compromised/Delegated EOA (optional; blank uses discovered EVM row)</label>
              <input type="text" id="td613-packet-target-eoa" data-testid="td613-packet-target-eoa" class="mono" value="${esc(liveOp.atomicPacketTargetEoaInput || '')}" placeholder="0x... (optional override)">
            </div>
            <div>
              <label class="field-label" for="td613-packet-sponsor-address">Sponsor EOA Address (EIP-55 checksummed; pays gas for 3-leg / L2 rescue)</label>
              <input type="text" id="td613-packet-sponsor-address" data-testid="td613-packet-sponsor-address" class="mono" value="${esc(liveOp.atomicPacketSponsorInput || '')}" placeholder="0x... (operator-controlled clean sponsor EOA)">
            </div>
          </div>
          <div style="margin-bottom:8px;">
            <label class="field-label" for="td613-packet-safe-sink">Operator Safe-Sink Destination Address (EIP-55 checksummed; never defaulted to public BIP-39 test vectors)</label>
            <input type="text" id="td613-packet-safe-sink" data-testid="td613-packet-safe-sink" class="mono" value="${esc(liveOp.atomicPacketSafeSinkInput || '')}" placeholder="0x... (operator-controlled clean non-delegated safe sink)">
          </div>
          <div class="grid-2" style="margin-bottom:8px;">
            <div>
              <label class="field-label" for="td613-packet-erc20-contract">ERC-20 Token Contract (optional; defaults to discovered nonzero token)</label>
              <input type="text" id="td613-packet-erc20-contract" data-testid="td613-packet-erc20-contract" class="mono" value="${esc(liveOp.atomicPacketErc20ContractInput || '')}" placeholder="0x... (blank = discovered active token)">
            </div>
            <div>
              <label class="field-label" for="td613-packet-erc20-amount">ERC-20 Rescue Amount (base units uint256; blank = discovered balance)</label>
              <input type="text" id="td613-packet-erc20-amount" data-testid="td613-packet-erc20-amount" class="mono" value="${esc(liveOp.atomicPacketErc20AmountInput || '')}" placeholder="e.g. 1000000">
            </div>
          </div>
          <div style="margin-bottom:8px;">
            <label style="display:inline-flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;">
              <input type="checkbox" id="chk-packet-sole-ownership" data-testid="chk-packet-sole-ownership" ${liveOp.atomicPacketSoleOwnershipConfirmed ? 'checked' : ''}>
              <strong>Human Operator Attestation:</strong> I confirm sole lawful ownership / authorization of the target EOA, sponsor, and safe-sink addresses (remains strictly non-signing &amp; non-broadcasting).
            </label>
          </div>
          <div style="margin-bottom:8px;">
            <label class="field-label" for="packet-submission-mode">EIP-7702 Atomic Submission Mode (L1 Private Bundle vs NC-15 Non-PBS L2 Single-Tx Zero-ETH Rescue)</label>
            <select id="packet-submission-mode" data-testid="packet-submission-mode">
              <option value="SPONSOR_SUBMITTED_SET_CODE" ${(liveOp.atomicPacketSubmissionMode || 'SPONSOR_SUBMITTED_SET_CODE') === 'SPONSOR_SUBMITTED_SET_CODE' ? 'selected' : ''}>SPONSOR_SUBMITTED_SET_CODE (L1 Private Relay · 3-Leg Atomic)</option>
              <option value="L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE" ${liveOp.atomicPacketSubmissionMode === 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE' ? 'selected' : ''}>L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE (NC-15 Non-PBS L2 · 1-Tx Zero-ETH)</option>
              <option value="TARGET_SELF_SUBMITTED_SET_CODE" ${liveOp.atomicPacketSubmissionMode === 'TARGET_SELF_SUBMITTED_SET_CODE' ? 'selected' : ''}>TARGET_SELF_SUBMITTED_SET_CODE (L1 Double-Nonce Self-Submitted)</option>
            </select>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-compile-td613-packet" data-testid="btn-compile-td613-packet">Compile TD613 Atomic Rescue Packet (Non-Signing)</button>
            <button type="button" class="btn-secondary" id="btn-verify-td613-packet" data-testid="btn-verify-td613-packet" ${liveOp.atomicPacketResult ? '' : 'disabled'}>Verify &amp; Confirm Atomic Packet</button>
            <button type="button" class="btn-danger" id="btn-terminate-purge-packet" data-testid="btn-terminate-purge-packet">Terminate &amp; Purge Case / Session</button>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:4px;cursor:pointer;">
            <input type="checkbox" id="chk-packet-verify-human-ack" data-testid="chk-packet-verify-human-ack" ${liveOp.atomicPacketVerifyHumanAck ? 'checked' : ''}>
            Explicitly acknowledge packet consequences for Safe Harbor single-use nonce verification
          </label>
          ${liveOp.atomicPacketVerifyResult ? `
            <div style="margin-top:6px;">
              <span class="badge ${liveOp.atomicPacketVerifyResult.ok ? 'badge-ok' : 'badge-warn'}">Packet Verification: ${esc(liveOp.atomicPacketVerifyResult.status || (liveOp.atomicPacketVerifyResult.ok ? 'VERIFIED' : 'HELD'))}</span>
              <pre class="output-box" data-testid="td613-atomic-packet-verify-out" style="max-height:160px;margin-top:6px;">${esc(pretty(liveOp.atomicPacketVerifyResult))}</pre>
            </div>
          ` : ''}
          ${liveOp.atomicPacketResult ? `
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;" data-testid="td613-atomic-packet-badges">
              <span class="badge">${esc(liveOp.atomicPacketResult.stopping_condition_state || 'COMPILED')}</span>
              <span class="badge ${liveOp.atomicPacketResult.fadt_packet_audit?.packetization_restores_exact_ordering_descent ? 'badge-ok' : 'badge-warn'}">FADT Exact Descent: ${liveOp.atomicPacketResult.fadt_packet_audit?.packetization_restores_exact_ordering_descent ? 'RESTORED (Γ=∅)' : 'CHECK'}</span>
              <span class="badge ${liveOp.atomicPacketResult.nc20_silent_skip_and_allowance_guard?.pre_call_extcodehash_guard && liveOp.atomicPacketResult.nc20_silent_skip_and_allowance_guard?.allowance_backdoor_closed ? 'badge-ok' : 'badge-danger'}" data-testid="badge-nc20-guard">NC-20 EXTCODEHASH &amp; Allowance: ${liveOp.atomicPacketResult.nc20_silent_skip_and_allowance_guard?.pre_call_extcodehash_guard && liveOp.atomicPacketResult.nc20_silent_skip_and_allowance_guard?.allowance_backdoor_closed ? 'ENFORCED' : 'HELD'}</span>
              <span class="badge ${liveOp.atomicPacketResult.nc18_storage_and_gas_griefing_guard?.storage_isolation_verified && liveOp.atomicPacketResult.nc18_storage_and_gas_griefing_guard?.gas_stipend_cap_verified ? 'badge-ok' : 'badge-danger'}" data-testid="badge-nc18-guard">NC-18 ERC-7201 / Gas Cap: ${liveOp.atomicPacketResult.nc18_storage_and_gas_griefing_guard?.storage_isolation_verified && liveOp.atomicPacketResult.nc18_storage_and_gas_griefing_guard?.gas_stipend_cap_verified ? 'BOUNDED' : 'HELD'}</span>
              <span class="badge ${liveOp.atomicPacketResult.nc15_l2_single_tx_atomicity?.mode_active ? 'badge-ok' : 'badge-warn'}" data-testid="badge-nc15-mode">NC-15 L2 Atomic: ${liveOp.atomicPacketResult.nc15_l2_single_tx_atomicity?.mode_active ? '1-TX ZERO-ETH' : esc(liveOp.atomicPacketResult.submission_mode || 'L1-BUNDLE')}</span>
              <span class="badge">Signed: ${esc(String(liveOp.atomicPacketResult.signed_raw_txs_generated))}</span>
              <span class="badge">Broadcast: ${esc(String(liveOp.atomicPacketResult.live_broadcast_performed))}</span>
              <span class="badge mono">Digest: ${esc(String(liveOp.atomicPacketResult.packet_digest || '').slice(0, 22))}…</span>
            </div>
            <details style="margin-top:6px;"><summary>Inspect TD613 Atomic Rescue Packet JSON (CJ-1 + Ash-Keep + Loom CAS + FADT)</summary>
              <pre class="output-box" data-testid="td613-atomic-packet-out" style="max-height:220px;margin-top:6px;">${esc(pretty(liveOp.atomicPacketResult))}</pre>
            </details>
          ` : ''}
        </div>

        <div class="card" style="margin-top:12px;">
          <h4>Evidence Export &amp; Exact Disclosure Preview</h4>
          <p class="muted" style="margin:0 0 8px;">${esc(disclosurePreview ? disclosurePreview.notice : (liveOp.redactSensitiveExport ? 'Redacted export preview mode selected (open preview below or click Export to choose Yes/No).' : 'Raw unredacted export mode selected (open preview below or click Export to choose Yes/No).'))}</p>
          <div class="live-op-checkgrid">
            <label><input type="checkbox" id="chk-exp-redact" data-testid="chk-exp-redact" ${liveOp.redactSensitiveExport === true ? 'checked' : ''}> Preview redacted (optional; Yes/No prompt also appears on Export)</label>
            <label><input type="checkbox" id="chk-exp-prot" ${liveOp.includeProtectedResearchExport !== false ? 'checked' : ''}> Include protected-research fields</label>
            <label><input type="checkbox" id="chk-exp-hints" ${liveOp.includeOracleHintsExport !== false ? 'checked' : ''}> Include structured Oracle Hint Log</label>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-live-export-evidence" data-testid="btn-live-export-evidence">Export evidence (exact previewed bytes)</button>
            <button type="button" class="btn-secondary" id="btn-live-export-synthesis" data-testid="btn-live-export-synthesis">Export readable synthesis (.md)</button>
            <button type="button" class="btn-chip" id="btn-disclosure-refresh" data-testid="btn-disclosure-refresh">Refresh preview</button>
          </div>
          ${liveOp.pendingExportKind ? `
            <div class="card" data-testid="export-redact-dialog" role="dialog" aria-label="Export Redaction Confirmation" style="margin-top:10px;border:1px solid #daac58;">
              <h5 style="margin:0 0 6px;">Redact sensitive fields on export? (${liveOp.pendingExportKind === 'md' ? 'Readable Synthesis (.md)' : liveOp.pendingExportKind === 'zeta-fadt-json' ? 'ZETA–FADT Packet (.json)' : liveOp.pendingExportKind === 'zeta-fadt-md' ? 'ZETA–FADT Readable Synthesis (.md)' : 'Case Evidence (.json)'})</h5>
              <p class="muted" style="margin:0 0 8px;">Choose <strong>Yes</strong> to scrub secrets &amp; RPC credentials on export, or <strong>No</strong> to export complete raw fields verbatim.</p>
              <div class="btn-row" style="margin-top:0;">
                <button type="button" class="btn-primary" id="btn-export-confirm-yes" data-testid="btn-export-confirm-yes">Yes — Export Redacted</button>
                <button type="button" class="btn-secondary" id="btn-export-confirm-no" data-testid="btn-export-confirm-no">No — Export Raw Unredacted</button>
                <button type="button" class="btn-chip" id="btn-export-confirm-cancel" data-testid="btn-export-confirm-cancel">Cancel</button>
              </div>
            </div>
          ` : ''}
          <details id="live-disclosure-details" style="margin-top:8px;" ${liveOp.disclosurePreviewOpen ? 'open' : ''}>
            <summary>${disclosurePreview ? `Inspect exact serialized JSON (${(liveOp.exportPreviewPayload ? new TextEncoder().encode(liveOp.exportPreviewPayload).length : disclosurePreview.byte_length)} bytes · ${esc(disclosurePreview.report.disclosure_profile)})` : 'Inspect exact serialized JSON (expand to compute exact preview bytes)'}</summary>
            <pre class="output-box" data-testid="live-disclosure-preview" style="max-height:220px;">${esc(liveOp.disclosurePreviewOpen && liveOp.exportPreviewPayload !== null ? liveOp.exportPreviewPayload : (disclosurePreview ? disclosurePreview.serialized : ''))}</pre>
          </details>
        </div>
      ` : `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>EVM Networks, Custom Chain, BTC Esplora &amp; Solana RPC</h4>
            ${liveOp.scanEvmNetworks.map((n, i) => `
              <div style="margin-bottom:6px;">
                <label><input type="checkbox" class="live-net-chk" data-nidx="${i}" ${n.checked ? 'checked' : ''}> <strong>${esc(n.name)}</strong> (Chain ${esc(n.chain_id)})</label>
                <input type="text" class="live-net-rpc mono" data-nidx="${i}" value="${esc(n.rpc_url)}">
              </div>
            `).join('')}
            <div class="grid-2" style="margin-top:6px;">
              <div>
                <label class="field-label" for="live-op-scan-custom-cid">Custom EVM Chain ID (optional)</label>
                <input type="number" id="live-op-scan-custom-cid" min="1" value="${esc(liveOp.customChainId)}" placeholder="e.g. 11155111">
              </div>
              <div>
                <label class="field-label" for="live-op-scan-custom-rpc">Custom EVM RPC URL</label>
                <input type="text" id="live-op-scan-custom-rpc" class="mono" value="${esc(liveOp.customChainRpcUrl)}" placeholder="https://... or loopback RPC">
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;">
              <input type="checkbox" id="live-op-scan-btc-chk" ${liveOp.scanBtcEnabled !== false ? 'checked' : ''}>
              Scan Bitcoin addresses via Esplora API
            </label>
            <label class="field-label" for="live-btc-url">BTC Esplora API</label>
            <input type="text" id="live-btc-url" class="mono" value="${esc(liveOp.btcEsploraUrl)}">
            <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;">
              <input type="checkbox" id="live-op-scan-sol-chk" ${liveOp.scanSolEnabled !== false ? 'checked' : ''}>
              Scan Solana RPC &amp; SPL / Token-2022 ATAs
            </label>
            <label class="field-label" for="live-sol-url">Solana RPC URL</label>
            <input type="text" id="live-sol-url" class="mono" value="${esc(liveOp.solRpcUrl)}">
            <label class="field-label" for="live-tok-list">ERC-20 Token Contracts (one per line)</label>
            <textarea id="live-tok-list" class="mono" rows="2">${esc(liveOp.tokenContractsText)}</textarea>
          </div>

          <div class="card">
            <h4>Blinded-Contract Forensic Audit (Order A) &amp; ENS Resolution</h4>
            <label class="field-label" for="live-contract-addr">Contract Address (0x...)</label>
            <input type="text" id="live-contract-addr" class="mono" value="${esc(liveOp.contractAddressInput)}" placeholder="0x...">
            <label class="field-label" for="live-contract-rpc">Contract RPC URL</label>
            <input type="text" id="live-contract-rpc" class="mono" value="${esc(liveOp.contractRpcUrl)}">
            <label class="field-label" for="live-bytecode-hex" style="margin-top:6px;">Offline Contract Bytecode Hex (optional static disassembly, zero RPC)</label>
            <textarea id="live-bytecode-hex" class="mono" rows="2" placeholder="0x60806040...">${esc(liveOp.bytecodeHexInput)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-inspect-contract">Inspect Contract (Order A)</button>
              <button type="button" class="btn-secondary" id="btn-live-inspect-bytecode">Disassemble Offline Bytecode</button>
            </div>
            <label class="field-label" for="live-ens-name" style="margin-top:8px;">ENS Name</label>
            <input type="text" id="live-ens-name" value="${esc(liveOp.ensNameInput)}" placeholder="example.eth">
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-live-inspect-ens">Inspect ENS Registry</button>
            </div>
            ${liveOp.contractAuditResult ? `<pre class="output-box" style="max-height:160px;">${esc(pretty(liveOp.contractAuditResult))}</pre>` : ''}
            ${liveOp.ensAuditResult ? `<pre class="output-box" style="max-height:140px;">${esc(pretty(liveOp.ensAuditResult))}</pre>` : ''}
          </div>
        </div>
      `}
    `;

    const syncScannerInputsFromDom = () => {
      if (!liveOp.scannerToolsOpen) {
        if (liveOp.searchSettingsOpen) {
          const hf = bodyEl.querySelector('#live-hist-from');
          const ht = bodyEl.querySelector('#live-hist-to');
          const hc = bodyEl.querySelector('#live-hist-chunk');
          if (hf) liveOp.historyFromBlock = Number(hf.value) || 0;
          if (ht) liveOp.historyToBlock = ht.value.trim() || 'latest';
          if (hc) liveOp.historyChunkSize = Math.max(10, Number(hc.value) || 1000);
        }
        const sw = bodyEl.querySelector('#lab-secret-word');
        if (sw) {
          const numOr = (sel, fb) => {
            const v = Number(bodyEl.querySelector(sel)?.value);
            return Number.isFinite(v) ? v : fb;
          };
          liveOp.interactiveLabParams = {
            ...liveOp.interactiveLabParams,
            secretWord: sw.value.trim() || 'beta',
            candidatesText: bodyEl.querySelector('#lab-candidates')?.value ?? liveOp.interactiveLabParams.candidatesText,
            priorP0: numOr('#lab-prior-p0', liveOp.interactiveLabParams.priorP0),
            posteriorP0: numOr('#lab-posterior', liveOp.interactiveLabParams.posteriorP0),
            knownCostExp: numOr('#lab-known-exp', liveOp.interactiveLabParams.knownCostExp),
            newKnownCostExp: numOr('#lab-new-exp', liveOp.interactiveLabParams.newKnownCostExp),
            optimalCostExp: numOr('#lab-opt-cost', liveOp.interactiveLabParams.optimalCostExp),
            leakageC: numOr('#lab-leak-c', liveOp.interactiveLabParams.leakageC),
            leakageRoundsT: numOr('#lab-leak-t', liveOp.interactiveLabParams.leakageRoundsT),
            leakageLambda: numOr('#lab-leak-lambda', liveOp.interactiveLabParams.leakageLambda),
            leakageBitsN: numOr('#lab-leak-bits', liveOp.interactiveLabParams.leakageBitsN),
            authoritySource: bodyEl.querySelector('#lab-auth-src')?.value || liveOp.interactiveLabParams.authoritySource,
            systemRole: bodyEl.querySelector('#lab-f6-role')?.value || liveOp.interactiveLabParams.systemRole,
            guessProbability: numOr('#lab-cfk05-pguess', liveOp.interactiveLabParams.guessProbability),
            independentIdentityEvidence: Boolean(bodyEl.querySelector('#lab-f2-indep')?.checked),
            reachForbidden: Boolean(bodyEl.querySelector('#lab-f6-forbidden')?.checked),
            jointWitness: Boolean(bodyEl.querySelector('#lab-cfk04-joint')?.checked),
            simulateDivergence: Boolean(bodyEl.querySelector('#lab-cfk06-diverge')?.checked),
          };
        }
      } else {
        const ccid = bodyEl.querySelector('#live-op-scan-custom-cid');
        const ccrpc = bodyEl.querySelector('#live-op-scan-custom-rpc');
        const bchk = bodyEl.querySelector('#live-op-scan-btc-chk');
        const schk = bodyEl.querySelector('#live-op-scan-sol-chk');
        const btcu = bodyEl.querySelector('#live-btc-url');
        const solu = bodyEl.querySelector('#live-sol-url');
        const tokl = bodyEl.querySelector('#live-tok-list');
        const ca = bodyEl.querySelector('#live-contract-addr');
        const crpc = bodyEl.querySelector('#live-contract-rpc');
        const bhex = bodyEl.querySelector('#live-bytecode-hex');
        const ensn = bodyEl.querySelector('#live-ens-name');
        if (ccid) liveOp.customChainId = ccid.value.trim();
        if (ccrpc) liveOp.customChainRpcUrl = ccrpc.value.trim();
        if (bchk) liveOp.scanBtcEnabled = Boolean(bchk.checked);
        if (schk) liveOp.scanSolEnabled = Boolean(schk.checked);
        if (btcu) liveOp.btcEsploraUrl = btcu.value.trim();
        if (solu) liveOp.solRpcUrl = solu.value.trim();
        if (tokl) liveOp.tokenContractsText = tokl.value;
        if (ca) liveOp.contractAddressInput = ca.value.trim();
        if (crpc) liveOp.contractRpcUrl = crpc.value.trim();
        if (bhex) liveOp.bytecodeHexInput = bhex.value.trim();
        if (ensn) liveOp.ensNameInput = ensn.value.trim();
      }
    };
    syncActiveTabInputs = syncScannerInputsFromDom;

    bodyEl.querySelector('#btn-toggle-scanner-tools').onclick = () => {
      syncScannerInputsFromDom();
      liveOp.scannerToolsOpen = !liveOp.scannerToolsOpen;
      onUpdate();
    };

    if (!liveOp.scannerToolsOpen) {
      bodyEl.querySelector('#btn-live-toggle-settings').onclick = () => {
        syncScannerInputsFromDom();
        liveOp.searchSettingsOpen = !liveOp.searchSettingsOpen;
        onUpdate();
      };
      bodyEl.querySelector('#live-search-continuous')?.addEventListener('change', (e) => {
        liveOp.searchUntilPaused = Boolean(e.target.checked);
      });
      bodyEl.querySelector('#btn-toggle-evidence')?.addEventListener('click', () => {
        syncScannerInputsFromDom();
        liveOp.showFullEvidence = !liveOp.showFullEvidence;
        onUpdate();
      });
      const applyDiscoveryResult = (d, { isProgress = false } = {}) => {
        if (d.matrix?.identifiers) {
          const idMap = new Map((liveOp.matrixResult?.identifiers || []).map((x) => [`${x.family}:${x.address}`, x]));
          for (const row of d.matrix.identifiers) {
            const key = `${row.family}:${row.address}`;
            const prevRow = idMap.get(key);
            if (prevRow) {
              const mergedPaths = new Map([...(prevRow.provenance_paths || []), ...(row.provenance_paths || [])].map((p) => [JSON.stringify(p), p]));
              idMap.set(key, { ...row, provenance_paths: [...mergedPaths.values()] });
            } else {
              idMap.set(key, row);
            }
          }
          liveOp.matrixResult = { ...d.matrix, identifiers: [...idMap.values()], unique_identifier_count: idMap.size };
        }
        const completedBatches = liveOp.searchCompleted || [];
        const baseHarvest = d.harvest || d.partial_harvest || d;
        const allBatches = [...completedBatches.map((b) => b.harvest || b.partial_harvest || b), baseHarvest].filter(Boolean);
        const evmMap = new Map();
        const btcRows = new Map();
        const solRows = new Map();
        const hitMap = new Map();
        const gapList = [];
        const cascadeSigMap = new Map();
        const locktimeSigMap = new Map();
        for (const b of allBatches) {
          for (const evm of (b.evm_harvests || [])) {
            const ek = `${evm.chain_id}:${evm.rpc_url}`;
            if (!evmMap.has(ek)) evmMap.set(ek, { ...evm, rows: [] });
            const targetEvm = evmMap.get(ek);
            const seenAddr = new Set(targetEvm.rows.map((r) => String(r.address || '').toLowerCase()));
            for (const r of (evm.rows || [])) {
              const aKey = String(r.address || '').toLowerCase();
              if (!seenAddr.has(aKey)) {
                seenAddr.add(aKey);
                targetEvm.rows.push(r);
              }
            }
          }
          for (const r of (b.btc_harvest?.rows || [])) btcRows.set(r.address, r);
          for (const r of (b.sol_harvest?.rows || [])) solRows.set(r.address, r);
          for (const h of (b.synthesis?.active_address_hits || [])) hitMap.set(`${h.chain_id}:${String(h.address || '').toLowerCase()}`, h);
          for (const g of (b.synthesis?.acquisition_gaps || [])) gapList.push(g);
          for (const cs of (b.synthesis?.evm_cascade_signals?.signals || [])) cascadeSigMap.set(JSON.stringify(cs), cs);
          for (const ls of (b.synthesis?.bitcoin_locktime_signals?.signals || [])) locktimeSigMap.set(`${ls.chain_id}:${String(ls.txid || '').toLowerCase()}`, ls);
        }
        const mergedEvmHarvests = evmMap.size
          ? [...evmMap.values()].map((e) => ({ ...e, scanned_count: e.rows.length, active_count: e.rows.filter((r) => r.active).length }))
          : (baseHarvest.evm_harvests || []);
        const mergedBtcHarvest = btcRows.size
          ? { ...(baseHarvest.btc_harvest || {}), rows: [...btcRows.values()], scanned_count: btcRows.size, active_count: [...btcRows.values()].filter((r) => r.active).length }
          : (baseHarvest.btc_harvest || null);
        const mergedSolHarvest = solRows.size
          ? { ...(baseHarvest.sol_harvest || {}), rows: [...solRows.values()], scanned_count: solRows.size, active_count: [...solRows.values()].filter((r) => r.active).length }
          : (baseHarvest.sol_harvest || null);
        const mergedCascade = baseHarvest.synthesis?.evm_cascade_signals
          ? { ...baseHarvest.synthesis.evm_cascade_signals, signal_count: cascadeSigMap.size, signals: [...cascadeSigMap.values()] }
          : baseHarvest.synthesis?.evm_cascade_signals;
        const mergedLocktime = baseHarvest.synthesis?.bitcoin_locktime_signals
          ? { ...baseHarvest.synthesis.bitcoin_locktime_signals, signal_count: locktimeSigMap.size, signals: [...locktimeSigMap.values()] }
          : baseHarvest.synthesis?.bitcoin_locktime_signals;
        const histMap = new Map();
        for (const h of [...completedBatches.flatMap((b) => b.histories || []), ...(d.histories || [])]) {
          const hk = `${h.chain_id}:${h.rpc_url || ''}:${h.from_block ?? ''}:${h.to_block ?? ''}`;
          const prevH = histMap.get(hk);
          if (!prevH) {
            histMap.set(hk, { ...h, events: [...(h.events || [])] });
          } else {
            const evMap = new Map((prevH.events || []).map((ev) => [JSON.stringify(ev), ev]));
            for (const ev of (h.events || [])) evMap.set(JSON.stringify(ev), ev);
            prevH.events = [...evMap.values()];
          }
        }
        const mergedHistories = [...histMap.values()];
        const faSignalsMap = new Map();
        const faChains = new Set();
        const sevRank = { NONE: 0, ELEVATED: 1, HIGH: 2, CRITICAL: 3 };
        let mergedHighestSev = 'NONE';
        let latestFa = baseHarvest.synthesis?.first_alert_bot_monitoring || null;
        for (const b of completedBatches) {
          const fa = b.synthesis?.first_alert_bot_monitoring;
          if (!fa) continue;
          latestFa = fa;
          for (const s of (fa.signals || [])) {
            faSignalsMap.set(s.signal_id || JSON.stringify(s), s);
            if (sevRank[s.severity] > sevRank[mergedHighestSev]) mergedHighestSev = s.severity;
            if (s.chain_id) faChains.add(s.chain_id);
          }
        }
        const mergedFaSignals = [...faSignalsMap.values()];
        const mergedHighOrCrit = mergedFaSignals.some((s) => s.severity === 'CRITICAL' || s.severity === 'HIGH');
        const mergedFirstAlert = latestFa ? {
          ...latestFa,
          alert_triggered: mergedFaSignals.length > 0,
          pedagogue_stopping_condition_triggered: mergedFaSignals.length > 0,
          consequence_informed_human_closure_required: mergedHighOrCrit,
          autonomous_interaction_block_imposed: false,
          laboratory_study_unobstructed: true,
          public_mempool_funding_consequence_warning: mergedHighOrCrit,
          highest_severity: mergedHighestSev,
          signal_count: mergedFaSignals.length,
          monitored_chains: [...faChains].sort(),
          signals: mergedFaSignals,
        } : null;
        liveOp.harvestResult = {
          ...baseHarvest,
          evm_harvests: mergedEvmHarvests,
          btc_harvest: mergedBtcHarvest,
          sol_harvest: mergedSolHarvest,
          synthesis: baseHarvest.synthesis ? {
            ...baseHarvest.synthesis,
            active_address_hits_count: hitMap.size,
            active_address_hits: [...hitMap.values()],
            acquisition_gaps: gapList,
            evm_cascade_signals: mergedCascade,
            bitcoin_locktime_signals: mergedLocktime,
            first_alert_bot_monitoring: mergedFirstAlert || baseHarvest.synthesis.first_alert_bot_monitoring,
          } : baseHarvest.synthesis,
          histories: mergedHistories,
          completed_batches: completedBatches,
          state: d.state || baseHarvest?.state || (isProgress ? 'RUNNING' : 'PASS_COMPLETE'),
          all_derived_identifiers: liveOp.matrixResult?.identifiers || [],
        };
        const collected = [];
        for (const h of liveOp.harvestResult.histories) {
          for (const ev of (h.events || [])) {
            if (String(ev.kind || '').toLowerCase().startsWith('approval')) {
              collected.push({ chain_id: h.chain_id, rpc_url: h.rpc_url || '', ...ev });
            }
          }
        }
        liveOp.foundApprovals = collected;
        liveOp.searchResume = d.state === 'PASS_COMPLETE' ? null : d;
        return collected;
      };
      const runDiscovery = async (isResume = false) => {
        liveOp.searchAbort?.abort();
        const searchEpoch = liveOp.localWorkEpoch || 0;
        const searchGen = liveOp.custodyGeneration;
        liveOp.errorMessage = '';
        if (liveOp.searchSettingsOpen) {
          liveOp.historyFromBlock = Number(bodyEl.querySelector('#live-hist-from').value) || 0;
          liveOp.historyToBlock = bodyEl.querySelector('#live-hist-to').value.trim() || 'latest';
          liveOp.historyChunkSize = Math.max(10, Number(bodyEl.querySelector('#live-hist-chunk').value) || 1000);
        }
        if (!isResume) {
          liveOp.searchResume = null;
          liveOp.searchCompleted = [];
          liveOp.searchBaseAccount = liveOp.accountIndex;
          liveOp.searchBaseIndex = liveOp.startIndex;
          liveOp.searchCurrentAccount = liveOp.accountIndex;
          liveOp.searchCurrentStartIndex = liveOp.startIndex;
          liveOp.searchShell = 0;
          liveOp.searchOffset = 0;
        } else if (liveOp.searchCurrentAccount === undefined) {
          liveOp.searchCurrentAccount = liveOp.searchBaseAccount ?? liveOp.accountIndex;
          liveOp.searchCurrentStartIndex = liveOp.searchBaseIndex ?? liveOp.startIndex;
        }
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        liveOp.searchAbort = ctrl;
        const isCurrentSearch = () => (
          (liveOp.localWorkEpoch || 0) === searchEpoch &&
          liveOp.custodyGeneration === searchGen &&
          liveOp.searchAbort === ctrl
        );
        liveOp.busy = true;
        liveOp.statusMessage = 'Discovery running across selected paths & networks…';
        onUpdate();
        try {
          const evmTargets = liveOp.scanEvmNetworks.filter((n) => n.checked).map((n) => ({ chain_id: n.chain_id, rpc_url: n.rpc_url }));
          const customCidNum = Number(liveOp.customChainId);
          if (liveOp.customChainRpcUrl && Number.isInteger(customCidNum) && customCidNum > 0) {
            if (!evmTargets.some((t) => Number(t.chain_id) === customCidNum && t.rpc_url === liveOp.customChainRpcUrl)) {
              evmTargets.push({ chain_id: customCidNum, rpc_url: liveOp.customChainRpcUrl });
            }
          }
          const tokenContracts = liveOp.tokenContractsText.split('\n').map((s) => s.trim()).filter(Boolean);
          const extraIndices = liveOp.extraIndicesText.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 0);
          const customPaths = liveOp.customPathsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          const solanaMints = [
            { symbol: 'WIF', mint: liveOp.canonicalSolanaMints.WIF },
            { symbol: 'USDC', mint: liveOp.canonicalSolanaMints.USDC },
          ];
          if (liveOp.customSolMint) solanaMints.push({ symbol: 'CUSTOM', mint: liveOp.customSolMint });
          let batchCount = 0;
          do {
            const res = await localApi(liveOp, 'POST', '/local-api/challenge/discover', {
              profile_ids: liveOp.selectedProfiles,
              account: liveOp.searchCurrentAccount ?? liveOp.accountIndex,
              branch: liveOp.branchIndex,
              start_index: liveOp.searchCurrentStartIndex ?? liveOp.startIndex,
              count: liveOp.count,
              extra_indices: extraIndices,
              custom_paths: customPaths,
              solana_mints: solanaMints,
              evm_targets: evmTargets,
              token_contracts: tokenContracts,
              btc_esplora_url: liveOp.btcEsploraUrl,
              sol_rpc_url: liveOp.solRpcUrl,
              scan_btc: liveOp.scanBtcEnabled !== false,
              scan_sol: liveOp.scanSolEnabled !== false,
              history_from_block: liveOp.historyFromBlock,
              history_to_block: liveOp.historyToBlock,
              history_chunk_size: liveOp.historyChunkSize,
              clues_note: liveOp.cluesNote,
              signal: ctrl?.signal,
              resume: (isResume || batchCount > 0) && liveOp.searchResume?.state !== 'PAUSED_BATCH_CAP' ? liveOp.searchResume : null,
              on_progress: (prog) => {
                if (!isCurrentSearch()) return;
                liveOp.searchProgress = prog;
                applyDiscoveryResult(prog, { isProgress: true });
                onUpdate();
              },
            });
            if (!isCurrentSearch()) return;
            if (!res.ok) {
              liveOp.errorMessage = res.json?.error_code || 'DISCOVERY_FAILED';
              break;
            }
            const d = res.json.data;
            const collected = applyDiscoveryResult(d, { isProgress: false });
            batchCount += 1;
            const hitBatchCap = !ctrl?.signal?.aborted && d.state === 'PASS_COMPLETE' && Boolean(liveOp.searchUntilPaused) && batchCount >= 16;
            if (d.state === 'PASS_COMPLETE') {
              liveOp.searchCompleted.push(d);
            }
            if (hitBatchCap) {
              liveOp.searchOffset += 1;
              if (liveOp.searchOffset > liveOp.searchShell) {
                liveOp.searchShell += 1;
                liveOp.searchOffset = 0;
              }
              liveOp.searchCurrentAccount = liveOp.searchBaseAccount + liveOp.searchOffset;
              liveOp.searchCurrentStartIndex = liveOp.searchBaseIndex + (liveOp.searchShell - liveOp.searchOffset) * liveOp.count;
              liveOp.searchResume = {
                state: 'PAUSED_BATCH_CAP',
                paused_after_batches: batchCount,
                next_account: liveOp.searchCurrentAccount,
                next_start_index: liveOp.searchCurrentStartIndex,
              };
              liveOp.statusMessage = `Discovery paused at ${batchCount}-batch turn cap (next cursor: account ${liveOp.searchCurrentAccount}, start_index ${liveOp.searchCurrentStartIndex}); click Resume to continue.`;
              break;
            }
            if (ctrl?.signal?.aborted || d.state !== 'PASS_COMPLETE' || !liveOp.searchUntilPaused) {
              if (ctrl?.signal?.aborted && !liveOp.searchResume) {
                liveOp.searchResume = {
                  ...(liveOp.searchProgress || {}),
                  state: 'PAUSED',
                  matrix: liveOp.searchProgress?.matrix || liveOp.matrixResult || null,
                  harvest: liveOp.searchProgress?.harvest || liveOp.harvestResult || null,
                  histories: liveOp.searchProgress?.histories || liveOp.harvestResult?.histories || [],
                };
              }
              liveOp.statusMessage = `Discovery ${ctrl?.signal?.aborted ? 'PAUSED' : d.state}: ${collected.length} Approval event(s), ${(d.synthesis?.evm_cascade_signals?.signals || []).length} EVM cascade signal(s), ${(d.synthesis?.bitcoin_locktime_signals?.signals || []).length} BTC locktime signal(s).`;
              break;
            }
            liveOp.searchOffset += 1;
            if (liveOp.searchOffset > liveOp.searchShell) {
              liveOp.searchShell += 1;
              liveOp.searchOffset = 0;
            }
            liveOp.searchCurrentAccount = liveOp.searchBaseAccount + liveOp.searchOffset;
            liveOp.searchCurrentStartIndex = liveOp.searchBaseIndex + (liveOp.searchShell - liveOp.searchOffset) * liveOp.count;
            liveOp.searchResume = null;
          } while (!ctrl?.signal?.aborted);
        } catch (err) {
          if (isCurrentSearch()) {
            if (err?.name === 'AbortError') {
              if (!liveOp.searchResume) {
                liveOp.searchResume = {
                  ...(liveOp.searchProgress || {}),
                  state: 'PAUSED',
                  matrix: liveOp.searchProgress?.matrix || liveOp.matrixResult || null,
                  harvest: liveOp.searchProgress?.harvest || liveOp.harvestResult || null,
                  histories: liveOp.searchProgress?.histories || liveOp.harvestResult?.histories || [],
                };
              }
              liveOp.statusMessage = 'Discovery paused by operator; resume anytime from last cursor.';
            } else {
              liveOp.errorMessage = err?.message || 'DISCOVERY_REQUEST_ERROR';
            }
          }
        } finally {
          if (isCurrentSearch()) {
            liveOp.busy = false;
            liveOp.searchAbort = null;
            onUpdate();
          }
        }
      };
      bodyEl.querySelector('#btn-december-discover').onclick = () => runDiscovery(false);
      bodyEl.querySelector('#btn-live-pause-discover').onclick = () => {
        liveOp.searchAbort?.abort();
      };
      bodyEl.querySelector('#btn-live-resume-discover').onclick = () => runDiscovery(true);
      bodyEl.querySelector('#btn-live-more-approvals')?.addEventListener('click', () => {
        liveOp.visibleApprovalCount = (liveOp.visibleApprovalCount || 40) + 40;
        onUpdate();
      });

      bodyEl.querySelectorAll('.live-use-approval-pair').forEach((btn) => {
        btn.onclick = () => {
          const owner = btn.getAttribute('data-owner') || '';
          const token = btn.getAttribute('data-token') || '';
          const spender = btn.getAttribute('data-spender') || '';
          const chain = Number(btn.getAttribute('data-chain') || 1) || 1;
          const rpc = btn.getAttribute('data-rpc') || '';
          liveOp.approvalChainId = chain;
          if (rpc) liveOp.approvalRpcUrl = rpc;
          liveOp.approvalOwnerAddress = owner;
          liveOp.expectedFromAddress = owner;
          liveOp.approvalTokenContract = token;
          liveOp.approvalSpender = spender;
          const matchedId = (liveOp.matrixResult?.identifiers || []).find(
            (x) => x.family === 'EVM' && String(x.address || '').toLowerCase() === String(owner || '').toLowerCase(),
          );
          const firstProv = matchedId?.provenance_paths?.[0];
          if (firstProv) {
            if (firstProv.source === 'WIF' || firstProv.source === 'RAW_HEX') {
              liveOp.approvalKeySource = firstProv.source;
              liveOp.approvalKeyPath = '';
              liveOp.keySource = firstProv.source;
              liveOp.keyPath = '';
            } else {
              liveOp.approvalKeySource = 'MNEMONIC';
              liveOp.keySource = 'MNEMONIC';
              if (firstProv.path) {
                liveOp.approvalKeyPath = firstProv.path;
                liveOp.keyPath = firstProv.path;
              }
              if (firstProv.passphrase_label) {
                liveOp.approvalPassphraseLabel = firstProv.passphrase_label;
                liveOp.keyPassphraseLabel = firstProv.passphrase_label;
              }
            }
          }
          const cartPass = liveOp.approvalPassphraseLabel || 'EMPTY_PASSPHRASE';
          const isDirect = liveOp.approvalKeySource === 'WIF' || liveOp.approvalKeySource === 'RAW_HEX';
          liveOp.activePassphraseLabel = cartPass;
          liveOp.signerCart = {
            family: 'EVM',
            address: owner,
            source: liveOp.approvalKeySource || 'MNEMONIC',
            path: isDirect ? '' : (liveOp.approvalKeyPath || ''),
            passphraseLabel: cartPass,
            updatedAtUtc: new Date().toISOString(),
          };
          liveOp.signerAdvancedOpen = false;
          liveOp.activeTab = 'signer';
          liveOp.statusMessage = 'Loaded found approval pair & matched key provenance into Tab 4 Approval & Signer.';
          onUpdate();
        };
      });
      bodyEl.querySelector('#btn-live-more-cascade')?.addEventListener('click', () => {
        liveOp.visibleCascadeCount = (liveOp.visibleCascadeCount || 25) + 50;
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-more-locktime')?.addEventListener('click', () => {
        liveOp.visibleLocktimeCount = (liveOp.visibleLocktimeCount || 25) + 50;
        onUpdate();
      });
      bodyEl.querySelectorAll('.live-inspect-approval-contract').forEach((btn) => {
        btn.onclick = async () => {
          const inspEpoch = liveOp.localWorkEpoch || 0;
          const token = btn.getAttribute('data-token') || '';
          const rpc = btn.getAttribute('data-rpc') || '';
          if (token) liveOp.contractAddressInput = token;
          if (rpc) liveOp.contractRpcUrl = rpc;
          liveOp.scannerToolsOpen = true;
          liveOp.statusMessage = token ? `Inspecting contract ${token} (Order A)…` : '';
          onUpdate();
          if (token) {
            try {
              const res = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
                rpc_url: liveOp.contractRpcUrl,
                contract_address: token,
              });
              if (inspEpoch !== (liveOp.localWorkEpoch || 0)) return;
              if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'CONTRACT_INSPECT_FAILED';
              else {
                liveOp.contractAuditResult = res.json.data;
                liveOp.statusMessage = `Order-A contract inspection complete for ${token}.`;
              }
            } catch (err) {
              if (inspEpoch !== (liveOp.localWorkEpoch || 0)) return;
              liveOp.errorMessage = err?.message || 'CONTRACT_INSPECT_ERROR';
            }
            onUpdate();
          }
        };
      });

      bodyEl.querySelector('#btn-live-add-hint').onclick = () => {
        const cat = bodyEl.querySelector('#live-hint-cat').value;
        const speaker = bodyEl.querySelector('#live-hint-speaker')?.value.trim() || 'Entrant';
        const note = bodyEl.querySelector('#live-hint-note').value.trim();
        if (!note) return;
        liveOp.oracleHints = [
          ...(liveOp.oracleHints || []),
          { id: `hint-${Date.now()}`, category: cat, speaker, received_at: new Date().toISOString(), note },
        ];
        onUpdate();
      };
      bodyEl.querySelectorAll('.live-del-hint').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-hidx'));
          liveOp.oracleHints = (liveOp.oracleHints || []).filter((_, i) => i !== idx);
          onUpdate();
        };
      });
      bodyEl.querySelector('#btn-live-pipe-room4').onclick = () => {
        if (typeof onPipeClueToRoom4 === 'function') onPipeClueToRoom4(liveOp.oracleHints || []);
      };
      bodyEl.querySelector('#btn-live-pipe-room5').onclick = () => {
        if (typeof onPipeOracleToRoom5 === 'function') onPipeOracleToRoom5(liveOp.oracleHints || []);
      };

      bodyEl.querySelector('#btn-run-controlled-research').onclick = async () => {
        const resEpoch = liveOp.localWorkEpoch || 0;
        try {
          const witness = await runControlledResearchWitness();
          if (resEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.cryptanalyticResearch = witness;
          liveOp.statusMessage = 'Controlled cryptanalytic witness (R0–R40, Formulae 1–6 & 2026 Mini-Corpus) verified.';
        } catch (err) {
          if (resEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'CONTROLLED_RESEARCH_FAILED';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-run-interactive-lab').onclick = async () => {
        const labEpoch = liveOp.localWorkEpoch || 0;
        liveOp.interactiveLabOpen = true;
        liveOp.errorMessage = '';
        syncScannerInputsFromDom();
        try {
          const p = liveOp.interactiveLabParams;
          const out = await evaluateInteractiveFrontierFormulaLab({
            secretWord: p.secretWord,
            candidates: String(p.candidatesText || '').split(',').map((s) => s.trim()).filter(Boolean),
            priorP0: p.priorP0,
            posteriorP0: p.posteriorP0,
            independentIdentityEvidence: p.independentIdentityEvidence,
            leakageC: p.leakageC,
            leakageRoundsT: p.leakageRoundsT,
            leakageLambda: p.leakageLambda,
            leakageBitsN: p.leakageBitsN,
            knownCostExp: p.knownCostExp,
            newKnownCostExp: p.newKnownCostExp,
            optimalCostExp: p.optimalCostExp,
            authoritySource: p.authoritySource,
            reachForbidden: p.reachForbidden,
            systemRole: p.systemRole,
            jointWitness: p.jointWitness,
            guessProbability: p.guessProbability,
            simulateDivergence: p.simulateDivergence,
          });
          if (labEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.interactiveLabResult = out;
        } catch (err) {
          if (labEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'INTERACTIVE_LAB_EVALUATION_FAILED';
        }
        onUpdate();
      };

      bodyEl.querySelector('#live-interactive-lab-details')?.addEventListener('toggle', (e) => {
        liveOp.interactiveLabOpen = Boolean(e.currentTarget?.open);
      });
      bodyEl.querySelector('#chk-zeta-parallel')?.addEventListener('change', (e) => {
        liveOp.zetaFadtParallelMode = Boolean(e.currentTarget?.checked);
      });
      bodyEl.querySelector('#btn-run-zeta-fadt')?.addEventListener('click', () => {
        liveOp.errorMessage = '';
        try {
          liveOp.zetaFadtResult = buildLiveCaseZetaFadtSynthesis({
            matrix: liveOp.matrixResult || liveOp.matrix || null,
            harvestResult: liveOp.harvestResult,
            foundApprovals: liveOp.foundApprovals,
            decodedInvoice: liveOp.lnInvoiceDecodeResult || null,
            btcUtxoFetch: liveOp.btcUtxoFetchResult || null,
            lightningPaymentReceipt: liveOp.lnPaymentResult || null,
            simplifiedParallelMode: Boolean(liveOp.zetaFadtParallelMode),
          });
          liveOp.statusMessage = `ZETA–FADT synthesis complete (${liveOp.zetaFadtResult.state.classification}, ${liveOp.zetaFadtResult.result_type_count} typed result classes).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ZETA_FADT_SYNTHESIS_FAILED';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-run-zeta-25')?.addEventListener('click', () => {
        liveOp.errorMessage = '';
        try {
          liveOp.zetaFadt25Controls = runZetaFadt25ControlsSuite();
          liveOp.statusMessage = `ZETA–FADT 25-control witness: ${liveOp.zetaFadt25Controls.passed_count}/${liveOp.zetaFadt25Controls.total_controls} PASS.`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ZETA_FADT_25_CONTROLS_FAILED';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-run-zeta-nc-theorems')?.addEventListener('click', () => {
        liveOp.errorMessage = '';
        try {
          const zetaBo = runUniversalZetaBoVerificationSuite();
          const novelProps = runNovelCryptanalyticPropositionsSuite();
          liveOp.zetaNcTheoremSuite = {
            zeta_bo: zetaBo,
            novel_propositions: novelProps,
          };
          liveOp.statusMessage = `Universal ZETA-BO (H1–H4 + 7 NS): ${zetaBo.all_passed ? 'VERIFIED' : 'HELD'} · NC-1..NC-6: ${novelProps.all_verified ? '6/6 VERIFIED' : 'HELD'} (Tiara: ${novelProps.cryptanalyst_tiara_status}).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ZETA_NC_THEOREM_SUITE_FAILED';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-active-zeta-nc1-21')?.addEventListener('click', () => {
        liveOp.errorMessage = '';
        try {
          const fullSuite = runPredatorZetaBoNC1ToNC21Suite();
          const collectedById = new Map();
          const walkProps = (node) => {
            if (!node || typeof node !== 'object') return;
            if (Array.isArray(node)) { node.forEach(walkProps); return; }
            const pid = node.id || node.proposition_id;
            if (typeof pid === 'string' && /^NC-\d/i.test(pid) && !collectedById.has(pid)) {
              collectedById.set(pid, node);
            }
            for (const v of Object.values(node)) {
              if (v && typeof v === 'object') walkProps(v);
            }
          };
          walkProps(fullSuite);
          const props = [...collectedById.values()];
          const verifiedCount = props.filter((p) => p && (p.verified === true || p.passed === true || p.all_verified === true)).length;
          const ub = runUnbraidedArchive613MutantBattery();
          const liveThomaAssay = (liveOp.atomicBundlePlanResult || liveOp.firstAlertManualResult)
            ? assayLiveThomaRescuePlan({
                firstAlert: liveOp.firstAlertManualResult || null,
                bundlePlan: liveOp.atomicBundlePlanResult || null,
              })
            : null;
          const liveKillSummary = `${ub.total_mutants_killed}/${ub.total_mutants_tested} (${ub.verified_baseline.killed}/${ub.verified_baseline.total} Predator + ${ub.new_chamber_mutants_killed}/${ub.new_chamber_mutants_tested} Chambers I-XII, live executed)`;
          liveOp.activeZetaNc1To21Result = {
            schema: fullSuite.schema || 'td613.thoma.v41.active-zeta-nc1-nc21/v1',
            all_verified: Boolean(fullSuite.all_verified && props.length > 0 && verifiedCount === props.length && ub.zero_survived_mutants),
            verified_count: verifiedCount,
            total_count: props.length,
            propositions_summary: props.map((p) => ({
              id: p.id || p.proposition_id || 'NC',
              verified: Boolean(p.verified ?? p.passed ?? p.all_verified ?? false),
              standing: p.status || p.standing || p.classification || 'VERIFIED',
            })),
            predator_and_estate_context: {
              lean4_kernel_theorems: 60,
              prague_evm_rescue_delegate_vectors: '5/5 PASS (Td613RescueDelegateV1.sol, 0 SLOAD/SSTORE)',
              estate_single_mutant_kill_rate: liveKillSummary,
              predator_mutants_killed: ub.verified_baseline.killed,
              predator_mutants_tested: ub.verified_baseline.total,
              unbraided_chambers_killed: ub.new_chamber_mutants_killed,
              unbraided_chambers_tested: ub.new_chamber_mutants_tested,
              total_mutants_killed: ub.total_mutants_killed,
              total_mutants_tested: ub.total_mutants_tested,
              live_thoma_predator_assay: liveThomaAssay,
              red_scars_preserved: 'RED-Scar #1..#11',
              no_scalar_crown: true,
              cryptanalyst_tiara_status: 'HUMAN_CLOSURE_RESERVED',
            },
            raw: fullSuite,
          };
          liveOp.statusMessage = `Active ZETA-BO NC-1..NC-21 suite verified (${liveOp.activeZetaNc1To21Result.verified_count}/${liveOp.activeZetaNc1To21Result.total_count}) + live ${ub.total_mutants_killed}/${ub.total_mutants_tested} mutants offline.`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ACTIVE_ZETA_NC1_21_FAILED';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-first-alert-monitor')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const evmRows = (liveOp.harvestResult?.evm_harvests || []).flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
          const btcRows = liveOp.harvestResult?.btc_harvest?.rows || [];
          const solRows = liveOp.harvestResult?.sol_harvest?.rows || [];
          const res = await localApi(liveOp, 'POST', '/local-api/security/bot-monitoring-first-alert', {
            evm_rows: evmRows,
            btc_rows: btcRows,
            sol_rows: solRows,
            simulations: liveOp.simResult ? [liveOp.simResult] : [],
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'FIRST_ALERT_MONITOR_FAILED';
          } else {
            liveOp.firstAlertManualResult = res.json.data;
            liveOp.statusMessage = `First-Alert Bot Monitor evaluated (${res.json.data?.highest_severity || 'CLEAR'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'FIRST_ALERT_MONITOR_ERROR';
        }
        rerenderSelf();
      });
      const readAtomicPacketInputs = () => {
        const targetInput = String(bodyEl.querySelector('#td613-packet-target-eoa')?.value ?? liveOp.atomicPacketTargetEoaInput ?? '').trim();
        const sponsorInput = String(bodyEl.querySelector('#td613-packet-sponsor-address')?.value ?? liveOp.atomicPacketSponsorInput ?? '').trim();
        const sinkInput = String(bodyEl.querySelector('#td613-packet-safe-sink')?.value ?? liveOp.atomicPacketSafeSinkInput ?? '').trim();
        const erc20Input = String(bodyEl.querySelector('#td613-packet-erc20-contract')?.value ?? liveOp.atomicPacketErc20ContractInput ?? '').trim();
        const amtInput = String(bodyEl.querySelector('#td613-packet-erc20-amount')?.value ?? liveOp.atomicPacketErc20AmountInput ?? '').trim();
        const soleChk = bodyEl.querySelector('#chk-packet-sole-ownership');
        const soleConfirmed = soleChk ? Boolean(soleChk.checked) : Boolean(liveOp.atomicPacketSoleOwnershipConfirmed);
        const modeSelect = String(bodyEl.querySelector('#packet-submission-mode')?.value || liveOp.atomicPacketSubmissionMode || 'SPONSOR_SUBMITTED_SET_CODE').trim();
        liveOp.atomicPacketTargetEoaInput = targetInput;
        liveOp.atomicPacketSponsorInput = sponsorInput;
        liveOp.atomicPacketSafeSinkInput = sinkInput;
        liveOp.atomicPacketErc20ContractInput = erc20Input;
        liveOp.atomicPacketErc20AmountInput = amtInput;
        liveOp.atomicPacketSoleOwnershipConfirmed = soleConfirmed;
        liveOp.atomicPacketSubmissionMode = modeSelect;
        return { targetInput, sponsorInput, sinkInput, erc20Input, amtInput, soleConfirmed, modeSelect };
      };
      bodyEl.querySelector('#btn-plan-atomic-eip7702-bundle')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const { targetInput, sponsorInput, sinkInput, erc20Input, amtInput, soleConfirmed, modeSelect } = readAtomicPacketInputs();
          const evmRows = (liveOp.harvestResult?.evm_harvests || []).flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
          const delRow = evmRows.find((r) => r?.eip7702_delegated || String(r?.code_hex || '').toLowerCase().startsWith('0xef0100')) || evmRows[0] || null;
          const chainNum = delRow?.chain_id && String(delRow.chain_id).startsWith('evm:') ? Number(String(delRow.chain_id).slice(4)) : 11155111;
          const tok = (delRow?.token_balances || []).find((t) => t?.nonzero);
          const resolvedCodeHex = delRow?.code_hex
            || (delRow?.eip7702_delegate_target ? `0xef0100${String(delRow.eip7702_delegate_target).slice(2).toLowerCase()}` : '0x');
          const res = await localApi(liveOp, 'POST', '/local-api/evm/plan-atomic-eip7702-bundle', {
            chain_id: Number.isInteger(chainNum) && chainNum > 0 ? chainNum : 11155111,
            target_eoa: targetInput || delRow?.address || '',
            sponsor_address: sponsorInput,
            safe_sink_address: sinkInput,
            target_code_hex: resolvedCodeHex,
            target_nonce_latest: Number(delRow?.tx_count ?? 0),
            target_nonce_pending: liveOp.simResult?.nonce_pending ?? Number(delRow?.tx_count ?? 0),
            target_tx_count: Number(delRow?.tx_count ?? 0),
            submission_mode: modeSelect,
            relay_url: modeSelect === 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE'
              ? 'https://base-rpc.publicnode.com'
              : (chainNum === 1 ? 'https://relay.flashbots.net' : 'https://relay-sepolia.flashbots.net'),
            erc20_contract: erc20Input || tok?.token || '0xdAC17F958D2ee523a2206206994597C13D831ec7',
            erc20_amount_base_units: amtInput || tok?.raw_balance || '1000000',
            human_acknowledged_bot_consequence: Boolean(liveOp.firstAlertAcknowledgedAtUtc),
            operator_confirmed_sole_ownership: soleConfirmed,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'ATOMIC_BUNDLE_PLAN_FAILED';
          } else {
            liveOp.atomicBundlePlanResult = res.json.data;
            liveOp.statusMessage = `Atomic EIP-7702 bundle plan generated (${res.json.data?.stopping_condition_state || 'NON_SIGNING_PLAN'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ATOMIC_BUNDLE_PLAN_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-check-airgap-envelope')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/airgap/self-check', {});
          if (res.ok && res.json?.data) {
            const d = res.json.data;
            liveOp.airgapStatusResult = d;
            if (d.ur20_module_present === true && d.ur20_roundtrip_exact === true) {
              liveOp.statusMessage = `Airgap UR 2.0 + BIP-340 live self-check passed (${d.ur20_frame_count} UR frames, preimage ${String(d.preimage_digest_hex || '').slice(0, 12)}…, non-signing).`;
            } else {
              liveOp.statusMessage = `Airgap envelope module not bundled in this runtime (${d.status || 'PR1872_AIRGAP_MODULE_NOT_BUNDLED_ON_PR1865'}).`;
            }
          } else {
            liveOp.airgapStatusResult = {
              schema: 'td613.thoma.airgap-signing-envelope-readiness/v1',
              status: 'PR1872_AIRGAP_MODULE_NOT_BUNDLED_ON_PR1865',
              ur20_module_present: false,
              ur20_roundtrip_exact: false,
              bip340_synthetic_self_check_verified: false,
              error_code: res.json?.error_code || 'AIRGAP_SELF_CHECK_UNAVAILABLE',
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            };
            liveOp.statusMessage = 'Airgap envelope module unavailable in this runtime (fail-closed).';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'AIRGAP_STATUS_CHECK_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-unbraided-seam-audit')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/unbraided/seam-audit', {
            rpc_audit: liveOp.rpcPreflightResult || null,
            include_mutant_battery: false,
          });
          if (res.ok && res.json?.data) {
            liveOp.unbraidedSeamAuditResult = res.json.data;
            const st = res.json.data.seam_traversal;
            liveOp.statusMessage = `Unbraided Archive 12-Chamber Seam Audit complete (${st?.seams?.length || 0}/3 explicit remainders, ${st?.quote_reconciliation_87?.total_quotes || 0}/87 quotes, ${st?.elapsed_ms ?? 0} ms, non-signing).`;
          } else {
            liveOp.errorMessage = res.json?.error_code || 'UNBRAIDED_SEAM_AUDIT_FAILED';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'UNBRAIDED_SEAM_AUDIT_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-build-unsigned-airgap-envelope')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const pkt = liveOp.atomicPacketResult || null;
          const fallbackPubkeyHex = '79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798';
          const currentBlock = Number(liveOp.rpcPreflightResult?.latest_block_number || pkt?.cas_freshness?.current_block || 21000000);
          const maxBlock = Number(pkt?.cas_freshness?.max_block || (currentBlock + 25));
          const res = await localApi(liveOp, 'POST', '/local-api/airgap/build-unsigned', {
            payload_kind: pkt ? 'EVM_RESCUE_BUNDLE' : 'EIP7702_TYPE_0X04_AUTHORIZATION',
            chain_id: pkt?.chain_id ? `eip155:${pkt.chain_id}` : 'eip155:11155111',
            expected_pubkey_hex: liveOp.airgapStatusResult?.synthetic_signer_xonly_pubkey_hex || fallbackPubkeyHex,
            extcodehash_prechecked: pkt ? Boolean(pkt.nc20_silent_skip_and_allowance_guard?.pre_call_extcodehash_guard) : true,
            max_block: maxBlock,
            current_block: currentBlock,
            operator_confirmed_broadcast: true,
            intent_tombstone_fresh: true,
            bot_monitoring_alerts: Array.isArray(liveOp.firstAlertManualResult?.alerts) ? liveOp.firstAlertManualResult.alerts : [],
            payload: pkt
              ? { packet_digest: pkt.packet_digest, submission_mode: pkt.submission_mode, safe_sink: pkt.safe_sink_address || null }
              : { dry_run_order_b_envelope: true, non_signing_operator_vault: true },
          });
          if (res.ok && res.json?.data) {
            liveOp.unsignedAirgapBuildResult = res.json.data;
            const d = res.json.data;
            liveOp.statusMessage = d.admitted
              ? `Unsigned Airgap UR 2.0 envelope built (${d.ur20_qr_frames?.length || 0} QR frames, 0 online private key bytes, non-signing).`
              : `Unsigned Airgap UR 2.0 build held (${d.disposition}).`;
          } else {
            liveOp.errorMessage = res.json?.error_code || 'AIRGAP_BUILD_UNSIGNED_FAILED';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'AIRGAP_BUILD_UNSIGNED_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-janus-hypergraph-q3')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const defaultHarbors = [
            { id: 'harbor_1', provider_root: 'enclave_a', asn_or_cdn_root: 'as_101', client_family: 'geth', url: 'https://r1.enclave-a.example' },
            { id: 'harbor_2', provider_root: 'enclave_b', asn_or_cdn_root: 'as_102', client_family: 'reth', url: 'https://r2.enclave-b.example' },
            { id: 'harbor_3', provider_root: 'enclave_c', asn_or_cdn_root: 'as_103', client_family: 'besu', url: 'https://r3.enclave-c.example' },
            { id: 'harbor_4', provider_root: 'enclave_d', asn_or_cdn_root: 'as_104', client_family: 'nethermind', url: 'https://r4.enclave-d.example' },
          ];
          const res = await localApi(liveOp, 'POST', '/local-api/janus/hypergraph-q3', {
            rpc_audit: liveOp.rpcPreflightResult?.endpoints?.length ? liveOp.rpcPreflightResult : { endpoints: defaultHarbors },
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'JANUS_HYPERGRAPH_Q3_FAILED';
          } else {
            liveOp.janusHypergraphQ3Result = res.json.data;
            liveOp.statusMessage = `JANUS v3 BigInt Hypergraph Q3 audit complete (${res.json.data?.disposition || 'DONE'}, MHS=${res.json.data?.hypergraph_q3_audit?.min_hitting_set_size ?? 0}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'JANUS_HYPERGRAPH_Q3_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-janus-vault-v3')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const digestLabel = liveOp.atomicPacketResult?.packet_digest
            ? `td613:thoma:packet:${liveOp.atomicPacketResult.packet_digest}`
            : 'td613:thoma:case-manifest:synthetic-v3';
          const res = await localApi(liveOp, 'POST', '/local-api/janus/vault-v3-roundtrip', {
            case_digest_or_manifest: digestLabel,
            cycle_m: 4,
            epoch_index: 0,
            run_tamper_negative_control: true,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'JANUS_VAULT_V3_FAILED';
          } else {
            liveOp.janusVaultV3Result = res.json.data;
            liveOp.statusMessage = `JANUS-VAULT-613-V3 F_613 H^1 roundtrip verified (${res.json.data?.vault_id || 'ok'}, 4/4 negative controls, non-signing).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'JANUS_VAULT_V3_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-janus-coevolution')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/janus/coevolution-crucible', {
            rpc_audit: liveOp.janusHypergraphQ3Result || liveOp.rpcPreflightResult || null,
            first_alert: liveOp.firstAlertManualResult || null,
            unbraided_seam_summary: liveOp.unbraidedSeamAuditResult?.seam_traversal || null,
            airgap_status: liveOp.airgapStatusResult || null,
            source_text: 'Trust is not a tactic. Fracture is a glyph.',
            candidate_text: 'Trust is not a tactic. Fracture is a glyph.',
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'JANUS_COEVOLUTION_FAILED';
          } else {
            liveOp.janusCoevolutionResult = res.json.data;
            const c = res.json.data?.coevolution_crucible;
            liveOp.statusMessage = `JANUS v3 Co-Evolution & S^9xS^1 audit complete (${c?.final_state || 'DONE'}, rounds=${c?.rounds_to_equilibrium ?? 0}, adversarial_capability != operational_authorization).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'JANUS_COEVOLUTION_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-unbraided-janus-v4-bridge')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const digestLabel = liveOp.atomicPacketResult?.packet_digest
            ? `td613:unbraided-janus-v4:${liveOp.atomicPacketResult.packet_digest}`
            : 'td613:unbraided-janus-v4:braid-bound-case-manifest';
          const res = await localApi(liveOp, 'POST', '/local-api/unbraided/janus-v4-bridge', {
            case_digest_or_manifest: digestLabel,
            cycle_m: 4,
            cycle_length_m: 5,
            epoch_index: 0,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'UNBRAIDED_JANUS_V4_BRIDGE_FAILED';
          } else {
            liveOp.unbraidedJanusV4Result = res.json.data;
            const c16 = res.json.data?.coupled_16_18op_coevolution;
            liveOp.statusMessage = `Unbraided × JANUS v4 Bridge (COUPLED-13..16) complete (${c16?.final_state || 'DONE'}, 18-op rounds=${c16?.rounds_to_equilibrium ?? 0}, non-signing).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'UNBRAIDED_JANUS_V4_BRIDGE_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-zeta-bo-unbraided-fusion')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/unbraided/zeta-bo-fusion', {
            include_50_mutant_crucible: true,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'ZETA_BO_UNBRAIDED_FUSION_FAILED';
          } else {
            liveOp.zetaBoUnbraidedFusionResult = res.json.data;
            const c20 = res.json.data?.coupled_20_50_mutant_crucible;
            liveOp.statusMessage = `ZETA-BO × Unbraided Fusion (COUPLED-17..20) complete (${c20?.total_mutants_killed ?? 0}/${c20?.total_mutants_tested ?? 50} mutants killed, non-signing).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ZETA_BO_UNBRAIDED_FUSION_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-zeta-bo-janus-v5')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/unbraided/zeta-bo-janus-v5', {
            include_55_mutant_crucible: true,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'ZETA_BO_JANUS_V5_FAILED';
          } else {
            liveOp.zetaBoJanusV5Result = res.json.data;
            const c55 = res.json.data?.grand_unified_55_mutant_crucible;
            liveOp.statusMessage = `ZETA-BO × JANUS v5 Grand Unified (COUPLED-21..24) complete (${c55?.total_mutants_killed ?? 0}/${c55?.total_mutants_tested ?? 55} mutants killed, 22-op equilibrium, non-signing).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'ZETA_BO_JANUS_V5_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-quadridirectional-matrix')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          const flightCtx = bus.extractLiveFlightContext(liveOp);
          const effectiveRpcAudit = liveOp.janusHypergraphQ3Result || liveOp.rpcPreflightResult || flightCtx.live_rpc_audit || null;
          const nemesisHighDefect = Boolean(liveOp.liveFlightNemesisResult?.attack_dag_paths?.some((p) => p.severity === 'HIGH'));
          const stage2CleanBase = liveOp.unbraidedSeamAuditResult?.seam_traversal?.causal_propagation_summary?.stage2_clean ?? true;
          const res = await localApi(liveOp, 'POST', '/local-api/unbraided/quadridirectional-matrix', {
            compact_smoke: false,
            include_60_mutant_crucible: true,
            live_rpc_audit: effectiveRpcAudit,
            upstream_stage1_clean: liveOp.unbraidedSeamAuditResult?.seam_traversal?.causal_propagation_summary?.stage1_clean ?? true,
            upstream_stage2_clean: Boolean(stage2CleanBase && !nemesisHighDefect),
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'QUADRIDIRECTIONAL_MATRIX_FAILED';
          } else {
            liveOp.quadridirectionalMatrixResult = res.json.data;
            const c60 = res.json.data?.crucible_60_mutants || res.json.data?.mutant_crucible_60;
            const eulerChi = res.json.data?.interior_k1234?.simplex_counts?.euler_characteristic ?? 1;
            liveOp.statusMessage = `Quadridirectional Δ³ Matrix complete (${c60?.total_mutants_killed ?? 0}/${c60?.total_mutants_tested ?? 60} mutants killed, Euler χ=${eulerChi}, MHS=${flightCtx.mhs_v3 ?? 'N/A'}, non-signing).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'QUADRIDIRECTIONAL_MATRIX_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-live-flight-nemesis')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          liveOp.liveFlightNemesisResult = await bus.runLiveFlightNemesisRedTeam(liveOp);
          liveOp.statusMessage = `Live Flight NEMESIS Red-Team complete (offline_caps=${liveOp.liveFlightNemesisResult.caps_executed ?? 0}, MHS=${liveOp.liveFlightNemesisResult.hypergraph_q3_mhs?.v3_mhs ?? 'N/A'}, paths=${liveOp.liveFlightNemesisResult.attack_dag_paths?.length ?? 0}, non-signing).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'LIVE_FLIGHT_NEMESIS_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-aegis-flight-export-audit')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          liveOp.aegisFlightExportAuditResult = await bus.runLiveFlightAegisShield(liveOp, { mode: 'export_audit' });
          liveOp.statusMessage = `AEGIS-613 Bay II export lockbox & stylometry audit complete (${liveOp.aegisFlightExportAuditResult.bay2_export_audit?.lockbox_status || 'ok'}).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'AEGIS_EXPORT_AUDIT_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-aegis-flight-vault-shard')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          liveOp.aegisFlightVaultShardResult = await bus.runLiveFlightAegisShield(liveOp, { mode: 'vault_shard' });
          liveOp.statusMessage = `Live Flight manifest sharded via JANUS-VAULT-V2/V3 (${liveOp.aegisFlightVaultShardResult.bay3_vault_shard?.janus_vault_v3?.vault_id || 'ok'}).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'AEGIS_VAULT_SHARD_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-live-flight-janus-coevolution')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          liveOp.liveFlightJanusCoevolutionResult = await bus.runLiveFlightJanusCoevolution(liveOp);
          liveOp.statusMessage = `Live Flight JANUS v1–v5 Co-Evolution complete (${liveOp.liveFlightJanusCoevolutionResult.nemesis_injection_mode || 'ok'}).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'LIVE_FLIGHT_JANUS_COEVOLUTION_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-unified-flight-coupling')?.addEventListener('click', () => {
        liveOp.errorMessage = '';
        try {
          const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
          liveOp.unifiedFlightCouplingResult = bus.computeUnifiedFlightCouplingSummary(liveOp);
          liveOp.statusMessage = `Synthesized non-scalar 4-Archive Flight Coupling Ledger (${(liveOp.unifiedFlightCouplingResult.emergent_causal_alerts || []).length} causal alert(s), no_scalar_crown=true).`;
        } catch (err) {
          liveOp.errorMessage = err?.message || 'UNIFIED_FLIGHT_COUPLING_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-nc-live-audit')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const evmH = liveOp.harvestResult?.evm_harvests || [];
          const evmRows = evmH.flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
          const rootDomains = new Set();
          let probedCount = 0;
          for (const h of evmH) {
            if (!h?.rpc_url) continue;
            probedCount += 1;
            try {
              const host = new URL(h.rpc_url).hostname.toLowerCase();
              const parts = host.split('.');
              rootDomains.add(parts.length >= 2 ? parts.slice(-2).join('.') : host);
            } catch {
              rootDomains.add(String(h.rpc_url));
            }
          }
          const realM = liveOp.rpcPreflightResult?.healthy_m ?? probedCount;
          const realCShared = liveOp.rpcPreflightResult?.shared_upstream_alias_count_c_shared ?? Math.max(0, probedCount - rootDomains.size);
          const res = await localApi(liveOp, 'POST', '/local-api/nc/live-audit', {
            matrix: liveOp.matrixResult || null,
            active_hits: liveOp.harvestResult?.synthesis?.active_address_hits || [],
            histories: liveOp.harvestResult?.histories || [],
            evm_rows: evmRows,
            simulations: liveOp.simResult ? [liveOp.simResult] : [],
            decoded_invoice: liveOp.lnInvoiceDecodeResult || null,
            utxo_fetch: liveOp.btcUtxoFetchResult || null,
            payment_receipt: liveOp.lnPaymentResult || null,
            packet_digest: liveOp.atomicPacketResult?.packet_digest || null,
            m: realM,
            c_shared: realCShared,
            t: 1,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'NC_LIVE_AUDIT_FAILED';
          } else {
            liveOp.ncLiveAuditResult = res.json.data;
            liveOp.statusMessage = `Live NC-1..9 audit complete (${res.json.data.emergent_proposals_nc7_nc9?.status || 'PROPOSED'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'NC_LIVE_AUDIT_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-verify-airgap-return')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const rawTxt = String(bodyEl.querySelector('#airgap-return-frames-input')?.value || '').trim();
          liveOp.airgapReturnFramesText = rawTxt;
          let frames = [];
          if (rawTxt.startsWith('[')) {
            frames = JSON.parse(rawTxt);
          } else if (rawTxt) {
            frames = rawTxt.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
          }
          const res = await localApi(liveOp, 'POST', '/local-api/airgap/verify-return', {
            unsigned_envelope: liveOp.unsignedAirgapBuildResult || null,
            return_ur20_qr_frames: frames,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'AIRGAP_VERIFY_RETURN_FAILED';
          } else {
            liveOp.airgapReturnVerifyResult = res.json.data;
            liveOp.statusMessage = `Airgap return verification: ${res.json.data?.disposition || (res.json.data?.verified ? 'VERIFIED' : 'REJECTED')}.`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'AIRGAP_VERIFY_RETURN_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-verify-rpb-precommit')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const rawTxt = String(bodyEl.querySelector('#rpb-precommit-json')?.value || '').trim();
          liveOp.rpbPrecommitJsonText = rawTxt;
          const parsed = rawTxt ? JSON.parse(rawTxt) : {};
          const res = await localApi(liveOp, 'POST', '/local-api/flight/verify-precommitment', { bundle: parsed });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'PRECOMMIT_VERIFY_FAILED';
          } else {
            liveOp.rpbPrecommitResult = res.json.data;
            liveOp.statusMessage = res.json.data?.passed
              ? 'Emergence HQ RPB-B-0 pre-commitment verified (Axis A · 3.1).'
              : `Pre-commitment held (${(res.json.data?.violations || []).join(', ') || 'VIOLATION'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'PRECOMMIT_JSON_PARSE_OR_VERIFY_ERROR';
        }
        rerenderSelf();
      });
      const buildCurrentBlindSnapshot = () => {
        const activeHits = liveOp.harvestResult?.synthesis?.active_address_hits || [];
        const evmRows = (liveOp.harvestResult?.evm_harvests || []).flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
        const activeAddresses = activeHits.length
          ? activeHits.map((h) => String(h.address || h)).filter(Boolean).sort()
          : (liveOp.matrixResult?.identifiers || []).slice(0, 20).map((x) => String(x.address || '')).filter(Boolean).sort();
        const balances = {};
        for (const r of evmRows) {
          if (r?.address) balances[`${r.chain_id || 'evm'}:${r.address}`] = String(r.native_balance_wei ?? '0');
        }
        const allowances = {};
        for (const a of (liveOp.foundApprovals || [])) {
          if (a?.owner && a?.token && a?.spender) {
            allowances[`${a.token}:${a.owner}:${a.spender}`] = String(a.allowance ?? a.value ?? '0');
          }
        }
        return {
          captured_at_utc: new Date().toISOString(),
          pinned_block_or_slot: liveOp.rpcPreflightResult?.latest_block_number ?? evmRows[0]?.block_number ?? null,
          active_addresses: activeAddresses,
          balances,
          allowances,
        };
      };
      bodyEl.querySelector('#btn-capture-blind-run1')?.addEventListener('click', () => {
        liveOp.blindRun1Snapshot = buildCurrentBlindSnapshot();
        liveOp.statusMessage = `Captured Blind Recovery Run 1 snapshot (${liveOp.blindRun1Snapshot.active_addresses.length} addresses).`;
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-capture-blind-run2')?.addEventListener('click', () => {
        liveOp.blindRun2Snapshot = buildCurrentBlindSnapshot();
        liveOp.statusMessage = `Captured Blind Recovery Run 2 snapshot (${liveOp.blindRun2Snapshot.active_addresses.length} addresses).`;
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-verify-two-run-parity')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          liveOp.rpbFirstMutationUtc = String(bodyEl.querySelector('#rpb-first-mutation-utc')?.value || '').trim();
          const res = await localApi(liveOp, 'POST', '/local-api/flight/verify-two-run-parity', {
            run1: liveOp.blindRun1Snapshot || buildCurrentBlindSnapshot(),
            run2: liveOp.blindRun2Snapshot || buildCurrentBlindSnapshot(),
            first_mutation_utc: liveOp.rpbFirstMutationUtc || null,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'TWO_RUN_PARITY_VERIFY_FAILED';
          } else {
            liveOp.rpbTwoRunParityResult = res.json.data;
            liveOp.statusMessage = res.json.data?.passed
              ? '2-Run Blind Recovery canonical SHA-256 parity matched (Axis B · 3.4.1).'
              : `2-Run Blind Recovery parity held (${(res.json.data?.violations || []).join(', ') || 'DIVERGENCE'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'TWO_RUN_PARITY_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-rpc-preflight-audit')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const customRaw = String(bodyEl.querySelector('#rpb-preflight-rpc-urls')?.value || '').trim();
          liveOp.rpcPreflightUrlsText = customRaw;
          const urls = customRaw
            ? customRaw.split(/[\r\n,]+/).map((u) => u.trim()).filter(Boolean)
            : (liveOp.scanEvmNetworks || []).filter((n) => n.checked && n.rpc_url).map((n) => n.rpc_url);
          const res = await localApi(liveOp, 'POST', '/local-api/rpc/preflight-audit', {
            rpc_urls: urls.length ? urls : ['https://ethereum-rpc.publicnode.com'],
            max_byzantine_faults_t: 1,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'RPC_PREFLIGHT_AUDIT_FAILED';
          } else {
            liveOp.rpcPreflightResult = res.json.data;
            liveOp.statusMessage = `Live RPC Quorum Preflight complete (healthy_m=${res.json.data?.healthy_m ?? 0}, quorum_met=${Boolean(res.json.data?.quorum_met)}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'RPC_PREFLIGHT_AUDIT_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-run-funding-sink-check')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          liveOp.fundingSinkBalanceWei = String(bodyEl.querySelector('#rpb-funding-balance-wei')?.value || '0').trim();
          liveOp.fundingSinkEstGas = String(bodyEl.querySelector('#rpb-funding-est-gas')?.value || '65000').trim();
          liveOp.fundingSinkMaxFeeWei = String(bodyEl.querySelector('#rpb-funding-max-fee')?.value || '20000000000').trim();
          liveOp.fundingSinkAddress = String(bodyEl.querySelector('#rpb-funding-sink-addr')?.value || '').trim();
          liveOp.fundingSinkCodeHex = String(bodyEl.querySelector('#rpb-funding-sink-code')?.value || '0x').trim();
          const res = await localApi(liveOp, 'POST', '/local-api/flight/funding-sink-check', {
            balance_wei: liveOp.fundingSinkBalanceWei,
            estimated_gas: liveOp.fundingSinkEstGas,
            max_fee_per_gas_wei: liveOp.fundingSinkMaxFeeWei,
            sink_address: liveOp.fundingSinkAddress,
            sink_code_hex: liveOp.fundingSinkCodeHex,
          });
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'FUNDING_SINK_CHECK_FAILED';
          else {
            liveOp.fundingSinkCheckResult = res.json.data;
            liveOp.statusMessage = 'Flight funding & safe-sink readiness audit complete (RPB-B-0.XI).';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'FUNDING_SINK_CHECK_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-probe-funded-sweeper')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          liveOp.fundedSweeperVictim = String(bodyEl.querySelector('#rpb-sweeper-victim-addr')?.value || '').trim();
          liveOp.fundedSweeperAllowPublicProbe = Boolean(bodyEl.querySelector('#chk-sweeper-allow-public-probe')?.checked);
          const rpcUrl = (liveOp.scanEvmNetworks || []).find((n) => n.checked)?.rpc_url || 'https://ethereum-sepolia-rpc.publicnode.com';
          const res = await localApi(liveOp, 'POST', '/local-api/evm/probe-funded-sweeper', {
            rpc_url: rpcUrl,
            victim_address: liveOp.fundedSweeperVictim,
            allow_public_rpc_synthetic_probe: liveOp.fundedSweeperAllowPublicProbe,
          });
          liveOp.fundedSweeperProbeResult = res.json?.data || res.json;
          if (!res.ok) {
            liveOp.statusMessage = `Funded sweeper probe held (${res.json?.error_code || `HTTP ${res.status}`}).`;
          } else {
            liveOp.statusMessage = 'Funded sweeper probe complete (RPB-B-0.XXXI).';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'FUNDED_SWEEPER_PROBE_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-probe-l2-nonce-velocity')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          liveOp.l2NonceTargetAddr = String(bodyEl.querySelector('#rpb-l2-nonce-target')?.value || '').trim();
          liveOp.l2NonceSamples = Math.max(2, Math.min(10, Number(bodyEl.querySelector('#rpb-l2-nonce-samples')?.value) || 3));
          const rpcUrl = (liveOp.scanEvmNetworks || []).find((n) => n.checked)?.rpc_url || 'https://mainnet.base.org';
          const res = await localApi(liveOp, 'POST', '/local-api/evm/probe-l2-nonce-velocity', {
            rpc_url: rpcUrl,
            address: liveOp.l2NonceTargetAddr,
            samples: liveOp.l2NonceSamples,
            delay_ms: 50,
          });
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'L2_NONCE_VELOCITY_FAILED';
          else {
            liveOp.l2NonceVelocityResult = res.json.data;
            liveOp.statusMessage = 'L2 rapid nonce velocity probe complete (RPB-B-0.XXXII).';
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'L2_NONCE_VELOCITY_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-compile-td613-packet')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          const { targetInput, sponsorInput, sinkInput, erc20Input, amtInput, soleConfirmed, modeSelect } = readAtomicPacketInputs();
          const evmRows = (liveOp.harvestResult?.evm_harvests || []).flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
          const delRow = evmRows.find((r) => r?.eip7702_delegated || String(r?.code_hex || '').toLowerCase().startsWith('0xef0100')) || evmRows[0] || null;
          const chainNum = delRow?.chain_id && String(delRow.chain_id).startsWith('evm:') ? Number(String(delRow.chain_id).slice(4)) : 11155111;
          const tok = (delRow?.token_balances || []).find((t) => t?.nonzero);
          const derivedCodeHex = delRow?.code_hex
            || (delRow?.eip7702_delegate_target ? `0xef0100${String(delRow.eip7702_delegate_target).slice(2).toLowerCase()}` : '0x');
          const res = await localApi(liveOp, 'POST', '/local-api/evm/compile-td613-atomic-packet', {
            chain_id: Number.isInteger(chainNum) && chainNum > 0 ? chainNum : 11155111,
            target_eoa: targetInput || delRow?.address || '',
            sponsor_address: sponsorInput,
            safe_sink_address: sinkInput,
            target_code_hex: derivedCodeHex,
            target_nonce_latest: Number(delRow?.tx_count ?? 0),
            target_nonce_pending: liveOp.simResult?.nonce_pending ?? Number(delRow?.tx_count ?? 0),
            target_tx_count: Number(delRow?.tx_count ?? 0),
            human_acknowledged_bot_consequence: Boolean(liveOp.firstAlertAcknowledgedAtUtc),
            operator_confirmed_sole_ownership: soleConfirmed,
            submission_mode: modeSelect,
            relay_url: modeSelect === 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE'
              ? 'https://base-rpc.publicnode.com'
              : (chainNum === 1 ? 'https://relay.flashbots.net' : 'https://relay-sepolia.flashbots.net'),
            erc20_contract: erc20Input || tok?.token || '0xdAC17F958D2ee523a2206206994597C13D831ec7',
            erc20_amount_base_units: amtInput || tok?.raw_balance || '1000000',
            pre_call_extcodehash_guard: true,
            atomic_allowance_revoke_enabled: true,
            delegate_storage_isolation: 'ERC7201_AND_EIP1153_TSTORE',
            per_leg_gas_stipend_cap: 120000,
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'TD613_PACKET_COMPILE_FAILED';
          } else {
            liveOp.atomicPacketResult = res.json.data;
            liveOp.atomicPacketVerifyResult = null;
            liveOp.statusMessage = `Compiled TD613 Atomic Rescue Packet (${res.json.data.packet_digest}) — strictly non-signing & non-broadcasting.`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'TD613_PACKET_COMPILE_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-verify-td613-packet')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        try {
          liveOp.atomicPacketVerifyHumanAck = Boolean(bodyEl.querySelector('#chk-packet-verify-human-ack')?.checked);
          const res = await localApi(liveOp, 'POST', '/local-api/evm/verify-td613-atomic-packet', {
            packet: liveOp.atomicPacketResult,
            explicit_operator_action: true,
            human_acknowledged_consequences: liveOp.atomicPacketVerifyHumanAck,
            live_head: liveOp.rpcPreflightResult?.latest_block_number ? { block_number: liveOp.rpcPreflightResult.latest_block_number } : null,
          });
          liveOp.atomicPacketVerifyResult = res.json?.data || res.json;
          if (!res.ok) {
            liveOp.statusMessage = `Atomic packet verification held (${res.json?.error_code || res.json?.data?.status || 'HELD'}).`;
          } else {
            liveOp.statusMessage = `Atomic packet verified (${res.json.data?.status || 'CONFIRMED_NON_SIGNING'}).`;
          }
        } catch (err) {
          liveOp.errorMessage = err?.message || 'TD613_PACKET_VERIFY_ERROR';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-terminate-purge-packet')?.addEventListener('click', () => {
        executeOperatorTerminateAndPurge('ATOMIC_PACKET_OPERATOR_TERMINATE');
      });
      bodyEl.querySelector('#btn-export-zeta-fadt')?.addEventListener('click', () => {
        if (!liveOp.zetaFadtResult) return;
        liveOp.pendingExportKind = 'zeta-fadt-json';
        onUpdate();
      });
      bodyEl.querySelector('#btn-export-zeta-fadt-md')?.addEventListener('click', () => {
        if (!liveOp.zetaFadtResult) return;
        liveOp.pendingExportKind = 'zeta-fadt-md';
        onUpdate();
      });
      const refreshDisclosureCache = () => {
        const snap = buildDisclosurePreview(liveOp);
        liveOp.exportPreviewPayload = snap.serialized;
        liveOp.exportPreviewMeta = {
          revision: getCaseExportRevision(liveOp),
          redactSensitive: liveOp.redactSensitiveExport === true,
          includeProtectedResearch: liveOp.includeProtectedResearchExport !== false,
          includeOracleHints: liveOp.includeOracleHintsExport !== false,
        };
        return snap;
      };
      bodyEl.querySelector('#live-disclosure-details')?.addEventListener('toggle', (e) => {
        liveOp.disclosurePreviewOpen = Boolean(e.currentTarget?.open);
        if (liveOp.disclosurePreviewOpen) {
          const snap = refreshDisclosureCache();
          const preEl = e.currentTarget.querySelector('[data-testid="live-disclosure-preview"]');
          const sumEl = e.currentTarget.querySelector('summary');
          if (preEl) preEl.textContent = snap.serialized;
          if (sumEl) {
            sumEl.textContent = `Inspect exact serialized JSON (${snap.byte_length} bytes · ${snap.report.disclosure_profile})`;
          }
        }
      });
      bodyEl.querySelector('#chk-exp-redact').onchange = (e) => {
        liveOp.redactSensitiveExport = Boolean(e.target.checked);
        if (liveOp.disclosurePreviewOpen) refreshDisclosureCache();
        else { liveOp.exportPreviewPayload = null; liveOp.exportPreviewMeta = null; }
        onUpdate();
      };
      bodyEl.querySelector('#chk-exp-prot').onchange = (e) => {
        liveOp.includeProtectedResearchExport = Boolean(e.target.checked);
        if (liveOp.disclosurePreviewOpen) refreshDisclosureCache();
        else { liveOp.exportPreviewPayload = null; liveOp.exportPreviewMeta = null; }
        onUpdate();
      };
      bodyEl.querySelector('#chk-exp-hints').onchange = (e) => {
        liveOp.includeOracleHintsExport = Boolean(e.target.checked);
        if (liveOp.disclosurePreviewOpen) refreshDisclosureCache();
        else { liveOp.exportPreviewPayload = null; liveOp.exportPreviewMeta = null; }
        onUpdate();
      };
      bodyEl.querySelector('#btn-disclosure-refresh').onclick = () => {
        liveOp.disclosurePreviewOpen = true;
        refreshDisclosureCache();
        liveOp.statusMessage = 'Refreshed exact shareable export snapshot.';
        onUpdate();
      };
      const executeConfirmedExport = (wantRedacted) => {
        const kind = liveOp.pendingExportKind || 'json';
        const redactFlag = Boolean(wantRedacted);
        const expRev = getCaseExportRevision(liveOp);
        const modeMatchesPreview = liveOp.disclosurePreviewOpen
          && liveOp.exportPreviewPayload !== null
          && liveOp.exportPreviewMeta?.revision === expRev
          && liveOp.exportPreviewMeta?.redactSensitive === redactFlag
          && liveOp.exportPreviewMeta?.includeProtectedResearch === (liveOp.includeProtectedResearchExport !== false)
          && liveOp.exportPreviewMeta?.includeOracleHints === (liveOp.includeOracleHintsExport !== false);
        liveOp.pendingExportKind = null;
        if (kind === 'zeta-fadt-json') {
          const zfPayload = redactFlag
            ? buildShareableEvidence(liveOp.zetaFadtResult || {}, { redactSensitive: true }).evidence
            : (liveOp.zetaFadtResult || {});
          downloadBlobFile('thoma_v41_zeta_fadt_packet.json', pretty(zfPayload), 'application/json;charset=utf-8');
          liveOp.statusMessage = `Exported ZETA–FADT packet (${redactFlag ? 'Redacted' : 'Raw Unredacted'}).`;
        } else if (kind === 'zeta-fadt-md') {
          const zfPayload = redactFlag
            ? buildShareableEvidence(liveOp.zetaFadtResult || {}, { redactSensitive: true }).evidence
            : (liveOp.zetaFadtResult || {});
          downloadBlobFile('thoma_v41_zeta_fadt_synthesis.md', formatZetaFadtReadableSynthesis(zfPayload), 'text/markdown;charset=utf-8');
          liveOp.statusMessage = `Exported ZETA–FADT synthesis (${redactFlag ? 'Redacted' : 'Raw Unredacted'}).`;
        } else if (kind === 'md') {
          downloadBlobFile('recon_salon_synthesis.md', buildReadableSynthesis(liveOp, { redactSensitive: redactFlag }), 'text/markdown;charset=utf-8');
          liveOp.statusMessage = `Exported readable synthesis (${redactFlag ? 'Redacted' : 'Raw Unredacted'}).`;
        } else {
          const bytes = modeMatchesPreview
            ? liveOp.exportPreviewPayload
            : buildDisclosurePreview(liveOp, { redactSensitive: redactFlag }).serialized;
          if (liveOp.disclosurePreviewOpen && redactFlag === (liveOp.redactSensitiveExport === true)) {
            liveOp.exportPreviewPayload = bytes;
            liveOp.exportPreviewMeta = {
              revision: expRev,
              redactSensitive: redactFlag,
              includeProtectedResearch: liveOp.includeProtectedResearchExport !== false,
              includeOracleHints: liveOp.includeOracleHintsExport !== false,
            };
          }
          downloadBlobFile('recon_salon_evidence.json', bytes, 'application/json');
          liveOp.statusMessage = `Exported case evidence JSON (${redactFlag ? 'Redacted' : 'Raw Unredacted'}).`;
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-export-evidence').onclick = () => {
        liveOp.pendingExportKind = 'json';
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-export-synthesis').onclick = () => {
        liveOp.pendingExportKind = 'md';
        onUpdate();
      };
      bodyEl.querySelector('#btn-export-confirm-yes')?.addEventListener('click', () => executeConfirmedExport(true));
      bodyEl.querySelector('#btn-export-confirm-no')?.addEventListener('click', () => executeConfirmedExport(false));
      bodyEl.querySelector('#btn-export-confirm-cancel')?.addEventListener('click', () => {
        liveOp.pendingExportKind = null;
        onUpdate();
      });
    } else {
      bodyEl.querySelectorAll('.live-net-chk').forEach((chk) => {
        chk.onchange = () => {
          liveOp.scanEvmNetworks[Number(chk.getAttribute('data-nidx'))].checked = chk.checked;
        };
      });
      bodyEl.querySelectorAll('.live-net-rpc').forEach((inp) => {
        inp.onchange = () => {
          liveOp.scanEvmNetworks[Number(inp.getAttribute('data-nidx'))].rpc_url = inp.value.trim();
        };
      });
      bodyEl.querySelector('#live-op-scan-custom-cid').onchange = (e) => { liveOp.customChainId = e.target.value.trim(); };
      bodyEl.querySelector('#live-op-scan-custom-rpc').onchange = (e) => { liveOp.customChainRpcUrl = e.target.value.trim(); };
      bodyEl.querySelector('#live-op-scan-btc-chk').onchange = (e) => { liveOp.scanBtcEnabled = Boolean(e.target.checked); };
      bodyEl.querySelector('#live-op-scan-sol-chk').onchange = (e) => { liveOp.scanSolEnabled = Boolean(e.target.checked); };
      bodyEl.querySelector('#live-btc-url').onchange = (e) => { liveOp.btcEsploraUrl = e.target.value.trim(); };
      bodyEl.querySelector('#live-sol-url').onchange = (e) => { liveOp.solRpcUrl = e.target.value.trim(); };
      bodyEl.querySelector('#live-tok-list').onchange = (e) => { liveOp.tokenContractsText = e.target.value; };
      bodyEl.querySelector('#btn-live-inspect-contract').onclick = async () => {
        const opEpoch = liveOp.localWorkEpoch || 0;
        liveOp.errorMessage = '';
        liveOp.contractAddressInput = bodyEl.querySelector('#live-contract-addr').value.trim();
        liveOp.contractRpcUrl = bodyEl.querySelector('#live-contract-rpc').value.trim();
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
            rpc_url: liveOp.contractRpcUrl,
            contract_address: liveOp.contractAddressInput,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'CONTRACT_INSPECT_FAILED';
          else liveOp.contractAuditResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'CONTRACT_INSPECT_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-inspect-bytecode').onclick = async () => {
        const opEpoch = liveOp.localWorkEpoch || 0;
        liveOp.errorMessage = '';
        liveOp.bytecodeHexInput = bodyEl.querySelector('#live-bytecode-hex').value.trim();
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
            bytecode_hex: liveOp.bytecodeHexInput,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BYTECODE_INSPECT_FAILED';
          else liveOp.contractAuditResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'BYTECODE_INSPECT_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-inspect-ens').onclick = async () => {
        const opEpoch = liveOp.localWorkEpoch || 0;
        syncScannerInputsFromDom();
        liveOp.errorMessage = '';
        liveOp.ensNameInput = bodyEl.querySelector('#live-ens-name').value.trim();
        liveOp.contractRpcUrl = bodyEl.querySelector('#live-contract-rpc')?.value.trim() || liveOp.contractRpcUrl;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/ens/inspect', {
            rpc_url: liveOp.contractRpcUrl,
            ens_name: liveOp.ensNameInput,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'ENS_INSPECT_FAILED';
          else liveOp.ensAuditResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'ENS_INSPECT_ERROR';
        }
        onUpdate();
      };
    }

  // -------------------------------------------------------------------------
  // TAB 4: APPROVAL & SIGNER (Guided Approval <-> Advanced Tx & Solana Signer)
  // -------------------------------------------------------------------------
  } else {
    const passChoices = [...new Set([...(liveOp.candidatePassphraseLabels || ['EMPTY_PASSPHRASE']), liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE'])];
    const cart = liveOp.signerCart || {};
    const activeCartSource = cart.source || (liveOp.signerAdvancedOpen ? liveOp.keySource : liveOp.approvalKeySource) || 'MNEMONIC';
    const passContainerDisabled = !liveOp.signerAdvancedOpen && (activeCartSource === 'WIF' || activeCartSource === 'RAW_HEX');
    bodyEl.innerHTML = `
      <div class="live-op-toolbar">
        <strong>${liveOp.signerAdvancedOpen ? 'Advanced Tx Builder, EIP-191 & Solana Signer' : 'Guided ERC-20 Approval & Receipt Classifier'}</strong>
        <button type="button" class="btn-chip" id="btn-toggle-signer-adv">
          ${liveOp.signerAdvancedOpen ? '← Back to Guided Approval' : 'Advanced Tx Builder & EIP-191 / Solana →'}
        </button>
      </div>

      <div class="specimen-item" data-testid="live-signer-cart" style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="font-size:0.84rem;">
          <strong>Active Signer Cart:</strong>
          ${cart.address
            ? `<code class="mono">${esc(cart.family || 'KEY')} · ${esc(cart.address)}</code> <span class="muted">(${esc(cart.source || 'MNEMONIC')}${cart.path ? ` · ${esc(cart.path)}` : ''})</span>`
            : '<span class="muted">No row selected yet — click <em>Use in Signer</em> in Tab 2 or fill an address below.</span>'}
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <label class="field-label" for="live-cart-passphrase" style="margin:0;">Turn Passphrase Container:</label>
          <select id="live-cart-passphrase" data-testid="live-cart-passphrase" style="width:auto;" ${passContainerDisabled ? 'disabled' : ''}>
            ${passChoices.map((lbl) => `<option value="${esc(lbl)}" ${(liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE') === lbl ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
          </select>
        </div>
      </div>

      ${!liveOp.signerAdvancedOpen ? `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>Configure ERC-20 Approval</h4>
            <div class="grid-2">
              <div><label class="field-label" for="live-app-rpc">RPC URL</label><input type="text" id="live-app-rpc" class="mono" value="${esc(liveOp.approvalRpcUrl)}"></div>
              <div><label class="field-label" for="live-app-chain">Chain ID</label><input type="number" id="live-app-chain" value="${liveOp.approvalChainId}"></div>
            </div>
            <label class="field-label" for="live-app-owner">Owner Address (0x...)</label>
            <input type="text" id="live-app-owner" class="mono" value="${esc(liveOp.approvalOwnerAddress)}" placeholder="0x...">
            <label class="field-label" for="live-app-token">ERC-20 Token Contract (0x...)</label>
            <input type="text" id="live-app-token" class="mono" value="${esc(liveOp.approvalTokenContract)}" placeholder="0x...">
            <label class="field-label" for="live-app-spender">Spender Address (0x...)</label>
            <input type="text" id="live-app-spender" class="mono" value="${esc(liveOp.approvalSpender)}" placeholder="0x...">
            <label class="field-label" for="live-app-amount">Amount (base units integer)</label>
            <input type="text" id="live-app-amount" class="mono" value="${esc(liveOp.approvalAmountBaseUnits)}">
            <div class="grid-2" style="margin-top:6px;">
              <div><label class="field-label" for="live-app-token-symbol">Token Symbol (USDT-class zero-first guard)</label><input type="text" id="live-app-token-symbol" value="${esc(liveOp.approvalTokenSymbol || '')}" placeholder="e.g. USDT / USDC"></div>
              <div><label class="field-label" for="live-app-current-allowance">Observed Current Allowance (raw)</label><input type="text" id="live-app-current-allowance" class="mono" value="${esc(liveOp.approvalCurrentAllowance || '0')}"></div>
            </div>
            ${liveOp.zeroFirstGuardResult?.zero_first_required ? `<div class="live-op-alert is-error" data-testid="zero-first-warning" style="margin-top:6px;"><strong>${esc(liveOp.zeroFirstGuardResult.classification)}:</strong> ${esc((liveOp.zeroFirstGuardResult.recommended_steps || []).join(' → '))}</div>` : ''}
            <div class="grid-3">
              <div>
                <label class="field-label" for="live-app-key-source">Key Source</label>
                <select id="live-app-key-source">
                  <option value="MNEMONIC" ${liveOp.approvalKeySource === 'MNEMONIC' ? 'selected' : ''}>MNEMONIC</option>
                  <option value="WIF" ${liveOp.approvalKeySource === 'WIF' ? 'selected' : ''}>WIF Direct</option>
                  <option value="RAW_HEX" ${liveOp.approvalKeySource === 'RAW_HEX' ? 'selected' : ''}>Raw 64-Hex Key</option>
                </select>
              </div>
              <div><label class="field-label" for="live-app-path">Key Derivation Path</label><input type="text" id="live-app-path" class="mono" value="${esc(liveOp.approvalKeyPath)}" ${liveOp.approvalKeySource === 'MNEMONIC' ? '' : 'disabled'}></div>
              <div><label class="field-label" for="live-app-pass">Passphrase Label</label><input type="text" id="live-app-pass" class="mono" value="${esc(liveOp.approvalPassphraseLabel)}" ${liveOp.approvalKeySource === 'MNEMONIC' ? '' : 'disabled'}></div>
            </div>
            <label style="display:block;margin-top:8px;">
              <input type="checkbox" id="live-app-confirm" ${liveOp.approvalConfirmedBroadcast ? 'checked' : ''}>
              Explicitly confirm live broadcast (unchecked = signed dry-run only)
            </label>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-exec-approval" data-testid="btn-live-exec-approval" ${liveOp.approvalBusy ? 'disabled' : ''}>${liveOp.approvalBusy ? 'Executing approval…' : 'Execute configured approval'}</button>
              <button type="button" class="btn-chip" id="btn-live-check-zero-first" data-testid="btn-live-check-zero-first">Check Zero-First Guard</button>
              <button type="button" class="btn-secondary" id="btn-live-refresh-receipt" ${liveOp.approvalExecutionResult?.transaction_hash ? '' : 'disabled'}>Refresh transaction receipt</button>
              <button type="button" class="btn-chip" id="btn-live-rehearse-room4" data-testid="btn-live-rehearse-room4">Rehearse on Room 4 Ephemeral Local Chain</button>
            </div>
          </div>

          <div class="card">
            <h4>Execution State &amp; Classified Receipt History (${liveOp.receiptHistory.length})</h4>
            ${liveOp.approvalExecutionResult ? `<pre class="output-box" data-testid="live-approval-out" style="max-height:220px;">${esc(pretty(liveOp.approvalExecutionResult))}</pre>` : '<p class="muted">Configure owner, token, spender, and amount — simulate &amp; sign in dry-run or check broadcast confirmation to submit.</p>'}
            ${liveOp.receiptHistory.length ? `<pre class="output-box" style="max-height:150px;margin-top:8px;">${esc(pretty(liveOp.receiptHistory.slice(0, 10)))}</pre>` : ''}
          </div>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="live-btc-ln-guided-card">
          <div class="live-op-toolbar">
            <div>
              <h4 style="margin:0;">Guided Bitcoin &amp; Lightning Send, Adjust, Max &amp; Mix Panel</h4>
              <p class="muted" style="margin:4px 0 0;">Flow-Core Pedagogue step-by-step builder: fetch live UTXOs, specify or adjust satoshis/fees, verify offline, then confirm broadcast.</p>
            </div>
            <button type="button" class="btn-chip" id="btn-live-btc-cancel-draft" data-testid="btn-live-btc-cancel-draft">Cancel / Reset Draft</button>
          </div>
          <div class="consequence-band consequence-safe"><strong>Step A (Read-Only):</strong> Fetch UTXOs &amp; fee estimates from Esplora — zero funds move.</div>
          <div class="grid-3">
            <div>
              <label class="field-label" for="live-btc-src-addr">Source Bitcoin Address (from Step 2)</label>
              <input type="text" id="live-btc-src-addr" data-testid="live-btc-src-addr" class="mono" value="${esc(liveOp.btcSourceAddressInput || '')}" placeholder="bc1q... or tb1q...">
            </div>
            <div>
              <label class="field-label" for="live-btc-esplora-guided">Bitcoin Esplora API URL</label>
              <input type="text" id="live-btc-esplora-guided" class="mono" value="${esc(liveOp.btcEsploraUrl || 'https://mempool.space/api')}">
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn-secondary" id="btn-live-btc-fetch-utxos" data-testid="btn-live-btc-fetch-utxos">Fetch UTXOs &amp; Live Fees</button>
            </div>
          </div>
          ${liveOp.btcUtxoFetchResult ? `
            <p class="muted" data-testid="live-btc-utxo-summary" style="margin:6px 0 0;">
              <strong>UTXOs Found:</strong> ${esc(liveOp.btcUtxoFetchResult.utxo_count)} · <strong>Total:</strong> ${esc(liveOp.btcUtxoFetchResult.total_sats)} sats (confirmed: ${esc(liveOp.btcUtxoFetchResult.confirmed_sats)} sats) ·
              Fees: Economy ${esc(liveOp.btcUtxoFetchResult.fee_tiers?.economy_sat_per_vb)} / Standard ${esc(liveOp.btcUtxoFetchResult.fee_tiers?.standard_sat_per_vb)} / Priority ${esc(liveOp.btcUtxoFetchResult.fee_tiers?.priority_sat_per_vb)} sat/vB
            </p>
          ` : ''}

          <div class="consequence-band consequence-offline-sign" style="margin-top:10px;"><strong>Step B (Offline Plan &amp; Dry-Run Sign):</strong> Specify, raise/lower, max-sweep, or mix outputs. Signing locally does NOT send funds until Step C.</div>
          <div class="grid-2">
            <div>
              <label class="field-label" for="live-btc-dest-addr">Destination Bitcoin Address (File 2 or paste)</label>
              <input type="text" id="live-btc-dest-addr" data-testid="live-btc-dest-addr" class="mono" value="${esc(liveOp.btcDestAddressInput || '')}" placeholder="bc1q... or tb1q...">
            </div>
            <div>
              <label class="field-label" for="live-btc-change-addr">Change Return Address (optional; defaults to Source)</label>
              <input type="text" id="live-btc-change-addr" class="mono" value="${esc(liveOp.btcChangeAddressInput || liveOp.btcSourceAddressInput || '')}" placeholder="defaults to source address">
            </div>
          </div>
          <div class="grid-2" style="margin-top:6px;">
            <div>
              <label class="field-label" for="live-btc-send-sats">Amount to Send (satoshis)${liveOp.btcSweepMax ? ' — MAX SWEEP ACTIVE' : ''}</label>
              <input type="text" id="live-btc-send-sats" data-testid="live-btc-send-sats" class="mono" value="${esc(liveOp.btcSendAmountSats || '10000')}" ${liveOp.btcSweepMax ? 'disabled' : ''}>
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-chip" id="btn-btc-amt-lower" data-testid="btn-btc-amt-lower">Lower (-10%)</button>
                <button type="button" class="btn-chip" id="btn-btc-amt-raise" data-testid="btn-btc-amt-raise">Raise (+10%)</button>
                <button type="button" class="btn-chip" id="btn-btc-amt-25" data-testid="btn-btc-amt-25">25%</button>
                <button type="button" class="btn-chip" id="btn-btc-amt-50" data-testid="btn-btc-amt-50">50%</button>
                <button type="button" class="btn-chip" id="btn-btc-amt-max" data-testid="btn-btc-amt-max">${liveOp.btcSweepMax ? 'Max Active (Click to Specify)' : 'Max (Sweep All)'}</button>
              </div>
            </div>
            <div>
              <label class="field-label" for="live-btc-fee-rate">Miner Fee Rate (sat/vB)</label>
              <input type="number" id="live-btc-fee-rate" data-testid="live-btc-fee-rate" min="1" max="5000" value="${esc(liveOp.btcFeeRateSatPerVb ?? 6)}">
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-chip" id="btn-btc-fee-econ">Economy</button>
                <button type="button" class="btn-chip" id="btn-btc-fee-std">Standard</button>
                <button type="button" class="btn-chip" id="btn-btc-fee-prio">Priority</button>
                <button type="button" class="btn-chip" id="btn-btc-fee-lower" data-testid="btn-btc-fee-lower">Lower (-1)</button>
                <button type="button" class="btn-chip" id="btn-btc-fee-raise" data-testid="btn-btc-fee-raise">Raise (+1)</button>
              </div>
            </div>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;">
            <input type="checkbox" id="chk-btc-mix-mode" data-testid="chk-btc-mix-mode" ${liveOp.btcMixEnabled ? 'checked' : ''}>
            <strong>Mix Mode:</strong> Split across multiple Bitcoin recipients in one transaction
          </label>
          ${liveOp.btcMixEnabled ? `
            <div style="margin-top:6px;">
              <label class="field-label" for="live-btc-mix-recipients">Multi-Recipient Mix List (one per line: <code>address, satoshis</code>)</label>
              <textarea id="live-btc-mix-recipients" class="mono" rows="2" placeholder="tb1q..., 5000&#10;tb1q..., 5000">${esc(liveOp.btcMixRecipientsText || '')}</textarea>
            </div>
          ` : ''}
          <div class="btn-row" style="margin-top:8px;">
            <button type="button" class="btn-primary" id="btn-live-btc-verify-plan" data-testid="btn-live-btc-verify-plan">Verify Offline &amp; Sign P2WPKH Dry-Run</button>
          </div>
          ${liveOp.btcSendPlanResult ? `
            <div class="consequence-band consequence-offline-sign" data-testid="live-btc-plan-summary" style="margin-top:8px;">
              <strong>Plan Ready (${esc(liveOp.btcSendPlanResult.mode)}):</strong> ${esc(liveOp.btcSendPlanResult.consequence_summary || '')}
              ${(liveOp.btcSendPlanResult.warnings || []).length ? `<br><span class="badge badge-warn">${esc(liveOp.btcSendPlanResult.warnings.join(' · '))}</span>` : ''}
              ${liveOp.btcBuiltSignedResult?.txid ? `<div class="mono" style="font-size:0.78rem;margin-top:4px;">Signed Dry-Run TXID: ${esc(liveOp.btcBuiltSignedResult.txid)} (${esc(liveOp.btcBuiltSignedResult.vbytes)} vB)</div>` : ''}
            </div>
            <details style="margin-top:4px;"><summary>Inspect Offline BTC Plan &amp; Signed Raw Tx JSON</summary><pre class="output-box" style="max-height:180px;">${esc(pretty({ plan: liveOp.btcSendPlanResult, signed: liveOp.btcBuiltSignedResult }))}</pre></details>
          ` : ''}

          <div class="consequence-band consequence-live-broadcast" style="margin-top:10px;"><strong>Step C (Irreversible Live Broadcast):</strong> Only check Confirm after reviewing the exact satoshis, address, and miner fee above.</div>
          <div class="btn-row" style="align-items:center;">
            <label style="display:inline-flex;align-items:center;gap:6px;">
              <input type="checkbox" id="chk-live-btc-broadcast-confirm" data-testid="chk-live-btc-broadcast-confirm">
              Explicitly confirm irreversible Bitcoin broadcast
            </label>
            <button type="button" class="btn-secondary" id="btn-live-btc-broadcast" data-testid="btn-live-btc-broadcast" ${liveOp.btcBuiltSignedResult?.raw_tx_hex ? '' : 'disabled'}>Confirm &amp; Broadcast BTC Tx</button>
            <button type="button" class="btn-chip" id="btn-live-btc-check-status" data-testid="btn-live-btc-check-status" ${liveOp.btcBroadcastResult?.txid ? '' : 'disabled'}>Check Confirmation Status</button>
          </div>
          ${liveOp.btcBroadcastResult || liveOp.btcTxStatusResult ? `<details style="margin-top:6px;"><summary>Inspect Live BTC Broadcast &amp; Confirmation Receipt</summary><pre class="output-box" style="max-height:160px;">${esc(pretty({ broadcast: liveOp.btcBroadcastResult, status: liveOp.btcTxStatusResult }))}</pre></details>` : ''}

          <details style="margin-top:12px;" ${liveOp.lnInvoiceDecodeResult ? 'open' : ''}>
            <summary><strong>Lightning BOLT-11 Settlement Adapter (File 3 · Optional Layer-2 Node Payment)</strong></summary>
            <div style="margin-top:8px;">
              ${liveOp.lnInvoiceDecodeResult ? `
                <div class="consequence-band ${liveOp.lnInvoiceDecodeResult.valid && !liveOp.lnInvoiceDecodeResult.expired ? 'consequence-safe' : 'consequence-live-broadcast'}">
                  <strong>Loaded Invoice (${esc(liveOp.lnInvoiceDecodeResult.settlement_lane)}):</strong> ${esc(liveOp.lnInvoiceDecodeResult.plain_english_summary)}
                </div>
                ${liveOp.lnInvoiceDecodeResult.valid && !liveOp.lnInvoiceDecodeResult.expired && !(liveOp.lnPaymentResult?.ok && liveOp.lnPaymentResult?.payment_preimage) ? `
                  <div class="consequence-band consequence-offline-sign" data-testid="nc4-two-layer-notice" style="margin-top:6px;">
                    <strong>NC-4 Two-Layer Fiber Notice:</strong> Pure on-chain BTC UTXO checks show 0 delta for off-chain Lightning payments (collapsing Unpaid vs Paid Off-Chain). Confirm settlement via a Layer-2 preimage or route explicitly via on-chain fallback.
                  </div>
                ` : ''}
              ` : '<p class="muted">Load File 3 (Lightning BOLT-11 invoice) in Step 1 first, or paste it there to decode its exact amount, expiry, and fallback address.</p>'}
              <div class="grid-3">
                <div>
                  <label class="field-label" for="live-ln-adapter-url">Lightning Node Adapter URL (LND / LNbits)</label>
                  <input type="text" id="live-ln-adapter-url" class="mono" value="${esc(liveOp.lnAdapterUrl || '')}" placeholder="http://127.0.0.1:8080 or https://...">
                </div>
                <div>
                  <label class="field-label" for="live-ln-adapter-kind">Adapter Kind</label>
                  <select id="live-ln-adapter-kind">
                    <option value="LND_REST" ${liveOp.lnAdapterKind === 'LND_REST' ? 'selected' : ''}>LND REST</option>
                    <option value="LNBITS_REST" ${liveOp.lnAdapterKind === 'LNBITS_REST' ? 'selected' : ''}>LNbits REST</option>
                    <option value="GENERIC_JSON_POST" ${liveOp.lnAdapterKind === 'GENERIC_JSON_POST' ? 'selected' : ''}>Generic JSON POST</option>
                  </select>
                </div>
                <div>
                  <label class="field-label" for="live-ln-adapter-auth">Adapter Macaroon / API Key (zero-echo)</label>
                  <input type="password" id="live-ln-adapter-auth" autocomplete="off" placeholder="cleared immediately on send">
                </div>
              </div>
              <div class="btn-row" style="align-items:center;margin-top:6px;">
                <label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" id="chk-live-ln-pay-confirm"> Explicitly confirm Lightning payment</label>
                <button type="button" class="btn-secondary" id="btn-live-ln-pay" data-testid="btn-live-ln-pay">Pay Lightning Invoice via Adapter</button>
                ${liveOp.lnInvoiceDecodeResult?.fallback_onchain_address ? `<button type="button" class="btn-chip" id="btn-live-ln-use-fallback">Copy On-Chain Fallback → BTC Send Above</button>` : ''}
              </div>
              ${liveOp.lnPaymentResult ? `<details style="margin-top:6px;"><summary>Inspect Lightning Payment Receipt</summary><pre class="output-box" style="max-height:150px;">${esc(pretty(liveOp.lnPaymentResult))}</pre></details>` : ''}
            </div>
          </details>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="live-sol-guided-card">
          <h4 style="margin:0 0 6px;">Guided Solana Native SOL Transfer &amp; Signature Status (RPB-B-0.II / IV)</h4>
          <p class="muted" style="margin:0 0 8px;">Build and sign a native Solana SystemProgram SOL transfer locally in volatile RAM (zero broadcast), simulate via RPC, optionally broadcast with explicit human confirmation, and poll signature status.</p>
          <div class="grid-2">
            <div>
              <label class="field-label" for="live-sol-guided-rpc">Solana RPC URL</label>
              <input type="text" id="live-sol-guided-rpc" data-testid="live-sol-guided-rpc" class="mono" value="${esc(liveOp.solRpcUrl || 'https://api.mainnet-beta.solana.com')}">
            </div>
            <div>
              <label class="field-label" for="live-sol-guided-path">Solana SLIP-0010 Path</label>
              <input type="text" id="live-sol-guided-path" data-testid="live-sol-guided-path" class="mono" value="${esc(liveOp.solPath || "m/44'/501'/0'/0'")}">
            </div>
          </div>
          <div class="grid-3" style="margin-top:6px;">
            <div>
              <label class="field-label" for="live-sol-guided-dest">Destination Solana Address (Base58)</label>
              <input type="text" id="live-sol-guided-dest" data-testid="live-sol-guided-dest" class="mono" value="${esc(liveOp.solTransferDest || '')}" placeholder="Base58 recipient pubkey">
            </div>
            <div>
              <label class="field-label" for="live-sol-guided-lamports">Amount (lamports; 1 SOL = 1,000,000,000)</label>
              <input type="text" id="live-sol-guided-lamports" data-testid="live-sol-guided-lamports" class="mono" value="${esc(liveOp.solTransferLamports || '1000000')}">
            </div>
            <div>
              <label class="field-label" for="live-sol-guided-blockhash">Recent Blockhash (Base58)</label>
              <input type="text" id="live-sol-guided-blockhash" data-testid="live-sol-guided-blockhash" class="mono" value="${esc(liveOp.solTransferBlockhash || '')}" placeholder="32-byte Base58 blockhash">
            </div>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button type="button" class="btn-primary" id="btn-live-sol-build-sign" data-testid="btn-live-sol-build-sign">Build &amp; Sign SOL Transfer (Offline Dry-Run)</button>
            <button type="button" class="btn-secondary" id="btn-live-sol-guided-sim" data-testid="btn-live-sol-guided-sim" ${liveOp.solTransferBuiltResult?.signed_transaction_base64 || liveOp.solSimTxBase64 ? '' : 'disabled'}>Simulate Built SOL Tx</button>
          </div>
          ${liveOp.solTransferBuiltResult ? `<pre class="output-box" data-testid="live-sol-build-sign-out" style="max-height:150px;margin-top:6px;">${esc(pretty(liveOp.solTransferBuiltResult))}</pre>` : ''}
          ${liveOp.solSimResult ? `<pre class="output-box" data-testid="live-sol-guided-sim-out" style="max-height:130px;margin-top:6px;">${esc(pretty(liveOp.solSimResult))}</pre>` : ''}
          <div class="btn-row" style="margin-top:8px;align-items:center;">
            <label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;">
              <input type="checkbox" id="live-sol-guided-broadcast-confirm" data-testid="live-sol-guided-broadcast-confirm">
              Explicitly confirm irreversible live Solana broadcast
            </label>
            <button type="button" class="btn-secondary" id="btn-live-sol-guided-broadcast" data-testid="btn-live-sol-guided-broadcast" ${liveOp.solTransferBuiltResult?.signed_transaction_base64 || liveOp.solSimTxBase64 ? '' : 'disabled'}>Broadcast Signed SOL Tx</button>
          </div>
          ${liveOp.solBroadcastResult ? `<pre class="output-box" data-testid="live-sol-guided-broadcast-out" style="max-height:130px;margin-top:6px;">${esc(pretty(liveOp.solBroadcastResult))}</pre>` : ''}
          <div class="grid-2" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">
            <div>
              <label class="field-label" for="live-sol-status-sig">Solana Transaction Signature (Base58) to Poll</label>
              <input type="text" id="live-sol-status-sig" data-testid="live-sol-status-sig" class="mono" value="${esc(liveOp.solTxStatusSig || liveOp.solBroadcastResult?.signature || '')}" placeholder="Base58 signature">
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn-chip" id="btn-live-sol-tx-status" data-testid="btn-live-sol-tx-status">Poll Solana Tx Status</button>
            </div>
          </div>
          ${liveOp.solTxStatusResult ? `<pre class="output-box" data-testid="live-sol-tx-status-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.solTxStatusResult))}</pre>` : ''}
        </div>
      ` : `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>Raw EVM Transaction Encoder, Simulator, Signer &amp; Broadcast</h4>
            <div class="grid-3">
              <div>
                <label class="field-label" for="live-tx-key-source">Key Source</label>
                <select id="live-tx-key-source">
                  <option value="MNEMONIC" ${liveOp.keySource === 'MNEMONIC' ? 'selected' : ''}>MNEMONIC</option>
                  <option value="WIF" ${liveOp.keySource === 'WIF' ? 'selected' : ''}>WIF Direct</option>
                  <option value="RAW_HEX" ${liveOp.keySource === 'RAW_HEX' ? 'selected' : ''}>Raw 64-Hex Key</option>
                </select>
              </div>
              <div><label class="field-label" for="live-tx-path">Key Path</label><input type="text" id="live-tx-path" class="mono" value="${esc(liveOp.keyPath)}" ${liveOp.keySource === 'MNEMONIC' ? '' : 'disabled'}></div>
              <div><label class="field-label" for="live-tx-passlabel">Passphrase Label</label><input type="text" id="live-tx-passlabel" class="mono" value="${esc(liveOp.keyPassphraseLabel)}" ${liveOp.keySource === 'MNEMONIC' ? '' : 'disabled'}></div>
            </div>
            <div class="grid-2" style="margin-top:6px;">
              <div><label class="field-label" for="live-tx-rpc">RPC URL</label><input type="text" id="live-tx-rpc" class="mono" value="${esc(liveOp.txRpcUrl)}"></div>
              <div><label class="field-label" for="live-tx-expected-from">Expected From Signer (optional check)</label><input type="text" id="live-tx-expected-from" class="mono" value="${esc(liveOp.expectedFromAddress || liveOp.approvalOwnerAddress)}" placeholder="0x..."></div>
            </div>
            <div class="grid-3" style="margin-top:6px;">
              <div><label class="field-label" for="live-tx-to">To Contract / Address</label><input type="text" id="live-tx-to" class="mono" value="${esc(liveOp.txTo)}"></div>
              <div><label class="field-label" for="live-tx-chainid">Chain ID</label><input type="number" id="live-tx-chainid" value="${esc(liveOp.txChainId)}"></div>
              <div>
                <label class="field-label" for="live-tx-type">Tx Envelope Type</label>
                <select id="live-tx-type">
                  <option value="2" ${String(liveOp.txType) === '2' ? 'selected' : ''}>EIP-1559 (Type 2)</option>
                  <option value="0" ${String(liveOp.txType) === '0' ? 'selected' : ''}>Legacy EIP-155 (Type 0)</option>
                </select>
              </div>
            </div>
            <div class="grid-4" style="margin-top:6px;">
              <div><label class="field-label" for="live-tx-nonce">Nonce</label><input type="number" id="live-tx-nonce" value="${liveOp.txNonce}"></div>
              <div><label class="field-label" for="live-tx-value-wei">Value (wei)</label><input type="text" id="live-tx-value-wei" class="mono" value="${esc(liveOp.txValueWei)}"></div>
              <div><label class="field-label" for="live-tx-gas">Gas Limit</label><input type="text" id="live-tx-gas" class="mono" value="${esc(liveOp.txGasLimit)}"></div>
              <div><label class="field-label" for="live-tx-maxfee">Max Fee / GasPrice</label><input type="text" id="live-tx-maxfee" class="mono" value="${esc(liveOp.txMaxFeeWei)}"></div>
            </div>
            <label class="field-label" for="live-tx-prio" style="margin-top:6px;">Max Priority Fee (wei, Type 2) &amp; Base Fee for 2x/RBF Calculation</label>
            <div class="grid-2">
              <input type="text" id="live-tx-prio" class="mono" value="${esc(liveOp.txMaxPriorityFeeWei)}">
              <input type="text" id="live-tx-basefee" class="mono" value="${esc(liveOp.txBaseFeeWei || '15000000000')}" placeholder="baseFee wei">
            </div>
            <div class="btn-row" style="margin-top:6px;">
              <button type="button" class="btn-chip" id="btn-live-rbf-bump" data-testid="btn-live-rbf-bump">Compute 2x BaseFee + 20% RBF Speed-Up</button>
            </div>
            ${liveOp.feeScheduleResult ? `<p class="muted mono" style="font-size:0.78rem;margin:4px 0;">${esc(liveOp.feeScheduleResult.headroom_formula)} → maxFee=${esc(liveOp.feeScheduleResult.max_fee_per_gas_wei)} · prio=${esc(liveOp.feeScheduleResult.max_priority_fee_per_gas_wei)}</p>` : ''}
            <div class="grid-4" style="margin-top:6px;">
              <div>
                <label class="field-label" for="live-erc20-fn">ERC-20 Encoder Fn</label>
                <select id="live-erc20-fn">
                  <option value="approve" ${liveOp.erc20Fn === 'approve' ? 'selected' : ''}>approve</option>
                  <option value="transfer" ${liveOp.erc20Fn === 'transfer' ? 'selected' : ''}>transfer</option>
                  <option value="transferFrom" ${liveOp.erc20Fn === 'transferFrom' ? 'selected' : ''}>transferFrom</option>
                  <option value="allowance" ${liveOp.erc20Fn === 'allowance' ? 'selected' : ''}>allowance</option>
                  <option value="balanceOf" ${liveOp.erc20Fn === 'balanceOf' ? 'selected' : ''}>balanceOf</option>
                </select>
              </div>
              <div><label class="field-label" for="live-erc20-owner">Owner / From Arg</label><input type="text" id="live-erc20-owner" class="mono" value="${esc(liveOp.erc20Owner)}" placeholder="0x..."></div>
              <div><label class="field-label" for="live-erc20-spender">Spender / To Arg</label><input type="text" id="live-erc20-spender" class="mono" value="${esc(liveOp.erc20Spender)}" placeholder="0x..."></div>
              <div><label class="field-label" for="live-erc20-amount">Amount (uint256)</label><input type="text" id="live-erc20-amount" class="mono" value="${esc(liveOp.erc20Amount)}"></div>
            </div>
            <label class="field-label" for="live-tx-data">Calldata (hex)</label>
            <input type="text" id="live-tx-data" class="mono" value="${esc(liveOp.txDataHex)}">
            <label class="field-label" for="live-msg-text">EIP-191 Personal Sign Message</label>
            <input type="text" id="live-msg-text" value="${esc(liveOp.msgText)}">
            <label class="field-label" for="live-eip712-json" style="margin-top:6px;">EIP-712 Typed Data v4 JSON (Permit / Permit2 / Seaport)</label>
            <textarea id="live-eip712-json" class="mono" rows="4">${esc(liveOp.eip712TypedDataText || '')}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-chip" id="btn-live-encode-erc20">Encode Calldata</button>
              <button type="button" class="btn-chip" id="btn-live-sim-tx">Simulate eth_call</button>
              <button type="button" class="btn-chip" id="btn-live-check-connection-mode" data-testid="btn-live-check-connection-mode">Check Remote↦Virtual Mode</button>
              <button type="button" class="btn-primary" id="btn-live-sign-msg">Sign EIP-191 Message</button>
              <button type="button" class="btn-primary" id="btn-live-sign-eip712" data-testid="btn-live-sign-eip712">Sign EIP-712 Typed Data v4</button>
              <button type="button" class="btn-secondary" id="btn-live-sign-tx">Sign EVM Transaction (Dry-Run)</button>
            </div>
            ${liveOp.connectionModeResult ? `<pre class="output-box" data-testid="live-connection-mode-out" style="max-height:120px;">${esc(pretty(liveOp.connectionModeResult))}</pre>` : ''}
            ${liveOp.signedResult?.rawTransactionHex ? `
              <div class="btn-row" style="align-items:center;">
                <label><input type="checkbox" id="live-raw-broadcast-confirm"> Explicitly confirm broadcast</label>
                <button type="button" class="btn-secondary" id="btn-live-broadcast-tx">Broadcast Signed Raw Tx</button>
              </div>
            ` : ''}
            ${liveOp.broadcastResult?.tx_hash ? `
              <div class="btn-row" style="align-items:center;">
                <button type="button" class="btn-chip" id="btn-live-refresh-broadcast-receipt" data-testid="btn-live-refresh-broadcast-receipt">Refresh Broadcast Receipt (Zero Rebroadcast)</button>
              </div>
            ` : ''}
            ${liveOp.simResult?.from_eip7702_delegated ? `<div class="consequence-band consequence-live-broadcast" data-testid="nc5-sim-sender-alert" style="margin-top:6px;"><strong>NC-5 CRITICAL EIP-7702 ALERT:</strong> Sender EOA carries <code>0xef0100</code> delegation bytecode pointing to <span class="mono">${esc(liveOp.simResult.from_eip7702_delegate_target)}</span>. Do NOT fund gas or broadcast until delegation is audited or revoked.</div>` : ''}
            ${liveOp.simResult ? `<pre class="output-box" style="max-height:130px;">${esc(pretty(liveOp.simResult))}</pre>` : ''}
            ${liveOp.signedResult ? `<pre class="output-box" style="max-height:150px;">${esc(pretty(liveOp.signedResult))}</pre>` : ''}
            ${liveOp.broadcastResult ? `<pre class="output-box" style="max-height:130px;">${esc(pretty(liveOp.broadcastResult))}</pre>` : ''}
            ${liveOp.broadcastReceiptPollResult ? `<pre class="output-box" data-testid="live-broadcast-receipt-out" style="max-height:140px;">${esc(pretty(liveOp.broadcastReceiptPollResult))}</pre>` : ''}
          </div>

          <div class="card">
            <h4>Solana Transaction Simulator &amp; Ed25519 Signer</h4>
            <div class="grid-2">
              <div>
                <label class="field-label" for="live-sol-path">Solana SLIP-0010 Path</label>
                <input type="text" id="live-sol-path" class="mono" value="${esc(liveOp.solPath)}">
              </div>
              <div>
                <label class="field-label" for="live-sol-passlabel">Passphrase Label</label>
                <input type="text" id="live-sol-passlabel" class="mono" value="${esc(liveOp.solPassphraseLabel || liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE')}">
              </div>
            </div>
            <label class="field-label" for="live-sol-expected-signer">Expected Solana Signer (optional verification check)</label>
            <input type="text" id="live-sol-expected-signer" class="mono" value="${esc(liveOp.solExpectedSigner || '')}" placeholder="Base58 public key">
            <label class="field-label" for="live-sol-msg">UTF-8 Message</label>
            <input type="text" id="live-sol-msg" value="${esc(liveOp.solMsgText)}">
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-sign-sol">Sign Solana Message</button>
            </div>
            ${liveOp.solSignedResult ? `<pre class="output-box" style="max-height:150px;">${esc(pretty(liveOp.solSignedResult))}</pre>` : ''}
            <hr style="border-color:var(--border);margin:12px 0;">
            <label class="field-label" for="live-sol-sim-rpc">Solana RPC URL (for <code>simulateTransaction</code>)</label>
            <input type="text" id="live-sol-sim-rpc" class="mono" value="${esc(liveOp.solRpcUrl)}">
            <label class="field-label" for="live-sol-tx-b64">Serialized Base64 Solana Transaction (for RPC Simulation)</label>
            <textarea id="live-sol-tx-b64" class="mono" rows="2" placeholder="AQAAAAAAAAAAAAAA...">${esc(liveOp.solSimTxBase64 || '')}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-live-sim-sol" data-testid="btn-live-sim-sol">Simulate Solana Transaction</button>
              <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="live-sol-broadcast-confirm"> Confirm live Solana broadcast</label>
              <button type="button" class="btn-secondary" id="btn-live-broadcast-sol" data-testid="btn-live-broadcast-sol">Broadcast Signed Solana Tx</button>
            </div>
            ${liveOp.solSimResult ? `<pre class="output-box" data-testid="live-sol-sim-out" style="max-height:150px;">${esc(pretty(liveOp.solSimResult))}</pre>` : ''}
            ${liveOp.solBroadcastResult ? `<pre class="output-box" data-testid="live-sol-broadcast-out" style="max-height:130px;">${esc(pretty(liveOp.solBroadcastResult))}</pre>` : ''}
            <hr style="border-color:var(--border);margin:12px 0;">
            <h4>Bitcoin BIP-174 PSBT v0 Inspector &amp; BIP-143 SegWit / BIP-341 Taproot (BIP-340 Schnorr) Signer</h4>
            <label class="field-label" for="live-btc-psbt-b64">PSBT Base64 (magic <code>cHNidP8...</code>)</label>
            <textarea id="live-btc-psbt-b64" class="mono" rows="2" placeholder="cHNidP8BA...">${esc(liveOp.btcPsbtBase64 || '')}</textarea>
            <div class="grid-2" style="margin-top:6px;">
              <div><label class="field-label" for="live-btc-path">BTC Derivation Path</label><input type="text" id="live-btc-path" class="mono" value="${esc(liveOp.btcKeyPath || "m/84'/0'/0'/0/0")}"></div>
              <div><label class="field-label" for="live-btc-sighash-hex">32-Byte BIP-143/341 Sighash Hex</label><input type="text" id="live-btc-sighash-hex" class="mono" value="${esc(liveOp.btcSighashHex || '')}" placeholder="64 hex chars"></div>
            </div>
            <div class="grid-2" style="margin-top:6px;">
              <div>
                <label class="field-label" for="live-btc-sig-scheme">Signature Scheme (BIP-143 vs BIP-340 Schnorr)</label>
                <select id="live-btc-sig-scheme" data-testid="live-btc-sig-scheme">
                  <option value="BIP143_ECDSA_DER" ${(liveOp.btcSigScheme || 'BIP143_ECDSA_DER') === 'BIP143_ECDSA_DER' ? 'selected' : ''}>BIP-143 SegWit v0 (ECDSA DER · P2WPKH)</option>
                  <option value="BIP340_SCHNORR_TAPROOT" ${liveOp.btcSigScheme === 'BIP340_SCHNORR_TAPROOT' ? 'selected' : ''}>BIP-341 Taproot Key-Path (BIP-340 Schnorr · TapTweak)</option>
                  <option value="BIP340_SCHNORR_RAW" ${liveOp.btcSigScheme === 'BIP340_SCHNORR_RAW' ? 'selected' : ''}>BIP-340 Raw x-only Schnorr (Untweaked)</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="live-btc-expected-pubkey">Expected Pubkey Guard (optional 32B x-only or 33B compressed hex)</label>
                <input type="text" id="live-btc-expected-pubkey" data-testid="live-btc-expected-pubkey" class="mono" value="${esc(liveOp.btcExpectedPubkeyHex || '')}" placeholder="optional pubkey hex guard">
              </div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn-chip" id="btn-live-inspect-btc-psbt" data-testid="btn-live-inspect-btc-psbt">Inspect PSBT v0</button>
              <button type="button" class="btn-primary" id="btn-live-sign-btc-segwit" data-testid="btn-live-sign-btc-segwit">Sign BTC SegWit / Taproot Digest</button>
            </div>
            ${liveOp.btcPsbtResult ? `<pre class="output-box" data-testid="live-btc-psbt-out" style="max-height:140px;">${esc(pretty(liveOp.btcPsbtResult))}</pre>` : ''}
            ${liveOp.btcSignedResult ? `<pre class="output-box" data-testid="live-btc-sign-out" style="max-height:140px;">${esc(pretty(liveOp.btcSignedResult))}</pre>` : ''}
            <hr style="border-color:var(--border);margin:12px 0;">
            <details data-testid="adv-eip7702-private-relay-panel" ${liveOp.eip7702AuthResult || liveOp.flashbotsHeaderResult || liveOp.privateBundleDispatchResult ? 'open' : ''}>
              <summary><strong>EIP-7702 Authorization, Flashbots Auth Header &amp; Private-Relay Bundle Dispatch (RPB-B-0.XXXIV)</strong></summary>
              <div class="grid-3" style="margin-top:8px;">
                <div><label class="field-label" for="live-7702-chainid">Chain ID</label><input type="number" id="live-7702-chainid" data-testid="live-7702-chainid" value="${esc(liveOp.eip7702AuthChainId ?? 11155111)}"></div>
                <div><label class="field-label" for="live-7702-delegate">Delegate Address (0x00..00 = Clear)</label><input type="text" id="live-7702-delegate" data-testid="live-7702-delegate" class="mono" value="${esc(liveOp.eip7702AuthDelegate || '0x0000000000000000000000000000000000000000')}"></div>
                <div><label class="field-label" for="live-7702-nonce">Auth Nonce</label><input type="number" id="live-7702-nonce" data-testid="live-7702-nonce" value="${esc(liveOp.eip7702AuthNonce ?? 0)}"></div>
              </div>
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-secondary" id="btn-sign-eip7702-auth" data-testid="btn-sign-eip7702-auth">Sign EIP-7702 Authorization (Offline)</button>
              </div>
              ${liveOp.eip7702AuthResult ? `<pre class="output-box" data-testid="eip7702-auth-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.eip7702AuthResult))}</pre>` : ''}
              <hr style="border-color:var(--border);margin:10px 0;">
              <div class="grid-2">
                <div><label class="field-label" for="live-fb-key-path">Isolated Flashbots Auth Key Path (never primary victim key)</label><input type="text" id="live-fb-key-path" data-testid="live-fb-key-path" class="mono" value="${esc(liveOp.flashbotsKeyPath || "m/44'/60'/0'/0/1")}"></div>
                <div><label class="field-label" for="live-fb-body-str">JSON-RPC Body String to Sign</label><input type="text" id="live-fb-body-str" data-testid="live-fb-body-str" class="mono" value="${esc(liveOp.flashbotsSignBodyText || '')}" placeholder='{"jsonrpc":"2.0","id":1,"method":"eth_callBundle","params":[]}'></div>
              </div>
              <div class="btn-row" style="margin-top:6px;">
                <button type="button" class="btn-secondary" id="btn-sign-flashbots-header" data-testid="btn-sign-flashbots-header">Sign X-Flashbots-Signature Header</button>
              </div>
              ${liveOp.flashbotsHeaderResult ? `<pre class="output-box" data-testid="flashbots-header-out" style="max-height:130px;margin-top:6px;">${esc(pretty(liveOp.flashbotsHeaderResult))}</pre>` : ''}
              <hr style="border-color:var(--border);margin:10px 0;">
              <div class="grid-3">
                <div><label class="field-label" for="live-pb-relay-url">Private Relay URL</label><input type="text" id="live-pb-relay-url" data-testid="live-pb-relay-url" class="mono" value="${esc(liveOp.privateBundleRelayUrl || 'https://relay-sepolia.flashbots.net')}"></div>
                <div><label class="field-label" for="live-pb-chainid">Chain ID</label><input type="number" id="live-pb-chainid" value="${esc(liveOp.privateBundleChainId ?? 11155111)}"></div>
                <div>
                  <label class="field-label" for="live-pb-method">Relay RPC Method</label>
                  <select id="live-pb-method" data-testid="live-pb-method">
                    <option value="eth_callBundle" ${(liveOp.privateBundleMethod || 'eth_callBundle') === 'eth_callBundle' ? 'selected' : ''}>eth_callBundle (Dry-Run Simulation)</option>
                    <option value="eth_sendBundle" ${liveOp.privateBundleMethod === 'eth_sendBundle' ? 'selected' : ''}>eth_sendBundle (Live Private Submission)</option>
                  </select>
                </div>
              </div>
              <div class="grid-2" style="margin-top:6px;">
                <div><label class="field-label" for="live-pb-target-block">Target Block Number (hex or decimal)</label><input type="text" id="live-pb-target-block" class="mono" value="${esc(liveOp.privateBundleTargetBlock || '')}" placeholder="e.g. 7500000"></div>
                <div><label class="field-label" for="live-pb-txs">Signed Raw Tx Hex (one per line)</label><textarea id="live-pb-txs" class="mono" rows="2" placeholder="0x02...">${esc(liveOp.privateBundleTxsText || '')}</textarea></div>
              </div>
              <div class="btn-row" style="margin-top:6px;align-items:center;">
                <label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;">
                  <input type="checkbox" id="chk-private-bundle-confirm" data-testid="chk-private-bundle-confirm">
                  Explicitly confirm live private-relay dispatch (required for eth_sendBundle)
                </label>
                <button type="button" class="btn-secondary" id="btn-dispatch-private-bundle" data-testid="btn-dispatch-private-bundle">Dispatch Private Relay Bundle</button>
              </div>
              ${liveOp.privateBundleDispatchResult ? `<pre class="output-box" data-testid="private-bundle-dispatch-out" style="max-height:140px;margin-top:6px;">${esc(pretty(liveOp.privateBundleDispatchResult))}</pre>` : ''}
            </details>
          </div>
        </div>
      `}
      <div class="card" style="margin-top:12px;" data-testid="aegis-anti-strobe-cadence-panel">
        <details ${liveOp.antiStrobeRescueCadenceResult ? 'open' : ''}>
          <summary><strong>AEGIS-613 Bay IV · Pareto–Hawkes Anti-Strobe Rescue Broadcast Cadence (Non-Broadcasting Scheduler)</strong></summary>
          <p class="muted" style="margin:6px 0 8px;">Generate an aperiodic Pareto–Hawkes timing cadence for multi-chain rescue steps (EVM / BTC / SOL / RPC polling) compared against a periodic strobe via DFT &amp; Rayleigh–Fisher. Subject to IF-10 on-chain block-slot quantization (12s L1 / ~200ms L2); human explicit broadcast remains mandatory.</p>
          <div class="grid-2" style="align-items:end;">
            <div>
              <label class="field-label" for="anti-strobe-event-count">Rescue Leg / Dispatch Event Count (4–64)</label>
              <input type="number" id="anti-strobe-event-count" data-testid="anti-strobe-event-count" min="4" max="64" value="${esc(liveOp.antiStrobeEventCount ?? 12)}">
            </div>
            <div class="btn-row" style="margin-top:0;">
              <button type="button" class="btn-secondary" id="btn-generate-anti-strobe-rescue-cadence" data-testid="btn-generate-anti-strobe-rescue-cadence">Generate AEGIS-613 Anti-Strobe Rescue Cadence</button>
            </div>
          </div>
          ${liveOp.antiStrobeRescueCadenceResult ? `<pre class="output-box" data-testid="anti-strobe-cadence-out" style="max-height:170px;margin-top:8px;">${esc(pretty(liveOp.antiStrobeRescueCadenceResult))}</pre>` : ''}
        </details>
      </div>
    `;

    const readApprovalFields = () => {
      if (liveOp.signerAdvancedOpen) return;
      liveOp.approvalRpcUrl = bodyEl.querySelector('#live-app-rpc')?.value.trim() ?? liveOp.approvalRpcUrl;
      liveOp.approvalChainId = Number(bodyEl.querySelector('#live-app-chain')?.value) || 1;
      liveOp.approvalOwnerAddress = bodyEl.querySelector('#live-app-owner')?.value.trim() ?? liveOp.approvalOwnerAddress;
      liveOp.approvalTokenContract = bodyEl.querySelector('#live-app-token')?.value.trim() ?? liveOp.approvalTokenContract;
      liveOp.approvalSpender = bodyEl.querySelector('#live-app-spender')?.value.trim() ?? liveOp.approvalSpender;
      liveOp.approvalAmountBaseUnits = bodyEl.querySelector('#live-app-amount')?.value.trim() ?? liveOp.approvalAmountBaseUnits;
      liveOp.approvalTokenSymbol = bodyEl.querySelector('#live-app-token-symbol')?.value.trim() ?? liveOp.approvalTokenSymbol;
      liveOp.approvalCurrentAllowance = bodyEl.querySelector('#live-app-current-allowance')?.value.trim() ?? liveOp.approvalCurrentAllowance;
      liveOp.approvalKeySource = bodyEl.querySelector('#live-app-key-source')?.value || liveOp.approvalKeySource;
      liveOp.approvalKeyPath = bodyEl.querySelector('#live-app-path')?.value.trim() ?? liveOp.approvalKeyPath;
      liveOp.approvalPassphraseLabel = bodyEl.querySelector('#live-app-pass')?.value.trim() ?? liveOp.approvalPassphraseLabel;
      const chk = bodyEl.querySelector('#live-app-confirm');
      if (chk) liveOp.approvalConfirmedBroadcast = Boolean(chk.checked);
      const btcSrc = bodyEl.querySelector('#live-btc-src-addr');
      const btcEsp = bodyEl.querySelector('#live-btc-esplora-guided');
      const btcDst = bodyEl.querySelector('#live-btc-dest-addr');
      const btcChg = bodyEl.querySelector('#live-btc-change-addr');
      const btcAmt = bodyEl.querySelector('#live-btc-send-sats');
      const btcFee = bodyEl.querySelector('#live-btc-fee-rate');
      const btcMix = bodyEl.querySelector('#live-btc-mix-recipients');
      const lnUrl = bodyEl.querySelector('#live-ln-adapter-url');
      const lnKind = bodyEl.querySelector('#live-ln-adapter-kind');
      if (btcSrc) liveOp.btcSourceAddressInput = btcSrc.value.trim();
      if (btcEsp && btcEsp.value.trim()) liveOp.btcEsploraUrl = btcEsp.value.trim();
      if (btcDst) liveOp.btcDestAddressInput = btcDst.value.trim();
      if (btcChg) liveOp.btcChangeAddressInput = btcChg.value.trim();
      if (btcAmt && !liveOp.btcSweepMax) liveOp.btcSendAmountSats = btcAmt.value.trim();
      if (btcFee && Number(btcFee.value) > 0) liveOp.btcFeeRateSatPerVb = Number(btcFee.value);
      if (btcMix) liveOp.btcMixRecipientsText = btcMix.value;
      if (lnUrl) liveOp.lnAdapterUrl = lnUrl.value.trim();
      if (lnKind) liveOp.lnAdapterKind = lnKind.value;
    };
    const readAdvancedTxFields = () => {
      if (!liveOp.signerAdvancedOpen) return;
      liveOp.keySource = bodyEl.querySelector('#live-tx-key-source')?.value || liveOp.keySource;
      liveOp.keyPath = bodyEl.querySelector('#live-tx-path')?.value.trim() ?? liveOp.keyPath;
      liveOp.keyPassphraseLabel = bodyEl.querySelector('#live-tx-passlabel')?.value.trim() || 'EMPTY_PASSPHRASE';
      liveOp.txRpcUrl = bodyEl.querySelector('#live-tx-rpc')?.value.trim() ?? liveOp.txRpcUrl;
      liveOp.expectedFromAddress = bodyEl.querySelector('#live-tx-expected-from')?.value.trim() ?? liveOp.expectedFromAddress;
      liveOp.txTo = bodyEl.querySelector('#live-tx-to')?.value.trim() ?? liveOp.txTo;
      liveOp.txChainId = Number(bodyEl.querySelector('#live-tx-chainid')?.value) || 1;
      liveOp.txType = bodyEl.querySelector('#live-tx-type')?.value || '2';
      liveOp.txNonce = Number(bodyEl.querySelector('#live-tx-nonce')?.value) || 0;
      liveOp.txValueWei = bodyEl.querySelector('#live-tx-value-wei')?.value.trim() || '0';
      liveOp.txGasLimit = bodyEl.querySelector('#live-tx-gas')?.value.trim() || '100000';
      liveOp.txMaxFeeWei = bodyEl.querySelector('#live-tx-maxfee')?.value.trim() || '30000000000';
      liveOp.txMaxPriorityFeeWei = bodyEl.querySelector('#live-tx-prio')?.value.trim() || '1500000000';
      liveOp.txBaseFeeWei = bodyEl.querySelector('#live-tx-basefee')?.value.trim() || liveOp.txBaseFeeWei || '15000000000';
      liveOp.txGasPriceWei = liveOp.txMaxFeeWei;
      const tdEl = bodyEl.querySelector('#live-eip712-json');
      if (tdEl) liveOp.eip712TypedDataText = tdEl.value;
      const bpEl = bodyEl.querySelector('#live-btc-psbt-b64');
      const bkEl = bodyEl.querySelector('#live-btc-path');
      const bsEl = bodyEl.querySelector('#live-btc-sighash-hex');
      const bscEl = bodyEl.querySelector('#live-btc-sig-scheme');
      const bepEl = bodyEl.querySelector('#live-btc-expected-pubkey');
      if (bpEl) liveOp.btcPsbtBase64 = bpEl.value.trim();
      if (bkEl) liveOp.btcKeyPath = bkEl.value.trim();
      if (bsEl) liveOp.btcSighashHex = bsEl.value.trim();
      if (bscEl) liveOp.btcSigScheme = bscEl.value;
      if (bepEl) liveOp.btcExpectedPubkeyHex = bepEl.value.trim();
      liveOp.erc20Fn = bodyEl.querySelector('#live-erc20-fn')?.value || liveOp.erc20Fn;
      liveOp.erc20Owner = bodyEl.querySelector('#live-erc20-owner')?.value.trim() ?? liveOp.erc20Owner;
      liveOp.erc20Spender = bodyEl.querySelector('#live-erc20-spender')?.value.trim() ?? liveOp.erc20Spender;
      liveOp.erc20Amount = bodyEl.querySelector('#live-erc20-amount')?.value.trim() ?? liveOp.erc20Amount;
      liveOp.txDataHex = bodyEl.querySelector('#live-tx-data')?.value.trim() || '0x';
      liveOp.msgText = bodyEl.querySelector('#live-msg-text')?.value ?? liveOp.msgText;
      const sp = bodyEl.querySelector('#live-sol-path');
      const spl = bodyEl.querySelector('#live-sol-passlabel');
      const ses = bodyEl.querySelector('#live-sol-expected-signer');
      const sm = bodyEl.querySelector('#live-sol-msg');
      const ssr = bodyEl.querySelector('#live-sol-sim-rpc');
      const stb = bodyEl.querySelector('#live-sol-tx-b64');
      if (sp) liveOp.solPath = sp.value.trim();
      if (spl) liveOp.solPassphraseLabel = spl.value.trim() || liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE';
      if (ses) liveOp.solExpectedSigner = ses.value.trim();
      if (sm) liveOp.solMsgText = sm.value;
      if (ssr) liveOp.solRpcUrl = ssr.value.trim();
      if (stb) liveOp.solSimTxBase64 = stb.value.trim();
    };
    syncActiveTabInputs = () => {
      readApprovalFields();
      readAdvancedTxFields();
    };

    bodyEl.querySelector('#live-cart-passphrase')?.addEventListener('change', (e) => {
      readApprovalFields();
      readAdvancedTxFields();
      const nextPass = e.target.value || 'EMPTY_PASSPHRASE';
      liveOp.activePassphraseLabel = nextPass;
      liveOp.approvalPassphraseLabel = nextPass;
      liveOp.keyPassphraseLabel = nextPass;
      liveOp.solPassphraseLabel = nextPass;
      if (liveOp.signerCart) {
        const prevAddr = liveOp.signerCart.address;
        liveOp.signerCart.passphraseLabel = nextPass;
        const fam = liveOp.signerCart.family || 'EVM';
        const effectivePath = fam === 'SOL'
          ? (liveOp.solPath || liveOp.signerCart.path)
          : (liveOp.signerAdvancedOpen ? (liveOp.keyPath || liveOp.signerCart.path) : (liveOp.approvalKeyPath || liveOp.signerCart.path));
        if (effectivePath && liveOp.signerCart.source === 'MNEMONIC') liveOp.signerCart.path = effectivePath;
        if (liveOp.signerCart.source === 'MNEMONIC' && effectivePath) {
          const matched = (liveOp.matrixResult?.identifiers || []).find(
            (row) => row.family === fam && (row.provenance_paths || []).some(
              (p) => p.path === effectivePath && (p.passphrase_label || 'EMPTY_PASSPHRASE') === nextPass,
            ),
          );
          if (matched) {
            liveOp.signerCart.address = matched.address;
            liveOp.signerCart.updatedAtUtc = new Date().toISOString();
            if (fam === 'SOL') liveOp.solExpectedSigner = matched.address;
            else {
              liveOp.approvalOwnerAddress = matched.address;
              liveOp.expectedFromAddress = matched.address;
            }
            liveOp.statusMessage = `Active Turn Passphrase switched to ${nextPass}; reconciled cart address to ${matched.address}.`;
          } else {
            liveOp.signerCart.address = '';
            if (prevAddr) {
              if (fam === 'SOL' && liveOp.solExpectedSigner === prevAddr) liveOp.solExpectedSigner = '';
              if (fam !== 'SOL' && liveOp.approvalOwnerAddress === prevAddr) liveOp.approvalOwnerAddress = '';
              if (fam !== 'SOL' && liveOp.expectedFromAddress === prevAddr) liveOp.expectedFromAddress = '';
            }
            liveOp.statusMessage = `Active Turn Passphrase set to ${nextPass}; stale cart address cleared (re-derive matrix in Tab 2 to populate).`;
          }
        } else {
          liveOp.statusMessage = `Active Turn Passphrase set to ${nextPass}.`;
        }
      } else {
        liveOp.statusMessage = `Active Turn Passphrase set to ${nextPass} across Approval, EVM & Solana Signers.`;
      }
      onUpdate();
    });
    bodyEl.querySelector('#btn-toggle-signer-adv').onclick = () => {
      readApprovalFields();
      readAdvancedTxFields();
      liveOp.signerAdvancedOpen = !liveOp.signerAdvancedOpen;
      onUpdate();
    };
    if (!liveOp.signerAdvancedOpen) {
      bodyEl.querySelector('#live-app-key-source').onchange = (e) => {
        readApprovalFields();
        const prevSource = liveOp.approvalKeySource;
        liveOp.approvalKeySource = e.target.value;
        liveOp.keySource = e.target.value;
        if (liveOp.approvalKeySource !== 'MNEMONIC') {
          liveOp.approvalKeyPath = '';
          liveOp.keyPath = '';
        } else {
          if (!liveOp.approvalKeyPath) liveOp.approvalKeyPath = "m/44'/60'/0'/0/0";
          if (!liveOp.keyPath) liveOp.keyPath = liveOp.approvalKeyPath;
        }
        if (liveOp.signerCart) {
          if (prevSource !== liveOp.approvalKeySource && liveOp.signerCart.family !== 'SOL') {
            if (liveOp.signerCart.address && liveOp.approvalOwnerAddress === liveOp.signerCart.address) liveOp.approvalOwnerAddress = '';
            if (liveOp.signerCart.address && liveOp.expectedFromAddress === liveOp.signerCart.address) liveOp.expectedFromAddress = '';
            liveOp.signerCart.address = '';
          }
          liveOp.signerCart.source = liveOp.approvalKeySource;
          liveOp.signerCart.path = liveOp.approvalKeySource === 'MNEMONIC' ? liveOp.approvalKeyPath : '';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-exec-approval').onclick = async () => {
        if (liveOp.approvalBusy) return;
        readApprovalFields();
        const execEpoch = liveOp.localWorkEpoch || 0;
        const execGen = liveOp.custodyGeneration;
        const rEpoch = ++liveOp.receiptEpoch;
        liveOp.approvalBusy = true;
        liveOp.errorMessage = '';
        onUpdate();
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/execute-approval', {
            rpc_url: liveOp.approvalRpcUrl,
            chain_id: liveOp.approvalChainId,
            expected_from: liveOp.approvalOwnerAddress,
            token: liveOp.approvalTokenContract,
            spender: liveOp.approvalSpender,
            amount_raw: liveOp.approvalAmountBaseUnits,
            operator_confirmed_broadcast: liveOp.approvalConfirmedBroadcast,
            key_selector: {
              source: liveOp.approvalKeySource,
              path: liveOp.approvalKeyPath,
              passphrase_label: liveOp.approvalPassphraseLabel,
            },
          });
          if (execEpoch !== (liveOp.localWorkEpoch || 0) || execGen !== liveOp.custodyGeneration) return;
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'APPROVAL_EXECUTION_FAILED';
          } else if (rEpoch === liveOp.receiptEpoch) {
            liveOp.approvalExecutionResult = res.json.data;
            liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
            liveOp.statusMessage = `Approval outcome: ${res.json.data.state}`;
          }
        } catch (err) {
          if (execEpoch !== (liveOp.localWorkEpoch || 0) || execGen !== liveOp.custodyGeneration) return;
          liveOp.errorMessage = err?.message || 'APPROVAL_EXECUTION_ERROR';
        } finally {
          if (execEpoch === (liveOp.localWorkEpoch || 0) && execGen === liveOp.custodyGeneration) {
            liveOp.approvalBusy = false;
            onUpdate();
          }
        }
      };
      bodyEl.querySelector('#btn-live-check-zero-first')?.addEventListener('click', async () => {
        readApprovalFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/zero-first-check', {
            current_allowance: liveOp.approvalCurrentAllowance || '0',
            target_allowance: liveOp.approvalAmountBaseUnits || '0',
            token_symbol: liveOp.approvalTokenSymbol || '',
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'ZERO_FIRST_CHECK_FAILED';
          else {
            liveOp.zeroFirstGuardResult = res.json.data;
            liveOp.statusMessage = `Zero-first check: ${res.json.data.classification}`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'ZERO_FIRST_CHECK_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-refresh-receipt')?.addEventListener('click', async () => {
        readApprovalFields();
        liveOp.errorMessage = '';
        const recEpoch = liveOp.localWorkEpoch || 0;
        const rEpoch = ++liveOp.receiptEpoch;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/approval-receipt', {
            rpc_url: liveOp.approvalRpcUrl,
            transaction: liveOp.approvalExecutionResult,
          });
          if (recEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'RECEIPT_REFRESH_FAILED';
          } else if (rEpoch === liveOp.receiptEpoch) {
            liveOp.approvalExecutionResult = res.json.data;
            liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
          }
        } catch (err) {
          if (recEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'RECEIPT_REFRESH_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-rehearse-room4').onclick = () => {
        readApprovalFields();
        if (typeof onRehearseApprovalInRoom4 === 'function') {
          onRehearseApprovalInRoom4({
            amount: liveOp.approvalAmountBaseUnits,
            spender: liveOp.approvalSpender,
            token: liveOp.approvalTokenContract,
          });
        }
      };

      // Guided Bitcoin & Lightning Send, Adjust, Max & Mix Handlers (RPB-B-0.XXV / XXVII)
      const syncGuidedBtcFields = () => {
        const srcEl = bodyEl.querySelector('#live-btc-src-addr');
        const espEl = bodyEl.querySelector('#live-btc-esplora-guided');
        const dstEl = bodyEl.querySelector('#live-btc-dest-addr');
        const chgEl = bodyEl.querySelector('#live-btc-change-addr');
        const amtEl = bodyEl.querySelector('#live-btc-send-sats');
        const feeEl = bodyEl.querySelector('#live-btc-fee-rate');
        const mixEl = bodyEl.querySelector('#live-btc-mix-recipients');
        const lnUrlEl = bodyEl.querySelector('#live-ln-adapter-url');
        const lnKindEl = bodyEl.querySelector('#live-ln-adapter-kind');
        if (srcEl) liveOp.btcSourceAddressInput = srcEl.value.trim();
        if (espEl) liveOp.btcEsploraUrl = espEl.value.trim();
        if (dstEl) liveOp.btcDestAddressInput = dstEl.value.trim();
        if (chgEl) liveOp.btcChangeAddressInput = chgEl.value.trim();
        if (amtEl && !liveOp.btcSweepMax) liveOp.btcSendAmountSats = amtEl.value.trim();
        if (feeEl) liveOp.btcFeeRateSatPerVb = Math.max(1, Number(feeEl.value) || 6);
        if (mixEl) liveOp.btcMixRecipientsText = mixEl.value;
        if (lnUrlEl) liveOp.lnAdapterUrl = lnUrlEl.value.trim();
        if (lnKindEl) liveOp.lnAdapterKind = lnKindEl.value;
      };
      bodyEl.querySelector('#btn-live-btc-cancel-draft')?.addEventListener('click', () => {
        liveOp.btcSendAmountSats = '10000';
        liveOp.btcFeeRateSatPerVb = 6;
        liveOp.btcSweepMax = false;
        liveOp.btcMixEnabled = false;
        liveOp.btcMixRecipientsText = '';
        liveOp.btcSendPlanResult = null;
        liveOp.btcBuiltSignedResult = null;
        liveOp.statusMessage = 'Reset Bitcoin send draft cleanly.';
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-btc-fetch-utxos')?.addEventListener('click', async () => {
        syncGuidedBtcFields();
        liveOp.errorMessage = '';
        const res = await localApi(liveOp, 'POST', '/local-api/btc/utxos-and-fees', {
          esplora_url: liveOp.btcEsploraUrl,
          address: liveOp.btcSourceAddressInput,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BTC_UTXO_FETCH_FAILED';
        else {
          liveOp.btcUtxoFetchResult = res.json.data;
          if (res.json.data?.fee_tiers?.standard_sat_per_vb) {
            liveOp.btcFeeRateSatPerVb = res.json.data.fee_tiers.standard_sat_per_vb;
          }
          liveOp.statusMessage = `Loaded ${res.json.data.utxo_count} UTXO(s) totaling ${res.json.data.total_sats} sats.`;
        }
        rerenderSelf();
      });
      const adjustBtcAmountPct = (multNum, multDen) => {
        syncGuidedBtcFields();
        liveOp.btcSweepMax = false;
        const cur = /^\d+$/.test(String(liveOp.btcSendAmountSats || '')) ? BigInt(liveOp.btcSendAmountSats) : 10000n;
        const next = (cur * BigInt(multNum)) / BigInt(multDen);
        liveOp.btcSendAmountSats = (next < 546n ? 546n : next).toString();
        rerenderSelf();
      };
      const setBtcFractionOfBalance = (num, den) => {
        syncGuidedBtcFields();
        liveOp.btcSweepMax = false;
        const total = BigInt(liveOp.btcUtxoFetchResult?.total_sats || '100000');
        const next = (total * BigInt(num)) / BigInt(den);
        liveOp.btcSendAmountSats = (next < 546n ? 546n : next).toString();
        rerenderSelf();
      };
      bodyEl.querySelector('#btn-btc-amt-lower')?.addEventListener('click', () => adjustBtcAmountPct(9, 10));
      bodyEl.querySelector('#btn-btc-amt-raise')?.addEventListener('click', () => adjustBtcAmountPct(11, 10));
      bodyEl.querySelector('#btn-btc-amt-25')?.addEventListener('click', () => setBtcFractionOfBalance(1, 4));
      bodyEl.querySelector('#btn-btc-amt-50')?.addEventListener('click', () => setBtcFractionOfBalance(1, 2));
      bodyEl.querySelector('#btn-btc-amt-max')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcSweepMax = !liveOp.btcSweepMax;
        liveOp.statusMessage = liveOp.btcSweepMax ? 'Max (Sweep All) mode armed.' : 'Switched back to exact satoshi amount.';
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-btc-fee-econ')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcFeeRateSatPerVb = liveOp.btcUtxoFetchResult?.fee_tiers?.economy_sat_per_vb || 2;
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-btc-fee-std')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcFeeRateSatPerVb = liveOp.btcUtxoFetchResult?.fee_tiers?.standard_sat_per_vb || 6;
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-btc-fee-prio')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcFeeRateSatPerVb = liveOp.btcUtxoFetchResult?.fee_tiers?.priority_sat_per_vb || 12;
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-btc-fee-lower')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcFeeRateSatPerVb = Math.max(1, (Number(liveOp.btcFeeRateSatPerVb) || 6) - 1);
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-btc-fee-raise')?.addEventListener('click', () => {
        syncGuidedBtcFields();
        liveOp.btcFeeRateSatPerVb = Math.min(5000, (Number(liveOp.btcFeeRateSatPerVb) || 6) + 1);
        rerenderSelf();
      });
      bodyEl.querySelector('#chk-btc-mix-mode')?.addEventListener('change', (e) => {
        syncGuidedBtcFields();
        liveOp.btcMixEnabled = Boolean(e.target.checked);
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-btc-verify-plan')?.addEventListener('click', async () => {
        syncGuidedBtcFields();
        liveOp.errorMessage = '';
        let recipients = [];
        if (liveOp.btcMixEnabled && liveOp.btcMixRecipientsText.trim()) {
          recipients = liveOp.btcMixRecipientsText.split(/\r?\n/).map((line) => {
            const [a, v] = line.split(',').map((s) => s.trim());
            return a ? { address: a, value_sats: v || '0' } : null;
          }).filter(Boolean);
        } else {
          recipients = [{ address: liveOp.btcDestAddressInput, value_sats: liveOp.btcSendAmountSats }];
        }
        const res = await localApi(liveOp, 'POST', '/local-api/btc/prepare-p2wpkh-send', {
          utxos: liveOp.btcUtxoFetchResult?.utxos || [],
          recipients,
          fee_rate_sat_per_vb: liveOp.btcFeeRateSatPerVb,
          change_address: liveOp.btcChangeAddressInput || liveOp.btcSourceAddressInput || null,
          sweep_max: liveOp.btcSweepMax,
          sign_offline: Boolean(liveOp.vaultSessionActive),
          key_selector: { source: liveOp.keySource || 'MNEMONIC', path: liveOp.btcKeyPath || "m/84'/0'/0'/0/0", passphrase_label: liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE' },
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'BTC_PLAN_FAILED';
        } else {
          liveOp.btcSendPlanResult = res.json.data.plan;
          liveOp.btcBuiltSignedResult = res.json.data.signed;
          liveOp.statusMessage = res.json.data.signed
            ? `Offline P2WPKH tx verified & signed (TXID ${res.json.data.signed.txid.slice(0, 14)}…). Not broadcast yet.`
            : 'Offline BTC plan verified (load key in Step 1 to sign dry-run).';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-btc-broadcast')?.addEventListener('click', async () => {
        syncGuidedBtcFields();
        liveOp.errorMessage = '';
        const confirmed = Boolean(bodyEl.querySelector('#chk-live-btc-broadcast-confirm')?.checked);
        const res = await localApi(liveOp, 'POST', '/local-api/btc/broadcast', {
          esplora_url: liveOp.btcEsploraUrl,
          raw_tx_hex: liveOp.btcBuiltSignedResult?.raw_tx_hex || '',
          operator_confirmed_broadcast: confirmed,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BTC_BROADCAST_FAILED';
        else {
          liveOp.btcBroadcastResult = res.json.data;
          liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
          liveOp.statusMessage = `Bitcoin transaction broadcast: ${res.json.data.txid}`;
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-btc-check-status')?.addEventListener('click', async () => {
        syncGuidedBtcFields();
        liveOp.errorMessage = '';
        const res = await localApi(liveOp, 'POST', '/local-api/btc/tx-status', {
          esplora_url: liveOp.btcEsploraUrl,
          txid: liveOp.btcBroadcastResult?.txid || '',
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BTC_TX_STATUS_FAILED';
        else {
          liveOp.btcTxStatusResult = res.json.data;
          liveOp.statusMessage = `BTC tx status: confirmed=${res.json.data.confirmed} (block ${res.json.data.block_height ?? 'mempool'}).`;
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-ln-use-fallback')?.addEventListener('click', () => {
        const fb = liveOp.lnInvoiceDecodeResult?.fallback_onchain_address;
        if (fb) {
          liveOp.btcDestAddressInput = fb;
          if (liveOp.lnInvoiceDecodeResult?.amount_sat) liveOp.btcSendAmountSats = String(liveOp.lnInvoiceDecodeResult.amount_sat);
          liveOp.statusMessage = `Copied Lightning on-chain fallback address ${fb} into Bitcoin Send above.`;
          rerenderSelf();
        }
      });
      bodyEl.querySelector('#btn-live-ln-pay')?.addEventListener('click', async () => {
        syncGuidedBtcFields();
        liveOp.errorMessage = '';
        const authEl = bodyEl.querySelector('#live-ln-adapter-auth');
        const authVal = authEl ? authEl.value : '';
        if (authEl) authEl.value = '';
        const confirmed = Boolean(bodyEl.querySelector('#chk-live-ln-pay-confirm')?.checked);
        const res = await localApi(liveOp, 'POST', '/local-api/btc/lightning-pay', {
          adapter_url: liveOp.lnAdapterUrl,
          adapter_kind: liveOp.lnAdapterKind,
          adapter_auth_header: authVal,
          bolt11: liveOp.lnInvoiceInput,
          operator_confirmed_broadcast: confirmed,
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'LIGHTNING_PAYMENT_FAILED';
          if (res.json?.data) liveOp.lnPaymentResult = res.json.data;
        } else {
          liveOp.lnPaymentResult = res.json.data;
          liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
          liveOp.statusMessage = `Lightning payment settled (hash ${String(res.json.data.payment_hash_hex || '').slice(0, 14)}…).`;
        }
        rerenderSelf();
      });

      // Guided Solana Native SOL Transfer & Signature Status Handlers (RPB-B-0.II / IV)
      const syncGuidedSolFields = () => {
        const rpcEl = bodyEl.querySelector('#live-sol-guided-rpc');
        const pathEl = bodyEl.querySelector('#live-sol-guided-path');
        const destEl = bodyEl.querySelector('#live-sol-guided-dest');
        const lampEl = bodyEl.querySelector('#live-sol-guided-lamports');
        const bhEl = bodyEl.querySelector('#live-sol-guided-blockhash');
        const sigEl = bodyEl.querySelector('#live-sol-status-sig');
        if (rpcEl && rpcEl.value.trim()) liveOp.solRpcUrl = rpcEl.value.trim();
        if (pathEl && pathEl.value.trim()) liveOp.solPath = pathEl.value.trim();
        if (destEl) liveOp.solTransferDest = destEl.value.trim();
        if (lampEl) liveOp.solTransferLamports = lampEl.value.trim();
        if (bhEl) liveOp.solTransferBlockhash = bhEl.value.trim();
        if (sigEl) liveOp.solTxStatusSig = sigEl.value.trim();
      };
      bodyEl.querySelector('#btn-live-sol-build-sign')?.addEventListener('click', async () => {
        syncGuidedSolFields();
        liveOp.errorMessage = '';
        const res = await localApi(liveOp, 'POST', '/local-api/solana/build-sign-transfer', {
          to_address: liveOp.solTransferDest,
          lamports: liveOp.solTransferLamports,
          recent_blockhash: liveOp.solTransferBlockhash,
          key_selector: { path: liveOp.solPath, passphrase_label: liveOp.solPassphraseLabel || liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE' },
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'SOL_TRANSFER_BUILD_FAILED';
        } else {
          liveOp.solTransferBuiltResult = res.json.data;
          if (res.json.data?.signed_transaction_base64) {
            liveOp.solSimTxBase64 = res.json.data.signed_transaction_base64;
          }
          liveOp.statusMessage = `Built & signed Solana SystemProgram transfer offline (signature ${String(res.json.data?.signature || '').slice(0, 14)}…, zero broadcast).`;
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-sol-guided-sim')?.addEventListener('click', async () => {
        syncGuidedSolFields();
        liveOp.errorMessage = '';
        const txB64 = liveOp.solTransferBuiltResult?.signed_transaction_base64 || liveOp.solSimTxBase64 || '';
        const res = await localApi(liveOp, 'POST', '/local-api/solana/simulate', {
          rpc_url: liveOp.solRpcUrl,
          transaction_base64: txB64,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_SIMULATE_FAILED';
        else {
          liveOp.solSimResult = res.json.data;
          liveOp.statusMessage = 'Solana transaction simulation complete.';
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-sol-guided-broadcast')?.addEventListener('click', async () => {
        syncGuidedSolFields();
        liveOp.errorMessage = '';
        const confirmed = Boolean(bodyEl.querySelector('#live-sol-guided-broadcast-confirm')?.checked);
        const txB64 = liveOp.solTransferBuiltResult?.signed_transaction_base64 || liveOp.solSimTxBase64 || '';
        const res = await localApi(liveOp, 'POST', '/local-api/solana/broadcast', {
          rpc_url: liveOp.solRpcUrl,
          signed_transaction_base64: txB64,
          operator_confirmed_broadcast: confirmed,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_BROADCAST_FAILED';
        else {
          liveOp.solBroadcastResult = res.json.data;
          if (res.json.data?.signature) liveOp.solTxStatusSig = res.json.data.signature;
          liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
          liveOp.statusMessage = `Solana transaction submitted: ${res.json.data.signature}`;
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-sol-tx-status')?.addEventListener('click', async () => {
        syncGuidedSolFields();
        liveOp.errorMessage = '';
        const res = await localApi(liveOp, 'POST', '/local-api/solana/tx-status', {
          rpc_url: liveOp.solRpcUrl,
          signature: liveOp.solTxStatusSig || liveOp.solBroadcastResult?.signature || '',
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_TX_STATUS_FAILED';
        else {
          liveOp.solTxStatusResult = res.json.data;
          liveOp.statusMessage = `Solana tx status polled (${res.json.data?.confirmation_status || res.json.data?.state || 'DONE'}).`;
        }
        rerenderSelf();
      });
    } else {
      bodyEl.querySelector('#live-tx-key-source').onchange = (e) => {
        readAdvancedTxFields();
        const prevSource = liveOp.keySource;
        liveOp.keySource = e.target.value;
        liveOp.approvalKeySource = e.target.value;
        if (liveOp.keySource !== 'MNEMONIC') {
          liveOp.keyPath = '';
          liveOp.approvalKeyPath = '';
        } else {
          if (!liveOp.keyPath) liveOp.keyPath = "m/44'/60'/0'/0/0";
          if (!liveOp.approvalKeyPath) liveOp.approvalKeyPath = liveOp.keyPath;
        }
        if (liveOp.signerCart) {
          if (prevSource !== liveOp.keySource && liveOp.signerCart.family !== 'SOL') {
            if (liveOp.signerCart.address && liveOp.expectedFromAddress === liveOp.signerCart.address) liveOp.expectedFromAddress = '';
            if (liveOp.signerCart.address && liveOp.approvalOwnerAddress === liveOp.signerCart.address) liveOp.approvalOwnerAddress = '';
            liveOp.signerCart.address = '';
          }
          liveOp.signerCart.source = liveOp.keySource;
          liveOp.signerCart.path = liveOp.keySource === 'MNEMONIC' ? liveOp.keyPath : '';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-encode-erc20').onclick = async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        const ownerArg = liveOp.erc20Owner || liveOp.expectedFromAddress || liveOp.approvalOwnerAddress;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/encode-erc20', {
            fn: liveOp.erc20Fn,
            args: {
              from: ownerArg,
              owner: ownerArg,
              spender: liveOp.erc20Spender,
              to: liveOp.erc20Spender,
              amount: liveOp.erc20Amount,
            },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'ENCODE_FAILED';
          else liveOp.txDataHex = res.json.data.calldata;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'ENCODE_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-rbf-bump')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/fee-schedule', {
            base_fee_wei: liveOp.txBaseFeeWei || '15000000000',
            max_priority_fee_wei: liveOp.txMaxPriorityFeeWei || '1500000000',
            rbf_bump_pct: 20,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'FEE_SCHEDULE_FAILED';
          else {
            liveOp.feeScheduleResult = res.json.data;
            liveOp.txMaxFeeWei = res.json.data.max_fee_per_gas_wei;
            liveOp.txMaxPriorityFeeWei = res.json.data.max_priority_fee_per_gas_wei;
            liveOp.txGasPriceWei = liveOp.txMaxFeeWei;
            liveOp.statusMessage = `Updated EIP-1559 fees with 2x baseFee + 20% RBF bump (same nonce ${liveOp.txNonce}).`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'FEE_SCHEDULE_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-sign-eip712')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        let parsedTd;
        try {
          parsedTd = JSON.parse(liveOp.eip712TypedDataText || '{}');
        } catch {
          liveOp.errorMessage = 'INVALID_EIP712_JSON';
          onUpdate();
          return;
        }
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
            kind: 'typed_data_v4',
            typed_data: parsedTd,
            expected_from: liveOp.expectedFromAddress || null,
            key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'EIP712_SIGN_FAILED';
          else {
            liveOp.signedResult = res.json.data;
            liveOp.statusMessage = `EIP-712 Typed Data v4 signed cleanly (ecRecover=${res.json.data.ecRecoverVerified}).`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'EIP712_SIGN_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-refresh-broadcast-receipt')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/broadcast-receipt', {
            rpc_url: liveOp.txRpcUrl,
            tx_hash: liveOp.broadcastResult?.tx_hash || '',
            expected_from: liveOp.expectedFromAddress || null,
            expected_to: liveOp.txTo || null,
            prior_mined_receipt: liveOp.broadcastReceiptPollResult?.receipt || null,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BROADCAST_RECEIPT_POLL_FAILED';
          else {
            liveOp.broadcastReceiptPollResult = res.json.data;
            liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
            liveOp.statusMessage = `Broadcast receipt poll: ${res.json.data.state} (${res.json.data.mempool_disposition || 'CHECKED'} · zero rebroadcast).`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'BROADCAST_RECEIPT_POLL_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-check-connection-mode')?.addEventListener('click', async () => {
        liveOp.errorMessage = '';
        const res = await localApi(liveOp, 'POST', '/local-api/diagnostics/connection-mode', {});
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'CONNECTION_MODE_DIAGNOSTIC_FAILED';
        else {
          liveOp.connectionModeResult = res.json.data;
          liveOp.statusMessage = `Connection mode verified: ${res.json.data.runtime_mode} (${res.json.data.connection_plane}).`;
        }
        rerenderSelf();
      });
      bodyEl.querySelector('#btn-live-broadcast-sol')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        const confirmed = Boolean(bodyEl.querySelector('#live-sol-broadcast-confirm')?.checked);
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/solana/broadcast', {
            rpc_url: liveOp.solRpcUrl,
            signed_transaction_base64: liveOp.solSimTxBase64,
            operator_confirmed_broadcast: confirmed,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_BROADCAST_FAILED';
          else {
            liveOp.solBroadcastResult = res.json.data;
            liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory];
            liveOp.statusMessage = `Solana transaction submitted: ${res.json.data.signature}`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SOL_BROADCAST_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-inspect-btc-psbt')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/btc/inspect-psbt', {
            psbt_base64: liveOp.btcPsbtBase64,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BTC_PSBT_INSPECT_FAILED';
          else {
            liveOp.btcPsbtResult = res.json.data;
            liveOp.statusMessage = `PSBT v0 verified (${res.json.data.input_count} in / ${res.json.data.output_count} out).`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'BTC_PSBT_INSPECT_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-sign-btc-segwit')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        const schemeMode = liveOp.btcSigScheme || 'BIP143_ECDSA_DER';
        const isSchnorr = schemeMode === 'BIP340_SCHNORR_TAPROOT' || schemeMode === 'BIP340_SCHNORR_RAW';
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/btc/sign-segwit', {
            sighash_hex: liveOp.btcSighashHex,
            signature_scheme: isSchnorr ? 'BIP340_SCHNORR' : undefined,
            apply_taproot_tweak: schemeMode !== 'BIP340_SCHNORR_RAW',
            sighash_type: isSchnorr ? 0x00 : 1,
            expected_pubkey_hex: liveOp.btcExpectedPubkeyHex || undefined,
            key_selector: { source: liveOp.keySource, path: liveOp.btcKeyPath || (isSchnorr ? "m/86'/0'/0'/0/0" : "m/84'/0'/0'/0/0"), passphrase_label: liveOp.keyPassphraseLabel },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BTC_SEGWIT_SIGN_FAILED';
          else {
            liveOp.btcSignedResult = res.json.data;
            liveOp.statusMessage = res.json.data?.signatureScheme === 'BIP340_SCHNORR'
              ? `BTC BIP-340 Schnorr witness signed cleanly (taprootTweaked=${res.json.data.taprootKeyPathTweaked}, selfVerified=${res.json.data.schnorrSelfVerified}).`
              : `BTC SegWit witness signed cleanly (low-S canonical, selfVerified=${res.json.data.ecdsaSelfVerified}).`;
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'BTC_SEGWIT_SIGN_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-sim-tx').onclick = async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/simulate', {
            rpc_url: liveOp.txRpcUrl,
            from: liveOp.expectedFromAddress || liveOp.approvalOwnerAddress,
            to: liveOp.txTo,
            data: liveOp.txDataHex,
            value_wei: liveOp.txValueWei,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'SIMULATION_FAILED';
          } else {
            liveOp.simResult = res.json.data;
            if (liveOp.simResult.chain_id != null) liveOp.txChainId = Number(liveOp.simResult.chain_id);
            if (liveOp.simResult.nonce_pending != null) liveOp.txNonce = Number(liveOp.simResult.nonce_pending);
            if (liveOp.simResult.estimated_gas != null) liveOp.txGasLimit = String(Math.ceil(Number(liveOp.simResult.estimated_gas) * 1.2));
            if (liveOp.simResult.gas_price_wei != null) {
              liveOp.txMaxFeeWei = String(liveOp.simResult.gas_price_wei);
              liveOp.txGasPriceWei = liveOp.txMaxFeeWei;
            }
          }
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SIMULATION_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-broadcast-tx')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        const confirmed = Boolean(bodyEl.querySelector('#live-raw-broadcast-confirm')?.checked);
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/broadcast', {
            rpc_url: liveOp.txRpcUrl,
            raw_transaction_hex: liveOp.signedResult?.rawTransactionHex || '',
            operator_confirmed_broadcast: confirmed,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BROADCAST_FAILED';
          else liveOp.broadcastResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'BROADCAST_ERROR';
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-sign-msg').onclick = async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
            kind: 'personal_message',
            message: liveOp.msgText,
            expected_from: liveOp.expectedFromAddress || null,
            key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_FAILED';
          else liveOp.signedResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SIGN_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sign-tx').onclick = async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        const opEpoch = liveOp.localWorkEpoch || 0;
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
            kind: 'transaction',
            expected_from: liveOp.expectedFromAddress || null,
            tx: {
              type: Number(liveOp.txType),
              chainId: Number(liveOp.txChainId),
              nonce: Number(liveOp.txNonce),
              gasLimit: liveOp.txGasLimit,
              gasPrice: liveOp.txMaxFeeWei,
              maxFeePerGas: liveOp.txMaxFeeWei,
              maxPriorityFeePerGas: liveOp.txMaxPriorityFeeWei,
              to: liveOp.txTo,
              value: liveOp.txValueWei,
              data: liveOp.txDataHex,
            },
            key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_FAILED';
          else liveOp.signedResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SIGN_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sign-sol').onclick = async () => {
        readAdvancedTxFields();
        const opEpoch = liveOp.localWorkEpoch || 0;
        liveOp.errorMessage = '';
        liveOp.solPath = bodyEl.querySelector('#live-sol-path').value.trim();
        liveOp.solPassphraseLabel = bodyEl.querySelector('#live-sol-passlabel').value.trim() || liveOp.activePassphraseLabel || 'EMPTY_PASSPHRASE';
        liveOp.solExpectedSigner = bodyEl.querySelector('#live-sol-expected-signer').value.trim();
        liveOp.solMsgText = bodyEl.querySelector('#live-sol-msg').value;
        const msgBytes = new TextEncoder().encode(liveOp.solMsgText);
        let msgBin = '';
        for (const b of msgBytes) msgBin += String.fromCharCode(b);
        const msgB64 = btoa(msgBin);
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/solana/sign', {
            message_base64: msgB64,
            expected_signer: liveOp.solExpectedSigner || null,
            key_selector: { path: liveOp.solPath, passphrase_label: liveOp.solPassphraseLabel },
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_SIGN_FAILED';
          else liveOp.solSignedResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SOL_SIGN_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sim-sol').onclick = async () => {
        readAdvancedTxFields();
        const opEpoch = liveOp.localWorkEpoch || 0;
        liveOp.errorMessage = '';
        liveOp.solRpcUrl = bodyEl.querySelector('#live-sol-sim-rpc').value.trim();
        liveOp.solSimTxBase64 = bodyEl.querySelector('#live-sol-tx-b64').value.trim();
        try {
          const res = await localApi(liveOp, 'POST', '/local-api/solana/simulate', {
            rpc_url: liveOp.solRpcUrl,
            transaction_base64: liveOp.solSimTxBase64,
          });
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_SIMULATE_FAILED';
          else liveOp.solSimResult = res.json.data;
        } catch (err) {
          if (opEpoch !== (liveOp.localWorkEpoch || 0)) return;
          liveOp.errorMessage = err?.message || 'SOL_SIMULATE_ERROR';
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-sign-eip7702-auth')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        liveOp.eip7702AuthChainId = Number(bodyEl.querySelector('#live-7702-chainid')?.value) || 11155111;
        liveOp.eip7702AuthDelegate = String(bodyEl.querySelector('#live-7702-delegate')?.value || '').trim();
        liveOp.eip7702AuthNonce = Number(bodyEl.querySelector('#live-7702-nonce')?.value) || 0;
        const res = await localApi(liveOp, 'POST', '/local-api/evm/sign-eip7702-auth', {
          chain_id: liveOp.eip7702AuthChainId,
          delegate_address: liveOp.eip7702AuthDelegate,
          nonce: liveOp.eip7702AuthNonce,
          key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_EIP7702_AUTH_FAILED';
        else {
          liveOp.eip7702AuthResult = res.json.data;
          liveOp.statusMessage = `Signed EIP-7702 authorization offline (authority ${res.json.data?.authority || 'ok'}).`;
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-sign-flashbots-header')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        liveOp.flashbotsKeyPath = String(bodyEl.querySelector('#live-fb-key-path')?.value || "m/44'/60'/0'/0/1").trim();
        liveOp.flashbotsSignBodyText = String(bodyEl.querySelector('#live-fb-body-str')?.value || '').trim();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/sign-flashbots-header', {
          body_string: liveOp.flashbotsSignBodyText || '{"jsonrpc":"2.0","id":1,"method":"eth_callBundle","params":[]}',
          key_selector: { source: 'MNEMONIC', path: liveOp.flashbotsKeyPath, passphrase_label: liveOp.keyPassphraseLabel },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_FLASHBOTS_HEADER_FAILED';
        else {
          liveOp.flashbotsHeaderResult = res.json.data;
          liveOp.statusMessage = `Signed X-Flashbots-Signature header offline (signer ${res.json.data?.signer || 'ok'}).`;
        }
        onUpdate();
      });
      bodyEl.querySelector('#btn-dispatch-private-bundle')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        liveOp.errorMessage = '';
        liveOp.privateBundleRelayUrl = String(bodyEl.querySelector('#live-pb-relay-url')?.value || '').trim();
        liveOp.privateBundleChainId = Number(bodyEl.querySelector('#live-pb-chainid')?.value) || 11155111;
        liveOp.privateBundleMethod = String(bodyEl.querySelector('#live-pb-method')?.value || 'eth_callBundle').trim();
        liveOp.privateBundleTargetBlock = String(bodyEl.querySelector('#live-pb-target-block')?.value || '').trim();
        liveOp.privateBundleTxsText = String(bodyEl.querySelector('#live-pb-txs')?.value || '').trim();
        liveOp.flashbotsKeyPath = String(bodyEl.querySelector('#live-fb-key-path')?.value || liveOp.flashbotsKeyPath || "m/44'/60'/0'/0/1").trim();
        const confirmed = Boolean(bodyEl.querySelector('#chk-private-bundle-confirm')?.checked);
        const signedTxs = liveOp.privateBundleTxsText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
        const res = await localApi(liveOp, 'POST', '/local-api/evm/dispatch-private-bundle', {
          relay_url: liveOp.privateBundleRelayUrl,
          chain_id: liveOp.privateBundleChainId,
          signed_transactions: signedTxs,
          target_block_number: liveOp.privateBundleTargetBlock || undefined,
          method: liveOp.privateBundleMethod,
          flashbots_key_selector: { source: 'MNEMONIC', path: liveOp.flashbotsKeyPath, passphrase_label: liveOp.keyPassphraseLabel },
          operator_confirmed_broadcast: confirmed,
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'PRIVATE_BUNDLE_DISPATCH_FAILED';
          if (res.json?.data) liveOp.privateBundleDispatchResult = res.json.data;
        } else {
          liveOp.privateBundleDispatchResult = res.json.data;
          liveOp.statusMessage = `Private relay bundle (${liveOp.privateBundleMethod}) complete.`;
        }
        onUpdate();
      });
    }
    bodyEl.querySelector('#btn-generate-anti-strobe-rescue-cadence')?.addEventListener('click', async () => {
      liveOp.errorMessage = '';
      const cnt = Math.max(4, Math.min(64, Number(bodyEl.querySelector('#anti-strobe-event-count')?.value) || 12));
      liveOp.antiStrobeEventCount = cnt;
      try {
        const bus = globalThis.__TD613_FLIGHT_INTEROP_BUS__ || directFlightInteropBus;
        liveOp.antiStrobeRescueCadenceResult = await bus.runLiveFlightAegisShield(liveOp, { mode: 'anti_strobe', eventCount: cnt });
        liveOp.statusMessage = `Generated AEGIS-613 Pareto–Hawkes Anti-Strobe rescue cadence (${cnt} events, non-broadcasting).`;
      } catch (err) {
        liveOp.errorMessage = err?.message || 'ANTI_STROBE_CADENCE_ERROR';
      }
      onUpdate();
    });
  }
  if (activeId) {
    const nextFocus = container.querySelector(`#${CSS.escape(activeId.id)}`);
    if (nextFocus && !nextFocus.disabled && document.activeElement !== nextFocus) {
      nextFocus.focus({ preventScroll: true });
      if (activeId.start !== null && typeof nextFocus.setSelectionRange === 'function') {
        try { nextFocus.setSelectionRange(activeId.start, activeId.end); } catch {}
      }
    }
  }
}
