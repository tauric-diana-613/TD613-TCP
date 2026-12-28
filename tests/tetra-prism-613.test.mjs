import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyLocalGateSecret } from '../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';

const PRISM_DIR = 'app/wild-field/recon-salon/tetra-prism-613';
const COMMISSION_PATH = 'docs/research/wild-field/unbraided-archive-613/tetra-prism-613-design-commission.json';
const RECEIPT_PATH = 'docs/research/wild-field/unbraided-archive-613/tetra-prism-613-design-receipt.json';
const BUNDLER_PATH = 'scripts/build-tetra-prism-613-offline.mjs';

const SOURCE_FILES = [
  `${PRISM_DIR}/index.html`,
  `${PRISM_DIR}/tetra-prism-613.css`,
  `${PRISM_DIR}/tetra-prism-613-canvas.js`,
  `${PRISM_DIR}/tetra-prism-613-app.js`,
];

const localAcctSeg = (process.env.USERPROFILE || process.env.HOME || '')
  .split(/[\\/]/)
  .filter(Boolean)
  .pop() || process.env.USERNAME || process.env.USER || '';

const BANNED_UI_CHROME_TOKENS = [
  'Opera' + 'house',
  'The Mid' + 'night Line',
  'Lat' + 'ifa 3D',
  'Whistle' + 'blower',
  'GPT-6 ' + 'Leak',
  'AI_REWRITTEN_' + 'HUMAN_INPUT_DETECTED',
  'anthropic-dangerous-' + 'direct-browser-access',
  'Taw' + 'anna',
  'Ati' + 'lla',
  "O'Mal" + 'ley',
  'Lat' + 'ifa',
];

const EXTERNAL_CDN_PATTERNS = [
  /https?:\/\/fonts\.googleapis\.com/i,
  /https?:\/\/fonts\.gstatic\.com/i,
  /https?:\/\/cdn\.jsdelivr\.net/i,
  /https?:\/\/unpkg\.com/i,
  /https?:\/\/cdnjs\.cloudflare\.com/i,
];

test('1. /dollhouse-design commission and deterministic v0.2 receipt are valid with deliverable_count=1', () => {
  assert.ok(existsSync(COMMISSION_PATH), 'Commission JSON must exist');
  assert.ok(existsSync(RECEIPT_PATH), 'Design receipt JSON must exist');

  const commission = JSON.parse(readFileSync(COMMISSION_PATH, 'utf8'));
  const receipt = JSON.parse(readFileSync(RECEIPT_PATH, 'utf8'));

  assert.equal(commission.deliverable_count, 1);
  assert.equal(receipt.schema, 'td613.dollhouse-design.return-receipt/v0.2');
  assert.equal(receipt.output_contract.requested_deliverables, 1);
  assert.notEqual(receipt.provisional, true, 'All binding historical references must resolve cleanly');
  assert.equal(receipt.governance.palate_status, 'UNBORN');
  assert.equal(receipt.governance.release_authority, false);
  assert.equal(receipt.governance.scientific_proof, false);

  assert.equal(receipt.operation_study.operation, 'SITUATE_ACCOUNT');
  assert.equal(receipt.operation_study.decision, 'EXCEED');
  assert.equal(receipt.operation_study.outside_builtin_partitions_on_these_rows, true);

  assert.ok(receipt.historical_references.length >= 5);
  for (const ref of receipt.historical_references) {
    assert.equal(ref.resolution_status, 'RESOLVED', `Expected ${ref.reference_id} to resolve cleanly`);
  }
});

test('2. TETRA-PRISM 613 source files enforce zero CDN, zero offline-archive leaks, zero OS username leaks, and zero banned chrome', () => {
  for (const filePath of SOURCE_FILES) {
    assert.ok(existsSync(filePath), `Missing source file: ${filePath}`);
    const content = readFileSync(filePath, 'utf8');

    for (const cdnRe of EXTERNAL_CDN_PATTERNS) {
      assert.equal(cdnRe.test(content), false, `External CDN forbidden in ${filePath}: ${cdnRe}`);
    }
    assert.equal(content.includes('research/offline-archives/'), false, `Offline archive path forbidden in ${filePath}`);

    for (const banned of BANNED_UI_CHROME_TOKENS) {
      assert.equal(
        new RegExp(banned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(content),
        false,
        `Banned Recon Salon chrome token found in ${filePath}`,
      );
    }

    if (localAcctSeg && localAcctSeg.length >= 2 && localAcctSeg.toLowerCase() !== 'tawmi') {
      const leakRe = new RegExp(`(?:Users|home)[\\\\/]${localAcctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      assert.equal(leakRe.test(content), false, `Local OS username path leak found in ${filePath}`);
    }
  }

  const indexHtml = readFileSync(`${PRISM_DIR}/index.html`, 'utf8');
  assert.ok(indexHtml.includes('Khona\u200Clit-po'), 'Covenant key must preserve interior U+200C');
  assert.ok(indexHtml.includes('⟐'), 'Covenant seal glyph must be present');
});

test('3. Standalone offline bundler builds PBKDF2-locked zero-CDN HTML with all 5 core engines and zero unresolved imports', async () => {
  const workDir = mkdtempSync(join(tmpdir(), 'td613-tetra-prism-'));
  try {
    const outHtmlPath = join(workDir, 'TETRA_PRISM_613_Test_Locked.html');
    const disposableSecret = 'td613_test_tetra_prism_secret_613!';

    execFileSync(process.execPath, [
      BUNDLER_PATH,
      outHtmlPath,
      '--gate-secret',
      disposableSecret,
    ], { stdio: 'pipe' });

    const html = readFileSync(outHtmlPath, 'utf8');

    // Structural integrity & zero-echo secret check
    const bodyCloseCount = (html.match(/<\/body>/gi) || []).length;
    const htmlCloseCount = (html.match(/<\/html>/gi) || []).length;
    assert.equal(bodyCloseCount, 1, 'Expected exactly one </body> tag');
    assert.equal(htmlCloseCount, 1, 'Expected exactly one </html> tag');
    assert.equal(html.includes(disposableSecret), false, 'Plaintext secret must NEVER appear in built HTML');

    // Verify embedded PBKDF2 verifier
    const verifierMatch = html.match(/<script id="td613-local-gate-verifier" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(verifierMatch, 'Embedded PBKDF2 gate verifier tag must exist');
    const verifierObj = JSON.parse(verifierMatch[1].replace(/\\u003c/g, '<'));
    assert.equal(verifierObj.mode, 'PBKDF2_VERIFIER_LOCKED');
    assert.equal(verifierObj.algorithm, 'PBKDF2-HMAC-SHA256');
    assert.ok(verifierObj.iterations >= 120_000, 'PBKDF2 iterations must be >= 120,000');

    const okCheck = await verifyLocalGateSecret(disposableSecret, verifierObj);
    assert.equal(okCheck.ok, true, 'Exact disposable secret must pass PBKDF2 verification');
    const badCheck = await verifyLocalGateSecret('wrong_secret_value_123456', verifierObj);
    assert.equal(badCheck.ok, false, 'Wrong secret must fail closed');
    assert.equal(badCheck.code, 'LOCAL_GATE_SECRET_REJECTED');

    // Verify importmap carries all 5 required pure-ESM engines & zero unresolved specifiers
    const mapMatch = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
    assert.ok(mapMatch, 'Inline importmap must exist');
    const importMap = JSON.parse(mapMatch[1].replace(/\\u003c/g, '<')).imports;
    const keys = Object.keys(importMap);

    const requiredEngines = [
      'td613-quadridirectional-four-archive-matrix.js',
      'dollhouse-zeta-bo-predator.js',
      'td613-symbiotic-seam-router.js',
      'td613-janus613-v3-coupled-engine.js',
      'standalone-engine.js',
    ];
    for (const eng of requiredEngines) {
      assert.ok(keys.some((k) => k.endsWith(eng)), `Importmap must include ${eng}`);
    }

    for (const [modKey, uri] of Object.entries(importMap)) {
      assert.ok(uri.startsWith('data:text/javascript;base64,'), `Expected base64 JS data URI for ${modKey}`);
      const src = Buffer.from(uri.slice('data:text/javascript;base64,'.length), 'base64').toString('utf8');
      const unresolved = src.match(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](?:node:[^'"]+|\.[^'"]+\.(?:js|mjs))['"]/g);
      assert.equal(unresolved, null, `Unresolved specifier in ${modKey}: ${JSON.stringify(unresolved)}`);
    }

    // Verify local OFL fonts inlined and zero external CDNs
    assert.ok(html.includes('data:font/woff2;base64,'), 'Local OFL WOFF2 fonts must be base64-inlined');
    for (const cdnRe of EXTERNAL_CDN_PATTERNS) {
      assert.equal(cdnRe.test(html), false, `External CDN found in built HTML: ${cdnRe}`);
    }

    // Verify zero OS username path leaks
    if (localAcctSeg && localAcctSeg.length >= 2 && localAcctSeg.toLowerCase() !== 'tawmi') {
      const leakRe = new RegExp(`(?:Users|home)[\\\\/]${localAcctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      assert.equal(leakRe.test(html), false, 'Local OS username path leak found in built standalone HTML');
    }

    // Verify unkeyed build fails closed (never silently unlocked)
    const unkeyedPath = join(workDir, 'TETRA_PRISM_613_Unkeyed.html');
    execFileSync(process.execPath, [BUNDLER_PATH, unkeyedPath], { stdio: 'pipe' });
    const unkeyedHtml = readFileSync(unkeyedPath, 'utf8');
    const unkeyedMatch = unkeyedHtml.match(/<script id="td613-local-gate-verifier" type="application\/json">([\s\S]*?)<\/script>/);
    const unkeyedVerifier = JSON.parse(unkeyedMatch[1].replace(/\\u003c/g, '<'));
    assert.equal(unkeyedVerifier.mode, 'UNKEYED_FAIL_CLOSED');
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});
