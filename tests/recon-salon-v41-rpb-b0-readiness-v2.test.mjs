import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
  SLIP0044_COIN_REGISTRY,
  WALLET_PLATFORM_INTEROP_MATRIX,
  analyzeDerivationDifferentialDistinguishability,
  buildAndSignBtcP2wpkhTransaction,
  buildAndSignSolanaSystemTransfer,
  classifySecretIngressPayload,
  encodeWifPrivateKey,
  expandBip39FourCharPrefixes,
  inspectEip712TypedDataRisk,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  KNOWN_EVM_SELECTORS,
  analyzeEvmBytecodeStatic,
  analyzeFundsFlowTopologyAndChokepoints,
  analyzeTimeDependentContractAndPendingTx,
  auditRpcQuorumProvenance,
  broadcastSignedBtcTransactionLive,
  classifyTransferAutomationSurface,
  decodeEvmCalldataAbi,
  detectEnsHomoglyphSpoof,
  evaluateFlightFundingAndSinkReadiness,
  inspectEnsNameLive,
  inspectEnsReverseLive,
  pollBtcTransactionStatusLive,
  pollEvmBroadcastReceiptLive,
  pollSolanaSignatureStatusLive,
  simulateEvmTransactionLive,
  verifyRpcChainIdMatch,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { HOUSE_OF_MANY_ADDRESSES_ANNEX } from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';
import {
  verifyRpbB0Precommitment,
  verifyTwoRunBlindRecoveryParity,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { launchIsolatedBoundary } from '../native/house-secret-boundary/launcher.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SYNTH_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('RPB-B-0.I & XVI (4WM): Zero-echo ingress classifier, BOM/NFKD strip, BIP-39 4-char prefix decoder, WIF & SLIP-0039 refusal', () => {
  // 1. 4-char compact prefix expansion ("aban aban ... abou") -> exact BIP-39 recovery
  const compact4 = 'aban aban aban aban aban aban aban aban aban aban aban abou';
  const exp = expandBip39FourCharPrefixes(`\uFEFF  ${compact4}  `);
  assert.equal(exp.ok, true);
  assert.equal(exp.used_prefix_expansion, true);
  assert.equal(exp.expanded_word_count, 12);
  assert.equal(exp.expanded_mnemonic, SYNTH_MNEMONIC);

  // Ambiguous <4-char prefix fails closed without echoing
  const ambig = expandBip39FourCharPrefixes('ab ab ab ab ab ab ab ab ab ab ab abou');
  assert.equal(ambig.ok, false);
  assert.equal(ambig.error_code, 'AMBIGUOUS_SHORT_PREFIX');

  // 2. Zero-echo ingress classification across BIP-39, 4-char prefix, WIF, 64-hex, SLIP-0039
  const cMn = classifySecretIngressPayload(`\uFEFF${SYNTH_MNEMONIC}\n`);
  assert.equal(cMn.kind, 'MNEMONIC_BIP39');
  assert.equal(cMn.had_utf8_bom, true);
  assert.equal(cMn.admissible, true);
  assert.equal(JSON.stringify(cMn).includes('abandon'), false);

  const c4 = classifySecretIngressPayload(compact4);
  assert.equal(c4.kind, 'MNEMONIC_BIP39_4CHAR_PREFIX');
  assert.equal(c4.admissible, true);
  assert.equal(JSON.stringify(c4).includes('aban'), false);

  const keyOne = Buffer.alloc(32, 0);
  keyOne[31] = 1;
  const wifComp = encodeWifPrivateKey(keyOne, { compressed: true, testnet: false });
  const cWif = classifySecretIngressPayload(wifComp);
  assert.equal(cWif.kind, 'BITCOIN_WIF_COMPRESSED');
  assert.equal(cWif.admissible, true);
  assert.equal(JSON.stringify(cWif).includes(wifComp), false);

  const cHex = classifySecretIngressPayload(`0x${'00'.repeat(31)}01`);
  assert.equal(cHex.kind, 'RAW_HEX_32B');
  assert.equal(cHex.admissible, true);

  // 20-word SLIP-0039 Shamir Backup share -> deterministically classified as unsupported (not BIP-39)
  const slip39Fake = 'academic acid acne acrobat activity adjustable admiral admit airline album alcohol aldo alex algebra alibi alimony almanac almighty aloha alphabet';
  const cSlip = classifySecretIngressPayload(slip39Fake);
  assert.equal(cSlip.kind, 'SLIP0039_SHAMIR_UNSUPPORTED');
  assert.equal(cSlip.admissible, false);
});

test('RPB-B-0.XV: Multi-address & multi-private-key differential distinguishability across MetaMask/Zerion, Coinbase, Phantom, Exodus & SLIP-0044', () => {
  assert.ok(SLIP0044_COIN_REGISTRY.length >= 12);
  assert.ok(WALLET_PLATFORM_INTEROP_MATRIX.some((p) => p.platform === 'MetaMask' && p.entrant_alias === 'Metamax'));
  assert.ok(WALLET_PLATFORM_INTEROP_MATRIX.some((p) => p.platform === 'Coinbase Wallet'));
  assert.ok(WALLET_PLATFORM_INTEROP_MATRIX.some((p) => p.platform === 'Phantom'));
  assert.ok(WALLET_PLATFORM_INTEROP_MATRIX.some((p) => p.platform === 'Zerion'));
  assert.ok(WALLET_PLATFORM_INTEROP_MATRIX.some((p) => p.platform === 'Exodus'));

  const diff = analyzeDerivationDifferentialDistinguishability({
    mnemonic: SYNTH_MNEMONIC,
    indices: [0, 1],
    profileIds: FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
  });
  assert.equal(diff.zero_private_key_material_returned, true);
  // MetaMask (evm-bip44-standard) & Ledger Live collide at index 0 with the SAME key, diverge at index 1!
  const evmIndex0Collision = diff.address_collision_classes.find(
    (c) => c.family === 'EVM' && c.colliding_profiles.some((p) => p.profile_id === 'evm-bip44-standard')
      && c.colliding_profiles.some((p) => p.profile_id === 'evm-ledger-live'),
  );
  assert.ok(evmIndex0Collision);
  assert.equal(evmIndex0Collision.same_private_key, true);

  // Phantom (sol-slip0010-standard) vs Coinbase (sol-slip0010-coinbase) vs Trust (sol-slip0010-trust) vs Sollet are distinct at index 0
  const sol0 = diff.records.filter((r) => r.family === 'SOL' && r.index === 0);
  const phantom0 = sol0.find((r) => r.profile_id === 'sol-slip0010-standard');
  const coinbase0 = sol0.find((r) => r.profile_id === 'sol-slip0010-coinbase');
  const trust0 = sol0.find((r) => r.profile_id === 'sol-slip0010-trust');
  assert.ok(phantom0 && coinbase0 && trust0);
  assert.notEqual(phantom0.address, coinbase0.address);
  assert.notEqual(phantom0.private_key_equivalence_fingerprint, coinbase0.private_key_equivalence_fingerprint);
  assert.notEqual(phantom0.private_key_equivalence_fingerprint, trust0.private_key_equivalence_fingerprint);
  assert.ok(diff.distinct_private_keys >= 20);
});

test('RPB-B-0.II: Bitcoin BIP-141/143 P2WPKH tx builder + Esplora broadcast/status & Solana SystemProgram wire transfer builder + status', async () => {
  const keyOne = Buffer.alloc(32, 0);
  keyOne[31] = 1;
  // 1. BTC P2WPKH exact SegWit v0 tx build & self-verified low-S witness
  const btcTx = buildAndSignBtcP2wpkhTransaction({
    version: 2,
    locktime: 850000,
    inputs: [{ txidHex: '11'.repeat(32), vout: 0, valueSats: 100000n, sequence: 0xfffffffd }],
    outputs: [{ valueSats: 98000n, scriptPubKeyHex: '0014751e76e8199196d454941c45d1b3a323f1433bd6' }],
    privateKeyByInputIndex: [keyOne],
  });
  assert.equal(btcTx.rbf_signaled, true);
  assert.equal(btcTx.locktime, 850000);
  assert.equal(btcTx.fee_sats, '2000');
  assert.equal(btcTx.txid.length, 64);
  assert.notEqual(btcTx.txid, btcTx.wtxid); // SegWit witness changes wtxid vs txid
  assert.equal(btcTx.witnesses[0].self_verified, true);
  assert.equal(btcTx.witnesses[0].low_s_canonical, true);

  // Esplora broadcast & status poll
  const btcFetch = async (url, init) => {
    if (url.endsWith('/tx') && init.method === 'POST') {
      return { ok: true, status: 200, text: async () => btcTx.txid };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ confirmed: true, block_height: 850001, block_hash: 'aa'.repeat(32), block_time: 1766000000 }),
    };
  };
  const btcBc = await broadcastSignedBtcTransactionLive({ esploraUrl: 'https://blockstream.info/testnet/api', rawTxHex: btcTx.raw_tx_hex, fetchImpl: btcFetch });
  assert.equal(btcBc.broadcast_accepted, true);
  assert.equal(btcBc.txid, btcTx.txid);
  const btcSt = await pollBtcTransactionStatusLive({ esploraUrl: 'https://blockstream.info/testnet/api', txid: btcTx.txid, fetchImpl: btcFetch });
  assert.equal(btcSt.state, 'MINED_CONFIRMED');
  assert.equal(btcSt.receipt_refresh_re_broadcast_permitted, false);

  // Standalone engine enforces explicit operator_confirmed_broadcast === true for BTC broadcast
  const eng = createStandaloneEngine({ fetchImpl: btcFetch });
  const deniedBtc = await eng.handle('POST', '/local-api/btc/broadcast', { raw_tx_hex: btcTx.raw_tx_hex, operator_confirmed_broadcast: false });
  assert.equal(deniedBtc.status, 400);
  assert.equal(deniedBtc.json.error_code, 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');

  // 2. Solana SystemProgram Transfer wire builder + Ed25519 self-verify + status poll
  const solSeed = Buffer.alloc(32, 7);
  const solTx = buildAndSignSolanaSystemTransfer({
    fromSeed32: solSeed,
    toAddressBase58: '11111111111111111111111111111111',
    lamports: 5000n,
    recentBlockhashBase58: '11111111111111111111111111111111',
  });
  assert.equal(solTx.ed25519_self_verified, true);
  assert.ok(Buffer.from(solTx.signed_transaction_base64, 'base64').length > 120);

  const solFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: [{ slot: 299000123, confirmations: null, confirmationStatus: 'finalized', err: null }] } }),
  });
  const solSt = await pollSolanaSignatureStatusLive({ rpcUrl: 'https://api.devnet.solana.com', signature: solTx.signature_base58, fetchImpl: solFetch });
  assert.equal(solSt.state, 'FINALIZED');
  assert.equal(solSt.receipt_refresh_re_broadcast_permitted, false);
});

test('RPB-B-0.III, IV, V, VI, X, XI & XXI: EIP-712 risk, mempool-vs-dropped poll, virtual state-override, chainId guard, NC-3 quorum & funding readiness', async () => {
  // 1. EIP-712 risk audit
  const riskyPermit = inspectEip712TypedDataRisk({
    domain: { name: 'Token' }, // missing chainId & verifyingContract!
    primaryType: 'Permit',
    message: { spender: '0x000000000000000000000000000000000000dead', value: ((1n << 256n) - 1n).toString(), deadline: '1000' },
  }, { nowUnixSec: 1766000000 });
  assert.equal(riskyPermit.classified_pattern, 'EIP2612_PERMIT');
  assert.equal(riskyPermit.high_risk, true);
  assert.ok(riskyPermit.risk_flags.includes('MISSING_DOMAIN_CHAIN_ID_CROSS_CHAIN_REPLAY_RISK'));
  assert.ok(riskyPermit.risk_flags.includes('UNLIMITED_MAX_ALLOWANCE_PERMIT'));
  assert.ok(riskyPermit.risk_flags.includes('DEADLINE_ALREADY_EXPIRED'));

  // 2. Mempool-seen vs dropped vs reorged receipt polling
  const txHash = `0x${'ab'.repeat(32)}`;
  const mempoolSeen = await pollEvmBroadcastReceiptLive({
    rpcUrl: 'https://rpc.example.test',
    txHash,
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_getTransactionReceipt') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: null }) };
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { hash: txHash, nonce: '0x5', blockNumber: null, maxFeePerGas: '0x3b9aca00' } }) };
    },
  });
  assert.equal(mempoolSeen.state, 'SUBMITTED_PENDING');
  assert.equal(mempoolSeen.mempool_disposition, 'MEMPOOL_SEEN_PENDING');

  const droppedPoll = await pollEvmBroadcastReceiptLive({
    rpcUrl: 'https://rpc.example.test',
    txHash,
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: null }) }),
  });
  assert.equal(droppedPoll.mempool_disposition, 'DROPPED_OR_UNKNOWN_PENDING');

  // 3. Virtual state-override eth_call + EIP-1559 safe schedule + pending nonce gap + chainId mismatch
  let sawStateOverrideArg = false;
  const simRes = await simulateEvmTransactionLive({
    rpcUrl: 'https://sepolia.example.test',
    from: '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
    to: '0x000000000000000000000000000000000000dead',
    data: '0x',
    expectedChainId: 1, // mismatched against Sepolia 11155111!
    stateOverrides: { '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf': { balance: '0xde0b6b3a7640000' } },
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ result: '0xaa36a7' }) };
      if (req.method === 'eth_getTransactionCount') return { ok: true, status: 200, json: async () => ({ result: req.params[1] === 'pending' ? '0x7' : '0x5' }) };
      if (req.method === 'eth_gasPrice') return { ok: true, status: 200, json: async () => ({ result: '0x3b9aca00' }) };
      if (req.method === 'eth_getBlockByNumber') return { ok: true, status: 200, json: async () => ({ result: { baseFeePerGas: '0x77359400' } }) };
      if (req.method === 'eth_maxPriorityFeePerGas') return { ok: true, status: 200, json: async () => ({ result: '0x3b9aca00' }) };
      if (req.method === 'eth_call') {
        if (req.params.length === 3 && req.params[2]) sawStateOverrideArg = true;
        return { ok: true, status: 200, json: async () => ({ result: '0x01' }) };
      }
      return { ok: true, status: 200, json: async () => ({ result: '0x5208' }) };
    },
  });
  assert.equal(sawStateOverrideArg, true);
  assert.equal(simRes.connection_plane, 'VIRTUAL_STATE_OVERRIDE_CALL');
  assert.equal(simRes.chain_id_mismatch, true);
  assert.equal(simRes.pending_nonce_gap, 2);
  assert.equal(simRes.eip1559_safe_schedule.max_fee_per_gas_wei, '5000000000'); // 2 * 2 gwei + 1 gwei = 5 gwei

  // 4. Chain-ID guard + NC-3 Quorum Provenance Audit (aliased endpoints vs independent roots)
  const cidCheck = await verifyRpcChainIdMatch({
    rpcUrl: 'https://sepolia.example.test',
    expectedChainId: 1,
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ result: '0xaa36a7' }) }),
  });
  assert.equal(cidCheck.matched, false);
  assert.equal(cidCheck.error_code, 'CHAIN_ID_MISMATCH_BEFORE_SIGN');

  const aliasedQuorum = await auditRpcQuorumProvenance({
    rpcUrls: ['https://a.sharedrpc.io', 'https://b.sharedrpc.io', 'https://c.independent.org'],
    expectedChainId: 11155111,
    maxByzantineFaultsT: 1,
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init.body);
      return { ok: true, status: 200, json: async () => ({ result: req.method === 'eth_chainId' ? '0xaa36a7' : '0x100' }) };
    },
  });
  assert.equal(aliasedQuorum.healthy_m, 3);
  assert.equal(aliasedQuorum.shared_upstream_alias_count_c_shared, 1);
  assert.equal(aliasedQuorum.distinct_upstream_roots_m_eff, 2);
  assert.equal(aliasedQuorum.nc3_byzantine_threshold_satisfied, false); // 2*1 < 2 is FALSE!
  assert.equal(aliasedQuorum.dual_independent_flight_ready, true);

  // 5. Funding & Sink readiness check
  const lowFunds = evaluateFlightFundingAndSinkReadiness({
    balanceWei: '1000',
    estimatedGas: '65000',
    maxFeePerGasWei: '20000000000',
    sinkAddress: '0x0000000000000000000000000000000000000000',
    minTxCount: 4,
  });
  assert.equal(lowFunds.ready, false);
  assert.ok(lowFunds.flags.includes('INSUFFICIENT_NATIVE_GAS_FOR_FLIGHT_BUDGET'));
  assert.ok(lowFunds.flags.includes('INVALID_OR_ZERO_SINK_ADDRESS'));
});

test('RPB-B-0.XVII, XVIII, XIX & XX: EIP-7702 delegation, Timelock/Aave ABI decode, Whirlpool SCC + cutoff mint + chokepoints & ENS reverse/homoglyph', async () => {
  assert.ok(Object.keys(KNOWN_EVM_SELECTORS).length >= 70);

  // 1. EIP-7702 EOA delegation designator (0xef0100 + 20-byte delegate) & transfer-automation classification
  const delegateAddr = '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf';
  const eip7702Analysis = analyzeEvmBytecodeStatic(`0xef0100${delegateAddr.slice(2).toLowerCase()}`);
  assert.equal(eip7702Analysis.eip7702_delegate_target, delegateAddr);
  const autoSurf = classifyTransferAutomationSurface({ bytecodeAnalysis: eip7702Analysis, pendingNonceGap: 2 });
  assert.equal(autoSurf.risk_tier, 'CRITICAL_DELEGATED_EOA');
  assert.ok(autoSurf.vectors.some((v) => v.includes('EIP7702_EOA_DELEGATION')));

  // 2. Timelock & Aave ABI calldata decode + BTC locktime vs EVM state dependency analog
  const tlDecode = decodeEvmCalldataAbi(`0x01d5062a${'00'.repeat(12)}7e5f4552091a69125d5dfcb7b8c2659029395bdf${'00'.repeat(32)}`);
  assert.equal(tlDecode.category, 'TIMELOCK_OR_TIME_DEPENDENT');
  assert.equal(tlDecode.words[0].as_address_candidate, delegateAddr);
  const aaveDecode = decodeEvmCalldataAbi(`0xa415bcad${'00'.repeat(32)}`);
  assert.equal(aaveDecode.category, 'DEFI_LEVERAGED_LENDING_OR_MINT');

  const timeAnalog = analyzeTimeDependentContractAndPendingTx({
    bytecodeAnalysis: { opcode_flags: { uses_timestamp_0x42: true }, known_selectors: [{ selector: '0x01d5062a', signature: KNOWN_EVM_SELECTORS['01d5062a'] }] },
    pendingTx: { input: `0x01d5062a${'00'.repeat(32)}` },
    btcLocktimeSignals: { signals: [{ locktime: 850000, signals: ['BLOCK_HEIGHT_LOCKTIME(850000)'] }] },
  });
  assert.equal(timeAnalog.evm_time_dependent_detected, true);
  assert.equal(timeAnalog.funds_dependency_asymmetry.btc_class, 'BTC_UTXO_LOCKTIME_OPAQUE_UNTIL_MATURITY');
  assert.equal(timeAnalog.funds_dependency_asymmetry.evm_class, 'EVM_STATE_DEPENDENT_PRE_EXECUTION_VISIBLE');

  // 3. Whirlpool Tarjan SCC cycle + post-cutoff mint + graph articulation chokepoint + Aave event
  const ZERO = '0x0000000000000000000000000000000000000000';
  const A = '0x1111111111111111111111111111111111111111';
  const B = '0x2222222222222222222222222222222222222222';
  const C = '0x3333333333333333333333333333333333333333';
  const SINK = '0x4444444444444444444444444444444444444444';
  const topo = analyzeFundsFlowTopologyAndChokepoints({
    cutoffBlock: 100,
    histories: [{
      chain_id: 1,
      events: [
        { kind: 'Transfer', from: A, to: B, amount_raw: '1000', block_number: 99, transaction_hash: '0xtx1' },
        { kind: 'Transfer', from: B, to: C, amount_raw: '1000', block_number: 101, transaction_hash: '0xtx2' },
        { kind: 'Transfer', from: C, to: A, amount_raw: '1000', block_number: 102, transaction_hash: '0xtx3' },
        { kind: 'Transfer', from: C, to: SINK, amount_raw: '500', block_number: 102, transaction_hash: '0xtx3' },
        { kind: 'Transfer', from: ZERO, to: SINK, amount_raw: '500', block_number: 102, transaction_hash: '0xtx3' },
        { kind: 'AaveBorrow', from: A, to: B, block_number: 102, transaction_hash: '0xtx3' },
      ],
    }],
  });
  assert.equal(topo.whirlpool_slush_cycles.length, 1);
  assert.equal(topo.whirlpool_slush_cycles[0].cycle_size, 3);
  assert.ok(topo.post_cutoff_flows.length >= 3);
  assert.equal(topo.post_cutoff_or_same_tx_mints.length, 1);
  assert.equal(topo.post_cutoff_or_same_tx_mints[0].post_cutoff, true);
  assert.equal(topo.aave_or_leveraged_lending_signals.length, 1);
  // Node C connects the {A,B,C} cycle to SINK -> C is an exact articulation-point chokepoint!
  assert.ok(topo.chokepoint_articulation_nodes.some((n) => n.address === C));

  // 4. ENS Homoglyph spoof detection + Forward/Reverse/Historical resolution
  const spoof = detectEnsHomoglyphSpoof('vit\u0430lik.eth'); // Cyrillic 'а'
  assert.equal(spoof.spoof_suspected, true);
  assert.ok(spoof.flags.includes('MIXED_SCRIPT_HOMOGLYPH_CONFUSABLE'));
  const cleanEns = detectEnsHomoglyphSpoof('td613.eth');
  assert.equal(cleanEns.spoof_suspected, false);

  const ensMockFetch = async (_u, init) => {
    const req = JSON.parse(init.body);
    if (req.method === 'eth_getLogs') {
      return { ok: true, status: 200, json: async () => ({ result: [{ blockNumber: '0x123', transactionHash: `0x${'cc'.repeat(32)}`, data: `0x${'00'.repeat(12)}${delegateAddr.slice(2).toLowerCase()}` }] }) };
    }
    const d = req.params[0].data;
    if (d.startsWith('0x02571be3') || d.startsWith('0x0178b8bf') || d.startsWith('0x3b3b57de')) {
      return { ok: true, status: 200, json: async () => ({ result: `0x${'00'.repeat(12)}${delegateAddr.slice(2).toLowerCase()}` }) };
    }
    if (d.startsWith('0x691f3431')) {
      // ABI-encoded string "td613.eth"
      const hexName = Buffer.from('td613.eth', 'utf8').toString('hex').padEnd(64, '0');
      return { ok: true, status: 200, json: async () => ({ result: `0x${'00'.repeat(31)}20${'00'.repeat(31)}09${hexName}` }) };
    }
    return { ok: true, status: 200, json: async () => ({ result: '0x' }) };
  };
  const fwdEns = await inspectEnsNameLive({ rpcUrl: 'https://eth.example.test', ensName: 'td613.eth', includeHistoricalLogs: true, fetchImpl: ensMockFetch });
  assert.equal(fwdEns.resolved_address_current, delegateAddr);
  assert.equal(fwdEns.historical_addr_changed_events.length, 1);
  const revEns = await inspectEnsReverseLive({ rpcUrl: 'https://eth.example.test', address: delegateAddr, fetchImpl: ensMockFetch });
  assert.equal(revEns.primary_ens_name, 'td613.eth');
  assert.equal(revEns.forward_resolution_confirmed, true);
});

test('RPB-B-0.VIII, XII, XIV & Daemon IPC Parity: Scope boundary, 2-run blind replay parity, commit-reveal precommitment & daemon IPC', async () => {
  // 1. V2 Annex explicit scope boundary clarification (RPB-B-0.VIII)
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.scope_boundary, 'SYNTHETIC_ROOMS_1_TO_4_ONLY_SEE_ROOM_5_OPERATOR_LIVE_V4_1');
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.live_signing_and_broadcast_prohibited, true); // V2 invariant preserved

  // 2. Two-run blind recovery parity + post-mutation chronology rejection (RPB-B-0.XII)
  const snap1 = { pinned_block_or_slot: 1000, active_addresses: ['0xaaa', '0xbbb'], balances: { '0xaaa': '10' }, allowances: {}, captured_at_utc: '2026-12-21T10:00:00Z' };
  const snap2 = { pinned_block_or_slot: 1000, active_addresses: ['0xbbb', '0xaaa'], balances: { '0xaaa': '10' }, allowances: {}, captured_at_utc: '2026-12-21T10:01:00Z' };
  const parityOk = verifyTwoRunBlindRecoveryParity(snap1, snap2, { firstMutationUtc: '2026-12-21T10:05:00Z' });
  assert.equal(parityOk.passed, true);
  assert.equal(parityOk.run1_canonical_sha256, parityOk.run2_canonical_sha256);

  const parityLate = verifyTwoRunBlindRecoveryParity(snap1, snap2, { firstMutationUtc: '2026-12-21T10:00:30Z' });
  assert.equal(parityLate.passed, false);
  assert.ok(parityLate.violations.includes('RECOVERY_RUN_CAPTURED_AFTER_STATE_MUTATION_OR_REVERSED'));

  // 3. RPB-B-0 Commit-Reveal Precommitment Verifier (RPB-B-0.XIV)
  const gt = { path: "m/44'/60'/0'/0/0", sink: '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf' };
  const tag = 'TD613::THOMA::V4.1::RPB-B-0::BLIND_PRECOMMITMENT';
  const digest = crypto.createHash('sha256').update(`${tag}::{"path":"m/44'/60'/0'/0/0","sink":"0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf"}`).digest('hex');
  const pcOk = verifyRpbB0Precommitment({
    domain_separation_tag: tag,
    custodians: ["O'Malley", 'Evelyn', 'Amari', 'Latifa'],
    operator: 'tauric.diana.613',
    specimen_class: 'NON_SYNTHETIC_DISPOSABLE_TEST_WALLET',
    challenge_4_isolated: true,
    sealed_at_utc: '2026-12-21T09:00:00Z',
    flight_started_at_utc: '2026-12-21T10:00:00Z',
    ground_truth_envelope_sha256: digest,
    revealed_ground_truth: gt,
  });
  assert.equal(pcOk.passed, true);
  assert.equal(pcOk.reveal_verified, true);
  assert.equal(pcOk.western_horizon_empirical_credit, 0);

  const pcHostile = verifyRpbB0Precommitment({
    domain_separation_tag: tag,
    custodians: ['tauric.diana.613'],
    operator: 'tauric.diana.613',
    specimen_class: 'SYNTHETIC',
    challenge_4_isolated: false,
    sealed_at_utc: '2026-12-21T11:00:00Z',
    flight_started_at_utc: '2026-12-21T10:00:00Z',
    ground_truth_envelope_sha256: '00'.repeat(32),
    revealed_ground_truth: gt,
  });
  assert.equal(pcHostile.passed, false);
  assert.ok(pcHostile.violations.includes('CIRCULAR_CUSTODIAN_OPERATOR_OVERLAP'));
  assert.ok(pcHostile.violations.includes('RETROACTIVE_OR_INVALID_SEAL_CHRONOLOGY'));
  assert.ok(pcHostile.violations.includes('PRECOMMITMENT_SHA256_MISMATCH'));

  // 4. Separate-Process Daemon IPC Parity for session.analyze_distinguishability, build_sign_btc_p2wpkh & build_sign_solana_transfer
  const boundary = await launchIsolatedBoundary({ enableOperatorLiveMode: true });
  try {
    const openR = await boundary.call('session.open_operator', { mnemonic: SYNTH_MNEMONIC, candidate_passphrases: [''] });
    assert.equal(openR.ok, true);
    const distR = await boundary.call('session.analyze_distinguishability', { indices: [0, 1] });
    assert.equal(distR.ok, true);
    assert.equal(distR.data.zero_private_key_material_returned, true);
    assert.ok(distR.data.distinct_private_keys >= 20);
    const btcR = await boundary.call('session.build_sign_btc_p2wpkh', {
      inputs: [{ txidHex: '22'.repeat(32), vout: 0, valueSats: '50000', sequence: 0xfffffffd }],
      outputs: [{ valueSats: '48000', scriptPubKeyHex: '0014751e76e8199196d454941c45d1b3a323f1433bd6' }],
    });
    assert.equal(btcR.ok, true);
    assert.equal(btcR.data.witnesses[0].self_verified, true);
    const solR = await boundary.call('session.build_sign_solana_transfer', {
      to_address: '11111111111111111111111111111111',
      lamports: '10000',
      recent_blockhash: '11111111111111111111111111111111',
    });
    assert.equal(solR.ok, true);
    assert.equal(solR.data.ed25519_self_verified, true);
  } finally {
    await boundary.terminate();
  }
});

test('RPB-B-0.XXII: Handoff v2 specification exists, preserves verbatim provenance, inherits RPB-B-1..26 & enumerates RPB-B-0-A.I..VIII', () => {
  const handoffPath = path.join(REPO_ROOT, 'docs', 'research', 'wild-field', 'house-of-many-addresses', 'TD613_THOMA_V4.1_RPB_B0_EMERGENCE_HQ_TRIAL_FLIGHT_HANDOFF.md');
  assert.equal(fs.existsSync(handoffPath), true);
  const text = fs.readFileSync(handoffPath, 'utf8');
  for (const marker of [
    'Version 2.0',
    'RPB-B-0.I',
    'RPB-B-0.XIV',
    'RPB-B-0.XV',
    'RPB-B-0.XXII',
    'RPB-B-0-A.I',
    'RPB-B-0-A.VIII',
    "O'Malley",
    'Evelyn',
    'Amari',
    'Latifa',
    'EIP-7702',
    '4WM',
    'SLIP-0010',
    'SLIP-0044',
    'SLIP-0039',
    'Tarjan',
  ]) {
    assert.ok(text.includes(marker), `Expected Handoff v2 to include marker: ${marker}`);
  }
});
