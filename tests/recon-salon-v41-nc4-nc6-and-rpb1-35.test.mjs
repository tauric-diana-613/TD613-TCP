import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateLiveNc5Eip7702DelegationLift,
  evaluateLiveNc6CondensationMobius,
  parseEip7702DelegationPrefix,
  runEmergentPropositionsNC7ToNC9Suite,
  runNovelCryptanalyticPropositionsSuite,
  verifyNC7NonAbelianMempoolEip7702Holonomy,
  verifyNC8Bip32XpubVsSlip0010HardenedFiberCollapse,
  verifyNC9AcyclicTwoStageProvenanceCommitmentObstruction,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  buildLiveCaseZetaFadtSynthesis,
  formatZetaFadtReadableSynthesis,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js';
import { auditPedagogueAssayAgainstZetaBo } from '../app/engine/pedagogue-zeta-bo-guard.js';
import {
  DEFAULT_RPC_PRESETS,
  broadcastSignedBtcTransactionLive,
  executeLightningInvoicePaymentLive,
  harvestEvmAddressesLive,
  pollBtcTransactionStatusLive,
  simulateEvmTransactionLive,
  synthesizePuzzleFindings,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import {
  decodeAndVerifyBolt11Invoice,
  deriveFullPuzzleMatrix,
  encodeAndSignSyntheticBolt11Invoice,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  deriveBip32Path,
  mnemonicToSeedBuffer,
} from '../native/house-secret-boundary/crypto-profiles.mjs';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';

const ABANDON_12 = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const KEY_ONE = Buffer.from('0000000000000000000000000000000000000000000000000000000000000001', 'hex');
const DELEGATE_ADDR = '0x111122223333444455556666777788889999aaaa';
const EIP7702_CODE_LOWER = `0xef0100${DELEGATE_ADDR.slice(2)}`;
const EIP7702_CODE_UPPER = `0xEF0100${DELEGATE_ADDR.slice(2).toUpperCase()}`;

test('Payload 10 · Accepted NC-1..NC-6 Suite & Live NC-4, NC-5, NC-6 Operational Evaluators + Edge Controls', () => {
  const suite = runNovelCryptanalyticPropositionsSuite();
  assert.equal(suite.all_verified, true);
  assert.deepEqual(suite.accepted_proposition_ids, ['NC-1', 'NC-2', 'NC-3', 'NC-4', 'NC-5', 'NC-6']);
  assert.equal(suite.propositions.length, 6);
  assert.equal(suite.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(suite.empirical_replication_count, 0);

  // NC-4 edge cases: valid BOLT-11 with fallback vs SHA-256-bound preimage resolved vs forged preimage hold vs expired hold
  const validPreimageHex = 'cd'.repeat(32);
  const validPaymentHashHex = crypto.createHash('sha256').update(Buffer.from(validPreimageHex, 'hex')).digest('hex');
  const invFallback = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb25u',
    timestamp: Math.floor(Date.now() / 1000) - 5,
    paymentHashHex: validPaymentHashHex,
    expirySeconds: 3600,
    fallbackAddress: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    privateKey32: KEY_ONE,
  });
  const decFallback = decodeAndVerifyBolt11Invoice(invFallback);
  const nc4Blind = evaluateLiveNc4TwoLayerLightningSettlement({ decodedInvoice: decFallback, utxoFetch: { total_sats: '50000' } });
  assert.equal(nc4Blind.status, 'L1_OBSERVER_BLIND_TO_OFFCHAIN_HTLC_FALLBACK_AVAILABLE');
  assert.equal(nc4Blind.l1_collapsed_fiber_size, 2);
  assert.equal(nc4Blind.l1_observer_blind_to_offchain_htlc, true);

  const nc4Resolved = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice: decFallback,
    paymentReceipt: { ok: true, payment_preimage: validPreimageHex },
  });
  assert.equal(nc4Resolved.status, 'TWO_LAYER_PREIMAGE_VERIFIED');
  assert.equal(nc4Resolved.payment_preimage_sha256_bound, true);
  assert.equal(nc4Resolved.l1_collapsed_fiber_size, 1);
  assert.equal(nc4Resolved.l1_observer_blind_to_offchain_htlc, false);

  // Hostile NC-4 forged preimage control: 64-hex preimage failing SHA256(preimage) == payment_hash_hex MUST hold fail-closed
  const nc4Forged = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice: decFallback,
    paymentReceipt: { ok: true, payment_preimage: 'ee'.repeat(32) },
  });
  assert.equal(nc4Forged.status, 'PREIMAGE_HASH_MISMATCH_HOLD');
  assert.equal(nc4Forged.payment_preimage_sha256_bound, false);
  assert.equal(nc4Forged.preimage_hash_mismatch_detected, true);
  assert.equal(nc4Forged.l1_observer_blind_to_offchain_htlc, true);

  const nc4Expired = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice: { valid: true, expired: true, network: 'bitcoin_testnet' },
  });
  assert.equal(nc4Expired.status, 'BOLT11_EXPIRED_OR_INVALID_HOLD');

  // NC-5 EIP-7702 parser edge cases: lowercase, uppercase, malformed length (22B / 24B), non-7702
  assert.equal(parseEip7702DelegationPrefix(EIP7702_CODE_LOWER), DELEGATE_ADDR);
  assert.equal(parseEip7702DelegationPrefix(EIP7702_CODE_UPPER), DELEGATE_ADDR);
  assert.equal(parseEip7702DelegationPrefix('0xef0100112233'), null);
  assert.equal(parseEip7702DelegationPrefix(`${EIP7702_CODE_LOWER}00`), null);
  assert.equal(parseEip7702DelegationPrefix('0x6080604052'), null);

  const nc5MissingCode = evaluateLiveNc5Eip7702DelegationLift({
    evmRows: [{ address: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94', balance_wei: '1000000000000000000' }],
  });
  assert.equal(nc5MissingCode.status, 'BALANCE_ONLY_FIBER_COLLAPSE_ORDER_A_CODE_MISSING');
  assert.equal(nc5MissingCode.naive_sweep_safe, false);

  const nc5Delegated = evaluateLiveNc5Eip7702DelegationLift({
    evmRows: [{ address: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94', balance_wei: '1000', code_observed: true, code_hex: EIP7702_CODE_UPPER }],
  });
  assert.equal(nc5Delegated.status, 'EIP7702_DELEGATED_EOA_SWEEPER_RISK');
  assert.equal(nc5Delegated.delegated_eoa_count, 1);
  assert.equal(nc5Delegated.delegated_accounts[0].delegate_target, DELEGATE_ADDR);

  // NC-6 cyclic whirlpool SCC condensation + exact Mobius supernode recovery + intra-SCC bounds
  const nc6Live = evaluateLiveNc6CondensationMobius({
    customNodes: ['owner', 'wA', 'wB', 'wC', 'sink'],
    customEdges: [['owner', 'wA'], ['wA', 'wB'], ['wB', 'wC'], ['wC', 'wA'], ['wC', 'sink']],
    customDirectExposure: { owner: 0n, wA: 100n, wB: 200n, wC: 300n, sink: 50n },
  });
  assert.equal(nc6Live.status, 'CYCLIC_WHIRLPOOL_CONDENSED_AND_MOBIUS_EXACT');
  assert.equal(nc6Live.cyclic_scc_count, 1);
  assert.equal(nc6Live.quotient_zeta_times_mu_is_identity, true);
  assert.equal(nc6Live.whirlpool_supernodes[0].exact_supernode_direct_exposure, '600');
  assert.equal(nc6Live.whirlpool_supernodes[0].intra_scc_member_bounds.wA.upper, '600');
  assert.equal(nc6Live.intra_scc_attribution_bounded_not_collapsed, true);
});

test('Payload 10 · Live NC-4..NC-6 System Wiring: EVM Harvest/Sim EIP-7702, ZETA-FADT, Pedagogue Guard & 3-Runtime Parity', async () => {
  const mat = deriveFullPuzzleMatrix({
    mnemonic: ABANDON_12,
    passphrase: '',
    profileIds: ['evm-bip44-standard', 'sol-slip0010-standard'],
    count: 1,
    extraIndices: [],
  });
  const evmAddr = mat.identifiers.find((r) => r.family === 'EVM').address;

  // Mock EVM RPC returning EIP-7702 0xef0100 bytecode on eth_getCode
  const mockEvmFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    const handleOne = (req) => {
      if (req.method === 'eth_chainId') return { jsonrpc: '2.0', id: req.id, result: '0x1' };
      if (req.method === 'eth_getBalance') return { jsonrpc: '2.0', id: req.id, result: '0xde0b6b3a7640000' };
      if (req.method === 'eth_getTransactionCount') return { jsonrpc: '2.0', id: req.id, result: '0x3' };
      if (req.method === 'eth_getCode') return { jsonrpc: '2.0', id: req.id, result: EIP7702_CODE_LOWER };
      if (req.method === 'eth_gasPrice') return { jsonrpc: '2.0', id: req.id, result: '0x3b9aca00' };
      if (req.method === 'eth_getBlockByNumber') return { jsonrpc: '2.0', id: req.id, result: { baseFeePerGas: '0x3b9aca00' } };
      if (req.method === 'eth_maxPriorityFeePerGas') return { jsonrpc: '2.0', id: req.id, result: '0x3b9aca00' };
      if (req.method === 'eth_call') return { jsonrpc: '2.0', id: req.id, result: '0x0000000000000000000000000000000000000000000000000000000000000001' };
      if (req.method === 'eth_estimateGas') return { jsonrpc: '2.0', id: req.id, result: '0x5208' };
      return { jsonrpc: '2.0', id: req.id, result: '0x0' };
    };
    const resp = Array.isArray(body) ? body.map(handleOne) : handleOne(body);
    return { ok: true, status: 200, json: async () => resp };
  };

  // 1. Live harvest detects EIP-7702 delegation directly
  const harvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://rpc.example.invalid',
    chainId: 1,
    addresses: [evmAddr],
    fetchImpl: mockEvmFetch,
  });
  assert.equal(harvest.rows[0].code_observed, true);
  assert.equal(harvest.rows[0].eip7702_delegated, true);
  assert.equal(harvest.rows[0].eip7702_delegate_target, DELEGATE_ADDR);
  assert.equal(harvest.rows[0].nc5_order_a_code_lift, 'EIP7702_DELEGATED_EOA_SWEEPER_RISK');

  // 2. Live simulation checks sender eth_getCode & surfaces NC-5 alert
  const sim = await simulateEvmTransactionLive({
    rpcUrl: 'https://rpc.example.invalid',
    from: evmAddr,
    to: '0x0000000000000000000000000000000000000613',
    fetchImpl: mockEvmFetch,
  });
  assert.equal(sim.from_eip7702_delegated, true);
  assert.equal(sim.from_eip7702_delegate_target, DELEGATE_ADDR);
  assert.equal(sim.nc5_sender_delegation_audit.status, 'EIP7702_DELEGATED_EOA_SWEEPER_RISK');

  // 3. Live Lightning executor attaches NC-4 two-layer settlement audit (with genuine SHA-256 preimage binding)
  const freshPreimageHex = '34'.repeat(32);
  const freshPaymentHashHex = crypto.createHash('sha256').update(Buffer.from(freshPreimageHex, 'hex')).digest('hex');
  const freshInv = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb20u',
    timestamp: Math.floor(Date.now() / 1000) - 5,
    paymentHashHex: freshPaymentHashHex,
    expirySeconds: 3600,
    privateKey32: KEY_ONE,
  });
  const decInv = decodeAndVerifyBolt11Invoice(freshInv);
  const lnPay = await executeLightningInvoicePaymentLive({
    adapterUrl: 'http://127.0.0.1:8080',
    bolt11Invoice: freshInv,
    operatorConfirmedBroadcast: true,
    fetchImpl: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ payment_preimage: freshPreimageHex }) }),
  });
  assert.equal(lnPay.nc4_two_layer_settlement_audit.status, 'TWO_LAYER_PREIMAGE_VERIFIED');
  assert.equal(lnPay.nc4_two_layer_settlement_audit.payment_preimage_sha256_bound, true);

  // 4. synthesizePuzzleFindings + buildLiveCaseZetaFadtSynthesis + formatZetaFadtReadableSynthesis carry NC-1..NC-6
  const cyclicHist = [{
    chain_id: 1,
    events: [
      { kind: 'Approval', owner: '0xaaa', spender: '0xbbb', amount_raw: '100' },
      { kind: 'Approval', owner: '0xbbb', spender: '0xaaa', amount_raw: '200' },
    ],
  }];
  const syn = synthesizePuzzleFindings({
    matrix: mat,
    evmHarvests: [harvest],
    histories: cyclicHist,
    decodedInvoice: decInv,
  });
  assert.equal(syn.novel_cryptanalytic_live_audit.nc4_two_layer_lightning.l1_observer_blind_to_offchain_htlc, true);
  assert.equal(syn.novel_cryptanalytic_live_audit.nc5_eip7702_delegation_lift.delegated_eoa_count, 1);
  assert.equal(syn.novel_cryptanalytic_live_audit.nc6_whirlpool_condensation_mobius.cyclic_scc_count, 1);
  assert.ok(syn.next_actions.some((a) => /NC-5/.test(a.action)));
  assert.ok(syn.next_actions.some((a) => /NC-4/.test(a.action)));

  const zf = buildLiveCaseZetaFadtSynthesis({
    matrix: mat,
    harvestResult: { evm_harvests: [harvest] },
    histories: cyclicHist,
    decodedInvoice: decInv,
  });
  assert.equal(zf.nc_live_integration.nc4_two_layer_lightning.status, 'L1_OBSERVER_BLIND_TO_OFFCHAIN_HTLC');
  assert.equal(zf.nc_live_integration.nc5_eip7702_delegation_lift.delegated_eoa_count, 1);
  assert.equal(zf.nc_live_integration.nc6_whirlpool_condensation_mobius.cyclic_scc_count, 1);
  const md = formatZetaFadtReadableSynthesis(zf);
  assert.ok(md.includes('Live NC-1..NC-6 Operational Cryptanalytic Diagnostics'));

  // 5. Pedagogue ZETA-BO guard fails closed when NC-5 eth_getCode probe is omitted on positive-balance EOA
  const guardFail = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'NC5_OMITTED_CODE_GUARD',
    hypotheses: ['H1', 'H2'],
    probes: ['p1'],
    observations: { p1: { H1: 'a', H2: 'b' } },
    nc5_evm_rows: [{ address: evmAddr, balance_wei: '50000' }],
    nc4_context: { decodedInvoice: decInv },
    require_two_layer_settlement_lift: true,
    nc6_graph: { histories: cyclicHist },
  });
  assert.equal(guardFail.admissible, false);
  assert.ok(guardFail.violations.includes('NC5_EIP7702_ORDER_A_CODE_PROBE_OMITTED'));
  assert.ok(guardFail.violations.includes('NC4_L1_UTXO_BLIND_TO_OFFCHAIN_HTLC_SETTLEMENT'));
  assert.equal(guardFail.nc6_whirlpool_condensation_audit.cyclic_scc_count, 1);

  // 6. Standalone engine + Node OS daemon bridge parity on /local-api/nc/live-audit
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const stRes = await eng.handle('POST', '/local-api/nc/live-audit', {
    matrix: mat,
    evm_rows: harvest.rows,
    histories: cyclicHist,
    decoded_invoice: decInv,
    m: 5,
    c_shared: 3,
    t: 1,
  });
  assert.equal(stRes.json.ok, true);
  assert.equal(stRes.json.data.nc4_two_layer_lightning.l1_observer_blind_to_offchain_htlc, true);
  assert.equal(stRes.json.data.nc5_eip7702_delegation_lift.delegated_eoa_count, 1);
  assert.equal(stRes.json.data.nc6_whirlpool_condensation_mobius.cyclic_scc_count, 1);
  assert.equal(stRes.json.data.emergent_proposals_nc7_nc9.status, 'PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION');
  assert.equal(stRes.json.data.emergent_proposals_nc7_nc9.all_machine_verified, true);

  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: 'td613_nc46_bridge_secret_613' });
  try {
    const lr = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'td613_nc46_bridge_secret_613' }),
    });
    const lj = await lr.json();
    const hdrs = { 'Content-Type': 'application/json', Cookie: lr.headers.get('set-cookie').split(';')[0], 'X-TD613-Local-CSRF': lj.csrf_token };
    const brRes = await (await fetch(`${bridge.baseUrl}/local-api/nc/live-audit`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({
        matrix: mat,
        evm_rows: harvest.rows,
        histories: cyclicHist,
        decoded_invoice: decInv,
        m: 5,
        c_shared: 3,
        t: 1,
      }),
    })).json();
    assert.equal(brRes.ok, true);
    assert.equal(brRes.data.nc4_two_layer_lightning.l1_observer_blind_to_offchain_htlc, true);
    assert.equal(brRes.data.nc5_eip7702_delegation_lift.delegated_eoa_count, 1);
    assert.equal(brRes.data.nc6_whirlpool_condensation_mobius.cyclic_scc_count, 1);
    assert.equal(brRes.data.emergent_proposals_nc7_nc9.status, 'PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION');
  } finally {
    await bridge.close();
  }
});

test('Payload 10 · Post-Wiring Nascent Emergent Propositions NC-7, NC-8 (Live BIP-32 Exact Modular Recovery), NC-9', () => {
  // Construct a REAL live BIP-32 witness from ABANDON_12 at parent m/44'/60'/0'/0 -> children 0 & 1
  const seed = mnemonicToSeedBuffer(ABANDON_12, '');
  const parentNode = deriveBip32Path(seed, "m/44'/60'/0'/0");
  const child0Node = deriveBip32Path(seed, "m/44'/60'/0'/0/0");
  const child1Node = deriveBip32Path(seed, "m/44'/60'/0'/0/1");

  const ecdh = crypto.createECDH('secp256k1');
  ecdh.setPrivateKey(parentNode.key);
  const parentPub33 = ecdh.getPublicKey(null, 'compressed');
  const computeNonHardenedIl = (pub33, chainCode32, idx) => {
    const data = Buffer.alloc(37);
    pub33.copy(data, 0);
    data.writeUInt32BE(idx, 33);
    return crypto.createHmac('sha512', chainCode32).update(data).digest().subarray(0, 32).toString('hex');
  };
  const liveBip32Witness = {
    parent_priv_hex: parentNode.key.toString('hex'),
    child0_priv_hex: child0Node.key.toString('hex'),
    tweak_il_hex: computeNonHardenedIl(parentPub33, parentNode.chainCode, 0),
    sibling1_priv_hex: child1Node.key.toString('hex'),
    sibling1_il_hex: computeNonHardenedIl(parentPub33, parentNode.chainCode, 1),
  };

  const nc7 = verifyNC7NonAbelianMempoolEip7702Holonomy();
  assert.equal(nc7.verified, true);
  assert.equal(nc7.rbf_commutes, false);
  assert.equal(nc7.eip7702_commutes, false);

  const nc8 = verifyNC8Bip32XpubVsSlip0010HardenedFiberCollapse(liveBip32Witness);
  assert.equal(nc8.verified, true);
  assert.equal(nc8.bound_to_live_bip32_derivation, true);
  assert.equal(nc8.non_hardened_parent_scalar_recovered_exact, true);
  assert.equal(nc8.non_hardened_sibling_scalar_recovered_exact, true);
  assert.equal(nc8.non_hardened_sibling_fiber_after_xpub_plus_1_child_leak, 1);
  assert.equal(nc8.slip0010_ed25519_sibling_fiber_preserved_under_public_plus_1_child, true);

  const nc9 = verifyNC9AcyclicTwoStageProvenanceCommitmentObstruction();
  assert.equal(nc9.verified, true);
  assert.equal(nc9.naive_single_stage_cyclic_scc_count, 1);
  assert.equal(nc9.two_stage_hierarchy_cyclic_scc_count, 0);

  const suite79 = runEmergentPropositionsNC7ToNC9Suite(liveBip32Witness);
  assert.equal(suite79.status, 'PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION');
  assert.equal(suite79.all_machine_verified, true);
  assert.equal(suite79.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(suite79.empirical_replication_count, 0);
  assert.deepEqual(suite79.propositions.map((p) => p.id), ['NC-7', 'NC-8', 'NC-9']);
});

test('RPB-14/27 Default BTC Esplora URL Regression & Cross-Document RPB-1..RPB-35 Consistency', async () => {
  // Verify broadcastSignedBtcTransactionLive & pollBtcTransactionStatusLive resolve DEFAULT_RPC_PRESETS.bitcoin.esploraUrl (never undefined)
  let capturedBroadcastUrl = '';
  const bRes = await broadcastSignedBtcTransactionLive({
    rawTxHex: '0200000001' + 'aa'.repeat(30),
    fetchImpl: async (url) => {
      capturedBroadcastUrl = String(url);
      return { ok: true, status: 200, text: async () => 'ff'.repeat(32) };
    },
  });
  assert.equal(bRes.esplora_url, DEFAULT_RPC_PRESETS.bitcoin.esploraUrl);
  assert.ok(capturedBroadcastUrl.startsWith(DEFAULT_RPC_PRESETS.bitcoin.esploraUrl));

  let capturedPollUrl = '';
  const pRes = await pollBtcTransactionStatusLive({
    txid: 'ff'.repeat(32),
    fetchImpl: async (url) => {
      capturedPollUrl = String(url);
      return { ok: true, status: 200, json: async () => ({ confirmed: true, block_height: 900000 }) };
    },
  });
  assert.equal(pRes.esplora_url, DEFAULT_RPC_PRESETS.bitcoin.esploraUrl);
  assert.ok(capturedPollUrl.startsWith(DEFAULT_RPC_PRESETS.bitcoin.esploraUrl));

  // Verify Room 5 UI wires NC-4..NC-6 & proposed NC-7..NC-9
  const wb = fs.readFileSync(path.resolve('app/wild-field/recon-salon/live-operator-workbench.js'), 'utf8');
  for (const marker of ['live-nc4-badge', 'live-nc5-badge', 'live-nc6-badge', 'proposed-nc7-nc9-badge', 'nc4-two-layer-notice', 'nc5-sim-sender-alert', 'nc5-eip7702-row-badge']) {
    assert.ok(wb.includes(marker), `Room 5 UI missing NC-4..6 / NC-7..9 marker: ${marker}`);
  }

  // Verify zero cross-document RPB-1..RPB-35 contradictions across V4.1 registers
  const emp = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Empirical_Distinction_Register.md'), 'utf8');
  const adv = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Adversarial_Qualification_Register.md'), 'utf8');
  const cry = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Cryptanalytic_Research_Advancement_and_Discovery_Qualification.md'), 'utf8');
  const bas = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Baseline_Qualification.md'), 'utf8');
  const nov = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md'), 'utf8');
  const led = fs.readFileSync(path.resolve('scripts/V4.1_RECONCILIATION_AUDIT_LEDGER.md'), 'utf8');

  assert.ok(!emp.includes('Cryptanalyst Tiara (`RPB-21..23, 34`) → **`UNEARNED`**'), 'Empirical Table B must not contradict HUMAN_CLOSURE_RESERVED');
  assert.ok(emp.includes('HUMAN_CLOSURE_RESERVED') && emp.includes('NC-6'));
  assert.ok(!adv.includes('Universal ZETA theorem explicitly **`HELD`**'), 'Adversarial register must reflect H1-H4 bounded Universal ZETA-BO');
  assert.ok(!cry.includes('`11` RPC presets'), 'Cryptanalytic doc must reflect 15 RPC presets');
  assert.ok(!cry.includes('Python 3.10/macOS/Linux & physical mobile devices untested locally'), 'Cryptanalytic GSN must reflect 3/3 Native OS x Py 3.10/3.12');
  assert.ok(!bas.includes('Python 3.10.x older minor version relies on stdlib portability'), 'Baseline doc must reflect directly tested Py 3.10');
  assert.ok(nov.includes('NC-4') && nov.includes('NC-5') && nov.includes('NC-6') && nov.includes('NC-7') && nov.includes('NC-8') && nov.includes('NC-9'));
  assert.ok(led.includes('PART H'));
});
