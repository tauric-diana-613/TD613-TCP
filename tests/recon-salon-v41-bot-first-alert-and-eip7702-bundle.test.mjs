import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CANONICAL_ATOMIC_RESCUE_LEG_ORDER,
  CANONICAL_EIP7702_FIVE_CHAIN_IDS,
  CANONICAL_L2_SINGLE_TX_RESCUE_LEG_ORDER,
  EIP7702_BUNDLE_SUBMISSION_MODES,
  EIP7702_MIN_CLEAR_GAS_LIMIT,
  L2_NON_PBS_EIP7702_CHAIN_IDS,
  SOLANA_SYSTEM_PROGRAM_ID,
  TD613_ATOMIC_RESCUE_CONFIRMATION_SCHEMA,
  TD613_ATOMIC_RESCUE_PACKET_SCHEMA,
  analyzeEvmBytecodeStatic,
  classifyTransferAutomationSurface,
  compareEip7702DelegateEpochs,
  compileTd613AtomicRescuePacket,
  detectBotMonitoringFirstAlerts,
  harvestBitcoinAddressesLive,
  planAtomicEip7702ClearAndRescueBundle,
  synthesizePuzzleFindings,
  verifyAndConfirmTd613AtomicRescuePacket,
  verifyPacketCasAgainstLiveHead,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { NonceRegistry } from '../app/engine/phase5-relation-crypto.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';

const TARGET_EOA = '0x4DE23f3f0Fb3318287378AdbdE030cf61714b2f3';
const SPONSOR_EOA = '0x1111111111111111111111111111111111111111';
const SAFE_SINK = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
const MAINNET_USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';
const DELEGATE_CODE_HEX = '0xef010068556d641d419817b3a8ddc9418a84352c93fb95';

test('RPB-B-0.XXIX: Universal First-Alert detects all 6 cross-chain bot-monitoring pre-signal classes & passes clean negative control', () => {
  const clean = detectBotMonitoringFirstAlerts({
    evmRows: [{
      chain_id: 'evm:11155111',
      address: SAFE_SINK,
      balance_wei: '100000000000000000',
      tx_count: 3,
      code_hex: '0x',
      eip7702_delegated: false,
      token_balances: [],
    }],
    solRows: [{
      chain_id: 'sol:mainnet',
      address: 'SystemOk11111111111111111111111111111111111',
      balance_lamports: '5000000',
      owner_program: SOLANA_SYSTEM_PROGRAM_ID,
      solana_assign_hijack_risk: false,
    }],
    btcRows: [{
      chain_id: 'btc:mainnet',
      address: 'bc1qclean0000000000000000000000000000000000',
      balance_sats: '50000',
      tx_count: 1,
      transactions: [],
    }],
  });
  assert.equal(clean.alert_triggered, false);
  assert.equal(clean.pedagogue_stopping_condition_triggered, false);
  assert.equal(clean.consequence_informed_human_closure_required, false);
  assert.equal(clean.autonomous_interaction_block_imposed, false);
  assert.equal(clean.laboratory_study_unobstructed, true);
  assert.equal(clean.highest_severity, 'NONE');
  assert.equal(clean.signal_count, 0);

  const liveStyle = detectBotMonitoringFirstAlerts({
    evmRows: [{
      chain_id: 'evm:1',
      address: TARGET_EOA,
      balance_wei: '0',
      tx_count: 822368,
      code_hex: DELEGATE_CODE_HEX,
      eip7702_delegated: true,
      eip7702_delegate_target: '0x68556d641d419817b3a8ddc9418a84352c93fb95',
      token_balances: [{ token: MAINNET_USDT, raw_balance: '3943054371', nonzero: true }],
    }],
    simulations: [{
      chain_id: 'evm:1',
      from: TARGET_EOA,
      nonce_latest: 822368,
      nonce_pending: 822370,
      pending_nonce_gap: 2,
      from_eip7702_delegated: false,
    }],
    contractAudits: [{
      chain_id: 'evm:1',
      contract_address: '0x68556d641d419817b3a8ddc9418a84352c93fb95',
      outer_bytecode_analysis: { opcode_flags: { uses_tx_origin_0x32: true } },
    }],
    solRows: [{
      chain_id: 'sol:mainnet',
      address: 'BXB4fSU7g7gF1Kkb9PfHhL196e7wgVpGyXQDvCZzhPTN',
      balance_lamports: '8101368187',
      owner_program: '8s5cBSLFUAn2KhHZ9M4mmtbMJm17HFAonNwVB6z1j68t',
      solana_assign_hijack_risk: true,
    }],
    btcRows: [{
      chain_id: 'btc:mainnet',
      address: '1CkMVYXFzx9WiWXmBMHYnDttwDfeoyWgWX',
      balance_sats: '0',
      tx_count: 20,
      transactions: [
        {
          txid: '835b8e26b23485f55337f74f168c00ffe2a01d9e232b573d2501a0cb1ae395cc',
          status: { block_height: 960619 },
          vin: [],
          vout: [{ scriptpubkey_address: '1CkMVYXFzx9WiWXmBMHYnDttwDfeoyWgWX', value: 15966, scriptpubkey_type: 'p2pkh' }],
          fee: 812,
        },
        {
          txid: 'ac236ab5130822acd2c665716a5955efd7dfc62ba4087d03c6298c0c4cd1e168',
          status: { block_height: 960619 },
          vin: [{ prevout: { scriptpubkey_address: '1CkMVYXFzx9WiWXmBMHYnDttwDfeoyWgWX', value: 15966 } }],
          vout: [{ scriptpubkey_type: 'op_return', value: 0 }],
          fee: 15966,
        },
      ],
    }],
  });

  assert.equal(liveStyle.schema, 'td613.hma.bot-monitoring-first-alert/v1');
  assert.equal(liveStyle.redpen_id, 'RPB-B-0.XXIX');
  assert.equal(liveStyle.alert_triggered, true);
  assert.equal(liveStyle.pedagogue_stopping_condition_triggered, true);
  assert.equal(liveStyle.consequence_informed_human_closure_required, true);
  assert.equal(liveStyle.autonomous_interaction_block_imposed, false);
  assert.equal(liveStyle.laboratory_study_unobstructed, true);
  assert.equal(liveStyle.public_mempool_funding_consequence_warning, true);
  assert.equal(liveStyle.highest_severity, 'CRITICAL');
  const cats = new Set(liveStyle.signals.map((s) => s.category));
  assert.ok(cats.has('EVM_EIP7702_DELEGATED_SWEEPER'));
  assert.ok(cats.has('EVM_EIP7702_ZERO_ETH_TOKEN_BAIT'));
  assert.ok(cats.has('EVM_HIGH_TX_ZERO_ETH_SWEEPER_FOOTPRINT'));
  assert.ok(cats.has('EVM_PENDING_NONCE_RACE_NC7'));
  assert.ok(cats.has('EVM_BYTECODE_TX_ORIGIN_OR_AUTOMATION_TRAP'));
  assert.ok(cats.has('SOLANA_ASSIGN_NON_SYSTEM_OWNER_HONEYPOT'));
  assert.ok(cats.has('BTC_SAME_BLOCK_SWEEP_OR_OP_RETURN_BURN'));
  assert.equal(liveStyle.zeta_bo_obstruction_map.h2_ns03_destructive_interference, true);
  assert.equal(liveStyle.zeta_bo_obstruction_map.fadt_balance_only_fiber_collapse, true);
  assert.equal(liveStyle.zeta_bo_obstruction_map.nc5_order_a_code_or_owner_lift_triggered, true);
  assert.equal(liveStyle.zeta_bo_obstruction_map.nc7_non_abelian_mempool_holonomy_triggered, true);
  assert.equal(liveStyle.pre_signal_study_dossier.zero_eth_token_bait_addresses.length, 1);

  // Confirm synthesizePuzzleFindings automatically surfaces Priority-0 First-Alert
  const synth = synthesizePuzzleFindings({
    evmHarvests: [{
      rpc_url: 'https://ethereum-rpc.publicnode.com',
      rows: [{
        chain_id: 'evm:1',
        address: TARGET_EOA,
        balance_wei: '0',
        tx_count: 822368,
        code_hex: DELEGATE_CODE_HEX,
        eip7702_delegated: true,
        eip7702_delegate_target: '0x68556d641d419817b3a8ddc9418a84352c93fb95',
        token_balances: [{ token: MAINNET_USDT, raw_balance: '3943054371', nonzero: true }],
        active: true,
      }],
    }],
  });
  assert.equal(synth.first_alert_bot_monitoring.alert_triggered, true);
  assert.equal(synth.next_actions[0].priority, 0);
  assert.match(synth.next_actions[0].action, /FIRST-ALERT STOPPING CONDITION/i);

  // Confirm multi-epoch EIP-7702 delegate churn analyzer (NC-10 candidate witness)
  const churn = compareEip7702DelegateEpochs([
    { observed_at_utc: '2026-12-21T16:55:00Z', address: TARGET_EOA, nonce: 822368, code_hex: '0xef010068556d641d419817b3a8ddc9418a84352c93fb95' },
    { observed_at_utc: '2026-12-24T17:15:00Z', address: TARGET_EOA, nonce: 833033, code_hex: '0xef01008a67b5020ee254ef48e3b6a04927f39baf7e408a' },
  ]);
  assert.equal(churn.delegate_mutated, true);
  assert.equal(churn.nonce_delta, 10665);
  assert.equal(churn.authority_regime, 'NON_STATIONARY_MULTI_BOT_DELEGATE_CHURN');
  assert.equal(churn.unique_delegates.length, 2);
});

test('RPB-B-0.XXVIII: Atomic EIP-7702 Bundle Planner verifies SPONSOR vs SELF double-nonce math, USDT advisory & all fail-closed controls', () => {
  // 1. Authorized Sepolia SPONSOR_SUBMITTED_SET_CODE (default)
  const sepoliaSponsor = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 12,
    targetNoncePending: 12,
    targetTxCount: 12,
    operatorConfirmedSoleOwnership: true,
    relayUrl: 'https://relay-sepolia.flashbots.net',
    submissionMode: 'SPONSOR_SUBMITTED_SET_CODE',
    targetBlockNumber: 7500000,
    gasLimitClearDelegation: 21000, // deliberately under-specified -> clamped to 46,000 floor!
    gasLimitRescueTransfer: 70000,
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '1000000',
  });
  assert.equal(sepoliaSponsor.schema, 'td613.hma.eip7702-atomic-bundle-plan/v2');
  assert.equal(sepoliaSponsor.laboratory_study_unobstructed, true);
  assert.equal(sepoliaSponsor.autonomous_veto_imposed, false);
  assert.equal(sepoliaSponsor.stopping_condition_state, 'HUMAN_CONSEQUENCE_ACKNOWLEDGED_PLAN_READY');
  assert.equal(sepoliaSponsor.plan_admissible_for_dry_run, true);
  assert.equal(sepoliaSponsor.human_closure_ready_for_relay_plan, true);
  assert.equal(sepoliaSponsor.public_mempool_broadcast_permitted, false);
  assert.equal(sepoliaSponsor.intermediate_funded_state_exposed, false);
  assert.equal(sepoliaSponsor.signed_raw_txs_generated, false);
  assert.equal(sepoliaSponsor.live_broadcast_performed, false);
  assert.equal(sepoliaSponsor.bundle_spec.ordered_legs[1].tx_sender, SPONSOR_EOA);
  assert.equal(sepoliaSponsor.bundle_spec.ordered_legs[1].auth_nonce, 12);
  assert.equal(sepoliaSponsor.bundle_spec.ordered_legs[1].eip7702_double_nonce_rule_applied, false);
  assert.equal(sepoliaSponsor.bundle_spec.ordered_legs[1].gas_limit, EIP7702_MIN_CLEAR_GAS_LIMIT);
  assert.equal(sepoliaSponsor.bundle_spec.ordered_legs[2].tx_nonce, 13);
  assert.match(sepoliaSponsor.non_standard_erc20_void_return_advisory, /MAINNET_USDT_VOID_RETURN_TRANSFER/);

  // 2. Authorized Sepolia TARGET_SELF_SUBMITTED_SET_CODE (Pectra double-nonce rule: n / n+1 / n+2)
  const sepoliaSelf = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 12,
    targetNoncePending: 12,
    targetTxCount: 12,
    operatorConfirmedSoleOwnership: true,
    relayUrl: 'https://relay-sepolia.flashbots.net',
    submissionMode: 'TARGET_SELF_SUBMITTED_SET_CODE',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '1000000',
  });
  assert.equal(sepoliaSelf.plan_admissible_for_dry_run, true);
  assert.equal(sepoliaSelf.bundle_spec.ordered_legs[1].tx_sender, TARGET_EOA);
  assert.equal(sepoliaSelf.bundle_spec.ordered_legs[1].tx_nonce, 12);
  assert.equal(sepoliaSelf.bundle_spec.ordered_legs[1].auth_nonce, 13);
  assert.equal(sepoliaSelf.bundle_spec.ordered_legs[1].eip7702_double_nonce_rule_applied, true);
  assert.equal(sepoliaSelf.bundle_spec.ordered_legs[2].tx_nonce, 14);
  assert.ok(BigInt(sepoliaSelf.bundle_spec.sponsor_exact_gas_wei) > BigInt(sepoliaSponsor.bundle_spec.sponsor_exact_gas_wei));

  // 3. Mainnet Bot-Monitored Seed: Pedagogue Stopping Condition (pauses for consequence-informed human decision, never blocks lab study)
  const mainnetBotPaused = planAtomicEip7702ClearAndRescueBundle({
    chainId: 1,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 822368,
    targetNoncePending: 822368,
    targetTxCount: 822368,
    operatorConfirmedSoleOwnership: false,
    humanAcknowledgedBotConsequence: false,
    relayUrl: 'https://relay.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '3943054371',
  });
  assert.equal(mainnetBotPaused.laboratory_study_unobstructed, true);
  assert.equal(mainnetBotPaused.autonomous_veto_imposed, false);
  assert.equal(mainnetBotPaused.plan_admissible_for_dry_run, true);
  assert.equal(mainnetBotPaused.stopping_condition_state, 'PAUSED_FOR_CONSEQUENCE_INFORMED_HUMAN_DECISION');
  assert.equal(mainnetBotPaused.human_closure_ready_for_relay_plan, false);
  assert.ok(mainnetBotPaused.pedagogue_consequence_advisories.includes('SOLE_OWNERSHIP_HUMAN_ATTESTATION_PENDING'));
  assert.ok(mainnetBotPaused.pedagogue_consequence_advisories.includes('BOT_MONITORED_CONSEQUENCE_ACKNOWLEDGMENT_PENDING'));
  assert.equal(mainnetBotPaused.first_alert_assessment.highest_severity, 'CRITICAL');

  // With explicit human consequence acknowledgment + sole-ownership attestation, planner yields plan-ready (still strictly non-signing/non-broadcasting)
  const mainnetHumanAck = planAtomicEip7702ClearAndRescueBundle({
    chainId: 1,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 822368,
    targetNoncePending: 822368,
    targetTxCount: 822368,
    operatorConfirmedSoleOwnership: true,
    humanAcknowledgedBotConsequence: true,
    relayUrl: 'https://relay.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '3943054371',
  });
  assert.equal(mainnetHumanAck.stopping_condition_state, 'HUMAN_CONSEQUENCE_ACKNOWLEDGED_PLAN_READY');
  assert.equal(mainnetHumanAck.human_closure_ready_for_relay_plan, true);
  assert.equal(mainnetHumanAck.autonomous_veto_imposed, false);
  assert.equal(mainnetHumanAck.signed_raw_txs_generated, false);
  assert.equal(mainnetHumanAck.live_broadcast_performed, false);

  // 4. Hostile negative controls (relay mismatch, public RPC, NC-7 order, pending gap, delegated sink, self-loop, sponsor==target)
  const relayMismatch = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    relayUrl: 'https://relay.flashbots.net', // Mainnet relay on Sepolia!
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '100',
  });
  assert.ok(relayMismatch.dry_run_blockers.includes('RELAY_CHAIN_ID_MISMATCH'));

  const hostile = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: TARGET_EOA,
    safeSinkAddress: TARGET_EOA,
    targetCodeHex: DELEGATE_CODE_HEX,
    sinkCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 5,
    targetNoncePending: 7,
    relayUrl: 'https://ethereum-rpc.publicnode.com',
    legOrder: [CANONICAL_ATOMIC_RESCUE_LEG_ORDER[0], CANONICAL_ATOMIC_RESCUE_LEG_ORDER[2], CANONICAL_ATOMIC_RESCUE_LEG_ORDER[1]],
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '0',
  });
  assert.equal(hostile.plan_admissible_for_dry_run, false);
  for (const code of [
    'SAFE_SINK_EQUALS_TARGET_EOA',
    'SPONSOR_EQUALS_COMPROMISED_TARGET',
    'SAFE_SINK_IS_EIP7702_DELEGATED',
    'PUBLIC_MEMPOOL_RELAY_REJECTED',
    'NC7_HOLONOMY_ORDER_VIOLATION',
    'PENDING_NONCE_GAP_DETECTED',
    'INVALID_RESCUE_AMOUNT_UINT256',
  ]) {
    assert.ok(hostile.dry_run_blockers.includes(code), `expected blocker ${code}`);
  }
});

test('RPC-2: harvestBitcoinAddressesLive uses Blockstream activeBase for /txs/mempool after 429 fallback', async () => {
  const seenUrls = [];
  const res = await harvestBitcoinAddressesLive({
    addresses: ['bc1qmempoolfallbacktest'],
    fetchImpl: async (url) => {
      const u = String(url);
      seenUrls.push(u);
      if (u.startsWith('https://mempool.space/api')) return new Response('rate limit', { status: 429 });
      if (u.endsWith('/txs/chain')) return new Response('[]', { status: 200 });
      if (u.endsWith('/txs/mempool')) return new Response('[{"txid":"mem1"}]', { status: 200 });
      return new Response(JSON.stringify({
        address: 'bc1qmempoolfallbacktest',
        chain_stats: { tx_count: 0, funded_txo_sum: 0, spent_txo_sum: 0 },
        mempool_stats: { tx_count: 1, funded_txo_sum: 1000, spent_txo_sum: 0 },
      }), { status: 200 });
    },
  });
  assert.equal(res.rows[0].error, null);
  assert.ok(seenUrls.includes('https://blockstream.info/api/address/bc1qmempoolfallbacktest/txs/mempool'));
  assert.ok(!seenUrls.includes('https://mempool.space/api/address/bc1qmempoolfallbacktest/txs/mempool'));
});

test('RPB-B-0.XXVIII & XXIX: 3-runtime parity across standalone-engine & Node OS daemon bridge', async () => {
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const stAlert = await engine.handle('POST', '/local-api/security/bot-monitoring-first-alert', {
    evm_rows: [{ chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', tx_count: 822368, code_hex: DELEGATE_CODE_HEX, eip7702_delegated: true }],
  });
  assert.equal(stAlert.status, 200);
  assert.equal(stAlert.json.data.alert_triggered, true);
  assert.equal(stAlert.json.data.highest_severity, 'CRITICAL');

  const stBundle = await engine.handle('POST', '/local-api/evm/plan-atomic-eip7702-bundle', {
    chain_id: 11155111,
    target_eoa: TARGET_EOA,
    sponsor_address: SPONSOR_EOA,
    safe_sink_address: SAFE_SINK,
    target_code_hex: DELEGATE_CODE_HEX,
    target_nonce_latest: 4,
    target_nonce_pending: 4,
    operator_confirmed_sole_ownership: true,
    relay_url: 'https://relay-sepolia.flashbots.net',
    erc20_contract: MAINNET_USDT,
    erc20_amount_base_units: '500000',
  });
  assert.equal(stBundle.status, 200);
  assert.equal(stBundle.json.data.plan_admissible_for_dry_run, true);
  assert.equal(stBundle.json.data.human_closure_ready_for_relay_plan, true);
  assert.equal(stBundle.json.data.autonomous_veto_imposed, false);

  const secret = 'td613_test_secret_rpb_b0_xxix_parity_001';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const loginJson = await loginRes.json();
    const csrf = loginJson.csrf_token;
    const headers = { 'Content-Type': 'application/json', Origin: bridge.baseUrl, Cookie: cookie, 'X-TD613-Local-CSRF': csrf };

    const brAlert = await fetch(`${bridge.baseUrl}/local-api/security/bot-monitoring-first-alert`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        evm_rows: [{ chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', tx_count: 822368, code_hex: DELEGATE_CODE_HEX, eip7702_delegated: true }],
      }),
    }).then((r) => r.json());
    assert.equal(brAlert.ok, true);
    assert.equal(brAlert.data.alert_triggered, true);
    assert.equal(brAlert.data.highest_severity, 'CRITICAL');

    const brBundle = await fetch(`${bridge.baseUrl}/local-api/evm/plan-atomic-eip7702-bundle`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        chain_id: 11155111,
        target_eoa: TARGET_EOA,
        sponsor_address: SPONSOR_EOA,
        safe_sink_address: SAFE_SINK,
        target_code_hex: DELEGATE_CODE_HEX,
        target_nonce_latest: 4,
        target_nonce_pending: 4,
        operator_confirmed_sole_ownership: true,
        relay_url: 'https://relay-sepolia.flashbots.net',
        erc20_contract: MAINNET_USDT,
        erc20_amount_base_units: '500000',
      }),
    }).then((r) => r.json());
    assert.equal(brBundle.ok, true);
    assert.equal(brBundle.data.plan_admissible_for_dry_run, true);
    assert.equal(brBundle.data.human_closure_ready_for_relay_plan, true);
    assert.equal(brBundle.data.autonomous_veto_imposed, false);
    assert.equal(brBundle.data.bundle_spec.ordered_legs[2].tx_nonce, 5);

    // 3-runtime parity on POST /local-api/evm/compile-td613-atomic-packet
    const packetReq = {
      chain_id: 11155111,
      target_eoa: TARGET_EOA,
      sponsor_address: SPONSOR_EOA,
      safe_sink_address: SAFE_SINK,
      target_code_hex: DELEGATE_CODE_HEX,
      target_nonce_latest: 4,
      target_nonce_pending: 4,
      target_block_number: 7500100,
      operator_confirmed_sole_ownership: true,
      relay_url: 'https://relay-sepolia.flashbots.net',
      erc20_contract: MAINNET_USDT,
      erc20_amount_base_units: '500000',
      context_nonce: '0123456789abcdef0123456789abcdef',
      created_at_utc: '2026-12-24T17:30:00.000Z',
    };
    const stPkt = await engine.handle('POST', '/local-api/evm/compile-td613-atomic-packet', packetReq);
    assert.equal(stPkt.status, 200);
    assert.equal(stPkt.json.data.schema, TD613_ATOMIC_RESCUE_PACKET_SCHEMA);
    assert.equal(stPkt.json.data.signed_raw_txs_generated, false);
    assert.equal(stPkt.json.data.live_broadcast_performed, false);

    const brPkt = await fetch(`${bridge.baseUrl}/local-api/evm/compile-td613-atomic-packet`, {
      method: 'POST',
      headers,
      body: JSON.stringify(packetReq),
    }).then((r) => r.json());
    assert.equal(brPkt.ok, true);
    assert.equal(brPkt.data.schema, TD613_ATOMIC_RESCUE_PACKET_SCHEMA);
    // Deterministic TD613-CJ-1 SHA-256 parity across Standalone Engine & Node OS Bridge!
    assert.equal(brPkt.data.packet_digest, stPkt.json.data.packet_digest);
    assert.equal(brPkt.data.ordered_route_sequence.sequence_digest, stPkt.json.data.ordered_route_sequence.sequence_digest);
  } finally {
    await bridge.close();
  }
});

test('RPB-B-0.XXIX Hardening: classifyTransferAutomationSurface catches all 3 live mainnet delegate archetypes & hardened First-Alert FADT/Tier2/Tier3/Churn/BTC-Breadth', () => {
  // 1. Live mainnet delegate 0x8a67b5... (stateless zero-selector tx.origin fallback sweeper)
  const statelessFallback = classifyTransferAutomationSurface({
    bytecodeAnalysis: {
      is_contract: true,
      opcode_flags: { uses_tx_origin_0x32: true, uses_sstore_0x55: false, uses_block_number_0x43: false, uses_timestamp_0x42: false },
      known_selectors: [],
      unknown_selectors: [],
    },
  });
  assert.equal(statelessFallback.risk_tier, 'CRITICAL_STATELESS_FALLBACK_SWEEPER');
  assert.ok(statelessFallback.vectors.includes('STATELESS_TX_ORIGIN_FALLBACK_SWEEPER'));

  // 2. Live mainnet delegate 0x88cf07... (block-gated custom delegate)
  const blockGated = classifyTransferAutomationSurface({
    bytecodeAnalysis: {
      is_contract: true,
      opcode_flags: { uses_tx_origin_0x32: false, uses_sstore_0x55: true, uses_block_number_0x43: true, uses_timestamp_0x42: false },
      known_selectors: [],
      unknown_selectors: ['0x11111111', '0x22222222', '0x33333333'],
    },
  });
  assert.equal(blockGated.risk_tier, 'ELEVATED_AUTOMATION');
  assert.ok(blockGated.vectors.includes('BLOCK_OR_TIME_GATED_CUSTOM_DELEGATE'));

  // 3. Live mainnet delegate 0x68556d... (stateful obfuscated owner sweeper)
  const obfuscatedOwner = classifyTransferAutomationSurface({
    bytecodeAnalysis: {
      is_contract: true,
      opcode_flags: { uses_tx_origin_0x32: false, uses_sstore_0x55: true, uses_block_number_0x43: false, uses_timestamp_0x42: false },
      known_selectors: [{ selector: '0x8da5cb5b', signature: 'owner()' }, { selector: '0xf2fde38b', signature: 'transferOwnership(address)' }],
      unknown_selectors: ['0xaaaaaaaa', '0xbbbbbbbb', '0xcccccccc', '0xdddddddd', '0xeeeeeeee', '0xffffffff'],
    },
  });
  assert.equal(obfuscatedOwner.risk_tier, 'ELEVATED_AUTOMATION');
  assert.ok(obfuscatedOwner.vectors.includes('STATEFUL_OBFUSCATED_OWNER_SWEEPER'));

  // 4. Clean contract negative control stays BASELINE
  const cleanContract = classifyTransferAutomationSurface({
    bytecodeAnalysis: {
      is_contract: true,
      opcode_flags: { uses_tx_origin_0x32: false, uses_sstore_0x55: false, uses_block_number_0x43: false, uses_timestamp_0x42: false },
      known_selectors: [{ selector: '0x06fdde03', signature: 'name()' }],
      unknown_selectors: [],
    },
  });
  assert.equal(cleanContract.risk_tier, 'BASELINE');
  assert.equal(cleanContract.automation_detected, false);

  // 5. Hardened First-Alert: Solana Tier-2 BPF vs Tier-3 bricked, delegateSnapshots churn, BTC multi-branch, stateless contractAudit, live Dollhouse FADT audit
  const hardened = detectBotMonitoringFirstAlerts({
    contractAudits: [{
      chain_id: 'evm:1',
      contract_address: '0x8a67b5020ee254ef48e3b6a04927f39baf7e408a',
      outer_bytecode_analysis: {
        is_contract: true,
        opcode_flags: { uses_tx_origin_0x32: true, uses_sstore_0x55: false },
        known_selectors: [],
        unknown_selectors: [],
      },
    }],
    delegateSnapshots: [
      { observed_at_utc: '2026-12-21T16:55:00Z', address: TARGET_EOA, nonce: 822368, code_hex: '0xef010068556d641d419817b3a8ddc9418a84352c93fb95' },
      { observed_at_utc: '2026-12-24T17:15:00Z', address: TARGET_EOA, nonce: 833033, code_hex: '0xef01008a67b5020ee254ef48e3b6a04927f39baf7e408a' },
    ],
    solRows: [
      {
        chain_id: 'sol:mainnet',
        address: 'LARJqGKh11111111111111111111111111111111111',
        balance_lamports: '195000000',
        owner_program: 'Sig9GJN6wztuKj6BiaWjCRYAavAJULSwBs12ad5rpqn',
        owner_executable: true,
        owner_loader: 'BPFLoaderUpgradeab1e11111111111111111111111',
        solana_assign_hijack_risk: true,
      },
      {
        chain_id: 'sol:mainnet',
        address: 'BXB4fSU7g7gF1Kkb9PfHhL196e7wgVpGyXQDvCZzhPTN',
        balance_lamports: '8101368187',
        owner_program: '8s5cBSLFUAn2KhHZ9M4mmtbMJm17HFAonNwVB6z1j68t',
        owner_executable: false,
        owner_loader: SOLANA_SYSTEM_PROGRAM_ID,
        solana_assign_hijack_risk: true,
      },
    ],
    btcRows: [
      { chain_id: 'btc:mainnet', address: '1AddrOne00000000000000000000000001', balance_sats: '0', tx_count: 4, transactions: [] },
      { chain_id: 'btc:mainnet', address: 'bc1qaddrtwo0000000000000000000000002', balance_sats: '0', tx_count: 3, transactions: [] },
      { chain_id: 'btc:mainnet', address: '3AddrThree000000000000000000000003', balance_sats: '0', tx_count: 2, transactions: [] },
    ],
  });

  const cats = new Set(hardened.signals.map((s) => s.category));
  assert.ok(cats.has('EVM_BYTECODE_TX_ORIGIN_OR_AUTOMATION_TRAP'));
  assert.ok(cats.has('EVM_EIP7702_NON_STATIONARY_DELEGATE_CHURN'));
  assert.ok(cats.has('SOLANA_ASSIGN_UPGRADEABLE_BPF_PROGRAM_TRAP'));
  assert.ok(cats.has('SOLANA_ASSIGN_PERMANENTLY_BRICKED_EOA_BAIT'));
  assert.ok(cats.has('BTC_MULTI_BRANCH_SWEPT_SEED_PATTERN'));

  const statelessSig = hardened.signals.find((s) => s.signal_id === 'EVM_CONTRACT_TRAP:0x8a67b5020ee254ef48e3b6a04927f39baf7e408a');
  assert.equal(statelessSig.severity, 'CRITICAL');
  assert.equal(statelessSig.observed_metrics.automation_risk_tier, 'CRITICAL_STATELESS_FALLBACK_SWEEPER');
  assert.equal(hardened.pre_signal_study_dossier.btc_zero_balance_active_address_count, 3);
  assert.equal(hardened.pre_signal_study_dossier.epoch_churn_audit.delegate_mutated, true);

  // Verify live Dollhouse FADT audit attached to First-Alert
  assert.equal(hardened.fadt_audit.schema, 'td613.thoma.fadt-bait-quotient-audit/v1');
  assert.deepEqual(hardened.fadt_audit.balance_only_fiber_bounds.intersection_support, ['READ_ONLY_FORENSIC_STUDY']);
  assert.ok(hardened.fadt_audit.balance_only_fiber_bounds.irreducible_gap_cardinality >= 4);
  assert.equal(hardened.fadt_audit.balance_only_fiber_bounds.exact_descent_exists, false);
  assert.equal(hardened.fadt_audit.order_a_coordinate_recovery.status, 'RESTORING_COORDINATE_EXTENSION_FOUND');
  assert.equal(hardened.fadt_audit.naive_public_funding_discrepancy.universally_sound, false);
  assert.equal(hardened.fadt_audit.naive_public_funding_discrepancy.identity_verified, true);
});

test('RPB-B-0.XXVIII Packetization Engine: TD613-CJ-1 + Ash-Keep chain + Portable Loom CAS + Phase 5 NonceRegistry + all 4 hostile controls', async () => {
  const baseArgs = {
    chainId: 1,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: '0xef010068556d641d419817b3a8ddc9418a84352c93fb95',
    targetNonceLatest: 822368,
    targetNoncePending: 822368,
    targetTxCount: 822368,
    targetBlockNumber: 24000000,
    maxBlockSpan: 2,
    operatorConfirmedSoleOwnership: true,
    humanAcknowledgedBotConsequence: true,
    relayUrl: 'https://relay.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '3943054371',
  };

  const packet = await compileTd613AtomicRescuePacket(baseArgs, {
    contextNonce: 'abcdef0123456789abcdef0123456789',
    createdAtUtc: '2026-12-21T16:55:00.000Z',
  });

  // Positive structural assertions
  assert.equal(packet.schema, TD613_ATOMIC_RESCUE_PACKET_SCHEMA);
  assert.equal(packet.redpen_id, 'RPB-B-0.XXVIII');
  assert.equal(packet.state, 'PROPOSED');
  assert.equal(packet.weakening_permitted, false);
  assert.equal(packet.signed_raw_txs_generated, false);
  assert.equal(packet.live_broadcast_performed, false);
  assert.equal(packet.public_mempool_broadcast_permitted, false);
  assert.match(packet.packet_digest, /^sha256:[0-9a-f]{64}$/);
  assert.equal(packet.ordered_route_sequence.step_count, 3);
  assert.equal(packet.ordered_route_sequence.steps[0].transition_receipt_digest, null);
  assert.match(packet.ordered_route_sequence.steps[1].transition_receipt_digest, /^sha256:[0-9a-f]{64}$/);
  assert.match(packet.ordered_route_sequence.steps[2].transition_receipt_digest, /^sha256:[0-9a-f]{64}$/);
  assert.equal(packet.fadt_packet_audit.packetization_restores_exact_ordering_descent, true);
  assert.equal(packet.fadt_packet_audit.unpacketized_public_split_bounds.exact_descent_exists, false);
  assert.equal(packet.fadt_packet_audit.atomic_private_packet_bounds.exact_descent_exists, true);

  // Pedagogue pause without human confirmation
  const paused = await verifyAndConfirmTd613AtomicRescuePacket(packet, {
    explicitOperatorAction: false,
    humanAcknowledgedConsequences: false,
  });
  assert.equal(paused.ok, false);
  assert.equal(paused.status, 'PAUSED_FOR_CONSEQUENCE_INFORMED_HUMAN_DECISION');
  assert.equal(paused.autonomous_veto_imposed, false);

  // Positive control: matched CAS head + explicit human acknowledgment + Phase 5 NonceRegistry
  const registry = new NonceRegistry();
  const matchedLiveHead = {
    chain_id: 1,
    target_eoa: TARGET_EOA,
    observed_code_hex: '0xef010068556d641d419817b3a8ddc9418a84352c93fb95',
    observed_nonce_latest: 822368,
    current_block_number: 24000001,
  };
  const confirmed = await verifyAndConfirmTd613AtomicRescuePacket(packet, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
    liveHead: matchedLiveHead,
    nonceRegistry: registry,
    createdAtUtc: '2026-12-21T16:55:05.000Z',
  });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.status, 'HUMAN_CONFIRMED_PACKET');
  assert.equal(confirmed.cas_check.status, 'CAS_HEAD_MATCHED');
  assert.equal(confirmed.confirmation_receipt.schema, TD613_ATOMIC_RESCUE_CONFIRMATION_SCHEMA);
  assert.match(confirmed.confirmation_receipt.confirmation_digest, /^sha256:[0-9a-f]{64}$/);
  assert.equal(confirmed.signed_raw_txs_generated, false);
  assert.equal(confirmed.live_broadcast_performed, false);

  // Hostile Control 1: Replay with same context_nonce -> HOLD_NONCE_REUSE
  const replay = await verifyAndConfirmTd613AtomicRescuePacket(packet, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
    liveHead: matchedLiveHead,
    nonceRegistry: registry,
  });
  assert.equal(replay.ok, false);
  assert.equal(replay.status, 'HOLD_NONCE_REUSE');
  assert.ok(replay.failures.includes('CONTEXT_NONCE_ALREADY_CLAIMED'));

  // Hostile Control 2a: Reordered legs (Leg 1 <-> Leg 2 swapped) -> SEQUENCE_INTEGRITY_HOLD
  const reordered = structuredClone(packet);
  reordered.ordered_route_sequence.steps = [
    reordered.ordered_route_sequence.steps[0],
    reordered.ordered_route_sequence.steps[2],
    reordered.ordered_route_sequence.steps[1],
  ];
  const reorderedRes = await verifyAndConfirmTd613AtomicRescuePacket(reordered, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
  });
  assert.equal(reorderedRes.ok, false);
  assert.equal(reorderedRes.status, 'SEQUENCE_INTEGRITY_HOLD');

  // Hostile Control 2b: Truncated steps (Leg 1 dropped) -> SEQUENCE_INTEGRITY_HOLD
  const truncated = structuredClone(packet);
  truncated.ordered_route_sequence.steps = [
    truncated.ordered_route_sequence.steps[0],
    truncated.ordered_route_sequence.steps[2],
  ];
  const truncatedRes = await verifyAndConfirmTd613AtomicRescuePacket(truncated, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
  });
  assert.equal(truncatedRes.ok, false);
  assert.equal(truncatedRes.status, 'SEQUENCE_INTEGRITY_HOLD');
  assert.ok(truncatedRes.failures.includes('TRUNCATED_OR_EXTRA_STEPS'));

  // Hostile Control 3: Live Dec-21 -> Dec-24 delegate mutation + nonce advance + block expiry -> STALE_CHAIN_HEAD_CAS_MISMATCH
  const dec24LiveHead = {
    chain_id: 1,
    target_eoa: TARGET_EOA,
    observed_code_hex: '0xef01008a67b5020ee254ef48e3b6a04927f39baf7e408a',
    observed_nonce_latest: 833033,
    current_block_number: 24020000,
  };
  const casStandalone = verifyPacketCasAgainstLiveHead(packet, dec24LiveHead);
  assert.equal(casStandalone.cas_matched, false);
  assert.equal(casStandalone.status, 'STALE_CHAIN_HEAD_CAS_MISMATCH');
  assert.ok(casStandalone.mismatches.includes('DELEGATE_MUTATED_CAS_MISMATCH'));
  assert.ok(casStandalone.mismatches.includes('NONCE_ADVANCED_CAS_MISMATCH'));
  assert.ok(casStandalone.mismatches.includes('BLOCK_SPAN_EXPIRED_CAS_MISMATCH'));

  const staleConfirm = await verifyAndConfirmTd613AtomicRescuePacket(packet, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
    liveHead: dec24LiveHead,
  });
  assert.equal(staleConfirm.ok, false);
  assert.equal(staleConfirm.status, 'STALE_CHAIN_HEAD_CAS_MISMATCH');

  // Hostile Control 4: Post-digest payload byte tamper -> TAMPER_HOLD
  const tampered = structuredClone(packet);
  tampered.ordered_route_sequence.steps[0].payload.value_wei = '999999999999999999';
  const tamperedRes = await verifyAndConfirmTd613AtomicRescuePacket(tampered, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
  });
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.status, 'TAMPER_HOLD');
  assert.ok(tamperedRes.failures.includes('STEP_DIGEST_TAMPER:0'));
});

test('Payload 28 Hardening: Late-2026 opcodes (COINBASE 0x41, EIP-1153 TLOAD/TSTORE, CHAINID 0x46), cross-chain EIP-7702 replay, Terminate/Purge parity & Live NC-1..9 telemetry', async () => {
  // 1. Late-2026 bytecode scanner flags (COINBASE 0x41, CHAINID 0x46, BASEFEE 0x48, EXTCODEHASH 0x3f, TLOAD 0x5c, TSTORE 0x5d)
  const late2026Bytecode = '0x324146483f5c5df3';
  const staticAnalysis = analyzeEvmBytecodeStatic(late2026Bytecode);
  assert.equal(staticAnalysis.opcode_flags.uses_tx_origin_0x32, true);
  assert.equal(staticAnalysis.opcode_flags.uses_coinbase_0x41, true);
  assert.equal(staticAnalysis.opcode_flags.uses_chainid_0x46, true);
  assert.equal(staticAnalysis.opcode_flags.uses_basefee_0x48, true);
  assert.equal(staticAnalysis.opcode_flags.uses_extcodehash_0x3f, true);
  assert.equal(staticAnalysis.opcode_flags.uses_tload_0x5c, true);
  assert.equal(staticAnalysis.opcode_flags.uses_tstore_0x5d, true);
  assert.equal(staticAnalysis.opcode_flags.uses_sstore_0x55, false);

  const surf = classifyTransferAutomationSurface({ bytecodeAnalysis: staticAnalysis });
  assert.equal(surf.risk_tier, 'CRITICAL_STATELESS_FALLBACK_SWEEPER');
  assert.ok(surf.vectors.includes('STATELESS_TX_ORIGIN_FALLBACK_SWEEPER'));
  assert.ok(surf.vectors.includes('MEV_BUILDER_COINBASE_BRIBE_SWEEPER'));
  assert.ok(surf.vectors.includes('EIP1153_TRANSIENT_STORAGE_STATELESS_SWEEPER'));
  assert.ok(surf.vectors.includes('CROSS_CHAIN_EIP7702_CHAINID_AWARE_DELEGATE'));

  // 2. Cross-chain EIP-7702 wildcard replay (same EOA delegated on Ethereum + Base)
  const replayAlert = detectBotMonitoringFirstAlerts({
    evmRows: [
      { chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', tx_count: 10, code_hex: DELEGATE_CODE_HEX },
      { chain_id: 'evm:8453', address: TARGET_EOA, balance_wei: '0', tx_count: 2, code_hex: DELEGATE_CODE_HEX },
    ],
    contractAudits: [{
      chain_id: 'evm:1',
      contract_address: '0x84d05511614272694d3a9cebe896514dbde51f40',
      outer_bytecode_analysis: staticAnalysis,
    }],
  });
  const cats = new Set(replayAlert.signals.map((s) => s.category));
  assert.ok(cats.has('EVM_EIP7702_CROSS_CHAIN_WILDCARD_REPLAY'));
  const replaySig = replayAlert.signals.find((s) => s.category === 'EVM_EIP7702_CROSS_CHAIN_WILDCARD_REPLAY');
  assert.equal(replaySig.severity, 'CRITICAL');
  assert.deepEqual(replaySig.observed_metrics.delegated_chains, ['evm:1', 'evm:8453']);

  // 3. Operator Terminate & Purge UI contract (First-Alert + Packetizer + Observatory Verified Exit hook)
  const workbenchSrc = fs.readFileSync(new URL('../app/wild-field/recon-salon/live-operator-workbench.js', import.meta.url), 'utf8');
  const obsSrc = fs.readFileSync(new URL('../app/wild-field/recon-salon/observatory-app.js', import.meta.url), 'utf8');
  assert.match(workbenchSrc, /id="btn-terminate-purge-first-alert"/);
  assert.match(workbenchSrc, /id="btn-compile-td613-packet"/);
  assert.match(workbenchSrc, /id="btn-terminate-purge-packet"/);
  assert.match(workbenchSrc, /executeOperatorTerminateAndPurge/);
  assert.match(obsSrc, /onTerminateAndPurgeCase:\s*\(\)\s*=>\s*runHostedExitOrResetReconciliation\(\{\s*mode:\s*'VERIFIED_EXIT'\s*\}\)/);

  // 4. Live NC-1..NC-9 telemetry parity + live Daemon Terminate & Purge proof (401 post-logout + zeroized RAM)
  const ncReq = {
    matrix: {
      identifiers: [
        { family: 'EVM', address: TARGET_EOA },
        { family: 'BTC', address: '1CkMVYXFzx9WiWXmBMHYnDttwDfeoyWgWX' },
        { family: 'SOL', address: 'AFdhefjL3oBzg6s39fHe9amxeEg2zwQmr7DEiMnGF5Ph' },
      ],
    },
    evm_rows: [{ chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', code_hex: DELEGATE_CODE_HEX }],
    simulations: [{ chain_id: 'evm:1', from: TARGET_EOA, pending_nonce_gap: 2 }],
    delegate_snapshots: [
      { observed_at_utc: '2026-12-21T16:55:00Z', address: TARGET_EOA, nonce: 822368, code_hex: '0xef010068556d641d419817b3a8ddc9418a84352c93fb95' },
      { observed_at_utc: '2026-12-24T17:44:00Z', address: TARGET_EOA, nonce: 833110, code_hex: '0xef010084d05511614272694d3a9cebe896514dbde51f40' },
    ],
    packet_digest: 'sha256:8617d11aacad5367d46704f1ba8a089d18d87de113b46cd89cc03cc027d88da4',
    m: 3,
    c_shared: 0,
    t: 1,
  };
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const stNc = await engine.handle('POST', '/local-api/nc/live-audit', ncReq);
  assert.equal(stNc.status, 200);
  assert.equal(stNc.json.data.live_nc7_nc9_telemetry.nc7_live_holonomy.live_non_commutativity_observed, true);
  assert.equal(stNc.json.data.live_nc7_nc9_telemetry.nc8_live_derivation_surface.non_hardened_secp256k1_public_count, 2);
  assert.equal(stNc.json.data.live_nc7_nc9_telemetry.nc8_live_derivation_surface.hardened_slip0010_ed25519_public_count, 1);
  assert.equal(stNc.json.data.live_nc7_nc9_telemetry.nc9_live_commitment_acyclic.acyclic_commitment_hierarchy_verified, true);

  const secret = 'td613_test_secret_payload28_purge_001';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Origin: bridge.baseUrl, Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };

    // Open session with synthetic BIP-39 test vector so logout must actually zeroize daemon RAM
    const openRes = await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about' }),
    });
    assert.equal(openRes.status, 200);

    const brNc = await fetch(`${bridge.baseUrl}/local-api/nc/live-audit`, {
      method: 'POST',
      headers,
      body: JSON.stringify(ncReq),
    }).then((r) => r.json());
    assert.equal(brNc.ok, true);
    assert.equal(brNc.data.live_nc7_nc9_telemetry.nc7_live_holonomy.live_non_commutativity_observed, true);
    assert.ok(brNc.data.live_nc7_nc9_telemetry.nc9_live_commitment_acyclic.manifest_sha256);

    // Operator Terminate & Purge -> daemon zeroized + post-purge status false + stale cookie rejected 401
    const logoutJson = await fetch(`${bridge.baseUrl}/local-api/auth/logout`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    }).then((r) => r.json());
    assert.equal(logoutJson.ok, true);
    assert.equal(logoutJson.authenticated, false);
    assert.equal(logoutJson.daemon_zeroized, true);

    const statusAfter = await fetch(`${bridge.baseUrl}/local-api/status`, {
      headers: { Origin: bridge.baseUrl, Cookie: cookie },
    }).then((r) => r.json());
    assert.equal(statusAfter.authenticated, false);
    assert.equal(statusAfter.vault_session_active, false);
    assert.equal(statusAfter.vault_session_has_mnemonic, false);

    const staleReq = await fetch(`${bridge.baseUrl}/local-api/matrix/derive`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ count_per_profile: 1 }),
    });
    assert.equal(staleReq.status, 401);
  } finally {
    await bridge.close();
  }

  // 5. ZETA-BO P0/P1 fixes: live 3rd-epoch delegate 0x84d055... (initialize+destination forwarder), fail-closed empty CAS liveHead, and /local-api/evm/verify-td613-atomic-packet NonceRegistry replay hold
  const thirdEpochForwarder = classifyTransferAutomationSurface({
    bytecodeAnalysis: {
      is_contract: true,
      opcode_flags: { uses_sstore_0x55: true, uses_tx_origin_0x32: false },
      known_selectors: [{ selector: '0xc4d66de8', signature: 'initialize(address)' }, { selector: '0xb269681d', signature: 'destination()' }],
      unknown_selectors: [],
    },
  });
  assert.equal(thirdEpochForwarder.risk_tier, 'ELEVATED_AUTOMATION');
  assert.ok(thirdEpochForwarder.vectors.includes('INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE'));

  const pktCheck = await compileTd613AtomicRescuePacket({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 4,
    targetNoncePending: 4,
    operatorConfirmedSoleOwnership: true,
    relayUrl: 'https://relay-sepolia.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '500000',
  });
  const emptyCas = verifyPacketCasAgainstLiveHead(pktCheck, {});
  assert.equal(emptyCas.cas_matched, false);
  assert.ok(emptyCas.mismatches.includes('LIVE_HEAD_CODE_MISSING_CAS_HOLD'));
  assert.ok(emptyCas.mismatches.includes('LIVE_HEAD_NONCE_MISSING_CAS_HOLD'));

  const stVerify1 = await engine.handle('POST', '/local-api/evm/verify-td613-atomic-packet', {
    packet: pktCheck,
    explicit_operator_action: true,
    human_acknowledged_consequences: true,
    live_head: { chain_id: 11155111, target_eoa: TARGET_EOA, observed_code_hex: DELEGATE_CODE_HEX, observed_nonce_latest: 4, observed_nonce_pending: 4 },
  });
  assert.equal(stVerify1.status, 200);
  assert.equal(stVerify1.json.data.status, 'HUMAN_CONFIRMED_PACKET');

  const stVerifyReplay = await engine.handle('POST', '/local-api/evm/verify-td613-atomic-packet', {
    packet: pktCheck,
    explicit_operator_action: true,
    human_acknowledged_consequences: true,
    live_head: { chain_id: 11155111, target_eoa: TARGET_EOA, observed_code_hex: DELEGATE_CODE_HEX, observed_nonce_latest: 4, observed_nonce_pending: 4 },
  });
  assert.equal(stVerifyReplay.status, 400);
  assert.equal(stVerifyReplay.json.error_code, 'HOLD_NONCE_REUSE');
});

test('Late-2026 Predator Defenses (NC-20, NC-18, NC-15, NC-13, NC-10, NC-4-EXT): positive & hostile controls across analyzer, standalone engine, bridge & workbench', async () => {
  assert.deepEqual([...CANONICAL_EIP7702_FIVE_CHAIN_IDS], [1, 8453, 42161, 10, 137]);
  assert.ok(L2_NON_PBS_EIP7702_CHAIN_IDS.includes(8453));
  assert.ok(EIP7702_BUNDLE_SUBMISSION_MODES.includes('L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE'));
  assert.deepEqual([...CANONICAL_L2_SINGLE_TX_RESCUE_LEG_ORDER], ['SINGLE_TX_SPONSOR_EIP7702_RESCUE_DELEGATE_ATOMIC']);

  // 1. NC-15 Positive: Single-tx zero-ETH L2 sponsor rescue delegate compiles & verifies with 0 interleaving windows and 0 wei sent to target EOA
  const l2Packet = await compileTd613AtomicRescuePacket({
    chainId: 8453,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    targetNonceLatest: 9,
    targetNoncePending: 9,
    operatorConfirmedSoleOwnership: true,
    humanAcknowledgedBotConsequence: true,
    submissionMode: 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE',
    relayUrl: 'https://base-rpc.publicnode.com',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '2500000',
    preCallExtcodehashGuard: true,
    preExistingAllowanceSpenders: ['0x2222222222222222222222222222222222222222'],
    atomicAllowanceRevokeEnabled: true,
    delegateStorageIsolation: 'ERC7201_AND_EIP1153_TSTORE',
    perLegGasStipendCap: 120000,
  });
  assert.equal(l2Packet.bundle_plan.plan_admissible_for_dry_run, true);
  assert.equal(l2Packet.ordered_route_sequence.step_count, 1);
  assert.equal(l2Packet.ordered_route_sequence.steps[0].role, 'SINGLE_TX_SPONSOR_EIP7702_RESCUE_DELEGATE_ATOMIC');
  assert.equal(l2Packet.bundle_plan.bundle_spec.sponsor_exact_gas_wei, '0');
  assert.equal(l2Packet.nc15_l2_single_tx_atomicity.interleaving_windows, 0);
  assert.equal(l2Packet.nc15_l2_single_tx_atomicity.eoa_receives_eth_wei, '0');
  assert.equal(l2Packet.nc20_silent_skip_and_allowance_guard.pre_call_extcodehash_guard, true);
  assert.equal(l2Packet.nc20_silent_skip_and_allowance_guard.allowance_backdoor_closed, true);
  assert.equal(l2Packet.nc18_storage_and_gas_griefing_guard.storage_isolation_verified, true);
  assert.equal(l2Packet.nc18_storage_and_gas_griefing_guard.gas_stipend_cap_verified, true);

  const l2Confirmed = await verifyAndConfirmTd613AtomicRescuePacket(l2Packet, {
    explicitOperatorAction: true,
    humanAcknowledgedConsequences: true,
    liveHead: { chain_id: 8453, target_eoa: TARGET_EOA, observed_code_hex: DELEGATE_CODE_HEX, observed_nonce_latest: 9, observed_nonce_pending: 9 },
    nonceRegistry: new NonceRegistry(),
  });
  assert.equal(l2Confirmed.ok, true);
  assert.equal(l2Confirmed.status, 'HUMAN_CONFIRMED_PACKET');

  // 2. NC-15 Hostile: Multi-tx split bundle on non-PBS L2 (Base 8453) without private PBS relay fails closed
  const l2SplitRejected = planAtomicEip7702ClearAndRescueBundle({
    chainId: 8453,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    submissionMode: 'SPONSOR_SUBMITTED_SET_CODE',
    relayUrl: 'https://base-rpc.publicnode.com',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '2500000',
  });
  assert.equal(l2SplitRejected.plan_admissible_for_dry_run, false);
  assert.ok(l2SplitRejected.dry_run_blockers.includes('NC15_NON_PBS_L2_REQUIRES_SINGLE_TX_RESCUE_DELEGATE'));

  // 3. NC-20 Hostile: Disabling pre-call EXTCODEHASH guard OR leaving pre-existing allowance unrevoked fails closed
  const nc20Blocked = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    relayUrl: 'https://relay-sepolia.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '1000',
    preCallExtcodehashGuard: false,
    preExistingAllowanceSpenders: ['0x3333333333333333333333333333333333333333'],
    atomicAllowanceRevokeEnabled: false,
  });
  assert.equal(nc20Blocked.plan_admissible_for_dry_run, false);
  assert.ok(nc20Blocked.dry_run_blockers.includes('NC20_PRE_CALL_EXTCODEHASH_GUARD_DISABLED'));
  assert.ok(nc20Blocked.dry_run_blockers.includes('NC20_UNREVOKED_PREEXISTING_ALLOWANCE_BACKDOOR'));

  // 4. NC-18 Hostile: Unnamespaced slot-0 storage OR out-of-range sponsor gas stipend cap fails closed
  const nc18Blocked = planAtomicEip7702ClearAndRescueBundle({
    chainId: 11155111,
    targetEoa: TARGET_EOA,
    sponsorAddress: SPONSOR_EOA,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: DELEGATE_CODE_HEX,
    relayUrl: 'https://relay-sepolia.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '1000',
    delegateStorageIsolation: 'UNNAMESPACED_SLOT0',
    perLegGasStipendCap: 900000,
  });
  assert.equal(nc18Blocked.plan_admissible_for_dry_run, false);
  assert.ok(nc18Blocked.dry_run_blockers.includes('NC18_UNNAMESPACED_SLOT0_COLLISION_RISK'));
  assert.ok(nc18Blocked.dry_run_blockers.includes('NC18_SPONSOR_GAS_GRIEFING_CAP_VIOLATION'));

  // 5. NC-13 & NC-10 in First-Alert: SLOAD->DELEGATECALL + INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE -> CRITICAL, and 5-chain wildcard coverage
  const nc13And10Alert = detectBotMonitoringFirstAlerts({
    evmRows: [
      { chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', tx_count: 5, code_hex: DELEGATE_CODE_HEX },
      { chain_id: 'evm:8453', address: TARGET_EOA, balance_wei: '0', tx_count: 1, code_hex: DELEGATE_CODE_HEX },
      { chain_id: 'evm:42161', address: TARGET_EOA, balance_wei: '0', tx_count: 0, code_hex: '0x' },
    ],
    contractAudits: [{
      chain_id: 'evm:1',
      contract_address: '0x84d05511614272694d3a9cebe896514dbde51f40',
      bytecode_hex: '0x6000546000808080845af4', // PUSH1 0 SLOAD ... DELEGATECALL
      outer_bytecode_analysis: {
        is_contract: true,
        opcode_flags: { uses_sstore_0x55: true, uses_tx_origin_0x32: false },
        known_selectors: [{ selector: '0xc4d66de8', signature: 'initialize(address)' }, { selector: '0xb269681d', signature: 'destination()' }],
        unknown_selectors: [],
      },
    }],
  });
  const nc13Sig = nc13And10Alert.signals.find((s) => s.category === 'EVM_NC13_BYTECODE_TAINT_FORWARDER_QUOTIENT');
  assert.ok(nc13Sig);
  assert.equal(nc13Sig.severity, 'CRITICAL');
  assert.equal(nc13And10Alert.zeta_bo_obstruction_map.nc13_bytecode_taint_triggered, true);
  assert.equal(nc13And10Alert.zeta_bo_obstruction_map.nc10_cross_chain_residue_triggered, true);
  assert.deepEqual([...nc13And10Alert.pre_signal_study_dossier.nc10_five_chain_coverage.scanned_canonical_chains], [1, 8453, 42161]);
  assert.deepEqual([...nc13And10Alert.pre_signal_study_dossier.nc10_five_chain_coverage.missing_canonical_chains], [10, 137]);
  assert.equal(nc13And10Alert.pre_signal_study_dossier.nc10_five_chain_coverage.full_five_chain_coverage, false);

  // 6. Standalone engine & workbench UI parity for NC-4-EXT, Predator NC-1..NC-21, #packet-submission-mode & Terminate/Purge buttons
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const ncRes = await engine.handle('POST', '/local-api/nc/live-audit', {
    evm_rows: [
      { chain_id: 'evm:1', address: TARGET_EOA, balance_wei: '0', code_hex: DELEGATE_CODE_HEX },
      { chain_id: 'evm:8453', address: TARGET_EOA, balance_wei: '0', code_hex: DELEGATE_CODE_HEX },
    ],
    bytecode_hex: '0x6000546000808080845af4',
    m: 3,
    c_shared: 0,
    t: 1,
  });
  assert.equal(ncRes.status, 200);
  assert.equal(ncRes.json.data.nc10_cross_chain_residue.multi_chain_delegated_eoa_count, 1);
  assert.equal(ncRes.json.data.nc13_bytecode_taint.is_contract, true);
  assert.equal(ncRes.json.data.nc4_ext_bolt12_hold_forceclose.verified, true);
  assert.equal(ncRes.json.data.predator_nc1_nc21_suite.all_verified, true);

  const wbSrc = fs.readFileSync(new URL('../app/wild-field/recon-salon/live-operator-workbench.js', import.meta.url), 'utf8');
  assert.match(wbSrc, /id="packet-submission-mode"/);
  assert.match(wbSrc, /L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE/);
  assert.match(wbSrc, /data-testid="badge-nc20-guard"/);
  assert.match(wbSrc, /data-testid="badge-nc18-guard"/);
  assert.match(wbSrc, /data-testid="badge-nc15-mode"/);
  assert.match(wbSrc, /id="btn-terminate-purge-first-alert"/);
  assert.match(wbSrc, /id="btn-terminate-purge-packet"/);
});

test('RPB-37 / R2-DEFECT-02: POST /local-api/airgap/self-check executes real UR 2.0 + BIP-340 on PR #1872 and fails closed when absent on PR #1865 (zero hardcoded SUPPORTED_OFFLINE)', async () => {
  const wbSrc = fs.readFileSync(new URL('../app/wild-field/recon-salon/live-operator-workbench.js', import.meta.url), 'utf8');
  assert.doesNotMatch(wbSrc, /SUPPORTED_OFFLINE/, 'live-operator-workbench.js must never hardcode SUPPORTED_OFFLINE');
  assert.match(wbSrc, /\/local-api\/airgap\/self-check/, 'live-operator-workbench.js must invoke /local-api/airgap/self-check');

  const hasAirgapModule = fs.existsSync(new URL('../native/house-secret-boundary/airgap-signing-envelope.mjs', import.meta.url));
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const stRes = await engine.handle('POST', '/local-api/airgap/self-check', {});
  assert.equal(stRes.status, 200);
  const stData = stRes.json.data;

  const secret = 'td613_test_secret_rpb37_airgap_parity_001';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const csrf = (await loginRes.json()).csrf_token;
    const brRes = await fetch(`${bridge.baseUrl}/local-api/airgap/self-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl, Cookie: cookie, 'X-TD613-Local-CSRF': csrf },
      body: JSON.stringify({}),
    }).then((r) => r.json());
    assert.equal(brRes.ok, true);
    const brData = brRes.data;

    for (const d of [stData, brData]) {
      assert.equal(d.signing_authority, false);
      assert.equal(d.broadcast_authority, false);
      assert.equal(d.human_closure_required, true);
      if (hasAirgapModule) {
        assert.equal(d.ur20_module_present, true);
        assert.equal(d.status, 'VERIFIED_OFFLINE_NON_SIGNING_SELF_CHECK');
        assert.equal(d.ur20_roundtrip_exact, true);
        assert.equal(d.physical_confirm_gate_held, true);
        assert.equal(d.bip340_synthetic_self_check_verified, true);
        assert.equal(d.enclave_verified_exit_zeroized, true);
        assert.equal(d.operator_keys_touched, false);
        assert.ok(d.ur20_frame_count >= 1);
        assert.match(d.preimage_digest_hex, /^[0-9a-f]{64}$/);
      } else {
        assert.equal(d.ur20_module_present, false);
        assert.equal(d.status, 'PR1872_AIRGAP_MODULE_NOT_BUNDLED_ON_PR1865');
        assert.equal(d.ur20_roundtrip_exact, false);
        assert.equal(d.bip340_synthetic_self_check_verified, false);
      }
    }
    if (hasAirgapModule) {
      assert.equal(stData.preimage_digest_hex, brData.preimage_digest_hex);
    }
  } finally {
    await bridge.close();
  }
});
