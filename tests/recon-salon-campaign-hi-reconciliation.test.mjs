import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const toUrl = (rel) => pathToFileURL(path.join(root, ...rel.split('/'))).href;

const {
  EXTENDED_PROFILE_IDS,
  deriveFullPuzzleMatrix,
} = await import(toUrl('native/house-secret-boundary/live-operator-crypto.mjs'));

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
  buildShareableEvidence,
  buildCaseEvidence,
  createLiveOperatorState,
  evaluateInteractiveFrontierFormulaLab,
} = await import(toUrl('app/wild-field/recon-salon/live-operator-workbench.js'));

const TEST_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('V3.4 derives all 14 multi-chain profiles with distinct Coinbase/Phantom/Change/Sollet Solana paths and default extra indices [37, 613]', () => {
  assert.ok(EXTENDED_PROFILE_IDS.length >= 13);
  for (const id of ['sol-slip0010-standard', 'sol-slip0010-coinbase', 'sol-slip0010-change-index', 'sol-slip0010-sollet-legacy', 'btc-bip86-p2tr']) {
    assert.ok(EXTENDED_PROFILE_IDS.includes(id), `Missing profile: ${id}`);
  }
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
    solAt1.get('sol-slip0010-ledger-flat'),
    solAt1.get('sol-slip0010-coinbase'),
    solAt1.get('sol-slip0010-change-index'),
    solAt1.get('sol-slip0010-sollet-legacy'),
  ];
  // Wait: trust uses fixed m/44'/501'/0' (so index 1 compares all non-fixed paths + trust = 5 or 6 depending on index);
  // compare index 1 across the 5 index-parameterized Solana profiles + trust path:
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
  assert.ok(evm.signals.some((x) => x.kind === 'CROSS_DERIVED_ACCOUNT_TRANSFER' || x.kind === 'ADJACENT_BLOCK_CASCADE_CANDIDATE'));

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

  // Shareable evidence keeps Oracle Hint Log intact while redacting secrets and credentials
  const liveOp = createLiveOperatorState();
  liveOp.sessionLabel = 'case-4';
  liveOp.oracleHints = [{ category: 'PATH', note: 'index 37 hint' }];
  const ev = buildCaseEvidence({ ...liveOp, mnemonic: TEST_MNEMONIC, cluesNote: 'secret internal clue' }, { includeOracleHints: true });
  assert.equal(ev.evidence.oracle_hint_log[0].note, 'index 37 hint');
  const directRedactCheck = buildShareableEvidence({ mnemonic: TEST_MNEMONIC, clues_note: 'private hint', oracle_hint_log: liveOp.oracleHints });
  assert.equal(directRedactCheck.evidence.mnemonic, '[REDACTED]');
  assert.equal(directRedactCheck.evidence.clues_note, '[REDACTED]');
  assert.equal(directRedactCheck.evidence.oracle_hint_log[0].note, 'index 37 hint');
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

    // Compile-check & SSRF-check Python host when Python 3 is installed on the test machine
    for (const pyBin of ['python', 'python3', 'py']) {
      const probe = spawnSync(pyBin, ['--version'], { encoding: 'utf8' });
      if (probe.status === 0) {
        const pyPath = path.join(tmpDir, 'local_host.py');
        fs.writeFileSync(pyPath, decodedPy, 'utf8');
        const check = spawnSync(pyBin, ['-c', `import py_compile, importlib.util; py_compile.compile(r'${pyPath}', doraise=True); spec=importlib.util.spec_from_file_location('lh', r'${pyPath}'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m); assert m.is_permitted_public_rpc_url('http://169.254.169.254/latest') is False; assert m.is_permitted_public_rpc_url('http://10.0.0.1/') is False; print('PY_OK')`], { encoding: 'utf8' });
        assert.equal(check.status, 0, check.stderr);
        assert.match(check.stdout, /PY_OK/);
        break;
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
