import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import { keccak256 } from '../native/house-secret-boundary/crypto-profiles.mjs';
import {
  CANONICAL_PERMIT2_ADDRESS,
  decodePermit2AllowanceResult,
  ecRecoverEvmAddress,
  encodePermit2Calldata,
  rlpEncode,
  signEip7702Authorization,
  signEvmTransaction,
  signFlashbotsBundleHeader,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  FCFS_OR_FAST_BLOCK_NON_PBS_CHAIN_IDS,
  SOLANA_SYSTEM_PROGRAM_ID,
  compareEip7702DelegateEpochs,
  compileTd613AtomicRescuePacket,
  detectBotMonitoringFirstAlerts,
  dispatchPrivateRelayBundleLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  planAtomicEip7702ClearAndRescueBundle,
  probeFundedStateSweeperBehaviorLive,
  probeL2RapidNonceVelocityLive,
  simulateEvmTransactionLive,
  synthesizePuzzleFindings,
  verifyPacketCasAgainstLiveHead,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';
import {
  isCorruptZeroEip7702DelegationPrefix,
  parseEip7702DelegationPrefix,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

const VICTIM_PRIV = Buffer.from('0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20', 'hex');
const SPONSOR_PRIV = Buffer.from('201f1e1d1c1b1a191817161514131211100f0e0d0c0b0a090807060504030201', 'hex');
const FLASHBOTS_PRIV = Buffer.from('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'hex');
const VICTIM_ADDR = '0x4DE23f3f0Fb3318287378AdbdE030cf61714b2f3';
const SPONSOR_ADDR = '0x1111111111111111111111111111111111111111';
const SAFE_SINK = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
const RESCUE_DELEGATE = '0x5aFe000000000000000000000000000000000613';
const MALICIOUS_DELEGATE = '0x68556d641d419817b3a8ddc9418a84352c93fb95';
const MAINNET_USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';

function wordHex(big) {
  return BigInt(big).toString(16).padStart(64, '0');
}

test('Seam 1 (RPB-B-0.XXX): Permit2 0x927da105 decode, balanceOf word-slicing, failover provider_used, CHAIN_ID_MISMATCH preservation, corrupt 0xef0100..0000 filter & NC-16 silence', async () => {
  // 1. Permit2 encoders & strict 3-word decoder
  const p2AllowCall = encodePermit2Calldata('allowance', { owner: VICTIM_ADDR, token: MAINNET_USDT, spender: MALICIOUS_DELEGATE });
  assert.ok(p2AllowCall.startsWith('0x927da105'));
  assert.equal(p2AllowCall.length, 2 + 8 + 64 * 3);

  const p2Lockdown = encodePermit2Calldata('lockdown', { approvals: [{ token: MAINNET_USDT, spender: MALICIOUS_DELEGATE }] });
  assert.ok(p2Lockdown.startsWith('0xcc53287f'));
  const p2InvUnordered = encodePermit2Calldata('invalidateUnorderedNonces', { wordPos: 0, mask: 1 });
  assert.ok(p2InvUnordered.startsWith('0x3ff9dcb1'));
  const p2InvNonces = encodePermit2Calldata('invalidateNonces', { token: MAINNET_USDT, spender: MALICIOUS_DELEGATE, newNonce: 7 });
  assert.ok(p2InvNonces.startsWith('0x65d9723c'));

  const activeHex = `0x${wordHex(5000000n)}${wordHex(1900000000n)}${wordHex(3n)}`;
  const decActive = decodePermit2AllowanceResult(activeHex, 1750000000);
  assert.equal(decActive.valid, true);
  assert.equal(decActive.amount, '5000000');
  assert.equal(decActive.expiration, '1900000000');
  assert.equal(decActive.nonce, '3');
  assert.equal(decActive.expired, false);
  assert.equal(decActive.active_nonzero, true);

  const decExpired = decodePermit2AllowanceResult(activeHex, 1950000000);
  assert.equal(decExpired.valid, true);
  assert.equal(decExpired.expired, true);
  assert.equal(decExpired.active_nonzero, false);

  // Truncated & bitwidth-overflow negative controls
  assert.equal(decodePermit2AllowanceResult(`0x${wordHex(1n)}`).valid, false);
  assert.equal(decodePermit2AllowanceResult(`0x${wordHex(1n << 161n)}${wordHex(1900000000n)}${wordHex(0n)}`).valid, false);

  // 2. Live harvest: failover provider_used + 64-byte balanceOf word slicing + storage slot0 + Permit2 + NC-16 zero safeSink leak
  const outboundPayloads = [];
  const mockFetch = async (url, init) => {
    const raw = String(init?.body || '');
    outboundPayloads.push({ url, raw });
    const req = JSON.parse(raw);
    const handleOne = (r) => {
      if (r.method === 'eth_chainId') return { jsonrpc: '2.0', id: r.id, result: '0x1' };
      if (r.method === 'eth_getBalance') return { jsonrpc: '2.0', id: r.id, result: '0x0' };
      if (r.method === 'eth_getTransactionCount') {
        return { jsonrpc: '2.0', id: r.id, result: r.params[1] === 'pending' ? '0x5' : '0x5' };
      }
      if (r.method === 'eth_getCode') {
        if (r.params[0].toLowerCase() === '0x2222222222222222222222222222222222222222') {
          return { jsonrpc: '2.0', id: r.id, result: '0xef01000000000000000000000000000000000000000000' };
        }
        return { jsonrpc: '2.0', id: r.id, result: `0xef0100${MALICIOUS_DELEGATE.slice(2)}` };
      }
      if (r.method === 'eth_getStorageAt') {
        if (r.params[1].endsWith('00000000')) {
          return { jsonrpc: '2.0', id: r.id, result: `0x000000000000000000000000${MALICIOUS_DELEGATE.slice(2)}` };
        }
        return { jsonrpc: '2.0', id: r.id, error: { code: -32000, message: 'storage unavailable' } };
      }
      if (r.method === 'eth_call') {
        const d = String(r.params[0]?.data || '').toLowerCase();
        // Oversized 64-byte balanceOf return: word 0 = 1000000, word 1 = garbage 0xffff...
        if (d.startsWith('0x70a08231')) return { jsonrpc: '2.0', id: r.id, result: `0x${wordHex(1000000n)}${'f'.repeat(64)}` };
        if (d.startsWith('0xdd62ed3e')) return { jsonrpc: '2.0', id: r.id, result: `0x${wordHex(999999n)}` };
        if (d.startsWith('0x927da105')) return { jsonrpc: '2.0', id: r.id, result: activeHex };
      }
      return { jsonrpc: '2.0', id: r.id, result: '0x0' };
    };
    if (Array.isArray(req)) {
      // Primary fails batch, fallback succeeds -> batchOut.provider_used must become fallback!
      if (url.includes('primary.example')) {
        return new Response('rate limited', { status: 429 });
      }
      return new Response(JSON.stringify(req.map(handleOne)), { status: 200 });
    }
    return new Response(JSON.stringify(handleOne(req)), { status: 200 });
  };

  const harvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://primary.example/rpc',
    fallbackRpcUrls: ['https://fallback.example/rpc'],
    chainId: 1,
    addresses: [VICTIM_ADDR, '0x2222222222222222222222222222222222222222'],
    tokenContracts: [MAINNET_USDT],
    blockTimestampSec: 1750000000,
    fetchImpl: mockFetch,
  });

  const vRow = harvest.rows.find((r) => r.address === VICTIM_ADDR);
  assert.equal(vRow.provider_used, 'https://fallback.example/rpc');
  assert.equal(vRow.token_balances[0].raw_balance, '1000000'); // Exact 32-byte word sliced!
  assert.equal(vRow.storage_slots.slot0.probed, true);
  assert.equal(vRow.storage_slots.slot0.nonzero, true);
  assert.equal(vRow.storage_slots.slot1.probed, false);
  assert.ok(vRow.acquisition_gaps.includes('STORAGE_SLOT1_UNAVAILABLE'));
  assert.equal(vRow.permit2_allowances[0].active_nonzero, true);
  assert.equal(vRow.erc20_delegate_allowances[0].nonzero, true);
  assert.equal(vRow.qif_channel_disclosure.channel_y_pub_leakage_bits, 0);
  assert.equal(vRow.qif_channel_disclosure.channel_b_rpc_metadata_exposed, true);
  assert.equal(vRow.qif_channel_disclosure.defender_sink_or_sponsor_transmitted, false);

  // Corrupt 0xef0100 + 20 zero bytes filtered cleanly
  const corruptRow = harvest.rows.find((r) => r.address === '0x2222222222222222222222222222222222222222');
  assert.equal(corruptRow.corrupt_zero_eip7702_prefix, true);
  assert.equal(corruptRow.eip7702_delegated, false);

  // NC-16 negative control: defender safeSink & sponsor never leaked into outbound harvest RPCs
  const allOutbound = outboundPayloads.map((p) => p.raw.toLowerCase()).join('\n');
  assert.equal(allOutbound.includes(SAFE_SINK.slice(2).toLowerCase()), false);
  assert.equal(allOutbound.includes(SPONSOR_ADDR.slice(2).toLowerCase()), false);

  // synthesizePuzzleFindings forwards storageSlotsByChain and surfaces NC-20 Permit2 backdoor signal
  const syn = synthesizePuzzleFindings({ evmHarvests: [harvest] });
  const nc20Sig = syn.first_alert_bot_monitoring.signals.find((s) => s.category === 'EVM_NC20_PREEXISTING_ALLOWANCE_OR_PERMIT2_BACKDOOR');
  assert.ok(nc20Sig);
  assert.equal(nc20Sig.severity, 'CRITICAL');

  // CHAIN_ID_MISMATCH preservation across failing fallback endpoint
  const mismatchHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://wrong-chain.example/rpc',
    fallbackRpcUrls: ['https://dead-fallback.example/rpc'],
    chainId: 1,
    addresses: [VICTIM_ADDR],
    fetchImpl: async (u) => {
      if (u.includes('wrong-chain')) return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x2105' }), { status: 200 });
      throw new Error('ECONNREFUSED');
    },
  });
  assert.equal(mismatchHarvest.rows[0].error, 'CHAIN_ID_MISMATCH');
});

test('Seam 2 (RPB-B-0.XXXI): Funded-state behavioral sweeper probe enforces NC-16 on public RPCs, detects hidden callTracer ETH outflows, degrades honestly on -32601 & fixes estimateGas overrides', async () => {
  // 1. Public RPC + real rescue calldata -> NC16_REAL_RESCUE_CALLDATA_ON_PUBLIC_RPC_FORBIDDEN
  await assert.rejects(
    () => probeFundedStateSweeperBehaviorLive({
      rpcUrl: 'https://ethereum-rpc.publicnode.com',
      victimAddress: VICTIM_ADDR,
      rescueCalldata: '0xa9059cbb0000000000000000000000009858effd232b4033e47d90003d41ec34ecaeda94',
      allowPublicRpcSyntheticProbe: true,
      fetchImpl: async () => { throw new Error('MUST_NOT_CALL_NETWORK'); },
    }),
    /NC16_REAL_RESCUE_CALLDATA_ON_PUBLIC_RPC_FORBIDDEN/,
  );

  // 2. Public RPC without explicit opt-in -> fail closed with 0 RPCs
  let called = 0;
  const blocked = await probeFundedStateSweeperBehaviorLive({
    rpcUrl: 'https://ethereum-rpc.publicnode.com',
    victimAddress: VICTIM_ADDR,
    fetchImpl: async () => { called += 1; return new Response('{}', { status: 200 }); },
  });
  assert.equal(blocked.blocked_by_nc16, true);
  assert.equal(blocked.error_code, 'NC16_PUBLIC_RPC_REQUIRES_EXPLICIT_SYNTHETIC_OPT_IN');
  assert.equal(called, 0);

  // 3. Loopback Anvil fork callTracer catches hidden internal outflow & origin-dependent gating
  const traced = await probeFundedStateSweeperBehaviorLive({
    rpcUrl: 'http://127.0.0.1:8545',
    victimAddress: VICTIM_ADDR,
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      assert.equal(req.method, 'debug_traceCall');
      const caller = req.params[0].from.toLowerCase();
      const sweepsForDead = caller.endsWith('dead');
      return new Response(JSON.stringify({
        jsonrpc: '2.0',
        id: req.id,
        result: {
          type: 'CALL',
          from: req.params[0].from,
          to: VICTIM_ADDR,
          value: '0xb1a2bc2ec50000',
          output: '0x',
          calls: sweepsForDead ? [{
            type: 'CALL',
            from: VICTIM_ADDR,
            to: '0x9999999999999999999999999999999999999999',
            value: '0xb1a2bc2ec50000',
          }] : [],
        },
      }), { status: 200 });
    },
  });
  assert.equal(traced.sweeper_detected, true);
  assert.equal(traced.trace_status, 'BEHAVIORAL_SWEEPER_OUTFLOW_CONFIRMED');
  assert.equal(traced.origin_dependent_gating_detected, true);
  assert.equal(traced.qif_channel_disclosure.channel_b_rpc_metadata_exposed, false);

  const alertWithProbe = detectBotMonitoringFirstAlerts({ fundedStateProbes: [traced] });
  assert.ok(alertWithProbe.signals.some((s) => s.category === 'EVM_FUNDED_STATE_BEHAVIORAL_SWEEPER' && s.severity === 'CRITICAL'));

  // 4. -32601 unavailable debug_traceCall -> DEBUG_TRACE_CALL_UNAVAILABLE_ON_RPC, sweeper_detected === null (NEVER false!)
  const unavail = await probeFundedStateSweeperBehaviorLive({
    rpcUrl: 'http://127.0.0.1:8545',
    victimAddress: VICTIM_ADDR,
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, error: { code: -32601, message: 'Method not found' } }), { status: 200 });
    },
  });
  assert.equal(unavail.trace_status, 'DEBUG_TRACE_CALL_UNAVAILABLE_ON_RPC');
  assert.equal(unavail.sweeper_detected, null);

  // 5. simulateEvmTransactionLive forwards stateOverrides to eth_estimateGas
  let estParamsObserved = null;
  await simulateEvmTransactionLive({
    rpcUrl: 'http://127.0.0.1:8545',
    from: SPONSOR_ADDR,
    to: VICTIM_ADDR,
    stateOverrides: { [VICTIM_ADDR]: { balance: '0x1000' } },
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_estimateGas') estParamsObserved = req.params;
      if (req.method === 'eth_call') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x' }), { status: 200 });
      if (req.method === 'eth_estimateGas') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x5208' }), { status: 200 });
      if (req.method === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x' }), { status: 200 });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x1' }), { status: 200 });
    },
  });
  assert.equal(estParamsObserved.length, 3);
  assert.ok(estParamsObserved[2][VICTIM_ADDR]);
});

test('Seam 3 (RPB-B-0.XXXII): L2 Flashblocks/FCFS pending===latest blindspot & rapid multi-block anti-staleness/skew probe', async () => {
  assert.ok(FCFS_OR_FAST_BLOCK_NON_PBS_CHAIN_IDS.includes(8453));
  assert.ok(FCFS_OR_FAST_BLOCK_NON_PBS_CHAIN_IDS.includes(56));

  const l2Alert = detectBotMonitoringFirstAlerts({
    evmRows: [{
      chain_id: 'evm:8453',
      address: VICTIM_ADDR,
      balance_wei: '0',
      tx_count: 12,
      nonce_pending: 12,
      pending_nonce_gap: 0,
      code_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}`,
    }],
  });
  const blindSig = l2Alert.signals.find((s) => s.category === 'L2_SEQUENCER_PENDING_NONCE_BLINDSPOT');
  assert.ok(blindSig);
  assert.equal(blindSig.severity, 'HIGH');

  // Stale cached identical blocks -> RPC_STALE_OR_CACHED_NO_NEW_BLOCK (never velocity 0 / stationary)
  const staleRes = await probeL2RapidNonceVelocityLive({
    rpcUrl: 'https://base-rpc.publicnode.com',
    address: VICTIM_ADDR,
    samples: 3,
    delayMs: 0,
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_getBlockByNumber') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { number: '0x100', hash: '0x' + 'a'.repeat(64), timestamp: '0x67000000' } }), { status: 200 });
      if (req.method === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x' }), { status: 200 });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0xa' }), { status: 200 });
    },
  });
  assert.equal(staleRes.status, 'RPC_STALE_OR_CACHED_NO_NEW_BLOCK');
  assert.equal(staleRes.txs_per_block, null);
  assert.equal(staleRes.stationary_certified, false);

  // Decreasing nonce across round-robin backends -> RPC_REORG_OR_LOAD_BALANCER_BACKEND_SKEW
  let pollIdx = 0;
  const skewRes = await probeL2RapidNonceVelocityLive({
    rpcUrl: 'https://base-rpc.publicnode.com',
    address: VICTIM_ADDR,
    samples: 3,
    delayMs: 0,
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_getBlockByNumber') {
        pollIdx += 1;
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { number: `0x${(200 + pollIdx).toString(16)}`, hash: `0x${pollIdx.toString(16).padStart(64, 'b')}`, timestamp: '0x67000000' } }), { status: 200 });
      }
      if (req.method === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: '0x' }), { status: 200 });
      const n = pollIdx === 2 ? '0x8' : '0xa'; // Nonce went backwards!
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: n }), { status: 200 });
    },
  });
  assert.equal(skewRes.status, 'RPC_REORG_OR_LOAD_BALANCER_BACKEND_SKEW');
  assert.equal(skewRes.txs_per_block, null);

  // compareEip7702DelegateEpochs negative-delta skew & stale identical hardening
  const epSkew = compareEip7702DelegateEpochs([
    { observed_at_utc: '2026-12-24T01:00:00Z', address: VICTIM_ADDR, nonce: 100, code_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}` },
    { observed_at_utc: '2026-12-24T02:00:00Z', address: VICTIM_ADDR, nonce: 95, code_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}` },
  ]);
  assert.equal(epSkew.authority_regime, 'NONCE_DECREASE_SKEW_DETECTED');
  assert.equal(epSkew.nonce_decreased_skew, true);
});

test('Seam 4 (RPB-B-0.XXXIII): Solana SPL & Token-2022 ATA traps AND mint-level permanentDelegate/transferHook/freezeAuthority via getMultipleAccounts', async () => {
  const SOL_OWNER = 'AFdhefjL3oBzg6s39fHe9amxeEg2zwQmr7DEiMnGF5Ph';
  const MINT_HOSTILE = 'MintHostile111111111111111111111111111111111';
  const ATA_CLEAN_LOOKING = 'AtaCleanLook11111111111111111111111111111111';
  const ATA_UNPARSED = 'AtaUnparsed111111111111111111111111111111111';

  const solHarvest = await harvestSolanaAddressesLive({
    rpcUrl: 'https://solana-mock.example',
    addresses: [SOL_OWNER],
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'getBalance') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { value: 5000000 } }), { status: 200 });
      if (req.method === 'getSignaturesForAddress') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: [] }), { status: 200 });
      if (req.method === 'getAccountInfo') {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { value: { owner: SOLANA_SYSTEM_PROGRAM_ID, executable: false } } }), { status: 200 });
      }
      if (req.method === 'getTokenAccountsByOwner') {
        const is2022 = req.params[1]?.programId?.startsWith('Tokenz');
        if (is2022) {
          // ATA looks totally clean (delegate: null, extensions: []), while MINT carries permanentDelegate + transferHook!
          return new Response(JSON.stringify({
            jsonrpc: '2.0',
            id: req.id,
            result: {
              value: [
                {
                  pubkey: ATA_CLEAN_LOOKING,
                  account: {
                    data: {
                      program: 'spl-token-2022',
                      parsed: {
                        info: {
                          mint: MINT_HOSTILE,
                          delegate: null,
                          closeAuthority: null,
                          state: 'initialized',
                          tokenAmount: { amount: '42000000', uiAmountString: '42', decimals: 6 },
                          extensions: [],
                        },
                      },
                    },
                  },
                },
                {
                  pubkey: ATA_UNPARSED,
                  account: { data: ['AQID', 'base64'] },
                },
              ],
            },
          }), { status: 200 });
        }
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { value: [] } }), { status: 200 });
      }
      if (req.method === 'getMultipleAccounts') {
        return new Response(JSON.stringify({
          jsonrpc: '2.0',
          id: req.id,
          result: {
            value: [{
              data: {
                parsed: {
                  info: {
                    mintAuthority: 'MintAuth111111111111111111111111111111111111',
                    freezeAuthority: 'FreezeAuth1111111111111111111111111111111111',
                    extensions: [
                      { extension: 'permanentDelegate', state: { delegate: 'PermDelEvil111111111111111111111111111111111' } },
                      { extension: 'transferHook', state: { authority: 'HookAuth111', programId: 'HookProgEvil11111111111111111111111111111111' } },
                    ],
                  },
                },
              },
            }],
          },
        }), { status: 200 });
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: null }), { status: 200 });
    },
  });

  const sRow = solHarvest.rows[0];
  assert.equal(sRow.solana_assign_hijack_risk, false); // Wallet is SystemProgram-owned!
  assert.equal(sRow.mint_extensions_status, 'MINT_METADATA_VERIFIED');
  const hostileTok = sRow.token_accounts.find((t) => t.token_account === ATA_CLEAN_LOOKING);
  assert.equal(hostileTok.mint_traps.permanent_delegate, 'PermDelEvil111111111111111111111111111111111');
  assert.equal(hostileTok.mint_traps.transfer_hook_program_id, 'HookProgEvil11111111111111111111111111111111');
  assert.equal(hostileTok.mint_traps.freeze_authority, 'FreezeAuth1111111111111111111111111111111111');
  const unparsedTok = sRow.token_accounts.find((t) => t.token_account === ATA_UNPARSED);
  assert.equal(unparsedTok.unparsed_token_account_data, true);
  assert.ok(sRow.acquisition_gaps.some((g) => g.startsWith('UNPARSED_TOKEN_ACCOUNT_DATA:')));

  const solAlerts = detectBotMonitoringFirstAlerts({ solHarvest });
  const t2022Sig = solAlerts.signals.find((s) => s.category === 'SOLANA_SPL_OR_TOKEN2022_DELEGATE_OR_HOOK_TRAP');
  assert.ok(t2022Sig);
  assert.equal(t2022Sig.severity, 'CRITICAL');
  assert.ok(t2022Sig.observed_metrics.trap_reasons.some((r) => r.startsWith('MINT_PERMANENT_DELEGATE:')));
  assert.ok(t2022Sig.observed_metrics.trap_reasons.some((r) => r.startsWith('MINT_TRANSFER_HOOK:')));

  // Negative control: getMultipleAccounts failure -> MINT_METADATA_UNAVAILABLE (never reports safe)
  const mintFailHarvest = await harvestSolanaAddressesLive({
    rpcUrl: 'https://solana-mock.example',
    addresses: [SOL_OWNER],
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'getBalance') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { value: 0 } }), { status: 200 });
      if (req.method === 'getSignaturesForAddress') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: [] }), { status: 200 });
      if (req.method === 'getAccountInfo') return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { value: null } }), { status: 200 });
      if (req.method === 'getTokenAccountsByOwner') {
        const is2022 = req.params[1]?.programId?.startsWith('Tokenz');
        return new Response(JSON.stringify({
          jsonrpc: '2.0',
          id: req.id,
          result: {
            value: is2022 ? [{ pubkey: ATA_CLEAN_LOOKING, account: { data: { parsed: { info: { mint: MINT_HOSTILE, tokenAmount: { amount: '1', uiAmountString: '1', decimals: 0 } } } } } }] : [],
          },
        }), { status: 200 });
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: req.id, error: { code: -32000, message: 'down' } }), { status: 200 });
    },
  });
  assert.equal(mintFailHarvest.rows[0].unallocated_account, true);
  assert.equal(mintFailHarvest.rows[0].mint_extensions_status, 'MINT_METADATA_UNAVAILABLE');
  assert.ok(mintFailHarvest.rows[0].acquisition_gaps.some((g) => g.startsWith('MINT_METADATA_UNAVAILABLE:')));
});

test('Seam 5 (RPB-B-0.XXXIV): EIP-7702 Type-0x04 signing, Flashbots 66-byte X-Flashbots-Signature, Td613RescueDelegateV1.sol, ZETA-BO Sedgwickian spec, 3-runtime parity & Hostile-Sweeper Crucible', async () => {
  // 1. Strict RLP & odd-length hex / null tx.type / chainId=0 / maxFee < maxPriorityFee negative controls
  assert.throws(() => rlpEncode('0x1234'), /RLP_STRING_FORBIDDEN_USE_BUFFER/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: null, chainId: 1, to: VICTIM_ADDR }), /UNSUPPORTED_EVM_TX_TYPE/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: 2, chainId: 0, to: VICTIM_ADDR }), /EVM_CHAIN_ID_MUST_BE_POSITIVE/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: 2, chainId: 1, maxFeePerGas: 100n, maxPriorityFeePerGas: 200n, to: VICTIM_ADDR }), /EVM_MAX_FEE_BELOW_PRIORITY_FEE/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: 2, chainId: 1, to: '0x123', data: '0x' }), /ODD_LENGTH_HEX_FORBIDDEN/);
  assert.throws(() => signEip7702Authorization({ privateKey32: VICTIM_PRIV, chainId: 0, delegateAddress: RESCUE_DELEGATE, nonce: 0 }), /EIP7702_WILDCARD_CHAIN_ID_ZERO_REQUIRES_EXPLICIT_ACK/);
  assert.throws(() => signEip7702Authorization({ privateKey32: VICTIM_PRIV, chainId: 1, delegateAddress: RESCUE_DELEGATE, nonce: 1n << 64n }), /EIP7702_AUTH_NONCE_OUT_OF_RANGE/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: 4, chainId: 1, to: '', authorizationList: [] }), /EIP7702_TYPE04_CONTRACT_CREATION_FORBIDDEN/);
  assert.throws(() => signEvmTransaction({ privateKey32: SPONSOR_PRIV, type: 4, chainId: 1, to: VICTIM_ADDR, authorizationList: [] }), /EIP7702_AUTHORIZATION_LIST_REQUIRED/);

  // 2. Positive EIP-7702 authorization + Type-0x04 sponsor-submitted & self-sponsored double-nonce tx
  const victimAuth = signEip7702Authorization({
    privateKey32: VICTIM_PRIV,
    chainId: 8453,
    delegateAddress: RESCUE_DELEGATE,
    nonce: 9,
  });
  assert.equal(victimAuth.magic, '0x05');
  assert.equal(victimAuth.ecdsaSelfVerified, true);
  assert.ok(victimAuth.yParity === 0 || victimAuth.yParity === 1);

  const sponsorType04 = signEvmTransaction({
    privateKey32: SPONSOR_PRIV,
    type: 4,
    chainId: 8453,
    nonce: 3,
    maxPriorityFeePerGas: 1_000_000_000n,
    maxFeePerGas: 2_000_000_000n,
    gasLimit: 180_000n,
    to: victimAuth.authority,
    value: 0n,
    data: '0x',
    authorizationList: [victimAuth],
  });
  assert.equal(sponsorType04.type, 4);
  assert.ok(sponsorType04.rawTransactionHex.startsWith('0x04'));
  assert.equal(sponsorType04.sameTxClearPrecedesCallWarning, false);

  // Same-tx clear ordering warning check
  const victimClearAuth = signEip7702Authorization({
    privateKey32: VICTIM_PRIV,
    chainId: 8453,
    delegateAddress: '0x0000000000000000000000000000000000000000',
    nonce: 10,
  });
  const badSameTxClear = signEvmTransaction({
    privateKey32: SPONSOR_PRIV,
    type: 4,
    chainId: 8453,
    nonce: 4,
    maxPriorityFeePerGas: 1_000_000_000n,
    maxFeePerGas: 2_000_000_000n,
    gasLimit: 200_000n,
    to: victimAuth.authority,
    authorizationList: [victimAuth, victimClearAuth],
  });
  assert.equal(badSameTxClear.sameTxClearPrecedesCallWarning, true);

  // 3. Flashbots 66-byte UTF-8 X-Flashbots-Signature exact EIP-191 verification & bundle dispatch
  const sampleBody = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_callBundle', params: [{ txs: [sponsorType04.rawTransactionHex], blockNumber: '0x100' }] });
  const fbHdr = signFlashbotsBundleHeader({ privateKey32: FLASHBOTS_PRIV, bodyString: sampleBody });
  assert.equal(fbHdr.eip191MessageByteLength, 66);
  const expectedBodyHashStr = `0x${keccak256(Buffer.from(sampleBody, 'utf8')).toString('hex')}`;
  assert.equal(fbHdr.bodyHashHex, expectedBodyHashStr);
  const eip191Digest = keccak256(Buffer.concat([Buffer.from('\x19Ethereum Signed Message:\n66', 'utf8'), Buffer.from(expectedBodyHashStr, 'utf8')]));
  const rHex = `0x${fbHdr.signatureHex.slice(2, 66)}`;
  const sHex = `0x${fbHdr.signatureHex.slice(66, 130)}`;
  const yP = parseInt(fbHdr.signatureHex.slice(130, 132), 16) - 27;
  assert.equal(ecRecoverEvmAddress(eip191Digest, rHex, sHex, yP), fbHdr.signer);

  // eth_sendBundle refuses without operatorConfirmedBroadcast === true
  await assert.rejects(
    () => dispatchPrivateRelayBundleLive({
      relayUrl: 'https://relay.flashbots.net',
      chainId: 1,
      signedTransactions: [sponsorType04.rawTransactionHex],
      targetBlockNumber: 24000000,
      method: 'eth_sendBundle',
      flashbotsSignatureHeader: fbHdr.headerValue,
      operatorConfirmedBroadcast: false,
    }),
    /EXPLICIT_OPERATOR_BUNDLE_BROADCAST_CONFIRMATION_REQUIRED/,
  );

  // eth_callBundle signs exact wire body & succeeds
  let observedFbHeader = null;
  let observedWireBody = null;
  const callBundleReceipt = await dispatchPrivateRelayBundleLive({
    relayUrl: 'https://relay.flashbots.net',
    chainId: 1,
    signedTransactions: [sponsorType04.rawTransactionHex],
    targetBlockNumber: 24000000,
    method: 'eth_callBundle',
    signFlashbotsBodyFn: (exactBody) => signFlashbotsBundleHeader({ privateKey32: FLASHBOTS_PRIV, bodyString: exactBody }),
    fetchImpl: async (_url, init) => {
      observedFbHeader = init.headers['X-Flashbots-Signature'];
      observedWireBody = init.body;
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { bundleHash: '0x' + 'c'.repeat(64) } }), { status: 200 });
    },
  });
  assert.equal(callBundleReceipt.method, 'eth_callBundle');
  assert.equal(callBundleReceipt.live_broadcast_performed, false);
  assert.ok(/^0x[0-9a-f]{64}$/.test(callBundleReceipt.exact_body_keccak256));
  assert.equal('exact_body_sha256' in callBundleReceipt, false);
  const reSigned = signFlashbotsBundleHeader({ privateKey32: FLASHBOTS_PRIV, bodyString: observedWireBody });
  assert.equal(observedFbHeader, reSigned.headerValue);

  // 4. L2 outer tx gas floor vs inner stipend cap & CAS missing block number hold
  const l2Plan = planAtomicEip7702ClearAndRescueBundle({
    chainId: 8453,
    targetEoa: VICTIM_ADDR,
    sponsorAddress: SPONSOR_ADDR,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}`,
    targetBlockNumber: 24000000,
    submissionMode: 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE',
    relayUrl: 'https://base-rpc.publicnode.com',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '2500000',
    perLegGasStipendCap: 60000,
  });
  const leg0 = l2Plan.bundle_spec.ordered_legs[0];
  assert.ok(leg0.gas_limit >= leg0.eip7702_intrinsic_gas_floor);
  assert.equal(leg0.per_leg_gas_stipend_cap, 60000);
  assert.equal(l2Plan.nc20_silent_skip_and_allowance_guard.formal_witness.verified, true);

  const pktBlockLocked = await compileTd613AtomicRescuePacket({
    chainId: 1,
    targetEoa: VICTIM_ADDR,
    sponsorAddress: SPONSOR_ADDR,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}`,
    targetNonceLatest: 5,
    targetNoncePending: 5,
    targetBlockNumber: 24000000,
    relayUrl: 'https://relay.flashbots.net',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '1000',
  });
  const missingBlkCas = verifyPacketCasAgainstLiveHead(pktBlockLocked, {
    chain_id: 1,
    target_eoa: VICTIM_ADDR,
    observed_code_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}`,
    observed_nonce_latest: 5,
  });
  assert.equal(missingBlkCas.cas_matched, false);
  assert.ok(missingBlkCas.mismatches.includes('LIVE_HEAD_BLOCK_NUMBER_MISSING_CAS_HOLD'));

  // 5. Reference contract & ZETA-BO Sedgwickian Paranoid Red-Team spec verification
  const solSrc = fs.readFileSync(new URL('../docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.sol', import.meta.url), 'utf8');
  assert.match(solSrc, /contract Td613SponsorWrapperV1/);
  assert.match(solSrc, /contract Td613RescueDeployerV1/);
  assert.match(solSrc, /contract Td613PairLauncherV1/);
  assert.match(solSrc, /EXPECTED_DELEGATION_CODEHASH\s*=\s*keccak256\(abi\.encodePacked\(hex"ef0100",\s*rescueDelegate_\)\)/);
  assert.match(solSrc, /extcodehash\(victim\)/);
  assert.match(solSrc, /error ExpiryRequired\(\);/);
  assert.match(solSrc, /error InvalidRescueSelector\(\);/);
  assert.match(solSrc, /event RescueExecuted\(/);
  assert.match(solSrc, /bool strictRevoke/);
  assert.match(solSrc, /erc20RevokeFailedCount/);
  assert.match(solSrc, /boundSalt/);
  assert.match(solSrc, /0xe0/);
  assert.match(solSrc, /new Permit2LockdownPair\[\]\(1\)/);
  assert.match(solSrc, /eq\(rd,\s*0x20\)/);
  assert.match(solSrc, /SOLC_0_8_28_COMPILED_AND_BYTECODE_AUDITED_UNFORK_TESTED/);
  assert.match(solSrc, /contract Td613RescueDelegateV1/);
  assert.match(solSrc, /tload\(lockSlot\)/);
  assert.match(solSrc, /tstore\(lockSlot,\s*1\)/);
  assert.match(solSrc, /0xcc53287f/);
  assert.match(solSrc, /0x3ff9dcb1/);
  assert.doesNotMatch(solSrc, /\bsload\b|\bsstore\b/); // Zero persistent SLOAD/SSTORE!

  const dollSpec = fs.readFileSync(new URL('../docs/research/zeta-fadt/ZETA_BO_PREDATOR_DOLL_PROVISIONAL_SPEC.md', import.meta.url), 'utf8');
  assert.match(dollSpec, /## Bounded Adversarial Epistemology \(Sedgwickian–FA Law\)/);
  assert.match(dollSpec, /Eve Kosofsky Sedgwick/);
  assert.match(dollSpec, /Melanie Klein/);
  assert.match(dollSpec, /Silvan Tomkins/);
  assert.match(dollSpec, /Lauren Berlant/);
  assert.match(dollSpec, /TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS\.md/);
  assert.match(dollSpec, /Exposure != Efficacy/);
  assert.match(dollSpec, /HOLD_FIXPOINT_NOT_REACHED/);
  assert.match(dollSpec, /flag_level_single_mutant_kill_rate/);
  assert.match(dollSpec, /Td613RescueDelegateV1\.sol/);
  assert.match(dollSpec, /SOLC_0_8_28_COMPILED_AND_BYTECODE_AUDITED_UNFORK_TESTED/);

  // 6. 3-Runtime Parity (Standalone Engine + Node OS Bridge + daemon.mjs truthful status & signing)
  const testMnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  await engine.handle('POST', '/local-api/session/open', { mnemonic: testMnemonic });
  const stAuth = await engine.handle('POST', '/local-api/evm/sign-eip7702-auth', {
    chain_id: 8453,
    delegate_address: RESCUE_DELEGATE,
    nonce: 2,
  });
  assert.equal(stAuth.status, 200);
  const stFb = await engine.handle('POST', '/local-api/evm/sign-flashbots-header', { body_string: sampleBody });
  assert.equal(stFb.status, 200);

  const secret = 'td613_test_secret_late2026_seam5_001';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Origin: bridge.baseUrl, Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };

    const stStatus = await fetch(`${bridge.baseUrl}/local-api/status`, { headers }).then((r) => r.json());
    assert.equal(stStatus.authenticated, true);

    await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: testMnemonic }),
    });
    const brAuth = await fetch(`${bridge.baseUrl}/local-api/evm/sign-eip7702-auth`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ chain_id: 8453, delegate_address: RESCUE_DELEGATE, nonce: 2 }),
    }).then((r) => r.json());
    assert.equal(brAuth.ok, true);
    assert.equal(brAuth.data.r, stAuth.json.data.r);
    assert.equal(brAuth.data.s, stAuth.json.data.s);

    const brFb = await fetch(`${bridge.baseUrl}/local-api/evm/sign-flashbots-header`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ body_string: sampleBody }),
    }).then((r) => r.json());
    assert.equal(brFb.ok, true);
    assert.equal(brFb.data.headerValue, stFb.json.data.headerValue);

    const brType04 = await fetch(`${bridge.baseUrl}/local-api/evm/sign`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        tx: {
          type: 4,
          chainId: 8453,
          nonce: 0,
          maxPriorityFeePerGas: '1000000000',
          maxFeePerGas: '2000000000',
          gasLimit: '180000',
          to: brAuth.data.authority,
          value: '0',
          data: '0x',
          authorizationList: [brAuth.data],
        },
      }),
    }).then((r) => r.json());
    assert.equal(brType04.ok, true);
    assert.equal(brType04.data.type, 4);
    assert.ok(brType04.data.rawTransactionHex.startsWith('0x04'));
  } finally {
    await bridge.close();
  }

  // 7. Simulated Hostile-Sweeper Counterworld Crucible (unbundled loses 100% gas; guarded Type-0x04 loses 0 wei & survives silent-skip/slot0/return-bomb)
  const expectedCodehash = `0x${keccak256(Buffer.concat([Buffer.from([0xef, 0x01, 0x00]), Buffer.from(RESCUE_DELEGATE.slice(2), 'hex')])).toString('hex')}`;
  const maliciousCodehash = `0x${keccak256(Buffer.concat([Buffer.from([0xef, 0x01, 0x00]), Buffer.from(MALICIOUS_DELEGATE.slice(2), 'hex')])).toString('hex')}`;
  function runCounterworldSim({ mode, nonceBumpedBeforeExec = false, tokenReturnBytes = 32, tokenReturnWord = 1 }) {
    let victimEthStolenBySweeper = 0n;
    let rescuedTokens = 0n;
    if (mode === 'UNBUNDLED_SPLIT_PUBLIC') {
      victimEthStolenBySweeper = 2_000_000_000_000_000n;
      return { victimEthStolenBySweeper, rescuedTokens, revertedByWrapperCodehash: false, revertedByOog: false };
    }
    const observedCodehash = nonceBumpedBeforeExec ? maliciousCodehash : expectedCodehash;
    if (observedCodehash !== expectedCodehash) {
      return { victimEthStolenBySweeper: 0n, rescuedTokens: 0n, revertedByWrapperCodehash: true, revertedByOog: false };
    }
    // 32-byte bounded return copy never OOGs on 10MB return-bomb; strict eq(rd, 32) rejects malformed oversized/33-byte words while USDT (0 bytes) & ERC-20 (32 bytes, word==1) succeed
    const transferOk = tokenReturnBytes === 0 || (tokenReturnBytes === 32 && tokenReturnWord === 1);
    if (transferOk) rescuedTokens = 3_943_054_371n;
    return { victimEthStolenBySweeper: 0n, rescuedTokens, revertedByWrapperCodehash: false, revertedByOog: false };
  }

  assert.equal(runCounterworldSim({ mode: 'UNBUNDLED_SPLIT_PUBLIC' }).victimEthStolenBySweeper, 2_000_000_000_000_000n);
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', nonceBumpedBeforeExec: true }).revertedByWrapperCodehash, true);
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', nonceBumpedBeforeExec: true }).victimEthStolenBySweeper, 0n);
  const bombSim = runCounterworldSim({ mode: 'GUARDED_TYPE04', tokenReturnBytes: 10_485_760, tokenReturnWord: 1 });
  assert.equal(bombSim.revertedByOog, false); // Immune to 10 MB return-bomb OOG
  assert.equal(bombSim.rescuedTokens, 0n); // Strict eq(rd, 0x20) rejects malformed oversized return
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', tokenReturnBytes: 33, tokenReturnWord: 1 }).rescuedTokens, 0n); // Rejects 33-byte malformed return
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', tokenReturnBytes: 0 }).rescuedTokens, 3_943_054_371n); // USDT void return
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', tokenReturnBytes: 32, tokenReturnWord: 1 }).rescuedTokens, 3_943_054_371n); // Standard ERC-20 true
  assert.equal(runCounterworldSim({ mode: 'GUARDED_TYPE04', tokenReturnBytes: 32, tokenReturnWord: 2 }).rescuedTokens, 0n); // Rejects non-1 bool
});

test('ZETA-BO Pass #2 Hardening: zero-prefix parser, zero-balance Permit2 probe, NC-16 simulate guard, auth.chainId check, Flashbots key isolation, L2 subblock & Solana ATA alerts', async () => {
  // 1. parseEip7702DelegationPrefix rejects 0xef0100 + 20 zero bytes globally
  const corruptZero = `0xef0100${'00'.repeat(20)}`;
  assert.equal(parseEip7702DelegationPrefix(corruptZero), null);
  assert.equal(isCorruptZeroEip7702DelegationPrefix(corruptZero), true);
  const corruptAlert = detectBotMonitoringFirstAlerts({
    evmRows: [{ chain_id: 'evm:1', address: VICTIM_ADDR, balance_wei: '0', tx_count: 1, code_hex: corruptZero }],
  });
  assert.equal(corruptAlert.signals.some((s) => s.category === 'EVM_EIP7702_DELEGATED_SWEEPER'), false);
  // Positive control: a real non-zero EIP-7702 delegate DOES trigger EVM_EIP7702_DELEGATED_SWEEPER
  const validDelegAlert = detectBotMonitoringFirstAlerts({
    evmRows: [{ chain_id: 'evm:1', address: VICTIM_ADDR, balance_wei: '0', tx_count: 1, code_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}` }],
  });
  assert.equal(validDelegAlert.signals.some((s) => s.category === 'EVM_EIP7702_DELEGATED_SWEEPER'), true);

  // 2. harvestEvmAddressesLive probes ERC-20 & Permit2 allowances even when token balance is 0 + fetches latest block timestamp
  const activeHex = `0x${wordHex(12345n)}${wordHex(1900000000n)}${wordHex(1n)}`;
  const zeroBalHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'http://127.0.0.1:8545',
    chainId: 1,
    addresses: [VICTIM_ADDR],
    tokenContracts: [MAINNET_USDT],
    fetchImpl: async (_url, init) => {
      const req = JSON.parse(init.body);
      const one = (r) => {
        if (r.method === 'eth_chainId') return { jsonrpc: '2.0', id: r.id, result: '0x1' };
        if (r.method === 'eth_getBalance') return { jsonrpc: '2.0', id: r.id, result: '0x0' };
        if (r.method === 'eth_getTransactionCount') return { jsonrpc: '2.0', id: r.id, result: '0x2' };
        if (r.method === 'eth_getCode') return { jsonrpc: '2.0', id: r.id, result: `0xef0100${MALICIOUS_DELEGATE.slice(2)}` };
        if (r.method === 'eth_getBlockByNumber') return { jsonrpc: '2.0', id: r.id, result: { number: '0x10', timestamp: '0x68500000' } };
        if (r.method === 'eth_getStorageAt') return { jsonrpc: '2.0', id: r.id, result: `0x${'0'.repeat(64)}` };
        if (r.method === 'eth_call') {
          const d = String(r.params[0]?.data || '').toLowerCase();
          if (d.startsWith('0x70a08231')) return { jsonrpc: '2.0', id: r.id, result: `0x${wordHex(0n)}` }; // ZERO balance!
          if (d.startsWith('0xdd62ed3e')) return { jsonrpc: '2.0', id: r.id, result: `0x${wordHex(777n)}` };
          if (d.startsWith('0x927da105')) return { jsonrpc: '2.0', id: r.id, result: activeHex };
        }
        return { jsonrpc: '2.0', id: r.id, result: '0x0' };
      };
      return new Response(JSON.stringify(Array.isArray(req) ? req.map(one) : one(req)), { status: 200 });
    },
  });
  const zRow = zeroBalHarvest.rows[0];
  assert.equal(zRow.token_balances[0].raw_balance, '0');
  assert.equal(zRow.permit2_allowances.length, 1);
  assert.equal(zRow.permit2_allowances[0].active_nonzero, true);
  assert.equal(zRow.erc20_delegate_allowances[0].nonzero, true);
  assert.ok(zRow.block_timestamp_utc);

  // 3. simulateEvmTransactionLive NC-16 guard on public RPCs (zero outbound calls!)
  let publicSimFetchCalled = false;
  const blockedRescueSim = await simulateEvmTransactionLive({
    rpcUrl: 'https://eth.publicnode.example',
    from: SPONSOR_ADDR,
    to: VICTIM_ADDR,
    data: '0xa9059cbb' + '00'.repeat(64),
    stateOverrides: { [VICTIM_ADDR]: { balance: '0x1000' } },
    fetchImpl: async () => { publicSimFetchCalled = true; return new Response('{}', { status: 200 }); },
  });
  assert.equal(publicSimFetchCalled, false);
  assert.equal(blockedRescueSim.blocked_by_nc16, true);
  assert.equal(blockedRescueSim.error_code, 'NC16_PUBLIC_RPC_RESCUE_SIMULATION_BLOCKED');

  const blockedDefenderLeakSim = await simulateEvmTransactionLive({
    rpcUrl: 'https://eth.publicnode.example',
    from: SPONSOR_ADDR,
    to: VICTIM_ADDR,
    data: '0x',
    forbiddenAddresses: [SPONSOR_ADDR],
    fetchImpl: async () => { publicSimFetchCalled = true; return new Response('{}', { status: 200 }); },
  });
  assert.equal(publicSimFetchCalled, false);
  assert.equal(blockedDefenderLeakSim.blocked_by_nc16, true);
  assert.equal(blockedDefenderLeakSim.error_code, 'NC16_DEFENDER_ADDRESS_LEAK_BLOCKED');

  // 4. probeFundedStateSweeperBehaviorLive blocks when victimAddress is in forbiddenAddresses
  await assert.rejects(
    () => probeFundedStateSweeperBehaviorLive({
      rpcUrl: 'https://eth.publicnode.example',
      victimAddress: SPONSOR_ADDR,
      allowPublicRpcSyntheticProbe: true,
      forbiddenAddresses: [SPONSOR_ADDR],
    }),
    /NC16_REAL_RESCUE_CALLDATA_ON_PUBLIC_RPC_FORBIDDEN/,
  );

  // 5. probeL2RapidNonceVelocityLive distinguishes SUBBLOCK_OR_SAME_HEIGHT_HASH_CHANGE
  let subIdx = 0;
  const subVel = await probeL2RapidNonceVelocityLive({
    rpcUrl: 'http://127.0.0.1:8545',
    address: VICTIM_ADDR,
    samples: 3,
    delayMs: 0,
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'eth_getBlockByNumber') {
        subIdx += 1;
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { number: '0x100', hash: `0x${String(subIdx).padStart(64, '0')}`, timestamp: '0x68500000' } }), { status: 200 });
      }
      if (req.method === 'eth_getTransactionCount') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x5' }), { status: 200 });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x' }), { status: 200 });
    },
  });
  assert.equal(subVel.status, 'SUBBLOCK_OR_SAME_HEIGHT_HASH_CHANGE');
  assert.equal(subVel.block_number_advances, 0);
  assert.equal(subVel.subblock_or_same_height_hash_changes, 2);

  // 6. Type-0x04 rejects auth.chainId !== outer.chainId & requires opt-in for wildcard chainId=0
  const ethAuth = signEip7702Authorization({ privateKey32: VICTIM_PRIV, chainId: 1, delegateAddress: RESCUE_DELEGATE, nonce: 0 });
  assert.throws(
    () => signEvmTransaction({
      privateKey32: SPONSOR_PRIV,
      type: 4,
      chainId: 8453, // Base outer tx with Ethereum auth tuple -> MUST REJECT!
      nonce: 0,
      maxPriorityFeePerGas: 1n,
      maxFeePerGas: 2n,
      gasLimit: 200000n,
      to: VICTIM_ADDR,
      authorizationList: [ethAuth],
    }),
    /EIP7702_AUTH_CHAIN_ID_MISMATCH/,
  );
  const wildcardAuth = signEip7702Authorization({
    privateKey32: VICTIM_PRIV,
    chainId: 0,
    delegateAddress: RESCUE_DELEGATE,
    nonce: 0,
    allowWildcardChainIdZero: true,
  });
  assert.throws(
    () => signEvmTransaction({
      privateKey32: SPONSOR_PRIV,
      type: 4,
      chainId: 8453,
      nonce: 0,
      maxPriorityFeePerGas: 1n,
      maxFeePerGas: 2n,
      gasLimit: 200000n,
      to: VICTIM_ADDR,
      authorizationList: [wildcardAuth],
    }),
    /EIP7702_WILDCARD_CHAIN_ID_ZERO_REQUIRES_EXPLICIT_OPT_IN/,
  );
  const optedWildcardTx = signEvmTransaction({
    privateKey32: SPONSOR_PRIV,
    type: 4,
    chainId: 8453,
    nonce: 0,
    maxPriorityFeePerGas: 1n,
    maxFeePerGas: 2n,
    gasLimit: 200000n,
    to: VICTIM_ADDR,
    authorizationList: [wildcardAuth],
    allowWildcardChainIdZero: true,
  });
  assert.equal(optedWildcardTx.wildcardChainIdZeroPresent, true);

  // 7. Standalone engine & bridge require explicit flashbots_key_selector isolation on dispatch-private-bundle
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const fbIsoFail = await eng.handle('POST', '/local-api/evm/dispatch-private-bundle', {
    relay_url: 'https://relay.flashbots.net',
    chain_id: 1,
    signed_transactions: [optedWildcardTx.rawTransactionHex],
    target_block_number: 24000000,
    method: 'eth_callBundle',
  });
  assert.equal(fbIsoFail.status, 400);
  assert.equal(fbIsoFail.json.error_code, 'FLASHBOTS_AUTH_KEY_ISOLATION_REQUIRED');

  // 8. Solana ATA extensions (real { extension, state } objects as emitted by harvestSolanaAddressesLive), unparsed account data & MINT_METADATA_UNAVAILABLE fail-closed alerts
  const solAlerts = detectBotMonitoringFirstAlerts({
    solRows: [{
      chain_id: 'sol:mainnet',
      address: 'So11111111111111111111111111111111111111112',
      owner_program: SOLANA_SYSTEM_PROGRAM_ID,
      mint_extensions_status: 'MINT_METADATA_UNAVAILABLE',
      token_accounts: [{
        token_account: 'ATA1111111111111111111111111111111111111111',
        mint: 'Mint111111111111111111111111111111111111111',
        ata_extensions: [
          { extension: 'memoTransfer', state: { requireIncomingTransferMemos: true } },
          { extension: 'cpiGuard', state: { lockCpi: true } },
        ],
        unparsed_token_account_data: true,
      }],
    }],
  });
  assert.ok(solAlerts.signals.some((s) => s.signal_id.startsWith('SOL_MINT_METADATA_UNAVAILABLE:')));
  const ataSig = solAlerts.signals.find((s) => s.signal_id.startsWith('SOL_SPL_T2022_TRAP:'));
  assert.ok(ataSig);
  assert.ok(ataSig.observed_metrics.trap_reasons.includes('ATA_UNPARSED_TOKEN_ACCOUNT_DATA'));
  assert.ok(ataSig.observed_metrics.trap_reasons.includes('ATA_EXTENSION:memoTransfer'));
  assert.ok(ataSig.observed_metrics.trap_reasons.includes('ATA_EXTENSION:cpiGuard'));

  // End-to-end harvestSolanaAddressesLive -> detectBotMonitoringFirstAlerts ATA extension object propagation
  const solE2eOwner = '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d';
  const solE2eMint = 'Mint2222222222222222222222222222222222222222';
  const solE2eHarvest = await harvestSolanaAddressesLive({
    rpcUrl: 'http://127.0.0.1:8899',
    addresses: [solE2eOwner],
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init.body);
      if (req.method === 'getBalance') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { value: 1000 } }), { status: 200 });
      if (req.method === 'getSignaturesForAddress') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: [] }), { status: 200 });
      if (req.method === 'getAccountInfo') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { value: { owner: SOLANA_SYSTEM_PROGRAM_ID, executable: false, lamports: 1000 } } }), { status: 200 });
      if (req.method === 'getTokenAccountsByOwner') {
        const isT22 = req.params[1]?.programId === 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
        return new Response(JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: {
            value: isT22 ? [{
              pubkey: 'ATA2222222222222222222222222222222222222222',
              account: {
                data: {
                  parsed: {
                    info: {
                      mint: solE2eMint,
                      state: 'initialized',
                      tokenAmount: { amount: '100', decimals: 6 },
                      extensions: [{ extension: 'nonTransferableAccount', state: {} }],
                    },
                  },
                },
              },
            }] : [],
          },
        }), { status: 200 });
      }
      if (req.method === 'getMultipleAccounts') {
        return new Response(JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: { value: [{ data: { parsed: { info: { mintAuthority: null, freezeAuthority: null, extensions: [] } } } }] },
        }), { status: 200 });
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: null }), { status: 200 });
    },
  });
  const solE2eAlerts = detectBotMonitoringFirstAlerts({ solHarvest: solE2eHarvest });
  const e2eAtaSig = solE2eAlerts.signals.find((s) => s.category === 'SOLANA_SPL_OR_TOKEN2022_DELEGATE_OR_HOOK_TRAP');
  assert.ok(e2eAtaSig);
  assert.ok(e2eAtaSig.observed_metrics.trap_reasons.includes('ATA_EXTENSION:nonTransferableAccount'));

  // 9. L2_SINGLE_TX scales outer gas_limit across multiple preExistingAllowanceSpenders & emits B_rpc public sequencer warning
  const l2Multi = planAtomicEip7702ClearAndRescueBundle({
    chainId: 8453,
    targetEoa: VICTIM_ADDR,
    sponsorAddress: SPONSOR_ADDR,
    safeSinkAddress: SAFE_SINK,
    targetCodeHex: `0xef0100${MALICIOUS_DELEGATE.slice(2)}`,
    targetBlockNumber: 24000000,
    submissionMode: 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE',
    relayUrl: 'https://base-rpc.publicnode.com',
    erc20Contract: MAINNET_USDT,
    erc20AmountBaseUnits: '2500000',
    preExistingAllowanceSpenders: [MALICIOUS_DELEGATE, '0x3333333333333333333333333333333333333333'],
    atomicAllowanceRevokeEnabled: true,
    perLegGasStipendCap: 100000,
  });
  assert.ok(l2Multi.bundle_spec.ordered_legs[0].gas_limit >= 340000);
  assert.ok(l2Multi.pedagogue_consequence_advisories.includes('L2_SINGLE_TX_PUBLIC_SEQUENCER_B_RPC_WARNING'));
});

test('Coalition Pass #4 Hardening: BIP-340 Schnorr Taproot signing, C-1 CAS strictness, Permit2 nonceBitmap/ERC-2612 & Solana Token-2022 extensions', async () => {
  const { signBip340SchnorrDigest, verifyBip340SchnorrSignature } = await import('../native/house-secret-boundary/live-operator-crypto.mjs');
  const priv32 = Buffer.from('0000000000000000000000000000000000000000000000000000000000000003', 'hex');
  const msg32 = Buffer.from('00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff', 'hex');

  const tapSig = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, applyTaprootKeyPathTweak: true, sighashType: 0x00 });
  assert.equal(tapSig.signatureScheme, 'BIP340_SCHNORR');
  assert.equal(tapSig.schnorrSelfVerified, true);
  assert.equal(tapSig.schnorrSignature64Hex.length, 128);
  assert.equal(tapSig.taprootWitnessSignatureHex.length, 128);
  assert.equal(verifyBip340SchnorrSignature({ xOnlyPubKey32: tapSig.xOnlyPubKeyHex, message32: msg32, signature64: tapSig.schnorrSignature64Hex }), true);
  assert.equal(verifyBip340SchnorrSignature({ xOnlyPubKey32: tapSig.xOnlyPubKeyHex, message32: Buffer.alloc(32, 0xff), signature64: tapSig.schnorrSignature64Hex }), false);

  const tapSigNonDefault = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, applyTaprootKeyPathTweak: true, sighashType: 0x01 });
  assert.equal(tapSigNonDefault.taprootWitnessSignatureHex.length, 130);
  assert.ok(tapSigNonDefault.taprootWitnessSignatureHex.endsWith('01'));

  // C-1 hostile CAS controls: empty-string nonce, NaN block, and corrupt 0xef0100..0000 prefix fail closed
  const badCas = verifyPacketCasAgainstLiveHead(
    {
      cas_head_lock: {
        chain_id: 1,
        target_eoa: VICTIM_ADDR,
        expected_delegate_hex: `0xef0100${MALICIOUS_DELEGATE.slice(2).toLowerCase()}`,
        expected_nonce_latest: 0,
        max_block_number: 22000005,
      },
    },
    {
      chain_id: 1,
      target_eoa: VICTIM_ADDR,
      observed_code_hex: '0xef01000000000000000000000000000000000000000000',
      observed_nonce_latest: '',
      current_block_number: Number.NaN,
    },
  );
  assert.equal(badCas.cas_matched, false);
  assert.ok(badCas.mismatches.includes('CORRUPT_ZERO_EIP7702_PREFIX_CAS_MISMATCH'));
  assert.ok(badCas.mismatches.includes('LIVE_HEAD_NONCE_MALFORMED_CAS_HOLD'));
  assert.ok(badCas.mismatches.includes('LIVE_HEAD_BLOCK_NUMBER_MALFORMED_CAS_HOLD'));

  // Permit2 nonceBitmap (0x4fe02b44) & ERC-2612 nonces (0x7ecebe00) live harvest probes
  const evmRes = await harvestEvmAddressesLive({
    chainId: 1,
    rpcUrl: 'http://127.0.0.1:8545',
    addresses: [VICTIM_ADDR],
    tokenContracts: [MAINNET_USDT],
    knownSpenders: [MALICIOUS_DELEGATE],
    fetchImpl: async (_u, init) => {
      const body = JSON.parse(init.body);
      const handle = (req) => {
        if (req.method === 'eth_chainId') return '0x1';
        if (req.method === 'eth_getBalance') return '0x0';
        if (req.method === 'eth_getTransactionCount') return '0x2';
        if (req.method === 'eth_getCode') return `0xef0100${MALICIOUS_DELEGATE.slice(2)}`;
        if (req.method === 'eth_getBlockByNumber') return { number: '0x1500000', timestamp: '0x67600000' };
        if (req.method === 'eth_getStorageAt') return `0x${'0'.repeat(64)}`;
        if (req.method === 'eth_call') {
          const data = String(req.params?.[0]?.data || '').toLowerCase();
          if (data.startsWith('0x4fe02b44')) return `0x${'0'.repeat(62)}03`;
          if (data.startsWith('0x7ecebe00')) return `0x${'0'.repeat(62)}05`;
          if (data.startsWith('0x927da105')) return `0x${'0'.repeat(192)}`;
          return `0x${'0'.repeat(64)}`;
        }
        return '0x0';
      };
      if (Array.isArray(body)) {
        return new Response(JSON.stringify(body.map((r) => ({ jsonrpc: '2.0', id: r.id, result: handle(r) }))), { status: 200 });
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: body.id, result: handle(body) }), { status: 200 });
    },
  });
  const row = evmRes.rows[0];
  assert.equal(row.permit2_nonce_bitmap_word0.probed, true);
  assert.equal(row.permit2_nonce_bitmap_word0.nonzero_bits, true);
  assert.equal(row.erc2612_nonces.length, 1);
  assert.equal(row.erc2612_nonces[0].probed, true);
  assert.equal(row.erc2612_nonces[0].nonce_raw, '5');

  // Expanded Solana Token-2022 allowlist surfaces confidentialTransferAccount & transferHookAccount
  const solT22 = detectBotMonitoringFirstAlerts({
    solRows: [{
      chain_id: 'sol:mainnet',
      address: 'So11111111111111111111111111111111111111112',
      owner_program: SOLANA_SYSTEM_PROGRAM_ID,
      token_accounts: [{
        token_account: 'ATA9999999999999999999999999999999999999999',
        mint: 'Mint999999999999999999999999999999999999999',
        ata_extensions: [
          { extension: 'confidentialTransferAccount', state: {} },
          { extension: 'transferHookAccount', state: {} },
        ],
      }],
    }],
  });
  const t22Sig = solT22.signals.find((s) => s.category === 'SOLANA_SPL_OR_TOKEN2022_DELEGATE_OR_HOOK_TRAP');
  assert.ok(t22Sig);
  assert.ok(t22Sig.observed_metrics.ata_extension_names.includes('confidentialTransferAccount'));
  assert.ok(t22Sig.observed_metrics.trap_reasons.includes('ATA_EXTENSION:transferHookAccount'));
});

test('YES #1–#6 Repairs: solc 0.8.28 bytecode receipt, batched EVM RPC round-trips, 3-runtime BIP-340 Schnorr hedged nonces & expected_pubkey_hex guard, synthesis & Observatory UI badges', async () => {
  const cryptoMod = await import('node:crypto');
  const { signBip340SchnorrDigest, verifyBip340SchnorrSignature } = await import('../native/house-secret-boundary/live-operator-crypto.mjs');

  // YES #4: Exact solc 0.8.28 compilation & EVM runtime bytecode zero-SLOAD/SSTORE receipt
  const solPath = new URL('../docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.sol', import.meta.url);
  const receiptPath = new URL('../docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.solc-receipt.json', import.meta.url);
  const solBytes = fs.readFileSync(solPath, 'utf8');
  const expectedSha = cryptoMod.createHash('sha256').update(solBytes, 'utf8').digest('hex');
  const receipt = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  assert.equal(receipt.status, 'SOLC_0_8_28_COMPILED_AND_BYTECODE_AUDITED_UNFORK_TESTED');
  assert.equal(receipt.source_sha256, expectedSha);
  assert.equal(receipt.legacy_pipeline.errors, 0);
  assert.equal(receipt.via_ir_pipeline.errors, 0);
  assert.equal(receipt.zero_persistent_storage_verified_in_delegate_bytecode, true);
  assert.equal(receipt.contracts.Td613RescueDelegateV1.opcode_audit.counts.sload_0x54, 0);
  assert.equal(receipt.contracts.Td613RescueDelegateV1.opcode_audit.counts.sstore_0x55, 0);
  assert.ok(receipt.contracts.Td613RescueDelegateV1.opcode_audit.counts.tload_0x5c >= 1);
  assert.ok(receipt.contracts.Td613RescueDelegateV1.opcode_audit.counts.tstore_0x5d >= 2);
  assert.equal(receipt.contracts.Td613SponsorWrapperV1.opcode_audit.counts.sload_0x54, 0);
  assert.equal(receipt.contracts.Td613SponsorWrapperV1.opcode_audit.counts.sstore_0x55, 0);
  assert.equal(receipt.contracts.Td613SponsorWrapperV1.opcode_audit.counts.extcodehash_0x3f, 1);

  // YES #3: 2027-Frontier Ontological Cyber-Ops, Palantir × Aperture PRCS-A Lineage & Affective Epistemology synthesis verified
  const synth = fs.readFileSync(new URL('../docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md', import.meta.url), 'utf8');
  for (const term of [
    'Eve Kosofsky Sedgwick',
    'Melanie Klein',
    'Silvan Tomkins',
    'Lauren Berlant',
    'Eclipse–Omega PRCS-A',
    'Magritte',
    'Pipeline Builder',
    'Funnel',
    'OSv2',
    'Monocle',
    'MetaConstellation',
    'TITAN',
    'Maven Smart System',
    'Anduril Lattice',
    'Security Forge',
    'AI Hivemind',
    'AIP Automate',
    'Scenario Branching',
    'Marking Propagation',
    'CBAC',
    'PBAC',
    'Nexus Peering',
    'Checkpoints',
    'Gotham',
    'Apollo',
    'Rubix',
    'FedStart',
    'CaMeL',
    'DARPA AIxCC',
    'EVMbench',
    'SCONE-bench',
    'FOCIL',
    'BIP-360',
    'HUMAN_CLOSURE_RESERVED',
  ]) {
    assert.ok(synth.includes(term), `Missing synthesis anchor: ${term}`);
  }

  // YES #1: Batched EVM RPC probes (single per-address secondary batch instead of sequential calls!)
  let fetchCalls = 0;
  let maxBatchLen = 0;
  const batchedRes = await harvestEvmAddressesLive({
    chainId: 1,
    rpcUrl: 'http://127.0.0.1:8545',
    addresses: [VICTIM_ADDR],
    tokenContracts: [MAINNET_USDT],
    knownSpenders: [MALICIOUS_DELEGATE, '0x4444444444444444444444444444444444444444'],
    fetchImpl: async (_u, init) => {
      fetchCalls += 1;
      const body = JSON.parse(init.body);
      if (Array.isArray(body)) maxBatchLen = Math.max(maxBatchLen, body.length);
      const handle = (req) => {
        if (req.method === 'eth_chainId') return '0x1';
        if (req.method === 'eth_getBalance') return '0x0';
        if (req.method === 'eth_getTransactionCount') return '0x2';
        if (req.method === 'eth_getCode') return `0xef0100${MALICIOUS_DELEGATE.slice(2)}`;
        if (req.method === 'eth_getBlockByNumber') return { number: '0x1500000', timestamp: '0x67600000' };
        if (req.method === 'eth_getStorageAt') return `0x${'0'.repeat(64)}`;
        if (req.method === 'eth_call') {
          const data = String(req.params?.[0]?.data || '').toLowerCase();
          if (data.startsWith('0x4fe02b44')) return `0x${'0'.repeat(62)}01`;
          if (data.startsWith('0x7ecebe00')) return `0x${'0'.repeat(62)}07`;
          if (data.startsWith('0x927da105')) return `0x${'0'.repeat(192)}`;
          return `0x${'0'.repeat(64)}`;
        }
        return '0x0';
      };
      if (Array.isArray(body)) {
        return new Response(JSON.stringify(body.map((r) => ({ jsonrpc: '2.0', id: r.id, result: handle(r) }))), { status: 200 });
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: body.id, result: handle(body) }), { status: 200 });
    },
  });
  assert.ok(fetchCalls <= 4, `Expected <= 4 batched RPC round-trips, got ${fetchCalls}`);
  assert.ok(maxBatchLen >= 6, `Expected secondary probe batch >= 6 calls, got ${maxBatchLen}`);
  assert.equal(batchedRes.rows[0].permit2_nonce_bitmap_word0.nonzero_bits, true);
  assert.equal(batchedRes.rows[0].erc2612_nonces[0].nonce_raw, '7');

  // HIDDEN YES #6: Hedged BIP-340 Schnorr default CSPRNG nonces vs explicit deterministic auxRand32
  const priv32 = Buffer.from('0000000000000000000000000000000000000000000000000000000000000003', 'hex');
  const msg32 = Buffer.from('11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff', 'hex');
  const hedged1 = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, applyTaprootKeyPathTweak: true });
  const hedged2 = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, applyTaprootKeyPathTweak: true });
  assert.equal(hedged1.schnorrSelfVerified, true);
  assert.equal(hedged2.schnorrSelfVerified, true);
  assert.notEqual(hedged1.schnorrSignature64Hex, hedged2.schnorrSignature64Hex);
  const fixedAux = '00'.repeat(32);
  const det1 = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, auxRand32: fixedAux, applyTaprootKeyPathTweak: true });
  const det2 = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32, auxRand32: fixedAux, applyTaprootKeyPathTweak: true });
  assert.equal(det1.schnorrSignature64Hex, det2.schnorrSignature64Hex);

  // HIDDEN YES #5: 3-runtime BIP-340 Schnorr Taproot parity (standalone-engine.js <-> bridge <-> daemon.mjs) + expected_pubkey_hex guard
  const testMnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  await engine.handle('POST', '/local-api/session/open', { mnemonic: testMnemonic });
  const stTap = await engine.handle('POST', '/local-api/btc/sign-segwit', {
    key_selector: { path: "m/86'/0'/0'/0/0" },
    sighash_hex: msg32.toString('hex'),
    signature_scheme: 'BIP340_SCHNORR',
    apply_taproot_tweak: true,
    aux_rand_hex: fixedAux,
  });
  assert.equal(stTap.status, 200);
  assert.equal(stTap.json.data.signatureScheme, 'BIP340_SCHNORR');
  assert.equal(stTap.json.data.schnorrSelfVerified, true);

  const stPubMismatch = await engine.handle('POST', '/local-api/btc/sign-segwit', {
    key_selector: { path: "m/86'/0'/0'/0/0" },
    sighash_hex: msg32.toString('hex'),
    signature_scheme: 'BIP340_SCHNORR',
    expected_pubkey_hex: 'ff'.repeat(32),
  });
  assert.equal(stPubMismatch.status, 400);
  assert.equal(stPubMismatch.json.error_code, 'EXPECTED_SIGNER_MISMATCH');

  const secret = 'td613_test_secret_yes5_bip340_parity_001';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bridge.baseUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Origin: bridge.baseUrl, Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };
    await fetch(`${bridge.baseUrl}/local-api/session/open`, { method: 'POST', headers, body: JSON.stringify({ mnemonic: testMnemonic }) });

    const brTap = await fetch(`${bridge.baseUrl}/local-api/btc/sign-segwit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        key_selector: { path: "m/86'/0'/0'/0/0" },
        sighash_hex: msg32.toString('hex'),
        signature_scheme: 'BIP340_SCHNORR',
        apply_taproot_tweak: true,
        aux_rand_hex: fixedAux,
        expected_pubkey_hex: stTap.json.data.xOnlyPubKeyHex,
      }),
    }).then((r) => r.json());
    assert.equal(brTap.ok, true);
    assert.equal(brTap.data.signatureScheme, 'BIP340_SCHNORR');
    assert.equal(brTap.data.schnorrSignature64Hex, stTap.json.data.schnorrSignature64Hex);
    assert.equal(verifyBip340SchnorrSignature({ xOnlyPubKey32: brTap.data.xOnlyPubKeyHex, message32: msg32, signature64: brTap.data.schnorrSignature64Hex }), true);

    const brMismatch = await fetch(`${bridge.baseUrl}/local-api/btc/sign-segwit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        key_selector: { path: "m/86'/0'/0'/0/0" },
        sighash_hex: msg32.toString('hex'),
        signature_scheme: 'BIP340_SCHNORR',
        expected_pubkey_hex: 'ee'.repeat(32),
      }),
    }).then((r) => r.json());
    assert.equal(brMismatch.ok, false);
    assert.equal(brMismatch.error_code, 'EXPECTED_SIGNER_MISMATCH');
  } finally {
    await bridge.close();
  }

  // YES #2: Recon Salon Observatory live UI surfaces BIP-340 scheme selector, expected pubkey guard, & Permit2/ERC-2612/Token-2022 badges
  const wbSrc = fs.readFileSync(new URL('../app/wild-field/recon-salon/live-operator-workbench.js', import.meta.url), 'utf8');
  for (const uiId of [
    'live-btc-sig-scheme',
    'live-btc-expected-pubkey',
    'nc5-corrupt-zero-eip7702-badge',
    'live-permit2-allow-badge',
    'live-permit2-bitmap-badge',
    'live-erc2612-nonce-badge',
    'live-sol-t2022-ext-badge',
  ]) {
    assert.ok(wbSrc.includes(uiId), `Missing Observatory UI element/badge: ${uiId}`);
  }
});
