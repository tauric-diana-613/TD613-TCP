import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';
import {
  DEFAULT_RPC_PRESETS,
  harvestBitcoinAddressesLive,
  fetchBtcUtxosAndFeesLive,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { runControlledResearchWitness } from '../app/wild-field/recon-salon/live-operator-workbench.js';

const REPO_ROOT = process.cwd();
const LOCAL_HOST_PY = path.join(REPO_ROOT, 'native', 'house-secret-boundary', 'local-host-template.py');

function canonicalJson(val) {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map(canonicalJson).join(',')}]`;
  return `{${Object.keys(val).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(val[k])}`).join(',')}}`;
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function detectPythonCommand() {
  const candidates = [
    path.join(os.homedir(), '.local', 'bin', 'python3.12.exe'),
    'python3',
    'python',
  ];
  for (const bin of candidates) {
    const p = spawnSync(bin, ['--version'], { encoding: 'utf8' });
    if (p.status === 0 && /Python 3\./i.test(`${p.stdout || ''}${p.stderr || ''}`)) {
      return { cmd: bin, prefix: ['-B'] };
    }
  }
  return { cmd: 'uv', prefix: ['run', 'python', '-B'] };
}

test('RPB-B0-PF-01: runControlledResearchWitness executes cleanly without authorityPublic/authorityVerified ReferenceError', async () => {
  const witness = await runControlledResearchWitness();
  assert.ok(witness && typeof witness === 'object');
  assert.ok(witness.schema);
  assert.ok(witness.signature && typeof witness.signature === 'object');
  assert.ok(witness.formulae_1_6 && typeof witness.formulae_1_6 === 'object');
  assert.ok(witness.research_kernel && typeof witness.research_kernel === 'object');
});

test('RPB-B0-PF-02a: standalone-engine /local-api/evm/simulate returns HTTP 403 NC16_PUBLIC_RPC_RESCUE_SIMULATION_BLOCKED (not HTTP 500)', async () => {
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const res = await eng.handle('POST', '/local-api/evm/simulate', {
    rpc_url: 'https://ethereum-rpc.publicnode.com',
    from: '0x0000000000000000000000000000000000000111',
    to: '0x0000000000000000000000000000000000000222',
    data: '0x',
    state_overrides: { '0x0000000000000000000000000000000000000111': { balance: '0x100' } },
    enforce_nc16_operational_silence: true,
  });
  assert.equal(res.status, 403);
  assert.equal(res.json.ok, false);
  assert.equal(res.json.error_code, 'NC16_PUBLIC_RPC_RESCUE_SIMULATION_BLOCKED');
  assert.ok(typeof res.json.schema === 'string' && res.json.schema.length > 0);
  assert.equal(res.json.data?.blocked_by_nc16, true);
});

test('RPB-B0-PF-02b: Mode 2 LOCAL_PYTHON_HOST & Mode 3 NODE_OS_DAEMON forward allowlisted relay/Lightning headers and strip non-allowlisted headers', async () => {
  const captured = [];
  const upstream = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c.toString('utf8'); });
    req.on('end', () => {
      captured.push({ headers: { ...req.headers }, method: req.method, body });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' }));
    });
  });
  await new Promise((resolve) => upstream.listen(0, '127.0.0.1', resolve));
  const upstreamPort = upstream.address().port;
  const upstreamUrl = `http://127.0.0.1:${upstreamPort}/rpc`;

  const flashbotsSig = '0x0000000000000000000000000000000000000613:0xdeadbeef';
  const macaroonVal = '0201036c6e64_test_macaroon_token';
  const apiKeyVal = 'lnbits_synthetic_api_key_613';
  const authVal = 'Bearer synthetic_relay_token_613';

  try {
  // 1. Test Mode 2 Python local host
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-pf02-py-'));
  const htmlPath = path.join(tmpDir, 'Recon_Salon_Standalone_Local_V4.1.html');
  const secretPath = path.join(tmpDir, 'gate.txt');
  const secret = 'td613_pf02_synthetic_test_gate_secret_999';
  fs.writeFileSync(htmlPath, '<!doctype html><html><body>stub</body></html>', 'utf8');
  fs.writeFileSync(secretPath, `OPERATOR_GATE_SECRET=${secret}\n`, 'utf8');

  const { cmd, prefix } = detectPythonCommand();
  const pyProc = spawn(cmd, [
    ...prefix,
    LOCAL_HOST_PY,
    '--html', htmlPath,
    '--port', '0',
    '--secret-file', secretPath,
    '--allow-loopback-rpc',
  ], { cwd: tmpDir, stdio: ['ignore', 'pipe', 'pipe'] });

  let pyStdout = '';
  let pyStderr = '';
  const pyUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`PY_HOST_START_TIMEOUT: ${pyStdout} ${pyStderr}`)), 15000);
    pyProc.stdout.on('data', (chunk) => {
      pyStdout += chunk.toString('utf8');
      const m = pyStdout.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(`http://127.0.0.1:${m[1]}`);
      }
    });
    pyProc.stderr.on('data', (chunk) => { pyStderr += chunk.toString('utf8'); });
    pyProc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`PY_HOST_EXITED_${code}: ${pyStdout} ${pyStderr}`));
    });
  });

  try {
    // Login via POST /login (form-urlencoded, 303 + Set-Cookie), then GET /local-api/status for csrf_token
    const loginRes = await fetch(`${pyUrl}/login`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: pyUrl },
      body: `secret=${encodeURIComponent(secret)}`,
    });
    assert.equal(loginRes.status, 303);
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(cookie);
    const stRes = await fetch(`${pyUrl}/local-api/status`, {
      method: 'GET',
      headers: { Cookie: cookie },
    });
    assert.equal(stRes.status, 200);
    const loginJson = await stRes.json();
    assert.ok(loginJson.csrf_token);

    const proxyRes = await fetch(`${pyUrl}/local-api/public-rpc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: pyUrl,
        Cookie: cookie,
        'X-TD613-Local-CSRF': loginJson.csrf_token,
      },
      body: JSON.stringify({
        url: upstreamUrl,
        method: 'POST',
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_chainId', params: [] }),
        headers: {
          'X-Flashbots-Signature': flashbotsSig,
          'Grpc-Metadata-macaroon': macaroonVal,
          'X-Api-Key': apiKeyVal,
          Authorization: authVal,
          'X-Evil-Header': 'should-be-dropped',
          Cookie: 'evil=1',
          'X-Flashbots-Signature-Evil': 'ignored',
        },
      }),
    });
    assert.equal(proxyRes.status, 200);
    assert.equal(captured.length, 1);
    assert.equal(captured[0].headers['x-flashbots-signature'], flashbotsSig);
    assert.equal(captured[0].headers['grpc-metadata-macaroon'], macaroonVal);
    assert.equal(captured[0].headers['x-api-key'], apiKeyVal);
    assert.equal(captured[0].headers['authorization'], authVal);
    assert.equal(captured[0].headers['x-evil-header'], undefined);
    assert.equal(captured[0].headers['cookie'], undefined);

    // Ensure CRLF injection value is ignored
    const crlfRes = await fetch(`${pyUrl}/local-api/public-rpc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: pyUrl,
        Cookie: cookie,
        'X-TD613-Local-CSRF': loginJson.csrf_token,
      },
      body: JSON.stringify({
        url: upstreamUrl,
        method: 'POST',
        body: '{}',
        headers: { 'X-Api-Key': 'bad\r\nX-Injected: 1' },
      }),
    });
    assert.equal(crlfRes.status, 200);
    assert.equal(captured.length, 2);
    assert.equal(captured[1].headers['x-api-key'], undefined);
    assert.equal(captured[1].headers['x-injected'], undefined);

    // Zero secret echo in Python stdout/stderr
    for (const s of [flashbotsSig, macaroonVal, apiKeyVal, authVal]) {
      assert.equal(pyStdout.includes(s), false);
      assert.equal(pyStderr.includes(s), false);
    }
  } finally {
    const exited = new Promise((resolve) => {
      if (pyProc.exitCode !== null) return resolve();
      pyProc.once('exit', resolve);
      setTimeout(resolve, 1500);
    });
    pyProc.kill();
    await exited;
    try { fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }); } catch {}
  }

  // 2. Test Mode 3 NODE_OS_DAEMON bridge parity
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: secret,
    allowLoopbackRpc: true,
    allowPrivateRpc: false,
  });
  try {
    const bUrl = `http://127.0.0.1:${bridge.port}`;
    const loginRes = await fetch(`${bUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: bUrl },
      body: JSON.stringify({ operator_secret: secret }),
    });
    assert.equal(loginRes.status, 200);
    const loginJson = await loginRes.json();
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];

    const proxyRes = await fetch(`${bUrl}/local-api/public-rpc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: bUrl,
        Cookie: cookie,
        'X-TD613-Local-CSRF': loginJson.csrf_token,
      },
      body: JSON.stringify({
        url: upstreamUrl,
        method: 'POST',
        body: '{}',
        headers: {
          'X-Flashbots-Signature': flashbotsSig,
          'Grpc-Metadata-macaroon': macaroonVal,
          'X-Evil-Header': 'dropped',
        },
      }),
    });
    assert.equal(proxyRes.status, 200);
    assert.equal(captured.length, 3);
    assert.equal(captured[2].headers['x-flashbots-signature'], flashbotsSig);
    assert.equal(captured[2].headers['grpc-metadata-macaroon'], macaroonVal);
    assert.equal(captured[2].headers['x-evil-header'], undefined);
  } finally {
    await bridge.close();
  }
  } finally {
    await new Promise((resolve) => upstream.close(resolve));
  }
});

test('RPB-B0-PF-04: Pre-commitment & 2-run blind parity routes + 100% WB-to-backend /local-api/* route parity', async () => {
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });

  const gt = { target_chain: 'sepolia', expected_hits: 2 };
  const domainTag = 'TD613::THOMA::V4.1::RPB-B-0::BLIND_PRECOMMITMENT';
  const digest = sha256Hex(`${domainTag}::${canonicalJson(gt)}`);

  const validPre = await eng.handle('POST', '/local-api/flight/verify-precommitment', {
    bundle: {
      challenge_4_isolated: true,
      specimen_class: 'NON_SYNTHETIC_DISPOSABLE_TEST_WALLET',
      custodians: ['omalley', 'evelyn'],
      operator: 'tauric.diana.613',
      sealed_at_utc: '2026-12-29T08:00:00.000Z',
      flight_started_at_utc: '2026-12-29T09:00:00.000Z',
      ground_truth_envelope_sha256: digest,
      revealed_ground_truth: gt,
    },
  });
  assert.equal(validPre.status, 200);
  assert.equal(validPre.json.data.passed, true);
  assert.equal(validPre.json.data.reveal_verified, true);

  const badPre = await eng.handle('POST', '/local-api/flight/verify-precommitment', {
    bundle: {
      challenge_4_isolated: true,
      specimen_class: 'NON_SYNTHETIC_DISPOSABLE_TEST_WALLET',
      custodians: ['omalley'],
      operator: 'omalley',
      sealed_at_utc: '2026-12-29T10:00:00.000Z',
      flight_started_at_utc: '2026-12-29T09:00:00.000Z',
      ground_truth_envelope_sha256: digest,
    },
  });
  assert.equal(badPre.json.data.passed, false);
  assert.ok(badPre.json.data.violations.includes('CIRCULAR_CUSTODIAN_OPERATOR_OVERLAP'));
  assert.ok(badPre.json.data.violations.includes('RETROACTIVE_OR_INVALID_SEAL_CHRONOLOGY'));

  const run1 = { captured_at_utc: '2026-12-29T09:01:00.000Z', pinned_block_or_slot: 100, active_addresses: ['0x2', '0x1'], balances: { a: '10' }, allowances: {} };
  const run2 = { captured_at_utc: '2026-12-29T09:02:00.000Z', pinned_block_or_slot: 100, active_addresses: ['0x1', '0x2'], balances: { a: '10' }, allowances: {} };
  const parityOk = await eng.handle('POST', '/local-api/flight/verify-two-run-parity', {
    run1,
    run2,
    first_mutation_utc: '2026-12-29T09:05:00.000Z',
  });
  assert.equal(parityOk.json.data.passed, true);
  assert.equal(parityOk.json.data.parity_matched, true);

  const parityDiv = await eng.handle('POST', '/local-api/flight/verify-two-run-parity', {
    run1,
    run2: { ...run2, balances: { a: '11' } },
    first_mutation_utc: '2026-12-29T09:00:30.000Z',
  });
  assert.equal(parityDiv.json.data.passed, false);
  assert.ok(parityDiv.json.data.violations.includes('TWO_RUN_SNAPSHOT_SHA256_DIVERGENCE'));
  assert.ok(parityDiv.json.data.violations.includes('RECOVERY_RUN_CAPTURED_AFTER_STATE_MUTATION_OR_REVERSED'));

  // Assert 100% parity: every /local-api/* route called by live-operator-workbench.js exists in BOTH standalone-engine.js AND operator-localhost-bridge.mjs
  const wbSrc = fs.readFileSync(path.join(REPO_ROOT, 'app', 'wild-field', 'recon-salon', 'live-operator-workbench.js'), 'utf8');
  const stSrc = fs.readFileSync(path.join(REPO_ROOT, 'app', 'wild-field', 'recon-salon', 'standalone', 'standalone-engine.js'), 'utf8');
  const brSrc = fs.readFileSync(path.join(REPO_ROOT, 'native', 'house-secret-boundary', 'operator-localhost-bridge.mjs'), 'utf8');

  const wbRoutes = new Set([...wbSrc.matchAll(/localApi\([^,]+,\s*['"][A-Z]+['"],\s*['"](\/local-api\/[^'"]+)['"]/g)].map((m) => m[1]));
  assert.ok(wbRoutes.size >= 58, `Expected >= 58 WB routes after PF-04 wiring, got ${wbRoutes.size}`);
  for (const r of wbRoutes) {
    assert.ok(stSrc.includes(`'${r}'`), `Missing in standalone-engine.js: ${r}`);
    assert.ok(brSrc.includes(`'${r}'`), `Missing in operator-localhost-bridge.mjs: ${r}`);
  }
});

test('RPB-B0-PF-07: Hoodi testnet preset added, Holesky preserved deprecated, and bidirectional Esplora failover works in both harvest & UTXO fetch', async () => {
  assert.equal(DEFAULT_RPC_PRESETS.hoodi.chainId, 560048);
  assert.equal(DEFAULT_RPC_PRESETS.hoodi.rpcUrl, 'https://ethereum-hoodi-rpc.publicnode.com');
  assert.equal(DEFAULT_RPC_PRESETS.holesky.chainId, 17000);
  assert.equal(DEFAULT_RPC_PRESETS.holesky.deprecated, true);
  assert.equal(DEFAULT_RPC_PRESETS.holesky.successor, 'hoodi');

  const sampleAddr = 'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu';
  const calls = [];
  const makeMockFetch = (failOrigin) => async (url) => {
    calls.push(url);
    if (url.startsWith(failOrigin)) {
      return { ok: false, status: 429, json: async () => ({}) };
    }
    if (url.endsWith('/utxo')) {
      return { ok: true, status: 200, json: async () => ([{ txid: 'a'.repeat(64), vout: 0, value: 50000, status: { confirmed: true, block_height: 900000 } }]) };
    }
    if (url.endsWith('/fee-estimates')) {
      return { ok: true, status: 200, json: async () => ({ '1': 12, '6': 6, '144': 2 }) };
    }
    if (url.includes('/txs/chain')) {
      return { ok: true, status: 200, json: async () => ([]) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ chain_stats: { funded_txo_sum: 50000, spent_txo_sum: 0, tx_count: 0 }, mempool_stats: { funded_txo_sum: 0, spent_txo_sum: 0, tx_count: 0 } }),
    };
  };

  // Direction 1: mempool.space -> blockstream.info
  const u1 = await fetchBtcUtxosAndFeesLive({ esploraUrl: 'https://mempool.space/api', address: sampleAddr, fetchImpl: makeMockFetch('https://mempool.space/api') });
  assert.equal(u1.esplora_url, 'https://blockstream.info/api');
  assert.equal(u1.utxo_count, 1);

  // Direction 2: blockstream.info -> mempool.space
  const u2 = await fetchBtcUtxosAndFeesLive({ esploraUrl: 'https://blockstream.info/api', address: sampleAddr, fetchImpl: makeMockFetch('https://blockstream.info/api') });
  assert.equal(u2.esplora_url, 'https://mempool.space/api');
  assert.equal(u2.utxo_count, 1);

  // Harvest direction 2: blockstream.info -> mempool.space
  const h2 = await harvestBitcoinAddressesLive({ esploraUrl: 'https://blockstream.info/api', addresses: [sampleAddr], fetchImpl: makeMockFetch('https://blockstream.info/api') });
  assert.equal(h2.rows[0].error, null);
  assert.equal(h2.rows[0].active, true);
  assert.equal(h2.rows[0].balance_sats, '50000');
});
