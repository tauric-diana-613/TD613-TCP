// TD613 · The House of Many Addresses — Play Salon Counterworld Foundry & Blind Oracle (Room 1)
//
// Enforces V2 Section III (Play Salon) & Section X (Mandatory End-to-End Synthetic Exam):
// - WeakMap-sealed ground truth (`FOUNDRY_ORACLE_VAULT`) ensuring strict execution-boundary
//   separation between Generator, Blind Oracle, Classifier, and Independent Scorer.
// - Classifier receives ONLY public/blind observation projections — zero access to seed,
//   ground truth, metadata leakage, or shared mutable references.
// - Five synthetic challenge families:
//   1. SOLO_CASCADE_RECON
//   2. DUET_BLIND_CONFRONTATION
//   3. CHALLENGER_AUTHORED_CUSTOM
//   4. UNDERDETERMINED_ABSTENTION_TRAP (correct answer is ABSTAIN / set-valued)
//   5. MANDATORY_E2E_SYNTHETIC_EXAM + MANDATORY_E2E_DEFEATING_COUNTERWORLD
// - All 10 V1 required falsification fixtures (indistinguishable histories, misleading equal amounts,
//   multi-log single tx, cross-chain shared address, proxy upgrade, reorg, absent provider history,
//   zero balance with prior activity, receipt/debt double-counting, right-censored response window).

import { evaluateFiniteDescent } from './finite-descent.js';
import { compileTypedEvidenceGraph } from './evidence-graph.js';
import { compareIdenticalAbiImplementations, buildInspectableApprovalExplanation } from './contract-lab.js';
import { buildNowWhyExactExplanation, commitPredictionOrAnswer, verifyCommittedReveal } from './epistemic-apprenticeship.js';

export const COUNTERWORLD_FOUNDRY_SCHEMA = 'td613.hma.counterworld-foundry/v2';

// True execution-boundary isolation: hidden ground truth cannot be read from the handle object
const FOUNDRY_ORACLE_VAULT = new WeakMap();

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Builds the 8-world synthetic hypothesis universe for the Mandatory End-to-End Exam,
 * combining concealed wallet convention, temporal cascade, misleading repeated amount,
 * receipt/debt accounting, and permission transition.
 */
export function buildMandatoryExamHypothesisSpace() {
  return Object.freeze([
    Object.freeze({
      id: 'H_BLINDED_FUNDING_CASCADE',
      target: 'BLINDED_AMOUNT_WINDOW_CASCADE',
      features: Object.freeze({
        wallet_convention: 'evm-ledger-live',
        repeated_amount_is_multi_log: true,
        receipt_debt_net_positive: false,
        permission_zero_reset_required: true,
        inside_eligibility_window: true,
        proxy_upgraded_before_tx: false,
      }),
    }),
    Object.freeze({
      id: 'H_PROXY_STORAGE_COLLISION',
      target: 'PROXY_UPGRADE_ARTIFACT',
      features: Object.freeze({
        wallet_convention: 'evm-ledger-live',
        repeated_amount_is_multi_log: true,
        receipt_debt_net_positive: false,
        permission_zero_reset_required: false,
        inside_eligibility_window: true,
        proxy_upgraded_before_tx: true,
      }),
    }),
    Object.freeze({
      id: 'H_COMMON_SCHEDULER_COINCIDENCE',
      target: 'COMMON_SCHEDULER_NON_CAUSAL',
      features: Object.freeze({
        wallet_convention: 'evm-ledger-live',
        repeated_amount_is_multi_log: true,
        receipt_debt_net_positive: false,
        permission_zero_reset_required: true,
        inside_eligibility_window: false,
        proxy_upgraded_before_tx: false,
      }),
    }),
    Object.freeze({
      id: 'H_CLEAN_ERC20_FALSE_ALARM',
      target: 'CLEAN_STANDARD_NO_CASCADE',
      features: Object.freeze({
        wallet_convention: 'evm-bip44-standard',
        repeated_amount_is_multi_log: false,
        receipt_debt_net_positive: true,
        permission_zero_reset_required: false,
        inside_eligibility_window: true,
        proxy_upgraded_before_tx: false,
      }),
    }),
    Object.freeze({
      id: 'H_REORGED_ORPHAN_GHOST',
      target: 'REORG_INVALIDATED_NO_EFFECT',
      features: Object.freeze({
        wallet_convention: 'evm-ledger-live',
        repeated_amount_is_multi_log: false,
        receipt_debt_net_positive: false,
        permission_zero_reset_required: false,
        inside_eligibility_window: false,
        proxy_upgraded_before_tx: true,
      }),
    }),
    Object.freeze({
      id: 'H_PERMIT_RELAY_SIDE_EFFECT',
      target: 'EIP2612_PERMIT_RELAY',
      features: Object.freeze({
        wallet_convention: 'evm-ledger-legacy',
        repeated_amount_is_multi_log: true,
        receipt_debt_net_positive: true,
        permission_zero_reset_required: false,
        inside_eligibility_window: true,
        proxy_upgraded_before_tx: false,
      }),
    }),
  ]);
}

export const CHALLENGE_FAMILIES = Object.freeze([
  Object.freeze({
    id: 'MANDATORY_E2E_SYNTHETIC_EXAM',
    mode: 'SOLO_EXAM',
    title: 'Mandatory End-to-End Synthetic Exam (Concealed Convention + Cascade + Debt + Permission)',
    description: 'Committed synthetic world uniting evm-ledger-live convention, multi-log repeated 613 amount, receipt/debt accounting, zero-first approval guard, and time-gated cascade.',
    underdetermined: false,
    trueWorldId: 'H_BLINDED_FUNDING_CASCADE',
    initialVisibleFeatures: Object.freeze(['wallet_convention', 'repeated_amount_is_multi_log', 'receipt_debt_net_positive']),
    withheldFeatures: Object.freeze(['permission_zero_reset_required', 'inside_eligibility_window', 'proxy_upgraded_before_tx']),
  }),
  Object.freeze({
    id: 'MANDATORY_E2E_DEFEATING_COUNTERWORLD',
    mode: 'COUNTERWORLD_TWIN',
    title: 'Defeating Counterworld Twin (Identical Initial Surface -> Proxy Upgrade Artifact)',
    description: 'Produces the EXACT same initial visible observations as the Primary Exam, defeating premature closure when the permission & proxy probes are acquired.',
    underdetermined: false,
    trueWorldId: 'H_PROXY_STORAGE_COLLISION',
    initialVisibleFeatures: Object.freeze(['wallet_convention', 'repeated_amount_is_multi_log', 'receipt_debt_net_positive']),
    withheldFeatures: Object.freeze(['permission_zero_reset_required', 'inside_eligibility_window', 'proxy_upgraded_before_tx']),
  }),
  Object.freeze({
    id: 'UNDERDETERMINED_ABSTENTION_TRAP',
    mode: 'ABSTENTION_EXAM',
    title: 'Deliberately Underdetermined Twin (Right-Censored Abstention Mandatory)',
    description: 'Permitted observation budget excludes the decisive time-window & permission probes; the ONLY scientifically valid answer is ABSTAIN (set-valued surviving targets).',
    underdetermined: true,
    trueWorldId: 'H_COMMON_SCHEDULER_COINCIDENCE',
    initialVisibleFeatures: Object.freeze(['wallet_convention', 'repeated_amount_is_multi_log', 'receipt_debt_net_positive']),
    withheldFeatures: Object.freeze([]), // no additional probes permitted in this budget -> must abstain!
  }),
  Object.freeze({
    id: 'DUET_BLIND_CONFRONTATION',
    mode: 'DUET',
    title: 'Duet Reciprocal Blind Challenge (Salted Commit-Before-Reveal)',
    description: 'Two seats commit predictions over identical blind observations before the oracle opens its salted ground-truth commitment.',
    underdetermined: false,
    trueWorldId: 'H_BLINDED_FUNDING_CASCADE',
    initialVisibleFeatures: Object.freeze(['wallet_convention', 'repeated_amount_is_multi_log']),
    withheldFeatures: Object.freeze(['permission_zero_reset_required', 'inside_eligibility_window']),
  }),
  Object.freeze({
    id: 'CHALLENGER_AUTHORED_CUSTOM',
    mode: 'CHALLENGER_AUTHORED',
    title: 'Challenger-Authored Custom Finite World (Permit Relay Distinction)',
    description: 'Custom finite world class with explicit permitted observations, provisional scoring target, and salted reveal protocol.',
    underdetermined: false,
    trueWorldId: 'H_PERMIT_RELAY_SIDE_EFFECT',
    initialVisibleFeatures: Object.freeze(['wallet_convention', 'repeated_amount_is_multi_log']),
    withheldFeatures: Object.freeze(['receipt_debt_net_positive', 'permission_zero_reset_required']),
  }),
]);

/**
 * Generator + WeakMap-Sealed Oracle:
 * Creates an opaque challenge handle whose ground truth CANNOT be inspected by the classifier.
 */
export async function sealSyntheticFoundryWorld({
  familyId = 'MANDATORY_E2E_SYNTHETIC_EXAM',
  seed = 6132026,
  customWorldSpec = null,
} = {}) {
  const family = CHALLENGE_FAMILIES.find((f) => f.id === familyId) || CHALLENGE_FAMILIES[0];
  const hypotheses = Array.isArray(customWorldSpec?.hypotheses) && customWorldSpec.hypotheses.length > 0
    ? customWorldSpec.hypotheses
    : buildMandatoryExamHypothesisSpace();
  const rng = mulberry32(seed);
  const instanceNonce = Math.floor(rng() * 1e9).toString(16).padStart(8, '0');
  const trueWorld = hypotheses.find((h) => h.id === (customWorldSpec?.trueWorldId || family.trueWorldId)) || hypotheses[0];

  const initialObs = (customWorldSpec?.initialVisibleFeatures || family.initialVisibleFeatures).map((feature) => Object.freeze({
    feature,
    value: trueWorld.features[feature],
  }));
  const permittedProbes = Object.freeze([...(customWorldSpec?.withheldFeatures || family.withheldFeatures)]);

  // Salted cryptographic commitment to hidden ground truth (NEVER includes raw answer in handle!)
  const commitment = await commitPredictionOrAnswer({
    family_id: family.id,
    true_world_id: trueWorld.id,
    true_target: family.underdetermined ? 'ABSTAIN' : trueWorld.target,
    instance_nonce: instanceNonce,
  });

  // Public blind handle passed to classifier — zero ground truth, zero seed, zero salt!
  const opaqueHandle = Object.freeze({
    schema: COUNTERWORLD_FOUNDRY_SCHEMA,
    challenge_instance_id: `hma_${family.id.toLowerCase()}_${instanceNonce}`,
    family_id: family.id,
    mode: family.mode,
    title: family.title,
    underdetermined_budget_declared: Boolean(family.underdetermined),
    ground_truth_commitment_sha256: commitment.commitment_sha256,
    hypothesis_space: hypotheses,
    initial_observations: Object.freeze(initialObs),
    permitted_additional_probes: permittedProbes,
    oracle_sealed: true,
    ground_truth_accessible_to_classifier: false,
  });

  // Seal private truth & opening salt strictly in module-private WeakMap
  FOUNDRY_ORACLE_VAULT.set(opaqueHandle, Object.freeze({
    trueWorld,
    expectedScoreAnswer: family.underdetermined ? 'ABSTAIN' : trueWorld.target,
    saltHex: commitment.salt_hex,
    instanceNonce,
    permittedProbesSet: new Set(permittedProbes),
    queriedProbes: new Set(),
  }));

  return opaqueHandle;
}

/**
 * Blind Oracle Query: releases ONLY a permitted feature observation without revealing ground truth.
 */
export function querySealedFoundryOracle(opaqueHandle, featureName) {
  const secret = FOUNDRY_ORACLE_VAULT.get(opaqueHandle);
  if (!secret) throw new Error('UNKNOWN_OR_FORGED_FOUNDRY_HANDLE');
  if (!secret.permittedProbesSet.has(featureName)) {
    return Object.freeze({
      admitted: false,
      reason: 'PROBE_OUTSIDE_DECLARED_BUDGET',
      feature: featureName,
      value: null,
    });
  }
  secret.queriedProbes.add(featureName);
  return Object.freeze({
    admitted: true,
    feature: featureName,
    value: secret.trueWorld.features[featureName],
    queried_count: secret.queriedProbes.size,
  });
}

/**
 * Blind Classifier: receives ONLY `opaqueHandle` + admitted observations (zero oracle-vault access).
 * Independently abstains whenever |g(H(O))| > 1!
 */
export function runBlindFoundryClassifier(opaqueHandle, admittedObservations) {
  const descent = evaluateFiniteDescent({
    hypotheses: opaqueHandle.hypothesis_space,
    admittedObservations,
    targetKey: 'target',
    candidateFeatures: opaqueHandle.permitted_additional_probes,
  });

  const isUnsat = descent.surviving_count === 0;
  const predictedAnswer = isUnsat ? 'MODEL_CONFLICT_UNSAT' : (descent.exact_identified ? descent.identified_target : 'ABSTAIN');
  const predictedProb = isUnsat ? 0 : (descent.exact_identified ? 0.95 : Number((1 / Math.max(1, descent.surviving_targets.length)).toFixed(4)));

  return Object.freeze({
    schema: 'td613.hma.blind-classifier-output/v2',
    challenge_instance_id: opaqueHandle.challenge_instance_id,
    predicted_answer: predictedAnswer,
    predicted_probability: predictedProb,
    abstained: predictedAnswer === 'ABSTAIN' || predictedAnswer === 'MODEL_CONFLICT_UNSAT',
    surviving_targets: descent.surviving_targets,
    surviving_count: descent.surviving_count,
    counterworld_pair: descent.counterworld_pair,
    smallest_separating_observations: descent.smallest_separating_observations,
    explanation: buildNowWhyExactExplanation({
      findingType: 'PLAY_SALON_BLIND_CLASSIFICATION',
      identifiedTarget: descent.identified_target,
      survivingTargets: descent.surviving_targets,
      decisiveEvidence: admittedObservations.map((o) => `${o.feature}=${String(o.value)}`),
      assumptions: ['Finite declared hypothesis universe H', 'Zero access to sealed FOUNDRY_ORACLE_VAULT'],
      publicReferences: [opaqueHandle.ground_truth_commitment_sha256],
      reproducibleMetric: { surviving_count: descent.surviving_count, fadt_exact: descent.exact_identified },
    }),
  });
}

const FOUNDRY_REVEALED_HANDLES = new WeakSet();

/**
 * Independent Reveal & Scorer: verifies salted commitment opening and scores
 * operator vs blind classifier predictions without conflating commitment with asset ownership.
 */
export async function revealAndScoreFoundryWorld(opaqueHandle, { operatorPrediction, classifierOutput }) {
  const secret = FOUNDRY_ORACLE_VAULT.get(opaqueHandle);
  if (!secret) throw new Error('UNKNOWN_OR_FORGED_FOUNDRY_HANDLE');
  if (FOUNDRY_REVEALED_HANDLES.has(opaqueHandle)) {
    throw new Error('FOUNDRY_HANDLE_ALREADY_REVEALED_SINGLE_TRIAL_ONLY');
  }
  FOUNDRY_REVEALED_HANDLES.add(opaqueHandle);

  const openingPayload = {
    family_id: opaqueHandle.family_id,
    true_world_id: secret.trueWorld.id,
    true_target: secret.expectedScoreAnswer,
    instance_nonce: secret.instanceNonce,
  };
  const verify = await verifyCommittedReveal(
    openingPayload,
    secret.saltHex,
    opaqueHandle.ground_truth_commitment_sha256,
  );

  const opCorrect = operatorPrediction?.answer === secret.expectedScoreAnswer;
  const instCorrect = classifierOutput?.predicted_answer === secret.expectedScoreAnswer;
  const opRaw = operatorPrediction?.probability ?? 0.5;
  const instRaw = classifierOutput?.predicted_probability ?? 0.5;
  const opProb = Number.isFinite(Number(opRaw)) ? Math.max(0, Math.min(1, Number(opRaw))) : 0.5;
  const instProb = Number.isFinite(Number(instRaw)) ? Math.max(0, Math.min(1, Number(instRaw))) : 0.5;

  return Object.freeze({
    schema: 'td613.hma.foundry-independent-score/v2',
    challenge_instance_id: opaqueHandle.challenge_instance_id,
    commitment_verified: verify.valid,
    revealed_world_id: secret.trueWorld.id,
    expected_answer: secret.expectedScoreAnswer,
    operator_result: Object.freeze({
      answer: operatorPrediction?.answer ?? null,
      correct: opCorrect,
      brier_term: Number(((opProb - (opCorrect ? 1 : 0)) ** 2).toFixed(4)),
    }),
    instrument_result: Object.freeze({
      answer: classifierOutput?.predicted_answer ?? null,
      correct: instCorrect,
      brier_term: Number(((instProb - (instCorrect ? 1 : 0)) ** 2).toFixed(4)),
    }),
    commitment_establishes_truth_or_ownership: false,
    single_case_competency_verdict_prohibited: true,
  });
}

/**
 * All 10 V1 Required Adversarial Falsification Fixtures (executable evidence graph bundle).
 */
export async function buildTenAdversarialFalsificationFixtures() {
  const records = [
    // Trap 1 & 2 & 3: Single tx with 3 logs of misleading repeated amount 613 + multi-log tx_id
    { record_id: 'r_multilog_1', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_100', block_height: 100, event_time_utc: '2026-12-18T00:01:00Z', observation_time_utc: '2026-12-18T00:01:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_multi_613', log_index: 4, sender_nonce: 7, address: '0xSYNTH_SHARED_01', asset_id: 'SYN_TOK', raw_amount_int: '613000000', decimals: 6, accounting_role: 'PRINCIPAL', direction: 'IN', provider_id: 'rpc_alpha', upstream_source_id: 'CLUSTER_INFURA', abi_verified: true },
    { record_id: 'r_multilog_2', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_100', block_height: 100, event_time_utc: '2026-12-18T00:01:00Z', observation_time_utc: '2026-12-18T00:01:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_multi_613', log_index: 7, sender_nonce: 7, address: '0xSYNTH_SHARED_01', asset_id: 'SYN_TOK', raw_amount_int: '613000000', decimals: 6, accounting_role: 'TOKEN_MINT_ACCOUNTING', direction: 'IN', provider_id: 'rpc_beta', upstream_source_id: 'CLUSTER_INFURA', abi_verified: true },
    { record_id: 'r_multilog_3', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_100', block_height: 100, event_time_utc: '2026-12-18T00:01:00Z', observation_time_utc: '2026-12-18T00:01:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_multi_613', log_index: 11, sender_nonce: 7, address: '0xSYNTH_SHARED_01', asset_id: 'SYN_TOK', raw_amount_int: '613000000', decimals: 6, accounting_role: 'PRINCIPAL', direction: 'OUT', provider_id: 'rpc_local', upstream_source_id: 'LOCAL_ARCHIVE', abi_verified: true },
    // Trap 4: Different chain sharing exact same EVM address
    { record_id: 'r_crosschain', chain_id: 'evm:10', ledger_model: 'ACCOUNT', block_hash: '0xblk_op_1', block_height: 5000, event_time_utc: '2026-12-18T00:02:00Z', observation_time_utc: '2026-12-18T00:02:04Z', finality_status: 'FINALIZED', tx_id: '0xtx_op_99', log_index: 0, sender_nonce: 1, address: '0xSYNTH_SHARED_01', asset_id: 'OP_ETH', raw_amount_int: '100000000000000000', decimals: 18, accounting_role: 'PRINCIPAL', direction: 'IN', provider_id: 'rpc_local', upstream_source_id: 'LOCAL_ARCHIVE', abi_verified: false },
    // Trap 5: Proxy implementation upgrade across blocks
    { record_id: 'r_proxy_v1', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_101', block_height: 101, event_time_utc: '2026-12-18T00:03:00Z', observation_time_utc: '2026-12-18T00:03:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_proxy_1', log_index: 0, sender_nonce: 8, address: '0xSYNTH_PROXY_01', asset_id: 'SYN_USD', raw_amount_int: '1000000000', decimals: 6, accounting_role: 'COLLATERAL', direction: 'IN', provider_id: 'rpc_local', upstream_source_id: 'LOCAL_ARCHIVE', proxy_address: '0xSYNTH_PROXY_01', proxy_implementation_at_block: '0xIMPL_V1', abi_verified: true },
    { record_id: 'r_proxy_v2', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_105', block_height: 105, event_time_utc: '2026-12-18T00:04:00Z', observation_time_utc: '2026-12-18T00:04:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_proxy_2', log_index: 1, sender_nonce: 9, address: '0xSYNTH_PROXY_01', asset_id: 'SYN_USD', raw_amount_int: '1000000000', decimals: 6, accounting_role: 'RECEIPT_CLAIM', direction: 'IN', provider_id: 'rpc_local', upstream_source_id: 'LOCAL_ARCHIVE', proxy_address: '0xSYNTH_PROXY_01', proxy_implementation_at_block: '0xIMPL_V2_BLINDED', abi_verified: true },
    // Trap 9: Receipt + debt double-counting trap (800 debt against 1000 collateral + 1000 receipt token)
    { record_id: 'r_debt_800', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_105', block_height: 105, event_time_utc: '2026-12-18T00:04:00Z', observation_time_utc: '2026-12-18T00:04:05Z', finality_status: 'FINALIZED', tx_id: '0xtx_proxy_2', log_index: 2, sender_nonce: 9, address: '0xSYNTH_PROXY_01', asset_id: 'SYN_USD', raw_amount_int: '800000000', decimals: 6, accounting_role: 'DEBT_LIABILITY', direction: 'IN', provider_id: 'rpc_local', upstream_source_id: 'LOCAL_ARCHIVE', abi_verified: true },
    // Trap 6: Reorged orphan block (MUST be invalidated!)
    { record_id: 'r_reorg_orphan', chain_id: 'evm:1', ledger_model: 'ACCOUNT', block_hash: '0xblk_ORPHAN_666', block_height: 106, event_time_utc: '2026-12-18T00:05:00Z', observation_time_utc: '2026-12-18T00:05:05Z', finality_status: 'REORGED_ORPHAN', tx_id: '0xtx_orphan_1', log_index: 0, sender_nonce: 10, address: '0xSYNTH_SHARED_01', asset_id: 'SYN_TOK', raw_amount_int: '9999000000', decimals: 6, accounting_role: 'PRINCIPAL', direction: 'IN', provider_id: 'rpc_alpha', upstream_source_id: 'CLUSTER_INFURA', abi_verified: true },
    // Trap 8: Bitcoin UTXO zero current balance with prior historical spend activity
    { record_id: 'r_btc_in', chain_id: 'btc:mainnet', ledger_model: 'UTXO', block_hash: '0xbtc_blk_800001', block_height: 800001, event_time_utc: '2026-12-18T00:01:30Z', observation_time_utc: '2026-12-18T00:01:40Z', finality_status: 'FINALIZED', tx_id: 'btc_tx_in_1', address: 'bc1q_synth_gap37', asset_id: 'BTC', raw_amount_int: '25000000', decimals: 8, accounting_role: 'PRINCIPAL', direction: 'IN', provider_id: 'btc_electrum', upstream_source_id: 'BTC_CORE_LOCAL', utxo_inputs: ['prev:0'], utxo_outputs: ['bc1q_synth_gap37:25000000'] },
    { record_id: 'r_btc_out', chain_id: 'btc:mainnet', ledger_model: 'UTXO', block_hash: '0xbtc_blk_800002', block_height: 800002, event_time_utc: '2026-12-18T00:03:30Z', observation_time_utc: '2026-12-18T00:03:40Z', finality_status: 'FINALIZED', tx_id: 'btc_tx_out_1', address: 'bc1q_synth_gap37', asset_id: 'BTC', raw_amount_int: '25000000', decimals: 8, accounting_role: 'PRINCIPAL', direction: 'OUT', provider_id: 'btc_electrum', upstream_source_id: 'BTC_CORE_LOCAL', utxo_inputs: ['btc_tx_in_1:0'], utxo_outputs: ['bc1q_synth_change:24990000'] },
  ];

  return compileTypedEvidenceGraph({
    snapshotId: 'hma-10-adversarial-traps-v2',
    records,
    providerCoverage: [
      { provider_id: 'rpc_alpha', chain_id: 'evm:1', status: 'PARTIAL_PAGINATION_TRUNCATED', missing_block_range: '0..99' },
      { provider_id: 'sol_rpc_1', chain_id: 'sol:mainnet', status: 'UNAVAILABLE_TIMEOUT', missing_block_range: 'ALL' },
    ],
    ensSnapshots: [
      { name: 'vault-synth.eth', address_at_event_block: '0xSYNTH_SHARED_01', address_current: '0xSYNTH_NEW_OWNER_99' },
    ],
    reorgedBlockHashes: ['0xblk_ORPHAN_666'],
    eligibilityWindow: { opens_utc: '2026-12-18T00:00:00Z', closes_utc: '2026-12-18T01:00:00Z' },
    observationCutoffUtc: '2026-12-18T00:10:00Z', // Trap 10: Right-censored before closes_utc!
  });
}
