import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  computeTarjanSccCondensation,
  evaluateLiveNc1CrossCurveLift,
  reconstructLiveAllowancePosetMobius,
  evaluateNc3ProvenanceQuotientTriple,
  runEmergentPropositionsNC4ToNC6Suite,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import { buildLiveCaseZetaFadtSynthesis } from '../app/engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js';
import { auditPedagogueAssayAgainstZetaBo } from '../app/engine/pedagogue-zeta-bo-guard.js';
import {
  bech32DecodeAny,
  buildAndSignBtcP2wpkhTransaction,
  classifySecretIngressPayload,
  decodeAndValidateBtcAddress,
  decodeAndVerifyBolt11Invoice,
  deriveFullPuzzleMatrix,
  encodeAndSignSyntheticBolt11Invoice,
  stripCommentLinesForIngress,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  auditRpcQuorumProvenance,
  executeLightningInvoicePaymentLive,
  fetchBtcUtxosAndFeesLive,
  selectBtcUtxosAndBuildPlan,
  synthesizePuzzleFindings,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';

const ABANDON_12 = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const KEY_ONE = Buffer.from('0000000000000000000000000000000000000000000000000000000000000001', 'hex');

test('RPB-B-0.XXIII: live NC-1..NC-3 estate integration + cyclic SCC condensation + proposed emergent NC-4..NC-6', async () => {
  const matrix = deriveFullPuzzleMatrix({
    mnemonic: ABANDON_12,
    count: 2,
    extraIndices: [],
  });

  // Live NC-1 bound to derived public secp256k1 + ed25519 coordinates
  const nc1 = evaluateLiveNc1CrossCurveLift({ matrix, activeHits: [] });
  assert.equal(nc1.proposition_id, 'NC-1');
  assert.equal(nc1.coupled_lift_required, true);
  assert.equal(nc1.bound_to_live_public_coordinates, true);
  assert.equal(nc1.theorem_witness_verified, true);

  // Live NC-2 on cyclic whirlpool allowance graph + kernel-space causal collision (never throws CYCLE_DETECTED_NOT_A_POSET)
  const cyclicHistories = [{
    chain_id: 1,
    events: [
      { kind: 'Approval', owner: '0x0000000000000000000000000000000000000001', spender: '0x0000000000000000000000000000000000000002', amount_raw: '100' },
      { kind: 'Approval', owner: '0x0000000000000000000000000000000000000002', spender: '0x0000000000000000000000000000000000000003', amount_raw: '200' },
      { kind: 'Approval', owner: '0x0000000000000000000000000000000000000003', spender: '0x0000000000000000000000000000000000000002', amount_raw: '300' },
    ],
  }];
  const liveAllowances = [
    { owner: '0x0000000000000000000000000000000000000001', spender: '0x0000000000000000000000000000000000000002', allowance_raw: '900' },
  ];
  const nc2 = reconstructLiveAllowancePosetMobius({ histories: cyclicHistories, liveAllowances });
  assert.equal(nc2.whirlpool_cycles_condensed, true);
  assert.equal(nc2.cyclic_scc_count, 1);
  assert.equal(nc2.mobius_inversion.zeta_times_mu_is_identity, true);
  assert.equal(nc2.mobius_inversion.exact_recovery_all_nodes, true);
  assert.equal(nc2.causal_collision_detected, true);
  assert.equal(nc2.status, 'CAUSAL_COLLISION_UNESTABLISHED_LIVE_EXPOSURE_RETAINED');

  // Tarjan SCC condensation helper
  const scc = computeTarjanSccCondensation(['a', 'b', 'c'], [['a', 'b'], ['b', 'a'], ['b', 'c']]);
  assert.equal(scc.cyclic_scc_count, 1);
  assert.equal(scc.condensed_node_count, 2);

  // Live NC-3 inside evaluateNc3ProvenanceQuotientTriple, auditRpcQuorumProvenance & pedagogue-zeta-bo-guard
  const nc3Trap = evaluateNc3ProvenanceQuotientTriple(5, 3, 1);
  assert.equal(nc3Trap.provenance_quotient_safe, false);
  assert.equal(nc3Trap.hidden_aliasing_trap_exposed, true);

  const mockRpcFetch = async () => ({
    ok: true,
    json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x1' }),
  });
  const quorum = await auditRpcQuorumProvenance({
    rpcUrls: ['https://a.alpha.example', 'https://b.alpha.example', 'https://c.beta.example'],
    expectedChainId: 1,
    maxByzantineFaultsT: 1,
    fetchImpl: mockRpcFetch,
  });
  assert.equal(quorum.nc3_live_audit.m, 3);
  assert.equal(quorum.nc3_live_audit.c_shared, 1);
  assert.equal(quorum.nc3_live_audit.m_eff, 2);
  assert.equal(quorum.nc3_live_audit.hidden_aliasing_trap_exposed, true);

  const guard = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'NC3-GUARD-TEST',
    hypotheses: ['H1', 'H2'],
    probes: ['p1', 'p2', 'p3'],
    observations: { p1: { H1: 0, H2: 1 }, p2: { H1: 0, H2: 1 }, p3: { H1: 0, H2: 1 } },
    upstream_roots: { p1: 'shared', p2: 'shared', p3: 'indep' },
  });
  assert.equal(guard.nc3_h4_provenance_audit.c_shared, 1);
  assert.equal(guard.nc3_h4_provenance_audit.hidden_aliasing_trap_exposed, true);

  // Live synthesis & ZETA-FADT integration
  const syn = synthesizePuzzleFindings({ matrix, histories: cyclicHistories, liveAllowances, rpcQuorumAudit: quorum });
  assert.equal(syn.novel_cryptanalytic_live_audit.nc1_cross_curve_lift.coupled_lift_required, true);
  assert.equal(syn.novel_cryptanalytic_live_audit.nc2_allowance_mobius.whirlpool_cycles_condensed, true);
  assert.equal(syn.novel_cryptanalytic_live_audit.nc3_provenance_quotient.m_eff, 2);

  const zf = buildLiveCaseZetaFadtSynthesis({ matrix, histories: cyclicHistories, liveAllowances, rpcQuorumAudit: quorum });
  assert.equal(zf.nc_live_integration.nc1_cross_curve_lift.coupled_lift_required, true);
  assert.equal(zf.nc_live_integration.nc2_allowance_mobius.causal_collision_detected, true);
  assert.equal(zf.nc_live_integration.nc3_provenance_quotient.hidden_aliasing_trap_exposed, true);

  // Accepted & System-Integrated NC-4..NC-6 (promoted by payload 10 · 2026-12-21; Tiara strictly HUMAN_CLOSURE_RESERVED)
  const emergent = runEmergentPropositionsNC4ToNC6Suite();
  assert.equal(emergent.status, 'ACCEPTED_SYSTEM_INTEGRATED');
  assert.equal(emergent.all_machine_verified, true);
  assert.equal(emergent.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(emergent.human_closure_required, true);
  assert.equal(emergent.empirical_replication_count, 0);
  assert.deepEqual(emergent.propositions.map((p) => p.id), ['NC-4', 'NC-5', 'NC-6']);
});

test('RPB-B-0.XXIV: pure-JS BTC address decoding, Lightning BOLT-11 secp256k1 verification & # comment-tolerant zero-echo ingress', () => {
  // 1. Mainnet & Testnet BTC address decoding (P2WPKH, P2TR, P2PKH, BIP-21, invalid checksum)
  const p2wpkh = decodeAndValidateBtcAddress('# comment header\nbc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4\n');
  assert.equal(p2wpkh.valid, true);
  assert.equal(p2wpkh.network, 'bitcoin_mainnet');
  assert.equal(p2wpkh.script_type, 'P2WPKH');
  assert.equal(p2wpkh.script_pubkey_hex, '0014751e76e8199196d454941c45d1b3a323f1433bd6');
  assert.equal(p2wpkh.dust_limit_sats, 294);

  const p2tr = decodeAndValidateBtcAddress('bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr');
  assert.equal(p2tr.valid, true);
  assert.equal(p2tr.script_type, 'P2TR');
  assert.equal(p2tr.encoding, 'bech32m');

  const tbP2wpkh = decodeAndValidateBtcAddress('bitcoin:tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx?amount=0.001');
  assert.equal(tbP2wpkh.valid, true);
  assert.equal(tbP2wpkh.network, 'bitcoin_testnet');
  assert.equal(tbP2wpkh.bip21_query.amount, '0.001');

  const p2pkh = decodeAndValidateBtcAddress('1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH');
  assert.equal(p2pkh.valid, true);
  assert.equal(p2pkh.script_type, 'P2PKH');
  assert.equal(p2pkh.dust_limit_sats, 546);

  const badBtc = decodeAndValidateBtcAddress('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5');
  assert.equal(badBtc.valid, false);
  assert.throws(() => bech32DecodeAny('BC1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'), /BECH32_MIXED_CASE/);

  // 2. BOLT-11 Lightning invoice decode + secp256k1 signature + expiry + Lane A/B/C
  const nowSec = 1_800_000_000;
  const invLaneA = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb250u',
    timestamp: nowSec - 60,
    paymentHashHex: 'ab'.repeat(32),
    description: 'Emergence HQ Trial Lane A',
    expirySeconds: 3600,
    privateKey32: KEY_ONE,
  });
  const decA = decodeAndVerifyBolt11Invoice(`# Lightning file\nlightning:${invLaneA}\n`, { nowUnixSec: nowSec });
  assert.equal(decA.valid, true);
  assert.equal(decA.signature_valid, true);
  assert.equal(decA.expired, false);
  assert.equal(decA.network, 'bitcoin_testnet');
  assert.equal(decA.amount_sat, '25000');
  assert.equal(decA.payment_hash_hex, 'ab'.repeat(32));
  assert.equal(decA.description, 'Emergence HQ Trial Lane A');
  assert.equal(decA.settlement_lane, 'LANE_A_LIGHTNING_NODE_ADAPTER');

  // Uppercase QR-code BOLT-11 parity
  const decUpper = decodeAndVerifyBolt11Invoice(invLaneA.toUpperCase(), { nowUnixSec: nowSec });
  assert.equal(decUpper.valid, true);
  assert.equal(decUpper.signature_valid, true);
  assert.equal(decUpper.amount_sat, '25000');

  // Lane B: embedded f-tag on-chain fallback
  const invLaneB = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb100u',
    timestamp: nowSec - 30,
    paymentHashHex: 'cd'.repeat(32),
    description: 'Emergence HQ Trial With Fallback',
    expirySeconds: 1800,
    fallbackAddress: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    privateKey32: KEY_ONE,
  });
  const decB = decodeAndVerifyBolt11Invoice(invLaneB, { nowUnixSec: nowSec });
  assert.equal(decB.valid, true);
  assert.equal(decB.signature_valid, true);
  assert.equal(decB.fallback_onchain_address, 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx');
  assert.equal(decB.settlement_lane, 'LANE_B_ONCHAIN_FALLBACK');

  // Lane C: expired + tampered checksum negative controls
  const decExpired = decodeAndVerifyBolt11Invoice(invLaneA, { nowUnixSec: nowSec + 5000 });
  assert.equal(decExpired.valid, true);
  assert.equal(decExpired.expired, true);
  assert.equal(decExpired.settlement_lane, 'LANE_C_EXPIRED_OR_INVALID');

  const tampered = `${invLaneA.slice(0, -1)}${invLaneA.endsWith('q') ? 'p' : 'q'}`;
  const decTampered = decodeAndVerifyBolt11Invoice(tampered, { nowUnixSec: nowSec });
  assert.equal(decTampered.valid, false);
  assert.equal(decTampered.settlement_lane, 'LANE_C_EXPIRED_OR_INVALID');

  // 3. Comment-tolerant zero-echo classifier across all 3 file types
  const pre = stripCommentLinesForIngress(`\uFEFF# header\n\n${ABANDON_12}\n`);
  assert.equal(pre.comment_lines_stripped, 1);
  assert.equal(pre.joined_active_text, ABANDON_12);

  const clsMnem = classifySecretIngressPayload(`# staged file\n${ABANDON_12}\n`);
  assert.equal(clsMnem.kind, 'MNEMONIC_BIP39');
  assert.equal(clsMnem.admissible, true);
  assert.equal(JSON.stringify(clsMnem).includes('abandon'), false);

  const clsBtc = classifySecretIngressPayload(`# dest\n${tbP2wpkh.address}\n`);
  assert.equal(clsBtc.kind, 'BTC_DESTINATION_ADDRESS');
  assert.equal(clsBtc.admissible, true);

  const clsLn = classifySecretIngressPayload(`# invoice\n${invLaneB}\n`);
  assert.equal(clsLn.kind, 'LIGHTNING_BOLT11_INVOICE');
  assert.equal(clsLn.has_onchain_fallback, true);
});

test('RPB-B-0.XXVII: live UTXO/fee fetcher, greedy/Max/Mix coin selector -> P2WPKH signer & fail-closed Lightning adapter', async () => {
  const mockEsploraFetch = async (url) => {
    if (String(url).endsWith('/utxo')) {
      return {
        ok: true,
        json: async () => ([
          { txid: '11'.repeat(32), vout: 0, value: 40_000, status: { confirmed: true, block_height: 300001 } },
          { txid: '22'.repeat(32), vout: 1, value: 60_000, status: { confirmed: true, block_height: 300002 } },
        ]),
      };
    }
    return { ok: true, json: async () => ({ '1': 14.2, '6': 6.4, '144': 2.1 }) };
  };

  const utxoData = await fetchBtcUtxosAndFeesLive({
    esploraUrl: 'https://mempool.space/testnet4/api',
    address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    fetchImpl: mockEsploraFetch,
  });
  assert.equal(utxoData.utxo_count, 2);
  assert.equal(utxoData.total_sats, '100000');
  assert.equal(utxoData.fee_tiers.economy_sat_per_vb, 3);
  assert.equal(utxoData.fee_tiers.standard_sat_per_vb, 7);
  assert.equal(utxoData.fee_tiers.priority_sat_per_vb, 15);

  // Specified send with change -> buildAndSignBtcP2wpkhTransaction
  const planSpec = selectBtcUtxosAndBuildPlan({
    utxos: utxoData.utxos,
    recipients: [{ address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', value_sats: '25000' }],
    feeRateSatPerVb: 6,
    changeAddress: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
  });
  assert.equal(planSpec.ok, true);
  assert.equal(planSpec.mode, 'SPECIFIED_SEND');
  assert.equal(planSpec.selected_input_count, 1); // 60,000 UTXO alone suffices
  assert.equal(planSpec.outputs.length, 2);
  const signed = buildAndSignBtcP2wpkhTransaction({
    inputs: planSpec.inputs,
    outputs: planSpec.outputs,
    privateKeyByInputIndex: planSpec.inputs.map(() => KEY_ONE),
  });
  assert.equal(signed.witnesses.every((w) => w.self_verified && w.low_s_canonical), true);

  // Max sweep + Mix multi-recipient split
  const planMaxMix = selectBtcUtxosAndBuildPlan({
    utxos: utxoData.utxos,
    recipients: [
      { address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', weight_share: 1 },
      { address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', weight_share: 1 },
    ],
    feeRateSatPerVb: 5,
    sweepMax: true,
  });
  assert.equal(planMaxMix.ok, true);
  assert.equal(planMaxMix.mode, 'MAX_SWEEP_MIX');
  assert.equal(planMaxMix.selected_input_count, 2);
  assert.equal(planMaxMix.change_sats, '0');

  // Negative controls: dust rejection & mixed mainnet/testnet refusal
  const dustErr = selectBtcUtxosAndBuildPlan({
    utxos: utxoData.utxos,
    recipients: [{ address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', value_sats: '100' }],
  });
  assert.equal(dustErr.ok, false);
  assert.equal(dustErr.error_code, 'RECIPIENT_AMOUNT_BELOW_DUST_LIMIT');

  const mixedNetErr = selectBtcUtxosAndBuildPlan({
    utxos: utxoData.utxos,
    recipients: [{ address: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4', value_sats: '10000' }],
    changeAddress: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
  });
  assert.equal(mixedNetErr.ok, false);
  assert.equal(mixedNetErr.error_code, 'CHANGE_ADDRESS_NETWORK_MISMATCH');

  // Fail-closed Lightning adapter tests
  const freshInv = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb50u',
    timestamp: Math.floor(Date.now() / 1000) - 10,
    paymentHashHex: 'ef'.repeat(32),
    expirySeconds: 3600,
    privateKey32: KEY_ONE,
  });
  const unconfirmedLn = await executeLightningInvoicePaymentLive({
    adapterUrl: 'http://127.0.0.1:8080',
    bolt11Invoice: freshInv,
    operatorConfirmedBroadcast: false,
  });
  assert.equal(unconfirmedLn.ok, false);
  assert.equal(unconfirmedLn.error_code, 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');

  const overCapLn = await executeLightningInvoicePaymentLive({
    adapterUrl: 'http://127.0.0.1:8080',
    bolt11Invoice: freshInv,
    maxAmountSat: 1000,
    operatorConfirmedBroadcast: true,
  });
  assert.equal(overCapLn.ok, false);
  assert.equal(overCapLn.error_code, 'BOLT11_AMOUNT_EXCEEDS_OPERATOR_CAP');

  const okLn = await executeLightningInvoicePaymentLive({
    adapterUrl: 'http://127.0.0.1:8080',
    adapterAuthHeader: 'SUPER_SECRET_MACAROON_TOKEN_613',
    adapterKind: 'LND_REST',
    bolt11Invoice: freshInv,
    operatorConfirmedBroadcast: true,
    fetchImpl: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ payment_preimage: '99'.repeat(32) }) }),
  });
  assert.equal(okLn.ok, true);
  assert.equal(okLn.payment_preimage, '99'.repeat(32));
  assert.equal(JSON.stringify(okLn).includes('SUPER_SECRET_MACAROON_TOKEN_613'), false);
});

test('RPB-B-0.XXIII..XXVII: 3-runtime route parity (standalone-engine + Node OS daemon bridge)', async () => {
  const freshInv = encodeAndSignSyntheticBolt11Invoice({
    hrp: 'lntb10u',
    timestamp: Math.floor(Date.now() / 1000) - 5,
    paymentHashHex: 'aa'.repeat(32),
    expirySeconds: 3600,
    fallbackAddress: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    privateKey32: KEY_ONE,
  });

  // 1. Standalone engine
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const openSt = await eng.handle('POST', '/local-api/session/open', { mnemonic: `# comment\n${ABANDON_12}\n` });
  assert.equal(openSt.json.ok, true);

  const decBtcSt = await eng.handle('POST', '/local-api/btc/decode-address', { raw_text: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx' });
  assert.equal(decBtcSt.json.data.valid, true);

  const decLnSt = await eng.handle('POST', '/local-api/btc/decode-lightning', { raw_text: freshInv });
  assert.equal(decLnSt.json.data.valid, true);
  assert.equal(decLnSt.json.data.settlement_lane, 'LANE_B_ONCHAIN_FALLBACK');

  const prepSt = await eng.handle('POST', '/local-api/btc/prepare-p2wpkh-send', {
    utxos: [{ txid: '33'.repeat(32), vout: 0, value_sats: 50000, confirmed: true }],
    recipients: [{ address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', value_sats: '15000' }],
    change_address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    fee_rate_sat_per_vb: 5,
    sign_offline: true,
  });
  assert.equal(prepSt.json.ok, true);
  assert.equal(prepSt.json.data.signed.witnesses[0].self_verified, true);

  const ncSt = await eng.handle('POST', '/local-api/nc/live-audit', { m: 5, c_shared: 3, t: 1 });
  assert.equal(ncSt.json.ok, true);
  assert.equal(ncSt.json.data.nc3_provenance_quotient.hidden_aliasing_trap_exposed, true);
  assert.equal(ncSt.json.data.emergent_proposals_nc4_nc6.all_machine_verified, true);
  eng.wipe();

  // 2. Node OS Daemon + Localhost Bridge
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: 'td613_xxiii_test_secret_613',
  });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'td613_xxiii_test_secret_613' }),
    });
    const loginJson = await loginRes.json();
    assert.equal(loginJson.ok, true);
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const headers = { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };

    const openBr = await (await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: `# staged header\n${ABANDON_12}\n` }),
    })).json();
    assert.equal(openBr.ok, true);

    const prepBr = await (await fetch(`${bridge.baseUrl}/local-api/btc/prepare-p2wpkh-send`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        utxos: [{ txid: '44'.repeat(32), vout: 0, value_sats: 50000, confirmed: true }],
        recipients: [{ address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx', value_sats: '15000' }],
        change_address: 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
        fee_rate_sat_per_vb: 5,
        sign_offline: true,
      }),
    })).json();
    assert.equal(prepBr.ok, true);
    assert.equal(prepBr.data.signed.witnesses[0].self_verified, true);

    const ncBr = await (await fetch(`${bridge.baseUrl}/local-api/nc/live-audit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ m: 6, c_shared: 2, t: 2 }),
    })).json();
    assert.equal(ncBr.ok, true);
    assert.equal(ncBr.data.nc3_provenance_quotient.provenance_quotient_safe, false);
    assert.equal(ncBr.data.accepted_nc4_nc6_suite.status, 'ACCEPTED_SYSTEM_INTEGRATED');
    assert.equal(ncBr.data.emergent_proposals_nc7_nc9.status, 'PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION');
  } finally {
    await bridge.close();
  }
});

test('RPB-B-0.XXV & XXVI: Flow-Core UI/UX controls, Handguide verbatim preservation & Handoff v2.1 27-row contract', () => {
  const wbSrc = fs.readFileSync(path.resolve('app/wild-field/recon-salon/live-operator-workbench.js'), 'utf8');
  for (const id of [
    'chk-pedagogue-comfort',
    'flow-core-breadcrumb',
    'live-3file-dock-card',
    'live-in-btc-dest-file',
    'live-in-ln-invoice-file',
    'btn-live-unselect-all-profiles',
    'btn-live-mix-btc',
    'btn-live-reset-matrix-filters',
    'btn-run-nc-live-audit',
    'live-btc-ln-guided-card',
    'btn-btc-amt-lower',
    'btn-btc-amt-raise',
    'btn-btc-amt-max',
    'chk-btc-mix-mode',
    'btn-live-btc-verify-plan',
    'btn-live-btc-broadcast',
    'btn-live-btc-cancel-draft',
    'btn-live-ln-pay',
  ]) {
    assert.ok(wbSrc.includes(id), `Room 5 UI missing required Flow-Core control: ${id}`);
  }
  // Pass-1 sub-redpen regression guards (RPB-B-0.XXIV-S01 & RPB-B-0.XXV-S01)
  assert.ok(wbSrc.includes('preservedTargets') && wbSrc.includes('liveOp.btcDestDecodeResult = preservedTargets.btcDestDecodeResult'), 'Must preserve Files 2 & 3 across File 1 openSession');
  assert.ok(wbSrc.includes('#live-btc-src-addr') && wbSrc.includes('btcSendAmountSats: liveOp.btcSendAmountSats'), 'Must sync Guided BTC inputs on tab switch and snapshot');

  const handguide = fs.readFileSync(path.resolve("docs/research/wild-field/house-of-many-addresses/TD613 December Entrant Challenge No. 4's Handguide to Success.md"), 'utf8');
  assert.ok(handguide.includes('Metamax'), 'Handguide must preserve verbatim entrant hint spelling');
  assert.ok(handguide.includes('Guided 3-File Trial Dock'), 'Handguide must document 3-file dock');
  assert.ok(handguide.includes('LANE_B_ONCHAIN_FALLBACK'), 'Handguide must document Lightning settlement lanes');
  assert.ok(handguide.includes('NE-13'), 'Handguide must preserve all 13 non-equivalence laws');

  const handoff = fs.readFileSync(path.resolve('docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_RPB_B0_EMERGENCE_HQ_TRIAL_FLIGHT_HANDOFF.md'), 'utf8');
  assert.ok(handoff.includes('27/27 PASS'), 'Handoff v2.1 must record 27/27 PASS readiness');
  assert.ok(handoff.includes('HELD'), 'Handoff v2.1 must preserve RPB-B-0 = HELD');
  assert.ok(handoff.includes('NC-4') && handoff.includes('NC-5') && handoff.includes('NC-6'), 'Handoff v2.1 must include NC-4..NC-6');
});
