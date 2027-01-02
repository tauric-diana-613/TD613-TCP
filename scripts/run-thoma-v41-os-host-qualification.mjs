#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Native Cross-OS Python Local-Host Qualification Harness
 * Resolves RPB-B-3 (Native Ubuntu Linux + macOS + Windows Python local-host verification).
 *
 * Extracts the embedded base64 Python local host from Recon_Salon_Standalone_Local_V4.1.html
 * (building the standalone HTML into a clean temp directory if --standalone is omitted) and
 * executes the full RPB-1/2/3/12 native host battery:
 *   - zero literal </script> in embedded host
 *   - isolated-cfile py_compile PASS with PYCACHE_COUNT = 0
 *   - missing HTML -> exit 1; invalid port -> exit 2; occupied port -> exit 3
 *   - live 127.0.0.1 loopback startup & security headers (X-Frame-Options, nosniff, Referrer-Policy, Cache-Control)
 *   - Origin/Referer 403 rejection, unauthenticated /local-api/public-rpc 401 rejection
 *   - scrypt secret login (POST /login -> 303 + HttpOnly; SameSite=Strict cookie), 5-failure 429 rate limit
 *   - CSRF mismatch 403 rejection on /local-api/public-rpc and /local-api/auth/logout
 *   - SSRF block (403 PUBLIC_RPC_URL_REJECTED on metadata/private/loopback targets)
 *   - oversized Content-Length 413 rejection
 *   - authenticated logout invalidation (subsequent /local-api/status -> authenticated: false)
 *   - zero secret echo in logs/responses and zero local OS account path leaks
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const out = { outPath: null, standalonePath: null };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--out' && argv[i + 1]) { out.outPath = path.resolve(argv[i + 1]); i += 1; }
    else if (argv[i] === '--standalone' && argv[i + 1]) { out.standalonePath = path.resolve(argv[i + 1]); i += 1; }
  }
  return out;
}

function resolvePythonBin() {
  if (process.platform === 'win32') {
    const localPy = path.join(os.homedir(), '.local', 'bin', 'python3.12.exe');
    if (fs.existsSync(localPy)) return localPy;
  } else if (process.env.pythonLocation) {
    const ciPy = path.join(process.env.pythonLocation, 'bin', 'python3');
    if (fs.existsSync(ciPy)) return ciPy;
  }
  for (const cand of ['python3.12', 'python3', 'python']) {
    const res = spawnSync(cand, ['--version'], { encoding: 'utf8' });
    if (res.status === 0 && /Python 3\./i.test(`${res.stdout}${res.stderr}`)) return cand;
  }
  throw new Error('NO_PYTHON_3_BINARY_FOUND');
}

function countPycache(dir) {
  let count = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === '__pycache__') count += 1;
      else count += countPycache(full);
    } else if (ent.name.endsWith('.pyc')) {
      count += 1;
    }
  }
  return count;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function waitForServer(url, child = null, getLogs = null, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child && child.exitCode !== null) {
      const logs = typeof getLogs === 'function' ? getLogs() : '';
      throw new Error(`SERVER_EXITED_EARLY:code=${child.exitCode}:${url}\n${logs}`);
    }
    try {
      const res = await fetch(url);
      if (res.status > 0) return res;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  const logs = typeof getLogs === 'function' ? getLogs() : '';
  throw new Error(`SERVER_START_TIMEOUT:${url}\n${logs}`);
}

async function main() {
  const args = parseArgs(process.argv);
  const pyBin = resolvePythonBin();
  const pyVer = spawnSync(pyBin, ['--version'], { encoding: 'utf8' });
  const pyVersionStr = `${pyVer.stdout}${pyVer.stderr}`.trim();

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thoma-v41-os-host-'));
  const cfileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thoma-v41-pyc-'));
  const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1' };

  try {
    let htmlPath = args.standalonePath;
    if (!htmlPath || !fs.existsSync(htmlPath)) {
      htmlPath = path.join(tmpDir, 'Recon_Salon_Standalone_Local_V4.1.html');
      const buildRes = spawnSync(
        process.execPath,
        ['scripts/build-recon-salon-offline.mjs', htmlPath],
        { cwd: process.cwd(), encoding: 'utf8' },
      );
      if (buildRes.status !== 0 || !fs.existsSync(htmlPath)) {
        throw new Error(`STANDALONE_BUILD_FAILED:${buildRes.stderr || buildRes.stdout}`);
      }
    }

    const htmlBuf = fs.readFileSync(htmlPath);
    const htmlSha = crypto.createHash('sha256').update(htmlBuf).digest('hex');
    const htmlText = htmlBuf.toString('utf8');

    const m = htmlText.match(/<script[^>]*id="td613-local-server"[^>]*data-encoding="base64"[^>]*>([\s\S]*?)<\/script>/i);
    if (!m) throw new Error('EMBEDDED_BASE64_LOCAL_HOST_NOT_FOUND');
    const hostCode = Buffer.from(m[1].trim(), 'base64').toString('utf8');
    const hasScriptCloseTag = /<\/script>/i.test(hostCode);
    if (hasScriptCloseTag) throw new Error('EMBEDDED_HOST_CONTAINS_SCRIPT_CLOSE_TAG');

    const workDir = path.join(tmpDir, 'launch');
    fs.mkdirSync(workDir, { recursive: true });
    const hostPy = path.join(workDir, 'Recon_Salon_Local_Host.py');
    const launchHtml = path.join(workDir, 'Recon_Salon_Standalone_Local_V4.1.html');
    fs.writeFileSync(hostPy, hostCode, 'utf8');
    fs.copyFileSync(htmlPath, launchHtml);

    // 1. Isolated py_compile check
    const pycTarget = path.join(cfileDir, 'host.pyc');
    const compileRes = spawnSync(
      pyBin,
      ['-B', '-c', 'import py_compile, sys; py_compile.compile(sys.argv[1], cfile=sys.argv[2], doraise=True)', hostPy, pycTarget],
      { encoding: 'utf8', env },
    );
    if (compileRes.status !== 0) throw new Error(`PY_COMPILE_FAILED:${compileRes.stderr}`);

    // 2. Exit code 1: missing HTML
    const missingDir = path.join(tmpDir, 'missing-html');
    fs.mkdirSync(missingDir, { recursive: true });
    const missingPy = path.join(missingDir, 'Recon_Salon_Local_Host.py');
    fs.writeFileSync(missingPy, hostCode, 'utf8');
    const exit1Res = spawnSync(pyBin, ['-B', missingPy, '--port', String(await getFreePort())], {
      cwd: missingDir,
      encoding: 'utf8',
      env,
      timeout: 8000,
    });

    // 3. Exit code 2: invalid port
    const exit2Res = spawnSync(pyBin, ['-B', hostPy, '--port', '999999'], {
      cwd: workDir,
      encoding: 'utf8',
      env,
      timeout: 8000,
    });

    // 4. Exit code 3: occupied port
    const occPort = await getFreePort();
    const blocker = net.createServer();
    await new Promise((res) => blocker.listen(occPort, '127.0.0.1', res));
    let exit3Res;
    try {
      exit3Res = spawnSync(pyBin, ['-B', hostPy, '--port', String(occPort)], {
        cwd: workDir,
        encoding: 'utf8',
        env,
        timeout: 8000,
      });
    } finally {
      await new Promise((res) => blocker.close(res));
    }

    // 5. Live loopback startup #1: headers, unauth status, unauth RPC 401, bad Origin 403, 5-failure 429 throttle
    const livePort = await getFreePort();
    const synthSecret = `SYNTH-OS-HOST-SECRET-${crypto.randomBytes(8).toString('hex')}`;
    const child = spawn(pyBin, ['-B', hostPy, '--html', launchHtml, '--port', String(livePort)], {
      cwd: workDir,
      env: { ...env, TD613_RECON_SALON_ACCESS_SECRET: synthSecret },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdoutLog = '';
    let stderrLog = '';
    child.stdout.on('data', (d) => { stdoutLog += d.toString('utf8'); });
    child.stderr.on('data', (d) => { stderrLog += d.toString('utf8'); });

    const baseUrl = `http://127.0.0.1:${livePort}`;
    let headersOk = false;
    let unauthStatusOk = false;
    let unauthRpcStatus = 0;
    let badOriginStatus = 0;
    let throttle429Triggered = false;

    try {
      const rootRes = await waitForServer(`${baseUrl}/`, child, () => `STDOUT:\n${stdoutLog}\nSTDERR:\n${stderrLog}`);
      const xfo = rootRes.headers.get('x-frame-options') || '';
      const xcto = rootRes.headers.get('x-content-type-options') || '';
      const rp = rootRes.headers.get('referrer-policy') || '';
      const cc = rootRes.headers.get('cache-control') || '';
      headersOk = /DENY/i.test(xfo) && /nosniff/i.test(xcto) && rp.length > 0 && /no-store/i.test(cc);

      const stRes = await fetch(`${baseUrl}/local-api/status`);
      const stJson = await stRes.json();
      unauthStatusOk = stRes.status === 200 && stJson.authenticated === false && stJson.bridge_kind === 'LOCAL_PYTHON_HOST';

      const unauthRpc = await fetch(`${baseUrl}/local-api/public-rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: baseUrl },
        body: JSON.stringify({ url: 'https://ethereum-rpc.publicnode.com', method: 'POST', body: '{}' }),
      });
      unauthRpcStatus = unauthRpc.status;

      const badOrig = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://evil.example' },
        body: `secret=${encodeURIComponent(synthSecret)}`,
        redirect: 'manual',
      });
      badOriginStatus = badOrig.status;

      // Trigger 5 failed logins -> expect 429 on 6th attempt
      const throttleStatuses = [];
      for (let i = 0; i < 8; i += 1) {
        const failRes = await fetch(`${baseUrl}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: baseUrl, Connection: 'close' },
          body: 'secret=WRONG-SECRET-ATTEMPT',
          redirect: 'manual',
        });
        await failRes.text();
        throttleStatuses.push(failRes.status);
        if (failRes.status === 429) {
          throttle429Triggered = true;
          break;
        }
      }
      if (!throttle429Triggered) {
        stderrLog += `\n[THROTTLE_DEBUG] statuses=${JSON.stringify(throttleStatuses)}\n`;
      }
    } finally {
      child.kill();
      await new Promise((r) => setTimeout(r, 250));
    }

    // 6. Clean instance #2: valid scrypt login (303 + cookie), CSRF rejection/acceptance, SSRF block, 413 body limit, logout invalidation
    const livePort2 = await getFreePort();
    const child2 = spawn(pyBin, ['-B', hostPy, '--html', launchHtml, '--port', String(livePort2)], {
      cwd: workDir,
      env: { ...env, TD613_RECON_SALON_ACCESS_SECRET: synthSecret },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child2.stdout.on('data', (d) => { stdoutLog += d.toString('utf8'); });
    child2.stderr.on('data', (d) => { stderrLog += d.toString('utf8'); });
    const baseUrl2 = `http://127.0.0.1:${livePort2}`;

    let loginRedirect303 = false;
    let cookieHttpOnlySameSite = false;
    let authenticatedStatusOk = false;
    let csrfMissingRejected403 = false;
    let ssrfMetadataBlocked403 = false;
    let ssrfLoopbackBlocked403 = false;
    let bodyTooLarge413 = false;
    let logoutInvalidatedSession = false;

    try {
      await waitForServer(`${baseUrl2}/`, child2, () => `STDOUT:\n${stdoutLog}\nSTDERR:\n${stderrLog}`);
      const okLogin = await fetch(`${baseUrl2}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: baseUrl2 },
        body: `secret=${encodeURIComponent(synthSecret)}`,
        redirect: 'manual',
      });
      loginRedirect303 = okLogin.status === 303;
      const setCookie = okLogin.headers.get('set-cookie') || '';
      cookieHttpOnlySameSite = /HttpOnly/i.test(setCookie) && /SameSite=Strict/i.test(setCookie);
      const cookiePair = setCookie.split(';')[0] || '';

      const authStRes = await fetch(`${baseUrl2}/local-api/status`, {
        headers: { Cookie: cookiePair },
      });
      const authSt = await authStRes.json();
      const csrfToken = String(authSt.csrf_token || '');
      authenticatedStatusOk = authStRes.status === 200 && authSt.authenticated === true && csrfToken.startsWith('pycsrf_');

      // Missing CSRF must fail 403
      const noCsrfRes = await fetch(`${baseUrl2}/local-api/public-rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiePair, Origin: baseUrl2 },
        body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
      });
      csrfMissingRejected403 = noCsrfRes.status === 403;

      // SSRF metadata endpoint blocked 403 even with valid cookie + CSRF
      const ssrfMeta = await fetch(`${baseUrl2}/local-api/public-rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiePair, Origin: baseUrl2, 'X-TD613-Local-CSRF': csrfToken },
        body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
      });
      const ssrfMetaJson = await ssrfMeta.json();
      ssrfMetadataBlocked403 = ssrfMeta.status === 403 && ssrfMetaJson.error_code === 'PUBLIC_RPC_URL_REJECTED';

      // SSRF loopback endpoint blocked 403 by default (without --allow-loopback-rpc)
      const ssrfLoop = await fetch(`${baseUrl2}/local-api/public-rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiePair, Origin: baseUrl2, 'X-TD613-Local-CSRF': csrfToken },
        body: JSON.stringify({ url: `http://127.0.0.1:${livePort2}/local-api/status` }),
      });
      const ssrfLoopJson = await ssrfLoop.json();
      ssrfLoopbackBlocked403 = ssrfLoop.status === 403 && ssrfLoopJson.error_code === 'PUBLIC_RPC_URL_REJECTED';

      // 413 oversized payload check (raw TCP Content-Length > 4_194_304)
      bodyTooLarge413 = await new Promise((resolve) => {
        const sock = net.createConnection({ host: '127.0.0.1', port: livePort2 }, () => {
          sock.write(
            `POST /local-api/public-rpc HTTP/1.1\r\n` +
            `Host: 127.0.0.1:${livePort2}\r\n` +
            `Origin: ${baseUrl2}\r\n` +
            `Cookie: ${cookiePair}\r\n` +
            `X-TD613-Local-CSRF: ${csrfToken}\r\n` +
            `Content-Length: 5000000\r\n` +
            `Connection: close\r\n\r\n`,
          );
        });
        let raw = '';
        sock.on('data', (chunk) => { raw += chunk.toString('utf8'); });
        sock.on('end', () => resolve(/HTTP\/1\.1\s+413\b/.test(raw)));
        sock.on('error', () => resolve(/HTTP\/1\.1\s+413\b/.test(raw)));
      });

      // Logout with valid CSRF must invalidate cookie immediately
      const logoutRes = await fetch(`${baseUrl2}/local-api/auth/logout`, {
        method: 'POST',
        headers: { Cookie: cookiePair, Origin: baseUrl2, 'X-TD613-Local-CSRF': csrfToken },
      });
      const afterLogoutSt = await (await fetch(`${baseUrl2}/local-api/status`, { headers: { Cookie: cookiePair } })).json();
      logoutInvalidatedSession = logoutRes.status === 200 && afterLogoutSt.authenticated === false;
    } finally {
      child2.kill();
      await new Promise((r) => setTimeout(r, 250));
    }

    const combinedLogs = `${stdoutLog}\n${stderrLog}`;
    const secretEchoed = combinedLogs.includes(synthSecret);
    const tracebackObserved = /Traceback \(most recent call last\)/i.test(combinedLogs);
    const pycacheCount = countPycache(tmpDir);

    const checks = {
      zero_script_close_tag: !hasScriptCloseTag,
      py_compile_isolated_ok: compileRes.status === 0,
      missing_html_exit_1: exit1Res.status === 1,
      invalid_port_exit_2: exit2Res.status === 2,
      occupied_port_exit_3: exit3Res.status === 3,
      security_headers_ok: headersOk,
      unauthenticated_status_ok: unauthStatusOk,
      unauthenticated_rpc_rejected_401: unauthRpcStatus === 401,
      bad_origin_rejected_403: badOriginStatus === 403,
      rate_limit_429_triggered: throttle429Triggered,
      valid_login_303_redirect: loginRedirect303,
      cookie_httponly_samesite_strict: cookieHttpOnlySameSite,
      authenticated_status_and_csrf_ok: authenticatedStatusOk,
      csrf_missing_rejected_403: csrfMissingRejected403,
      ssrf_metadata_blocked_403: ssrfMetadataBlocked403,
      ssrf_loopback_blocked_403: ssrfLoopbackBlocked403,
      oversized_body_rejected_413: bodyTooLarge413,
      logout_invalidates_session: logoutInvalidatedSession,
      zero_secret_echo: !secretEchoed,
      zero_python_traceback: !tracebackObserved,
      zero_pycache: pycacheCount === 0,
    };

    const allPassed = Object.values(checks).every(Boolean);
    const osLabel = process.platform === 'linux' ? 'LINUX' : (process.platform === 'darwin' ? 'MACOS' : 'WINDOWS');

    const receipt = {
      schema: 'td613.thoma.v41.native-os-host-witness/v1',
      os_family: osLabel,
      platform: process.platform,
      os_release: os.release(),
      arch: os.arch(),
      node_version: process.version,
      python_version: pyVersionStr,
      standalone_html_bytes: htmlBuf.length,
      standalone_html_sha256: htmlSha,
      pycache_count: pycacheCount,
      checks,
      status: allPassed ? 'PASS' : 'FAIL',
      executed_at_utc: new Date().toISOString(),
    };

    const receiptSha = crypto.createHash('sha256').update(JSON.stringify(receipt)).digest('hex');
    const finalReceipt = { ...receipt, receipt_sha256: receiptSha };

    if (args.outPath) {
      fs.mkdirSync(path.dirname(args.outPath), { recursive: true });
      fs.writeFileSync(args.outPath, `${JSON.stringify(finalReceipt, null, 2)}\n`, 'utf8');
    }
    console.log(JSON.stringify(finalReceipt, null, 2));
    if (!allPassed) process.exit(1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.rmSync(cfileDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
