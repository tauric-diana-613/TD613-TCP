// TD613 · Recon Salon · House of Many Addresses (Unified V3.4 Operator Cryptographic Workbench)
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

export const ALL_DERIVATION_PROFILES = Object.freeze([
  // EVM family (3)
  { id: 'evm-bip44-standard', family: 'EVM', label: "EVM Standard BIP-44 — MetaMask / Rabby / Zerion / Exodus (m/44'/60'/0'/0/i)" },
  { id: 'evm-ledger-live', family: 'EVM', label: "EVM Ledger Live (m/44'/60'/i'/0/0)" },
  { id: 'evm-ledger-legacy', family: 'EVM', label: "EVM Ledger Legacy / MEW (m/44'/60'/0'/i)" },
  // Bitcoin family (4; direct WIF & Raw Hex also derive EVM + BTC)
  { id: 'btc-bip44-p2pkh', family: 'BTC', label: "BTC Legacy P2PKH 1... (m/44'/0'/0'/0/i)" },
  { id: 'btc-bip49-p2sh-p2wpkh', family: 'BTC', label: "BTC Nested SegWit 3... (m/49'/0'/0'/0/i)" },
  { id: 'btc-bip84-p2wpkh', family: 'BTC', label: "BTC Native SegWit bc1q... (m/84'/0'/0'/0/i)" },
  { id: 'btc-bip86-p2tr', family: 'BTC', label: "BTC Taproot bc1p... (m/86'/0'/0'/0/i)" },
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
];

let standaloneEngineInstance = null;
let standaloneEngineMode = null;
let standalonePromise = null;
let standalonePromiseMode = null;
let logoutChannel = null;

function notifyCrossTabLogout() {
  if (typeof BroadcastChannel === 'function') {
    try {
      const ch = new BroadcastChannel('td613_recon_salon_live_op');
      ch.postMessage({ type: 'LOGOUT', at: Date.now() });
      ch.close();
    } catch {}
  }
}

let pythonHostCsrfToken = null;

async function getStandaloneEngine(mode = 'STANDALONE_FILE', rawFetch = null) {
  if (standaloneEngineInstance && standaloneEngineMode === mode) return standaloneEngineInstance;
  if (!standalonePromise || standalonePromiseMode !== mode) {
    standalonePromiseMode = mode;
    standalonePromise = import('./standalone/standalone-engine.js').then(({ createStandaloneEngine }) => {
      const baseFetch = rawFetch || ((...a) => globalThis.fetch(...a));
      const engineFetch = mode === 'LOCAL_PYTHON_HOST'
        ? async (url, options = {}) => {
            const target = String(url || '');
            if (target.startsWith('/')) return baseFetch(target, options);
            const method = String(options.method || 'GET').toUpperCase();
            const headers = { 'Content-Type': 'application/json' };
            if (pythonHostCsrfToken) headers['X-TD613-Local-CSRF'] = pythonHostCsrfToken;
            return baseFetch('/local-api/public-rpc', {
              method: 'POST',
              credentials: 'same-origin',
              headers,
              body: JSON.stringify({ url: target, method, body: typeof options.body === 'string' ? options.body : undefined }),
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

export async function evaluateInteractiveFrontierFormulaLab({
  secretWord = 'beta',
  candidates = ['alpha', 'beta', 'gamma'],
  priorP0 = 0.5,
  posteriorP0 = 0.9,
  leakageC = 1,
  leakageRoundsT = 2,
  leakageLambda = 1,
  leakageBitsN = 180,
  knownCostExp = 40,
  newKnownCostExp = 36,
  optimalCostExp = 32,
  authoritySource = 'INDEPENDENTLY_RECOVERED',
  reachForbidden = false,
} = {}) {
  const cleanCandidates = Array.isArray(candidates) && candidates.length > 0 ? candidates.map((x) => String(x).trim()).filter(Boolean) : ['alpha', 'beta', 'gamma'];
  if (!cleanCandidates.includes(secretWord)) cleanCandidates.push(secretWord);
  const digestCache = new Map();
  const sha256Hex = async (val) => {
    const data = new TextEncoder().encode(String(val));
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
  };
  for (const val of cleanCandidates) {
    digestCache.set(val, await sha256Hex(val));
  }
  const digestFn = (v) => digestCache.get(String(v)) || '';
  const clampP = (p) => Math.max(0.01, Math.min(0.99, Number(p) || 0.5));
  const p0 = clampP(priorP0);
  const q0 = clampP(posteriorP0);
  const preimage = evaluatePreimageSecurityGame({
    targetDigest: digestFn(secretWord),
    candidates: cleanCandidates,
    digestFn,
  });
  const collision = evaluateCollisionIdentityGame({
    left: cleanCandidates[0],
    right: cleanCandidates[1] || cleanCandidates[0],
    digestFn: () => 'controlled-collision',
  });
  const informationBoundary = evaluateDualInformationBoundary({
    prior: [p0, 1 - p0],
    posterior: [q0, 1 - q0],
  });
  const authorityGame = evaluateAuthorityVerificationGame({
    publicKey: { kty: 'EC', crv: 'P-256', lab: 'interactive-f5' },
    message: `lab-claim-${secretWord}`,
    signature: 'controlled-ecdsa-witness',
    verified: authoritySource === 'INDEPENDENTLY_RECOVERED',
    authoritySource,
    recoveryEvidence: { established: authoritySource === 'INDEPENDENTLY_RECOVERED' },
  });
  const reachabilityGame = evaluatePolicyReachabilityGame({
    initialState: { step: 0 },
    transitions: [(s) => (s.step < 2 ? { step: s.step + 1 } : null)],
    isForbidden: (s) => (reachForbidden ? s.step === 2 : false),
    systemRole: 'ENCOUNTERED_SYSTEM',
  });
  const kExp1 = Math.max(1, Number(knownCostExp) || 40);
  const kExp2 = Math.max(1, Number(newKnownCostExp) || 36);
  const optExp = Math.max(1, Number(optimalCostExp) || 32);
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
    C: Math.max(1, Number(leakageC) || 1),
    T: Math.max(1, Number(leakageRoundsT) || 2),
    lambda: Math.max(1, Number(leakageLambda) || 1),
    n: Math.max(1, Number(leakageBitsN) || 180),
  });
  const composition = evaluateCompositionNonImplication({ leakageSecure: true, incompressibleSecure: true, jointWitness: false });
  const minEntropy = evaluateConditionalMinEntropy({ guessProbability: q0 });
  const constructive = evaluateConstructiveSimulationWitness({
    realView: ['public-input', 'output'],
    simulatedView: ['public-input', 'output'],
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
    minEntropy,
    discoveryLedger: { initial: discovery1, updated: discovery2 },
    kernel,
  });
}

async function runControlledResearchWitness() {
  const hypotheses = [
    { id: 'cw-a', secret: 'alpha', weight: 1, observations: { prefix: 'a', parity: 1 } },
    { id: 'cw-b', secret: 'beta', weight: 1, observations: { prefix: 'b', parity: 0 } },
    { id: 'cw-c', secret: 'gamma', weight: 1, observations: { prefix: 'g', parity: 1 } },
  ];
  const digestCache = new Map();
  const sha256Hex = async (value) => Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value)))),
    (x) => x.toString(16).padStart(2, '0'),
  ).join('');
  for (const value of ['alpha', 'beta', 'gamma']) {
    digestCache.set(value, await sha256Hex(value));
    digestCache.set(JSON.stringify(value), await sha256Hex(JSON.stringify(value)));
  }
  const digest = (value) => {
    const result = digestCache.get(String(value));
    if (!result) throw new Error('CONTROLLED_DIGEST_INPUT_OUTSIDE_PRECOMMITTED_UNIVERSE');
    return result;
  };
  const scope = 'CONTROLLED_SPECIMEN';
  const targetCommitment = digest(JSON.stringify('beta'));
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
  const authorityKeys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const authorityMessage = new TextEncoder().encode('fresh-controlled-message');
  const authoritySignature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, authorityKeys.privateKey, authorityMessage);
  const authorityVerified = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, authorityKeys.publicKey, authoritySignature, authorityMessage);
  const authorityPublic = await crypto.subtle.exportKey('jwk', authorityKeys.publicKey);
  const authority = adjudicateFreshAuthorityWitness({
    suppliedAuthorityId: 'entrant-authority',
    recoveredAuthorityId: 'controlled-independent-authority',
    message: 'fresh-controlled-message',
    publicKey: authorityPublic,
    signature: Array.from(new Uint8Array(authoritySignature), (x) => x.toString(16).padStart(2, '0')).join(''),
    verified: authorityVerified,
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
  const frontierLab = await evaluateInteractiveFrontierFormulaLab();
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
      R21: buildCryptanalyticPortableEstate({ estate }),
      R22: { progressive },
      R24: { progressive },
      R29: { checkpoint, restored },
      R31: authority,
      R32: restriction,
      R33: ranking,
      R34: { result_type: 'SIX_FORMULA_LAB_EXECUTED', formulae: frontierLab.formulae },
      R35: frontierLab.formulae.F2,
      R36: frontierLab.formulae.F3_F4,
      R37: frontierLab.formulae.F5,
      R38: frontierLab.formulae.F6,
      R39: { result_type: 'DISCOVERY_AWARE_LEDGER_APPENDED', snapshots: [frontierLab.discoveryLedger.initial, frontierLab.discoveryLedger.updated] },
      R40: frontierLab.kernel,
    },
    formulae_1_6: frontierLab.formulae,
    research_kernel: frontierLab.kernel,
  });
}

export function buildShareableEvidence(source, { includeProtectedResearch = false, includeOracleHints = true } = {}) {
  const secretField = /(?:^|_)(?:mnemonic|seed|wif|private(?:_keys?)?|recovery_phrase|passphrases?|password|secret|client_secret|access_token|refresh_token|auth_token|api_key|csrf_token|bearer|authorization|proxy_authorization|cookies?|set_cookie|provider_credentials?|clues_note)(?:_|$)/i;
  const protectedResearchField = /(?:^|_)(?:protected_material|recovered_material|candidate_preimage|matches)(?:_|$)/i;
  const oracleHintField = /(?:^|_)oracle_hint_log(?:_|$)/i;
  const hashAllowField = /(?:^|_)(?:transaction_hash|tx_hash|txid|target_digest|manifest_sha256|block_hash|parent_hash|commitment|target_commitment|ground_truth_commitment|digest_a|digest_b|first_tx|second_tx|receipt_sha256|digest)(?:_|$)/i;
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
      .replace(/\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/g, '[REDACTED_WIF]')
      .replace(/(?:\b[a-z]{3,8}\b[\s,]+){11,23}\b[a-z]{3,8}\b/g, '[REDACTED_PHRASE]');
    if (!hashAllowField.test(normKey)) {
      out = out.replace(/(?:0x)?\b[0-9a-fA-F]{64}\b/g, '[REDACTED_HEX64]');
    }
    return out;
  };
  const walk = (value, key = '') => {
    const normKey = normalizeKey(key);
    if (secretField.test(normKey)) return '[REDACTED]';
    if (!includeOracleHints && oracleHintField.test(normKey)) return '[REDACTED]';
    if (!includeProtectedResearch && protectedResearchField.test(normKey)) return '[REDACTED]';
    if (typeof value === 'string') return stripText(value, normKey);
    if (Array.isArray(value)) return value.map((x) => walk(x, key));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
    return value;
  };
  return {
    schema: 'td613.hma.shareable-evidence/v1',
    generated_at: new Date().toISOString(),
    disclosure_profile: includeProtectedResearch ? 'OPERATOR_SELECTED_PROTECTED_RESEARCH' : 'SHAREABLE_REDACTED',
    protected_research_included: Boolean(includeProtectedResearch),
    oracle_hints_included: Boolean(includeOracleHints),
    evidence: walk(source),
  };
}

export function buildCaseEvidence(liveOp, {
  includeProtectedResearch = Boolean(liveOp.includeProtectedResearchExport),
  includeOracleHints = liveOp.includeOracleHintsExport !== false,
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
    completed_batches: liveOp.searchCompleted || [],
    continuation: liveOp.searchResume,
    operational_witness: liveOp.broadcastResult,
    receipt_history: liveOp.receiptHistory || [],
    cryptanalytic_research: liveOp.cryptanalyticResearch || null,
    coverage: {
      requested_profiles: liveOp.selectedProfiles,
      requested_networks: liveOp.scanEvmNetworks,
      history_from: liveOp.historyFromBlock,
      history_to: liveOp.historyToBlock,
      acquisition_running: Boolean(liveOp.busy && liveOp.searchAbort && !liveOp.searchAbort.signal.aborted),
    },
  }, { includeProtectedResearch, includeOracleHints });
}

export function buildDisclosurePreview(liveOp) {
  const report = buildCaseEvidence(liveOp);
  const serialized = pretty(report);
  return Object.freeze({
    report,
    serialized,
    byte_length: new TextEncoder().encode(serialized).length,
    notice: 'Review the exact shareable JSON before sending. Secrets & RPC credentials are redacted while public hints & signals are preserved per checkboxes.',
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

export function buildReadableSynthesis(liveOp) {
  const report = buildCaseEvidence(liveOp);
  const e = report.evidence;
  const toSigArr = (x) => (Array.isArray(x) ? x : (Array.isArray(x?.signals) ? x.signals : []));
  const cascadeList = toSigArr(e.evm_cascade_signals);
  const locktimeList = toSigArr(e.bitcoin_locktime_signals);
  const cascadeCount = cascadeList.length;
  const locktimeCount = locktimeList.length;
  const lines = [
    '# TD613 · House of Many Addresses · Case Evidence & Forensic Synthesis',
    '',
    `Schema: ${report.schema} · Disclosure: ${report.disclosure_profile}`,
    `Case label: ${e.case_label || '(unnamed)'} · Runtime: ${liveOp.bridgeKind || 'UNKNOWN'}`,
    '',
    '## Derived Accounts & Signals',
    `- Accounts derived: ${(e.derived_identifiers || []).length}`,
    `- EVM cascade / Transfer signals: ${cascadeCount}`,
    ...cascadeList.slice(0, 8).map((s) => `  - [${s.kind}] ${formatCascadeSignalSummary(s)}`),
    `- Bitcoin Locktime / nSequence signals: ${locktimeCount}`,
    ...locktimeList.slice(0, 8).map((s) => `  - ${(s.txid || '').slice(0, 14)}…: ${(s.signals || s.reasons || []).join(', ')}`),
    `- Oracle hints logged: ${(e.oracle_hint_log || []).length}`,
    `- Executed witnesses recorded: ${(e.receipt_history || []).length}`,
    '',
    '## Standing',
    liveOp.standing || 'RESEARCH_QUALIFIED_BOUNDED',
  ];
  return lines.join('\n');
}

export function getLocalBridgeKind(liveOp) {
  return liveOp?.bridgeKind || (liveOp?.standalone ? 'STANDALONE_FILE' : 'NODE_OS_DAEMON');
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
    busy: false,
    statusMessage: '',
    errorMessage: '',
    // Loaded session non-secret metadata
    sessionLabel: '',
    cluesNote: '',
    candidatePassphraseLabels: ['EMPTY_PASSPHRASE'],
    // Structured Oracle & Entrant Hint Log (non-secret public/attributed clues)
    oracleHints: [
      { id: 'hint-default-1', category: 'PATH', note: 'Derivation gap observed near index 37 and 613 across Solana/EVM accounts.' },
    ],
    // Selective .td613vault export flags
    vaultIncludeMnemonic: true,
    vaultIncludeWif: true,
    vaultIncludeRawKey: true,
    vaultIncludePassphrases: true,
    vaultIncludeSnapshot: true,
    // Evidence sharing checkboxes
    includeProtectedResearchExport: false,
    includeOracleHintsExport: true,
    // Derivation Matrix options & output
    selectedProfiles: ALL_DERIVATION_PROFILES.map((p) => p.id),
    accountIndex: 0,
    branchIndex: 0,
    startIndex: 0,
    count: 10,
    extraIndicesText: '37, 613',
    customPathsText: '',
    customSolMint: '',
    matrixResult: null,
    // Scanner & Challenge discovery state
    scanEvmNetworks: DEFAULT_EVM_NETWORKS.map((n) => ({ ...n })),
    tokenContractsText: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48\n0xdAC17F958D2ee523a2206206994597C13D831ec7',
    btcEsploraUrl: 'https://blockstream.info/api',
    solRpcUrl: 'https://api.mainnet-beta.solana.com',
    contractAddressInput: '',
    bytecodeHexInput: '',
    contractRpcUrl: 'https://ethereum-rpc.publicnode.com',
    ensNameInput: '',
    harvestResult: null,
    contractAuditResult: null,
    ensAuditResult: null,
    historyFromBlock: 0,
    historyToBlock: 'latest',
    historyChunkSize: 1000,
    searchSettingsOpen: false,
    searchAbort: null,
    searchProgress: null,
    searchResume: null,
    searchCompleted: [],
    foundApprovals: [],
    // Vault state
    encryptedVaultText: '',
    decryptedVaultStatus: null,
    // Approval / Tx Builder & Signer state
    approvalRpcUrl: 'https://ethereum-rpc.publicnode.com',
    approvalChainId: 1,
    approvalOwnerAddress: '',
    approvalTokenContract: '',
    approvalSpender: '',
    approvalAmountBaseUnits: '0',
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
    erc20Fn: 'approve',
    erc20Spender: '',
    erc20Owner: '',
    erc20Amount: '0',
    keySource: 'MNEMONIC',
    keyPath: "m/44'/60'/0'/0/0",
    keyPassphraseLabel: 'EMPTY_PASSPHRASE',
    msgText: 'TD613 operator custody verification',
    simResult: null,
    signedResult: null,
    broadcastResult: null,
    solPath: "m/44'/501'/0'/0'",
    solMsgText: 'TD613 Solana operator check',
    solSignedResult: null,
    // Campaign H/I Controlled Witness + Interactive Frontier Formulae Lab
    cryptanalyticResearch: null,
    interactiveLabParams: {
      secretWord: 'beta',
      candidatesText: 'alpha, beta, gamma',
      priorP0: 0.5,
      posteriorP0: 0.9,
      leakageC: 1,
      leakageRoundsT: 2,
      leakageLambda: 1,
      leakageBitsN: 180,
      knownCostExp: 40,
      newKnownCostExp: 36,
      optimalCostExp: 32,
      authoritySource: 'INDEPENDENTLY_RECOVERED',
      reachForbidden: false,
    },
    interactiveLabResult: null,
    lastVaultDownloadStatus: null,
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

export async function probeLocalOperatorBridge(liveOp) {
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
          if (!logoutChannel && typeof BroadcastChannel === 'function') {
            try {
              logoutChannel = new BroadcastChannel('td613_recon_salon_live_op');
              logoutChannel.onmessage = (ev) => {
                if (ev?.data?.type === 'LOGOUT') {
                  standaloneEngineInstance?.wipe?.();
                  liveOp.vaultSessionActive = false;
                  liveOp.hasMnemonic = false;
                  liveOp.hasWif = false;
                  liveOp.hasRawKey = false;
                  liveOp.matrixResult = null;
                  liveOp.harvestResult = null;
                }
              };
            } catch {}
          }
          return true;
        }
        applyStatusPayload(liveOp, json);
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

export async function terminateLocalOperatorBridgeSession(liveOp, onBoundarySync = null) {
  if (standaloneEngineInstance) {
    try {
      await standaloneEngineInstance.handle('POST', '/local-api/auth/logout', {});
    } catch {}
  }
  if (liveOp.bridgeKind === 'LOCAL_PYTHON_HOST' || liveOp.bridgeKind === 'NODE_OS_DAEMON') {
    notifyCrossTabLogout();
    try {
      const headers = {};
      if (liveOp.csrfToken) headers['X-TD613-Local-CSRF'] = liveOp.csrfToken;
      await fetch('/local-api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
      });
    } catch {}
  }
  const fresh = createLiveOperatorState();
  fresh.probed = liveOp.probed;
  fresh.bridgeAvailable = liveOp.standalone;
  fresh.bridgeKind = liveOp.standalone ? 'STANDALONE_FILE' : 'NONE';
  fresh.standalone = liveOp.standalone;
  fresh.authenticated = liveOp.standalone;
  fresh.role = liveOp.standalone ? 'STANDALONE' : null;
  Object.assign(liveOp, fresh);
  if (typeof onBoundarySync === 'function') {
    onBoundarySync(liveOp.standalone ? 'STANDALONE_CLEARED' : 'CLEARED_TERMINATED');
  }
  return { status: 'TERMINATED_AND_ZEROIZED' };
}

async function localApi(liveOp, method, path, body = null) {
  if (liveOp.bridgeKind === 'STANDALONE_FILE' || liveOp.bridgeKind === 'LOCAL_PYTHON_HOST') {
    if (liveOp.bridgeKind === 'LOCAL_PYTHON_HOST' && typeof fetch === 'function') {
      const st = await fetch('/local-api/status', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
      const stJson = st && st.ok ? await st.json().catch(() => null) : null;
      if (!stJson || !stJson.authenticated) {
        return { ok: false, status: 401, json: { ok: false, error_code: 'LOCAL_PYTHON_SESSION_EXPIRED' } };
      }
      if (stJson.csrf_token) {
        pythonHostCsrfToken = stJson.csrf_token;
        liveOp.csrfToken = stJson.csrf_token;
      }
    }
    const eng = await getStandaloneEngine(liveOp.bridgeKind);
    const r = await eng.handle(method, path, body || {});
    return { ok: r.status >= 200 && r.status < 300 && Boolean(r.json?.ok), status: r.status, json: r.json };
  }
  const headers = { 'Content-Type': 'application/json' };
  if (liveOp.csrfToken && method !== 'GET') headers['X-TD613-Local-CSRF'] = liveOp.csrfToken;
  const resp = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const json = await resp.json().catch(() => null);
  return { ok: resp.ok && Boolean(json?.ok), status: resp.status, json };
}

function collectCaseSnapshot(liveOp) {
  return {
    oracleHints: liveOp.oracleHints || [],
    selectedProfiles: liveOp.selectedProfiles || [],
    accountIndex: liveOp.accountIndex,
    branchIndex: liveOp.branchIndex,
    startIndex: liveOp.startIndex,
    count: liveOp.count,
    extraIndicesText: liveOp.extraIndicesText,
    customPathsText: liveOp.customPathsText,
    historyFromBlock: liveOp.historyFromBlock,
    historyToBlock: liveOp.historyToBlock,
    foundApprovals: liveOp.foundApprovals || [],
    receiptHistory: liveOp.receiptHistory || [],
    approvalTokenContract: liveOp.approvalTokenContract || '',
    approvalSpender: liveOp.approvalSpender || '',
    approvalAmountBaseUnits: liveOp.approvalAmountBaseUnits || '0',
    approvalChainId: liveOp.approvalChainId || 1,
  };
}

function restoreCaseSnapshot(liveOp, snap) {
  if (!snap || typeof snap !== 'object') return;
  if (Array.isArray(snap.oracleHints)) liveOp.oracleHints = snap.oracleHints;
  if (Array.isArray(snap.selectedProfiles) && snap.selectedProfiles.length) liveOp.selectedProfiles = snap.selectedProfiles;
  if (snap.accountIndex !== undefined) liveOp.accountIndex = Number(snap.accountIndex) || 0;
  if (snap.branchIndex !== undefined) liveOp.branchIndex = Number(snap.branchIndex) || 0;
  if (snap.startIndex !== undefined) liveOp.startIndex = Number(snap.startIndex) || 0;
  if (snap.count !== undefined) liveOp.count = Number(snap.count) || 10;
  if (typeof snap.extraIndicesText === 'string') liveOp.extraIndicesText = snap.extraIndicesText;
  if (typeof snap.customPathsText === 'string') liveOp.customPathsText = snap.customPathsText;
  if (snap.historyFromBlock !== undefined) liveOp.historyFromBlock = Number(snap.historyFromBlock) || 0;
  if (snap.historyToBlock !== undefined) liveOp.historyToBlock = String(snap.historyToBlock);
  if (Array.isArray(snap.foundApprovals)) liveOp.foundApprovals = snap.foundApprovals;
  if (Array.isArray(snap.receiptHistory)) liveOp.receiptHistory = snap.receiptHistory;
  if (typeof snap.approvalTokenContract === 'string') liveOp.approvalTokenContract = snap.approvalTokenContract;
  if (typeof snap.approvalSpender === 'string') liveOp.approvalSpender = snap.approvalSpender;
  if (snap.approvalAmountBaseUnits !== undefined) liveOp.approvalAmountBaseUnits = String(snap.approvalAmountBaseUnits);
  if (snap.approvalChainId !== undefined) liveOp.approvalChainId = Number(snap.approvalChainId) || 1;
}

export function renderFoundApprovals(liveOp) {
  const candidates = liveOp.foundApprovals || [];
  if (!candidates.length) {
    return '<p class="muted" style="margin-top:8px;">No ERC-20 Approval / transferFrom events found in the scanned block range yet.</p>';
  }
  return `
    <div class="hma-table-wrap" style="margin-top:8px;">
      <table class="hma-table" data-testid="found-approvals-table">
        <thead><tr><th>Chain</th><th>Block</th><th>Token Contract</th><th>Owner</th><th>Spender</th><th>Action</th></tr></thead>
        <tbody>
          ${candidates.slice(0, 50).map((ev, idx) => `
            <tr>
              <td class="mono">${esc(ev.chain_id ?? 1)}</td>
              <td class="mono">${esc(ev.block_number ?? '')}</td>
              <td class="mono">${esc(ev.token || ev.address || '')}</td>
              <td class="mono">${esc(ev.owner || '')}</td>
              <td class="mono">${esc(ev.spender || '')}</td>
              <td>
                <button type="button" class="btn-chip live-use-approval-pair" data-idx="${idx}">Use this approval pair</button>
                <button type="button" class="btn-chip live-inspect-approval-contract" data-idx="${idx}">Inspect Contract (Order A)</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function downloadBlobFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function decodeEmbeddedPythonHost() {
  const el = document.querySelector('#td613-local-server');
  if (!el) return null;
  const raw = (el.textContent || '').trim();
  if (!raw) return null;
  try {
    if (el.getAttribute('data-encoding') === 'base64') {
      const bin = atob(raw);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    }
    return raw;
  } catch {
    return null;
  }
}

export function renderLiveOperatorWorkbench(container, liveOp, {
  onUpdate,
  onBoundaryChange = null,
  onPipeClueToRoom4 = null,
  onPipeOracleToRoom5 = null,
  onRehearseApprovalInRoom4 = null,
} = {}) {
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
            <p class="muted" style="margin:4px 0 0;">On public websites, raw wallet keys never enter this browser tab. Launch the OS-isolated loopback daemon via <code>npm run recon:operator-local</code>, or open <code>Recon_Salon_Standalone_V34_Reconciled.html</code> directly offline (<code>file://</code>) or via Python host.</p>
          </div>
          <span class="badge badge-warn">${esc(liveOp.bridgeKind)}</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-secondary" id="btn-live-op-reprobe">Re-check Local Cryptographic Bridge</button>
          ${embeddedPyAvailable ? `<button type="button" class="btn-primary" id="btn-download-local-host">Download Local Host (.py)</button>` : ''}
        </div>
      </section>
    `;
    container.querySelector('#btn-live-op-reprobe').onclick = async () => {
      await probeLocalOperatorBridge(liveOp);
      onUpdate();
    };
    container.querySelector('#btn-download-local-host')?.addEventListener('click', () => {
      const pyText = decodeEmbeddedPythonHost();
      if (pyText) {
        downloadBlobFile('recon_salon_local_host.py', pyText, 'text/x-python;charset=utf-8');
        liveOp.statusMessage = 'Downloaded companion recon_salon_local_host.py (run: python recon_salon_local_host.py --html Recon_Salon_Standalone_V34_Reconciled.html).';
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
  const disclosurePreview = buildDisclosurePreview(liveOp);

  container.innerHTML = `
    <section class="card live-op-card" data-testid="live-operator-workbench" style="margin-top:14px;">
      <div class="live-op-header">
        <div>
          <h3>Operator Cryptographic Console · House of Many Addresses</h3>
          <p class="muted" style="margin:4px 0 0;">${runtimeBannerText}</p>
        </div>
        <div class="btn-row" style="margin-top:0;align-items:center;">
          <span class="badge ${badgeTone}" data-testid="live-op-status-badge">${esc(sessionBadge)}</span>
          ${embeddedPyAvailable ? `<button type="button" class="btn-chip" id="btn-download-local-host" title="Save companion 127.0.0.1 Python server script">Download Local Host (.py)</button>` : ''}
          ${liveOp.vaultSessionActive ? `<button type="button" class="btn-secondary" id="btn-live-lock" data-testid="btn-live-lock">Zeroize Keys</button>` : ''}
          ${bridgeKind !== 'STANDALONE_FILE' ? `<button type="button" class="btn-secondary" id="btn-live-logout" data-testid="btn-live-logout">Lock Console</button>` : ''}
        </div>
      </div>

      ${liveOp.errorMessage ? `<div class="live-op-alert is-error" role="alert">${esc(liveOp.errorMessage)}</div>` : ''}
      ${liveOp.statusMessage ? `<div class="live-op-alert is-ok" role="status">${esc(liveOp.statusMessage)}</div>` : ''}

      <div class="subnav-row" role="tablist" aria-label="Operator Cryptographic Console Tabs">
        <button type="button" class="subtab-btn" aria-selected="${liveOp.activeTab === 'vault'}" data-livetab="vault">1. Vault &amp; Secret Entry</button>
        <button type="button" class="subtab-btn" aria-selected="${liveOp.activeTab === 'matrix'}" data-livetab="matrix">2. Address Matrix (13 Paths + WIF/Raw + 37/613)</button>
        <button type="button" class="subtab-btn" aria-selected="${liveOp.activeTab === 'scanner'}" data-livetab="scanner">3. Discovery, Signals &amp; Lab</button>
        <button type="button" class="subtab-btn" aria-selected="${liveOp.activeTab === 'signer'}" data-livetab="signer">4. Approval &amp; Signer</button>
      </div>

      <div id="live-op-tab-body" style="margin-top:12px;"></div>
    </section>
  `;

  container.querySelectorAll('[data-livetab]').forEach((btn) => {
    btn.onclick = () => {
      liveOp.activeTab = btn.getAttribute('data-livetab');
      onUpdate();
    };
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
    await localApi(liveOp, 'POST', '/local-api/session/lock', {});
    await probeLocalOperatorBridge(liveOp);
    liveOp.matrixResult = null;
    liveOp.harvestResult = null;
    liveOp.statusMessage = 'Key buffers zeroized.';
    onUpdate();
  });

  container.querySelector('#btn-live-logout')?.addEventListener('click', async () => {
    await terminateLocalOperatorBridgeSession(liveOp, onBoundaryChange);
    liveOp.statusMessage = 'Console locked and session invalidated.';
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
            <h4>Enter 12/24-Word Mnemonic</h4>
            <label class="field-label" for="live-in-label">Case Label (optional)</label>
            <input type="text" id="live-in-label" value="${esc(liveOp.sessionLabel)}" placeholder="Challenge Case 4">
            <label class="field-label" for="live-in-mnemonic">BIP-39 Mnemonic (RAM-only; cleared from input after submission)</label>
            <textarea id="live-in-mnemonic" class="mono" rows="3" spellcheck="false" placeholder="word1 word2 ... word12"></textarea>
            <label class="field-label" for="live-in-passphrases">Candidate BIP-39 Passphrases (one per line; empty passphrase always included)</label>
            <textarea id="live-in-passphrases" class="mono" rows="2" placeholder="optional passphrase guesses"></textarea>
            <label class="field-label" for="live-in-clues">Entrant Notes / Contextual Hints</label>
            <textarea id="live-in-clues" rows="2" placeholder="Path clues, locktime hints, chain observations...">${esc(liveOp.cluesNote)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-open-session" data-testid="btn-live-open-session">Load Into Isolated RAM</button>
            </div>
          </div>

          <div class="card">
            <h4>Current RAM Session Summary</h4>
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
            }))}</pre>
            <p class="muted" style="margin-top:8px;">Switch to <em>Other key formats &amp; encrypted vault</em> above for WIF / 64-hex raw private key import or password-protected <code>.td613vault</code> archive creation &amp; restoration.</p>
          </div>
        </div>
      ` : `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>All Key Formats (Mnemonic / WIF / Raw 64-Hex Key)</h4>
            <label class="field-label" for="live-in-label">Case Label</label>
            <input type="text" id="live-in-label" value="${esc(liveOp.sessionLabel)}">
            <label class="field-label" for="live-in-mnemonic">BIP-39 Mnemonic</label>
            <textarea id="live-in-mnemonic" class="mono" rows="2" spellcheck="false" placeholder="optional if loading WIF or raw key"></textarea>
            <label class="field-label" for="live-in-wif">Bitcoin WIF Private Key</label>
            <input type="password" id="live-in-wif" class="mono" autocomplete="off" placeholder="5... / K... / L... / c...">
            <label class="field-label" for="live-in-rawkey">Raw Private Key (64 hex chars)</label>
            <input type="password" id="live-in-rawkey" class="mono" autocomplete="off" placeholder="64 hex bytes without needing mnemonic">
            <label class="field-label" for="live-in-passphrases">Candidate BIP-39 Passphrases (one per line)</label>
            <textarea id="live-in-passphrases" class="mono" rows="2"></textarea>
            <label class="field-label" for="live-in-clues">Contextual Hints</label>
            <textarea id="live-in-clues" rows="2">${esc(liveOp.cluesNote)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-open-session" data-testid="btn-live-open-session">Load Key Material Into RAM</button>
            </div>
          </div>

          <div class="card">
            <h4>Encrypted Case Archive (.td613vault · AES-256-GCM + scrypt)</h4>
            <label class="field-label" for="live-vault-password">Archive Password (12+ chars)</label>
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

    bodyEl.querySelector('#btn-toggle-vault-adv').onclick = () => {
      liveOp.vaultAdvancedOpen = !liveOp.vaultAdvancedOpen;
      onUpdate();
    };
    bodyEl.querySelector('#btn-live-open-session').onclick = async () => {
      liveOp.errorMessage = '';
      const mnEl = bodyEl.querySelector('#live-in-mnemonic');
      const wifEl = bodyEl.querySelector('#live-in-wif');
      const rawEl = bodyEl.querySelector('#live-in-rawkey');
      const passEl = bodyEl.querySelector('#live-in-passphrases');
      const label = bodyEl.querySelector('#live-in-label')?.value || '';
      const clues = bodyEl.querySelector('#live-in-clues')?.value || '';
      const passes = (passEl?.value || '').split('\n').map((s) => s.trim()).filter((s, idx, a) => s !== '' && a.indexOf(s) === idx);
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
      const res = await localApi(liveOp, 'POST', '/local-api/session/open', payload);
      if (!res.ok) {
        liveOp.errorMessage = res.json?.error_code || 'VALIDATION_FAILED';
        onUpdate();
        return;
      }
      liveOp.sessionLabel = label;
      liveOp.cluesNote = clues;
      liveOp.candidatePassphraseLabels = res.json.data.candidate_passphrase_labels || ['EMPTY_PASSPHRASE'];
      await probeLocalOperatorBridge(liveOp);
      liveOp.statusMessage = `Secret material loaded into Generation ${liveOp.custodyGeneration} RAM.`;
      onUpdate();
    };

    if (liveOp.vaultAdvancedOpen) {
      bodyEl.querySelector('#chk-v-mnem').onchange = (e) => { liveOp.vaultIncludeMnemonic = e.target.checked; };
      bodyEl.querySelector('#chk-v-wif').onchange = (e) => { liveOp.vaultIncludeWif = e.target.checked; };
      bodyEl.querySelector('#chk-v-raw').onchange = (e) => { liveOp.vaultIncludeRawKey = e.target.checked; };
      bodyEl.querySelector('#chk-v-pass').onchange = (e) => { liveOp.vaultIncludePassphrases = e.target.checked; };
      bodyEl.querySelector('#chk-v-snap').onchange = (e) => { liveOp.vaultIncludeSnapshot = e.target.checked; };

      bodyEl.querySelector('#live-vault-file').onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        liveOp.encryptedVaultText = await f.text();
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-vault-encrypt').onclick = async () => {
        const pwEl = bodyEl.querySelector('#live-vault-password');
        const password = pwEl ? pwEl.value : '';
        if (pwEl) pwEl.value = '';
        const res = await localApi(liveOp, 'POST', '/local-api/vault/encrypt', {
          password,
          use_active_session: true,
          include_mnemonic: liveOp.vaultIncludeMnemonic,
          include_wif: liveOp.vaultIncludeWif,
          include_raw_key: liveOp.vaultIncludeRawKey,
          include_passphrases: liveOp.vaultIncludePassphrases,
          case_snapshot: liveOp.vaultIncludeSnapshot ? collectCaseSnapshot(liveOp) : null,
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'VAULT_ENCRYPT_FAILED';
          onUpdate();
          return;
        }
        liveOp.encryptedVaultText = pretty(res.json.data.vault_document);
        downloadBlobFile('recon_salon_case.td613vault', liveOp.encryptedVaultText, 'application/json');
        liveOp.statusMessage = 'Encrypted .td613vault generated & downloaded cleanly.';
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-vault-decrypt').onclick = async () => {
        const pwEl = bodyEl.querySelector('#live-vault-password');
        const password = pwEl ? pwEl.value : '';
        if (pwEl) pwEl.value = '';
        let vaultDoc;
        try {
          vaultDoc = JSON.parse(bodyEl.querySelector('#live-vault-json').value);
        } catch {
          liveOp.errorMessage = 'INVALID_VAULT_JSON';
          onUpdate();
          return;
        }
        const res = await localApi(liveOp, 'POST', '/local-api/vault/decrypt', { vault_document: vaultDoc, password });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'VAULT_DECRYPT_FAILED';
          onUpdate();
          return;
        }
        const d = res.json.data;
        liveOp.decryptedVaultStatus = { session_restored: d.session_restored, has_snapshot: Boolean(d.case_snapshot), label: d.label };
        if (d.label) liveOp.sessionLabel = d.label;
        if (d.clues_note) liveOp.cluesNote = d.clues_note;
        if (d.case_snapshot) restoreCaseSnapshot(liveOp, d.case_snapshot);
        await probeLocalOperatorBridge(liveOp);
        liveOp.statusMessage = d.session_restored ? 'Vault decrypted into RAM & case snapshot restored.' : 'Snapshot-only vault restored cleanly.';
        onUpdate();
      };
    }

  // -------------------------------------------------------------------------
  // TAB 2: ADDRESS MATRIX (14 Standard + Frontier Paths & 37 / 613)
  // -------------------------------------------------------------------------
  } else if (liveOp.activeTab === 'matrix') {
    const ids = liveOp.matrixResult?.identifiers || [];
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
            <button type="button" class="btn-chip" id="btn-live-next-100">Show next 100 indices (+100)</button>
          </div>
        </div>
        <div class="grid-3" style="margin-top:10px;">
          ${profileCheckboxGroup('Ethereum / EVM', evmProfiles)}
          ${profileCheckboxGroup('Bitcoin & WIF', btcProfiles)}
          ${profileCheckboxGroup('Solana SLIP-0010 (All Variants)', solProfiles)}
        </div>
        <div class="grid-3" style="margin-top:10px;">
          <div>
            <label class="field-label" for="live-mat-account">Account index</label>
            <input type="number" id="live-mat-account" value="${liveOp.accountIndex}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-branch">Branch (0=external, 1=change)</label>
            <input type="number" id="live-mat-branch" value="${liveOp.branchIndex}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-extra">Extra indices (comma-separated)</label>
            <input type="text" id="live-mat-extra" value="${esc(liveOp.extraIndicesText)}">
          </div>
        </div>
        <div class="grid-3" style="margin-top:8px;">
          <div>
            <label class="field-label" for="live-mat-start">Start index</label>
            <input type="number" id="live-mat-start" value="${liveOp.startIndex}" min="0">
          </div>
          <div>
            <label class="field-label" for="live-mat-count">Sequential count</label>
            <input type="number" id="live-mat-count" value="${liveOp.count}" min="1">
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
        </div>
      </div>
      ${liveOp.matrixResult ? `
        <div class="card" style="margin-top:12px;">
          <h4>Derived Public Identifiers (${ids.length} Total · Zero Private Material Returned)</h4>
          <div class="hma-table-wrap" style="max-height:360px;overflow:auto;">
            <table class="hma-table" data-testid="live-matrix-table">
              <thead><tr><th>Family</th><th>Derivation Paths &amp; Indices</th><th>Passphrase</th><th>Public Address (ATAs listed below Solana)</th></tr></thead>
              <tbody>
                ${ids.slice(0, 120).map((row) => {
                  const paths = Array.isArray(row.provenance_paths) ? row.provenance_paths : [];
                  const pathSummary = paths.length
                    ? paths.map((p) => `${p.profile_id}: ${p.path || '(direct)'} (#${p.index ?? 0})`).join(' · ')
                    : `${row.profile_id || 'direct'}: ${row.path || ''} (#${row.index ?? 0})`;
                  const passSummary = paths[0]?.passphrase_label || row.passphrase_label || 'EMPTY';
                  const atas = Array.isArray(row.solana_atas) ? row.solana_atas : (Array.isArray(row.associated_token_accounts) ? row.associated_token_accounts : []);
                  return `
                  <tr>
                    <td><span class="badge">${esc(row.family)}</span></td>
                    <td class="mono">${esc(pathSummary)}</td>
                    <td class="mono">${esc(passSummary)}</td>
                    <td class="mono">${esc(row.address)}${atas.length ? `<div class="muted" style="font-size:0.75rem;">${atas.map((a) => `${esc(a.symbol)}: ${esc(a.token_program_ata || a.ata || '')}`).join(' · ')}</div>` : ''}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;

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
    bodyEl.querySelector('#btn-live-select-all-profiles').onclick = () => {
      liveOp.selectedProfiles = ALL_DERIVATION_PROFILES.map((p) => p.id);
      onUpdate();
    };
    const runDerive = async () => {
      syncMatrixInputs();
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
        start_index: liveOp.startIndex,
        count: liveOp.count,
        extra_indices: extraIndices,
        custom_paths: customPaths,
        solana_mints: solanaMints,
      });
      if (!res.ok) {
        liveOp.errorMessage = res.json?.error_code || 'MATRIX_DERIVATION_FAILED';
        onUpdate();
        return;
      }
      liveOp.matrixResult = res.json.data;
      liveOp.statusMessage = `Derived ${liveOp.matrixResult.identifiers.length} public identifiers across ${liveOp.selectedProfiles.length} path profiles.`;
      onUpdate();
    };
    bodyEl.querySelector('#btn-live-derive-matrix').onclick = runDerive;
    bodyEl.querySelector('#btn-live-next-100').onclick = () => {
      syncMatrixInputs();
      liveOp.startIndex += liveOp.count;
      liveOp.count = 100;
      runDerive();
    };

  // -------------------------------------------------------------------------
  // TAB 3: DISCOVERY, SIGNALS, ORACLE HINTS & CAMPAIGN H/I LAB
  // -------------------------------------------------------------------------
  } else if (liveOp.activeTab === 'scanner') {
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
              <p class="muted" style="margin:4px 0 0;">Runs matrix derivation, EVM/BTC/SOL state harvesting, bounded Approval log discovery, EVM Cascade correlation, and Bitcoin nLocktime/nSequence analysis.</p>
            </div>
            <div class="btn-row" style="margin-top:0;">
              <button type="button" class="btn-primary" id="btn-december-discover" data-testid="btn-december-discover">Start Multi-Chain Discovery</button>
              <button type="button" class="btn-secondary" id="btn-live-pause-discover" ${liveOp.busy ? '' : 'disabled'}>Pause</button>
              <button type="button" class="btn-secondary" id="btn-live-resume-discover" ${liveOp.searchResume ? '' : 'disabled'}>Resume</button>
              <button type="button" class="btn-chip" id="btn-live-toggle-settings">Search Settings</button>
            </div>
          </div>
          ${liveOp.searchSettingsOpen ? `
            <div class="grid-3" style="margin-top:10px;">
              <div><label class="field-label" for="live-hist-from">From block</label><input type="number" id="live-hist-from" value="${liveOp.historyFromBlock}" min="0"></div>
              <div><label class="field-label" for="live-hist-to">To block / latest</label><input type="text" id="live-hist-to" value="${esc(liveOp.historyToBlock)}"></div>
              <div><label class="field-label" for="live-hist-chunk">Chunk size</label><input type="number" id="live-hist-chunk" value="${liveOp.historyChunkSize}" min="10"></div>
            </div>
          ` : ''}
          ${renderFoundApprovals(liveOp)}
        </div>

        <div class="grid-2" style="margin-top:12px;">
          <div class="card" data-testid="evm-cascade-signals-card">
            <h4>EVM Cascade &amp; Transfer Signals (${cascadeSignals.length})</h4>
            ${cascadeSignals.length ? `
              <ul class="muted" style="margin:0;padding-left:18px;">
                ${cascadeSignals.slice(0, 12).map((s) => `<li><code>${esc(s.kind)}</code> · ${esc(formatCascadeSignalSummary(s))}</li>`).join('')}
              </ul>
            ` : '<p class="muted">No EVM Approve → TransferFrom cascades or Transfer hits observed yet.</p>'}
          </div>

          <div class="card" data-testid="bitcoin-locktime-signals-card">
            <h4>Bitcoin nLockTime, RBF &amp; Script Signals (${locktimeSignals.length})</h4>
            ${locktimeSignals.length ? `
              <ul class="muted" style="margin:0;padding-left:18px;">
                ${locktimeSignals.slice(0, 12).map((s) => `<li><code class="mono">${esc((s.txid || '').slice(0, 14))}…</code> · ${esc((s.signals || s.reasons || []).join(', '))}</li>`).join('')}
              </ul>
            ` : '<p class="muted">No non-zero Bitcoin nLockTime, active BIP-125 RBF, or script signals detected yet.</p>'}
          </div>
        </div>

        <div class="card" style="margin-top:12px;" data-testid="oracle-hint-log-card">
          <h4>Structured Oracle &amp; Entrant Hint Log (Cross-Room Interoperable)</h4>
          <p class="muted">Log observed hints cleanly and pipe directly into Room 4 Clue Classifier or Room 5 Counterparty Oracle without leaking private secrets.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;">
            <select id="live-hint-cat" style="width:auto;">
              <option value="FEATURE">FEATURE (Room 4)</option>
              <option value="PATH">PATH</option>
              <option value="PASSPHRASE">PASSPHRASE</option>
              <option value="TIMING">TIMING</option>
              <option value="CONTRACT">CONTRACT</option>
              <option value="OTHER">OTHER</option>
            </select>
            <input type="text" id="live-hint-note" style="flex:1;min-width:220px;" placeholder="FEATURE: hint: transaction_relation=same — or free-text context clue">
            <button type="button" class="btn-primary" id="btn-live-add-hint">Add Hint</button>
            <button type="button" class="btn-secondary" id="btn-live-pipe-room4" data-testid="btn-live-pipe-room4">Pipe Hints → Room 4 Clues</button>
            <button type="button" class="btn-secondary" id="btn-live-pipe-room5" data-testid="btn-live-pipe-room5">Pipe Hints → Room 5 Oracle</button>
          </div>
          <ul style="margin:10px 0 0;padding-left:18px;">
            ${(liveOp.oracleHints || []).map((h, i) => `
              <li style="margin-bottom:4px;"><code>[${esc(h.category)}]</code> ${esc(h.note)} <button type="button" class="btn-chip live-del-hint" data-hidx="${i}">Remove</button></li>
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
              <span class="badge badge-ok">R36: I(S;O)=${esc(liveOp.cryptanalyticResearch.formulae_1_6.F3_F4.mutual_information_bits)}b</span>
              <span class="badge badge-ok">R39: LEDGER_STEPS=${esc(liveOp.cryptanalyticResearch.redpens.R39.snapshots.length)}</span>
              <span class="badge badge-ok">R40: ${esc(liveOp.cryptanalyticResearch.research_kernel.result_type)}</span>
            </div>
          ` : ''}

          <details id="live-interactive-lab-details" style="margin-top:10px;" ${liveOp.interactiveLabOpen || liveOp.interactiveLabResult ? 'open' : ''}>
            <summary><strong>Interactive Formulae 1–6 &amp; R39 Discovery-Aware Ledger Lab</strong></summary>
            <div class="grid-3" style="margin-top:8px;">
              <div><label class="field-label" for="lab-secret-word">F1 Target Preimage Word</label><input type="text" id="lab-secret-word" value="${esc(liveOp.interactiveLabParams.secretWord)}"></div>
              <div><label class="field-label" for="lab-candidates">F1 Universe (comma-separated)</label><input type="text" id="lab-candidates" value="${esc(liveOp.interactiveLabParams.candidatesText)}"></div>
              <div><label class="field-label" for="lab-posterior">F3/F4 Posterior q(0) (prior p(0)=0.5)</label><input type="number" id="lab-posterior" step="0.05" min="0.05" max="0.95" value="${liveOp.interactiveLabParams.posteriorP0}"></div>
              <div><label class="field-label" for="lab-known-exp">R39 Initial Known Cost log2</label><input type="number" id="lab-known-exp" value="${liveOp.interactiveLabParams.knownCostExp}"></div>
              <div><label class="field-label" for="lab-new-exp">R39 Post-Discovery Cost log2</label><input type="number" id="lab-new-exp" value="${liveOp.interactiveLabParams.newKnownCostExp}"></div>
              <div>
                <label class="field-label" for="lab-auth-src">F5 Authority Source</label>
                <select id="lab-auth-src">
                  <option value="INDEPENDENTLY_RECOVERED" ${liveOp.interactiveLabParams.authoritySource === 'INDEPENDENTLY_RECOVERED' ? 'selected' : ''}>INDEPENDENTLY_RECOVERED</option>
                  <option value="CLAIMED_ONLY" ${liveOp.interactiveLabParams.authoritySource === 'CLAIMED_ONLY' ? 'selected' : ''}>CLAIMED_ONLY</option>
                </select>
              </div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-run-interactive-lab" data-testid="btn-run-interactive-lab">Evaluate Interactive Formulae 1–6 &amp; R39</button>
            </div>
            ${liveOp.interactiveLabResult ? `<pre class="output-box" data-testid="interactive-lab-out" style="max-height:200px;">${esc(pretty(liveOp.interactiveLabResult))}</pre>` : ''}
          </details>
        </div>

        <div class="card" style="margin-top:12px;">
          <h4>Shareable Evidence Export &amp; Exact Disclosure Preview</h4>
          <div class="live-op-checkgrid">
            <label><input type="checkbox" id="chk-exp-prot" ${liveOp.includeProtectedResearchExport ? 'checked' : ''}> Include protected-research fields</label>
            <label><input type="checkbox" id="chk-exp-hints" ${liveOp.includeOracleHintsExport ? 'checked' : ''}> Include structured Oracle Hint Log</label>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-live-export-evidence">Export evidence (selected disclosure)</button>
            <button type="button" class="btn-secondary" id="btn-live-export-synthesis">Export readable synthesis (.md)</button>
          </div>
          <details id="live-disclosure-details" style="margin-top:8px;" ${liveOp.disclosurePreviewOpen ? 'open' : ''}>
            <summary>Inspect exact serialized JSON (${disclosurePreview.byte_length} bytes · ${esc(disclosurePreview.report.disclosure_profile)})</summary>
            <pre class="output-box" data-testid="live-disclosure-preview" style="max-height:220px;">${esc(disclosurePreview.serialized)}</pre>
          </details>
        </div>
      ` : `
        <div class="grid-2" style="margin-top:10px;">
          <div class="card">
            <h4>EVM Networks, BTC Esplora &amp; Solana RPC</h4>
            ${liveOp.scanEvmNetworks.map((n, i) => `
              <div style="margin-bottom:6px;">
                <label><input type="checkbox" class="live-net-chk" data-nidx="${i}" ${n.checked ? 'checked' : ''}> <strong>${esc(n.name)}</strong> (Chain ${n.chain_id})</label>
                <input type="text" class="live-net-rpc mono" data-nidx="${i}" value="${esc(n.rpc_url)}">
              </div>
            `).join('')}
            <label class="field-label" for="live-btc-url">BTC Esplora API</label>
            <input type="text" id="live-btc-url" class="mono" value="${esc(liveOp.btcEsploraUrl)}">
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

    bodyEl.querySelector('#btn-toggle-scanner-tools').onclick = () => {
      liveOp.scannerToolsOpen = !liveOp.scannerToolsOpen;
      onUpdate();
    };

    if (!liveOp.scannerToolsOpen) {
      bodyEl.querySelector('#btn-live-toggle-settings').onclick = () => {
        liveOp.searchSettingsOpen = !liveOp.searchSettingsOpen;
        onUpdate();
      };
      const runDiscovery = async (isResume = false) => {
        liveOp.errorMessage = '';
        if (liveOp.searchSettingsOpen) {
          liveOp.historyFromBlock = Number(bodyEl.querySelector('#live-hist-from').value) || 0;
          liveOp.historyToBlock = bodyEl.querySelector('#live-hist-to').value.trim() || 'latest';
          liveOp.historyChunkSize = Math.max(10, Number(bodyEl.querySelector('#live-hist-chunk').value) || 1000);
        }
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        liveOp.searchAbort = ctrl;
        liveOp.busy = true;
        onUpdate();
        try {
          const evmTargets = liveOp.scanEvmNetworks.filter((n) => n.checked).map((n) => ({ chain_id: n.chain_id, rpc_url: n.rpc_url }));
          const tokenContracts = liveOp.tokenContractsText.split('\n').map((s) => s.trim()).filter(Boolean);
          const extraIndices = liveOp.extraIndicesText.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 0);
          const res = await localApi(liveOp, 'POST', '/local-api/challenge/discover', {
            profile_ids: liveOp.selectedProfiles,
            account: liveOp.accountIndex,
            branch: liveOp.branchIndex,
            start_index: liveOp.startIndex,
            count: liveOp.count,
            extra_indices: extraIndices,
            evm_targets: evmTargets,
            token_contracts: tokenContracts,
            btc_esplora_url: liveOp.btcEsploraUrl,
            sol_rpc_url: liveOp.solRpcUrl,
            history_from_block: liveOp.historyFromBlock,
            history_to_block: liveOp.historyToBlock,
            history_chunk_size: liveOp.historyChunkSize,
            clues_note: liveOp.cluesNote,
            signal: ctrl?.signal,
            resume: isResume ? liveOp.searchResume : null,
            on_progress: (prog) => { liveOp.searchProgress = prog; },
          });
          if (!res.ok) {
            liveOp.errorMessage = res.json?.error_code || 'DISCOVERY_FAILED';
          } else {
            const d = res.json.data;
            if (d.matrix) liveOp.matrixResult = d.matrix;
            liveOp.harvestResult = d.harvest || d.partial_harvest || d;
            liveOp.searchResume = d.state === 'PASS_COMPLETE' ? null : d;
            const collected = [];
            for (const h of (d.histories || [])) {
              for (const ev of (h.events || [])) {
                if (String(ev.kind || '').toLowerCase().startsWith('approval')) {
                  collected.push({ chain_id: h.chain_id, ...ev });
                }
              }
            }
            liveOp.foundApprovals = collected;
            liveOp.statusMessage = `Discovery ${d.state}: ${collected.length} Approval event(s), ${(d.synthesis?.evm_cascade_signals?.signals || []).length} EVM cascade signal(s), ${(d.synthesis?.bitcoin_locktime_signals?.signals || []).length} BTC locktime signal(s).`;
          }
        } finally {
          liveOp.busy = false;
          liveOp.searchAbort = null;
          onUpdate();
        }
      };
      bodyEl.querySelector('#btn-december-discover').onclick = () => runDiscovery(false);
      bodyEl.querySelector('#btn-live-pause-discover').onclick = () => {
        liveOp.searchAbort?.abort();
      };
      bodyEl.querySelector('#btn-live-resume-discover').onclick = () => runDiscovery(true);

      bodyEl.querySelectorAll('.live-use-approval-pair').forEach((btn) => {
        btn.onclick = () => {
          const ev = liveOp.foundApprovals[Number(btn.getAttribute('data-idx'))];
          if (!ev) return;
          liveOp.approvalChainId = ev.chain_id || 1;
          liveOp.approvalOwnerAddress = ev.owner || '';
          liveOp.approvalTokenContract = ev.token || ev.address || '';
          liveOp.approvalSpender = ev.spender || '';
          const matchedId = (liveOp.matrixResult?.identifiers || []).find(
            (x) => x.family === 'EVM' && String(x.address || '').toLowerCase() === String(ev.owner || '').toLowerCase(),
          );
          const firstProv = matchedId?.provenance_paths?.[0];
          if (firstProv) {
            if (firstProv.source === 'WIF' || firstProv.source === 'RAW_HEX') {
              liveOp.approvalKeySource = firstProv.source;
            } else {
              liveOp.approvalKeySource = 'MNEMONIC';
              if (firstProv.path) liveOp.approvalKeyPath = firstProv.path;
              if (firstProv.passphrase_label) liveOp.approvalPassphraseLabel = firstProv.passphrase_label;
            }
          }
          liveOp.activeTab = 'signer';
          liveOp.statusMessage = 'Loaded found approval pair & matched key provenance into Tab 4 Approval & Signer.';
          onUpdate();
        };
      });
      bodyEl.querySelectorAll('.live-inspect-approval-contract').forEach((btn) => {
        btn.onclick = async () => {
          const ev = liveOp.foundApprovals[Number(btn.getAttribute('data-idx'))];
          if (!ev) return;
          liveOp.contractAddressInput = ev.token || ev.address || '';
          liveOp.scannerToolsOpen = true;
          onUpdate();
        };
      });

      bodyEl.querySelector('#btn-live-add-hint').onclick = () => {
        const cat = bodyEl.querySelector('#live-hint-cat').value;
        const note = bodyEl.querySelector('#live-hint-note').value.trim();
        if (!note) return;
        liveOp.oracleHints = [...(liveOp.oracleHints || []), { id: `hint-${Date.now()}`, category: cat, note }];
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
        liveOp.cryptanalyticResearch = await runControlledResearchWitness();
        liveOp.statusMessage = 'Controlled cryptanalytic witness (R0–R40, Formulae 1–6) verified.';
        onUpdate();
      };
      bodyEl.querySelector('#btn-run-interactive-lab').onclick = async () => {
        liveOp.interactiveLabOpen = true;
        liveOp.interactiveLabParams = {
          ...liveOp.interactiveLabParams,
          secretWord: bodyEl.querySelector('#lab-secret-word').value.trim() || 'beta',
          candidatesText: bodyEl.querySelector('#lab-candidates').value,
          posteriorP0: Number(bodyEl.querySelector('#lab-posterior').value) || 0.9,
          knownCostExp: Number(bodyEl.querySelector('#lab-known-exp').value) || 40,
          newKnownCostExp: Number(bodyEl.querySelector('#lab-new-exp').value) || 36,
          authoritySource: bodyEl.querySelector('#lab-auth-src').value,
        };
        liveOp.interactiveLabResult = await evaluateInteractiveFrontierFormulaLab({
          secretWord: liveOp.interactiveLabParams.secretWord,
          candidates: liveOp.interactiveLabParams.candidatesText.split(',').map((s) => s.trim()).filter(Boolean),
          posteriorP0: liveOp.interactiveLabParams.posteriorP0,
          knownCostExp: liveOp.interactiveLabParams.knownCostExp,
          newKnownCostExp: liveOp.interactiveLabParams.newKnownCostExp,
          authoritySource: liveOp.interactiveLabParams.authoritySource,
        });
        onUpdate();
      };

      bodyEl.querySelector('#live-interactive-lab-details')?.addEventListener('toggle', (e) => {
        liveOp.interactiveLabOpen = Boolean(e.currentTarget?.open);
      });
      bodyEl.querySelector('#live-disclosure-details')?.addEventListener('toggle', (e) => {
        liveOp.disclosurePreviewOpen = Boolean(e.currentTarget?.open);
      });
      bodyEl.querySelector('#chk-exp-prot').onchange = (e) => {
        liveOp.includeProtectedResearchExport = e.target.checked;
        onUpdate();
      };
      bodyEl.querySelector('#chk-exp-hints').onchange = (e) => {
        liveOp.includeOracleHintsExport = e.target.checked;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-export-evidence').onclick = () => {
        downloadBlobFile('recon_salon_evidence.json', buildDisclosurePreview(liveOp).serialized, 'application/json');
      };
      bodyEl.querySelector('#btn-live-export-synthesis').onclick = () => {
        downloadBlobFile('recon_salon_synthesis.md', buildReadableSynthesis(liveOp), 'text/markdown;charset=utf-8');
      };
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
      bodyEl.querySelector('#live-btc-url').onchange = (e) => { liveOp.btcEsploraUrl = e.target.value.trim(); };
      bodyEl.querySelector('#live-sol-url').onchange = (e) => { liveOp.solRpcUrl = e.target.value.trim(); };
      bodyEl.querySelector('#live-tok-list').onchange = (e) => { liveOp.tokenContractsText = e.target.value; };
      bodyEl.querySelector('#btn-live-inspect-contract').onclick = async () => {
        liveOp.contractAddressInput = bodyEl.querySelector('#live-contract-addr').value.trim();
        liveOp.contractRpcUrl = bodyEl.querySelector('#live-contract-rpc').value.trim();
        const res = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
          rpc_url: liveOp.contractRpcUrl,
          contract_address: liveOp.contractAddressInput,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'CONTRACT_INSPECT_FAILED';
        else liveOp.contractAuditResult = res.json.data;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-inspect-bytecode').onclick = async () => {
        liveOp.bytecodeHexInput = bodyEl.querySelector('#live-bytecode-hex').value.trim();
        const res = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
          bytecode_hex: liveOp.bytecodeHexInput,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BYTECODE_INSPECT_FAILED';
        else liveOp.contractAuditResult = res.json.data;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-inspect-ens').onclick = async () => {
        liveOp.ensNameInput = bodyEl.querySelector('#live-ens-name').value.trim();
        const res = await localApi(liveOp, 'POST', '/local-api/ens/inspect', {
          rpc_url: liveOp.contractRpcUrl,
          ens_name: liveOp.ensNameInput,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'ENS_INSPECT_FAILED';
        else liveOp.ensAuditResult = res.json.data;
        onUpdate();
      };
    }

  // -------------------------------------------------------------------------
  // TAB 4: APPROVAL & SIGNER (Guided Approval <-> Advanced Tx & Solana Signer)
  // -------------------------------------------------------------------------
  } else {
    bodyEl.innerHTML = `
      <div class="live-op-toolbar">
        <strong>${liveOp.signerAdvancedOpen ? 'Advanced Tx Builder, EIP-191 & Solana Signer' : 'Guided ERC-20 Approval & Receipt Classifier'}</strong>
        <button type="button" class="btn-chip" id="btn-toggle-signer-adv">
          ${liveOp.signerAdvancedOpen ? '← Back to Guided Approval' : 'Advanced Tx Builder & EIP-191 / Solana →'}
        </button>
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
              <button type="button" class="btn-primary" id="btn-live-exec-approval" data-testid="btn-live-exec-approval">Execute configured approval</button>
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
              <div><label class="field-label" for="live-tx-rpc">RPC URL</label><input type="text" id="live-tx-rpc" class="mono" value="${esc(liveOp.txRpcUrl)}"></div>
            </div>
            <div class="grid-2">
              <div><label class="field-label" for="live-tx-to">To Contract / Address</label><input type="text" id="live-tx-to" class="mono" value="${esc(liveOp.txTo)}"></div>
              <div><label class="field-label" for="live-tx-nonce">Nonce</label><input type="number" id="live-tx-nonce" value="${liveOp.txNonce}"></div>
            </div>
            <div class="grid-3" style="margin-top:6px;">
              <div>
                <label class="field-label" for="live-erc20-fn">ERC-20 Encoder Fn</label>
                <select id="live-erc20-fn">
                  <option value="approve" ${liveOp.erc20Fn === 'approve' ? 'selected' : ''}>approve</option>
                  <option value="transfer" ${liveOp.erc20Fn === 'transfer' ? 'selected' : ''}>transfer</option>
                  <option value="allowance" ${liveOp.erc20Fn === 'allowance' ? 'selected' : ''}>allowance</option>
                  <option value="balanceOf" ${liveOp.erc20Fn === 'balanceOf' ? 'selected' : ''}>balanceOf</option>
                </select>
              </div>
              <div><label class="field-label" for="live-erc20-spender">Spender / To</label><input type="text" id="live-erc20-spender" class="mono" value="${esc(liveOp.erc20Spender)}" placeholder="0x..."></div>
              <div><label class="field-label" for="live-erc20-amount">Amount / Owner</label><input type="text" id="live-erc20-amount" class="mono" value="${esc(liveOp.erc20Amount)}"></div>
            </div>
            <label class="field-label" for="live-tx-data">Calldata (hex)</label>
            <input type="text" id="live-tx-data" class="mono" value="${esc(liveOp.txDataHex)}">
            <label class="field-label" for="live-msg-text">EIP-191 Personal Sign Message</label>
            <input type="text" id="live-msg-text" value="${esc(liveOp.msgText)}">
            <div class="btn-row">
              <button type="button" class="btn-chip" id="btn-live-encode-erc20">Encode Calldata</button>
              <button type="button" class="btn-chip" id="btn-live-sim-tx">Simulate eth_call</button>
              <button type="button" class="btn-primary" id="btn-live-sign-msg">Sign EIP-191 Message</button>
              <button type="button" class="btn-secondary" id="btn-live-sign-tx">Sign EVM Transaction (Dry-Run)</button>
            </div>
            ${liveOp.signedResult?.rawTransactionHex ? `
              <div class="btn-row" style="align-items:center;">
                <label><input type="checkbox" id="live-raw-broadcast-confirm"> Explicitly confirm broadcast</label>
                <button type="button" class="btn-secondary" id="btn-live-broadcast-tx">Broadcast Signed Raw Tx</button>
              </div>
            ` : ''}
            ${liveOp.simResult ? `<pre class="output-box" style="max-height:130px;">${esc(pretty(liveOp.simResult))}</pre>` : ''}
            ${liveOp.signedResult ? `<pre class="output-box" style="max-height:150px;">${esc(pretty(liveOp.signedResult))}</pre>` : ''}
            ${liveOp.broadcastResult ? `<pre class="output-box" style="max-height:130px;">${esc(pretty(liveOp.broadcastResult))}</pre>` : ''}
          </div>

          <div class="card">
            <h4>Solana Ed25519 Message Signer</h4>
            <label class="field-label" for="live-sol-path">Solana SLIP-0010 Path</label>
            <input type="text" id="live-sol-path" class="mono" value="${esc(liveOp.solPath)}">
            <label class="field-label" for="live-sol-msg">UTF-8 Message</label>
            <input type="text" id="live-sol-msg" value="${esc(liveOp.solMsgText)}">
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-live-sign-sol">Sign Solana Message</button>
            </div>
            ${liveOp.solSignedResult ? `<pre class="output-box" style="max-height:170px;">${esc(pretty(liveOp.solSignedResult))}</pre>` : ''}
          </div>
        </div>
      `}
    `;

    bodyEl.querySelector('#btn-toggle-signer-adv').onclick = () => {
      liveOp.signerAdvancedOpen = !liveOp.signerAdvancedOpen;
      onUpdate();
    };
    if (!liveOp.signerAdvancedOpen) {
      const readApprovalFields = () => {
        liveOp.approvalRpcUrl = bodyEl.querySelector('#live-app-rpc').value.trim();
        liveOp.approvalChainId = Number(bodyEl.querySelector('#live-app-chain').value) || 1;
        liveOp.approvalOwnerAddress = bodyEl.querySelector('#live-app-owner').value.trim();
        liveOp.approvalTokenContract = bodyEl.querySelector('#live-app-token').value.trim();
        liveOp.approvalSpender = bodyEl.querySelector('#live-app-spender').value.trim();
        liveOp.approvalAmountBaseUnits = bodyEl.querySelector('#live-app-amount').value.trim();
        liveOp.approvalKeySource = bodyEl.querySelector('#live-app-key-source').value;
        liveOp.approvalKeyPath = bodyEl.querySelector('#live-app-path').value.trim();
        liveOp.approvalPassphraseLabel = bodyEl.querySelector('#live-app-pass').value.trim();
        liveOp.approvalConfirmedBroadcast = bodyEl.querySelector('#live-app-confirm').checked;
      };
      bodyEl.querySelector('#live-app-key-source').onchange = (e) => {
        liveOp.approvalKeySource = e.target.value;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-exec-approval').onclick = async () => {
        readApprovalFields();
        liveOp.errorMessage = '';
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
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'APPROVAL_EXECUTION_FAILED';
        } else {
          liveOp.approvalExecutionResult = res.json.data;
          liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory].slice(0, 25);
          liveOp.statusMessage = `Approval outcome: ${res.json.data.state}`;
        }
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-refresh-receipt')?.addEventListener('click', async () => {
        readApprovalFields();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/approval-receipt', {
          rpc_url: liveOp.approvalRpcUrl,
          transaction: liveOp.approvalExecutionResult,
        });
        if (!res.ok) {
          liveOp.errorMessage = res.json?.error_code || 'RECEIPT_REFRESH_FAILED';
        } else {
          liveOp.approvalExecutionResult = res.json.data;
          liveOp.receiptHistory = [res.json.data, ...liveOp.receiptHistory].slice(0, 25);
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
    } else {
      const readAdvancedTxFields = () => {
        liveOp.keySource = bodyEl.querySelector('#live-tx-key-source').value;
        liveOp.keyPath = bodyEl.querySelector('#live-tx-path').value.trim();
        liveOp.txRpcUrl = bodyEl.querySelector('#live-tx-rpc').value.trim();
        liveOp.txTo = bodyEl.querySelector('#live-tx-to').value.trim();
        liveOp.txNonce = Number(bodyEl.querySelector('#live-tx-nonce').value) || 0;
        liveOp.erc20Fn = bodyEl.querySelector('#live-erc20-fn').value;
        liveOp.erc20Spender = bodyEl.querySelector('#live-erc20-spender').value.trim();
        liveOp.erc20Amount = bodyEl.querySelector('#live-erc20-amount').value.trim();
        liveOp.txDataHex = bodyEl.querySelector('#live-tx-data').value.trim() || '0x';
        liveOp.msgText = bodyEl.querySelector('#live-msg-text').value;
      };
      bodyEl.querySelector('#live-tx-key-source').onchange = (e) => {
        liveOp.keySource = e.target.value;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-encode-erc20').onclick = async () => {
        readAdvancedTxFields();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/encode-erc20', {
          fn: liveOp.erc20Fn,
          args: { spender: liveOp.erc20Spender, to: liveOp.erc20Spender, owner: liveOp.erc20Spender || liveOp.approvalOwnerAddress, amount: liveOp.erc20Amount },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'ENCODE_FAILED';
        else liveOp.txDataHex = res.json.data.calldata;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sim-tx').onclick = async () => {
        readAdvancedTxFields();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/simulate', {
          rpc_url: liveOp.txRpcUrl,
          from: liveOp.approvalOwnerAddress,
          to: liveOp.txTo,
          data: liveOp.txDataHex,
          value_wei: liveOp.txValueWei,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIMULATION_FAILED';
        else liveOp.simResult = res.json.data;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-broadcast-tx')?.addEventListener('click', async () => {
        readAdvancedTxFields();
        const confirmed = Boolean(bodyEl.querySelector('#live-raw-broadcast-confirm')?.checked);
        const res = await localApi(liveOp, 'POST', '/local-api/evm/broadcast', {
          rpc_url: liveOp.txRpcUrl,
          raw_transaction_hex: liveOp.signedResult?.rawTransactionHex || '',
          operator_confirmed_broadcast: confirmed,
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'BROADCAST_FAILED';
        else liveOp.broadcastResult = res.json.data;
        onUpdate();
      });
      bodyEl.querySelector('#btn-live-sign-msg').onclick = async () => {
        readAdvancedTxFields();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
          kind: 'personal_message',
          message: liveOp.msgText,
          key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_FAILED';
        else liveOp.signedResult = res.json.data;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sign-tx').onclick = async () => {
        readAdvancedTxFields();
        const res = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
          kind: 'tx',
          tx: {
            type: 2,
            chainId: liveOp.txChainId,
            nonce: liveOp.txNonce,
            gasLimit: liveOp.txGasLimit,
            maxFeePerGas: liveOp.txMaxFeeWei,
            maxPriorityFeePerGas: liveOp.txMaxPriorityFeeWei,
            to: liveOp.txTo,
            value: liveOp.txValueWei,
            data: liveOp.txDataHex,
          },
          key_selector: { source: liveOp.keySource, path: liveOp.keyPath, passphrase_label: liveOp.keyPassphraseLabel },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SIGN_FAILED';
        else liveOp.signedResult = res.json.data;
        onUpdate();
      };
      bodyEl.querySelector('#btn-live-sign-sol').onclick = async () => {
        liveOp.solPath = bodyEl.querySelector('#live-sol-path').value.trim();
        liveOp.solMsgText = bodyEl.querySelector('#live-sol-msg').value;
        const msgB64 = btoa(unescape(encodeURIComponent(liveOp.solMsgText)));
        const res = await localApi(liveOp, 'POST', '/local-api/solana/sign', {
          message_base64: msgB64,
          key_selector: { path: liveOp.solPath, passphrase_label: liveOp.keyPassphraseLabel },
        });
        if (!res.ok) liveOp.errorMessage = res.json?.error_code || 'SOL_SIGN_FAILED';
        else liveOp.solSignedResult = res.json.data;
        onUpdate();
      };
    }
  }
}
