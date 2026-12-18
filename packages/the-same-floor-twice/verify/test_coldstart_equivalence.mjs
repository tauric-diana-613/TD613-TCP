#!/usr/bin/env node
/**
 * Cold-Start vs. Live Apply Equivalence & Bundle Freshness Suite (`TSFT-09`, `TSFT-10`)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { DEFAULT_EXHIBITION_SPEC } from '../src/app/exhibition-spec.mjs';
import { compileFromInput, AIX_DRAFT_EXAMPLES } from '../src/app/aix-ingestor.mjs';
import { createExhibitionState } from '../src/app/state.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function snapshotSemanticState(st) {
  return {
    title: st.spec.title,
    register: st.register,
    tieMode: st.tieMode,
    optic: st.layers.underlightOptic,
    sigma: { x: st.sigma.x.map(String), y: st.sigma.y.map(String) },
    floor_digest: st.floor.digest,
    start_floor_digest: st.startFloor.digest,
    cumulative_flips: st.cumulativeFlips,
    edge_scars: st.edgeScars.size,
    cupola_digest: st.cupola.digest,
    source_custody_sha: st.spec.sourceDraft?.sourceCustody?.raw_sha256 || null,
    compare_flips: st.spec.sourceDraft?.compare?.flips_between_drafts ?? 0
  };
}

const results = { schema: 'wildfield.same-floor.coldstart-freshness-test/v2', checks: [], empirical_credit: 0 };

// 1. TSFT-09 Cold-start vs live apply equivalence across 5 state scenarios
const scenarios = [
  { name: 'written_spec', input: AIX_DRAFT_EXAMPLES.writtenSpec, compareTo: null },
  { name: 'paired_html_v1_v2', input: AIX_DRAFT_EXAMPLES.renderedHtml, compareTo: AIX_DRAFT_EXAMPLES.earlierHtmlDraft },
  { name: 'identical_pair', input: AIX_DRAFT_EXAMPLES.renderedHtml, compareTo: AIX_DRAFT_EXAMPLES.renderedHtml },
  { name: 'reversed_html_v2_v1', input: AIX_DRAFT_EXAMPLES.earlierHtmlDraft, compareTo: AIX_DRAFT_EXAMPLES.renderedHtml },
  { name: 'reset_to_default', input: null, compareTo: null }
];

const equivDetails = [];
for (const sc of scenarios) {
  const spec = sc.input ? compileFromInput(sc.input, { compareTo: sc.compareTo }).spec : DEFAULT_EXHIBITION_SPEC;

  // Path A: true cold start (e.g., __PREBAKED_SPEC__)
  const coldCtrl = createExhibitionState({ reducedMotion: true, spec });

  // Path B: running live instance mutated previously and then applySpec(spec)
  const liveCtrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  liveCtrl.ingestWrittenOrHtml('# Scratch Drift\n\nTemporary intermediate draft.');
  liveCtrl.applySpec(spec);

  assert.deepEqual(
    snapshotSemanticState(coldCtrl.state),
    snapshotSemanticState(liveCtrl.state),
    `Cold-start vs live apply mismatch on scenario "${sc.name}"`
  );
  equivDetails.push({ scenario: sc.name, floor_digest: coldCtrl.state.floor.digest.slice(0, 16), flips: coldCtrl.state.cumulativeFlips });
}
results.checks.push({ name: 'tsft_09_coldstart_vs_live_equivalence', pass: true, scenarios: equivDetails });

const skipHtmlCompiler = process.env.TSFT_SKIP_HTML_COMPILER === '1' || process.argv.includes('--skip-html-bundle');
if (!skipHtmlCompiler) {
  // 2. TSFT-10 + TSFT-14.3 Freshness & Actual-Byte Integrity Checks on cached base bundle
  const distDir = path.join(rootDir, 'dist');
  const bundlePath = path.join(distDir, 'The_Same_Floor_Twice_v6.2.0.html');
  const integrityPath = `${bundlePath}.integrity.json`;
  const distExistedBefore = fs.existsSync(distDir);
  const bundleExistedBefore = fs.existsSync(bundlePath);
  const integrityExistedBefore = fs.existsSync(integrityPath);
  if (!bundleExistedBefore || !integrityExistedBefore) {
    execFileSync(process.execPath, [path.join(rootDir, 'build', 'bundle-offline.mjs')], { cwd: rootDir, stdio: 'pipe' });
  }

  const origBundleBytes = fs.readFileSync(bundlePath);
  const origIntegrityBytes = fs.readFileSync(integrityPath);
  const tmpSpecDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-fresh-'));
  try {
    const mdFile = path.join(tmpSpecDir, 'fresh.md');
    const outHtml = path.join(tmpSpecDir, 'out.html');
    fs.writeFileSync(mdFile, '# Freshness Probe\n\nTesting bundle staleness and byte integrity gates.', 'utf8');

    // 2a. Corrupt tsft-source-sha256 meta tag on cached bundle -> MUST reject with BASE_BUNDLE_NOT_FRESH
    const staleHtml = origBundleBytes.toString('utf8').replace(
      /(<meta\s+name="tsft-source-sha256"\s+content=")[0-9a-f]{64}(")/i,
      '$1' + '0'.repeat(64) + '$2'
    );
    fs.writeFileSync(bundlePath, staleHtml, 'utf8');

    let rejectedMeta = false;
    try {
      execFileSync(process.execPath, [path.join(rootDir, 'build', 'render-spec.mjs'), mdFile, '--no-rebuild', '--out', outHtml], {
        cwd: rootDir,
        stdio: 'pipe'
      });
    } catch (err) {
      if (String(err.stderr || err.message || '').includes('BASE_BUNDLE_NOT_FRESH')) rejectedMeta = true;
    }
    assert.equal(rejectedMeta, true, 'render-spec.mjs --no-rebuild MUST reject stale meta tag');

    // 2b. TSFT-14.3: Keep matching tsft-source-sha256 meta tag while modifying HTML bytes -> MUST reject with BASE_BUNDLE_INTEGRITY_MISMATCH!
    const tamperedHtml = origBundleBytes.toString('utf8').replace('</body>', '<!-- TAMPERED_BYTE --></body>');
    fs.writeFileSync(bundlePath, tamperedHtml, 'utf8');

    let rejectedIntegrity = false;
    try {
      execFileSync(process.execPath, [path.join(rootDir, 'build', 'render-spec.mjs'), mdFile, '--no-rebuild', '--out', outHtml], {
        cwd: rootDir,
        stdio: 'pipe'
      });
    } catch (err) {
      if (String(err.stderr || err.message || '').includes('BASE_BUNDLE_INTEGRITY_MISMATCH')) rejectedIntegrity = true;
    }
    assert.equal(rejectedIntegrity, true, 'render-spec.mjs --no-rebuild MUST reject byte-tampered HTML even when meta digest matches!');

    // 2c. Default mode WITHOUT --no-rebuild MUST auto-rebuild fresh base bundle and succeed!
    execFileSync(process.execPath, [path.join(rootDir, 'build', 'render-spec.mjs'), mdFile, '--out', outHtml], {
      cwd: rootDir,
      stdio: 'pipe'
    });
    assert.ok(fs.existsSync(outHtml), 'Expected rendered output HTML after auto-rebuild');
  } finally {
    fs.rmSync(tmpSpecDir, { recursive: true, force: true });
    if (bundleExistedBefore) fs.writeFileSync(bundlePath, origBundleBytes);
    else fs.rmSync(bundlePath, { force: true });
    if (integrityExistedBefore) fs.writeFileSync(integrityPath, origIntegrityBytes);
    else fs.rmSync(integrityPath, { force: true });
    if (!distExistedBefore && fs.existsSync(distDir) && fs.readdirSync(distDir).length === 0) {
      fs.rmdirSync(distDir);
    }
  }
  results.checks.push({ name: 'tsft_10_stale_bundle_rejected_and_auto_rebuilt', pass: true });
} else {
  results.checks.push({ name: 'tsft_10_stale_bundle_rejected_and_auto_rebuilt', pass: true, skipped_reason: 'TSFT_SKIP_HTML_COMPILER' });
}

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
