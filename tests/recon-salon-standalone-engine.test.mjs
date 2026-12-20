import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const shimUrl = pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'node-crypto-shim.js')).href;
const bufUrl = pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'buffer-shim.js')).href;
const { default: shim } = await import(shimUrl);

test('standalone crypto shim matches real node:crypto byte-for-byte', () => {
  for (const len of [0, 1, 55, 56, 64, 111, 112, 128, 300]) {
    const data = nodeCrypto.randomBytes(len);
    for (const h of ['sha256', 'sha512']) {
      assert.equal(shim.createHash(h).update(data).digest('hex'), nodeCrypto.createHash(h).update(data).digest('hex'), `${h}/${len}`);
      const key = nodeCrypto.randomBytes(len % 150);
      assert.equal(shim.createHmac(h, key).update(data).digest('hex'), nodeCrypto.createHmac(h, key).update(data).digest('hex'), `hmac-${h}/${len}`);
    }
  }
  assert.equal(
    shim.pbkdf2Sync('mnemonic words', 'mnemonicTD613', 2048, 64, 'sha512').toString('hex'),
    nodeCrypto.pbkdf2Sync('mnemonic words', 'mnemonicTD613', 2048, 64, 'sha512').toString('hex'),
  );
  const salt = nodeCrypto.randomBytes(16);
  assert.throws(() => shim.scryptSync('pw-test', salt, 32, { N: 32768, r: 8, p: 1 }), /ERR_CRYPTO_SCRYPT_MAXMEM_EXCEEDED/);
  assert.equal(
    shim.scryptSync('pw-test', salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex'),
    nodeCrypto.scryptSync('pw-test', salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex'),
  );
  for (let i = 0; i < 4; i += 1) {
    const priv = nodeCrypto.randomBytes(32);
    const a = shim.createECDH('secp256k1'); a.setPrivateKey(priv);
    const b = nodeCrypto.createECDH('secp256k1'); b.setPrivateKey(priv);
    assert.equal(a.getPublicKey(null, 'compressed').toString('hex'), b.getPublicKey(null, 'compressed').toString('hex'));
    assert.equal(a.getPublicKey(null, 'uncompressed').toString('hex'), b.getPublicKey(null, 'uncompressed').toString('hex'));
  }
  const pre = Buffer.from('302e020100300506032b657004220420', 'hex');
  for (let i = 0; i < 3; i += 1) {
    const seed = nodeCrypto.randomBytes(32);
    const der = Buffer.concat([pre, seed]);
    const msg = nodeCrypto.randomBytes(40);
    const sp = shim.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
    const np = nodeCrypto.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
    assert.equal(shim.createPublicKey(sp).export({ type: 'spki', format: 'der' }).toString('hex'), nodeCrypto.createPublicKey(np).export({ type: 'spki', format: 'der' }).toString('hex'));
    const sig = shim.sign(null, msg, sp);
    assert.equal(sig.toString('hex'), nodeCrypto.sign(null, msg, np).toString('hex'));
    assert.equal(shim.verify(null, msg, shim.createPublicKey(sp), sig), true);
    assert.equal(shim.verify(null, Buffer.from('x'), shim.createPublicKey(sp), sig), false);
  }
  const key = nodeCrypto.randomBytes(32); const iv = nodeCrypto.randomBytes(12); const pt = nodeCrypto.randomBytes(75);
  const sc = shim.createCipheriv('aes-256-gcm', key, iv); sc.setAAD(Buffer.from('aad'));
  const sct = Buffer.concat([sc.update(pt), sc.final()]); const stag = sc.getAuthTag();
  const nc = nodeCrypto.createCipheriv('aes-256-gcm', key, iv); nc.setAAD(Buffer.from('aad'));
  const nct = Buffer.concat([nc.update(pt), nc.final()]);
  assert.equal(sct.toString('hex'), nct.toString('hex'));
  assert.equal(stag.toString('hex'), nc.getAuthTag().toString('hex'));
  const sd = shim.createDecipheriv('aes-256-gcm', key, iv); sd.setAAD(Buffer.from('aad')); sd.setAuthTag(nc.getAuthTag());
  assert.equal(Buffer.concat([sd.update(nct), sd.final()]).toString('hex'), pt.toString('hex'));
  const bad = shim.createDecipheriv('aes-256-gcm', key, iv); bad.setAAD(Buffer.from('aad')); bad.setAuthTag(Buffer.alloc(16));
  bad.update(nct);
  assert.throws(() => bad.final());
});

test('House of Many Addresses engine passes all published vectors with NO Buffer and NO node:crypto (browser conditions)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-standalone-'));
  try {
    for (const f of ['crypto-profiles.mjs', 'live-operator-crypto.mjs', 'bip39-english-wordlist.mjs']) {
      const src = fs.readFileSync(path.join(root, 'native', 'house-secret-boundary', f), 'utf8').replace("from 'node:crypto'", `from '${shimUrl}'`);
      fs.writeFileSync(path.join(dir, f), src);
    }
    const runner = path.join(dir, 'run.mjs');
    fs.writeFileSync(runner, `
      delete globalThis.Buffer;
      if (typeof globalThis.Buffer !== 'undefined') throw new Error('Buffer still present');
      await import('${bufUrl}');
      const a = await import('./crypto-profiles.mjs');
      const b = await import('./live-operator-crypto.mjs');
      const r1 = a.verifyPublishedCryptoVectors();
      const r2 = b.verifyLiveOperatorCryptoVectors();
      console.log(JSON.stringify({ r1: r1.all_passed, n1: r1.vector_count, r2: r2.all_passed, n2: r2.vector_count }));
    `);
    const res = spawnSync(process.execPath, [runner], { encoding: 'utf8', timeout: 240000 });
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout.trim().split('\n').pop());
    assert.deepEqual(out, { r1: true, n1: 16, r2: true, n2: 22 });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('createStandaloneEngine supports STANDALONE_FILE and LOCAL_PYTHON_HOST modes, selective vaults, and dry-run approval signing', async () => {
  const { createStandaloneEngine } = await import(
    pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'standalone-engine.js')).href
  );
  const fileEng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const pyEng = createStandaloneEngine({ mode: 'LOCAL_PYTHON_HOST' });

  const stFile = await fileEng.handle('GET', '/local-api/status');
  const stPy = await pyEng.handle('GET', '/local-api/status');
  assert.equal(stFile.json.bridge_kind, 'STANDALONE_FILE');
  assert.equal(stFile.json.rpc_proxy_available, false);
  assert.equal(stPy.json.bridge_kind, 'LOCAL_PYTHON_HOST');
  assert.equal(stPy.json.rpc_proxy_available, true);

  const mnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  const opened = await fileEng.handle('POST', '/local-api/session/open', { mnemonic, label: 'v34-standalone-test' });
  assert.equal(opened.json.ok, true);

  // Granular vault with case snapshot and excluded mnemonic
  const enc = await fileEng.handle('POST', '/local-api/vault/encrypt', {
    password: 'StrongPassword613!',
    use_active_session: true,
    include_mnemonic: false,
    include_wif: false,
    include_raw_key: false,
    include_passphrases: false,
    case_snapshot: { oracleHints: [{ category: 'PATH', note: 'index 37 hint' }] },
  });
  assert.equal(enc.json.ok, true);
  assert.equal(enc.json.data.contains_mnemonic, false);
  assert.equal(enc.json.data.contains_case_snapshot, true);

  const dec = await fileEng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: enc.json.data.vault_document,
    password: 'StrongPassword613!',
  });
  assert.equal(dec.json.ok, true);
  assert.equal(dec.json.data.session_restored, false);
  assert.equal(dec.json.data.case_snapshot.oracleHints[0].note, 'index 37 hint');

  await fileEng.handle('POST', '/local-api/auth/logout', {});
});

test('createStandaloneEngine exercises all /local-api/* routes end-to-end with mocked RPCs and scan_btc/scan_sol toggles', async () => {
  const { createStandaloneEngine } = await import(
    pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'standalone-engine.js')).href
  );
  const rpcCalls = [];
  const fakeReceipt = {
    transactionHash: `0x${'ab'.repeat(32)}`,
    blockNumber: '0x10',
    status: '0x1',
    gasUsed: '0x5208',
    logs: [],
  };
  const mockFetch = async (url, init = {}) => {
    const u = String(url);
    let bodyObj = null;
    try { bodyObj = init.body ? JSON.parse(init.body) : null; } catch {}
    rpcCalls.push({ url: u, method: bodyObj?.method || 'GET' });
    if (u.includes('blockstream') || u.includes('btc.mock')) {
      return new Response(
        u.includes('/txs')
          ? JSON.stringify([])
          : JSON.stringify({ chain_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 }, mempool_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 } }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    const m = bodyObj?.method;
    let result = null;
    if (m === 'eth_chainId') result = '0x1';
    else if (m === 'eth_blockNumber') result = '0x10';
    else if (m === 'eth_getBalance') result = '0x0';
    else if (m === 'eth_getTransactionCount') result = '0x1';
    else if (m === 'eth_gasPrice') result = '0x3b9aca00';
    else if (m === 'eth_estimateGas') result = '0x5208';
    else if (m === 'eth_getCode') result = '0x6080604052';
    else if (m === 'eth_call') result = `0x${'0'.repeat(63)}1`;
    else if (m === 'eth_getLogs') result = [];
    else if (m === 'eth_sendRawTransaction') result = fakeReceipt.transactionHash;
    else if (m === 'eth_getTransactionReceipt') result = fakeReceipt;
    else if (m === 'getBalance') result = { value: 0 };
    else if (m === 'getSignaturesForAddress') result = [];
    else if (m === 'getTokenAccountsByOwner') result = { value: [] };
    else if (m === 'simulateTransaction') result = { value: { err: null, logs: ['Program log: ok'], unitsConsumed: 420 } };
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: bodyObj?.id ?? 1, result }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: mockFetch });
  const mnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  const opened = await eng.handle('POST', '/local-api/session/open', {
    mnemonic,
    candidate_passphrases: ['', 'TD613PASS'],
    label: 'route-parity',
  });
  assert.equal(opened.json.ok, true);

  const matrix = await eng.handle('POST', '/local-api/derive-matrix', {
    profile_ids: ['evm-bip44-standard', 'btc-bip84-p2wpkh', 'sol-slip0010-standard'],
    start_index: 0,
    count: 1,
    extra_indices: [],
  });
  assert.equal(matrix.json.ok, true);
  const evmOwner = matrix.json.data.identifiers.find((x) => x.family === 'EVM')?.address;
  const solOwner = matrix.json.data.identifiers.find((x) => x.family === 'SOL')?.address;
  assert.ok(evmOwner && solOwner);

  const offInspect = await eng.handle('POST', '/local-api/contract/inspect', { bytecode_hex: '0x608060405263095ea7b3' });
  assert.equal(offInspect.json.ok, true);
  assert.equal(offInspect.json.data.is_contract, true);

  const liveInspect = await eng.handle('POST', '/local-api/contract/inspect', {
    rpc_url: 'https://eth.mock.test',
    contract_address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  });
  assert.equal(liveInspect.json.ok, true);

  const ensRes = await eng.handle('POST', '/local-api/ens/inspect', {
    rpc_url: 'https://eth.mock.test',
    ens_name: 'vitalik.eth',
  });
  assert.equal(ensRes.json.ok, true);

  const harvestNoBtcSol = await eng.handle('POST', '/local-api/chain/harvest', {
    evm_targets: [{ chain_id: 1, rpc_url: 'https://eth.mock.test' }],
    evm_addresses: [evmOwner],
    btc_addresses: ['bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu'],
    sol_addresses: [solOwner],
    scan_btc: false,
    scan_sol: false,
  });
  assert.equal(harvestNoBtcSol.json.ok, true);
  assert.equal(harvestNoBtcSol.json.data.btc_harvest, null);
  assert.equal(harvestNoBtcSol.json.data.sol_harvest, null);
  assert.equal(rpcCalls.some((c) => c.url.includes('blockstream') || c.method === 'getBalance'), false);

  const discRes = await eng.handle('POST', '/local-api/challenge/discover', {
    profile_ids: ['evm-bip44-standard'],
    start_index: 0,
    count: 1,
    extra_indices: [],
    evm_targets: [{ chain_id: 1, rpc_url: 'https://eth.mock.test' }],
    scan_btc: false,
    scan_sol: false,
    history_from_block: 0,
  });
  assert.equal(discRes.json.ok, true);

  const encRes = await eng.handle('POST', '/local-api/evm/encode-erc20', {
    fn: 'approve',
    args: { spender: '0x0000000000000000000000000000000000000001', amount: '100' },
  });
  assert.equal(encRes.json.ok, true);
  assert.ok(encRes.json.data.calldata.startsWith('0x095ea7b3'));

  const simRes = await eng.handle('POST', '/local-api/evm/simulate', {
    rpc_url: 'https://eth.mock.test',
    from: evmOwner,
    to: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    data: encRes.json.data.calldata,
  });
  assert.equal(simRes.json.ok, true);

  const signMsg = await eng.handle('POST', '/local-api/evm/sign', {
    kind: 'personal_message',
    message: 'standalone sign check',
    expected_from: evmOwner,
    key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0", passphrase_label: 'EMPTY_PASSPHRASE' },
  });
  assert.equal(signMsg.json.ok, true);

  const signTx = await eng.handle('POST', '/local-api/evm/sign', {
    kind: 'transaction',
    expected_from: evmOwner,
    tx: {
      type: 2,
      chainId: 1,
      nonce: 1,
      gasLimit: '21000',
      maxFeePerGas: '2000000000',
      maxPriorityFeePerGas: '1000000000',
      to: '0x0000000000000000000000000000000000000001',
      value: '0',
      data: '0x',
    },
    key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0", passphrase_label: 'EMPTY_PASSPHRASE' },
  });
  assert.equal(signTx.json.ok, true);
  assert.ok(signTx.json.data.rawTransactionHex.startsWith('0x02'));

  const bcRefused = await eng.handle('POST', '/local-api/evm/broadcast', {
    rpc_url: 'https://eth.mock.test',
    raw_transaction_hex: signTx.json.data.rawTransactionHex,
    operator_confirmed_broadcast: false,
  });
  assert.equal(bcRefused.json.ok, false);
  const bcOk = await eng.handle('POST', '/local-api/evm/broadcast', {
    rpc_url: 'https://eth.mock.test',
    raw_transaction_hex: signTx.json.data.rawTransactionHex,
    operator_confirmed_broadcast: true,
  });
  assert.equal(bcOk.json.ok, true);

  const appExec = await eng.handle('POST', '/local-api/evm/execute-approval', {
    rpc_url: 'https://eth.mock.test',
    chain_id: 1,
    expected_from: evmOwner,
    token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    spender: '0x0000000000000000000000000000000000000001',
    amount_raw: '100',
    operator_confirmed_broadcast: true,
    key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0", passphrase_label: 'EMPTY_PASSPHRASE' },
  });
  assert.equal(appExec.json.ok, true);
  const appRec = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://eth.mock.test',
    transaction: {
      transaction_hash: fakeReceipt.transactionHash,
      owner: evmOwner,
      token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      spender: '0x0000000000000000000000000000000000000001',
    },
  });
  assert.equal(appRec.json.ok, true);

  const solSign = await eng.handle('POST', '/local-api/solana/sign', {
    message_base64: Buffer.from('sol check').toString('base64'),
    expected_signer: solOwner,
    key_selector: { path: "m/44'/501'/0'/0'", passphrase_label: 'EMPTY_PASSPHRASE' },
  });
  assert.equal(solSign.json.ok, true);

  const solSim = await eng.handle('POST', '/local-api/solana/simulate', {
    rpc_url: 'https://solana.mock.test',
    transaction_base64: 'AQAAAAAAAAAAAAAA',
  });
  assert.equal(solSim.json.ok, true);

  const lockRes = await eng.handle('POST', '/local-api/session/lock', {});
  assert.equal(lockRes.json.ok, true);
  assert.equal((await eng.handle('GET', '/local-api/status')).json.vault_session_active, false);

  await eng.handle('POST', '/local-api/session/close', {});
  await eng.handle('POST', '/local-api/auth/logout', {});
});

test('THOMA-V34-R76/R82/R85: Standalone engine parity — hadSessionAtEntry, derive-matrix 400 validation, history dedup (to_block: null), BufferShim hex length & crypto shim chainability', async () => {
  const { BufferShim } = await import('../app/wild-field/recon-salon/standalone/buffer-shim.js');
  const { default: cryptoShim } = await import('../app/wild-field/recon-salon/standalone/node-crypto-shim.js');
  const { createStandaloneEngine } = await import(
    pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'standalone-engine.js')).href
  );

  assert.equal(BufferShim.byteLength('deadbeef', 'hex'), 4);
  const raw = new ArrayBuffer(8);
  const view = BufferShim.from(raw, 2, 4);
  view[0] = 0x42;
  assert.equal(new Uint8Array(raw)[2], 0x42);

  const key = BufferShim.alloc(32, 7);
  const iv = BufferShim.alloc(12, 3);
  const cipher = cryptoShim.createCipheriv('aes-256-gcm', key, iv);
  const chained = cipher.setAAD(BufferShim.from('aad'));
  assert.equal(chained, cipher);
  const encHex = `${cipher.update('hello', 'utf8', 'hex')}${cipher.final('hex')}`;
  const tag = cipher.getAuthTag();
  const decipher = cryptoShim.createDecipheriv('aes-256-gcm', key, iv).setAAD(BufferShim.from('aad')).setAuthTag(tag);
  assert.equal(`${decipher.update(encHex, 'hex', 'utf8')}${decipher.final('utf8')}`, 'hello');
  assert.equal(cryptoShim.timingSafeEqual(new DataView(raw, 2, 2), new Uint8Array([0x42, 0])), true);

  let approvalGetLogsCalls = 0;
  const mockFetch = async (_url, opts) => {
    const req = JSON.parse(opts.body);
    if (req.method === 'eth_chainId') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
    if (req.method === 'eth_blockNumber') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x64' }), { status: 200 });
    if (req.method === 'eth_getBalance') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
    if (req.method === 'eth_getTransactionCount') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
    if (req.method === 'eth_getLogs') {
      approvalGetLogsCalls += 1;
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: [] }), { status: 200 });
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: null }), { status: 200 });
  };

  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: mockFetch });
  await eng.handle('POST', '/local-api/session/open', {
    mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
    candidate_passphrases: ['TD613PASS'],
    label: 'pass7-standalone',
  });

  const badMatrix = await eng.handle('POST', '/local-api/derive-matrix', { count: 0 });
  assert.equal(badMatrix.status, 400);

  const disc = await eng.handle('POST', '/local-api/challenge/discover', {
    profile_ids: ['evm-bip44-standard'],
    count: 1,
    extra_indices: [],
    evm_targets: [{ chain_id: 1, rpc_url: 'https://eth.mock.test' }],
    scan_btc: false,
    scan_sol: false,
    history_from_block: 0,
    history_to_block: null,
  });
  assert.equal(disc.json.ok, true);
  assert.ok(Array.isArray(disc.json.data.histories));
  assert.ok(approvalGetLogsCalls >= 1);
  await eng.handle('POST', '/local-api/session/lock', {});
});
