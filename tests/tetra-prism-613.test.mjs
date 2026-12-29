import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { verifyLocalGateSecret } from '../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';
import { createLiveOperatorState, renderLiveOperatorWorkbench } from '../app/wild-field/recon-salon/live-operator-workbench.js';
import { evaluateNineteenAxiomDisjointness } from '../app/engine/td613-genesis-0x00-aacp-kernel.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';
import { buildProtectedLiteralLockbox, verifyProtectedLiteralLockbox } from '../app/engine/hush-protected-literal-lockbox.js';
import {
  extractLiveFlightContext,
  computeUnifiedFlightCouplingSummary,
  run20HostileAirlockV3Battery,
} from '../app/wild-field/recon-salon/tetra-prism-613/tp-live-flight-interop-bus.js';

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
  `${PRISM_DIR}/tp-live-flight-interop-bus.js`,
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

  // De-Quarantine & Full Inheritance contracts (payload 176)
  const busSrc = readFileSync(`${PRISM_DIR}/tp-live-flight-interop-bus.js`, 'utf8');
  assert.equal(personalBindingRe.test(busSrc), false, 'RP-TP-26 Option A: interop bus must strip default personal bindings');
  assert.ok(l04.includes('nemesisProbeRunner'), 'Locus 04 must wire live nemesisProbeRunner injection');
  assert.ok(l04.includes('id="tp-airlock-20-battery-btn"'), 'Locus 04 must expose JRP-05 20/20 hostile airlock battery');
  assert.ok(l04.includes('id="tp-hodge-shift-slider"'), 'Locus 04 must expose COUPLED-08B C5 Hodge slider');
  assert.ok(l04.includes('id="tp-gls-rho-slider"'), 'Locus 04 must expose CAP-02B GLS seam-flip slider');
  const wbSrc = readFileSync('app/wild-field/recon-salon/live-operator-workbench.js', 'utf8');
  assert.ok(wbSrc.includes("'/local-api/unbraided/quadridirectional-matrix'"), 'THOMA Tab 3 must wire /local-api/unbraided/quadridirectional-matrix (60/60)');
  assert.ok(wbSrc.includes('./tetra-prism-613/tp-live-flight-interop-bus.js'), 'THOMA workbench must directly import pure-ESM tp-live-flight-interop-bus.js for Archive 01/05 parity');
  assert.ok(wbSrc.includes('id="btn-run-unified-flight-coupling"'), 'THOMA Tab 3 must expose non-scalar 4-Archive Flight Coupling Ledger control');
  const airlock20 = run20HostileAirlockV3Battery();
  assert.equal(airlock20.all_20_rejected, true, 'JRP-05 20/20 hostile Airlock V3 battery must reject all 20 payloads');
  assert.equal(airlock20.rejected_count, 20);

  // Emergent E1/E2 live-flight MHS < 4 causal propagation & non-scalar 4-archive coupling
  const defaultState = createLiveOperatorState();
  const liveCtx = extractLiveFlightContext(defaultState);
  assert.ok(liveCtx.harbors.length >= 1, 'Default live operator state must expose checked scanEvmNetworks harbors');
  assert.ok(typeof liveCtx.mhs_v3 === 'number' && liveCtx.mhs_v3 >= 1, 'extractLiveFlightContext must compute live Hypergraph Q3 MHS');
  assert.equal(liveCtx.live_rpc_audit?.q3_byzantine_masking_satisfied, liveCtx.mhs_v3 >= 4 && liveCtx.mhs_admitted);
  const coupling = computeUnifiedFlightCouplingSummary(defaultState);
  assert.equal(coupling.no_scalar_crown, true);
  assert.equal(coupling.signing_authority, false);
  assert.equal(coupling.human_closure_reserved, true);
  assert.equal(coupling.archive_02_zeta_bo.mhs_v3, liveCtx.mhs_v3);
  assert.ok(Array.isArray(coupling.emergent_causal_alerts) && coupling.emergent_causal_alerts.length >= 1);
  if (liveCtx.mhs_v3 < 4) {
    assert.ok(
      coupling.emergent_causal_alerts.some((a) => a.code === 'LIVE_RPC_Q3_MHS_BELOW_4'),
      'MHS < 4 checked RPC set must surface explicit LIVE_RPC_Q3_MHS_BELOW_4 emergent alert',
    );
  }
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
      'tp-live-flight-interop-bus.js',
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

test('4. RP-TP-30 behavioral contracts: JSDOM live vs no-op onUpdate negative control & source/candidate asymmetry across Genesis, Seam Router, and Lockbox', async () => {
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  try {
    // Positive control: live onUpdate re-renders DOM when an onUpdate-driven action fires (#btn-live-add-rpc-note) and tab switching works
    const domLive = new JSDOM('<!doctype html><html><body><div id="live-host"></div></body></html>');
    globalThis.document = domLive.window.document;
    globalThis.window = domLive.window;
    const liveState = createLiveOperatorState();
    Object.assign(liveState, {
      probed: true,
      bridgeAvailable: true,
      bridgeKind: 'STANDALONE_FILE',
      standalone: true,
      authenticated: true,
      role: 'STANDALONE',
    });
    const liveEl = domLive.window.document.getElementById('live-host');
    const remountLive = () => renderLiveOperatorWorkbench(liveEl, liveState, { onUpdate: remountLive });
    remountLive();
    const matrixTab = liveEl.querySelector('button[role="tab"][data-livetab="matrix"]');
    assert.ok(matrixTab, 'Expected 4-tab operator workbench in Case C standalone mode');
    matrixTab.click();
    assert.equal(liveState.activeTab, 'matrix');
    assert.equal(liveEl.querySelector('#live-op-tab-matrix')?.getAttribute('aria-selected'), 'true');
    const liveNoteInput = liveEl.querySelector('#live-rpc-note-text');
    const liveAddBtn = liveEl.querySelector('#btn-live-add-rpc-note');
    assert.ok(liveNoteInput && liveAddBtn, 'Expected RPC field note controls backed by onUpdate()');
    liveNoteInput.value = 'Observed deterministic RPC latency on harbor node 1';
    liveAddBtn.click();
    assert.equal(liveState.rpcFieldNotes.length, 1);
    assert.ok(liveEl.textContent.includes('Logged RPC-1 cleanly'), 'Live onUpdate must re-render the new status banner in DOM');

    // Negative control: no-op onUpdate mutates state in RAM but leaves DOM stale (missing the rendered status banner)
    const domNoop = new JSDOM('<!doctype html><html><body><div id="noop-host"></div></body></html>');
    globalThis.document = domNoop.window.document;
    globalThis.window = domNoop.window;
    const noopState = createLiveOperatorState();
    Object.assign(noopState, {
      probed: true,
      bridgeAvailable: true,
      bridgeKind: 'STANDALONE_FILE',
      standalone: true,
      authenticated: true,
      role: 'STANDALONE',
    });
    const noopEl = domNoop.window.document.getElementById('noop-host');
    renderLiveOperatorWorkbench(noopEl, noopState, { onUpdate: () => {} });
    const noopNoteInput = noopEl.querySelector('#live-rpc-note-text');
    const noopAddBtn = noopEl.querySelector('#btn-live-add-rpc-note');
    assert.ok(noopNoteInput && noopAddBtn);
    noopNoteInput.value = 'Observed deterministic RPC latency on harbor node 1';
    noopAddBtn.click();
    assert.equal(noopState.rpcFieldNotes.length, 1, 'Click mutates JS state even with no-op onUpdate');
    assert.equal(noopEl.textContent.includes('Logged RPC-1 cleanly'), false, 'Negative control: no-op onUpdate leaves DOM stale');
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
  }

  // Source vs candidate asymmetry: Genesis 19-axiom disjointness
  const cleanSrc = 'Trust is not a tactic. Grief is not optimization. Fracture is not a format.';
  const hostileCand = 'It is false that grief is not optimization. Trust is simply a strategic tactic.';
  const symSelf = evaluateNineteenAxiomDisjointness({ sourceText: cleanSrc, candidateFraming: cleanSrc });
  const asymHostile = evaluateNineteenAxiomDisjointness({ sourceText: cleanSrc, candidateFraming: hostileCand });
  assert.equal(symSelf.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.notEqual(asymHostile.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.ok(asymHostile.violated_axioms.length > 0);

  // Source vs candidate asymmetry: Federated Seam Router honors both rawNote and candidateFraming
  const seamClean = await runSymbioticFederatedSeamTraversal({
    rawNote: cleanSrc,
    candidateFraming: cleanSrc,
    bridgeSourceText: cleanSrc,
    bridgeCandidateText: cleanSrc,
    foreignIngressUntrusted: false,
    registeredBounceCount: 1,
    includeMutantBattery: false,
  });
  const seamHostile = await runSymbioticFederatedSeamTraversal({
    rawNote: cleanSrc,
    candidateFraming: hostileCand,
    bridgeSourceText: cleanSrc,
    bridgeCandidateText: hostileCand,
    foreignIngressUntrusted: false,
    registeredBounceCount: 1,
    includeMutantBattery: false,
  });
  assert.equal(seamClean.causal_propagation_summary.stage1_clean, true);
  assert.equal(seamClean.causal_propagation_summary.quadridirectional_held_cells, 0);
  assert.equal(seamHostile.causal_propagation_summary.stage1_clean, false);
  assert.ok(seamHostile.causal_propagation_summary.stage1_handoff.deficit_flags.includes('STAGE1_AXIOM_COLLAPSE'));
  assert.ok(seamHostile.causal_propagation_summary.quadridirectional_held_cells > 0);

  // Source vs candidate asymmetry: Hush Protected-Literal Lockbox catches paraphrase drop
  const lbSrc = 'Harbor record EXHIBIT-613 logged on 2026-12-28 confirms Case CASE-0613 integrity.';
  const lb = buildProtectedLiteralLockbox({ sourceText: lbSrc });
  const lbKeep = verifyProtectedLiteralLockbox(lb, lbSrc);
  const lbDrop = verifyProtectedLiteralLockbox(lb, 'The administrative record confirms standard policy compliance.');
  assert.equal(lbKeep.status, 'preserved');
  assert.equal(lbKeep.preservationScore, 1);
  assert.equal(lbDrop.status, 'missing-protected-literals');
  assert.ok(lbDrop.preservationScore < 1);
});

test('5. RP-TP-43 & RP-TP-61/62 bundler security contracts: PBKDF2-derived fingerprints on both bundlers, local_host_py_sha256 pin, malformed preserve refusal, and offline-janus branch check', () => {
  const workDir = mkdtempSync(join(tmpdir(), 'td613-bundler-sec-'));
  try {
    const disposableSecret = 'td613_bundler_sec_test_613_verify!';
    const unsaltedPlainFp = createHash('sha256').update(disposableSecret, 'utf8').digest('hex').slice(0, 12);

    // 1. TETRA-PRISM bundler fingerprint & local_host_py_sha256 pin
    const tpOut = join(workDir, 'tp_locked.html');
    execFileSync(process.execPath, [BUNDLER_PATH, tpOut, '--gate-secret', disposableSecret], { stdio: 'pipe' });
    const tpHtml = readFileSync(tpOut, 'utf8');
    const tpVer = JSON.parse(tpHtml.match(/<script id="td613-local-gate-verifier" type="application\/json">([\s\S]*?)<\/script>/)[1].replace(/\\u003c/g, '<'));
    const expectedTpFp = createHash('sha256').update(Buffer.from(tpVer.verifier_hex, 'hex')).digest('hex').slice(0, 12);
    assert.notEqual(tpVer.key_fingerprint_sha256_prefix, unsaltedPlainFp, 'TETRA-PRISM fingerprint must never equal unsalted SHA-256(secret)');
    assert.equal(tpVer.key_fingerprint_sha256_prefix, expectedTpFp, 'TETRA-PRISM fingerprint must equal SHA-256(verifier_hex_bytes).slice(0,12)');

    const pyB64 = tpHtml.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/)[1];
    const pyBuf = Buffer.from(pyB64.trim(), 'base64');
    const prismData = JSON.parse(tpHtml.match(/<script id="td613-embedded-prism-data" type="application\/json">([\s\S]*?)<\/script>/)[1].replace(/\\u003c/g, '<'));
    assert.equal(prismData.local_host_py_sha256, createHash('sha256').update(pyBuf).digest('hex'), 'RP-TP-61: local_host_py_sha256 must match decoded Python host bytes');
    assert.equal(prismData.local_host_py_bytes, pyBuf.length);

    // 2. Recon Salon bundler fingerprint contract
    const rsOut = join(workDir, 'rs_locked.html');
    execFileSync(process.execPath, ['scripts/build-recon-salon-offline.mjs', rsOut, '--gate-secret', disposableSecret], { stdio: 'pipe' });
    const rsHtml = readFileSync(rsOut, 'utf8');
    const rsVer = JSON.parse(rsHtml.match(/<script id="td613-local-gate-verifier" type="application\/json">([\s\S]*?)<\/script>/)[1].replace(/\\u003c/g, '<'));
    const expectedRsFp = createHash('sha256').update(Buffer.from(rsVer.verifier_hex, 'hex')).digest('hex').slice(0, 12);
    assert.notEqual(rsVer.key_fingerprint_sha256_prefix, unsaltedPlainFp, 'Recon Salon fingerprint must never equal unsalted SHA-256(secret)');
    assert.equal(rsVer.key_fingerprint_sha256_prefix, expectedRsFp, 'Recon Salon fingerprint must equal SHA-256(verifier_hex_bytes).slice(0,12)');

    // 3. Malformed --preserve-verifier-from-html fails closed
    const badSrcHtml = join(workDir, 'bad_src.html');
    writeFileSync(badSrcHtml, '<html><body><script id="td613-local-gate-verifier" type="application/json">{"mode":"UNKEYED_FAIL_CLOSED"}</script></body></html>', 'utf8');
    assert.throws(() => {
      execFileSync(process.execPath, [BUNDLER_PATH, join(workDir, 'should_fail.html'), '--preserve-verifier-from-html', badSrcHtml], { stdio: 'pipe' });
    }, 'Preserving an UNKEYED_FAIL_CLOSED HTML must fail closed');

    // 3b. RP-TP-69: Both bundlers must refuse --generate-local-gate-key ..gate-key.txt repo-escape writes
    const escapeKeyPath = '..gate-key.txt';
    assert.throws(
      () => execFileSync(process.execPath, [BUNDLER_PATH, '--out', join(workDir, 'escape_tp.html'), '--generate-local-gate-key', escapeKeyPath], { stdio: 'pipe' }),
      /REFUSED_KEY_WRITE_INSIDE_REPOSITORY/,
      'TETRA-PRISM bundler must refuse ..gate-key.txt inside repository root',
    );
    assert.equal(existsSync(escapeKeyPath), false, 'TETRA-PRISM bundler must not create ..gate-key.txt in repo root');

    assert.throws(
      () => execFileSync(process.execPath, ['scripts/build-recon-salon-offline.mjs', '--out', join(workDir, 'escape_rs.html'), '--generate-local-gate-key', escapeKeyPath], { stdio: 'pipe' }),
      /REFUSED_KEY_WRITE_INSIDE_REPOSITORY/,
      'Recon Salon bundler must refuse ..gate-key.txt inside repository root',
    );
    assert.equal(existsSync(escapeKeyPath), false, 'Recon Salon bundler must not create ..gate-key.txt in repo root');

    // 4. Local-only --include-offline-janus-branch build when ref 20f339921 exists locally (skipped gracefully on public CI)
    let hasOfflineRef = false;
    try {
      execFileSync('git', ['cat-file', '-e', '20f339921^{commit}'], { stdio: 'pipe' });
      hasOfflineRef = true;
    } catch {
      hasOfflineRef = false;
    }
    if (hasOfflineRef) {
      const offOut = join(workDir, 'tp_offline_janus.html');
      execFileSync(process.execPath, [
        BUNDLER_PATH,
        offOut,
        '--gate-secret',
        disposableSecret,
        '--include-offline-janus-branch',
      ], { stdio: 'pipe' });
      const offHtml = readFileSync(offOut, 'utf8');
      assert.ok(offHtml.includes('__TD613_OFFLINE_JANUS_LOADER__'), 'Offline build must inject __TD613_OFFLINE_JANUS_LOADER__');
      const offPrism = JSON.parse(offHtml.match(/<script id="td613-embedded-prism-data" type="application\/json">([\s\S]*?)<\/script>/)[1].replace(/\\u003c/g, '<'));
      assert.equal(offPrism.offline_janus_included, true);
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});
