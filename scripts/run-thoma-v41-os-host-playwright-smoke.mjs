#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Cross-OS Native Python Host + Playwright Headless Chromium Smoke (RPB-B-18)
 *
 * Extracts the embedded Python local host from `Recon_Salon_Standalone_Local_V4.1.html`,
 * launches it with `python3 -B` (or `python -B` on Windows), and drives headless Chromium through:
 *   1. `/login` with ephemeral synthetic operator secret -> HttpOnly SameSite=Strict cookie
 *   2. Room 5 Observatory console mount & masked secret ingress check (`#chk-mask-mnemonic` checked)
 *   3. Zero-echo `.txt` file-drop mnemonic load (`#live-in-mnemonic-file`) verifying RAM loaded
 *      while `#live-in-mnemonic.value === ''` and zero secret words appear in `document.body.innerText`
 *   4. Tab 3 `#btn-run-zeta-nc-theorems` execution -> verifying `ZETA-BO` + `NC-1..NC-3` badges
 *   5. `context.setOffline(true)` -> zero external network calls
 *   6. Logout invalidation (`#btn-live-logout` -> `/local-api/status` reports `authenticated: false`)
 *   7. Clean subprocess shutdown & `PYCACHE = 0` check.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const SCHEMA = 'td613.thoma.v41.os-host-playwright-smoke/v1';
const SYNTHETIC_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

function parseArgs(argv) {
  const out = { standalone: null, outPath: null };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--standalone' && argv[i + 1]) {
      out.standalone = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--out' && argv[i + 1]) {
      out.outPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return out;
}

function detectPythonExecutable() {
  if (process.platform === 'win32') {
    const localPy = path.join(os.homedir(), '.local', 'bin', 'python3.12.exe');
    if (fs.existsSync(localPy)) return localPy;
  } else if (process.env.pythonLocation) {
    const ciPy = path.join(process.env.pythonLocation, 'bin', 'python3');
    if (fs.existsSync(ciPy)) return ciPy;
  }
  const candidates = process.platform === 'win32'
    ? [
        path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Python', 'Python312', 'python.exe'),
        path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Python', 'Python311', 'python.exe'),
        'python3.12',
        'python3',
        'python',
      ]
    : ['python3.12', 'python3', 'python'];
  for (const bin of candidates) {
    try {
      const r = spawnSync(bin, ['--version'], { encoding: 'utf8', timeout: 5000 });
      if (r.status === 0 && /Python 3\./i.test(`${r.stdout}${r.stderr}`)) return bin;
    } catch {}
  }
  throw new Error('NO_PYTHON3_EXECUTABLE_FOUND');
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

async function waitForServer(url, proc, getLogs, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(`HOST_EXITED_EARLY:${proc.exitCode}:${getLogs().slice(-400)}`);
    }
    try {
      const r = await fetch(url);
      if (r.status >= 200 && r.status < 500) return r;
    } catch {}
    await new Promise((r) => setTimeout(r, 120));
  }
  throw new Error(`HOST_STARTUP_TIMEOUT:${getLogs().slice(-400)}`);
}

function extractEmbeddedPythonHost(htmlText) {
  const m = htmlText.match(/<script[^>]*id=["']td613-local-server["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!m) throw new Error('EMBEDDED_PYTHON_HOST_SCRIPT_NOT_FOUND');
  const raw = m[1].trim();
  const decoded = Buffer.from(raw, 'base64').toString('utf8');
  if (!decoded.includes('def main') && !decoded.includes('HTTPServer')) {
    throw new Error('EXTRACTED_PYTHON_HOST_INVALID');
  }
  return decoded;
}

function countPycache(dir) {
  let cnt = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === '__pycache__') cnt += 1;
      else cnt += countPycache(full);
    } else if (ent.name.endsWith('.pyc')) {
      cnt += 1;
    }
  }
  return cnt;
}

async function waitForListeningUrl(proc, timeoutMs = 20_000) {
  return new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error(`HOST_STARTUP_TIMEOUT:${buf.slice(-400)}`)), timeoutMs);
    const onData = (chunk) => {
      buf += chunk.toString('utf8');
      const m = buf.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(`http://127.0.0.1:${m[1]}`);
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`HOST_EXITED_EARLY:${code}:${buf.slice(-400)}`));
    });
  });
}

async function main() {
  const cli = parseArgs(process.argv);
  if (!cli.standalone || !fs.existsSync(cli.standalone)) {
    throw new Error('MISSING_STANDALONE_HTML_ARG (--standalone <path>)');
  }
  const { chromium } = await import('playwright');
  const pythonBin = detectPythonExecutable();
  const pyVer = spawnSync(pythonBin, ['--version'], { encoding: 'utf8' });
  const pythonVersion = `${pyVer.stdout || ''}${pyVer.stderr || ''}`.trim();

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-pw-host-'));
  const htmlCopy = path.join(tmpDir, 'Recon_Salon_Standalone_Local_V4.1.html');
  const pyHostPath = path.join(tmpDir, 'recon_salon_local_host.py');
  const mnemonicTxtPath = path.join(tmpDir, 'synthetic_trial_12w.txt');
  fs.copyFileSync(cli.standalone, htmlCopy);
  fs.writeFileSync(pyHostPath, extractEmbeddedPythonHost(fs.readFileSync(htmlCopy, 'utf8')), 'utf8');
  fs.writeFileSync(mnemonicTxtPath, `${SYNTHETIC_MNEMONIC}\n`, 'utf8');

  const livePort = await getFreePort();
  const baseUrl = `http://127.0.0.1:${livePort}`;
  const secret = `td613_smoke_${crypto.randomBytes(12).toString('hex')}`;
  const proc = spawn(pythonBin, ['-B', pyHostPath, '--html', htmlCopy, '--port', String(livePort)], {
    cwd: tmpDir,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', TD613_RECON_SALON_ACCESS_SECRET: secret },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let hostLogs = '';
  proc.stdout.on('data', (d) => { hostLogs += d.toString('utf8'); });
  proc.stderr.on('data', (d) => { hostLogs += d.toString('utf8'); });

  const checks = [];
  let browser = null;
  try {
    await waitForServer(`${baseUrl}/`, proc, () => hostLogs);
    checks.push({ id: 'PYTHON_HOST_BOOT', passed: true, detail: baseUrl });

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const externalRequests = [];
    context.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(baseUrl) && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.push(u);
      }
    });

    const page = await context.newPage();
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await page.waitForSelector('input#secret', { timeout: 15_000 });
    await page.fill('input#secret', secret);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.click('button[type="submit"]'),
    ]);

    // Navigate to Room 5 (Bridge / House of Many Addresses)
    await page.waitForSelector('button[data-room="bridge"]', { timeout: 15_000 });
    await page.click('button[data-room="bridge"]');
    await page.waitForSelector('[data-testid="live-operator-workbench"]', { timeout: 15_000 });
    checks.push({ id: 'LOGIN_AND_ROOM5_MOUNT', passed: true });

    // RPB-B-9: Verify masked mnemonic checkbox default ON + zero-echo .txt file-drop load
    const maskChecked = await page.locator('#chk-mask-mnemonic').isChecked();
    checks.push({ id: 'MASKED_INGRESS_DEFAULT_ON', passed: maskChecked });

    await page.setInputFiles('#live-in-mnemonic-file', mnemonicTxtPath);
    await page.waitForFunction(() => {
      const pre = document.querySelector('[data-testid="live-session-summary"]');
      return pre && pre.textContent && pre.textContent.includes('"hasMnemonic": true');
    }, { timeout: 15_000 });
    const textareaVal = await page.locator('#live-in-mnemonic').inputValue();
    const bodyText = await page.evaluate(() => document.body.innerText);
    const zeroEchoOk = textareaVal === '' && !bodyText.includes('abandon abandon abandon');
    checks.push({ id: 'ZERO_ECHO_TXT_FILE_DROP', passed: zeroEchoOk });

    // Switch to Tab 3 & run Universal ZETA-BO + NC-1..NC-3 theorem verifier
    await page.locator('#live-op-tab-scanner').click();
    await page.waitForSelector('#btn-run-zeta-nc-theorems', { timeout: 10_000 });
    await page.locator('#btn-run-zeta-nc-theorems').click();
    await page.waitForSelector('[data-testid="zeta-universal-badge"]', { timeout: 10_000 });
    const zBadge = await page.locator('[data-testid="zeta-universal-badge"]').innerText();
    const ncBadge = await page.locator('[data-testid="nc-propositions-badge"]').innerText();
    checks.push({ id: 'ZETA_BO_AND_NC_PROPOSITIONS_VERIFIED', passed: /VERIFIED/.test(zBadge) && /3\/3 VERIFIED/.test(ncBadge) });

    // Offline zero external network assertion
    await context.setOffline(true);
    await page.locator('#btn-run-zeta-nc-theorems').click();
    checks.push({ id: 'OFFLINE_ZERO_EXTERNAL_REQUESTS', passed: externalRequests.length === 0, external_request_count: externalRequests.length });

    // Restore loopback & test Logout invalidation
    await context.setOffline(false);
    const logoutBtn = page.locator('#btn-live-logout');
    if (await logoutBtn.count()) {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'load' }).catch(() => {}),
        logoutBtn.click(),
      ]);
    } else {
      await page.evaluate(async () => {
        const st = await (await fetch('/local-api/status')).json();
        await fetch('/local-api/auth/logout', {
          method: 'POST',
          headers: { 'X-TD613-Local-CSRF': st.csrf_token },
        });
      });
      await page.reload({ waitUntil: 'load' });
    }
    await page.waitForSelector('input#secret', { timeout: 10_000 });
    const regatedVisible = await page.locator('input#secret').isVisible();
    const postLogoutCheck = await page.evaluate(async () => {
      const r = await fetch('/local-api/status', { credentials: 'same-origin', cache: 'no-store' });
      const body = await r.json().catch(() => null);
      return { status: r.status, authenticated: body?.authenticated ?? null };
    });
    const logoutValid = regatedVisible && (postLogoutCheck.status === 401 || postLogoutCheck.authenticated === false);
    checks.push({ id: 'POST_LOGOUT_SESSION_INVALIDATED', passed: logoutValid, regated_visible: regatedVisible, status_code: postLogoutCheck.status });

    await browser.close();
    browser = null;
  } finally {
    if (browser) await browser.close().catch(() => {});
    try { proc.kill('SIGTERM'); } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }

  const pycacheCount = countPycache(tmpDir);
  checks.push({ id: 'ZERO_PYCACHE_ARTIFACTS', passed: pycacheCount === 0, pycache_count: pycacheCount });
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const allPassed = checks.every((c) => c.passed);
  const receipt = {
    schema: SCHEMA,
    status: allPassed ? 'PASS' : 'FAIL',
    os_platform: os.platform(),
    os_arch: os.arch(),
    node_version: process.version,
    python_version: pythonVersion,
    pycache_count: pycacheCount,
    passed_count: checks.filter((c) => c.passed).length,
    total_checks: checks.length,
    checks,
    recorded_at_utc: new Date().toISOString(),
  };

  if (cli.outPath) {
    fs.mkdirSync(path.dirname(cli.outPath), { recursive: true });
    fs.writeFileSync(cli.outPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
  }
  console.log(JSON.stringify(receipt, null, 2));
  process.exit(allPassed ? 0 : 1);
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
