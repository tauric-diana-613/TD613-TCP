import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

import {
  loadCanonicalExperimentABodyBySourceId,
  scrubBase64BlobsForDisplay,
  exactSearchInExperimentAShards
} from '../app/encyclopedia/vixen-estate/corpus-experiment-a.mjs';
import { validateFieldTrialDocuments } from '../app/encyclopedia/vixen-estate/comparative-field-probes.mjs';
import { createVixenPodium, PODIUM_SCHEMA } from '../app/encyclopedia/reference/vixen-podium.mjs';
import { castVixenPerformer } from '../app/encyclopedia/vixen-estate/role-boundary.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const VIX_HTML = readFileSync(resolve(ROOT, 'app/encyclopedia/vix-cyb.html'), 'utf8');
const CORPUS = JSON.parse(VIX_HTML.match(/<script[^>]*id="vixen-corpus-bundle"[^>]*>([\s\S]*?)<\/script>/)[1]);

const sha256File = rel => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

test('Vixen Restitution 1: All 39 Works & 60 manifestations preserve originating authorship and both Untranslatable Manuscript editions remain byte-exact', () => {
  assert.equal(CORPUS.works.length, 39);
  const totalManifestations = CORPUS.works.reduce((sum, w) => sum + (w.linked_sources?.length || 0), 0);
  assert.equal(totalManifestations, 60);

  const emBase = CORPUS.works.filter(w => w.work_id.startsWith('emwork_'));
  assert.equal(emBase.length, 32);
  assert.ok(emBase.every(w => /Em · Vixen Cybernetics/i.test(w.authorship || '')));

  const batchB = CORPUS.works.filter(w => w.work_id.startsWith('vixwork_'));
  assert.equal(batchB.length, 7);
  assert.ok(batchB.some(w => /The Janitor/.test(w.authorship || '')), 'Batch-B multi-author attribution preserved');

  // Verify both Untranslatable Manuscript editions remain 100% byte-for-byte intact
  const pinnedEditions = [
    ['docs/research/untranslatable-manuscript-20261203/the_untranslatable_manuscript.html', '7e39fbf07ef4066e7881fd161d3534581dd1a52f082a4c21b7da7e963f1c1756'],
    ['docs/research/untranslatable-manuscript-20261203/untranslatable_design_receipt.json', '4be8d337e281dc0c1e432ef599b468471e72ccebeafc328979f641d0d41953f4'],
    ['docs/research/untranslatable-manuscript-second-encounter-20261203/envelope_runtime.mjs', 'fd8a5c490290f93ce5e06c15167d2186811e199e17fe80d7c6c94947ee92d97f'],
    ['docs/research/untranslatable-manuscript-second-encounter-20261203/second_encounter_operative_receipt.json', '71efe0bdb55956c3540eadea466cd88538488bd03e67f55f5339e719bcbc8b0e']
  ];
  for (const [rel, expectedSha] of pinnedEditions) {
    assert.equal(sha256File(rel), expectedSha, `Earned edition file must stay byte-exact: ${rel}`);
  }
});

test('Vixen Restitution 2: Desktop Folios manuscript reader is never hidden by CSS and hinge preserves originating authorship', () => {
  const css = readFileSync(resolve(ROOT, 'app/encyclopedia/vixen-estate/research-chamber.css'), 'utf8');
  assert.doesNotMatch(css, /#view-reference\s+\.vxe-title-disclosure\s*\{\s*display\s*:\s*none\s*\}/);
  assert.match(css, /#view-reference\s+\.vxe-title-disclosure:not\(\.vxe-expa-folio-body\)\s*\{\s*display\s*:\s*none\s*\}/);

  const chamberJs = readFileSync(resolve(ROOT, 'app/encyclopedia/vixen-estate/research-chamber.mjs'), 'utf8');
  assert.doesNotMatch(chamberJs, /el\('span','','AUTHORSHIP UNRESOLVED'\)/);
  assert.match(chamberJs, /w\.authorship\|\|'AUTHORSHIP UNRESOLVED'/);
});

test('Vixen Restitution 3: All 7 Batch-B Works resolve via canonical shard 3, loadBody, comparative field probes, and Works status filter', async () => {
  const sampleBatchB = CORPUS.works.find(w => w.work_id === 'vixwork_c90233bf09f6');
  assert.ok(sampleBatchB);
  const srcId = sampleBatchB.linked_sources[0].source_file_id;
  const loaded = await loadCanonicalExperimentABodyBySourceId(srcId);
  assert.ok(loaded && loaded.text_body && loaded.text_body.length > 10000, 'Shard 3 Batch-B body must load canonically');

  const sampleEm = CORPUS.works.find(w => w.work_id.startsWith('emwork_'));
  const emLoaded = await loadCanonicalExperimentABodyBySourceId(sampleEm.linked_sources[0].source_file_id);
  assert.equal(
    validateFieldTrialDocuments(
      [
        {
          work_id: sampleEm.work_id,
          source_file_id: sampleEm.linked_sources[0].source_file_id,
          verified_derivative_sha256: emLoaded.body_sha256 || emLoaded.sha256 || sampleEm.linked_sources[0].sha256,
          body_sha256_verified: true,
          body: emLoaded.text_body.slice(0, 5000),
          title: sampleEm.declared_title
        },
        {
          work_id: sampleBatchB.work_id,
          source_file_id: srcId,
          verified_derivative_sha256: loaded.body_sha256 || loaded.sha256 || sampleBatchB.linked_sources[0].sha256,
          body_sha256_verified: true,
          body: loaded.text_body.slice(0, 5000),
          title: sampleBatchB.declared_title
        }
      ],
      'Compare cognitive time and cybernetic control'
    ),
    true,
    'Comparative field probes must accept Batch-B vixwork_* / emb_* sources'
  );

  assert.match(VIX_HTML, /data-work-status="ADMITTED_BATCH_B_ORIGINAL_SCHOLARSHIP"/);
  assert.match(VIX_HTML, /baseId\.startsWith\('vixwork_'\)/);
  assert.match(VIX_HTML, /baseId\.startsWith\('emb_'\)/);
});

test('Vixen Restitution 4: Unresolved Human Gates expose both manifestations and originating authorship without UNRESOLVED overwrite', async () => {
  assert.doesNotMatch(VIX_HTML, /<span class="tag porcelain">Recorded Authorship: UNRESOLVED<\/span>/);
  const podium = createVixenPodium({
    corpus: CORPUS,
    membrane: { open: async () => ({ state: 'HELD' }), search: () => [], getRecord: async () => null, related: () => [], status: () => ({ state: 'UNOPENED' }) },
    operatorAuthorized: false,
    sourceRevision: 'test'
  });
  const gatesRes = await podium.dispatch({ schema: PODIUM_SCHEMA, intent: 'vixen.gates.inspect', params: {} });
  assert.equal(gatesRes.status, 'SUPPORTED');
  assert.equal(gatesRes.result.gates.length, 8);
  for (const g of gatesRes.result.gates) {
    assert.ok(g.work_id, 'Gate must expose work_id');
    assert.ok(g.declared_title, 'Gate must expose declared_title');
    assert.match(g.authorship, /Em · Vixen Cybernetics/i, 'Gate must retain Em attribution');
    assert.equal(g.linked_sources.length, 2, 'Both manifestations of unresolved gate must remain inspectable');
  }

  const performer = castVixenPerformer(CORPUS.works[0], CORPUS);
  assert.equal(performer.authorship, CORPUS.works[0].authorship);
});

test('Vixen Restitution 5: Search quarantine does not censor real manuscript terms ("palace", "astraea") and display scrubber preserves citation URLs', async () => {
  const palace = await exactSearchInExperimentAShards('palace');
  assert.notEqual(palace.status, 'CROSS_OPERA_QUARANTINED', '"palace" occurs in Em manuscripts and must not be censored');
  assert.ok(palace.total_hits > 0, '"palace" must return real manuscript hits');

  const astraea = await exactSearchInExperimentAShards('astraea');
  assert.notEqual(astraea.status, 'CROSS_OPERA_QUARANTINED', '"astraea" occurs in Em manuscripts and must not be censored');
  assert.ok(astraea.total_hits > 0, '"astraea" must return real manuscript hits');

  const urlSample = 'See https://developer.apple.com/library/archive/documentation/Darwin/Conceptual/KernelProgramming/scheduler/scheduler.html for reference.';
  assert.equal(scrubBase64BlobsForDisplay(urlSample), urlSample, 'Long citation URLs must not be mangled as base64');
  assert.equal(
    scrubBase64BlobsForDisplay('img data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='),
    'img [inline image data omitted]',
    'Actual base64 data URIs remain scrubbed for display'
  );
});

test('Vixen Restitution 6: Session ZIP export ok predicate is reachable and preview deployment hold is superseded in lineage ledger', () => {
  const zipSrc = readFileSync(resolve(ROOT, 'app/encyclopedia/vixen-estate/session-zip.mjs'), 'utf8');
  assert.match(zipSrc, /ok:\s*fidelity\s*!==\s*'EXPORT_PARTIAL_HELD'/);
  const ledger = readFileSync(resolve(ROOT, 'docs/research/untranslatable-manuscript-second-encounter-receipt-20261203.md'), 'utf8');
  assert.match(ledger, /Human Authority Restitution — Superseding Note on Section IV Preview Boundary/);
  assert.match(ledger, /explicitly superseded and removed from preview release consideration/);
});
