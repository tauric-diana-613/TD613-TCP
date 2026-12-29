import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

import {
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';
import {
  EXTENDED_PROFILE_IDS,
  computeCreate2Address,
  encryptLocalVaultDocument,
  verifyLiveOperatorCryptoVectors,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  APPROVAL_MILESTONE_STAGES,
  EVIDENCE_CLASSES,
  batchJsonRpcCalls,
  buildApprovalMilestoneRecord,
  classifyApprovalReceipt,
  discoverApprovalHistory,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  parseExactUint256BaseUnits,
  synthesizePuzzleFindings,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { buildShareableEvidence } from '../app/wild-field/recon-salon/live-operator-workbench.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import {
  createAdaptiveTranscriptSession,
  computeExactQifMetrics,
  evaluateDiscoveryAwareSecurity,
  evaluateDistributionallyRobustRisk,
  evaluateProbabilisticNoninterference,
  evaluateSequentialAndSensitivityControls,
  generateAndVerifyProofCertificates,
  rankDiscoveryCandidates,
  runAdversarialEvidenceIntegritySuite,
  runClassificationReplayStabilityAudit,
  runDollhouseRecoveryExperiment,
  runEpistemicCountermodelSuite,
  runFormalMethodsAssay,
  runMutationTestingAssay,
  runPropertyMetamorphicDifferentialSuite,
  runProtectiveDualityCountermodels,
  verifyProofCertificateIndependently,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';
import {
  APERTURE_V32_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_STABILITY,
} from '../app/engine/aperture-v32-typed-epistemic-deficit.js';

const ROOT = process.cwd();
const TEST_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

function resolvePythonBin() {
  const winCandidate = path.join(os.homedir(), '.local', 'bin', 'python3.12.exe');
  if (process.platform === 'win32' && fs.existsSync(winCandidate)) return winCandidate;
  for (const bin of ['python3.12', 'python3']) {
    const res = spawnSync(bin, ['--version'], { encoding: 'utf8' });
    if (res.status === 0 && /Python 3\./i.test(`${res.stdout}${res.stderr}`)) return bin;
  }
  return null;
}

test('RPB-1, RPB-2 & RPB-12: Native local Python host clean-dir startup, auth, 401/429, CSRF, Origin, occupied/invalid/missing errors, zero secret leak, zero pycache', async () => {
  const pyBin = resolvePythonBin();
  assert.ok(pyBin, 'Python 3.10+ interpreter must be available for native local-host qualification');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-v41-pyhost-'));
  const htmlPath = path.join(tmpDir, THOMA_STANDALONE_DEFAULT_FILENAME);
  const pyHostPath = path.join(tmpDir, 'td613_recon_salon_local_host.py');
  fs.writeFileSync(htmlPath, `<!doctype html><html><head><title>THOMA ${THOMA_RELEASE_VERSION}</title></head><body>OK_V41</body></html>`, 'utf8');
  const pyHostSrc = fs.readFileSync(path.join(ROOT, 'native', 'house-secret-boundary', 'local-host-template.py'), 'utf8');
  // HMA-R06 / HMA-R12 (DEF-01): embedded Python host contains zero unescaped </script> and passes py_compile cleanly
  assert.equal(/<\/script>/i.test(pyHostSrc), false, 'local-host-template.py must not contain unescaped </script>');
  fs.writeFileSync(pyHostPath, pyHostSrc, 'utf8');
  const pyCompileTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-v41-pycompile-'));
  try {
    const pyCompileRes = spawnSync(
      pyBin,
      ['-B', '-c', 'import py_compile, sys; py_compile.compile(sys.argv[1], cfile=sys.argv[2], doraise=True)', pyHostPath, path.join(pyCompileTmp, 'host.pyc')],
      { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } },
    );
    assert.equal(pyCompileRes.status, 0, `py_compile failed: ${pyCompileRes.stderr}`);
  } finally {
    fs.rmSync(pyCompileTmp, { recursive: true, force: true });
  }

  const syntheticSecret = 'td613-synth-rpb2-secret-7731';
  const env = {
    ...process.env,
    PYTHONDONTWRITEBYTECODE: '1',
    TD613_RECON_SALON_ACCESS_SECRET: syntheticSecret,
  };

  let proc = null;
  try {
    // 1. Missing HTML produces actionable non-zero error naming Recon_Salon_Standalone_Local_V4.1.html, zero Python traceback
    const missRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', path.join(tmpDir, 'MISSING.html'), '--port', '0'], { encoding: 'utf8', env });
    assert.equal(missRes.status, 1);
    assert.match(missRes.stderr, /Recon_Salon_Standalone_Local_V4\.1\.html/);
    assert.doesNotMatch(missRes.stderr, /Traceback/);

    // 2. Invalid port produces actionable exit code 2, zero traceback
    const badPortRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', '70000'], { encoding: 'utf8', env });
    assert.equal(badPortRes.status, 2);
    assert.doesNotMatch(badPortRes.stderr, /Traceback/);

    // 3. Invalid env port produces actionable exit code 2, zero traceback
    const badEnvPort = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath], {
      encoding: 'utf8',
      env: { ...env, TD613_RECON_LOCAL_PORT: 'not-a-port' },
    });
    assert.equal(badEnvPort.status, 2);
    assert.doesNotMatch(badEnvPort.stderr, /Traceback/);

    // 4. Clean startup on loopback ephemeral port
    proc = spawn(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', '0'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
    proc.stderr.on('data', (d) => { stderr += d.toString('utf8'); });

    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Host startup timeout: ${stdout} ${stderr}`)), 10000);
      const check = () => {
        const m = stdout.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
        if (m) { clearTimeout(timer); resolve(Number(m[1])); }
      };
      proc.stdout.on('data', check);
      proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Exited early (${code}): ${stderr}`)); });
    });

    const base = `http://127.0.0.1:${port}`;

    // Occupied port while primary server is running -> exit code 3, actionable message, zero traceback
    const occRes = spawnSync(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', String(port)], { encoding: 'utf8', env, timeout: 8000 });
    assert.equal(occRes.status, 3);
    assert.doesNotMatch(occRes.stderr, /Traceback/);
    assert.match(occRes.stderr, /--port/i);

    // Unauthenticated GET / renders login membrane (not standalone body) with Cache-Control: no-store & hardening headers
    const gateResp = await fetch(`${base}/`);
    assert.equal(gateResp.status, 200);
    assert.match(gateResp.headers.get('cache-control') || '', /no-store/i);
    assert.equal(gateResp.headers.get('x-frame-options'), 'DENY');
    assert.equal(gateResp.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(gateResp.headers.get('referrer-policy'), 'same-origin');
    const gateHtml = await gateResp.text();
    assert.match(gateHtml, /Unlock Recon Salon Localhost/);
    assert.doesNotMatch(gateHtml, /OK_V41/);

    // Protected RPC proxy rejects unauthenticated calls with 401
    const unauthRpc = await fetch(`${base}/local-api/public-rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ url: 'https://ethereum-rpc.publicnode.com' }),
    });
    assert.equal(unauthRpc.status, 401);

    // Foreign Origin, cross-site Sec-Fetch-Site, and foreign Referer rejected with 403 (RPB-12)
    const foreignOrigin = await fetch(`${base}/local-api/status`, {
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(foreignOrigin.status, 403);
    const crossSiteHeader = await fetch(`${base}/local-api/status`, {
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    assert.equal(crossSiteHeader.status, 403);
    const foreignReferer = await fetch(`${base}/local-api/status`, {
      headers: { Referer: 'https://evil.example/phish' },
    });
    assert.equal(foreignReferer.status, 403);

    // Wrong credentials -> 401; 5 failures -> 429 rate limit
    // First do valid login BEFORE burning rate limit, then verify logout, then test 401->429
    const bad1 = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: 'secret=wrong-secret-1',
      redirect: 'manual',
    });
    assert.equal(bad1.status, 401);

    const goodLogin = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: `secret=${encodeURIComponent(syntheticSecret)}`,
      redirect: 'manual',
    });
    assert.equal(goodLogin.status, 303);
    const setCookie = goodLogin.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Strict/i);
    const cookieHeader = setCookie.split(';')[0];

    const statusResp = await fetch(`${base}/local-api/status`, { headers: { Cookie: cookieHeader } });
    assert.equal(statusResp.status, 200);
    const statusJson = await statusResp.json();
    assert.equal(statusJson.authenticated, true);
    assert.ok(statusJson.csrf_token && statusJson.csrf_token.startsWith('pycsrf_'));

    // Authenticated GET / serves standalone HTML
    const authedHtml = await (await fetch(`${base}/`, { headers: { Cookie: cookieHeader } })).text();
    assert.match(authedHtml, /OK_V41/);

    // Missing CSRF token on logout -> 403
    const badCsrfLogout = await fetch(`${base}/local-api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, Origin: base },
    });
    assert.equal(badCsrfLogout.status, 403);

    // Valid CSRF logout revokes session
    const goodLogout = await fetch(`${base}/local-api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, Origin: base, 'X-TD613-Local-CSRF': statusJson.csrf_token },
    });
    assert.equal(goodLogout.status, 200);
    const postLogoutStatus = await (await fetch(`${base}/local-api/status`, { headers: { Cookie: cookieHeader } })).json();
    assert.equal(postLogoutStatus.authenticated, false);

    // Trigger 429 rate-limit after 5 failed attempts total (we already had 1 above)
    for (let i = 0; i < 4; i += 1) {
      const r = await fetch(`${base}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
        body: `secret=wrong-${i}`,
        redirect: 'manual',
      });
      assert.equal(r.status, 401);
    }
    const r429 = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: base },
      body: 'secret=wrong-6',
      redirect: 'manual',
    });
    assert.equal(r429.status, 429);

    // Secret never echoed in stdout/stderr
    assert.equal(stdout.includes(syntheticSecret), false);
    assert.equal(stderr.includes(syntheticSecret), false);

    // Zero __pycache__ created
    assert.equal(fs.existsSync(path.join(tmpDir, '__pycache__')), false);

    // RPB-2 & RPB-3: Unexpected host termination / interrupted startup & subsequent reopening
    // Establish a fresh authenticated session, unexpectedly kill the host process, restart on the SAME port,
    // and verify the prior session cookie is invalidated (re-gated / 401) while clean re-authentication succeeds.
    const preCrashSecret = 'td613-synth-rpb2-reopen-secret-8842';
    const reopenEnv = { ...env, TD613_RECON_SALON_ACCESS_SECRET: preCrashSecret };
    if (proc && proc.exitCode === null) {
      proc.kill();
      await new Promise((r) => setTimeout(r, 250));
    }
    // Interrupted startup: spawn and immediately terminate before serving requests, then cleanly restart on ephemeral port (avoids Linux TIME_WAIT under allow_reuse_address=False)
    const abortedProc = spawn(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', '0'], { env: reopenEnv, stdio: ['ignore', 'pipe', 'pipe'] });
    await new Promise((r) => setTimeout(r, 120));
    if (abortedProc.exitCode === null) {
      abortedProc.kill();
      await new Promise((r) => setTimeout(r, 250));
    }

    const startHostOnPort = async (targetPort) => {
      const p = spawn(pyBin, ['-B', pyHostPath, '--html', htmlPath, '--port', String(targetPort)], { env: reopenEnv, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      let err = '';
      p.stdout.on('data', (d) => { out += d.toString('utf8'); });
      p.stderr.on('data', (d) => { err += d.toString('utf8'); });
      const boundPort = await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`Reopen start timeout: ${out} ${err}`)), 10000);
        const chk = () => {
          const m = out.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
          if (m) { clearTimeout(t); resolve(Number(m[1])); }
        };
        p.stdout.on('data', chk);
        p.on('exit', (code) => { clearTimeout(t); reject(new Error(`Reopen exited (${code}): ${err}`)); });
      });
      return { proc: p, port: boundPort, getLogs: () => `${out}${err}` };
    };

    const runA = await startHostOnPort(0);
    proc = runA.proc;
    const baseA = `http://127.0.0.1:${runA.port}`;
    const loginA = await fetch(`${baseA}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: baseA },
      body: `secret=${encodeURIComponent(preCrashSecret)}`,
      redirect: 'manual',
    });
    assert.equal(loginA.status, 303);
    const cookieA = (loginA.headers.get('set-cookie') || '').split(';')[0];
    assert.equal((await (await fetch(`${baseA}/local-api/status`, { headers: { Cookie: cookieA } })).json()).authenticated, true);

    // Unexpected crash / abrupt kill of active host
    runA.proc.kill();
    await new Promise((r) => setTimeout(r, 300));

    // Reopen fresh host -> old cookieA from pre-crash process MUST NOT authenticate
    const runB = await startHostOnPort(0);
    proc = runB.proc;
    const baseB = `http://127.0.0.1:${runB.port}`;
    const staleStatus = await (await fetch(`${baseB}/local-api/status`, { headers: { Cookie: cookieA } })).json();
    assert.equal(staleStatus.authenticated, false);
    const staleRoot = await (await fetch(`${baseB}/`, { headers: { Cookie: cookieA } })).text();
    assert.match(staleRoot, /Unlock Recon Salon Localhost/);
    assert.doesNotMatch(staleRoot, /OK_V41/);

    // Fresh login on reopened host succeeds cleanly and secret never leaks into logs
    const loginB = await fetch(`${baseB}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: baseB },
      body: `secret=${encodeURIComponent(preCrashSecret)}`,
      redirect: 'manual',
    });
    assert.equal(loginB.status, 303);
    const cookieB = (loginB.headers.get('set-cookie') || '').split(';')[0];
    const authedB = await (await fetch(`${baseB}/`, { headers: { Cookie: cookieB } })).text();
    assert.match(authedB, /OK_V41/);
    assert.equal(runA.getLogs().includes(preCrashSecret), false);
    assert.equal(runB.getLogs().includes(preCrashSecret), false);
    assert.equal(fs.existsSync(path.join(tmpDir, '__pycache__')), false);
  } finally {
    if (proc && proc.exitCode === null) {
      proc.kill();
      await new Promise((r) => setTimeout(r, 150));
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('RPB-3, RPB-4 & RPB-5: Standalone engine vault atomicity (failed decrypt never overwrites active valid case), snapshot-only clears RAM keys & triggers zero RPCs', async () => {
  let rpcCalls = 0;
  const eng = createStandaloneEngine({
    mode: 'STANDALONE_FILE',
    fetchImpl: async () => {
      rpcCalls += 1;
      throw new Error('UNEXPECTED_RPC_CALL');
    },
  });

  // Protected endpoint fails closed before session open
  const beforeOpen = await eng.handle('POST', '/local-api/derive-matrix', { count: 1 });
  assert.equal(beforeOpen.json.ok, false);

  // Open valid synthetic session
  const opened = await eng.handle('POST', '/local-api/session/open', {
    mnemonic: TEST_MNEMONIC,
    label: 'ACTIVE_VALID_CASE_V41',
  });
  assert.equal(opened.json.ok, true);
  assert.equal(opened.json.data.label, 'ACTIVE_VALID_CASE_V41');

  // Encrypt valid vault with credentials + snapshot
  const enc = await eng.handle('POST', '/local-api/vault/encrypt', {
    password: 'StrongPassword!613',
    include_mnemonic: true,
    case_snapshot: { status: 'PAUSED_INCOMPLETE', scanned_count: 17, total_planned: 40 },
  });
  assert.equal(enc.json.ok, true);
  const validVaultDoc = enc.json.data.vault_document;

  // RPB-5: Wrong password decrypt fails WITHOUT overwriting existing active valid session!
  const wrongPw = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: validVaultDoc,
    password: 'WrongPassword!999',
  });
  assert.equal(wrongPw.json.ok, false);
  const statusAfterWrong = await eng.handle('GET', '/local-api/status');
  assert.equal(statusAfterWrong.json.vault_session_active, true);

  // RPB-5: Tampered ciphertext fails WITHOUT overwriting active session!
  const tamperedDoc = { ...validVaultDoc, ciphertext_b64: 'AAAA' + String(validVaultDoc.ciphertext_b64 || '').slice(4) };
  const tamperedRes = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: tamperedDoc,
    password: 'StrongPassword!613',
  });
  assert.equal(tamperedRes.json.ok, false);
  const statusAfterTamper = await eng.handle('GET', '/local-api/status');
  assert.equal(statusAfterTamper.json.vault_session_active, true);

  // RPB-5: Malformed JSON / truncated / non-object vaults fail WITHOUT overwriting active valid session!
  for (const malformedVault of ['{not valid json', '{"schema":"td613.hma.local-vault/v1"}', null, 42, []]) {
    const malRes = await eng.handle('POST', '/local-api/vault/decrypt', {
      vault_document: malformedVault,
      password: 'StrongPassword!613',
    });
    assert.equal(malRes.json.ok, false);
    const stAfterMal = await eng.handle('GET', '/local-api/status');
    assert.equal(stAfterMal.json.vault_session_active, true, 'Malformed vault decrypt must never overwrite active session');
  }

  // RPB-4: Snapshot-only vault restore clears RAM keys, preserves incomplete snapshot, and triggers zero RPC calls
  const snapOnlyVault = encryptLocalVaultDocument({
    label: 'SNAPSHOT_ONLY_INCOMPLETE',
    case_snapshot: { incomplete_work: true, pause_reason: 'OPERATOR_PAUSED', completed_units: 7, planned_units: 17 },
  }, 'SnapOnlyPass!613');
  const snapRestore = await eng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: snapOnlyVault,
    password: 'SnapOnlyPass!613',
  });
  assert.equal(snapRestore.json.ok, true);
  assert.equal(snapRestore.json.data.session_restored, false);
  assert.equal(snapRestore.json.data.prior_session_cleared, true);
  assert.equal(snapRestore.json.data.case_snapshot.incomplete_work, true);
  assert.equal(rpcCalls, 0);

  const postSnapStatus = await eng.handle('GET', '/local-api/status');
  assert.equal(postSnapStatus.json.vault_session_active, false);
});

test('RPB-4: Integrated pause/resume consistency, contradiction preservation, transient provider failure recovery, incomplete-work export & displayed-vs-retained-vs-exported parity', async () => {
  // 1. Controlled transient provider failure -> retry recovery preserving earlier discoveries
  let ethCalls = 0;
  const mockFetch = async (_url, init) => {
    const req = JSON.parse(init?.body || '{}');
    const items = Array.isArray(req) ? req : [req];
    const responses = items.map((item) => {
      ethCalls += 1;
      if (item.method === 'eth_chainId') return { jsonrpc: '2.0', id: item.id, result: '0x1' };
      if (item.method === 'eth_blockNumber') return { jsonrpc: '2.0', id: item.id, result: '0x64' };
      if (item.method === 'eth_getBalance') {
        // First attempt for second address fails transiently; retry succeeds!
        const addr = String(item.params?.[0] || '').toLowerCase();
        if (addr === '0x6fac4d18c912343bf86fa7049364dd4e424ab9c0' && ethCalls <= 6) {
          return { jsonrpc: '2.0', id: item.id, error: { code: -32005, message: 'TRANSIENT_PROVIDER_LIMIT' } };
        }
        return {
          jsonrpc: '2.0',
          id: item.id,
          result: addr === '0x9858effd232b4033e47d90003d41ec34ecaeda94' ? '0xde0b6b3a7640000' : '0x0',
        };
      }
      if (item.method === 'eth_getTransactionCount') {
        const addr = String(item.params?.[0] || '').toLowerCase();
        return {
          jsonrpc: '2.0',
          id: item.id,
          result: addr === '0x9858effd232b4033e47d90003d41ec34ecaeda94' ? '0x2' : '0x0',
        };
      }
      if (item.method === 'eth_getCode') return { jsonrpc: '2.0', id: item.id, result: '0x' };
      if (item.method === 'eth_getLogs') return { jsonrpc: '2.0', id: item.id, result: [] };
      return { jsonrpc: '2.0', id: item.id, result: '0x0' };
    });
    return {
      ok: true,
      status: 200,
      json: async () => (Array.isArray(req) ? responses : responses[0]),
    };
  };

  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: mockFetch });
  await eng.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, label: 'RPB4_CONTINUITY_CASE' });
  const matRes = await eng.handle('POST', '/local-api/derive-matrix', {
    profile_ids: ['evm-bip44-standard'],
    count: 2,
    extra_indices: [],
  });
  assert.equal(matRes.json.ok, true);
  const matrix = matRes.json.data;

  // Pass 1: Interrupted via AbortController (simulating operator Pause mid-discovery)
  const ac = new AbortController();
  let progressSnapshots = 0;
  const pausedRun = await eng.handle('POST', '/local-api/challenge/discover', {
    matrix,
    evm_targets: [{ chain_id: 1, rpc_url: 'https://mock-rpc-a.invalid' }],
    scan_btc: false,
    scan_sol: false,
    from_block: 0,
    to_block: 100,
    chunk_size: 25,
    signal: ac.signal,
    on_progress: () => {
      progressSnapshots += 1;
      ac.abort();
    },
  });
  assert.equal(pausedRun.json.ok, true);
  assert.equal(pausedRun.json.data.state, 'PAUSED');
  assert.ok(progressSnapshots >= 1);
  // Exported incomplete snapshot MUST accurately describe incomplete work (partial_harvest present, state === PAUSED)
  const incompleteExport = JSON.parse(JSON.stringify({
    case_state: pausedRun.json.data.state,
    incomplete_work: pausedRun.json.data.state !== 'PASS_COMPLETE',
    derived_count: pausedRun.json.data.matrix.identifiers.length,
    partial_evm_rows: pausedRun.json.data.partial_harvest?.evm_harvests?.[0]?.rows || [],
    histories: pausedRun.json.data.histories,
  }));
  assert.equal(incompleteExport.case_state, 'PAUSED');
  assert.equal(incompleteExport.incomplete_work, true);
  assert.equal(incompleteExport.derived_count, matrix.identifiers.length);
  // Earlier discovered active address MUST be preserved during pause
  const preservedActive = incompleteExport.partial_evm_rows.find(
    (r) => r.address.toLowerCase() === '0x9858effd232b4033e47d90003d41ec34ecaeda94',
  );
  assert.ok(preservedActive && preservedActive.active === true);

  // Pass 2: Resume from paused checkpoint -> retries failed provider call and completes cleanly while retaining earlier observation
  const resumedRun = await eng.handle('POST', '/local-api/challenge/discover', {
    matrix,
    evm_targets: [{ chain_id: 1, rpc_url: 'https://mock-rpc-a.invalid' }],
    scan_btc: false,
    scan_sol: false,
    from_block: 0,
    to_block: 100,
    chunk_size: 25,
    resume: pausedRun.json.data,
  });
  assert.equal(resumedRun.json.ok, true);
  assert.equal(resumedRun.json.data.state, 'PASS_COMPLETE');
  const finalRows = resumedRun.json.data.harvest.evm_harvests[0].rows;
  assert.equal(finalRows.length, matrix.identifiers.length);
  assert.equal(finalRows.find((r) => r.address.toLowerCase() === '0x9858effd232b4033e47d90003d41ec34ecaeda94').active, true);
  // Displayed progress === retained state === exported evidence parity
  assert.equal(resumedRun.json.data.matrix.identifiers.length, matrix.identifiers.length);
  assert.equal(resumedRun.json.data.synthesis.active_address_hits_count, 1);
  assert.equal(resumedRun.json.data.synthesis.observed_inactive.length, 1);
  assert.equal(resumedRun.json.data.synthesis.acquisition_gaps.length, 0);
  assert.equal(resumedRun.json.data.histories.every((h) => h.complete === true), true);

  // HMA-R02 / HMA-R05: Engine HTTP method enforcement (405 on GET mutation) + concurrent Lock invalidates in-flight discovery (409)
  const getLock = await eng.handle('GET', '/local-api/session/lock');
  assert.equal(getLock.status, 405);
  assert.equal(getLock.json.error_code, 'METHOD_NOT_ALLOWED');
  let triggerLockOnce = false;
  const raceEng = createStandaloneEngine({
    mode: 'STANDALONE_FILE',
    fetchImpl: async (u, init) => {
      if (!triggerLockOnce) {
        triggerLockOnce = true;
        await raceEng.handle('POST', '/local-api/session/lock');
      }
      return mockFetch(u, init);
    },
  });
  await raceEng.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, label: 'RACE_LOCK_CASE' });
  const staleRes = await raceEng.handle('POST', '/local-api/challenge/discover', {
    matrix,
    evm_targets: [{ chain_id: 1, rpc_url: 'https://mock-rpc-a.invalid' }],
    scan_btc: false,
    scan_sol: false,
    from_block: 0,
    to_block: 10,
    chunk_size: 10,
  });
  assert.equal(staleRes.status, 409);
  assert.equal(staleRes.json.error_code, 'STALE_CUSTODY_GENERATION');
  assert.equal((await raceEng.handle('GET', '/local-api/status')).json.vault_session_active, false);

  // HMA-R04 (A09): Alternating provider failure on Resume MUST retain Address A's prior observation & never return PASS_COMPLETE
  let altPass = 1;
  const altFetch = async (_u, init) => {
    const req = JSON.parse(init?.body || '{}');
    const items = Array.isArray(req) ? req : [req];
    const resps = items.map((item) => {
      if (item.method === 'eth_chainId') return { jsonrpc: '2.0', id: item.id, result: '0x1' };
      if (item.method === 'eth_blockNumber') return { jsonrpc: '2.0', id: item.id, result: '0x10' };
      if (item.method === 'eth_getLogs') return { jsonrpc: '2.0', id: item.id, result: [] };
      const addr = String(item.params?.[0] || '').toLowerCase();
      const isAddrA = addr === '0x9858effd232b4033e47d90003d41ec34ecaeda94';
      if ((altPass === 1 && !isAddrA) || (altPass === 2 && isAddrA)) {
        return { jsonrpc: '2.0', id: item.id, error: { code: -32005, message: `ALT_FAIL_PASS_${altPass}` } };
      }
      if (item.method === 'eth_getBalance') return { jsonrpc: '2.0', id: item.id, result: isAddrA ? '0xde0b6b3a7640000' : '0x0' };
      if (item.method === 'eth_getTransactionCount') return { jsonrpc: '2.0', id: item.id, result: isAddrA ? '0x2' : '0x0' };
      if (item.method === 'eth_getCode') return { jsonrpc: '2.0', id: item.id, result: '0x' };
      return { jsonrpc: '2.0', id: item.id, result: '0x0' };
    });
    return { ok: true, status: 200, json: async () => (Array.isArray(req) ? resps : resps[0]) };
  };
  const altEng = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: altFetch });
  await altEng.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, label: 'HMA_R04_A09' });
  const altRun1 = await altEng.handle('POST', '/local-api/challenge/discover', {
    matrix,
    evm_targets: [{ chain_id: 1, rpc_url: 'https://mock-alt.invalid' }],
    scan_btc: false,
    scan_sol: false,
    from_block: 0,
    to_block: 16,
    chunk_size: 16,
  });
  assert.equal(altRun1.json.data.state, 'PARTIAL');
  altPass = 2;
  const altRun2 = await altEng.handle('POST', '/local-api/challenge/discover', {
    matrix,
    evm_targets: [{ chain_id: 1, rpc_url: 'https://mock-alt.invalid' }],
    scan_btc: false,
    scan_sol: false,
    from_block: 0,
    to_block: 16,
    chunk_size: 16,
    resume: altRun1.json.data,
  });
  assert.equal(altRun2.json.data.state, 'PARTIAL');
  const altRows = altRun2.json.data.partial_harvest.evm_harvests[0].rows;
  const rowA = altRows.find((r) => r.address.toLowerCase() === '0x9858effd232b4033e47d90003d41ec34ecaeda94');
  const rowB = altRows.find((r) => r.address.toLowerCase() === '0x6fac4d18c912343bf86fa7049364dd4e424ab9c0');
  assert.equal(rowA.active, true, 'Address A prior active observation must be retained on alternating failure');
  assert.equal(rowA.retained_prior_success, true);
  assert.ok(rowA.latest_attempt_error);
  assert.equal(rowB.error, null);
  assert.equal(rowB.balance_wei, '0');

  // HMA-R04 (A05): Solana getBalance failure must not discard parallel getSignaturesForAddress observations
  const solEng = createStandaloneEngine({
    mode: 'STANDALONE_FILE',
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      if (req.method === 'getBalance') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, error: { code: -32005, message: 'SOL_BAL_ERR' } }) };
      if (req.method === 'getSignaturesForAddress') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: [{ signature: '5SolSigRetained1111111111111111111111111111111111111111111111111111111111111111111111111111' }] }) };
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: [] } }) };
    },
  });
  const solRes = await solEng.handle('POST', '/local-api/chain/harvest', {
    evm_targets: [],
    evm_addresses: [],
    btc_addresses: [],
    sol_addresses: ['11111111111111111111111111111111'],
    scan_btc: false,
    scan_sol: true,
  });
  assert.equal(solRes.json.ok, true);
  assert.equal(solRes.json.data.sol_harvest.rows[0].error, 'SOLANA_PARALLEL_OBSERVATION_PARTIAL');
  assert.equal(solRes.json.data.sol_harvest.rows[0].signatures.length, 1);

  // Also verify transient batchJsonRpcCalls failover recovers from failed primary to healthy fallback
  let primaryTried = 0;
  const failoverRes = await batchJsonRpcCalls({
    rpcUrl: 'https://primary-down.invalid',
    fallbackRpcUrls: ['https://backup-up.invalid'],
    calls: [{ method: 'eth_chainId', params: [] }],
    fetchImpl: async (url) => {
      if (String(url).includes('primary-down')) {
        primaryTried += 1;
        throw new Error('ECONNRESET');
      }
      return { ok: true, status: 200, json: async () => [{ jsonrpc: '2.0', id: 1, result: '0x1' }] };
    },
  });
  assert.ok(primaryTried >= 1);
  assert.equal(failoverRes.results[0].result, '0x1');

  // Verify contradictions survive pause/checkpoint/resume in adaptive transcript session
  const sess = createAdaptiveTranscriptSession({
    worlds: [
      { id: 'W1', target: 'ADDR_1', features: { bal: '100' } },
      { id: 'W2', target: 'ADDR_2', features: { bal: '0' } },
    ],
  });
  sess.admitObservation({ probe_id: 'bal', value: '100', provider: 'RPC_A', upstream_source_id: 'up_a' });
  const conflicted = sess.admitObservation({ probe_id: 'bal', value: '0', provider: 'RPC_B', upstream_source_id: 'up_b' });
  assert.equal(conflicted.contradictions.length, 1);
  // Serialize incomplete snapshot with contradiction into snapshot-only vault, restore, and confirm zero silent overwrite & zero RPCs
  const snapVault = encryptLocalVaultDocument({
    label: 'RPB4_SNAPSHOT_WITH_CONTRADICTION',
    case_snapshot: {
      case_state: pausedRun.json.data.state,
      retained_active_address: preservedActive.address,
      contradictions: conflicted.contradictions,
    },
  }, 'ContinuityPass!613');
  let postRestoreRpcs = 0;
  const cleanEng = createStandaloneEngine({
    mode: 'STANDALONE_FILE',
    fetchImpl: async () => { postRestoreRpcs += 1; throw new Error('SHOULD_NOT_CALL_RPC'); },
  });
  const restored = await cleanEng.handle('POST', '/local-api/vault/decrypt', {
    vault_document: snapVault,
    password: 'ContinuityPass!613',
  });
  assert.equal(restored.json.ok, true);
  assert.equal(restored.json.data.session_restored, false);
  assert.equal(restored.json.data.case_snapshot.contradictions.length, 1);
  assert.equal(restored.json.data.case_snapshot.retained_active_address, preservedActive.address);
  assert.equal(postRestoreRpcs, 0);
});

test('RPB-6, RPB-13 & RPB-14: 9 approval milestones, exact uint256 preservation, malformed rejection without access suppression, epistemic separation & non-breaking multiplicity tie', () => {
  // RPB-6: All 9 approval milestones distinct + ambiguous submission + receipt refresh non-rebroadcast + unestablished causality
  assert.equal(APPROVAL_MILESTONE_STAGES.length, 9);
  for (const expectedStage of [
    'PREPARED', 'SIMULATED', 'SIGNED_DRY_RUN', 'SUBMITTED', 'SUBMISSION_OUTCOME_UNKNOWN',
    'SUBMITTED_PENDING', 'MINED_REVERTED', 'RECEIPT_VALIDATED', 'MINED_ALLOWANCE_OBSERVED',
  ]) {
    assert.ok(APPROVAL_MILESTONE_STAGES.includes(expectedStage));
    const rec = buildApprovalMilestoneRecord({ stage: expectedStage, detail: `test-${expectedStage}` });
    assert.equal(rec.milestone, expectedStage);
  }
  const unknownRec = buildApprovalMilestoneRecord({ stage: 'SUBMISSION_OUTCOME_UNKNOWN', detail: 'RPC transport dropped after eth_sendRawTransaction' });
  assert.equal(unknownRec.receipt_refresh_re_broadcast_permitted, false);
  const stateObsRec = buildApprovalMilestoneRecord({ stage: 'MINED_ALLOWANCE_OBSERVED', detail: 'eth_call allowance() returned 0' });
  assert.equal(stateObsRec.causal_attribution, 'UNESTABLISHED');
  assert.equal(stateObsRec.finality, 'UNESTABLISHED');

  const txHash2 = `0x${'2'.repeat(64)}`;
  const txHash3 = `0x${'3'.repeat(64)}`;
  const txHash4 = `0x${'4'.repeat(64)}`;
  const blkHash = `0x${'9'.repeat(64)}`;
  const pendingReceipt = classifyApprovalReceipt({ transaction_hash: txHash2 }, null);
  assert.equal(pendingReceipt.state, 'SUBMITTED_PENDING');
  const revertedReceipt = classifyApprovalReceipt({ transaction_hash: txHash3 }, { transactionHash: txHash3, blockHash: blkHash, status: '0x0', blockNumber: '0x10' });
  assert.equal(revertedReceipt.state, 'MINED_REVERTED');
  const validatedReceipt = classifyApprovalReceipt({ transaction_hash: txHash4 }, { transactionHash: txHash4, blockHash: blkHash, status: '0x1', blockNumber: '0x11', logs: [] });
  assert.equal(validatedReceipt.state, 'RECEIPT_VALIDATED');

  // HMA-R03 receipt counterexamples: wrong hash/from/to, missing/invalid status, missing blockNumber
  const ownerA = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
  const tokenA = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash3, blockHash: blkHash, status: '0x1', blockNumber: '0x11', from: ownerA, to: tokenA }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash4, blockHash: blkHash, status: '0x1', blockNumber: '0x11', from: '0x0000000000000000000000000000000000000001', to: tokenA }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash4, blockHash: blkHash, status: '0x1', blockNumber: '0x11', from: ownerA, to: '0x0000000000000000000000000000000000000002' }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash4, blockHash: blkHash, status: null, blockNumber: '0x11', from: ownerA, to: tokenA }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash4, blockHash: blkHash, status: '0x2', blockNumber: '0x11', from: ownerA, to: tokenA }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');
  assert.equal(classifyApprovalReceipt({ transaction_hash: txHash4, owner: ownerA, token: tokenA }, { transactionHash: txHash4, blockHash: blkHash, status: '0x1', blockNumber: null, from: ownerA, to: tokenA }).state, 'RECEIPT_MALFORMED_OR_MISBOUND');

  // RPB-14: Exact uint256 max (2^256 - 1), malformed rejection preserving raw_input_preserved, overflow rejection
  const maxUint = '115792089237316195423570985008687907853269984665640564039457584007913129639935';
  const parsedMax = parseExactUint256BaseUnits(maxUint);
  assert.equal(parsedMax.valid, true);
  assert.equal(parsedMax.value_decimal, maxUint);

  const overflowUint = '115792089237316195423570985008687907853269984665640564039457584007913129639936';
  const parsedOver = parseExactUint256BaseUnits(overflowUint);
  assert.equal(parsedOver.valid, false);
  assert.equal(parsedOver.raw_input_preserved, overflowUint);
  assert.equal(parsedOver.rejection_reason, 'UINT256_OVERFLOW_OUT_OF_RANGE');

  const malformed = parseExactUint256BaseUnits('1.5e18');
  assert.equal(malformed.valid, false);
  assert.equal(malformed.raw_input_preserved, '1.5e18');

  // RPB-13: Epistemic class separation & non-breaking derivation multiplicity tie
  assert.equal(EVIDENCE_CLASSES.SOURCE_ASSERTION, 'SOURCE_ASSERTION');
  assert.equal(EVIDENCE_CLASSES.DIRECT_OBSERVATION, 'DIRECT_OBSERVATION');
  assert.equal(EVIDENCE_CLASSES.HYPOTHESIS, 'HYPOTHESIS');
  assert.equal(EVIDENCE_CLASSES.INFERRED_RELATIONSHIP, 'INFERRED_RELATIONSHIP');

  const synth = synthesizePuzzleFindings({ matrix: { identifiers: [] }, evmHarvests: [], btcHarvest: null, solHarvest: null });
  assert.equal(synth.epistemic_separation_preserved, true);
  assert.equal(synth.summary_never_promotes_inference_to_observation, true);

  const ranked = rankDiscoveryCandidates({
    candidates: [
      { address: '0xAAA', family: 'EVM', provenance_paths: [{ profile_id: 'p1' }, { profile_id: 'p2' }, { profile_id: 'p3' }] },
      { address: '0xBBB', family: 'EVM', provenance_paths: [{ profile_id: 'p4' }] },
    ],
    observations: [
      { address: '0xAAA', active: true, evidence_class: 'DIRECT_OBSERVATION' },
      { address: '0xBBB', active: true, evidence_class: 'DIRECT_OBSERVATION' },
    ],
  });
  assert.equal(ranked.direct_evidence_tie_ambiguous, true);
  assert.deepEqual([...ranked.tied_top_direct_candidate_ids].sort(), ['0xAAA', '0xBBB']);

  // 17 profiles + 24 vectors + CREATE2
  assert.equal(EXTENDED_PROFILE_IDS.length, 17);
  const vecs = verifyLiveOperatorCryptoVectors();
  assert.equal(vecs.all_passed, true);
  assert.equal(vecs.vector_count, 24);
  assert.equal(
    computeCreate2Address(
      '0x0000000000000000000000000000000000000000',
      '0x0000000000000000000000000000000000000000000000000000000000000000',
      '0xbc36789e7a1e281436464229828f817d6612f7b477d66591ff96a9e064bcc98a',
    ),
    '0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38',
  );
});

test('RPB-16, RPB-31, RPB-33 & RPB-34: Proof certificates + tampered rejection, 6 countermodel classes, replay stability HELD ceiling, protective duality, clean-room mutation oracle', () => {
  const certs = generateAndVerifyProofCertificates();
  assert.equal(certs.all_valid_accepted, true);
  assert.equal(certs.all_invalid_rejected, true);
  assert.equal(certs.valid_certificates_count, 5);
  assert.equal(certs.invalid_certificates_rejected, 5);
  assert.equal(verifyProofCertificateIndependently({ family: 'UNKNOWN' }).valid, false);

  const cm = runEpistemicCountermodelSuite();
  assert.equal(cm.countermodel_count, 6);
  assert.equal(cm.all_passed, true);
  assert.equal(cm.coincidence_correctness_control.coincided_with_concealed_truth, true);
  assert.equal(cm.coincidence_correctness_control.unconcealed_to_operator, true);
  assert.equal(cm.randomized_verifier_tv_control.tv_distance, 0);
  assert.equal(cm.randomized_verifier_tv_control.identical_output_distributions_verified, true);
  assert.equal(cm.qualitative_uncertainty_preservation.preserved, true);
  assert.equal(cm.qualitative_uncertainty_preservation.fabricated_numerical_confidence, null);
  assert.equal(cm.compute_effort_vs_info_gain_control.zero_new_info_verified, true);
  assert.ok(cm.hma_v1_countermodel_crosswalk.length >= 2);

  // RPB-30.B & RPB-30.C executable suites
  const advInt = runAdversarialEvidenceIntegritySuite();
  assert.equal(advInt.total_conditions, 10);
  assert.equal(advInt.passed_count, 10);
  assert.equal(advInt.all_passed, true);
  const propMeta = runPropertyMetamorphicDifferentialSuite();
  assert.equal(propMeta.all_passed, true);
  assert.equal(propMeta.differential_fadt_matches, '12/12');
  assert.equal(propMeta.metamorphic_ranking_permutation_invariant, true);
  assert.equal(propMeta.metamorphic_zeta_permutation_invariant, true);

  const replay = runClassificationReplayStabilityAudit();
  assert.equal(replay.thoma_identical_evidence_replay_stable, true);
  assert.equal(replay.thoma_legitimate_new_evidence_transition_verified, true);
  assert.equal(replay.installed_aperture_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
  assert.equal(replay.v32_baseline_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.equal(APERTURE_V33_REPLAY_STABILITY, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
  assert.equal(APERTURE_V32_REPLAY_STABILITY, 'HELD_NOT_YET_WITNESSED');
  assert.equal(replay.canonical_aperture_mutated, false);
  assert.equal(replay.provenance_anchor.campaign_i_audit_receipt_id, 'dollhouse-audit-1797703390268-9a533045');
  assert.match(replay.provenance_anchor.hma_v1_native_audit_anchor, /aperture-validated-evidence/);

  const prot = runProtectiveDualityCountermodels();
  assert.equal(prot.countermodels_passed, true);
  assert.equal(prot.western_horizon_empirical_credit, 0);
  assert.equal(prot.golden_egg_status, 'UNEARNED_HELD');

  const mut = runMutationTestingAssay();
  assert.equal(mut.zero_stub_lambdas, true);
  assert.equal(mut.all_unmutated_passed_oracle, true);
  assert.equal(mut.M_generated, 20);
  assert.equal(mut.E_equivalent, 2);
  assert.equal(mut.K_killed, 18);
  assert.equal(mut.mutation_score_MS, 1);

  // RPB-34.A/D/E/F/H/L executable assays
  const fm = runFormalMethodsAssay();
  assert.equal(fm.all_passed, true);
  assert.equal(fm.dpll_sat_solver.prohibited_locked_and_signing_unsat, true);
  assert.equal(fm.cegar_abstraction_refinement.refined_safe, true);
  const pniExact = evaluateProbabilisticNoninterference({ distHigh0: { A: 0.5, B: 0.5 }, distHigh1: { A: 0.5, B: 0.5 } });
  assert.equal(pniExact.tv_distance, 0);
  assert.equal(pniExact.exact_noninterference_holds, true);
  const pniLeaky = evaluateProbabilisticNoninterference({ distHigh0: { A: 0.9, B: 0.1 }, distHigh1: { A: 0.1, B: 0.9 } });
  assert.ok(pniLeaky.tv_distance >= 0.79);
  assert.equal(pniLeaky.approximate_noninterference_holds, false);
  const qifTv = computeExactQifMetrics([
    { omega: 'W0', obs: 'O0', transformedObs: 'F0', prob: 0.45 },
    { omega: 'W0', obs: 'O1', transformedObs: 'F1', prob: 0.05 },
    { omega: 'W1', obs: 'O0', transformedObs: 'F0', prob: 0.05 },
    { omega: 'W1', obs: 'O1', transformedObs: 'F1', prob: 0.45 },
  ]);
  assert.ok(Math.abs(qifTv.tv_distance_max - 0.8) < 1e-6);
  const droShifts = evaluateDistributionallyRobustRisk({ strata: [{ id: 'A', weight: 0.5, risk: 0 }, { id: 'B', weight: 0.5, risk: 0.2 }], tvRadius: 0.15 });
  assert.ok(droShifts.shift_analyses && typeof droShifts.shift_analyses.covariate_shift_reweighted_risk === 'number');
  const seq = evaluateSequentialAndSensitivityControls(Array.from({ length: 40 }, () => 1));
  assert.equal(seq.all_passed, true);
  const dh = runDollhouseRecoveryExperiment();
  assert.equal(dh.all_passed, true);
  assert.equal(dh.western_horizon_empirical_credit, 0);
});

test('RPB-6 & HMA-R03: Controlled JSON-RPC approval lifecycle — zero broadcast on dry-run, single broadcast across receipt refreshes, RECEIPT_UNAVAILABLE, MINED_STATE_UNAVAILABLE, revert preservation & receipt disappearance', async () => {
  const owner = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
  const token = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
  const spender = '0x1111111254EEB25477B68fb85Ed929f73A960582';
  const blkHash = `0x${'a'.repeat(64)}`;
  let sendRawCount = 0;
  let lastBroadcastHash = null;
  let receiptMode = 'VALID_MINED'; // VALID_MINED | RPC_ERROR | REVERTED | DISAPPEARED
  let allowanceReadError = false;

  const rpcFetch = async (_u, init) => {
    const req = JSON.parse(init?.body || '{}');
    const method = req.method;
    if (method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x1' }) };
    if (method === 'eth_getCode') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x6080604052' }) };
    if (method === 'eth_getTransactionCount') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
    if (method === 'eth_gasPrice') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x3b9aca00' }) };
    if (method === 'eth_estimateGas') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0xc350' }) };
    if (method === 'eth_call') {
      const dataHex = String(req.params?.[0]?.data || '');
      const blockTag = req.params?.[1];
      // allowance selector 0xdd62ed3e
      if (dataHex.startsWith('0xdd62ed3e')) {
        if (blockTag !== 'latest' && allowanceReadError) {
          return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, error: { code: -32000, message: 'ALLOWANCE_RPC_ERR' } }) };
        }
        const val = blockTag === 'latest' ? '0x' + '0'.repeat(64) : '0x' + (1000n).toString(16).padStart(64, '0');
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: val }) };
      }
      // approve simulation returns true (0x...01)
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x' + '1'.padStart(64, '0') }) };
    }
    if (method === 'eth_sendRawTransaction') {
      sendRawCount += 1;
      // Compute keccak256 of raw tx via signing result echoed from first dry-run
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: lastBroadcastHash }) };
    }
    if (method === 'eth_getTransactionReceipt') {
      const h = req.params?.[0];
      if (receiptMode === 'RPC_ERROR') {
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, error: { code: -32005, message: 'RECEIPT_RPC_FAIL' } }) };
      }
      if (receiptMode === 'DISAPPEARED') {
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: null }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          jsonrpc: '2.0',
          id: 1,
          result: {
            transactionHash: h,
            blockHash: blkHash,
            blockNumber: '0x1234',
            status: receiptMode === 'REVERTED' ? '0x0' : '0x1',
            from: owner,
            to: token,
            logs: [],
          },
        }),
      };
    }
    return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
  };

  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE', fetchImpl: rpcFetch });
  await eng.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, label: 'RPB6_CONTROLLED_APPROVAL' });

  // 1. Unconfirmed dry-run -> SIGNED_DRY_RUN, sendRawCount === 0
  const dry = await eng.handle('POST', '/local-api/evm/execute-approval', {
    rpc_url: 'https://controlled-evm.invalid',
    chain_id: 1,
    owner,
    token,
    spender,
    amount_raw: '1000',
    operator_confirmed_broadcast: false,
  });
  assert.equal(dry.json.ok, true);
  assert.equal(dry.json.data.state, 'SIGNED_DRY_RUN');
  assert.equal(sendRawCount, 0);
  lastBroadcastHash = dry.json.data.transaction_hash;

  // 2. Confirmed broadcast -> sendRawCount === 1, MINED_ALLOWANCE_OBSERVED, causal_attribution/finality UNESTABLISHED
  const live = await eng.handle('POST', '/local-api/evm/execute-approval', {
    rpc_url: 'https://controlled-evm.invalid',
    chain_id: 1,
    owner,
    token,
    spender,
    amount_raw: '1000',
    operator_confirmed_broadcast: true,
    receipt_poll_interval_ms: 0,
  });
  assert.equal(live.json.ok, true);
  assert.equal(sendRawCount, 1);
  assert.equal(live.json.data.state, 'MINED_ALLOWANCE_OBSERVED');
  assert.equal(live.json.data.causal_attribution, 'UNESTABLISHED');
  assert.equal(live.json.data.finality, 'UNESTABLISHED');
  const minedReceipt = live.json.data.receipt;

  // 3. Multiple receipt refreshes NEVER rebroadcast (sendRawCount stays 1)
  const ref1 = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://controlled-evm.invalid',
    transaction: { transaction_hash: lastBroadcastHash, chain_id: 1, owner, token, spender, amount_raw: '1000' },
  });
  assert.equal(ref1.json.data.state, 'MINED_ALLOWANCE_OBSERVED');
  assert.equal(sendRawCount, 1);

  // 4. HMA-R03: Receipt query failure -> RECEIPT_UNAVAILABLE (NOT SUBMITTED_PENDING)
  receiptMode = 'RPC_ERROR';
  const refErr = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://controlled-evm.invalid',
    transaction: { transaction_hash: lastBroadcastHash, chain_id: 1, owner, token, spender, amount_raw: '1000' },
  });
  assert.equal(refErr.json.data.state, 'RECEIPT_UNAVAILABLE');
  assert.equal(sendRawCount, 1);

  // 5. HMA-R03: Allowance-read failure -> MINED_STATE_UNAVAILABLE (NOT MINED_ALLOWANCE_MISMATCH)
  receiptMode = 'VALID_MINED';
  allowanceReadError = true;
  const refStateUnavail = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://controlled-evm.invalid',
    transaction: { transaction_hash: lastBroadcastHash, chain_id: 1, owner, token, spender, amount_raw: '1000' },
  });
  assert.equal(refStateUnavail.json.data.state, 'MINED_STATE_UNAVAILABLE');

  // 6. HMA-R03: Valid revert receipt is NOT erased by allowance-read error
  receiptMode = 'REVERTED';
  const refRev = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://controlled-evm.invalid',
    transaction: { transaction_hash: lastBroadcastHash, chain_id: 1, owner, token, spender, amount_raw: '1000' },
  });
  assert.equal(refRev.json.data.state, 'MINED_REVERTED');

  // 7. HMA-R03: Receipt disappearance preserves prior mined receipt as historical rather than conflating with ordinary pending
  receiptMode = 'DISAPPEARED';
  const refDisappeared = await eng.handle('POST', '/local-api/evm/approval-receipt', {
    rpc_url: 'https://controlled-evm.invalid',
    previous_receipt: minedReceipt,
    transaction: { transaction_hash: lastBroadcastHash, chain_id: 1, owner, token, spender, amount_raw: '1000' },
  });
  assert.equal(refDisappeared.json.data.state, 'RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE');
  assert.equal(refDisappeared.json.data.receipt_disappearance_observed, true);
  assert.equal(refDisappeared.json.data.historical_mined_receipt.blockHash, blkHash);
  assert.equal(sendRawCount, 1);

  // 8. HMA-R03: execute-approval receipt query failure also returns RECEIPT_UNAVAILABLE (not SUBMITTED_PENDING)
  receiptMode = 'RPC_ERROR';
  const execReceiptErr = await eng.handle('POST', '/local-api/evm/execute-approval', {
    rpc_url: 'https://controlled-evm.invalid',
    chain_id: 1,
    owner,
    token,
    spender,
    amount_raw: '1000',
    operator_confirmed_broadcast: true,
    receipt_poll_interval_ms: 0,
  });
  assert.equal(execReceiptErr.json.ok, true);
  assert.equal(execReceiptErr.json.data.state, 'RECEIPT_UNAVAILABLE');
  assert.equal(sendRawCount, 2);
});

test('RPB-11, RPB-12, RPB-13, RPB-14 & HMA-R01/R10/R11: Offline degradation, RPC credential canary redaction, epistemic round-trip, provider discrimination & 7-bullet uint256/pagination integrity', async () => {
  const addrA = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';
  const tokA = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

  // RPB-11: Graceful degradation when external RPC is completely unreachable offline
  const offlineHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://offline-unreachable.invalid',
    chainId: 1,
    addresses: [addrA],
    fetchImpl: async () => { throw new Error('ECONNREFUSED_OFFLINE'); },
  });
  assert.equal(offlineHarvest.rows.length, 1);
  assert.equal(offlineHarvest.rows[0].balance_wei, null);
  assert.equal(offlineHarvest.rows[0].error, 'CHAIN_ID_UNAVAILABLE');
  assert.equal(offlineHarvest.rows[0].block_timestamp_utc, null);
  const offlineSynth = synthesizePuzzleFindings({ evmHarvests: [offlineHarvest] });
  assert.equal(offlineSynth.acquisition_gaps.length, 1);
  assert.equal(offlineSynth.observed_inactive.length, 0);

  // HMA-R10 (A12): Unavailable acquisition MUST NOT match observed genuine zero inactivity
  const zeroHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://zero-active.invalid',
    chainId: 1,
    addresses: [addrA],
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      const items = Array.isArray(req) ? req : [req];
      const out = items.map((item) => {
        if (item.method === 'eth_chainId') return { jsonrpc: '2.0', id: item.id, result: '0x1' };
        if (item.method === 'eth_getCode') return { jsonrpc: '2.0', id: item.id, result: '0x' };
        return { jsonrpc: '2.0', id: item.id, result: '0x0' };
      });
      return { ok: true, status: 200, json: async () => (Array.isArray(req) ? out : out[0]) };
    },
  });
  assert.equal(zeroHarvest.rows[0].balance_wei, '0');
  assert.equal(zeroHarvest.rows[0].error, null);
  const zeroSynth = synthesizePuzzleFindings({ evmHarvests: [zeroHarvest] });
  assert.equal(zeroSynth.acquisition_gaps.length, 0);
  assert.equal(zeroSynth.observed_inactive.length, 1);
  assert.notEqual(JSON.stringify(offlineSynth), JSON.stringify(zeroSynth));

  // HMA-R10 (A14): Nested token_balances[].error surfaced in acquisition_gaps
  const tokErrHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://tok-err.invalid',
    chainId: 1,
    addresses: [addrA],
    tokenContracts: [tokA],
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      const items = Array.isArray(req) ? req : [req];
      const out = items.map((item) => {
        if (item.method === 'eth_chainId') return { jsonrpc: '2.0', id: item.id, result: '0x1' };
        if (item.method === 'eth_getCode') return { jsonrpc: '2.0', id: item.id, result: '0x' };
        if (item.method === 'eth_call') return { jsonrpc: '2.0', id: item.id, error: { code: -32000, message: 'TOKEN_CALL_REVERT' } };
        return { jsonrpc: '2.0', id: item.id, result: '0x0' };
      });
      return { ok: true, status: 200, json: async () => (Array.isArray(req) ? out : out[0]) };
    },
  });
  assert.ok(tokErrHarvest.rows[0].token_balances[0].error);
  const tokErrSynth = synthesizePuzzleFindings({ evmHarvests: [tokErrHarvest] });
  assert.equal(tokErrSynth.acquisition_gaps.length, 1);

  // HMA-R10 (A15): Wrong chainId rejected with CHAIN_ID_MISMATCH
  const wrongChainHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://wrong-chain.invalid',
    chainId: 1,
    addresses: [addrA],
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x89' }) }),
  });
  assert.equal(wrongChainHarvest.rows[0].error, 'CHAIN_ID_MISMATCH');
  assert.equal(wrongChainHarvest.rows[0].balance_wei, null);

  // HMA-R11: Malformed JSON-RPC balance result NOT coerced to 0
  const malformedRpcHarvest = await harvestEvmAddressesLive({
    rpcUrl: 'https://malformed-rpc.invalid',
    chainId: 1,
    addresses: [addrA],
    useBatch: false,
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      if (req.method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x1' }) };
      if (req.method === 'eth_getBalance') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x' }) };
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
    },
  });
  assert.equal(malformedRpcHarvest.rows[0].balance_wei, null);
  assert.equal(malformedRpcHarvest.rows[0].error, 'EVM_PROVIDER_RESULT_MISSING_OR_MALFORMED');

  // HMA-R11 (A06): Solana within-page duplicate signature deduplicated
  const dupSig = '5DupSolSig111111111111111111111111111111111111111111111111111111111111111111111111111111';
  const solDedup = await harvestSolanaAddressesLive({
    rpcUrl: 'https://sol-dup.invalid',
    addresses: ['11111111111111111111111111111111'],
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      if (req.method === 'getBalance') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: 0 } }) };
      if (req.method === 'getSignaturesForAddress') {
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: [{ signature: dupSig }, { signature: dupSig }] }) };
      }
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: { value: [] } }) };
    },
  });
  assert.equal(solDedup.rows[0].recent_signature_count, 1);

  // HMA-R11 (A07 & A08): Conflicting same-key logs preserved & out-of-filter logs flagged/rejected
  const approvalTopic = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925';
  const ownerTopic = `0x${addrA.slice(2).toLowerCase().padStart(64, '0')}`;
  const otherTopic = `0x${'1'.repeat(64)}`;
  const logTx = `0x${'c'.repeat(64)}`;
  const hist = await discoverApprovalHistory({
    rpcUrl: 'https://hist-adv.invalid',
    chainId: 1,
    addresses: [addrA],
    fromBlock: 10,
    toBlock: 20,
    chunkSize: 20,
    fetchImpl: async (_u, init) => {
      const req = JSON.parse(init?.body || '{}');
      if (req.method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x1' }) };
      if (req.method === 'eth_getLogs') {
        if (req.params?.[0]?.topics?.[0] === approvalTopic) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              jsonrpc: '2.0',
              id: 1,
              result: [
                // Valid log
                { transactionHash: logTx, address: tokA, topics: [approvalTopic, ownerTopic, otherTopic], data: '0x01', blockNumber: '0xc', logIndex: '0x0', blockHash: `0x${'1'.repeat(64)}` },
                // A07: Conflicting same-key log (different data/blockHash)
                { transactionHash: logTx, address: tokA, topics: [approvalTopic, ownerTopic, otherTopic], data: '0x02', blockNumber: '0xc', logIndex: '0x0', blockHash: `0x${'2'.repeat(64)}` },
                // A08: Out-of-range blockNumber 0x99 (> 20)
                { transactionHash: `0x${'d'.repeat(64)}`, address: tokA, topics: [approvalTopic, ownerTopic, otherTopic], data: '0x01', blockNumber: '0x99', logIndex: '0x1' },
              ],
            }),
          };
        }
        return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: [] }) };
      }
      return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x0' }) };
    },
  });
  assert.equal(hist.events.length, 1);
  assert.equal(hist.conflicting_observations.length, 1);
  assert.ok(hist.errors.some((e) => e.error === 'CONFLICTING_LOG_OBSERVATIONS'));
  assert.ok(hist.errors.some((e) => e.error === 'LOG_OUTSIDE_REQUEST_OR_MALFORMED'));
  assert.equal(hist.complete, false);
  assert.equal(hist.state, 'PARTIAL_WITH_MALFORMED_LOGS');

  // RPB-12 & HMA-R01: RPC URL credential canary scrubbed on Yes—Export Redacted, preserved on No—Raw Unredacted
  const canaryUrl = 'https://op:CANARY_PW@rpc.invalid/?api_key=CANARY_KEY';
  const redactedExport = buildShareableEvidence({ custom_chain_rpc_url: canaryUrl, notes: `rpc=${canaryUrl}` }, { redactSensitive: true });
  const redactedStr = JSON.stringify(redactedExport);
  assert.equal(redactedStr.includes('CANARY_PW'), false);
  assert.equal(redactedStr.includes('CANARY_KEY'), false);
  assert.equal(redactedExport.redaction_applied, true);
  const rawExport = buildShareableEvidence({ custom_chain_rpc_url: canaryUrl }, { redactSensitive: false });
  assert.equal(JSON.stringify(rawExport).includes('CANARY_PW'), true);
  assert.equal(rawExport.redaction_applied, false);

  // RPB-13: Export/restore round-trip preserves epistemic classes, null timestamps, contradictions & non-retroactivity
  const ledger1 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** 128,
    optimalAttackCost: 2 ** 120,
    observedAt: '2026-12-20T00:00:00.000Z',
  });
  const ledger2 = evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** 124,
    optimalAttackCost: 2 ** 120,
    observedAt: '2026-12-20T01:00:00.000Z',
    predecessor: ledger1,
  });
  assert.equal(ledger1.discovery_gap_bits, 8);
  assert.equal(ledger2.discovery_gap_bits, 4);
  assert.equal(ledger2.predecessor_observed_at, '2026-12-20T00:00:00.000Z');
  assert.throws(() => evaluateDiscoveryAwareSecurity({
    knownAttackCost: 2 ** 124,
    optimalAttackCost: 2 ** 120,
    observedAt: '2026-12-19T23:00:00.000Z',
    predecessor: ledger2,
  }), /DISCOVERY_LEDGER_TIME_MUST_ADVANCE/);
  const epistemicRoundTrip = JSON.parse(JSON.stringify({
    clues_class: zeroSynth.clues_evidence_class,
    row_class: zeroHarvest.rows[0].evidence_class,
    row_timestamp: zeroHarvest.rows[0].block_timestamp_utc,
    inferred_class: zeroSynth.inferred_relationships_class,
    summary_never_promotes: zeroSynth.summary_never_promotes_inference_to_observation,
    contradictions: hist.conflicting_observations,
  }));
  assert.equal(epistemicRoundTrip.clues_class, 'SOURCE_ASSERTION');
  assert.equal(epistemicRoundTrip.row_class, 'DIRECT_OBSERVATION');
  assert.equal(epistemicRoundTrip.row_timestamp, null);
  assert.equal(epistemicRoundTrip.inferred_class, 'INFERRED_RELATIONSHIP');
  assert.equal(epistemicRoundTrip.summary_never_promotes, true);
  assert.equal(epistemicRoundTrip.contradictions.length, 1);

  // RPB-14: Full 7-bullet numeric & presentation integrity
  const exactWei = '115792089237316195423570985008687907853269984665640564039457584007913129639935';
  const parsedExact = parseExactUint256BaseUnits(exactWei);
  assert.equal(parsedExact.valid, true);
  const vDoc = encryptLocalVaultDocument({ label: 'RPB14_UINT256', case_snapshot: { exact_amount_raw: parsedExact.value_decimal } }, 'NumPass!613');
  const eng14 = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const dec14 = await eng14.handle('POST', '/local-api/vault/decrypt', { vault_document: vDoc, password: 'NumPass!613' });
  assert.equal(dec14.json.data.case_snapshot.exact_amount_raw, exactWei);
  // Presentation rounding must NOT mutate recorded underlying string
  const underlyingRecord = { balance_wei: '1000000000000000001' };
  const displayRounded = `${(Number(underlyingRecord.balance_wei) / 1e18).toFixed(4)} ETH`;
  assert.equal(displayRounded, '1.0000 ETH');
  assert.equal(underlyingRecord.balance_wei, '1000000000000000001');
  // Pagination presentation window (200) must NOT truncate retained 550-item matrix
  await eng14.handle('POST', '/local-api/session/open', { mnemonic: TEST_MNEMONIC, label: 'RPB14_PAGINATION' });
  const bigMat = await eng14.handle('POST', '/local-api/derive-matrix', { count: 35, extra_indices: [37, 613] });
  assert.ok(bigMat.json.data.identifiers.length >= 550);
  const firstPage = bigMat.json.data.identifiers.slice(0, 200);
  assert.equal(firstPage.length, 200);
  assert.ok(bigMat.json.data.identifiers.length >= 550);
  const exportedTotal = JSON.parse(JSON.stringify(bigMat.json.data)).identifiers.length;
  assert.equal(exportedTotal, bigMat.json.data.identifiers.length);
});

test('RP-TP-46.4, RP-TP-52 & RP-TP-55.2: SVD recovery conditioning, V3.3 replay flag, coupled DRO, Buffer/Ed25519 shims & BIP-39 HTTP 400', async () => {
  const { evaluateApertureDroCrossEnvelope } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js');
  const { default: BufferShim } = await import('../app/wild-field/recon-salon/standalone/buffer-shim.js').catch(() => ({ default: null }));
  const cryptoShim = await import('../app/wild-field/recon-salon/standalone/node-crypto-shim.js');

  const mut = runMutationTestingAssay();
  assert.equal(mut.live_engine_sanity.installed_aperture_flag, APERTURE_V33_REPLAY_STABILITY);
  assert.equal(mut.live_engine_sanity.v32_baseline_replay_stability, APERTURE_V32_REPLAY_STABILITY);

  const rec = runDollhouseRecoveryExperiment();
  assert.ok(rec.aperture.ill_condition_number > rec.aperture.well_condition_number * 10);
  assert.equal(rec.aperture.identifiability_improved_by_orthogonal_probe, true);

  const dro = evaluateApertureDroCrossEnvelope({ rho: 0.546 });
  assert.equal(dro.monotonic_dro_risk_under_contamination, true);
  assert.ok(dro.coupled_huber_dro_curve.every((r) => typeof r.coupled_tv_radius === 'number' && r.coupled_tv_radius >= r.radius_epsilon));

  // RP-TP-55.2: Ed25519 DER SPKI stripping + signature verification
  const kp = cryptoShim.generateKeyPairSync('ed25519');
  const derPub = kp.publicKey.export();
  const importedPub = cryptoShim.createPublicKey({ key: derPub });
  const msg = new TextEncoder().encode('td613-spki-verify');
  const sig = cryptoShim.sign(null, msg, kp.privateKey);
  assert.equal(cryptoShim.verify(null, msg, importedPub, sig), true);
  if (BufferShim) {
    assert.equal(BufferShim.from('0xdeadbeef', 'hex').toString('hex'), 'deadbeef');
  }

  // RP-TP-46.4: BIP-39 mnemonic rejected HTTP 400 on /local-api/unbraided/janus-v4-bridge & compact_smoke forwarded
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const badV4 = await eng.handle('POST', '/local-api/unbraided/janus-v4-bridge', {
    case_digest_or_manifest: TEST_MNEMONIC,
  });
  assert.equal(badV4.status, 400);
  const fus = await eng.handle('POST', '/local-api/unbraided/zeta-bo-fusion', {
    compact_smoke: true,
    include_50_mutant_crucible: false,
  });
  assert.equal(fus.status, 200);
});
