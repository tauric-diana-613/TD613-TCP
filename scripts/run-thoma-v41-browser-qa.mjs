#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Playwright Chromium Browser QA & Custody Witness
 * Covers RPB-1, RPB-2, RPB-11 (True Offline), RPB-12, RPB-15 (Sustained 500+ Rows & 10x Lifecycle), RPB-32.C.
 *
 * Usage:
 *   node scripts/run-thoma-v41-browser-qa.mjs --standalone <htmlPath> [--out <dir>]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

import {
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';
import { computeLatencyQuantiles } from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';

const ROOT = process.cwd();
const TEST_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const DEFAULT_OUT_DIR = path.join(
  os.homedir(),
  '.gemini',
  'antigravity',
  'brain',
  '4d5f56d1-95b2-4010-9fbd-535ae97cd135',
  'scratch',
  'v41-evidence',
);

function parseArgs(argv) {
  const out = {
    standalonePath: null,
    outDir: DEFAULT_OUT_DIR,
    gateSecret: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET || '',
    gateSecretFile: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE || '',
  };
  for (let i = 2; i < argv.length; i += 1) {
    if ((argv[i] === '--standalone' || argv[i] === '--html') && argv[i + 1]) { out.standalonePath = path.resolve(argv[i + 1]); i += 1; }
    else if ((argv[i] === '--out' || argv[i] === '--out-dir') && argv[i + 1]) { out.outDir = path.resolve(argv[i + 1]); i += 1; }
    else if (argv[i] === '--gate-secret' && argv[i + 1]) { out.gateSecret = argv[i + 1]; i += 1; }
    else if (argv[i] === '--gate-secret-file' && argv[i + 1]) { out.gateSecretFile = path.resolve(argv[i + 1]); i += 1; }
  }
  if (!out.gateSecret && out.gateSecretFile && fs.existsSync(out.gateSecretFile)) {
    for (const rawLine of fs.readFileSync(out.gateSecretFile, 'utf8').split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const m = line.match(/^(?:OPERATOR_GATE_SECRET|TD613_RECON_SALON_LOCAL_GATE_SECRET|TD613_RECON_SALON_ACCESS_SECRET)\s*=\s*(.+)$/);
      out.gateSecret = m ? m[1].trim().replace(/^["']|["']$/g, '') : line;
      break;
    }
  }
  if (!out.standalonePath) {
    out.standalonePath = path.join('C:\\tawmi\\clean-room\\thoma-v4.1-return', THOMA_STANDALONE_DEFAULT_FILENAME);
  }
  return out;
}

async function unlockFrontDoorGateIfLocked(page, gateSecret, { testNegativeControl = false } = {}) {
  const membraneVisible = await page.locator('#recon-session-membrane').isVisible().catch(() => false);
  if (!membraneVisible) {
    return { gateVisible: false, negativeRejected: null, unlocked: true };
  }
  const unkeyedBtn = page.locator('#btn-open-unkeyed-dev');
  if (await unkeyedBtn.isVisible().catch(() => false)) {
    await unkeyedBtn.click();
    await page.waitForSelector('#obs-shell:not([hidden])', { timeout: 10000 });
    return { gateVisible: true, mode: 'UNKEYED_DEV_BUILD', negativeRejected: null, unlocked: true };
  }
  let negativeRejected = null;
  if (testNegativeControl) {
    await page.fill('#recon-gate-secret', 'wrong-operator-secret-hostile-probe-0000');
    await page.click('#btn-recon-gate-unlock');
    await page.waitForTimeout(350);
    const stillLocked = await page.locator('#recon-session-membrane').isVisible();
    const shellHidden = await page.locator('#obs-shell').isHidden();
    negativeRejected = Boolean(stillLocked && shellHidden);
  }
  if (!gateSecret) {
    throw new Error('LOCKED_STANDALONE_ARCHIVE_REQUIRES_GATE_SECRET (--gate-secret or --gate-secret-file)');
  }
  await page.fill('#recon-gate-secret', gateSecret);
  await page.click('#btn-recon-gate-unlock');
  await page.waitForSelector('#obs-shell:not([hidden])', { timeout: 15000 });
  return { gateVisible: true, mode: 'PBKDF2_VERIFIER_LOCKED', negativeRejected, unlocked: true };
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function resolvePythonBin() {
  const winCandidate = path.join(os.homedir(), '.local', 'bin', 'python3.12.exe');
  if (process.platform === 'win32' && fs.existsSync(winCandidate)) return winCandidate;
  for (const bin of ['python3.12', 'python3']) {
    const res = spawnSync(bin, ['--version'], { encoding: 'utf8' });
    if (res.status === 0 && /Python 3\./i.test(`${res.stdout}${res.stderr}`)) return bin;
  }
  return null;
}

async function run() {
  const args = parseArgs(process.argv);
  if (!fs.existsSync(args.standalonePath)) {
    throw new Error(`Standalone HTML not found: ${args.standalonePath}`);
  }
  fs.mkdirSync(args.outDir, { recursive: true });
  const shotDir = path.join(args.outDir, 'screenshots');
  fs.mkdirSync(shotDir, { recursive: true });

  const htmlBuf = fs.readFileSync(args.standalonePath);
  const htmlSha = sha256Hex(htmlBuf);
  const htmlText = htmlBuf.toString('utf8');

  // Clean isolated temp directory (zero repository dependencies!)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-v41-qa-'));
  const isolatedHtmlPath = path.join(tmpDir, THOMA_STANDALONE_DEFAULT_FILENAME);
  fs.copyFileSync(args.standalonePath, isolatedHtmlPath);

  const browser = await chromium.launch({ headless: true });
  const receipt = {
    schema: 'td613.thoma.v41.browser-qa-receipt/v1',
    thoma_release_version: THOMA_RELEASE_VERSION,
    generated_at_utc: new Date().toISOString(),
    platform: process.platform,
    evaluated_artifact: {
      filename: path.basename(args.standalonePath),
      bytes: htmlBuf.length,
      sha256: htmlSha,
    },
    modes: {},
    rpb15_sustained_workload: {},
    screenshots: [],
    all_passed: false,
  };

  try {
    // -----------------------------------------------------------------------
    // 1. STANDALONE_FILE + TRUE OFFLINE + DESKTOP (1365x880) & MOBILE (390x844)
    // -----------------------------------------------------------------------
    const externalAttempted = [];
    const desktopErrors = [];
    const ctxDesktop = await browser.newContext({ viewport: { width: 1365, height: 880 }, acceptDownloads: true });
    await ctxDesktop.setOffline(true);
    const page = await ctxDesktop.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') desktopErrors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => desktopErrors.push(`pageerror: ${err.message}`));
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('file://') || url.startsWith('data:') || url.startsWith('blob:')) {
        route.continue();
      } else {
        externalAttempted.push(url);
        route.abort('internetdisconnected');
      }
    });

    await page.goto(pathToFileURL(isolatedHtmlPath).href, { waitUntil: 'load' });
    const desktopGate = await unlockFrontDoorGateIfLocked(page, args.gateSecret, { testNegativeControl: true });
    await page.waitForSelector('button[data-room="bridge"]', { timeout: 15000 });
    await page.screenshot({ path: path.join(shotDir, 'desktop_room1.png'), fullPage: false });

    // Visit all 5 rooms and verify zero horizontal overflow
    const roomOverflows = {};
    for (const roomId of ['play', 'spyglass', 'beacon', 'bench', 'bridge']) {
      await page.click(`button[data-room="${roomId}"]`);
      await page.waitForTimeout(150);
      roomOverflows[roomId] = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }));
    }

    // Room 5: RPB-1 — Verify actual UI click of "Download Local Host (.py)" (#btn-download-local-host)
    await page.waitForSelector('#btn-download-local-host', { timeout: 10000 });
    const [pyDownload] = await Promise.all([
      page.waitForEvent('download', { timeout: 10000 }),
      page.click('#btn-download-local-host'),
    ]);
    const uiDownloadedPyPath = path.join(tmpDir, 'recon_salon_local_host.py');
    await pyDownload.saveAs(uiDownloadedPyPath);
    const uiDownloadedPyBuf = fs.readFileSync(uiDownloadedPyPath);
    const embeddedMatchCheck = htmlText.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
    const uiDownloadMatchesEmbedded = Boolean(
      embeddedMatchCheck
      && uiDownloadedPyBuf.length > 1000
      && sha256Hex(uiDownloadedPyBuf) === sha256Hex(Buffer.from(embeddedMatchCheck[1], 'base64')),
    );

    // Room 5 offline key entry -> 17-profile derivation -> Tab 3 ZETA-FADT
    await page.waitForSelector('#live-in-mnemonic', { timeout: 10000 });
    await page.fill('#live-in-mnemonic', TEST_MNEMONIC);
    await page.click('#btn-live-open-session');
    await page.waitForSelector('#btn-live-lock', { timeout: 10000 });

    await page.click('#live-op-tab-matrix');
    await page.waitForSelector('#btn-live-derive-matrix', { timeout: 10000 });
    await page.click('#btn-live-derive-matrix');
    await page.waitForTimeout(600);
    const matrixBodyText = await page.locator('#live-op-tab-body').innerText();
    const offlineDerivedOk = /0x9858EfFD232B4033E47d90003D41EC34EcaEda94/i.test(matrixBodyText);

    // Tab 3 ZETA-FADT & RPB-7 Campaign H/I Formula Laboratory offline execution
    await page.click('#live-op-tab-scanner');
    await page.waitForSelector('#btn-run-controlled-research', { timeout: 10000 });
    await page.click('#btn-run-controlled-research');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const details = Array.from(document.querySelectorAll('#live-op-tab-body details')).find((d) => /Interactive Formulae/i.test(d.textContent || ''));
      if (details) details.open = true;
    });
    await page.waitForSelector('#btn-run-interactive-lab', { timeout: 10000 });
    await page.click('#btn-run-interactive-lab');
    await page.waitForTimeout(300);
    const scannerBodyText = await page.locator('#live-op-tab-body').innerText();
    const formulaLabOfflineOk = /R34:|PREIMAGE|COLLISION|CFK-01|Mini-Corpus/i.test(scannerBodyText);

    await page.waitForSelector('#btn-run-zeta-fadt', { timeout: 10000 });
    await page.click('#btn-run-zeta-fadt');
    await page.waitForTimeout(300);
    await page.click('#btn-run-zeta-25');
    await page.waitForTimeout(400);
    const zetaText = await page.locator('[data-testid="zeta-fadt-workbench"]').innerText();
    const zeta25UiPass = /25\s*\/\s*25|PASS/i.test(zetaText) && /ZETA|FADT|Archival/i.test(zetaText);
    await page.screenshot({ path: path.join(shotDir, 'desktop_room5_zeta.png'), fullPage: false });

    // -----------------------------------------------------------------------
    // 5. RPB-15 SUSTAINED WORKLOAD (500+ rows, delayed-RPC navigation, <250ms zeroize, 10x lifecycle)
    // -----------------------------------------------------------------------
    await page.click('#live-op-tab-matrix');
    await page.waitForSelector('#btn-live-derive-matrix', { timeout: 10000 });
    // Set #live-mat-count to 35 so 17 profiles produce > 500 unique derived addresses
    const countSel = await page.locator('#live-mat-count').count();
    let derivedRowCount = 0;
    const renderStart = performance.now();
    if (countSel > 0) {
      await page.fill('#live-mat-count', '35');
      await page.click('#btn-live-derive-matrix');
      await page.waitForTimeout(900);
      const showAllBtn = page.locator('#btn-live-show-all-matrix');
      if (await showAllBtn.count() > 0) {
        await showAllBtn.click();
        await page.waitForTimeout(250);
      }
    }
    const renderMs = Number((performance.now() - renderStart).toFixed(2));
    derivedRowCount = await page.evaluate(() => {
      const m = document.body.innerText.match(/(\d+)\s+unique/i) || document.body.innerText.match(/(\d+)\s+addresses/i);
      const rows = document.querySelectorAll('#live-op-tab-body tbody tr').length;
      return Math.max(rows, m ? Number(m[1]) : 0);
    });

    // Verify ordinary navigation remains responsive during controlled background activity (delayed async timer/RPC)
    await page.evaluate(() => {
      window.__td613BgTaskDone = false;
      window.__td613BgTimer = setTimeout(() => { window.__td613BgTaskDone = true; }, 750);
    });
    const navDuringBgStart = performance.now();
    await page.click('#live-op-tab-scanner');
    await page.waitForSelector('#btn-run-zeta-fadt', { timeout: 2000 });
    await page.click('#live-op-tab-matrix');
    await page.waitForSelector('#btn-live-derive-matrix', { timeout: 2000 });
    const navDuringBgMs = Number((performance.now() - navDuringBgStart).toFixed(2));
    await page.evaluate(() => { if (window.__td613BgTimer) clearTimeout(window.__td613BgTimer); });

    // Measure tab switch & scroll frames
    const frameSamples = await page.evaluate(async () => {
      const samples = [];
      let last = performance.now();
      for (let i = 0; i < 12; i += 1) {
        await new Promise((r) => requestAnimationFrame(r));
        const now = performance.now();
        samples.push(now - last);
        last = now;
        window.scrollBy(0, 120);
      }
      window.scrollTo(0, 0);
      return samples;
    });

    // Measure zeroize / lock responsiveness
    const tLock0 = performance.now();
    await page.click('#btn-live-lock');
    await page.waitForSelector('#btn-live-lock', { state: 'detached', timeout: 5000 });
    const lockLatencyMs = Number((performance.now() - tLock0).toFixed(2));

    // 10x open -> zeroize lifecycle transitions measuring DOM nodes & JS heap
    const lifecycleSamples = [];
    for (let iter = 0; iter < 10; iter += 1) {
      await page.click('#live-op-tab-vault');
      await page.waitForSelector('#live-in-mnemonic', { timeout: 5000 });
      await page.fill('#live-in-mnemonic', TEST_MNEMONIC);
      const t0 = performance.now();
      await page.click('#btn-live-open-session');
      await page.waitForSelector('#btn-live-lock', { timeout: 5000 });
      await page.click('#btn-live-lock');
      await page.waitForSelector('#btn-live-lock', { state: 'detached', timeout: 5000 });
      const snap = await page.evaluate(() => ({
        dom_nodes: document.querySelectorAll('*').length,
        used_js_heap_bytes: performance.memory ? performance.memory.usedJSHeapSize : null,
      }));
      lifecycleSamples.push({ iter: iter + 1, cycle_ms: Number((performance.now() - t0).toFixed(2)), ...snap });
    }
    const domGrowth = lifecycleSamples[lifecycleSamples.length - 1].dom_nodes - lifecycleSamples[0].dom_nodes;

    receipt.rpb15_sustained_workload = {
      derived_address_rows_or_total: derivedRowCount,
      sustained_render_ms: renderMs,
      nav_during_background_activity_ms: navDuringBgMs,
      zeroize_lock_latency_ms: lockLatencyMs,
      zeroize_under_250ms: lockLatencyMs < 250,
      frame_time_quantiles_ms: computeLatencyQuantiles(frameSamples),
      lifecycle_10x_dom_start: lifecycleSamples[0].dom_nodes,
      lifecycle_10x_dom_end: lifecycleSamples[lifecycleSamples.length - 1].dom_nodes,
      lifecycle_10x_dom_growth: domGrowth,
      lifecycle_10x_samples: lifecycleSamples,
      passed: derivedRowCount >= 500 && lockLatencyMs < 250 && navDuringBgMs < 500 && Math.abs(domGrowth) < 200,
    };

    receipt.modes.STANDALONE_FILE_OFFLINE_DESKTOP = {
      viewport: '1365x880',
      offline_enforced: true,
      external_requests_attempted: externalAttempted.length,
      console_and_page_errors: desktopErrors,
      room_overflows: roomOverflows,
      any_overflow: Object.values(roomOverflows).some((r) => r.overflow),
      offline_17_profile_derive_ok: offlineDerivedOk,
      offline_formula_lab_ok: formulaLabOfflineOk,
      offline_zeta_fadt_ui_ok: zeta25UiPass,
      ui_download_local_host_ok: uiDownloadMatchesEmbedded,
      front_door_gate: desktopGate,
      passed: externalAttempted.length === 0 && desktopErrors.length === 0 && !Object.values(roomOverflows).some((r) => r.overflow) && offlineDerivedOk && formulaLabOfflineOk && zeta25UiPass && uiDownloadMatchesEmbedded && (desktopGate.negativeRejected !== false),
    };
    await ctxDesktop.close();

    // -----------------------------------------------------------------------
    // 2. MOBILE VIEWPORT (390x844) STANDALONE OFFLINE
    // -----------------------------------------------------------------------
    const mobileErrors = [];
    const ctxMobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctxMobile.setOffline(true);
    const mPage = await ctxMobile.newPage();
    mPage.on('console', (msg) => { if (msg.type() === 'error') mobileErrors.push(msg.text()); });
    mPage.on('pageerror', (err) => mobileErrors.push(err.message));
    await mPage.goto(pathToFileURL(isolatedHtmlPath).href, { waitUntil: 'load' });
    await unlockFrontDoorGateIfLocked(mPage, args.gateSecret, { testNegativeControl: false });
    await mPage.waitForSelector('button[data-room="bridge"]', { timeout: 15000 });
    await mPage.click('button[data-room="bridge"]');
    await mPage.waitForTimeout(250);
    const mobileOverflow = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    await mPage.screenshot({ path: path.join(shotDir, 'mobile_room5.png'), fullPage: false });
    receipt.modes.STANDALONE_FILE_OFFLINE_MOBILE = {
      viewport: '390x844',
      console_and_page_errors: mobileErrors,
      overflow: mobileOverflow,
      passed: mobileErrors.length === 0 && !mobileOverflow.overflow,
    };
    await ctxMobile.close();

    // -----------------------------------------------------------------------
    // 3. NATIVE WINDOWS LOCAL_PYTHON_HOST (USING ACTUAL UI-DOWNLOADED .py ARTIFACT!)
    // -----------------------------------------------------------------------
    const pyBin = resolvePythonBin();
    const uiDownloadedPy = path.join(tmpDir, 'recon_salon_local_host.py');
    if (!pyBin || !fs.existsSync(uiDownloadedPy)) {
      receipt.modes.LOCAL_PYTHON_HOST = { passed: false, reason: !pyBin ? 'PYTHON_NOT_FOUND' : 'UI_DOWNLOADED_HOST_MISSING' };
    } else {
      const extractedPyPath = uiDownloadedPy;
      const synthPySecret = 'td613-synth-browser-py-secret-4119';
      const pyProc = spawn(pyBin, ['-B', extractedPyPath, '--html', isolatedHtmlPath, '--port', '0'], {
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', TD613_RECON_SALON_ACCESS_SECRET: synthPySecret },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let pyStdout = '';
      let pyStderr = '';
      pyProc.stdout.on('data', (d) => { pyStdout += d.toString('utf8'); });
      pyProc.stderr.on('data', (d) => { pyStderr += d.toString('utf8'); });
      try {
        const pyPort = await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(`Py host start timeout: ${pyStdout} ${pyStderr}`)), 10000);
          const check = () => {
            const m = pyStdout.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
            if (m) { clearTimeout(timer); resolve(Number(m[1])); }
          };
          pyProc.stdout.on('data', check);
          pyProc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Py host exited (${code}): ${pyStderr}`)); });
        });

        const pyErrors = [];
        const ctxPy = await browser.newContext({ viewport: { width: 1365, height: 880 } });
        const pPage = await ctxPy.newPage();
        pPage.on('console', (msg) => { if (msg.type() === 'error') pyErrors.push(msg.text()); });
        pPage.on('pageerror', (err) => pyErrors.push(err.message));

        await pPage.goto(`http://127.0.0.1:${pyPort}/`, { waitUntil: 'load' });
        const gateVisible = await pPage.locator('input#secret').isVisible();
        await pPage.fill('input#secret', synthPySecret);
        await Promise.all([
          pPage.waitForNavigation({ waitUntil: 'load' }),
          pPage.click('button[type="submit"]'),
        ]);
        await pPage.waitForSelector('button[data-room="bridge"]', { timeout: 15000 });
        await pPage.click('button[data-room="bridge"]');
        await pPage.waitForSelector('#live-op-tab-scanner', { timeout: 10000 });

        // Logout via authenticated CSRF call from page context, then reload and verify login gate returns!
        const logoutOk = await pPage.evaluate(async () => {
          const st = await (await fetch('/local-api/status')).json();
          const res = await fetch('/local-api/auth/logout', {
            method: 'POST',
            headers: { 'X-TD613-Local-CSRF': st.csrf_token },
          });
          return res.status === 200;
        });
        await pPage.reload({ waitUntil: 'load' });
        const regatedAfterLogout = await pPage.locator('input#secret').isVisible();
        await ctxPy.close();

        receipt.modes.LOCAL_PYTHON_HOST = {
          platform: process.platform,
          extracted_from_standalone_html: true,
          launched_from_ui_download_button: true,
          login_gate_rendered: gateVisible,
          authenticated_console_loaded: true,
          logout_succeeded: logoutOk,
          re_gated_after_logout: regatedAfterLogout,
          console_and_page_errors: pyErrors,
          secret_excluded_from_logs: !pyStdout.includes(synthPySecret) && !pyStderr.includes(synthPySecret),
          pycache_count: fs.existsSync(path.join(tmpDir, '__pycache__')) ? 1 : 0,
          passed: gateVisible && logoutOk && regatedAfterLogout && pyErrors.length === 0 && !pyStdout.includes(synthPySecret) && !fs.existsSync(path.join(tmpDir, '__pycache__')),
        };
      } finally {
        if (pyProc.exitCode === null) {
          pyProc.kill('SIGINT');
          await new Promise((r) => setTimeout(r, 250));
          if (pyProc.exitCode === null) pyProc.kill();
        }
      }
    }

    // -----------------------------------------------------------------------
    // 4. NODE_OS_DAEMON (operator-localhost-bridge.mjs)
    // -----------------------------------------------------------------------
    const synthNodeSecret = 'td613-synth-node-bridge-secret-4120';
    const nodeBridgePath = path.join(ROOT, 'native', 'house-secret-boundary', 'operator-localhost-bridge.mjs');
    const nodeProc = spawn(process.execPath, [nodeBridgePath], {
      cwd: ROOT,
      env: { ...process.env, TD613_RECON_LOCAL_PORT: '0', TD613_RECON_SALON_ACCESS_SECRET: synthNodeSecret },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let nodeOut = '';
    let nodeErr = '';
    nodeProc.stdout.on('data', (d) => { nodeOut += d.toString('utf8'); });
    nodeProc.stderr.on('data', (d) => { nodeErr += d.toString('utf8'); });
    try {
      const nodePort = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Node bridge timeout: ${nodeOut} ${nodeErr}`)), 12000);
        const check = () => {
          const m = nodeOut.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
          if (m) { clearTimeout(timer); resolve(Number(m[1])); }
        };
        nodeProc.stdout.on('data', check);
        nodeProc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Node bridge exited (${code}): ${nodeErr}`)); });
      });
      const nodeErrors = [];
      const ctxNode = await browser.newContext({ viewport: { width: 1365, height: 880 } });
      const nPage = await ctxNode.newPage();
      nPage.on('console', (msg) => { if (msg.type() === 'error') nodeErrors.push(msg.text()); });
      nPage.on('pageerror', (err) => nodeErrors.push(err.message));
      await nPage.goto(`http://127.0.0.1:${nodePort}/wild-field/recon-salon/`, { waitUntil: 'load' });
      await nPage.waitForSelector('#recon-gate-secret', { timeout: 10000 });
      const hasGate = await nPage.locator('#recon-session-membrane').isVisible();
      const shellHiddenPreAuth = await nPage.locator('#obs-shell').isHidden();
      await nPage.fill('#recon-gate-secret', synthNodeSecret);
      await nPage.click('#btn-recon-gate-unlock');
      await nPage.waitForSelector('#obs-shell:not([hidden])', { timeout: 15000 });
      await nPage.waitForSelector('button[data-room="bridge"]', { timeout: 15000 });
      const nodeStatus = await nPage.evaluate(async () => (await fetch('/local-api/status')).json());
      await ctxNode.close();
      receipt.modes.NODE_OS_DAEMON = {
        gate_rendered: hasGate,
        shell_hidden_before_auth: shellHiddenPreAuth,
        authenticated_console_loaded: true,
        bridge_kind: nodeStatus?.bridge_kind || 'NODE_OS_DAEMON',
        console_and_page_errors: nodeErrors,
        passed: hasGate && shellHiddenPreAuth && nodeErrors.length === 0 && Boolean(nodeStatus?.ok) && Boolean(nodeStatus?.authenticated),
      };
    } finally {
      if (nodeProc.exitCode === null) {
        nodeProc.kill('SIGINT');
        await new Promise((r) => setTimeout(r, 250));
        if (nodeProc.exitCode === null) nodeProc.kill();
      }
    }

    receipt.screenshots = ['desktop_room1.png', 'desktop_room5_zeta.png', 'mobile_room5.png'].map((f) => {
      const p = path.join(shotDir, f);
      const b = fs.readFileSync(p);
      return { file: `screenshots/${f}`, bytes: b.length, sha256: sha256Hex(b) };
    });

    receipt.all_passed = Boolean(
      receipt.modes.STANDALONE_FILE_OFFLINE_DESKTOP?.passed
      && receipt.modes.STANDALONE_FILE_OFFLINE_MOBILE?.passed
      && receipt.modes.LOCAL_PYTHON_HOST?.passed
      && receipt.modes.NODE_OS_DAEMON?.passed
      && receipt.rpb15_sustained_workload?.passed,
    );

    const outPath = path.join(args.outDir, 'BROWSER_QA_V4_1_RECEIPT.json');
    fs.writeFileSync(outPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({ ok: receipt.all_passed, out: path.basename(outPath), summary: {
      standalone_offline_desktop: receipt.modes.STANDALONE_FILE_OFFLINE_DESKTOP.passed,
      standalone_offline_mobile: receipt.modes.STANDALONE_FILE_OFFLINE_MOBILE.passed,
      local_python_host: receipt.modes.LOCAL_PYTHON_HOST.passed,
      node_os_daemon: receipt.modes.NODE_OS_DAEMON.passed,
      rpb15_sustained: receipt.rpb15_sustained_workload.passed,
      derived_rows: receipt.rpb15_sustained_workload.derived_address_rows_or_total,
      lock_ms: receipt.rpb15_sustained_workload.zeroize_lock_latency_ms,
    } }, null, 2));
    if (!receipt.all_passed) process.exitCode = 1;
  } finally {
    await browser.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
