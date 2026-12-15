import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const FROZEN_COMMIT = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';
const root = process.cwd();
const salonDir = path.join(root, 'app', 'wild-field', 'recon-salon');
const docsDir = path.join(root, 'docs', 'research', 'wild-field', 'reconstruction-lab');

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

test('Recon Salon presentation HTML preserves branding, preflight, frozen lab-ui.js, and 7 chambers', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  assert.match(html, /<h1>Recon Salon<\/h1>/);
  assert.match(html, /Wild Field Reconstruction Laboratory/);
  assert.match(html, /<meta\s+name="robots"\s+content="noindex, nofollow, noarchive">/);
  assert.match(html, /id="td613-sitewide-reset-preflight"/);
  assert.match(html, /src="\.\.\/reconstruction-lab\/lab-ui\.js"/);
  assert.match(html, /src="\.\/recon-salon-presentation\.js"/);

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

test('Recon Salon v2.0.0 spatial layer preserves offline OFL fonts, WebGL/Canvas stage, Rest freeze, and zero remote CDN calls', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  const fontsCss = fs.readFileSync(path.join(salonDir, 'fonts.css'), 'utf8');
  const presJs = fs.readFileSync(path.join(salonDir, 'recon-salon-presentation.js'), 'utf8');

  assert.match(html, /href="\.\/fonts\.css"/);
  assert.match(html, /id="salon-webgl"/);
  assert.match(html, /id="salon-stage"/);
  assert.match(html, /id="btn-toggle-rest"/);
  assert.match(html, /id="btn-register-jewel"/);
  assert.doesNotMatch(html, /https:\/\/fonts\.(googleapis|gstatic)\.com/i);
  assert.doesNotMatch(fontsCss, /https?:\/\//i);
  assert.match(presJs, /runLatifaInquiryReserveSuite/);
  assert.match(presJs, /salon-latifa-dancer\.js/);
  assert.match(presJs, /salon-webgl-field\.js/);
  assert.match(presJs, /salon-chambers-canvas\.js/);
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

test('Recon Salon preview-provenance.json hashes match disk files and preserve ceilings', () => {
  const prov = JSON.parse(fs.readFileSync(path.join(salonDir, 'preview-provenance.json'), 'utf8'));
  assert.equal(prov.frozen_source_commit, FROZEN_COMMIT);
  assert.equal(prov.preserved_ceilings?.hosted_frontier, 'HELD_PENDING_HUMAN_AUTHORIZATION');
  assert.equal(prov.preserved_ceilings?.western_horizon, 'AT_REST_GOLDEN_EGG_UNEARNED');
  assert.equal(prov.preserved_ceilings?.aperture_replay_stability, 'HELD_NOT_YET_WITNESSED');
  assert.ok(Array.isArray(prov.files) && prov.files.length >= 20, 'Expected full provenance file list');

  for (const entry of prov.files) {
    const diskPath = path.join(root, entry.repo_path);
    assert.ok(fs.existsSync(diskPath), `Missing file in provenance: ${entry.repo_path}`);
    assert.equal(sha256File(diskPath), entry.sha256, `SHA-256 mismatch for ${entry.repo_path}`);
  }
});

test('Recon Salon V3 five-plane overlay preserves V2.1 archive toggle and P-044 register separation', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  const presJs = fs.readFileSync(path.join(salonDir, 'recon-salon-presentation.js'), 'utf8');
  const v3Ui = fs.readFileSync(path.join(salonDir, 'salon-v3-instruments.js'), 'utf8');

  assert.match(html, /id="v3-plane-nav"/);
  assert.match(html, /id="v21-chamber-nav"/);
  assert.match(html, /id="btn-workspace-mode"/);
  assert.match(html, /id="v3-workbench"/);
  for (const p of ['p1', 'p2', 'p3', 'p4', 'p5']) {
    assert.ok(html.includes(`data-plane="${p}"`), `Missing V3 plane tab: ${p}`);
  }

  assert.match(presJs, /salon-v3-instruments\.js/);
  assert.match(presJs, /salon-play-arena\.js/);
  assert.match(presJs, /switchWorkspaceMode/);
  assert.match(presJs, /switchV3Plane/);
  assert.match(v3Ui, /\.\.\/\.\.\/engine\/recon-salon-v3\/index\.js/);
  assert.match(v3Ui, /runP044RegisterInvarianceAssay/);
  // P-044 purity: presentation UI controller must never compute using DOM register strings as scientific input
  assert.doesNotMatch(presJs, /computePlane\([^)]*registerIdx/);
});

test('OPERAHOUSE != OPERA != PERFORMER: zero hardcoded performer names in active Recon Salon UI & round engine', () => {
  const html = fs.readFileSync(path.join(salonDir, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(salonDir, 'styles.css'), 'utf8');
  const presJs = fs.readFileSync(path.join(salonDir, 'recon-salon-presentation.js'), 'utf8');
  const arenaJs = fs.readFileSync(path.join(salonDir, 'salon-play-arena.js'), 'utf8');
  const v3Ui = fs.readFileSync(path.join(salonDir, 'salon-v3-instruments.js'), 'utf8');
  const chambJs = fs.readFileSync(path.join(salonDir, 'salon-chambers-canvas.js'), 'utf8');
  const roundJs = fs.readFileSync(path.join(root, 'app', 'engine', 'recon-salon-v3', 'salon-round-engine.js'), 'utf8');
  const p5Js = fs.readFileSync(path.join(root, 'app', 'engine', 'recon-salon-v3', 'plane5-exchange-p044.js'), 'utf8');

  assert.match(html, /id="play-arena"/);
  assert.match(html, /id="workspace-switcher"/);
  assert.match(html, /id="btn-mobile-tools"/);
  assert.match(html, /id="whisper-actions"/);
  assert.match(css, /html\[data-workspace="PLAY_SALON"\]/);
  assert.match(css, /font-size:\s*16px;/);
  assert.match(presJs, /if \(app\.workspaceMode === 'PLAY_SALON'\)[\s\S]*PLAY SALON · BLIND RECONSTRUCTION ARENA/);
  assert.doesNotMatch(html, /ChatGPT/i, 'index.html must stay model-agnostic');
  assert.doesNotMatch(arenaJs, /ChatGPT/i, 'salon-play-arena.js must stay model-agnostic and derive labels from selected model');
  assert.match(roundJs, /Custom Model…/);
  assert.match(p5Js, /'VELVET_STAGE'/);
  assert.doesNotMatch(p5Js, /LATIFA_VELVET/);
  assert.doesNotMatch(presJs, /LATIFA_VELVET/);

  const forbiddenAll = /\b(Tawanna|Atilla|O'Malley|Latifa|Carbon)\b/i;
  for (const [label, src] of [
    ['index.html', html],
    ['styles.css', css],
    ['salon-play-arena.js', arenaJs],
    ['salon-v3-instruments.js', v3Ui],
    ['salon-chambers-canvas.js', chambJs],
    ['salon-round-engine.js', roundJs],
  ]) {
    assert.doesNotMatch(src, forbiddenAll, `Performer name leaked into ${label}`);
  }
  assert.doesNotMatch(presJs, /\b(Tawanna|Atilla|O'Malley|Carbon)\b/i, 'Performer name leaked into recon-salon-presentation.js');
});

test('vercel.json routes /wild-field/recon-salon cleanly while preserving deploymentEnabled=false', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(vercel.git?.deploymentEnabled, false);

  const redirect = (vercel.redirects || []).find((r) => r.source === '/wild-field/recon-salon');
  assert.equal(redirect?.destination, '/wild-field/recon-salon/');

  const rewrites = vercel.rewrites || [];
  assert.equal(vercel.redirects.find((r) => r.source === '/wild-field')?.destination, '/wild-field/');
  assert.equal(rewrites.find((r) => r.source === '/wild-field/')?.destination, '/app/wild-field/index.html');
  const wildField = fs.readFileSync(path.join(salonDir, '..', 'index.html'), 'utf8');
  assert.match(wildField, /href="\/wild-field\/recon-salon\/"/);
  assert.match(wildField, /href="\/the-same-floor-twice"/);
  assert.ok(
    rewrites.some((r) => r.source === '/(.*)' && r.destination === '/app/$1'),
    'vercel.json must retain the /(.*) -> /app/$1 catch-all rewrite',
  );
});
