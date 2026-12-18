import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';

import {
  CANONICAL_SOLANA_MINTS,
  decodeEvmRevertData,
  deriveFullPuzzleMatrix,
  encodeErc20Calldata,
  verifyLiveOperatorCryptoVectors,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  analyzeEvmBytecodeStatic,
  broadcastSignedEvmTransactionLive,
  ensNamehash,
  harvestBitcoinAddressesLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  inspectEnsNameLive,
  inspectEvmContractLive,
  simulateEvmTransactionLive,
  synthesizePuzzleFindings,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { CLOSED_ERROR_CODES } from '../native/house-secret-boundary/daemon.mjs';
import { launchIsolatedBoundary } from '../native/house-secret-boundary/launcher.mjs';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';

const SYNTH_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const SYNTH_WIF_KEY1 = 'KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn';
const SYNTH_RAW_KEY2 = '0000000000000000000000000000000000000000000000000000000000000002';

// Helper for mocked EVM / BTC / SOL RPC responses
function buildMockChainFetch() {
  const implAddr = '0x1111111111111111111111111111111111111111';
  const proxyAddr = '0x2222222222222222222222222222222222222222';
  const activeEvmAddr = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94'; // abandon[0]
  const drainedEvmAddr = '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'; // WIF key=1
  const ensOwner = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
  const ensResolver = '0x4976fb03C32e5B8cfe2b6cCB31c09Ba78EBaBa41';

  // Synthetic implementation bytecode: PUSH4 approve (095ea7b3) + PUSH4 transferFrom (23b872dd) + TIMESTAMP (42) + ORIGIN (32) + PUSH18 "Time window closed" + REVERT (fd)
  const asciiMsg = Buffer.from('Time window closed', 'ascii').toString('hex');
  const implBytecode = `0x63095ea7b36323b872dd63deadbeef423271${asciiMsg}fd`;
  // Minimal proxy pointing to implAddr
  const proxyBytecode = `0x363d3d373d3d3d363d73${implAddr.slice(2)}5af43d82803e903d91602b57fd5bf3`;

  const encodeAbiStr = (s) => {
    const hex = Buffer.from(s, 'utf8').toString('hex');
    const len = (hex.length / 2).toString(16).padStart(64, '0');
    const padded = hex.padEnd(Math.ceil(hex.length / 64) * 64, '0');
    return `0x${'20'.padStart(64, '0')}${len}${padded}`;
  };

  return async function mockFetch(url, opts = {}) {
    const urlStr = String(url);
    if (urlStr.includes('/address/')) {
      const addr = decodeURIComponent(urlStr.split('/address/')[1]);
      if (addr === 'bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            chain_stats: { funded_txo_sum: 250000, spent_txo_sum: 250000, tx_count: 2 },
            mempool_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chain_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 },
          mempool_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 },
        }),
      };
    }

    const body = JSON.parse(opts.body || '{}');
    const { method, params = [] } = body;

    // Solana RPC mock
    if (method === 'getBalance') {
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: 500000 } }) };
    }
    if (method === 'getSignaturesForAddress') {
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: [{ signature: 'mockSig1' }] }) };
    }
    if (method === 'getTokenAccountsByOwner') {
      const programId = params[1]?.programId;
      if (programId === 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            jsonrpc: '2.0',
            id: 1,
            result: {
              value: [{
                pubkey: 'MockWifAtaAccount11111111111111111111111111',
                account: {
                  data: {
                    parsed: {
                      info: {
                        mint: CANONICAL_SOLANA_MINTS.WIF,
                        tokenAmount: { amount: '613000000', uiAmountString: '613.0', decimals: 6 },
                      },
                    },
                  },
                },
              }],
            },
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: [] } }) };
    }

    // EVM JSON-RPC mock
    if (method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x1' }) };
    if (method === 'eth_gasPrice') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x4a817c800' }) };
    if (method === 'eth_getCode') {
      const target = String(params[0] || '').toLowerCase();
      if (target === proxyAddr.toLowerCase()) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: proxyBytecode }) };
      if (target === implAddr.toLowerCase()) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: implBytecode }) };
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x' }) };
    }
    if (method === 'eth_getStorageAt') {
      const slot = String(params[1] || '').toLowerCase();
      if (slot === '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc') {
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x000000000000000000000000${implAddr.slice(2)}` }) };
      }
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${'0'.repeat(64)}` }) };
    }
    if (method === 'eth_getBalance') {
      const a = String(params[0] || '').toLowerCase();
      if (a === activeEvmAddr.toLowerCase()) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0xde0b6b3a7640000' }) }; // 1 ETH
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
    }
    if (method === 'eth_getTransactionCount') {
      const a = String(params[0] || '').toLowerCase();
      if (a === activeEvmAddr.toLowerCase()) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x5' }) };
      if (a === drainedEvmAddr.toLowerCase()) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x3' }) }; // zero balance with prior tx!
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
    }
    if (method === 'eth_call') {
      const callObj = params[0] || {};
      const data = String(callObj.data || '').toLowerCase();
      if (data === '0x06fdde03') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: encodeAbiStr('Puzzle Token') }) };
      if (data === '0x95d89b41') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: encodeAbiStr('PZL') }) };
      if (data === '0x313ce567') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${(18).toString(16).padStart(64, '0')}` }) };
      if (data === '0x18160ddd') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${(1000000n).toString(16).padStart(64, '0')}` }) };
      if (data.startsWith('0x70a08231')) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${(42000n).toString(16).padStart(64, '0')}` }) };
      // ENS registry calls
      if (data.startsWith('0x02571be3')) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x000000000000000000000000${ensOwner.slice(2)}` }) };
      if (data.startsWith('0x0178b8bf')) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x000000000000000000000000${ensResolver.slice(2)}` }) };
      if (data.startsWith('0x3b3b57de')) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x000000000000000000000000${ensOwner.slice(2)}` }) };
      // Deliberate revert trigger for testing revert decoder
      if (data === '0xdeadbeef') {
        const msgHex = Buffer.from('Window closed', 'utf8').toString('hex');
        const revertData = `0x08c379a0${'20'.padStart(64, '0')}${(msgHex.length / 2).toString(16).padStart(64, '0')}${msgHex.padEnd(64, '0')}`;
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, error: { code: 3, message: 'execution reverted', data: revertData } }) };
      }
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${'1'.padStart(64, '0')}` }) };
    }
    if (method === 'eth_estimateGas') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0xb5b8' }) };
    if (method === 'eth_sendRawTransaction') {
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: `0x${'ab'.repeat(32)}` }) };
    }
    throw new Error(`UNMOCKED_METHOD:${method}`);
  };
}

function httpRequest({ port, method = 'GET', path: reqPath, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body !== null) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

test('V3 Live Operator Cryptographic Engine passes all 20 published vectors (Taproot, WIF, Solana $WIF ATA, EVM RFC-6979, Vault)', () => {
  const report = verifyLiveOperatorCryptoVectors();
  assert.equal(report.all_passed, true);
  assert.equal(report.vector_count, 20);

  // Verify revert decoder handles Panic(uint256) and custom error selectors cleanly
  const panicDivZero = decodeEvmRevertData(`0x4e487b71${(0x12).toString(16).padStart(64, '0')}`);
  assert.equal(panicDivZero.kind, 'PANIC_UINT256');
  assert.equal(panicDivZero.message, 'DIVISION_BY_ZERO');

  const customErr = decodeEvmRevertData('0x12345678aabbccdd');
  assert.equal(customErr.kind, 'CUSTOM_ERROR');
  assert.equal(customErr.selector, '0x12345678');

  // Verify full puzzle matrix combines mnemonic + WIF + raw hex + passphrases + high-gap indices
  const mat = deriveFullPuzzleMatrix({
    mnemonic: SYNTH_MNEMONIC,
    wif: SYNTH_WIF_KEY1,
    rawPrivateKeyHex: SYNTH_RAW_KEY2,
    candidatePassphrases: ['', 'CLUE_ALPHA'],
    count: 2,
    extraIndices: [37, 613],
    customPaths: ["m/44'/60'/0'/0/999"],
  });
  assert.equal(mat.private_keys_exported, false);
  assert.ok(mat.identifiers.some((x) => x.address === 'bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr'));
  assert.ok(mat.identifiers.some((x) => x.address === '1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH'));
  assert.ok(mat.identifiers.some((x) => x.address === '1EHNa6Q4Jz2uvNExL497mE43ikXhwF6kZm'));
  assert.ok(mat.identifiers.some((x) => x.family === 'SOL' && x.solana_atas.some((a) => a.symbol === 'WIF' && a.mint === CANONICAL_SOLANA_MINTS.WIF)));
});

test('V3 Live Multi-Chain Analyzer: bytecode proxy/opcode forensics, EIP-137 ENS, EVM/BTC/SOL harvest, eth_call & synthesis', async () => {
  const mockFetch = buildMockChainFetch();

  // Official EIP-137 namehash vector for vitalik.eth
  assert.equal(ensNamehash('vitalik.eth'), '0xee6c4522aab0003e8d14cd40a6af439055fd2577951148c14b6cea9a53475835');

  const contractAudit = await inspectEvmContractLive({
    rpcUrl: 'http://mock.local',
    contractAddress: '0x2222222222222222222222222222222222222222',
    fetchImpl: mockFetch,
  });
  assert.equal(contractAudit.is_contract, true);
  assert.equal(contractAudit.resolved_implementation_address, '0x1111111111111111111111111111111111111111');
  assert.equal(contractAudit.erc20_metadata.symbol, 'PZL');
  assert.equal(contractAudit.implementation_bytecode_analysis.opcode_flags.uses_timestamp_0x42, true);
  assert.equal(contractAudit.implementation_bytecode_analysis.opcode_flags.uses_tx_origin_0x32, true);
  assert.ok(contractAudit.implementation_bytecode_analysis.known_selectors.some((s) => s.selector === '0x095ea7b3'));
  assert.ok(contractAudit.implementation_bytecode_analysis.embedded_ascii_strings.includes('Time window closed'));
  assert.ok(contractAudit.forensic_flags.some((f) => f.includes('PROXY_DETECTED')));
  assert.ok(contractAudit.forensic_flags.some((f) => f.includes('TIME_OR_BLOCK_GATED_LOGIC')));

  const ensAudit = await inspectEnsNameLive({ rpcUrl: 'http://mock.local', ensName: 'vitalik.eth', fetchImpl: mockFetch });
  assert.equal(ensAudit.registry_owner_current, '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
  assert.equal(ensAudit.resolved_address_current, '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');

  const matrix = deriveFullPuzzleMatrix({ mnemonic: SYNTH_MNEMONIC, wif: SYNTH_WIF_KEY1, count: 1, extraIndices: [] });
  const evmHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'http://mock.local',
    chainId: 1,
    addresses: ['0x9858EfFD232B4033E47d90003D41EC34EcaEda94', '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'],
    tokenContracts: ['0x2222222222222222222222222222222222222222'],
    fetchImpl: mockFetch,
  });
  assert.equal(evmHarvest.active_count, 2);
  const drainedRow = evmHarvest.rows.find((r) => r.address === '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf');
  assert.equal(drainedRow.zero_balance_with_prior_activity, true);

  const btcHarvest = await harvestBitcoinAddressesLive({
    esploraUrl: 'http://mock.esplora',
    addresses: ['bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr'],
    fetchImpl: mockFetch,
  });
  assert.equal(btcHarvest.active_count, 1);
  assert.equal(btcHarvest.rows[0].zero_balance_with_prior_activity, true);

  const solAddr = matrix.identifiers.find((x) => x.family === 'SOL').address;
  const solHarvest = await harvestSolanaAddressesLive({
    rpcUrl: 'http://mock.sol',
    addresses: [solAddr],
    fetchImpl: mockFetch,
  });
  assert.equal(solHarvest.active_count, 1);
  assert.equal(solHarvest.rows[0].token_accounts[0].is_canonical_wif, true);

  const synthesis = synthesizePuzzleFindings({
    matrix,
    evmHarvests: [evmHarvest],
    btcHarvest,
    solHarvest,
    contractAudits: [contractAudit],
    ensAudits: [ensAudit],
    cluesNote: 'Time-window token + WIF key',
  });
  assert.equal(synthesis.active_address_hits_count, 4);
  assert.ok(synthesis.active_address_hits.every((h) => h.derivation_paths.length >= 1));

  // Simulation success + revert decode + broadcast receipt
  const simOk = await simulateEvmTransactionLive({
    rpcUrl: 'http://mock.local',
    from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
    to: '0x2222222222222222222222222222222222222222',
    data: encodeErc20Calldata('approve', { spender: '0x000000000000000000000000000000000000dead', amount: 0n }),
    fetchImpl: mockFetch,
  });
  assert.equal(simOk.call_succeeded, true);
  assert.equal(simOk.nonce_pending, 5);
  assert.equal(simOk.estimated_gas, '46520');

  const simRev = await simulateEvmTransactionLive({
    rpcUrl: 'http://mock.local',
    from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
    to: '0x2222222222222222222222222222222222222222',
    data: '0xdeadbeef',
    fetchImpl: mockFetch,
  });
  assert.equal(simRev.call_succeeded, false);
  assert.equal(simRev.decoded_revert.kind, 'ERROR_STRING');
  assert.equal(simRev.decoded_revert.message, 'Window closed');

  const bcast = await broadcastSignedEvmTransactionLive({
    rpcUrl: 'http://mock.local',
    rawTransactionHex: '0x02f801',
    fetchImpl: mockFetch,
  });
  assert.equal(bcast.broadcast_accepted, true);
  assert.equal(bcast.tx_hash, `0x${'ab'.repeat(32)}`);

  // Static bytecode check on empty EOA
  assert.equal(analyzeEvmBytecodeStatic('0x').is_contract, false);
});

test('Isolated Daemon preserves V2 synthetic prohibition by default while enabling Operator Live Mode when explicitly bootstrapped', async () => {
  // 1. Default V2 launch refuses operator live ops and signing
  const v2Daemon = await launchIsolatedBoundary({ syntheticHarnessMode: true, enableOperatorLiveMode: false });
  try {
    const deniedOpen = await v2Daemon.call('session.open_operator', { mnemonic: SYNTH_MNEMONIC });
    assert.equal(deniedOpen.ok, false);
    assert.equal(deniedOpen.error_code, CLOSED_ERROR_CODES.OPERATOR_MODE_NOT_ENABLED);
    assert.equal(JSON.stringify(deniedOpen).includes('abandon'), false);

    const deniedSign = await v2Daemon.call('session.sign_evm_tx', {});
    assert.equal(deniedSign.ok, false);
    assert.equal(deniedSign.error_code, CLOSED_ERROR_CODES.PROHIBITED_OPERATION);
  } finally {
    await v2Daemon.terminate();
  }

  // 2. Explicit Operator Live launch unlocks full derivation, signing, and .td613vault directly in RAM
  const liveDaemon = await launchIsolatedBoundary({ syntheticHarnessMode: true, enableOperatorLiveMode: true });
  try {
    const openResp = await liveDaemon.call('session.open_operator', {
      mnemonic: SYNTH_MNEMONIC,
      wif: SYNTH_WIF_KEY1,
      candidate_passphrases: ['', 'PUZZLE_CLUE_613'],
      label: 'Daemon Test Case',
      clues_note: 'Test clue metadata',
    });
    assert.equal(openResp.ok, true);
    assert.equal(openResp.data.has_mnemonic, true);
    assert.equal(openResp.data.has_wif, true);
    assert.equal(JSON.stringify(openResp).includes('abandon'), false);
    assert.equal(JSON.stringify(openResp).includes(SYNTH_WIF_KEY1), false);
    assert.equal(JSON.stringify(openResp).includes('PUZZLE_CLUE_613'), false);

    const matResp = await liveDaemon.call('session.derive_puzzle_matrix', { count: 2, extra_indices: [37] });
    assert.equal(matResp.ok, true);
    assert.equal(matResp.data.private_keys_exported, false);
    assert.ok(matResp.data.identifiers.some((x) => x.address === '0x9858EfFD232B4033E47d90003D41EC34EcaEda94'));
    assert.ok(matResp.data.identifiers.some((x) => x.address === '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'));

    // Sign EIP-1559 tx using WIF key with exact expected_from verification
    const signedWifTx = await liveDaemon.call('session.sign_evm_tx', {
      key_selector: { source: 'WIF' },
      expected_from: '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
      tx: {
        type: 2,
        chainId: 1,
        nonce: 3,
        gasLimit: '65000',
        maxPriorityFeePerGas: '1000000000',
        maxFeePerGas: '20000000000',
        to: '0x2222222222222222222222222222222222222222',
        value: '0',
        data: encodeErc20Calldata('approve', { spender: '0x000000000000000000000000000000000000dead', amount: 0n }),
      },
    });
    assert.equal(signedWifTx.ok, true);
    assert.equal(signedWifTx.data.from, '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf');
    assert.ok(signedWifTx.data.rawTransactionHex.startsWith('0x02'));

    // Expected signer mismatch is strictly rejected
    const badExpected = await liveDaemon.call('session.sign_evm_tx', {
      key_selector: { source: 'WIF' },
      expected_from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
      tx: { type: 2, chainId: 1, nonce: 0, to: '0x2222222222222222222222222222222222222222' },
    });
    assert.equal(badExpected.ok, false);
    assert.equal(badExpected.error_code, CLOSED_ERROR_CODES.EXPECTED_SIGNER_MISMATCH);

    // Sign Solana Ed25519 message
    const solSign = await liveDaemon.call('session.sign_solana_message', {
      key_selector: { path: "m/44'/501'/0'/0'" },
      message_hex: Buffer.from('td613-sol-op', 'utf8').toString('hex'),
    });
    assert.equal(solSign.ok, true);
    assert.equal(solSign.data.verified, true);

    // Encrypt active RAM session -> close -> decrypt directly into RAM without returning secrets
    const encResp = await liveDaemon.call('vault.encrypt', { password: 'VaultPassword!613', use_active_session: true });
    assert.equal(encResp.ok, true);
    assert.equal(encResp.data.vault_document.schema, 'td613.hma.encrypted-vault/v1');
    assert.equal(JSON.stringify(encResp).includes('abandon'), false);
    assert.equal(JSON.stringify(encResp).includes('VaultPassword!613'), false);

    const closed = await liveDaemon.call('session.close', {});
    assert.equal(closed.ok, true);
    assert.equal(closed.data.zeroized, true);

    const decOpen = await liveDaemon.call('vault.decrypt_and_open', {
      vault_document: encResp.data.vault_document,
      password: 'VaultPassword!613',
    });
    assert.equal(decOpen.ok, true);
    assert.equal(decOpen.data.has_mnemonic, true);
    assert.equal(decOpen.data.has_wif, true);
    assert.equal(decOpen.data.label, 'Daemon Test Case');
    assert.equal(JSON.stringify(decOpen).includes('abandon'), false);
    assert.equal(JSON.stringify(decOpen).includes(SYNTH_WIF_KEY1), false);

    // Lock zeroizes RAM and refuses signing
    await liveDaemon.call('session.lock', {});
    const postLockSign = await liveDaemon.call('session.sign_evm_tx', { key_selector: { source: 'WIF' }, tx: {} });
    assert.equal(postLockSign.ok, false);
    assert.equal(postLockSign.error_code, CLOSED_ERROR_CODES.SESSION_LOCKED);
  } finally {
    await liveDaemon.terminate();
  }
});

test('Operator Localhost Bridge enforces 127.0.0.1 Host/Origin, Operator Secret, CSRF, and completes full end-to-end live puzzle flow', async () => {
  const secret = 'test-operator-secret-at-least-24-chars-613';
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: secret,
    fetchImpl: buildMockChainFetch(),
    syntheticHarnessMode: true,
  });

  try {
    const port = bridge.port;
    const hostHdr = `127.0.0.1:${port}`;

    // 1. DNS rebinding / foreign Host & foreign Origin blocked (403)
    const badHost = await httpRequest({ port, path: '/local-api/status', headers: { Host: 'evil.example.com' } });
    assert.equal(badHost.status, 403);
    assert.equal(badHost.json.error_code, 'LOOPBACK_ORIGIN_OR_HOST_REJECTED');

    const badOrigin = await httpRequest({ port, path: '/local-api/status', headers: { Host: hostHdr, Origin: 'https://evil.example.com' } });
    assert.equal(badOrigin.status, 403);

    // 2. Public status detects bridge without leaking secrets
    const status0 = await httpRequest({ port, path: '/local-api/status', headers: { Host: hostHdr } });
    assert.equal(status0.status, 200);
    assert.equal(status0.json.local_operator_bridge, true);
    assert.equal(status0.json.authenticated, false);
    assert.equal(JSON.stringify(status0.json).includes(secret), false);

    // 3. Unauthenticated session/open & wrong operator secret rejected (401)
    const unauthOpen = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/session/open',
      headers: { Host: hostHdr, 'Content-Type': 'application/json' },
      body: { mnemonic: SYNTH_MNEMONIC },
    });
    assert.equal(unauthOpen.status, 401);

    const wrongLogin = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/auth/login',
      headers: { Host: hostHdr, 'Content-Type': 'application/json' },
      body: { operator_secret: 'wrong-secret' },
    });
    assert.equal(wrongLogin.status, 401);

    // 4. Valid Operator Secret login issues HttpOnly SameSite=Strict cookie + CSRF token
    const login = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/auth/login',
      headers: { Host: hostHdr, 'Content-Type': 'application/json' },
      body: { operator_secret: secret },
    });
    assert.equal(login.status, 200);
    assert.equal(login.json.authenticated, true);
    const setCookie = String(login.headers['set-cookie']?.[0] || '');
    assert.ok(setCookie.includes('HttpOnly') && setCookie.includes('SameSite=Strict'));
    const cookieHeader = setCookie.split(';')[0];
    const csrfToken = login.json.csrf_token;

    // 5. Missing CSRF header rejected (403)
    const noCsrf = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/session/open',
      headers: { Host: hostHdr, Cookie: cookieHeader, 'Content-Type': 'application/json' },
      body: { mnemonic: SYNTH_MNEMONIC },
    });
    assert.equal(noCsrf.status, 403);
    assert.equal(noCsrf.json.error_code, 'CSRF_TOKEN_MISMATCH');

    const authHeaders = {
      Host: hostHdr,
      Cookie: cookieHeader,
      'X-TD613-Local-Csrf': csrfToken,
      'Content-Type': 'application/json',
    };

    // 6. Open session -> Derive matrix -> Inspect contract -> Harvest -> Simulate -> Sign -> Broadcast
    const opened = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/session/open',
      headers: authHeaders,
      body: { mnemonic: SYNTH_MNEMONIC, wif: SYNTH_WIF_KEY1, label: 'HTTP Integration Puzzle' },
    });
    assert.equal(opened.status, 200);
    assert.equal(opened.json.data.has_mnemonic, true);
    assert.equal(opened.json.data.has_wif, true);

    const matrix = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/derive-matrix',
      headers: authHeaders,
      body: { count: 1, extra_indices: [37] },
    });
    assert.equal(matrix.status, 200);
    assert.equal(matrix.json.data.private_keys_exported, false);

    const contract = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/contract/inspect',
      headers: authHeaders,
      body: { rpc_url: 'http://mock.local', contract_address: '0x2222222222222222222222222222222222222222' },
    });
    assert.equal(contract.status, 200);
    assert.equal(contract.json.data.resolved_implementation_address, '0x1111111111111111111111111111111111111111');

    const harvest = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/chain/harvest',
      headers: authHeaders,
      body: {
        evm_targets: [{ rpc_url: 'http://mock.local', chain_id: 1 }],
        evm_addresses: ['0x9858EfFD232B4033E47d90003D41EC34EcaEda94'],
        btc_addresses: ['bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr'],
        sol_addresses: [matrix.json.data.identifiers.find((x) => x.family === 'SOL').address],
        matrix: matrix.json.data,
      },
    });
    assert.equal(harvest.status, 200);
    assert.equal(harvest.json.data.synthesis.active_address_hits_count, 3);

    const calldata = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/evm/encode-erc20',
      headers: authHeaders,
      body: { fn: 'approve', args: { spender: '0x000000000000000000000000000000000000dead', amount: '0' } },
    });
    assert.equal(calldata.status, 200);

    const sim = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/evm/simulate',
      headers: authHeaders,
      body: {
        rpc_url: 'http://mock.local',
        from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
        to: '0x2222222222222222222222222222222222222222',
        data: calldata.json.data.calldata,
      },
    });
    assert.equal(sim.status, 200);
    assert.equal(sim.json.data.call_succeeded, true);

    const signed = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/evm/sign',
      headers: authHeaders,
      body: {
        kind: 'transaction',
        key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0", passphrase_label: 'EMPTY_PASSPHRASE' },
        expected_from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
        tx: {
          type: 2,
          chainId: 1,
          nonce: sim.json.data.nonce_pending,
          gasLimit: sim.json.data.estimated_gas,
          maxPriorityFeePerGas: '1000000000',
          maxFeePerGas: sim.json.data.gas_price_wei,
          to: '0x2222222222222222222222222222222222222222',
          value: '0',
          data: calldata.json.data.calldata,
        },
      },
    });
    assert.equal(signed.status, 200);
    assert.ok(signed.json.data.rawTransactionHex.startsWith('0x02'));

    // Broadcast without explicit confirmation rejected
    const unconfirmedBcast = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/evm/broadcast',
      headers: authHeaders,
      body: { rpc_url: 'http://mock.local', raw_transaction_hex: signed.json.data.rawTransactionHex },
    });
    assert.equal(unconfirmedBcast.status, 400);
    assert.equal(unconfirmedBcast.json.error_code, 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');

    // Confirmed broadcast succeeds
    const bcast = await httpRequest({
      port,
      method: 'POST',
      path: '/local-api/evm/broadcast',
      headers: authHeaders,
      body: {
        operator_confirmed_broadcast: true,
        rpc_url: 'http://mock.local',
        raw_transaction_hex: signed.json.data.rawTransactionHex,
      },
    });
    assert.equal(bcast.status, 200);
    assert.equal(bcast.json.data.broadcast_accepted, true);

    // Logout zeroizes daemon RAM and invalidates cookie
    const logout = await httpRequest({ port, method: 'POST', path: '/local-api/auth/logout', headers: authHeaders, body: {} });
    assert.equal(logout.status, 200);
    assert.equal(logout.json.daemon_zeroized, true);

    const postLogout = await httpRequest({ port, method: 'POST', path: '/local-api/derive-matrix', headers: authHeaders, body: {} });
    assert.equal(postLogout.status, 401);

    // Static Recon Salon Observatory HTML served cleanly on same origin
    const salonPage = await httpRequest({ port, path: '/wild-field/recon-salon/', headers: { Host: hostHdr } });
    assert.equal(salonPage.status, 200);
    assert.ok(salonPage.text.includes('Recon Salon'));
  } finally {
    await bridge.close();
  }
});

test('Live Operator Workbench UI module preserves browser-only purity, zero localStorage secrets, and OPSEC hygiene', () => {
  const uiSrc = fs.readFileSync(path.join(process.cwd(), 'app', 'wild-field', 'recon-salon', 'live-operator-workbench.js'), 'utf8');
  assert.doesNotMatch(uiSrc, /from\s+['"]node:/, 'UI module must not import node:* builtins');
  assert.doesNotMatch(uiSrc, /\b(localStorage|sessionStorage)\b/, 'UI module must never persist secrets to Web Storage');
  for (const re of [
    /\b(Operahouse|The Midnight Line|Latifa 3D|Whistleblower|GPT-6 Leak|Tawanna|Atilla|O'Malley|Latifa)\b/i,
    /anthropic-dangerous-direct-browser-access/i,
    /9B07D8B|X6ZNK5NO51|Khona\u200Clit-po|\u{10D613}/u,
  ]) {
    assert.doesNotMatch(uiSrc, re, `Forbidden presentation/OPSEC token matched ${re}`);
  }
});
