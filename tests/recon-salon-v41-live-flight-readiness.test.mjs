import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';

import {
  computeBip143SegwitSighash,
  computeBip341TaprootSighash,
  eip712EncodeType,
  eip712HashStruct,
  parsePsbtBase64,
  signBtcSegwitDigest,
  signEvmTypedDataV4,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  DEFAULT_RPC_PRESETS,
  broadcastSignedSolanaTransactionLive,
  computeEip1559SafeFeeSchedule,
  evaluateZeroFirstAllowanceRequirement,
  pollEvmBroadcastReceiptLive,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { createIsolatedBoundaryServer, BOUNDARY_SCHEMA } from '../native/house-secret-boundary/daemon.mjs';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import {
  detectSecretPatternInRpcNote,
  formatRpcRedpenLogMarkdown,
} from '../app/wild-field/recon-salon/live-operator-workbench.js';

const SYNTHETIC_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const SYNTHETIC_PRIV32 = Buffer.from('0000000000000000000000000000000000000000000000000000000000000001', 'hex');

function buildMinimalPsbtBase64() {
  // Unsigned tx: version=2, 1 input (32 zero txid + 4 zero vout + 0 scriptLen + 0xfffffffd seq),
  // 1 output (10000 sats + 22-byte P2WPKH scriptPubKey), locktime=0
  const tx = Buffer.concat([
    Buffer.from('02000000', 'hex'), // version 2
    Buffer.from('01', 'hex'), // 1 input
    Buffer.alloc(32, 0x11), // prevout txid
    Buffer.from('00000000', 'hex'), // vout 0
    Buffer.from('00', 'hex'), // empty scriptSig
    Buffer.from('fdffffff', 'hex'), // RBF sequence
    Buffer.from('01', 'hex'), // 1 output
    Buffer.from('1027000000000000', 'hex'), // 10000 sats LE
    Buffer.from('16', 'hex'), // 22 bytes scriptPubKey
    Buffer.from('0014', 'hex'), Buffer.alloc(20, 0x22),
    Buffer.from('00000000', 'hex'), // locktime 0
  ]);
  const psbt = Buffer.concat([
    Buffer.from('70736274ff', 'hex'), // PSBT magic
    Buffer.from([0x01, 0x00]), // global key len 1, type 0x00 (unsigned tx)
    Buffer.from([tx.length]),
    tx,
    Buffer.from([0x00]), // end global map
    Buffer.from([0x00]), // end input 0 map
    Buffer.from([0x00]), // end output 0 map
  ]);
  return psbt.toString('base64');
}

test('RPB-B-9: Room 5 masked mnemonic ingress & zero-echo .txt file-drop hooks are wired in workbench source', () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), 'app', 'wild-field', 'recon-salon', 'live-operator-workbench.js'),
    'utf8',
  );
  assert.match(src, /maskSecretsInput:\s*true/);
  assert.match(src, /id="chk-mask-mnemonic"/);
  assert.match(src, /-webkit-text-security:disc/);
  assert.match(src, /id="live-in-mnemonic-file"/);
  assert.match(src, /loaded mnemonic directly from local \.txt/i);
});

test('RPB-B-10: EIP-712 signTypedData_v4 produces deterministic RFC-6979 ecRecover-verified signature across crypto + standalone + daemon', async () => {
  const typedData = {
    types: {
      EIP712Domain: [
        { name: 'name', type: 'string' },
        { name: 'version', type: 'string' },
        { name: 'chainId', type: 'uint256' },
        { name: 'verifyingContract', type: 'address' },
      ],
      Person: [
        { name: 'name', type: 'string' },
        { name: 'wallet', type: 'address' },
      ],
      Mail: [
        { name: 'from', type: 'Person' },
        { name: 'to', type: 'Person' },
        { name: 'contents', type: 'string' },
      ],
    },
    primaryType: 'Mail',
    domain: {
      name: 'Ether Mail',
      version: '1',
      chainId: 1,
      verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC',
    },
    message: {
      from: { name: 'Cow', wallet: '0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826' },
      to: { name: 'Bob', wallet: '0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB' },
      contents: 'Hello, Bob!',
    },
  };

  assert.equal(
    eip712EncodeType('Mail', typedData.types),
    'Mail(Person from,Person to,string contents)Person(string name,address wallet)',
  );
  const hash1 = eip712HashStruct('Mail', typedData.message, typedData.types);
  assert.equal(hash1.length, 32);

  const direct = signEvmTypedDataV4({ privateKey32: SYNTHETIC_PRIV32, typedData });
  assert.equal(direct.schema, 'td613.hma.eip712-signature/v1');
  assert.equal(direct.ecRecoverVerified, true);
  assert.match(direct.signatureHex, /^0x[0-9a-f]{130}$/);

  // Standalone engine route parity
  const eng = createStandaloneEngine();
  const opened = await eng.handle('POST', '/local-api/session/open', { mnemonic: SYNTHETIC_MNEMONIC });
  assert.equal(opened.json.ok, true);
  const signedEng = await eng.handle('POST', '/local-api/evm/sign', {
    kind: 'typed_data_v4',
    typed_data: typedData,
    key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0" },
  });
  assert.equal(signedEng.json.ok, true);
  assert.equal(signedEng.json.data.ecRecoverVerified, true);
  assert.equal(signedEng.json.data.digestHex, direct.digestHex);

  // Isolated daemon IPC parity
  const ipcToken = crypto.randomBytes(24).toString('hex');
  const boundary = createIsolatedBoundaryServer({ ipcToken, enableOperatorLiveMode: true });
  const { socketPath } = await boundary.start();
  const callIpc = (operation, payload = {}, handle = null) => new Promise((resolve, reject) => {
    const client = net.createConnection(socketPath, () => {
      client.write(`${JSON.stringify({
        schema: BOUNDARY_SCHEMA,
        ipc_token: ipcToken,
        ipc_nonce: crypto.randomBytes(12).toString('hex'),
        operation,
        ...(handle ? { session_handle: handle } : {}),
        payload,
      })}\n`);
    });
    let buf = '';
    client.on('data', (c) => {
      buf += c.toString('utf8');
      if (buf.includes('\n')) {
        client.end();
        resolve(JSON.parse(buf.trim()));
      }
    });
    client.on('error', reject);
  });
  try {
    const openResp = await callIpc('session.open_operator', { mnemonic: SYNTHETIC_MNEMONIC });
    assert.equal(openResp.ok, true);
    const tdResp = await callIpc('session.sign_evm_typed_data', {
      typed_data: typedData,
      key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0" },
    }, openResp.data.session_handle);
    assert.equal(tdResp.ok, true);
    assert.equal(tdResp.data.signatureHex, signedEng.json.data.signatureHex);
    assert.equal(tdResp.data.ecRecoverVerified, true);
  } finally {
    await boundary.shutdown();
  }
});

test('RPB-B-10: Unified generic broadcast receipt polling, Solana sendTransaction fail-closed gate & testnet presets', async () => {
  assert.equal(DEFAULT_RPC_PRESETS.sepolia.chainId, 11155111);
  assert.equal(DEFAULT_RPC_PRESETS.baseSepolia.chainId, 84532);
  assert.equal(DEFAULT_RPC_PRESETS.holesky.chainId, 17000);
  assert.ok(DEFAULT_RPC_PRESETS.solanaDevnet?.rpcUrl);
  assert.ok(DEFAULT_RPC_PRESETS.bitcoinTestnet?.esploraUrl);

  const txHash = `0x${'ab'.repeat(32)}`;
  const owner = '0x0000000000000000000000000000000000000123';
  const target = '0x0000000000000000000000000000000000000456';
  const minedReceipt = {
    transactionHash: txHash,
    blockHash: `0x${'cd'.repeat(32)}`,
    blockNumber: '0x10',
    status: '0x1',
    from: owner,
    to: target,
  };

  let callCount = 0;
  const mockFetch = async (_url, opts) => {
    callCount += 1;
    const req = JSON.parse(opts.body);
    if (req.method === 'eth_getTransactionReceipt') {
      return { ok: true, json: async () => ({ jsonrpc: '2.0', id: 1, result: callCount === 1 ? minedReceipt : null }) };
    }
    if (req.method === 'sendTransaction') {
      return { ok: true, json: async () => ({ jsonrpc: '2.0', id: 1, result: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d1111111111111111' }) };
    }
    throw new Error(`UNEXPECTED_METHOD:${req.method}`);
  };

  // 1st poll: MINED_CONFIRMED
  const poll1 = await pollEvmBroadcastReceiptLive({
    rpcUrl: 'https://rpc.example.test',
    txHash,
    expectedFrom: owner,
    expectedTo: target,
    fetchImpl: mockFetch,
  });
  assert.equal(poll1.state, 'MINED_CONFIRMED');
  assert.equal(poll1.receipt_refresh_re_broadcast_permitted, false);

  // 2nd poll with priorMinedReceipt disappearing -> RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE
  const poll2 = await pollEvmBroadcastReceiptLive({
    rpcUrl: 'https://rpc.example.test',
    txHash,
    expectedFrom: owner,
    expectedTo: target,
    priorMinedReceipt: minedReceipt,
    fetchImpl: mockFetch,
  });
  assert.equal(poll2.state, 'RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE');

  // Solana broadcast fails closed when operator_confirmed_broadcast !== true
  const eng = createStandaloneEngine({ fetchImpl: mockFetch });
  const deniedSol = await eng.handle('POST', '/local-api/solana/broadcast', {
    rpc_url: 'https://api.devnet.solana.com',
    signed_transaction_base64: Buffer.from('test-signed-sol-tx').toString('base64'),
    operator_confirmed_broadcast: false,
  });
  assert.equal(deniedSol.json.ok, false);
  assert.equal(deniedSol.json.error_code, 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');

  const okSol = await eng.handle('POST', '/local-api/solana/broadcast', {
    rpc_url: 'https://api.devnet.solana.com',
    signed_transaction_base64: Buffer.from('test-signed-sol-tx').toString('base64'),
    operator_confirmed_broadcast: true,
  });
  assert.equal(okSol.json.ok, true);
  assert.equal(okSol.json.data.broadcast_accepted, true);
  assert.equal(okSol.json.data.finality, 'UNESTABLISHED');

  const directSol = await broadcastSignedSolanaTransactionLive({
    rpcUrl: 'https://api.devnet.solana.com',
    signedTransactionBase64: Buffer.from('direct-signed-sol-tx').toString('base64'),
    fetchImpl: mockFetch,
  });
  assert.equal(directSol.broadcast_accepted, true);
});

test('RPB-B-11: RPC-1..N Field Notes secret-echo refusal guard blocks BIP-39, WIF & 64-hex keys and exports clean Markdown', () => {
  const clean = detectSecretPatternInRpcNote('RPC-1: Sepolia eth_estimateGas needed 1.25x headroom on approve(0).');
  assert.equal(clean.blocked, false);

  const bip39 = detectSecretPatternInRpcNote(`Accidentally pasted ${SYNTHETIC_MNEMONIC} here`);
  assert.equal(bip39.blocked, true);
  assert.equal(bip39.reason, 'RPC_NOTE_SECRET_REFUSED');
  assert.equal(bip39.match_kind, 'BIP39_PHRASE_SEQUENCE');

  const wif = detectSecretPatternInRpcNote('Key was 5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ');
  assert.equal(wif.blocked, true);
  assert.equal(wif.match_kind, 'BITCOIN_WIF');

  const hex64 = detectSecretPatternInRpcNote(`Raw key 0x${'12'.repeat(32)}`);
  assert.equal(hex64.blocked, true);
  assert.equal(hex64.match_kind, 'RAW_HEX64_KEY_OR_DIGEST');

  const md = formatRpcRedpenLogMarkdown([{
    id: 'RPC-1',
    recorded_at_utc: '2026-12-21T00:00:00.000Z',
    tab: 'signer',
    verb: 'modify',
    severity: 'HIGH_FRICTION',
    receipt_ref: 'SUBMITTED_PENDING:0x123456',
    note: 'Observed mempool stall on 1.0x gas price.',
  }]);
  assert.match(md, /## RPC-1 · \[HIGH_FRICTION\] · Verb: `modify`/);
  assert.match(md, /Secret-Echo Guard: ACTIVE/);
});

test('RPB-B-12: EIP-1559 2x-baseFee + >=10% RBF floor & ERC-20 USDT zero-first allowance guard', async () => {
  const baseSched = computeEip1559SafeFeeSchedule({ baseFeeWei: '10000000000', maxPriorityFeeWei: '2000000000' });
  assert.equal(baseSched.max_fee_per_gas_wei, '22000000000');

  const rbfSched = computeEip1559SafeFeeSchedule({ baseFeeWei: '10000000000', maxPriorityFeeWei: '2000000000', rbfBumpPct: 20 });
  assert.equal(rbfSched.max_fee_per_gas_wei, '26400000000');
  assert.equal(rbfSched.max_priority_fee_per_gas_wei, '2400000000');

  assert.throws(
    () => computeEip1559SafeFeeSchedule({ baseFeeWei: '10000000000', maxPriorityFeeWei: '1000000000', rbfBumpPct: 5 }),
    /RBF_BUMP_BELOW_10_PCT_NODE_FLOOR/,
  );

  const usdtFlag = evaluateZeroFirstAllowanceRequirement({
    currentAllowance: '5000000',
    targetAllowance: '10000000',
    tokenSymbol: 'USDT',
  });
  assert.equal(usdtFlag.zero_first_required, true);
  assert.equal(usdtFlag.classification, 'ZERO_FIRST_REQUIRED_BEFORE_INCREASE');
  assert.equal(usdtFlag.recommended_steps.length, 2);

  const zeroToNonZero = evaluateZeroFirstAllowanceRequirement({
    currentAllowance: '0',
    targetAllowance: '10000000',
    tokenSymbol: 'USDT',
  });
  assert.equal(zeroToNonZero.zero_first_required, false);
  assert.equal(zeroToNonZero.classification, 'DIRECT_APPROVAL_PERMITTED');
});

test('RPB-B-13: Bitcoin BIP-174 PSBT v0 inspector, BIP-143 SegWit & BIP-341 Taproot sighash + witness signing', async () => {
  const psbtB64 = buildMinimalPsbtBase64();
  const parsed = parsePsbtBase64(psbtB64);
  assert.equal(parsed.magic_verified, true);
  assert.equal(parsed.has_unsigned_tx, true);
  assert.equal(parsed.input_count, 1);
  assert.equal(parsed.output_count, 1);
  assert.equal(parsed.total_output_sats, '10000');

  assert.throws(() => parsePsbtBase64(Buffer.from('not-a-psbt').toString('base64')), /INVALID_PSBT_MAGIC_BYTES/);

  const bip143 = computeBip143SegwitSighash({
    version: 2,
    prevouts: [{ txidHex: '11'.repeat(32), vout: 0 }],
    sequences: [0xfffffffd],
    outpointTxidHex: '11'.repeat(32),
    outpointVout: 0,
    scriptCodeHex: `1976a914${'22'.repeat(20)}88ac`,
    valueSats: 20000n,
    sequence: 0xfffffffd,
    outputs: [{ valueSats: 10000n, scriptPubKeyHex: `0014${'33'.repeat(20)}` }],
    locktime: 0,
    sighashType: 1,
  });
  assert.match(bip143.sighashHex, /^[0-9a-f]{64}$/);

  const bip341 = computeBip341TaprootSighash({
    version: 2,
    locktime: 0,
    hashType: 0x00,
    prevouts: [{ txidHex: '11'.repeat(32), vout: 0 }],
    amounts: [20000n],
    scriptPubKeys: [`5120${'44'.repeat(32)}`],
    sequences: [0xfffffffd],
    outputs: [{ valueSats: 10000n, scriptPubKeyHex: `5120${'55'.repeat(32)}` }],
    inputIndex: 0,
  });
  assert.match(bip341.sighashHex, /^[0-9a-f]{64}$/);

  const signed = signBtcSegwitDigest({ privateKey32: SYNTHETIC_PRIV32, sighash32: bip143.sighashBytes, sighashType: 1 });
  assert.equal(signed.lowSCanonical, true);
  assert.equal(signed.ecdsaSelfVerified, true);
  assert.equal(signed.witnessStackHex.length, 2);
  assert.ok(signed.derSignatureWithHashTypeHex.startsWith('30'));
  assert.ok(signed.derSignatureWithHashTypeHex.endsWith('01'));

  // Standalone route parity
  const eng = createStandaloneEngine();
  await eng.handle('POST', '/local-api/session/open', { mnemonic: SYNTHETIC_MNEMONIC });
  const psbtRoute = await eng.handle('POST', '/local-api/btc/inspect-psbt', { psbt_base64: psbtB64 });
  assert.equal(psbtRoute.json.ok, true);
  assert.equal(psbtRoute.json.data.input_count, 1);

  const btcRoute = await eng.handle('POST', '/local-api/btc/sign-segwit', {
    sighash_hex: bip143.sighashHex,
    key_selector: { source: 'MNEMONIC', path: "m/84'/0'/0'/0/0" },
  });
  assert.equal(btcRoute.json.ok, true);
  assert.equal(btcRoute.json.data.ecdsaSelfVerified, true);
});
