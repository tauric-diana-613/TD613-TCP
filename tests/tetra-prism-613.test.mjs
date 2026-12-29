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
  `${PRISM_DIR}/tp-locus01-recon-thoma.js`,
  `${PRISM_DIR}/tp-locus02-zeta-bo.js`,
  `${PRISM_DIR}/tp-locus03-unbraided.js`,
  `${PRISM_DIR}/tp-locus04-aegis-nemesis-janus.js`,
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

test('2. TETRA-PRISM 613 source files enforce zero CDN, zero offline-archive leaks, zero OS username leaks, zero banned chrome, and RP-TP-03/04/05 invariants', () => {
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
  const personalBindingRe = /9B07D8B|X6ZNK5NO51|Khona\u200Clit-po|\u{10D613}|tauric\.diana\.613/u;
  // RP-TP-26 = Option A: Zero default personal bindings in UI chrome or locus modules
  assert.equal(personalBindingRe.test(indexHtml), false, 'RP-TP-26 Option A: index.html must strip default personal bindings');
  assert.ok(indexHtml.includes('⟐'), 'Seal glyph must be present');
  assert.ok(indexHtml.includes('id="tp-export-receipt-btn"'), 'RP-TP-14 top-bar receipt export control must exist');
  assert.ok(indexHtml.includes('id="tp-export-modal"'), 'RP-TP-29 3-button export consent modal must exist');
  assert.ok(indexHtml.includes('id="tp-export-clean"'), 'RP-TP-29 Clean Non-Personal Export button must exist');
  assert.ok(indexHtml.includes('id="tp-export-with-binding"'), 'RP-TP-29 Opt-In Covenant Wrapper button must exist');
  assert.ok(indexHtml.includes('id="tp-export-cancel"'), 'RP-TP-29 Cancel Abort button must exist');
  assert.ok(indexHtml.includes('"node:buffer"'), 'RP-TP-55.3 importmap must include node:buffer');

  const appJs = readFileSync(`${PRISM_DIR}/tetra-prism-613-app.js`, 'utf8');
  assert.ok(appJs.includes('COVENANT_BINDING_OPT_IN'), 'RP-TP-29 opt-in covenant wrapper must exist in app.js');
  assert.ok(appJs.includes('Khona\\u200Clit-po') || appJs.includes('Khona\u200Clit-po'), 'Opt-in wrapper must preserve interior U+200C');
  assert.equal(/window\.confirm\s*\(|(?<![.\w])confirm\s*\(/.test(appJs), false, 'RP-TP-29: window.confirm forbidden');

  // RP-TP-03: No fabricated coupled_24_22op_equilibrium fallback
  const l04 = readFileSync(`${PRISM_DIR}/tp-locus04-aegis-nemesis-janus.js`, 'utf8');
  assert.equal(personalBindingRe.test(l04), false, 'RP-TP-26 Option A: Locus 04 must strip default personal bindings');
  assert.equal(l04.includes('coupled_24_22op_equilibrium'), false, 'RP-TP-03: fabricated coupled_24_22op_equilibrium key must not exist');
  assert.ok(l04.includes('coupled_23_22op_coevolution_lean4'), 'RP-TP-03: must read real coupled_23_22op_coevolution_lean4 key');

  // RP-TP-04: First-Alert uses code_hex (not wrong code key) & R3-DEFECT-02: THOMA workbench wires real onUpdate
  const l01 = readFileSync(`${PRISM_DIR}/tp-locus01-recon-thoma.js`, 'utf8');
  assert.equal(personalBindingRe.test(l01), false, 'RP-TP-26 Option A: Locus 01 must strip default personal bindings');
  assert.ok(l01.includes('code_hex'), 'RP-TP-04: First-Alert payload must supply code_hex');
  assert.equal(/onUpdate\s*:\s*\(\s*\)\s*=>\s*\{\s*\}/.test(l01), false, 'R3-DEFECT-02: renderLiveOperatorWorkbench must not pass a no-op onUpdate callback');

  // RP-TP-05: Two-Pane Genesis 0x00 distinct sourceText vs candidateFraming
  const l03 = readFileSync(`${PRISM_DIR}/tp-locus03-unbraided.js`, 'utf8');
  assert.equal(personalBindingRe.test(l03), false, 'RP-TP-26 Option A: Locus 03 must strip default personal bindings');
  assert.ok(l03.includes('id="tp-genesis-source"'), 'RP-TP-05: Genesis source textarea must exist');
  assert.ok(l03.includes('id="tp-genesis-candidate"'), 'RP-TP-05: Genesis candidate textarea must exist');
});

test('3. Standalone offline bundler builds PBKDF2-locked zero-CDN HTML with full supershell engines, Python host, 87 quotes, and zero unresolved imports', async () => {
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

    // RP-TP-07: Embedded companion Python local host
    const pyMatch = html.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
    assert.ok(pyMatch, 'Embedded td613-local-server Python host must exist');
    const pyDecoded = Buffer.from(pyMatch[1], 'base64').toString('utf8');
    assert.ok(pyDecoded.includes('127.0.0.1'), 'Decoded Python local host must bind loopback 127.0.0.1');

    // RP-TP-13: Embedded Genesis 0x00-A/B + 87 verbatim Q01-Q87 + Pectra + Exp XV-XVI
    const prismDataMatch = html.match(/<script id="td613-embedded-prism-data" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(prismDataMatch, 'Embedded td613-embedded-prism-data JSON must exist');
    const prismData = JSON.parse(prismDataMatch[1].replace(/\\u003c/g, '<'));
    assert.equal(Object.keys(prismData.quotes_q01_q87 || {}).length, 87, 'All 87 verbatim Q01-Q87 passages must be embedded');
    assert.ok(prismData.genesis_0x00_text.length > 5000, 'Full Genesis 0x00 text must be embedded');
    assert.ok(prismData.genesis_0x00b_assay_a_uri.startsWith('data:image/jpeg;base64,'), 'Genesis 0x00-B Assay A JPEG must be embedded');
    assert.ok(prismData.genesis_0x00b_assay_b_uri.startsWith('data:image/jpeg;base64,'), 'Genesis 0x00-B Assay B JPEG must be embedded');
    assert.equal(prismData.offline_janus_included, false, 'Default public build must keep offline_janus_included=false');

    // Verify importmap carries all required supershell engines & zero unresolved specifiers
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
      'salon-round-engine.js',
      'live-operator-workbench.js',
      'reconstruction-lab/index.js',
      'pedagogue-zeta-bo-guard.js',
      'zeta-fadt-quotient.js',
      'tp-locus01-recon-thoma.js',
      'tp-locus02-zeta-bo.js',
      'tp-locus03-unbraided.js',
      'tp-locus04-aegis-nemesis-janus.js',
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

    // RP-TP-24: Embedded V2.1 archive carries base64 bodies for all 4 Frozen V2.1 participant materials
    const embeddedArchiveMatch = html.match(/<script id="td613-embedded-archive" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(embeddedArchiveMatch, 'RP-TP-24: Built TETRA-PRISM HTML must embed td613-embedded-archive');
    const embeddedArchive = JSON.parse(embeddedArchiveMatch[1].replace(/\\u003c/g, '<'));
    assert.equal(Object.keys(embeddedArchive.materials || {}).length, 4);
    for (const [mName, mInfo] of Object.entries(embeddedArchive.materials)) {
      assert.ok(mInfo.base64 && mInfo.base64.length > 100, `RP-TP-24: Material ${mName} must embed base64 body`);
    }

    // RP-TP-41 & RP-TP-43.1: --preserve-verifier-from-html preserves salt/verifier and computes PBKDF2-derived fingerprint
    const preservedPath = join(workDir, 'TETRA_PRISM_613_Preserved.html');
    execFileSync(process.execPath, [
      BUNDLER_PATH,
      preservedPath,
      '--preserve-verifier-from-html',
      outHtmlPath,
    ], { stdio: 'pipe' });
    const preservedHtml = readFileSync(preservedPath, 'utf8');
    const preservedMatch = preservedHtml.match(/<script id="td613-local-gate-verifier" type="application\/json">([\s\S]*?)<\/script>/);
    const preservedVerifier = JSON.parse(preservedMatch[1].replace(/\\u003c/g, '<'));
    assert.equal(preservedVerifier.salt_hex, verifierObj.salt_hex);
    assert.equal(preservedVerifier.verifier_hex, verifierObj.verifier_hex);
    assert.equal(preservedVerifier.key_fingerprint_sha256_prefix, verifierObj.key_fingerprint_sha256_prefix);
    const okPreserved = await verifyLocalGateSecret(disposableSecret, preservedVerifier);
    assert.equal(okPreserved.ok, true, 'Preserved verifier must verify original disposable secret');
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});
