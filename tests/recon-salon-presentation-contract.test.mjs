import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const FROZEN_COMMIT = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';
const root = process.cwd();
const salonDir = path.join(root, 'app', 'wild-field', 'recon-salon');
const docsDir = path.join(root, 'docs', 'research', 'wild-field', 'reconstruction-lab');
const engineDir = path.join(root, 'app', 'engine', 'recon-salon-v3');

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

test('Recon Salon Observatory HTML preserves branding, preflight, frozen lab-ui.js, and 7 V2.1 chambers in Room 5', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  assert.match(html, /<h1[^>]*>Recon Salon<\/h1>/);
  assert.match(html, /Wild Field Reconstruction Observatory/);
  assert.match(html, /<meta\s+name="robots"\s+content="noindex, nofollow, noarchive">/);
  assert.match(html, /id="td613-sitewide-reset-preflight"/);
  assert.match(html, /src="\.\.\/reconstruction-lab\/lab-ui\.js"/);
  assert.match(html, /src="\.\/observatory-app\.js"/);

  for (const tab of ['gates', 'open-v21', 'finite', 'hush', 'geometry', 'adversarial', 'salon']) {
    assert.ok(html.includes(`data-tab="${tab}"`), `Missing chamber tab: ${tab}`);
    assert.ok(html.includes(`id="tab-${tab}"`), `Missing chamber panel: ${tab}`);
  }

  for (const id of [
    'btn-run-gates', 'gates-status-banner', 'gates-grid', 'counterexamples-box', 'counterexamples-list',
    'btn-run-open-exp', 'btn-run-v21-campaign', 'open-exp-select', 'open-v21-output',
    'btn-run-finite', 'finite-output',
    'hush-source-input', 'hush-operator-select', 'btn-run-hush', 'btn-run-sight', 'hush-output',
    'btn-run-geometry', 'geometry-output',
    'btn-run-adversarial', 'adversarial-output',
    'btn-run-salon', 'salon-file-input', 'btn-load-valid-salon', 'btn-load-forged-salon',
    'salon-packet-input', 'salon-gt-salt', 'salon-params-salt', 'salon-trusted-keys',
    'salon-require-archived', 'btn-verify-salon-packet', 'salon-verify-output', 'salon-output',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing required lab-ui.js DOM id: ${id}`);
  }
});

test('Observatory preserves offline OFL fonts, TSFT optical field, [hidden] rule, Rest freeze, and zero remote CDN calls', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  const fontsCss = fs.readFileSync(path.join(salonDir, 'fonts.css'), 'utf8');
  const obsCss = fs.readFileSync(path.join(salonDir, 'observatory.css'), 'utf8');
  const obsApp = fs.readFileSync(path.join(salonDir, 'observatory-app.js'), 'utf8');

  assert.match(html, /href="\.\/fonts\.css"/);
  assert.match(html, /href="\.\/observatory\.css"/);
  assert.match(html, /id="observatory-field-canvas"/);
  assert.match(html, /id="btn-toggle-rest"/);
  assert.match(html, /id="btn-cycle-theme"/);
  assert.match(html, /id="btn-toggle-bridge"/);
  assert.match(html, /id="btn-clear-leave"/);
  assert.doesNotMatch(html, /https:\/\/fonts\.(googleapis|gstatic)\.com/i);
  assert.doesNotMatch(fontsCss, /https?:\/\//i);
  assert.match(obsCss, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(obsApp, /createObservatoryField/);
  assert.match(obsApp, /runLane1InputReconstruction/);
  assert.match(obsApp, /runLane2OutputReconstruction/);
  assert.match(obsApp, /runPostSelectionEraserLens/);
  assert.match(obsApp, /auditCounterpartyAperture/);
  assert.match(obsApp, /splitDigestCell32/);
  assert.match(obsApp, /scanCorpusE6Triplets/);
  assert.match(obsApp, /evaluateMultiEpochMoireAndLoschmidt/);
});

test('Recon Salon participant materials match committed frozen docs byte-for-byte', () => {
  for (const name of [
    'SALON_PARTICIPANT_SOP_V2_1.md',
    'EVIDENCE_CAPSULE_V2_1.md',
    'ADR_REGISTER_V2_1.md',
    'RECONCILED_DEFECT_REGISTER_V2_1.json',
  ]) {
    const srcBuf = fs.readFileSync(path.join(docsDir, name));
    const dstBuf = fs.readFileSync(path.join(salonDir, 'materials', name));
    assert.ok(srcBuf.equals(dstBuf), `Material byte mismatch for ${name}`);
  }
});

test('Recon Salon preview-provenance.json hashes match disk files, exact counts hold, and zero stale working-tree flags remain', () => {
  const prov = JSON.parse(fs.readFileSync(path.join(salonDir, 'preview-provenance.json'), 'utf8'));
  assert.equal(prov.frozen_source_commit, FROZEN_COMMIT);
  assert.equal(prov.preserved_ceilings?.hosted_frontier, 'HELD_PENDING_HUMAN_AUTHORIZATION');
  assert.equal(prov.preserved_ceilings?.western_horizon, 'AT_REST_GOLDEN_EGG_UNEARNED');
  assert.equal(prov.preserved_ceilings?.aperture_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
  assert.ok(Array.isArray(prov.files) && prov.files.length >= 20, 'Expected full provenance file list');
  assert.equal(prov.counts.frozen_files, 20, 'Exact 20 frozen files must be counted');
  assert.equal(
    prov.counts.frozen_files + prov.counts.v3_engine_files + prov.counts.presentation_files,
    prov.counts.total_tracked_files,
    'Classification counts must sum to total_tracked_files',
  );

  const rawProv = JSON.stringify(prov);
  assert.doesNotMatch(rawProv, /working-tree-unmerged/, 'No stale working-tree-unmerged provenance status');

  for (const entry of prov.files) {
    const diskPath = path.join(root, entry.repo_path);
    assert.ok(fs.existsSync(diskPath), `Missing file in provenance: ${entry.repo_path}`);
    assert.equal(sha256File(diskPath), entry.sha256, `SHA-256 mismatch for ${entry.repo_path}`);
  }
});

test('Clean-house architectural & OPSEC hygiene: zero invented lore, cover-blowing badges, Gate-F leakage, or GPTZero verdicts', () => {
  const activeUiFiles = [
    path.join(salonDir, 'index.html'),
    path.join(salonDir, 'observatory.css'),
    path.join(salonDir, 'observatory-field.js'),
    path.join(salonDir, 'observatory-concepts.js'),
    path.join(salonDir, 'observatory-app.js'),
    path.join(salonDir, 'bell-archive', 'index.html'),
    path.join(root, 'app', 'wild-field', 'index.html'),
    path.join(engineDir, 'bell-archive', 'forensics.js'),
    path.join(engineDir, 'bell-archive', 'bridge.js'),
    path.join(engineDir, 'observatory', 'aperture-dual-recon.js'),
    path.join(engineDir, 'observatory', 'carbon-upgrades.js'),
    path.join(engineDir, 'observatory', 'symbiotic-packets.js'),
    path.join(engineDir, 'observatory', 'custody-exit.js'),
    path.join(engineDir, 'observatory', 'archive-identity.js'),
  ];

  const bannedUiPatterns = [
    { re: /\bOperahouse\b/i, name: 'Invented Operahouse lore' },
    { re: /\bThe Midnight Line\b/i, name: 'Invented Midnight Line lore' },
    { re: /\bLatifa 3D\b/i, name: 'Invented Latifa 3D avatar lore' },
    { re: /\bWhistleblower\b/i, name: 'Cover-blowing Whistleblower UI chrome' },
    { re: /\bGPT-6 Leak\b/i, name: 'GPT-6 Leak button chrome' },
    { re: /AI_REWRITTEN_HUMAN_INPUT_DETECTED/, name: 'GPTZero verdict label' },
    { re: /anthropic-dangerous-direct-browser-access/i, name: 'Dangerous CORS browser header' },
  ];

  for (const filePath of activeUiFiles) {
    const src = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(root, filePath);
    for (const { re, name } of bannedUiPatterns) {
      if (re.source.includes('Operahouse') && rel.endsWith('bridge.js')) continue; // bridge.js checks the anti-equivalence formula OPERAHOUSE != OPERA
      assert.doesNotMatch(src, re, `${name} found in ${rel}`);
    }
    if (!rel.endsWith('symbiotic-packets.js') && !rel.endsWith('observatory-concepts.js') && !rel.endsWith('forensics.js')) {
      const cleaned = rel.endsWith('bridge.js') ? src.replace(/runLatifaInquiryReserveSuite|kind === 'latifa'/g, '') : src;
      assert.doesNotMatch(cleaned, /\b(Tawanna|Atilla|O'Malley|Latifa)\b/i, `Performer/operator name leaked into ${rel}`);
    }
  }

  // Ensure new Observatory & Bridge modules do NOT import Gate-F HELD_OUT_NOVEL_PERTURBATIONS or invent sheens
  for (const modPath of [
    path.join(engineDir, 'bell-archive', 'bridge.js'),
    path.join(engineDir, 'bell-archive', 'forensics.js'),
    path.join(engineDir, 'observatory', 'aperture-dual-recon.js'),
    path.join(salonDir, 'observatory-app.js'),
  ]) {
    const src = fs.readFileSync(modPath, 'utf8');
    assert.doesNotMatch(src, /HELD_OUT_NOVEL_PERTURBATIONS/, `Gate-F leakage in ${path.basename(modPath)}`);
    assert.doesNotMatch(src, /expectedSheenPrior/, `Invented LLM sheen scalar in ${path.basename(modPath)}`);
    assert.doesNotMatch(src, /9B07D8B|X6ZNK5NO51|Khona\u200Clit-po|\u{10D613}/u, `Live Safe Harbor personal binding in ${path.basename(modPath)}`);
  }

  const symSrc = fs.readFileSync(path.join(engineDir, 'observatory', 'symbiotic-packets.js'), 'utf8');
  assert.doesNotMatch(symSrc, /['"]anthropic-dangerous-direct-browser-access['"]\s*:/, 'Must not transmit prohibited Anthropic header');
});

test('vercel.json and GitHub Pages de-publish Recon Salon cleanly while preserving Git source', async () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(vercel.git?.deploymentEnabled, false);

  const reconRedirects = (vercel.redirects || []).filter((r) => r.source === '/wild-field/recon-salon');
  assert.equal(reconRedirects.length, 0, 'De-published Recon Salon must not carry a public redirect');

  const bellHijacks = (vercel.redirects || []).filter((r) => /bell-archive/i.test(String(r.destination || '')));
  assert.equal(bellHijacks.length, 0, 'Must not redirect /wild-field/recon-salon/ to /bell-archive/');

  const sources = (vercel.redirects || []).map((r) => r.source);
  assert.equal(new Set(sources).size, sources.length, 'vercel.json redirects must contain zero duplicate sources');

  const rewrites = vercel.rewrites || [];
  const appFallbackIdx = rewrites.findIndex((r) => r.source === '/app/(.*)');
  const catchAllIdx = rewrites.findIndex((r) => r.source === '/(.*)');
  assert.ok(appFallbackIdx >= 0 && catchAllIdx > appFallbackIdx, 'vercel.json must retain /app/(.*) and /(.*) fallbacks');
  for (const depubSource of [
    '/wild-field/recon-salon',
    '/wild-field/recon-salon/',
    '/wild-field/recon-salon/(.*)',
    '/app/wild-field/recon-salon/(.*)',
    '/wild-field/reconstruction-lab/(.*)',
    '/app/wild-field/reconstruction-lab/(.*)',
    '/engine/recon-salon-v3/(.*)',
    '/engine/reconstruction-lab/(.*)',
  ]) {
    const idx = rewrites.findIndex((r) => r.source === depubSource);
    assert.ok(idx >= 0 && idx < appFallbackIdx, `Missing or misordered 410 Gone de-publication rewrite for ${depubSource}`);
    assert.equal(rewrites[idx].destination, '/api/khonapolit?operation=recon-salon-depublished');
  }

  assert.equal(rewrites.find((r) => r.source === '/wild-field/')?.destination, '/app/wild-field/index.html');
  const wildField = fs.readFileSync(path.join(salonDir, '..', 'index.html'), 'utf8');
  assert.doesNotMatch(wildField, /href="\/wild-field\/recon-salon\/"/, 'Public Wild Field directory must not link to de-published Recon Salon');
  assert.match(wildField, /href="\/the-same-floor-twice"/);

  const llmsTxt = fs.readFileSync(path.join(root, 'app', 'llms.txt'), 'utf8');
  assert.doesNotMatch(llmsTxt, /\/wild-field\/recon-salon\//, 'Public llms.txt must not advertise de-published Recon Salon');

  const pagesWorkflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.match(pagesWorkflow, /rm -rf \.\/app\/wild-field\/recon-salon \.\/app\/wild-field\/reconstruction-lab \.\/app\/engine\/recon-salon-v3 \.\/app\/engine\/reconstruction-lab/);

  const { default: khonapolitHandler } = await import('../api/khonapolit.js');
  const hdrs = {};
  let body = '';
  const res = { statusCode: 200, setHeader(k, v) { hdrs[k.toLowerCase()] = v; }, end(c) { body = String(c || ''); } };
  khonapolitHandler({ method: 'GET', url: '/api/khonapolit?operation=recon-salon-depublished', headers: { accept: 'text/html' } }, res);
  assert.equal(res.statusCode, 410);
  assert.match(hdrs['cache-control'], /no-store/);
  assert.match(hdrs['x-robots-tag'], /noindex/);
  assert.match(body, /Recon Salon is not publicly deployed/);
});

test('RS-1861-R06 & R07: Standalone offline bundle embeds exact byte-identical V2.1 materials + provenance and Observatory cleanly separates 5 exit/rest operations', () => {
  const obsApp = fs.readFileSync(path.join(salonDir, 'observatory-app.js'), 'utf8');
  const obsHtml = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  assert.match(obsHtml, /id="exit-modal"/);
  assert.match(obsHtml, /id="btn-pause-field-only"/);
  assert.doesNotMatch(obsApp, /sessionStorage\.clear\s*\(\)/, 'Must never wipe unrelated sessionStorage');
  assert.match(obsApp, /td613-embedded-archive/);
  assert.match(obsApp, /clearScopedObservatoryStorage/);
  assert.match(obsApp, /scrubV21ChamberDom/);

  // Zero wallet credentials or external seed phrases in Observatory modules (Section V reserved modality posture)
  for (const fname of ['symbiotic-packets.js', 'custody-exit.js', 'carbon-upgrades.js', 'aperture-dual-recon.js']) {
    const src = fs.readFileSync(path.join(engineDir, 'observatory', fname), 'utf8');
    assert.doesNotMatch(src, /\b(bip39|seed_phrase|mnemonic_phrase|xprv|wif_key)\b/i);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rs-offline-r07-'));
  const outHtml = path.join(tmpDir, 'Recon_Salon_Observatory_Isolated.html');
  try {
    execFileSync(process.execPath, [path.join(root, 'scripts', 'build-recon-salon-offline.mjs'), outHtml], {
      cwd: root,
      stdio: 'pipe',
    });
    const html = fs.readFileSync(outHtml, 'utf8');
    const m = html.match(/<script id="td613-embedded-archive" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(m, 'Offline bundle must embed td613-embedded-archive JSON payload');
    const archive = JSON.parse(m[1].replace(/\\u003c/g, '<'));
    assert.equal(archive.schema, 'td613.recon-salon.embedded-archive/v1');
    assert.equal(archive.self_contained, true);
    assert.equal(archive.previewProvenance.counts.frozen_files, 20);
    for (const name of [
      'SALON_PARTICIPANT_SOP_V2_1.md',
      'EVIDENCE_CAPSULE_V2_1.md',
      'ADR_REGISTER_V2_1.md',
      'RECONCILED_DEFECT_REGISTER_V2_1.json',
    ]) {
      const entry = archive.materials[name];
      assert.ok(entry && entry.base64, `Embedded archive missing ${name}`);
      const decoded = Buffer.from(entry.base64, 'base64');
      const expected = fs.readFileSync(path.join(docsDir, name));
      assert.ok(decoded.equals(expected), `Embedded base64 bytes mismatch committed ${name}`);
      assert.equal(sha256File(path.join(docsDir, name)), entry.sha256);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
