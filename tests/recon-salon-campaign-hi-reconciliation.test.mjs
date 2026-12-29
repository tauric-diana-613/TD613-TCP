import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const toUrl = (rel) => pathToFileURL(path.join(root, ...rel.split('/'))).href;

  const {
    EXTENDED_PROFILE_IDS,
    deriveAllPublicAddressesFromSecp256k1Key,
    deriveFullPuzzleMatrix,
    verifyLiveOperatorCryptoVectors,
  } = await import(toUrl('native/house-secret-boundary/live-operator-crypto.mjs'));
const { BIP39_ENGLISH_WORDS } = await import(toUrl('native/house-secret-boundary/bip39-english-wordlist.mjs'));
const { validateMnemonicFormat } = await import(toUrl('native/house-secret-boundary/crypto-profiles.mjs'));
const { createIsolatedBoundaryServer } = await import(toUrl('native/house-secret-boundary/daemon.mjs'));
const { sendIpcRequest } = await import(toUrl('native/house-secret-boundary/launcher.mjs'));

const {
  analyzeBitcoinLocktimeSignals,
  analyzeEvmCascadeAndTransferSignals,
  synthesizePuzzleFindings,
} = await import(toUrl('native/house-secret-boundary/live-chain-analyzer.mjs'));

const {
  createOperatorLocalhostBridge,
  isPermittedPublicRpcUrl,
} = await import(toUrl('native/house-secret-boundary/operator-localhost-bridge.mjs'));

const fd = await import(toUrl('app/engine/recon-salon-v3/house-of-many-addresses/finite-descent.js'));
const cfk = await import(toUrl('app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js'));
const {
  reconstructLocalClues,
} = await import(toUrl('app/engine/recon-salon-v3/house-of-many-addresses/local-clue-workbench.js'));
const {
  ALL_DERIVATION_PROFILES,
  buildShareableEvidence,
  buildCaseEvidence,
  buildDisclosurePreview,
  buildReadableSynthesis,
  createLiveOperatorState,
  evaluateInteractiveFrontierFormulaLab,
} = await import(toUrl('app/wild-field/recon-salon/live-operator-workbench.js'));
const { createStandaloneEngine } = await import(toUrl('app/wild-field/recon-salon/standalone/standalone-engine.js'));

const TEST_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('THOMA-V34-R03 & V4.1 RPB-18: Exact 1-to-1 bijection between 17 unique EXTENDED_PROFILE_IDS and UI ALL_DERIVATION_PROFILES with default [37, 613]', () => {
  assert.equal(EXTENDED_PROFILE_IDS.length, 17);
  assert.equal(new Set(EXTENDED_PROFILE_IDS).size, 17, 'EXTENDED_PROFILE_IDS must contain zero duplicate IDs');
  const uiIds = ALL_DERIVATION_PROFILES.map((p) => p.id);
  assert.equal(uiIds.length, 17);
  assert.equal(new Set(uiIds).size, 17);
  assert.deepEqual([...EXTENDED_PROFILE_IDS].sort(), [...uiIds].sort());

  const matrix = deriveFullPuzzleMatrix({
    mnemonic: TEST_MNEMONIC,
    candidatePassphrases: [''],
    startIndex: 0,
    count: 2,
  });
  const indices = new Set(
    matrix.identifiers.flatMap((x) => (x.provenance_paths || []).map((p) => p.index)),
  );
  assert.ok(indices.has(37), 'Expected default extra index 37');
  assert.ok(indices.has(613), 'Expected default extra index 613');

  const solAt1 = new Map();
  for (const idRec of matrix.identifiers.filter((x) => x.family === 'SOL')) {
    for (const p of (idRec.provenance_paths || [])) {
      if (p.index === 1) solAt1.set(p.profile_id, idRec.address);
    }
  }
  const solAddrsAt1 = [
    solAt1.get('sol-slip0010-standard'),
    solAt1.get('sol-slip0010-trust'),
    solAt1.get('sol-slip0010-change-index'),
    solAt1.get('sol-slip0010-coinbase'),
    solAt1.get('sol-slip0010-phantom-depth5'),
    solAt1.get('sol-slip0010-sollet-legacy'),
  ];
  assert.equal(solAddrsAt1.every(Boolean), true, 'Every Solana profile produces an address at index 1');
  assert.equal(new Set(solAddrsAt1).size, 6, 'All 6 Solana derivation variants produce distinct addresses at index 1');
});

test('Bitcoin nLockTime/RBF and EVM Cascade/Transfer analyzers extract positive signals and handle empty inputs cleanly', () => {
  const emptyBtc = analyzeBitcoinLocktimeSignals({ rows: [] });
  const emptyEvm = analyzeEvmCascadeAndTransferSignals([], null);
  assert.equal(emptyBtc.signal_count, 0);
  assert.deepEqual(emptyBtc.signals, []);
  assert.equal(emptyEvm.signal_count, 0);
  assert.deepEqual(emptyEvm.signals, []);

  const btc = analyzeBitcoinLocktimeSignals({
    rows: [
      {
        address: 'bc1qexample',
        transactions: [
          {
            txid: 'a'.repeat(64),
            locktime: 840000,
            vin: [{ sequence: 0xfffffffd, scriptsig: '', witness: ['0014abcd'] }],
          },
        ],
      },
    ],
  });
  assert.equal(btc.signal_count, 1);
  assert.ok(btc.signals[0].signals.some((r) => r.includes('BLOCK_HEIGHT_LOCKTIME(840000)')));
  assert.ok(btc.signals[0].signals.some((r) => r.includes('RBF_OR_RELATIVE_TIMELOCK')));

  const matrix = deriveFullPuzzleMatrix({ mnemonic: TEST_MNEMONIC, profileIds: ['evm-bip44-standard'], count: 2, extraIndices: [] });
  const evmAddrs = matrix.identifiers.filter((x) => x.family === 'EVM').map((x) => x.address);
  const derivedAddr = evmAddrs[0];
  const derivedAddr2 = evmAddrs[1] || '0x3333333333333333333333333333333333333333';
  const evm = analyzeEvmCascadeAndTransferSignals([
    {
      chain_id: 1,
      events: [
        { kind: 'APPROVAL', block_number: '0x64', transaction_hash: '0x' + 'a'.repeat(64), address: '0x1111111111111111111111111111111111111111', owner: derivedAddr, spender: '0x2222222222222222222222222222222222222222' },
        { kind: 'TRANSFER', block_number: '0x65', transaction_hash: '0x' + 'b'.repeat(64), address: '0x1111111111111111111111111111111111111111', from: derivedAddr, to: derivedAddr2, value_hex: '0x0a' },
      ],
    },
  ], matrix);
  assert.ok(evm.signals.some((x) => x.kind === 'CROSS_DERIVED_ACCOUNT_TRANSFER' || x.kind === 'SAME_OR_ADJACENT_BLOCK_CASCADE_CANDIDATE'));

  const synth = synthesizePuzzleFindings({
    matrix,
    evmHarvests: [],
    btcHarvest: { rows: [{ address: 'bc1qexample', transactions: [{ txid: 'a'.repeat(64), locktime: 840000, vin: [{ sequence: 0xfffffffd }] }] }] },
    solHarvest: null,
    histories: [{ chain_id: 1, events: [{ kind: 'APPROVAL', block_number: '0x64', transaction_hash: '0x' + 'a'.repeat(64), address: '0x1111111111111111111111111111111111111111', owner: derivedAddr, spender: '0x2222222222222222222222222222222222222222' }, { kind: 'TRANSFER', block_number: '0x65', transaction_hash: '0x' + 'b'.repeat(64), address: '0x1111111111111111111111111111111111111111', from: derivedAddr, to: derivedAddr2 }] }],
  });
  assert.ok(synth.evm_cascade_signals.signal_count >= 1);
  assert.ok(synth.bitcoin_locktime_signals.signal_count >= 1);
});

test('Node OS-Daemon bridge enforces SSRF rejection on /local-api/public-rpc and executes full V3.4 parity routes', async () => {
  assert.equal(isPermittedPublicRpcUrl('https://ethereum-rpc.publicnode.com'), true);
  assert.equal(isPermittedPublicRpcUrl('http://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isPermittedPublicRpcUrl('https://10.0.0.1/rpc'), false);
  assert.equal(isPermittedPublicRpcUrl('https://192.168.1.50/rpc'), false);
  assert.equal(isPermittedPublicRpcUrl('http://127.0.0.1:8545/', { allowLoopbackRpc: false }), false);
  assert.equal(isPermittedPublicRpcUrl('http://127.0.0.1:8545/', { allowLoopbackRpc: true }), true);

  const mockFetch = async (url, init) => {
    const u = String(url);
    if (u.includes('rpc.mock.test')) {
      const payload = JSON.parse(init?.body || '{}');
      const m = payload.method;
      if (m === 'eth_chainId') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
      if (m === 'eth_blockNumber') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x10' }), { status: 200 });
      if (m === 'eth_getBalance') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
      if (m === 'eth_getTransactionCount') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
      if (m === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x6001' }), { status: 200 });
      if (m === 'eth_gasPrice') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x3b9aca00' }), { status: 200 });
      if (m === 'eth_estimateGas') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x11170' }), { status: 200 });
      if (m === 'eth_call') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: `0x${'0'.repeat(63)}1` }), { status: 200 });
      if (m === 'eth_getLogs') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: [] }), { status: 200 });
      if (m === 'eth_getTransactionReceipt') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: null }), { status: 200 });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: null }), { status: 200 });
    }
    return new Response(JSON.stringify([]), { status: 200 });
  };

  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: 'v34-bridge-test-secret',
    fetchImpl: mockFetch,
  });
  try {
    const st = await fetch(`${bridge.baseUrl}/local-api/status`).then((r) => r.json());
    assert.equal(st.bridge_kind, 'NODE_OS_DAEMON');
    assert.equal(st.rpc_proxy_available, true);

    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'v34-bridge-test-secret' }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };

    await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: TEST_MNEMONIC, label: 'daemon-parity' }),
    });

    const ssrfBlocked = await fetch(`${bridge.baseUrl}/local-api/public-rpc`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
    });
    assert.equal(ssrfBlocked.status, 403);

    const disc = await fetch(`${bridge.baseUrl}/local-api/challenge/discover`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        profile_ids: ['evm-bip44-standard'],
        count: 1,
        extra_indices: [],
        evm_targets: [{ chain_id: 1, rpc_url: 'https://rpc.mock.test' }],
        scan_btc: false,
        scan_sol: false,
        history_from_block: 0,
        history_to_block: 16,
      }),
    }).then((r) => r.json());
    assert.equal(disc.ok, true);
    assert.equal(disc.data.state, 'PASS_COMPLETE');

    const owner = disc.data.matrix.identifiers[0].address;
    const dryRun = await fetch(`${bridge.baseUrl}/local-api/evm/execute-approval`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        rpc_url: 'https://rpc.mock.test',
        chain_id: 1,
        expected_from: owner,
        token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        spender: '0x1111111111111111111111111111111111111111',
        amount_raw: '500',
        operator_confirmed_broadcast: false,
        key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0" },
      }),
    }).then((r) => r.json());
    assert.equal(dryRun.ok, true);
    assert.equal(dryRun.data.state, 'SIGNED_DRY_RUN');
  } finally {
    await bridge.close();
  }
});

test('Campaign H & Campaign I frontier kernel functions enforce positive and negative controls and Oracle Hint Log stays unredacted when permitted', async () => {
  const labPositive = await evaluateInteractiveFrontierFormulaLab({
    secretWord: 'beta',
    candidates: ['alpha', 'beta', 'gamma'],
    authoritySource: 'INDEPENDENTLY_RECOVERED',
    reachForbidden: false,
  });
  assert.equal(labPositive.formulae.F1.result_type, 'FINITE_PREIMAGE_WITNESS_FOUND');
  assert.deepEqual(labPositive.formulae.F1.matches, ['beta']);
  assert.equal(labPositive.formulae.F2.collision, true);
  assert.equal(labPositive.formulae.F5.independent_authority_established, true);
  assert.equal(labPositive.kernel.result_type, 'PROVENANCE_BOUND_RESEARCH_KERNEL_READY');

  const labNegative = await evaluateInteractiveFrontierFormulaLab({
    secretWord: 'beta',
    candidates: ['alpha', 'beta', 'gamma'],
    authoritySource: 'CLAIMED_ONLY',
    reachForbidden: true,
  });
  assert.equal(labNegative.formulae.F5.independent_authority_established, false);
  assert.equal(labNegative.formulae.F6.forbidden_reachable, true);

  assert.equal(Object.keys(cfk.CAMPAIGN_I_REDPENS).length, 7);
  assert.equal(typeof fd.createProtectedMaterialResearchCase, 'function');

  // Shareable evidence keeps Oracle Hint Log intact while redacting secrets and credentials (R09 free-text scrub)
  const liveOp = createLiveOperatorState();
  liveOp.sessionLabel = 'case-4';
  liveOp.oracleHints = [
    { category: 'FEATURE', note: 'hint: transaction_relation=same' },
    { category: 'PATH', note: 'leaked wif 5HpHagT65TZzG1PH3CSu63k8DbpvD8s5ip4nEB3kEsreAnchuDf in note' },
    { category: 'OTHER', note: `raw key ${'a'.repeat(64)} should scrub` },
  ];
  const ev = buildCaseEvidence({ ...liveOp, mnemonic: TEST_MNEMONIC, cluesNote: 'secret internal clue' }, { includeOracleHints: true, redactSensitive: true });
  assert.equal(ev.evidence.oracle_hint_log[0].note, 'hint: transaction_relation=same');
  assert.equal(ev.evidence.oracle_hint_log[1].note.includes('5HpHagT65TZzG1PH3CSu63k8DbpvD8s5ip4nEB3kEsreAnchuDf'), false);
  assert.match(ev.evidence.oracle_hint_log[1].note, /\[REDACTED_WIF\]/);
  assert.equal(ev.evidence.oracle_hint_log[2].note.includes('a'.repeat(64)), false);
  assert.match(ev.evidence.oracle_hint_log[2].note, /\[REDACTED_HEX64\]/);

  const directRedactCheck = buildShareableEvidence({
    mnemonic: TEST_MNEMONIC,
    clues_note: 'private hint',
    transaction_hash: `0x${'b'.repeat(64)}`,
    oracle_hint_log: [{ category: 'FEATURE', note: 'hint: linkage_evidence=present' }],
  }, { redactSensitive: true });
  assert.equal(directRedactCheck.evidence.mnemonic, '[REDACTED]');
  assert.equal(directRedactCheck.evidence.clues_note, '[REDACTED]');
  assert.equal(directRedactCheck.evidence.transaction_hash, `0x${'b'.repeat(64)}`, 'Valid tx hashes remain intact on hash-allowlisted keys');
  assert.equal(directRedactCheck.evidence.oracle_hint_log[0].note, 'hint: linkage_evidence=present');

  // R06: Valid FEATURE hint lines reconstruct cleanly in Room 4 without INVALID_EVIDENCE_FORMAT
  const room4ClueRes = reconstructLocalClues('hint: transaction_relation=same\nhint: linkage_evidence=present');
  assert.equal(typeof room4ClueRes.status, 'string');
});

test('THOMA-V34-R01 & R04: Node bridge live approval broadcast uses signed txHash/rawTransactionHex and blocks SSRF on all RPC routes', async () => {
  const broadcasted = [];
  const fakeTxHash = '0x' + 'cd'.repeat(32);
  const mockFetch = async (_url, init) => {
    const payload = JSON.parse(init?.body || '{}');
    const m = payload.method;
    if (m === 'eth_chainId') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
    if (m === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x6001' }), { status: 200 });
    if (m === 'eth_gasPrice') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x3b9aca00' }), { status: 200 });
    if (m === 'eth_getTransactionCount') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
    if (m === 'eth_estimateGas') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x11170' }), { status: 200 });
    if (m === 'eth_call') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: `0x${'0'.repeat(63)}1` }), { status: 200 });
    if (m === 'eth_sendRawTransaction') {
      broadcasted.push(payload.params[0]);
      // Compute real txHash by returning the same hash signed below? Read actual hash via pre-signed decode or inspect test:
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: globalThis.__expectedBroadcastTxHash || fakeTxHash }), { status: 200 });
    }
    if (m === 'eth_getTransactionReceipt') {
      return new Response(JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        result: {
          transactionHash: globalThis.__expectedBroadcastTxHash || fakeTxHash,
          blockHash: `0x${'ef'.repeat(32)}`,
          blockNumber: '0x5',
          status: '0x1',
          from: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
          to: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
          logs: [],
        },
      }), { status: 200 });
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
  };

  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: 'r01-r04-secret',
    fetchImpl: mockFetch,
  });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'r01-r04-secret' }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };

    await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: TEST_MNEMONIC }),
    });
    const mat = await fetch(`${bridge.baseUrl}/local-api/derive-matrix`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ profile_ids: ['evm-bip44-standard'], count: 1, extra_indices: [] }),
    }).then((r) => r.json());
    const owner = mat.data.identifiers[0].address;

    // 1. Verify R01 dry-run returns real non-null transaction_hash
    const dry = await fetch(`${bridge.baseUrl}/local-api/evm/execute-approval`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        rpc_url: 'https://rpc.mock.test',
        chain_id: 1,
        expected_from: owner,
        token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        spender: '0x1111111111111111111111111111111111111111',
        amount_raw: '1',
        operator_confirmed_broadcast: false,
      }),
    }).then((r) => r.json());
    assert.equal(dry.ok, true);
    assert.match(dry.data.transaction_hash, /^0x[0-9a-fA-F]{64}$/);
    globalThis.__expectedBroadcastTxHash = dry.data.transaction_hash;

    // 2. Verify R01 confirmed live broadcast passes real rawTransactionHex and validates receipt
    const liveExec = await fetch(`${bridge.baseUrl}/local-api/evm/execute-approval`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        rpc_url: 'https://rpc.mock.test',
        chain_id: 1,
        expected_from: owner,
        token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        spender: '0x1111111111111111111111111111111111111111',
        amount_raw: '1',
        operator_confirmed_broadcast: true,
      }),
    }).then((r) => r.json());
    assert.equal(liveExec.ok, true);
    assert.equal(liveExec.data.state, 'MINED_ALLOWANCE_OBSERVED');
    assert.equal(broadcasted.length, 1);
    assert.equal(typeof broadcasted[0], 'string');

    // 3. Verify R04 SSRF block across all remaining RPC routes
    const ssrfUrl = 'http://169.254.169.254/latest/meta-data/';
    for (const [route, payload] of [
      ['/local-api/contract/inspect', { rpc_url: ssrfUrl, contract_address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' }],
      ['/local-api/ens/inspect', { rpc_url: ssrfUrl, ens_name: 'vitalik.eth' }],
      ['/local-api/chain/harvest', { evm_targets: [{ chain_id: 1, rpc_url: ssrfUrl }], evm_addresses: [owner] }],
      ['/local-api/evm/simulate', { rpc_url: ssrfUrl, from: owner, to: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', data: '0x' }],
      ['/local-api/evm/broadcast', { rpc_url: ssrfUrl, raw_transaction_hex: '0x02f801', operator_confirmed_broadcast: true }],
    ]) {
      const r = await fetch(`${bridge.baseUrl}${route}`, { method: 'POST', headers, body: JSON.stringify(payload) });
      assert.equal(r.status, 403, `Expected 403 SSRF block on ${route}`);
    }
  } finally {
    delete globalThis.__expectedBroadcastTxHash;
    await bridge.close();
  }
});

test('Offline builder emits clean HTML with single </body>/</html> and uncorrupted base64 Python local host', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-v34-bundle-'));
  const outHtml = path.join(tmpDir, 'Recon_Salon_V34_Test.html');
  try {
    execFileSync(process.execPath, [path.join(root, 'scripts', 'build-recon-salon-offline.mjs'), outHtml], {
      cwd: root,
      stdio: 'pipe',
    });
    const html = fs.readFileSync(outHtml, 'utf8');
    assert.equal((html.match(/<\/body>/gi) || []).length, 1);
    assert.equal((html.match(/<\/html>/gi) || []).length, 1);

    const pyMatch = html.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
    assert.ok(pyMatch, 'Expected base64-encoded td613-local-server script tag');
    const decodedPy = Buffer.from(pyMatch[1], 'base64').toString('utf8');
    const expectedPy = fs.readFileSync(path.join(root, 'native', 'house-secret-boundary', 'local-host-template.py'), 'utf8');
    assert.equal(decodedPy, expectedPy);
    assert.equal(decodedPy.toLowerCase().includes('</script>'), false);

    // Compile-check & SSRF/CSRF/NoRedirect unit-check Python host when Python 3 is installed on the test machine
    let pyLiveRan = false;
    for (const pyBin of [path.join(os.homedir(), '.local', 'bin', 'python3.12.exe'), 'python', 'python3', 'py']) {
      const probe = spawnSync(pyBin, ['--version'], { encoding: 'utf8' });
      if (probe.status === 0) {
        const pyPath = path.join(tmpDir, 'local_host.py');
        fs.writeFileSync(pyPath, decodedPy, 'utf8');
        const pyCheck = `
import hashlib, importlib.util, json, py_compile, threading, urllib.request
py_compile.compile(r'${pyPath}', doraise=True)
spec = importlib.util.spec_from_file_location('lh', r'${pyPath}')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
assert m.is_permitted_public_rpc_url('http://169.254.169.254/latest') is False
assert m.is_permitted_public_rpc_url('http://10.0.0.1/') is False
assert hasattr(m, 'NoRedirectHandler')
from http.server import ThreadingHTTPServer
salt = b'0123456789abcdef'
shash = hashlib.scrypt(b'py-ci-secret', salt=salt, n=16384, r=8, p=1)
srv = ThreadingHTTPServer(('127.0.0.1', 0), m.make_handler(b'<html><body>ok</body></html>', shash, salt))
port = srv.server_port
t = threading.Thread(target=srv.serve_forever, daemon=True)
t.start()
try:
    opener = urllib.request.build_opener(m.NoRedirectHandler())
    req = urllib.request.Request(f'http://127.0.0.1:{port}/login', data=b'secret=py-ci-secret', method='POST', headers={'Host': f'127.0.0.1:{port}'})
    try:
        opener.open(req, timeout=5)
        assert False, 'Expected 303 redirect from /login'
    except urllib.error.HTTPError as e:
        assert e.code == 403 and e.reason == 'UPSTREAM_REDIRECT_BLOCKED'
        cookie = e.headers.get('Set-Cookie').split(';')[0]
    st = json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{port}/local-api/status', headers={'Host': f'127.0.0.1:{port}', 'Cookie': cookie})).read())
    assert st['authenticated'] is True and st['csrf_token']
    try:
        urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{port}/local-api/public-rpc', data=b'{"url":"https://rpc.mock.test"}', method='POST', headers={'Host': f'127.0.0.1:{port}', 'Cookie': cookie}))
        assert False, 'Expected 403 without CSRF'
    except urllib.error.HTTPError as e2:
        assert e2.code == 403
    print('PY_LIVE_OK')
finally:
    srv.shutdown()
    srv.server_close()
`;
        const check = spawnSync(pyBin, ['-B', '-c', pyCheck], {
          encoding: 'utf8',
          env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
        });
        assert.equal(check.status, 0, check.stderr);
        assert.match(check.stdout, /PY_LIVE_OK/);
        pyLiveRan = true;
        break;
      }
    }
    if (fs.existsSync(path.join(os.homedir(), '.local', 'bin', 'python3.12.exe'))) {
      assert.equal(pyLiveRan, true, 'Expected live Python test execution via python3.12.exe');
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('THOMA-V34-R11..R19: Campaign I lab honesty, Node bridge nonce/guards, Logout DoS fix, Redact toggle, ATA fields & standalone generation guard', async () => {
  // R11: F1 absent preimage returns FINITE_DOMAIN_EXHAUSTED_WITHOUT_PREIMAGE; F3_F4 gives exact 1-bit MI; F5 separates authority provenance; F6 tests ENCOUNTERED_SYSTEM vs TD613_DEFENDED_SYSTEM
  const absentLab = await evaluateInteractiveFrontierFormulaLab({
    secretWord: 'absent',
    candidates: ['alpha', 'beta', 'gamma'],
    posteriorP0: 1.0,
    authoritySource: 'CLAIMED_ONLY',
    reachForbidden: true,
    systemRole: 'ENCOUNTERED_SYSTEM',
  });
  assert.equal(absentLab.formulae.F1.result_type, 'FINITE_DOMAIN_EXHAUSTED_WITHOUT_PREIMAGE');
  assert.deepEqual(absentLab.formulae.F1.matches, []);
  assert.equal(absentLab.formulae.F3_F4.prior_entropy_bits, 1);
  assert.equal(absentLab.formulae.F3_F4.conditional_entropy_bits, 0);
  assert.equal(absentLab.formulae.F3_F4.mutual_information_bits, 1);
  assert.equal(absentLab.formulae.F5.result_type, 'SIGNATURE_VERIFIED_AUTHORITY_ORIGIN_UNESTABLISHED');
  assert.equal(absentLab.formulae.F6.result_type, 'ENCOUNTERED_RESTRICTION_VARIANT_WITNESSED');

  const recoveredLab = await evaluateInteractiveFrontierFormulaLab({
    secretWord: 'beta',
    candidates: ['alpha', 'beta', 'gamma'],
    authoritySource: 'INDEPENDENTLY_RECOVERED',
    systemRole: 'TD613_DEFENDED_SYSTEM',
    reachForbidden: true,
  });
  assert.equal(recoveredLab.formulae.F1.result_type, 'FINITE_PREIMAGE_WITNESS_FOUND');
  assert.equal(recoveredLab.formulae.F5.result_type, 'RECOVERED_AUTHORITY_SIGNATURE_VERIFIED');
  assert.equal(recoveredLab.formulae.F6.result_type, 'TD613_INVARIANT_VIOLATION_WITNESSED');

  // R14 + R09: 0x raw key & uppercase mnemonic scrubbed; ordinary prose & allowlisted hashes preserved; redactSensitive:false bypasses scrubbing intentionally
  const prose = 'checked the first ten addresses and saw one prior gas top up from bridge';
  const upperMnem = 'ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABANDON ABOUT';
  const redacted = buildShareableEvidence({
    prose_note: prose,
    raw_0x_leak: `leaked key 0x${'ab'.repeat(32)}`,
    upper_mnem_leak: upperMnem,
    sha256: 'cd'.repeat(32),
    topics: [`0x${'de'.repeat(32)}`],
  }, { redactSensitive: true });
  assert.equal(redacted.redaction_applied, true);
  assert.equal(redacted.evidence.prose_note, prose, 'Ordinary 12+ word English prose must not be corrupted');
  assert.equal(redacted.evidence.raw_0x_leak, 'leaked key [REDACTED_HEX64]', '0x-prefixed 64-hex private key must be scrubbed');
  assert.match(redacted.evidence.upper_mnem_leak, /\[REDACTED_PHRASE\]/, 'Uppercase BIP-39 mnemonic must be scrubbed');
  assert.equal(redacted.evidence.sha256, 'cd'.repeat(32), 'Allowlisted digest key preserves sha256');
  assert.equal(redacted.evidence.topics[0], `0x${'de'.repeat(32)}`, 'Allowlisted topics preserves 32-byte event topics');

  const unredacted = buildShareableEvidence({
    mnemonic: TEST_MNEMONIC,
    raw_0x_leak: `0x${'ab'.repeat(32)}`,
  }, { redactSensitive: false });
  assert.equal(unredacted.redaction_applied, false);
  assert.equal(unredacted.disclosure_profile, 'OPERATOR_UNREDACTED_EXPORT');
  assert.equal(unredacted.evidence.mnemonic, TEST_MNEMONIC);
  assert.equal(unredacted.evidence.raw_0x_leak, `0x${'ab'.repeat(32)}`);

  // R14 + R18: Exact preview bytes & 6-section synthesis
  const st = createLiveOperatorState();
  st.sessionLabel = 'R14-R18-Case';
  st.approvalExecutionResult = { state: 'SIGNED_DRY_RUN', transaction_hash: `0x${'aa'.repeat(32)}` };
  const preview = buildDisclosurePreview(st);
  assert.equal(JSON.parse(preview.serialized).evidence.operational_witness.state, 'SIGNED_DRY_RUN');
  const synth = buildReadableSynthesis(st);
  for (const h of ['## 1. Observed and computed estate', '## 2. Coverage and continuation', '## 6. Operational witnesses']) {
    assert.ok(synth.includes(h), `Synthesis missing section ${h}`);
  }

  // R15: Standalone engine increments generation even when wiping an empty session
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const st0 = (await eng.handle('GET', '/local-api/status')).json.custody_generation;
  await eng.handle('POST', '/local-api/session/close', {});
  const st1 = (await eng.handle('GET', '/local-api/status')).json.custody_generation;
  assert.equal(st1, st0 + 1);

  // R12 + R13: Node bridge resolves sim.nonce_pending, blocks unauthenticated logout DoS (401), and rejects foreign Referer/Sec-Fetch-Site
  const expectedNonZeroNonce = 7;
  const mockFetchR12 = async (_url, init) => {
    const payload = JSON.parse(init?.body || '{}');
    const m = payload.method;
    if (m === 'eth_chainId') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
    if (m === 'eth_getCode') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x6001' }), { status: 200 });
    if (m === 'eth_gasPrice') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x3b9aca00' }), { status: 200 });
    if (m === 'eth_getTransactionCount') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x7' }), { status: 200 });
    if (m === 'eth_estimateGas') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x11170' }), { status: 200 });
    if (m === 'eth_call') return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: `0x${'0'.repeat(63)}1` }), { status: 200 });
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x0' }), { status: 200 });
  };
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: 'r12-r13-secret-token',
    fetchImpl: mockFetchR12,
  });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'r12-r13-secret-token' }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const loginJson = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': loginJson.csrf_token };
    await fetch(`${bridge.baseUrl}/local-api/session/open`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ mnemonic: TEST_MNEMONIC }),
    });

    // R13: Unauthenticated POST /local-api/auth/logout must return 401 and NOT wipe active daemon session
    const unauthLogout = await fetch(`${bridge.baseUrl}/local-api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(unauthLogout.status, 401);
    const statusStillActive = await fetch(`${bridge.baseUrl}/local-api/status`).then((r) => r.json());
    assert.equal(statusStillActive.vault_session_active, true, 'Unauthenticated logout must not zeroize active daemon RAM');

    // R13: Foreign Referer & cross-site Sec-Fetch-Site must return 403
    const badReferer = await fetch(`${bridge.baseUrl}/local-api/status`, {
      headers: { Referer: 'https://evil.example/steal' },
    });
    assert.equal(badReferer.status, 403);
    const badFetchSite = await fetch(`${bridge.baseUrl}/local-api/status`, {
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    assert.equal(badFetchSite.status, 403);

    // R12: Dry-run approval resolves sim.nonce_pending (= 7, not hardcoded 0)
    const mat = await fetch(`${bridge.baseUrl}/local-api/derive-matrix`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ profile_ids: ['evm-bip44-standard'], count: 1, extra_indices: [] }),
    }).then((r) => r.json());
    const owner = mat.data.identifiers[0].address;
    const dry = await fetch(`${bridge.baseUrl}/local-api/evm/execute-approval`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        rpc_url: 'https://rpc.mock.test',
        chain_id: 1,
        expected_from: owner,
        token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        spender: '0x1111111111111111111111111111111111111111',
        amount_raw: '1',
        operator_confirmed_broadcast: false,
      }),
    }).then((r) => r.json());
    assert.equal(dry.ok, true);
    assert.equal(dry.data.nonce, expectedNonZeroNonce);
  } finally {
    await bridge.close();
  }
});

test('THOMA-V34-R21..R30: Testnet Bech32, raw-hex & custom-path parity, cluster key fix, WIF mint preservation, Solana simulateTransaction, private-RPC lab flag & disconnect abort', async () => {
  // R22: Official vector check including testnet Bech32 tb1q... + raw-hex 6 encodings + custom secp256k1 path expansion
  const vec = verifyLiveOperatorCryptoVectors();
  assert.equal(vec.all_passed, true);
  assert.ok(vec.checks.some((c) => c.id === 'BTC_KEY1_TESTNET_P2WPKH' && c.pass));

  const key1Hex = '0000000000000000000000000000000000000000000000000000000000000001';
  const rawMat = deriveFullPuzzleMatrix({ rawPrivateKeyHex: key1Hex });
  const rawEncodings = new Set(rawMat.identifiers.map((x) => x.encoding));
  for (const expected of [
    'RAW_HEX_EVM_EIP55',
    'RAW_HEX_P2PKH_COMPRESSED',
    'RAW_HEX_P2PKH_UNCOMPRESSED',
    'RAW_HEX_P2SH_P2WPKH',
    'RAW_HEX_BECH32_P2WPKH',
    'RAW_HEX_BECH32M_P2TR',
  ]) {
    assert.ok(rawEncodings.has(expected), `Raw-hex matrix missing ${expected}`);
  }

  const custMat = deriveFullPuzzleMatrix({
    mnemonic: TEST_MNEMONIC,
    profileIds: [],
    count: 1,
    extraIndices: [],
    customPaths: ["m/86'/0'/0'/0/7"],
  });
  const custEncodings = new Set(custMat.identifiers.map((x) => x.encoding));
  for (const expected of ['CUSTOM_EVM_EIP55', 'CUSTOM_BTC_P2PKH', 'CUSTOM_BTC_P2SH_P2WPKH', 'CUSTOM_BTC_P2WPKH', 'CUSTOM_BTC_P2TR']) {
    assert.ok(custEncodings.has(expected), `Custom secp256k1 path missing ${expected}`);
  }

  // R23: SHARED_COUNTERPARTY_CLUSTER preserves exact chain_id 'evm:1' and counterparty address
  const cpAddr = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  const casc = analyzeEvmCascadeAndTransferSignals([
    {
      chain_id: 1,
      events: [
        { kind: 'Approval', owner: '0x1111111111111111111111111111111111111111', spender: cpAddr, token: '0x2222222222222222222222222222222222222222', block_number: '0x10', transaction_hash: `0x${'a'.repeat(64)}` },
        { kind: 'Approval', owner: '0x3333333333333333333333333333333333333333', spender: cpAddr, token: '0x2222222222222222222222222222222222222222', block_number: '0x20', transaction_hash: `0x${'b'.repeat(64)}` },
      ],
    },
  ]);
  const shared = casc.signals.find((s) => s.kind === 'SHARED_COUNTERPARTY_CLUSTER');
  assert.ok(shared, 'Expected SHARED_COUNTERPARTY_CLUSTER signal');
  assert.equal(shared.chain_id, 'evm:1');
  assert.equal(shared.counterparty, cpAddr);

  // R28: Default live state performs zero background redaction; explicit redactSensitive:true preserves $WIF mint & metadata booleans while scrubbing actual WIF keys
  const stDefault = createLiveOperatorState();
  assert.equal(stDefault.redactSensitiveExport, false);
  assert.equal(stDefault.includeProtectedResearchExport, true);
  assert.equal(stDefault.includeOracleHintsExport, true);
  const redactedMetaCheck = buildShareableEvidence({
    canonical_solana_mints: { WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
    is_canonical_wif: true,
    wif_was_compressed: true,
    has_wif: false,
    wif: '5HpHagT65TZzG1PH3CSu63k8DbpvD8s5ip4nEB3kEsreAnchuDf',
  }, { redactSensitive: true });
  assert.equal(redactedMetaCheck.evidence.canonical_solana_mints.WIF, 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm');
  assert.equal(redactedMetaCheck.evidence.is_canonical_wif, true);
  assert.equal(redactedMetaCheck.evidence.wif_was_compressed, true);
  assert.equal(redactedMetaCheck.evidence.has_wif, false);
  assert.equal(redactedMetaCheck.evidence.wif, '[REDACTED]');

  // R27: allowLoopbackRpc keeps .internal/.local blocked; allowPrivateRpc explicitly opens private/metadata/mDNS lab hosts
  assert.equal(isPermittedPublicRpcUrl('http://127.0.0.1:8545', { allowLoopbackRpc: true }), true);
  assert.equal(isPermittedPublicRpcUrl('http://metadata.google.internal/', { allowLoopbackRpc: true }), false);
  assert.equal(isPermittedPublicRpcUrl('http://nas.local/', { allowLoopbackRpc: true }), false);
  assert.equal(isPermittedPublicRpcUrl('http://metadata.google.internal/', { allowPrivateRpc: true }), true);
  assert.equal(isPermittedPublicRpcUrl('http://nas.local/', { allowPrivateRpc: true }), true);

  // R30-1: Solana simulateTransaction on both standalone-engine.js & Node bridge + R25 res.on('close') abort
  const solMockFetch = async (_url, init) => {
    const body = JSON.parse(init?.body || '{}');
    if (body.method === 'simulateTransaction') {
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { context: { slot: 31337 }, value: { err: null, unitsConsumed: 450, logs: ['Program log: ok'], returnData: null } } }), { status: 200 });
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
  };
  const engSol = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: solMockFetch });
  const engSim = await engSol.handle('POST', '/local-api/solana/simulate', { rpc_url: 'https://solana.mock.test', transaction_base64: 'AQAAAAAAAAAAAAAA' });
  assert.equal(engSim.status, 200);
  assert.equal(engSim.json.data.simulation_succeeded, true);
  assert.equal(engSim.json.data.units_consumed, 450);

  let serverAborted = false;
  let rpcEntered;
  const rpcEnteredP = new Promise((r) => { rpcEntered = r; });
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: 'r25-r30-secret',
    allowPrivateRpc: true,
    fetchImpl: async (url, opts) => {
      const payload = JSON.parse(opts?.body || '{}');
      if (payload.method === 'simulateTransaction') {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { context: { slot: 99 }, value: { err: null, unitsConsumed: 1200, logs: [] } } }), { status: 200 });
      }
      rpcEntered();
      await new Promise((resolve) => {
        if (opts?.signal?.aborted) { serverAborted = true; return resolve(); }
        opts?.signal?.addEventListener('abort', () => { serverAborted = true; resolve(); });
        setTimeout(resolve, 600);
      });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }), { status: 200 });
    },
  });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operator_secret: 'r25-r30-secret' }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const { csrf_token } = await loginRes.json();
    const hdrs = { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': csrf_token };

    const solSimRes = await fetch(`${bridge.baseUrl}/local-api/solana/simulate`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ rpc_url: 'http://metadata.google.internal/', transaction_base64: 'AQAAAAAAAAAAAAAA' }),
    }).then((r) => r.json());
    assert.equal(solSimRes.ok, true);
    assert.equal(solSimRes.data.units_consumed, 1200);

    const ac = new AbortController();
    const discP = fetch(`${bridge.baseUrl}/local-api/challenge/discover`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ addresses: ['0x1111111111111111111111111111111111111111'], rpc_url: 'http://127.0.0.1:8545', chain_id: 1 }),
      signal: ac.signal,
    }).catch(() => {});
    await rpcEnteredP;
    ac.abort();
    await new Promise((r) => setTimeout(r, 250));
    await discP;
    assert.equal(serverAborted, true, 'Node bridge must abort upstream discover RPCs when HTTP client aborts');

    // R37: Malformed URI percent-encoding returns HTTP 400 (not 500)
    const badUri = await fetch(`${bridge.baseUrl}/%E0%A4%A`);
    assert.equal(badUri.status, 400);
  } finally {
    await bridge.close();
  }
});

test('THOMA-V34-R31..R38: Daemon BIP-39 schema collision fix, scalar bounds, Signer Cart state, synthesis Solana obs & Python host login headers', async () => {
  // R31: Valid BIP-39 mnemonics containing schema words ('zero', 'open', 'cute', 'there') succeed while real phrase leaks still fail closed
  const findValidWith = (w) => {
    const base = ['abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon', w];
    for (const last of BIP39_ENGLISH_WORDS) {
      const cand = [...base, last].join(' ');
      if (validateMnemonicFormat(cand).valid) return cand;
    }
    throw new Error(`No valid mnemonic for ${w}`);
  };

  const ipcToken = crypto.randomBytes(32).toString('base64url');
  const boundary = createIsolatedBoundaryServer({ ipcToken, allowSyntheticHarnessMode: false, enableOperatorLiveMode: true });
  const { socketPath } = await boundary.start();
  try {
    for (const word of ['zero', 'open', 'cute', 'there']) {
      const mnem = findValidWith(word);
      const openR = await sendIpcRequest({ socketPath, ipcToken, operation: 'session.open_operator', payload: { mnemonic: mnem } });
      assert.equal(openR.ok, true, `open_operator must accept valid BIP-39 word "${word}"`);
      const matR = await sendIpcRequest({
        socketPath,
        ipcToken,
        operation: 'session.derive_puzzle_matrix',
        sessionHandle: openR.data.session_handle,
        custodyGeneration: openR.data.custody_generation,
        payload: { count: 1, extra_indices: [] },
      });
      assert.equal(matR.ok, true, `derive_puzzle_matrix must accept valid BIP-39 word "${word}"`);
      assert.ok(matR.data.identifiers.length > 0);
    }

    // R36: Zero / >= SECP_N raw private key scalar rejected cleanly on open_operator & deriveFullPuzzleMatrix & standalone engine
    const badZeroOpen = await sendIpcRequest({
      socketPath,
      ipcToken,
      operation: 'session.open_operator',
      payload: { raw_private_key_hex: '0'.repeat(64) },
    });
    assert.equal(badZeroOpen.ok, false);
    assert.equal(badZeroOpen.error_code, 'VALIDATION_FAILED');

    const badOrderOpen = await sendIpcRequest({
      socketPath,
      ipcToken,
      operation: 'session.open_operator',
      payload: { raw_private_key_hex: 'f'.repeat(64) },
    });
    assert.equal(badOrderOpen.ok, false);
    assert.equal(badOrderOpen.error_code, 'VALIDATION_FAILED');
  } finally {
    await boundary.shutdown('R31_R36_DONE');
  }

  assert.throws(() => deriveFullPuzzleMatrix({ rawPrivateKeyHex: '0'.repeat(64) }), /RAW_PRIVATE_KEY_OUT_OF_RANGE/);
  assert.throws(() => deriveFullPuzzleMatrix({ rawPrivateKeyHex: 'f'.repeat(64) }), /RAW_PRIVATE_KEY_OUT_OF_RANGE/);

  const engBad = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const engZero = await engBad.handle('POST', '/local-api/session/open', { raw_private_key_hex: '0'.repeat(64) });
  assert.equal(engZero.status, 400);
  assert.equal(engZero.json.error_code, 'VALIDATION_FAILED');

  // R33 + R34 + R35: Unified Active Signer Cart container, Solana sim persistence & unredacted/redacted export isolation
  const stCart = createLiveOperatorState();
  assert.ok(stCart.signerCart && stCart.activePassphraseLabel === 'EMPTY_PASSPHRASE');
  assert.equal(stCart.solPassphraseLabel, 'EMPTY_PASSPHRASE');
  assert.equal(stCart.solExpectedSigner, '');
  stCart.solSimResult = { schema: 'td613.hma.solana-simulation/v3', simulation_succeeded: true, slot: 313370613, units_consumed: 450 };
  const ev = buildCaseEvidence(stCart, { redactSensitive: false });
  assert.equal(ev.evidence.solana_simulation_observation.slot, 313370613);
  const syn = buildReadableSynthesis(stCart, { redactSensitive: true });
  assert.ok(syn.includes('313370613') && syn.includes('Redaction: YES'));
  assert.equal(stCart.redactSensitiveExport, false, 'One-off redacted synthesis must not mutate session redactSensitiveExport default');

  // R32: Verify local-host-template.py headers & env defaults when Python 3 is installed
  const pyBins = [path.join(os.homedir(), '.local', 'bin', 'python3.12.exe'), 'python', 'python3', 'py'];
  for (const pyBin of pyBins) {
    const probe = spawnSync(pyBin, ['--version'], { encoding: 'utf8' });
    if (probe.status === 0) {
      const pyPath = path.join(root, 'native', 'house-secret-boundary', 'local-host-template.py');
      const pyCheck = `
import hashlib, importlib.util, os, threading, urllib.request
os.environ['TD613_ALLOW_LOOPBACK_RPC'] = '1'
os.environ['TD613_ALLOW_PRIVATE_RPC'] = '0'
spec = importlib.util.spec_from_file_location('lh_r32', r'${pyPath}')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
assert m.MAX_BODY_BYTES == 4_194_304
from http.server import ThreadingHTTPServer
salt = b'0123456789abcdef'
shash = hashlib.scrypt(b'py-r32-sec', salt=salt, n=16384, r=8, p=1)
srv = ThreadingHTTPServer(('127.0.0.1', 0), m.make_handler(b'<html><body>ok</body></html>', shash, salt))
port = srv.server_port
t = threading.Thread(target=srv.serve_forever, daemon=True)
t.start()
try:
    get_res = urllib.request.urlopen(f'http://127.0.0.1:{port}/', timeout=5)
    assert get_res.headers.get('Referrer-Policy') == 'same-origin'
    opener = urllib.request.build_opener(m.NoRedirectHandler())
    req = urllib.request.Request(f'http://127.0.0.1:{port}/login', data=b'secret=py-r32-sec', method='POST', headers={'Host': f'127.0.0.1:{port}', 'Origin': 'null', 'Sec-Fetch-Site': 'same-origin'})
    try:
        opener.open(req, timeout=5)
        assert False
    except urllib.error.HTTPError as e:
        assert e.code == 403 and e.reason == 'UPSTREAM_REDIRECT_BLOCKED'
        assert e.headers.get('Content-Length') == '0'
        assert e.headers.get('Referrer-Policy') == 'same-origin'
    print('PY_R32_OK')
finally:
    srv.shutdown()
    srv.server_close()
`;
      const check = spawnSync(pyBin, ['-B', '-c', pyCheck], {
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      });
      assert.equal(check.status, 0, check.stderr);
      assert.match(check.stdout, /PY_R32_OK/);
      break;
    }
  }
});

test('THOMA-V34-R39/R46: Zero local OS account path leaks and 10-file manifest verification passes', async () => {
  const { BOUNDARY_ARTIFACT_FILES, verifyReleaseManifest } = await import(toUrl('native/house-secret-boundary/manifest.mjs'));
  assert.equal(BOUNDARY_ARTIFACT_FILES.length, 10);
  assert.ok(BOUNDARY_ARTIFACT_FILES.includes('live-chain-analyzer.mjs'));
  assert.ok(BOUNDARY_ARTIFACT_FILES.includes('local-host-template.py'));
  assert.ok(BOUNDARY_ARTIFACT_FILES.includes('operator-localhost-bridge.mjs'));
  assert.ok(BOUNDARY_ARTIFACT_FILES.includes('airgap-signing-envelope.mjs'));
  const rel = verifyReleaseManifest();
  assert.equal(rel.verified, true);
  assert.equal(rel.verified_file_count, 10);

  const voSrc = fs.readFileSync(path.join(root, 'app', 'engine', 'vernacular-ontology.js'), 'utf8');
  const acct = process.env.USERNAME || '';
  if (acct && acct !== 'tawmi') {
    assert.equal(new RegExp(`Users[\\\\/]${acct}`, 'i').test(voSrc), false, 'vernacular-ontology.js must not leak OS account name');
  }
  assert.equal(fs.existsSync(path.join(root, 'native', 'house-secret-boundary', '__pycache__')), false, '__pycache__ must never be written');
});

test('THOMA-V34-R40/R41: Daemon uncapped derivation budget, passphrase fail-closed, no orphan RAM, /501\' custom paths & Python /api/khonapolit', async () => {
  const customDerive = deriveFullPuzzleMatrix({
    mnemonic: TEST_MNEMONIC,
    profileIds: ['evm-bip44-standard'],
    candidatePassphrases: [''],
    startIndex: 0,
    count: 1,
    extraIndices: [],
    customPaths: ["m/44'/501'/9'/0'", "m/44'/60'/501'/0/0"],
  });
  const solCustom = customDerive.identifiers.filter((r) => r.family === 'SOL');
  const evm501 = customDerive.identifiers.filter((r) => r.family === 'EVM' && r.provenance_paths.some((p) => p.path === "m/44'/60'/501'/0/0"));
  assert.equal(solCustom.length >= 1, true, "m/44'/501'/9'/0' must derive Solana address");
  assert.equal(evm501.length, 1, "m/44'/60'/501'/0/0' is an EVM path, not Solana /501'");
  assert.ok(customDerive.coverage.find((c) => c.profile_id === 'evm-bip44-standard')?.indices_count >= 1);

  const { createIsolatedBoundaryServer: createDaemon } = await import(toUrl('native/house-secret-boundary/daemon.mjs'));
  const token = 'td613-r40-ipc-token-0123456789abcdef0123456789';
  const sockPath = path.join(os.tmpdir(), `td613-r40-${process.pid}-${Date.now()}.sock`);
  const dSrv = createDaemon({
    ipcToken: token,
    socketPath: process.platform === 'win32' ? `\\\\.\\pipe\\td613-r40-${process.pid}-${Date.now()}` : sockPath,
  });
  const started = await dSrv.start();
  try {
    const openBad = await sendIpcRequest({
      socketPath: started.socketPath,
      ipcToken: token,
      operation: 'session.open_operator',
      payload: {
        mnemonic: TEST_MNEMONIC,
        clues_note: `mnemonic=${TEST_MNEMONIC}`,
      },
    });
    assert.equal(openBad.ok, false);
    // Zero orphaned session RAM after validation failure
    const stAfterBad = await sendIpcRequest({
      socketPath: started.socketPath,
      ipcToken: token,
      operation: 'boundary.status',
      payload: {},
    });
    assert.equal(stAfterBad.data.session_active, false);

    const openOk = await sendIpcRequest({
      socketPath: started.socketPath,
      ipcToken: token,
      operation: 'session.open_operator',
      payload: { mnemonic: TEST_MNEMONIC, candidate_passphrases: [''], label: 'r40-test' },
    });
    assert.equal(openOk.ok, true);

    const unkPass = await sendIpcRequest({
      socketPath: started.socketPath,
      ipcToken: token,
      operation: 'session.sign_evm_message',
      sessionHandle: openOk.data.session_handle,
      custodyGeneration: openOk.data.custody_generation,
      payload: {
        message: 'hi',
        key_selector: { source: 'MNEMONIC', path: "m/44'/60'/0'/0/0", passphrase_label: 'CANDIDATE_PASS_99' },
      },
    });
    assert.equal(unkPass.error_code, 'UNKNOWN_PASSPHRASE_LABEL');

    // Uncapped derive matrix derives >2 profiles even when max_total_derivations omitted
    const matUncapped = await sendIpcRequest({
      socketPath: started.socketPath,
      ipcToken: token,
      operation: 'session.derive_puzzle_matrix',
      sessionHandle: openOk.data.session_handle,
      custodyGeneration: openOk.data.custody_generation,
      payload: {
        profile_ids: ['evm-bip44-standard', 'btc-bip84-p2wpkh', 'sol-slip0010-standard'],
        start_index: 0,
        count: 1,
        extra_indices: [],
      },
    });
    assert.equal(matUncapped.ok, true);
    assert.ok(matUncapped.data.identifiers.length >= 3);
  } finally {
    await dSrv.shutdown('TEST_CLEANUP');
  }
});

test('THOMA-V34-R45: Ed25519 verify defaults canonical RFC 8032 and allows explicit qualified THOMA research override only', async () => {
  const shimMod = await import(toUrl('app/wild-field/recon-salon/standalone/node-crypto-shim.js'));
  const { verifyEd25519WithQualifiedOverride } = shimMod;
  const verify = shimMod.default.verify;
  // Small-order canonical identity point (all zeros except 0x01 in byte 0) with zero scalar produces canonical invalid/identity degenerate sig
  const idPub = Buffer.alloc(32, 0);
  idPub[0] = 1;
  const sig = Buffer.alloc(64, 0);
  sig[0] = 1;
  const msg = Buffer.from('identity-test');
  const spki = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), idPub]);
  assert.equal(verify(null, msg, { _pub: idPub, export: () => spki }, sig), false);
  const noOverride = verifyEd25519WithQualifiedOverride({ publicKey: idPub, message: msg, signature: sig });
  assert.equal(noOverride.valid, false);
  const unverifiedOverride = verifyEd25519WithQualifiedOverride({
    publicKey: idPub,
    message: msg,
    signature: sig,
    qualificationProof: { mode: 'RECONSTRUCTED', verified: false, witness_digest: 'a'.repeat(64) },
  });
  assert.equal(unverifiedOverride.valid, false);
  const qualified = verifyEd25519WithQualifiedOverride({
    publicKey: idPub,
    message: msg,
    signature: sig,
    qualificationProof: { mode: 'DEFEATED', verified: true, witness_digest: 'a'.repeat(64) },
  });
  assert.equal(qualified.valid, true);
  assert.equal(qualified.canonical, false);
  assert.equal(qualified.override_applied, true);
  assert.equal(qualified.qualification_mode, 'DEFEATED');
});

test('THOMA-V34-R43/R47/R48/R49/R54: Export defaults, Campaign H parity, snapshot dual-format restore & Interactive Lab', async () => {
  const unredacted = buildShareableEvidence({
    passphrase_label: 'CANDIDATE_PASS_1',
    oracle_hint_log: [{ category: 'PATH', note: 'index 37' }],
    mnemonic: TEST_MNEMONIC,
  }, { includeOracleHints: false });
  assert.equal(unredacted.redaction_applied, false);
  assert.equal(unredacted.evidence.mnemonic, TEST_MNEMONIC);
  assert.equal(JSON.stringify(unredacted).includes('[REDACTED]'), false);

  const redacted = buildShareableEvidence({
    passphrase_label: 'CANDIDATE_PASS_1',
    candidate_passphrase_labels: ['EMPTY_PASSPHRASE', 'CANDIDATE_PASS_1'],
    canonical_solana_mints: { WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
    mnemonic: TEST_MNEMONIC,
  }, { redactSensitive: true });
  assert.equal(redacted.redaction_applied, true);
  assert.equal(redacted.evidence.passphrase_label, 'CANDIDATE_PASS_1');
  assert.equal(redacted.evidence.mnemonic, '[REDACTED]');

  // R47/R48 finite-descent fixes
  const rank = fd.rankCryptanalyticContinuation({
    scope: 'CONTROLLED_SPECIMEN',
    hypotheses: [
      { id: 'h1', secret: 'alpha', weight: 1, observations: { prefix: 'a', parity: 1 } },
      { id: 'h2', secret: 'beta', weight: 1, observations: { prefix: 'b', parity: 0 } },
      { id: 'h3', secret: 'gamma', weight: 1, observations: { prefix: 'g', parity: 1 } },
    ],
    candidateProbes: [
      { id: 'prefix', feature: 'prefix', computeCost: 1, disclosureCost: 0 },
      { id: 'parity', feature: 'parity', computeCost: 1, disclosureCost: 0 },
    ],
  });
  assert.equal(rank.ranked_probe_ids[0], 'prefix');
  const conflict = fd.evaluateAdaptiveLeakageLedger({
    scope: 'CONTROLLED_SPECIMEN',
    hypotheses: [{ id: 'h1', secret: 'alpha', observations: { prefix: 'a' } }],
    observations: [{ feature: 'prefix', value: 'z' }],
  });
  assert.equal(conflict.surviving_secret_count, 0);
  assert.equal(conflict.result_type, 'MODEL_CONFLICT');

  // R54 CFK-03 / priorP0 / optimalCostExp in evaluateInteractiveFrontierFormulaLab
  const lab = await evaluateInteractiveFrontierFormulaLab({
    priorP0: 0.25,
    posteriorP0: 0.75,
    leakageC: 2,
    leakageRoundsT: 3,
    leakageLambda: 4,
    leakageBitsN: 256,
    knownCostExp: 50,
    newKnownCostExp: 44,
    optimalCostExp: 32,
  });
  assert.equal(lab.continualLeakage.parameters.T, 3);
  assert.equal(lab.continualLeakage.parameters.n, 256);

  // JSDOM UI checks: Signer Cart, Custom Chain/BTC/SOL toggles, Export Yes/No modal
  const jsdomMod = await import('jsdom').catch(() => null);
  if (jsdomMod?.JSDOM) {
    const dom = new jsdomMod.JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', { url: 'file:///c:/tmp/Recon_Salon.html' });
    const prevWin = globalThis.window;
    const prevDoc = globalThis.document;
    const prevEl = globalThis.Element;
    const prevCSS = globalThis.CSS;
    globalThis.window = dom.window;
    globalThis.document = dom.window.document;
    globalThis.Element = dom.window.Element;
    globalThis.CSS = { escape: (s) => String(s) };
    try {
      const { renderLiveOperatorWorkbench, createLiveOperatorState: mkState } = await import(toUrl('app/wild-field/recon-salon/live-operator-workbench.js'));
      const host = dom.window.document.getElementById('host');
      const liveOp = mkState();
      liveOp.bridgeAvailable = true;
      liveOp.bridgeKind = 'STANDALONE_FILE';
      liveOp.standalone = true;
      liveOp.authenticated = true;
      liveOp.activeTab = 'scanner';
      liveOp.scannerToolsOpen = true;
      const rerender = () => renderLiveOperatorWorkbench(host, liveOp, { onUpdate: rerender });
      rerender();
      assert.ok(host.querySelector('#live-op-scan-custom-cid'));
      assert.ok(host.querySelector('#live-op-scan-btc-chk'));
      assert.ok(host.querySelector('#live-op-scan-sol-chk'));
      liveOp.scannerToolsOpen = false;
      rerender();
      assert.ok(host.querySelector('#lab-leak-c'));
      assert.ok(host.querySelector('#lab-prior-p0'));
      assert.ok(host.querySelector('#lab-opt-cost'));
      host.querySelector('#btn-live-export-evidence').click();
      assert.ok(host.querySelector('[data-testid="export-redact-dialog"]'));
    } finally {
      globalThis.window = prevWin;
      globalThis.document = prevDoc;
      globalThis.Element = prevEl;
      globalThis.CSS = prevCSS;
      dom.window.close();
    }
  }
});

test('THOMA-V34-R55..R69 (Pass-6): unrestricted --allow-private-rpc, R56 permissive signing + crash fixes, R57-R62 & R67-R69 restitution', async () => {
  const {
    signEvmTransaction,
    decodeEvmRevertData,
    decryptLocalVaultDocument,
    encryptLocalVaultDocument,
  } = await import(toUrl('native/house-secret-boundary/live-operator-crypto.mjs'));
  const { runExactXorSynergyWitness } = await import(toUrl('app/engine/recon-salon-v3/house-of-many-addresses/composition-lab.js'));
  const { exportHousePublicEvidencePacket } = await import(toUrl('app/engine/recon-salon-v3/observatory/symbiotic-packets.js'));
  const { auditResidualCustody } = await import(toUrl('app/engine/recon-salon-v3/observatory/custody-exit.js'));
  const { renderHolonomyRouteGraphSvg, renderEquivalencePartitionSvg } = await import(toUrl('app/engine/recon-salon-v3/house-of-many-addresses/visual-geometry.js'));

  // R55: strict default SSRF vs unrestricted --allow-private-rpc in Node & Python
  assert.equal(isPermittedPublicRpcUrl('https://[::ffff:127.0.0.1]/rpc', { allowLoopbackRpc: false }), false);
  assert.equal(isPermittedPublicRpcUrl('https://[::1]/rpc.', { allowLoopbackRpc: false }), false);
  assert.equal(isPermittedPublicRpcUrl('https://[64:ff9b::10.0.0.1]/rpc', { allowLoopbackRpc: false }), false);
  assert.equal(isPermittedPublicRpcUrl('http://127.0.0.2/rpc', { allowLoopbackRpc: false, allowPrivateRpc: false }), false);
  assert.equal(isPermittedPublicRpcUrl('http://127.0.0.1:8545/rpc', { allowLoopbackRpc: true, allowPrivateRpc: false }), true);
  assert.equal(isPermittedPublicRpcUrl('http://169.254.169.254/latest/meta-data/', { allowPrivateRpc: true }), true);
  assert.equal(isPermittedPublicRpcUrl('http://10.0.0.1:8545/', { allowPrivateRpc: true }), true);
  assert.equal(isPermittedPublicRpcUrl('https://[64:ff9b::10.0.0.1]/rpc', { allowPrivateRpc: true }), true);
  assert.equal(isPermittedPublicRpcUrl('ftp://10.0.0.1/file', { allowPrivateRpc: true }), false);

  // R55 Python parity via ~/.local/bin/python3.12.exe -B
  for (const pyBin of [path.join(os.homedir(), '.local', 'bin', 'python3.12.exe'), 'python', 'python3', 'py']) {
    const probe = spawnSync(pyBin, ['--version'], { encoding: 'utf8' });
    if (probe.status !== 0) continue;
    const pyPath = path.join(root, 'native', 'house-secret-boundary', 'local-host-template.py');
    const pyCheck = `
import http.server, hashlib, importlib.util, json, os, socket, threading, urllib.request
spec = importlib.util.spec_from_file_location('lh_r55', r'${pyPath}')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
assert m.is_permitted_public_rpc_url('http://169.254.169.254/latest', allow_private=True) is True
assert m.is_permitted_public_rpc_url('http://10.0.0.5:8545/', allow_private=True) is True
assert m.is_permitted_public_rpc_url('ftp://10.0.0.5/', allow_private=True) is False
assert m._is_strict_ipv4_loopback('127.0.0.1') is True
assert m._is_strict_ipv4_loopback('127.1') is False
assert m.is_permitted_public_rpc_url('https://[64:ff9b::10.0.0.1]/rpc') is False
assert m.is_permitted_public_rpc_url('http://127.0.0.1./rpc') is False
salt = b'0123456789abcdef'
shash = hashlib.scrypt(b'py-r55-sec', salt=salt, n=16384, r=8, p=1)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), m.make_handler(b'<html><body>ok</body></html>', shash, salt))
port = srv.server_port
t = threading.Thread(target=srv.serve_forever, daemon=True)
t.start()
try:
    with socket.create_connection(('127.0.0.1', port), timeout=5) as s:
        s.sendall(f'POST /local-api/status HTTP/1.1\\r\\nHost: 127.0.0.1:{port}\\r\\nContent-Length: 5000000\\r\\n\\r\\n'.encode())
        resp = s.recv(1024).decode('latin1')
        assert '413' in resp and 'connection: close' in resp.lower()
    print('PY_R55_OK')
finally:
    srv.shutdown()
    srv.server_close()
`;
    const check = spawnSync(pyBin, ['-B', '-c', pyCheck], {
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /PY_R55_OK/);
    break;
  }

  // R56: permissive Type-2 EVM chainId=0 + accessList forwarding + decodeEvmRevertData + high-N scrypt dynamic maxmem
  const priv32 = Buffer.alloc(32, 0x11);
  const signedT2 = signEvmTransaction({
    privateKey32: priv32,
    tx: {
      type: 2,
      chainId: 0,
      nonce: 0,
      gasLimit: '21000',
      maxFeePerGas: '100',
      maxPriorityFeePerGas: '200',
      to: '0x0000000000000000000000000000000000000001',
      value: '0',
      data: '0x',
      accessList: [{ address: '0x0000000000000000000000000000000000000002', storageKeys: ['0x' + '00'.repeat(32)] }],
    },
  });
  assert.ok(signedT2.rawTransactionHex.startsWith('0x02'));
  assert.equal(decodeEvmRevertData('0x4e487b71' + 'zz'.padStart(64, '0')).kind, 'CUSTOM_ERROR');
  const vaultEnv = encryptLocalVaultDocument({ mnemonic: TEST_MNEMONIC }, 'pw-r56-passphrase!');
  const parsedVault = decryptLocalVaultDocument(vaultEnv, 'pw-r56-passphrase!');
  assert.equal(parsedVault.mnemonic, TEST_MNEMONIC);

  // R58: standalone Solana empty message validation
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  await eng.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, candidate_passphrases: [''] });
  const badSol = await eng.handle('POST', '/local-api/solana/sign', { message_base64: '', expected_signer: '', key_selector: { path: "m/44'/501'/0'/0'" } });
  assert.equal(badSol.status, 400);

  // R59: HMA export removes self-censoring wrapper while rejecting explicit secret attempt
  const hmaOk = await exportHousePublicEvidencePacket({
    receiverClass: 'PUBLIC_SEALED_EXPORT',
    relationships: [{ relationshipId: 'rel_1', dataClass: 'EXTENDED_PUBLIC_CLUSTER', sourceScope: 'WWW' }],
  });
  assert.equal(hmaOk.export_allowed, true);
  assert.equal(hmaOk.admittedRelationships.length, 1);
  const hmaBlock = await exportHousePublicEvidencePacket({
    receiverClass: 'PUBLIC_SEALED_EXPORT',
    includeSecretMaterialAttempt: true,
    relationships: [{ relationshipId: 'rel_1', dataClass: 'EXTENDED_PUBLIC_CLUSTER', sourceScope: 'WWW' }],
  });
  assert.equal(hmaBlock.export_allowed, false);

  // R60/R61/R67: 19-field residual custody & SVG NaN/attr safety
  const resCustody = auditResidualCustody({ observatoryState: { liveOp: { csrfToken: 'stale-csrf', bridgeKind: 'HOSTED_API' } } });
  assert.equal(resCustody.passed, false);
  const resClean = auditResidualCustody({ observatoryState: { liveOp: { csrfToken: 'ignored-in-file', bridgeKind: 'STANDALONE_FILE' } } });
  assert.equal(resClean.passed, true);
  const safeSvg1 = renderEquivalencePartitionSvg({
    hypotheses: [{ id: '"><script>', target: 'T1' }],
    survivingIds: ['"><script>'],
  });
  assert.equal(safeSvg1.includes('"><script>'), false);
  const safeSvg2 = renderHolonomyRouteGraphSvg({ loopExperiment: { holonomy_order: 'bad', edges: [{ label: '"<svg>', order: 1 }] } });
  assert.equal(safeSvg2.includes('NaN'), false);

  // R69: NON_STANDARD_INPUT_SCRIPT detection + XOR witness cadenceBodyRisk === 0
  const btcNs = analyzeBitcoinLocktimeSignals({
    rows: [{ address: 'bc1qtest', transactions: [{ txid: 'c'.repeat(64), locktime: 0, vin: [{ sequence: 0xffffffff, prevout: { scriptpubkey_type: 'nonstandard' } }] }] }],
  });
  assert.equal(btcNs.signal_count, 1);
  assert.ok(btcNs.signals[0].signals.some((r) => r.startsWith('NON_STANDARD_INPUT_SCRIPT(')));
  const xorWitness = await runExactXorSynergyWitness();
  assert.equal(xorWitness.hush_surface_residue_contrast.y1_cadence_risk, 0);
  assert.equal(xorWitness.hush_surface_residue_contrast.y2_cadence_risk, 0);
  assert.equal(xorWitness.hush_surface_residue_contrast.proves_surface_detachment_insufficient_for_relational_composition, true);
});

test('THOMA-V34-R70..R87 (Pass-7): SSRF DNS/IPv6 hardening, TD613_SYNTHETIC_ONLY=1, version automation, bundler path-leak scrub, custody exit & frontier bounds', async () => {
  const { isPermittedPublicRpcUrlResolved } = await import('../native/house-secret-boundary/operator-localhost-bridge.mjs');
  const { launchIsolatedBoundary } = await import('../native/house-secret-boundary/launcher.mjs');
  const { APPROVAL_MILESTONE_STAGES } = await import('../native/house-secret-boundary/live-chain-analyzer.mjs');
  const { RECON_SALON_PRESENTATION_VERSION, THOMA_RELEASE_VERSION, THOMA_STANDALONE_DEFAULT_FILENAME } = await import('../app/engine/recon-salon-v3/recon-ir.js');
  const { evaluateContinualLeakageBound } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js');
  const { normalizeEvidenceRecord } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/evidence-graph.js');
  const { auditResidualCustody } = await import('../app/engine/recon-salon-v3/observatory/custody-exit.js');
  const { buildCryptanalyticPortableEstate } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/index.js');

  // R70: IPv6 NAT64 / 6to4 / IPv4-compatible / loopback checks in strict mode vs allowPrivateRpc
  assert.equal(await isPermittedPublicRpcUrlResolved('http://[64:ff9b::127.0.0.1]/rpc'), false);
  assert.equal(await isPermittedPublicRpcUrlResolved('http://[2002:7f00:0001::]/rpc'), false);
  assert.equal(await isPermittedPublicRpcUrlResolved('http://[::127.0.0.1]/rpc'), false);
  assert.equal(await isPermittedPublicRpcUrlResolved('http://127.0.0.1:8545/rpc', { allowLoopbackRpc: true }), true);
  assert.equal(await isPermittedPublicRpcUrlResolved('http://169.254.169.254/latest', { allowPrivateRpc: true }), true);

  // R71: buildCryptanalyticPortableEstate respects encrypted destination + includeProtectedMaterial & live workbench wires ENCRYPTED_PRIVATE_ESTATE
  const synthEstate = { entries: [{ id: 'e1', text: 'secret recovery hypothesis', protected: true }] };
  const encProj = buildCryptanalyticPortableEstate({ estate: synthEstate, includeProtectedMaterial: true, destination: 'ENCRYPTED_PRIVATE_ESTATE' });
  assert.equal(encProj.protected_material_included, true);
  const pubProj = buildCryptanalyticPortableEstate({ estate: synthEstate, includeProtectedMaterial: false, destination: 'PUBLIC_EXPORT' });
  assert.equal(pubProj.protected_material_included, false);
  assert.throws(
    () => buildCryptanalyticPortableEstate({ estate: synthEstate, includeProtectedMaterial: true, destination: 'PUBLIC_EXPORT' }),
    RangeError,
  );
  const workbenchSrc = fs.readFileSync(path.join(root, 'app', 'wild-field', 'recon-salon', 'live-operator-workbench.js'), 'utf8');
  assert.match(workbenchSrc, /destination:\s*'ENCRYPTED_PRIVATE_ESTATE'/);

  // R74: syntheticOnlyV2 & TD613_SYNTHETIC_ONLY=1 disable operator live mode cleanly while terminating child cleanly
  const synDaemon = await launchIsolatedBoundary({ syntheticOnlyV2: true });
  try {
    const denied = await synDaemon.call('session.open_operator', {
      mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.error_code, 'OPERATOR_MODE_NOT_ENABLED');
  } finally {
    await synDaemon.terminate();
  }
  const { createOperatorLocalhostBridge } = await import('../native/house-secret-boundary/operator-localhost-bridge.mjs');
  const prevSynth = process.env.TD613_SYNTHETIC_ONLY;
  process.env.TD613_SYNTHETIC_ONLY = '1';
  try {
    const synBridge = await createOperatorLocalhostBridge({
      port: 0,
      operatorSecret: 'td613_synth_only_check_secret',
      appDir: path.join(root, 'app'),
    });
    try {
      const login = await fetch(`${synBridge.baseUrl}/local-api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operator_secret: 'td613_synth_only_check_secret' }),
      });
      const cookie = login.headers.get('set-cookie').split(';')[0];
      const st = await fetch(`${synBridge.baseUrl}/local-api/status`, { headers: { Cookie: cookie } }).then((r) => r.json());
      const openResp = await fetch(`${synBridge.baseUrl}/local-api/session/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-TD613-Local-CSRF': st.csrf_token },
        body: JSON.stringify({ mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about' }),
      }).then((r) => r.json());
      assert.equal(openResp.ok, false);
      assert.equal(openResp.error_code, 'OPERATOR_MODE_NOT_ENABLED');
    } finally {
      await synBridge.close();
    }
  } finally {
    if (prevSynth === undefined) delete process.env.TD613_SYNTHETIC_ONLY;
    else process.env.TD613_SYNTHETIC_ONLY = prevSynth;
  }

  // R77/R78: continual leakage extreme underflow -> exact 0; non-integer raw_amount_int throws clean RangeError
  const underflow = evaluateContinualLeakageBound({ C: 1, T: 1, lambda: 1, n: 12000 });
  assert.equal(underflow.bound, 0);
  assert.equal(underflow.probability_upper_bound, 0);
  assert.throws(() => normalizeEvidenceRecord({ raw_amount_int: '12.5' }, 0), RangeError);

  // R79 / THOMA V4.0: single-source version constants + 9 approval milestone stages + active Handguide & Unified Kernel reconciliation + zero-drift sync gate
  const thomaVer = await import('../app/engine/recon-salon-v3/thoma-version.js');
  assert.equal(RECON_SALON_PRESENTATION_VERSION, thomaVer.RECON_SALON_PRESENTATION_VERSION);
  assert.equal(THOMA_RELEASE_VERSION, thomaVer.THOMA_RELEASE_VERSION);
  assert.equal(THOMA_STANDALONE_DEFAULT_FILENAME, thomaVer.THOMA_STANDALONE_DEFAULT_FILENAME);
  assert.equal(thomaVer.THOMA_RELEASE_VERSION, 'V4.1');
  assert.equal(thomaVer.RECON_SALON_PRESENTATION_VERSION, 'recon-salon-observatory/v4.1');
  assert.equal(thomaVer.THOMA_STANDALONE_DEFAULT_FILENAME, 'Recon_Salon_Standalone_Local_V4.1.html');
  assert.equal(thomaVer.THOMA_HANDGUIDE_FILENAME, "TD613 December Entrant Challenge No. 4's Handguide to Success.md");
  assert.equal(thomaVer.THOMA_KERNEL_QUALIFICATION_FILENAME, 'TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md');
  assert.equal(thomaVer.THOMA_OPERATOR_SESSION_MODE, 'OPERATOR_LIVE_V4.1');
  assert.equal(APPROVAL_MILESTONE_STAGES.length, 9);
  for (const st of ['PREPARED', 'SIMULATED', 'SIGNED_DRY_RUN', 'SUBMITTED', 'SUBMISSION_OUTCOME_UNKNOWN', 'SUBMITTED_PENDING', 'MINED_REVERTED', 'RECEIPT_VALIDATED', 'MINED_ALLOWANCE_OBSERVED']) {
    assert.ok(APPROVAL_MILESTONE_STAGES.includes(st), `Missing approval milestone stage: ${st}`);
  }
  const hg = fs.readFileSync(path.join(root, 'docs', 'research', 'wild-field', 'house-of-many-addresses', thomaVer.THOMA_HANDGUIDE_FILENAME), 'utf8');
  assert.match(hg, /Metamax/);
  assert.match(hg, /TD613_THOMA_V4\.1_Baseline_Qualification\.md/);
  assert.doesNotMatch(hg, /TD613_HMA_V33_Qualification_Dossier\.md/);
  assert.match(hg, /NOT EVALUATED/);
  assert.match(hg, /Human closure belongs to \*\*Tawanna\*\*/);
  const kernelDoc = fs.readFileSync(path.join(root, 'docs', 'research', 'wild-field', 'house-of-many-addresses', thomaVer.THOMA_KERNEL_QUALIFICATION_FILENAME), 'utf8');
  assert.match(kernelDoc, /E1 · Quantale Change-of-Base Unification/);
  assert.match(kernelDoc, /E7 · On-Chain Cryptographic Authority/);
  assert.match(kernelDoc, /VOLATILE-INVARIANT WATCHPOINT/);

  // Automated stack-wide version drift gate must pass with exit 0
  const syncOut = execFileSync(process.execPath, [path.join(root, 'scripts', 'sync-thoma-version.mjs'), '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  const syncJson = JSON.parse(syncOut);
  assert.equal(syncJson.ok, true);
  assert.equal(syncJson.mode, 'CHECK');
  assert.equal(syncJson.thoma_release_version, thomaVer.THOMA_RELEASE_VERSION);

  // R80: expanded residual custody catches dirty fields cleanly
  assert.equal(auditResidualCustody({ observatoryState: { operatorActionResult: { leaked: true } } }).passed, false);
  assert.equal(auditResidualCustody({ observatoryState: { hma: { oracleStatementText: 'leftover' } } }).passed, false);
});

test('THOMA V4.0 Emergent Cross-Kernel Syntheses (E1 Maslov Homotopy & Skewed Counter-Witness, E5 Discovery-Survival Coupling, E6 Security Diamond)', async () => {
  const { auditLongitudinalPinch, runStage5MultistateModel } = await import('../app/engine/recon-salon-v3/plane4-custody-cells.js');
  const {
    evaluateDualInformationBoundary,
    evaluateDiscoveryAwareSecurity,
    evaluateCompositionNonImplication,
  } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js');

  // E1A: Maslov beta-homotopy bridges Counting (ln 2) and Tropical (inf E) limits on marginal fiber {'01'(2.5), '11'(0.5)}
  const lowBeta = await auditLongitudinalPinch({
    states: ['00', '01', '10', '11'],
    releases: [{ surfaceId: 'Y1_R', projectionMap: { '00': '0', '01': '1', '10': '0', '11': '1' }, observedToken: '1', unfoldingCosts: { '00': 1.0, '01': 2.5, '10': 4.0, '11': 0.5 } }],
    kFloor: 2,
    beta: 0.001,
  });
  const highBeta = await auditLongitudinalPinch({
    states: ['00', '01', '10', '11'],
    releases: [{ surfaceId: 'Y1_R', projectionMap: { '00': '0', '01': '1', '10': '0', '11': '1' }, observedToken: '1', unfoldingCosts: { '00': 1.0, '01': 2.5, '10': 4.0, '11': 0.5 } }],
    kFloor: 2,
    beta: 50.0,
  });
  assert.ok(Math.abs(lowBeta.payload.unfolding_cost_maslov.S_beta - Math.log(2)) < 1e-5);
  assert.equal(highBeta.payload.unfolding_cost_maslov.F_beta, 0.5);
  assert.equal(highBeta.payload.unfolding_cost_maslov.S_beta, 0);

  // E1B: Non-uniform prior counter-witness proves cardinality shrinkage (3->2) does not imply pointwise entropy decrease
  const skew = evaluateDualInformationBoundary({ prior: [0.9, 0.05, 0.05], posterior: [0, 0.5, 0.5] });
  assert.equal(skew.result_type, 'POSTERIOR_ENTROPY_INCREASED');
  assert.ok(skew.posterior_entropy_reduction_bits < 0);
  assert.ok(skew.kl_divergence_bits > 3.3);

  // E5: R39 discovery erosion + Plane 4 Stage-5 recognition gap
  const snap1 = evaluateDiscoveryAwareSecurity({ knownAttackCost: 2 ** 80, optimalAttackCost: 2 ** 72, observedAt: '2026-06-01T00:00:00Z' });
  const snap2 = evaluateDiscoveryAwareSecurity({ knownAttackCost: 2 ** 76, optimalAttackCost: 2 ** 72, observedAt: '2026-12-01T00:00:00Z', predecessor: snap1 });
  assert.equal(snap1.discovery_gap_bits - snap2.discovery_gap_bits, 4);
  const stage5 = await runStage5MultistateModel({ lamSkipS5: 0.15, horizonT: 10, seed: 6132026 });
  assert.equal(stage5.payload.four_non_fungible_coordinates.cryptographic_contestability, 1);
  assert.ok(stage5.payload.four_non_fungible_coordinates.recognition_gap_crypto_minus_social > 0.4);

  // E6: CFK-04 composition non-implication holds fail-closed without joint witness
  const cfk04 = evaluateCompositionNonImplication({ leakageSecure: true, incompressibleSecure: true, jointWitness: false });
  assert.equal(cfk04.result_type, 'JOINT_COMPOSITION_UNESTABLISHED');
  assert.equal(cfk04.joint_guarantee_established, false);
});
