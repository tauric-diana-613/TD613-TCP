import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import {
  EDITION_SURFACE_IDS,
  deriveCorpusMetrics,
  createBaselineEdition,
  computeCandidateSuccessorEdition,
  recomputePartialAcceptance,
  materializeAuthorizedEdition,
  rollbackToEdition
} from '../app/encyclopedia/vixen-estate/vixen-opera-edition.mjs';
import { renderRepetitionGeneraleHtml } from '../app/encyclopedia/vixen-estate/vixen-repetition-generale.mjs';
import {
  MANIFESTO_SCORE_COMPONENTS,
  deduplicateWorkIds,
  scoreSalonManifesto,
  saveSalonManifesto,
  setManifestoRatification,
  selectFlagshipEntranceManifesto,
  deleteSalonManifesto
} from '../app/encyclopedia/vixen-estate/vixen-salon-manifestos.mjs';
import { computeWorksAnalyticalEstate } from '../app/encyclopedia/vixen-estate/vixen-works-analytics.mjs';
import { OPERA_LIBRETTO_ACTS } from '../app/encyclopedia/vixen-estate/vixen-phoenix-opera.mjs';

const require = createRequire(import.meta.url);
const vixHtml = readFileSync(new URL('../app/encyclopedia/vix-cyb.html', import.meta.url), 'utf8');
const llmsTxt = readFileSync(new URL('../app/encyclopedia/vix-cyb/llms.txt', import.meta.url), 'utf8');
const corpus = JSON.parse(vixHtml.match(/<script[^>]*id="vixen-corpus-bundle"[^>]*>([\s\S]*?)<\/script>/)[1]);

function resolvePlaywright() {
  for (const cand of ['playwright', process.env.VIXEN_PLAYWRIGHT_MODULE].filter(Boolean)) {
    try { return require(cand); } catch (_) {}
  }
  return null;
}

test('RP-02: deriveCorpusMetrics computes live 39 Works / 60 manifestations / [39, 47] interval cleanly', () => {
  const m = deriveCorpusMetrics(corpus);
  assert.equal(m.workCount, 39);
  assert.equal(m.manifestationCount, 60);
  assert.equal(m.gateCount, 8);
  assert.equal(m.intervalLow, 39);
  assert.equal(m.intervalHigh, 47);
  assert.equal(m.partitionStates, 256);
  assert.equal(m.baselineWorkCount, 32);
  assert.equal(m.batchBWorkCount, 7);
  assert.equal(m.methodCount, 21);

  assert.match(OPERA_LIBRETTO_ACTS[0].coupling, /39 preserved Works/);
  assert.match(OPERA_LIBRETTO_ACTS[6].coupling, /\[39, 47\]/);
  assert.match(llmsTxt, /39 canonical original Works.*60 linked/);
  // Historical intake record explicitly preserved as historical
  assert.match(vixHtml, /87 historical files/);
});

test('RP-03/04: 12-surface edition engine supports partial acceptance, dependency recompute, SHA-256 lock, and rollback', async () => {
  const base = createBaselineEdition(corpus);
  assert.equal(Object.keys(base.surfaces).length, 12);

  const workIds = [corpus.works[1].work_id, corpus.works[2].work_id];
  const cand = await computeCandidateSuccessorEdition(corpus, base, {
    work_ids: workIds,
    question: 'Does clock lag reversal preserve SVD probe rank across hypervisors and drones?',
    counterworld: 'Rank drops below 2 when humidity glare dominates.',
    lag_ticks: 42
  });
  assert.equal(cand.accepted_count, 12);
  assert.equal(cand.held_count, 0);
  assert.match(cand.candidate_payload_sha256, /^[0-9a-f]{64}$/);
  assert.equal(EDITION_SURFACE_IDS.every((id) => Boolean(cand.materialized_surfaces[id])), true);

  // Hold 03_salon_leads and verify dependency propagation + hash change
  const partialMap = { ...cand.accepted_map, '03_salon_leads': false };
  const recomputed = await recomputePartialAcceptance(cand, partialMap);
  assert.equal(recomputed.accepted_count, 11);
  assert.equal(recomputed.held_count, 1);
  assert.notEqual(recomputed.candidate_payload_sha256, cand.candidate_payload_sha256);
  assert.ok(recomputed.dependencies_triggered.some((d) => d.surface === '00_entrance' || d.surface === '03_salon_manifestos'));

  // Refuse without explicit gesture or mismatched SHA-256
  const refusedGesture = await materializeAuthorizedEdition(recomputed, {
    expectedSha256: recomputed.candidate_payload_sha256,
    operatorGesture: false,
    corpus
  });
  assert.equal(refusedGesture.status, 'HELD_OPERATOR_GESTURE_REQUIRED');

  const refusedHash = await materializeAuthorizedEdition(recomputed, {
    expectedSha256: '0'.repeat(64),
    operatorGesture: true,
    corpus
  });
  assert.equal(refusedHash.status, 'HELD_PAYLOAD_DIGEST_MISMATCH');

  // Authorize valid SHA-256 and then roll back
  const mat = await materializeAuthorizedEdition(recomputed, {
    expectedSha256: recomputed.candidate_payload_sha256,
    operatorGesture: true,
    corpus
  });
  assert.equal(mat.status, 'MATERIALIZED');
  assert.equal(mat.edition.predecessor_edition_id, base.edition_id);
  assert.equal(mat.edition.empirical_replication_credit, 0);

  const htmlOut = renderRepetitionGeneraleHtml(recomputed);
  assert.match(htmlOut, /La Répétition Générale/);
  assert.doesNotMatch(htmlOut, /https?:\/\/fonts\.|cdn\./i);

  const rb = rollbackToEdition(base.edition_id, corpus);
  assert.equal(rb.status, 'ROLLED_BACK');
  assert.equal(rb.active_edition.edition_id, base.edition_id);
});

test('RP-05: Salon Manifestos deduplicates .md/.pdf by work_id, enforces >=2 unique Works, scores 10 components, and gates Entrance flagship on ratification', () => {
  const gatedWork = corpus.works.find((w) => w.linked_sources.length >= 2);
  const dedupSameWork = deduplicateWorkIds(gatedWork.linked_sources.map((s) => s.source_file_id), corpus);
  assert.equal(dedupSameWork.unique_work_count, 1);

  const heldSingle = scoreSalonManifesto({
    title: 'Single Work Pair',
    question: 'Does .md match .pdf?',
    work_ids: gatedWork.linked_sources.map((s) => s.source_file_id)
  }, corpus);
  assert.equal(heldSingle.eligible, false);
  assert.equal(heldSingle.status, 'HELD_INSUFFICIENT_UNIQUE_WORKS');

  // Distinct pair succeeds (no min-12 requirement)
  const twoIds = [corpus.works[0].work_id, corpus.works[2].work_id];
  const scoredTwo = scoreSalonManifesto({
    title: 'Algedonic Clock Coupling',
    question: 'Can wait-free ring buffers bound control-plane S!=W!=A drift under Vernier lag?',
    counterfactual: 'Fails if SVD probe rank collapses below 2.',
    work_ids: twoIds
  }, corpus);
  assert.equal(scoredTwo.eligible, true);
  assert.equal(scoredTwo.unique_work_count, 2);
  assert.equal(Object.keys(scoredTwo.components).length, MANIFESTO_SCORE_COMPONENTS.length);

  // Save provisional -> not flagship until locally ratified
  const saved = saveSalonManifesto({
    manifesto_id: 'test-rp05-man',
    title: 'Test Cross-Work Proposition',
    question: 'Can crossed probes cleave glare across S != W != A?',
    counterfactual: 'Holds if [111] nullspace dominates.',
    work_ids: twoIds
  }, corpus);
  assert.equal(saved.saved, true);
  assert.equal(selectFlagshipEntranceManifesto([saved.record], corpus), null);

  const rat = setManifestoRatification('test-rp05-man', true, corpus);
  assert.equal(rat.updated, true);
  const flagship = selectFlagshipEntranceManifesto([rat.record], corpus);
  assert.equal(flagship?.manifesto_id, 'test-rp05-man');
  deleteSalonManifesto('test-rp05-man');
});

test('RP-06: Analytical Estate computes four explicit epistemic tiers', () => {
  const analytics = computeWorksAnalyticalEstate(corpus, { manifestos: [] });
  assert.equal(analytics.observed.workCount, 39);
  assert.equal(analytics.observed.manifestationCount, 60);
  assert.deepEqual(analytics.derived.interval, [39, 47]);
  assert.equal(analytics.qualitative.clusterBreakdown.length, corpus.clusters.length);
  assert.equal(analytics.empirical_replication_credit, 0);
});

test('RP-01..RP-08 live Playwright browser witness at desktop, laptop, compact, and mobile', async (t) => {
  const pw = resolvePlaywright();
  if (!pw) { t.skip('Playwright unavailable'); return; }
  const appRoot = path.resolve(import.meta.dirname, '..', 'app');
  const mime = { '.html':'text/html;charset=utf-8', '.js':'text/javascript;charset=utf-8', '.mjs':'text/javascript;charset=utf-8', '.css':'text/css;charset=utf-8', '.json':'application/json;charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.txt':'text/plain;charset=utf-8', '.woff2':'font/woff2' };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    const fp = path.resolve(appRoot, u === '/' ? 'encyclopedia/vix-cyb.html' : u.replace(/^\/+/, ''));
    if (!fp.startsWith(appRoot) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}/encyclopedia`;
  const browser = await pw.chromium.launch({ headless: true });

  try {
    const errors = [];
    // Check footer across 1440, 1280, 1024, 390
    for (const vp of [{ w: 1440, h: 900 }, { w: 1280, h: 800 }, { w: 1024, h: 800 }, { w: 390, h: 844 }]) {
      const p = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
      p.on('pageerror', (e) => errors.push(`${vp.w}: ${e.message}`));
      await p.goto(`${baseUrl}/vix-cyb.html`, { waitUntil: 'networkidle' });
      await p.waitForFunction(() => document.body.dataset.vixenArrival === 'ready', null, { timeout: 10000 });

      const fMetrics = await p.evaluate(() => {
        const f = document.querySelector('footer.footer').getBoundingClientRect();
        const m = document.querySelector('main').getBoundingClientRect();
        return { leftDelta: Math.abs(f.left - m.left), rightDelta: Math.abs(f.right - m.right) };
      });
      assert.ok(fMetrics.leftDelta <= 1.5 && fMetrics.rightDelta <= 1.5, `RP-08 footer misaligned at ${vp.w}: ${JSON.stringify(fMetrics)}`);
      await p.close();
    }

    // Deep Desktop 1440 interactive witness across Entrance, Observatory, Salon, Works
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('pageerror', (e) => errors.push(`1440-deep: ${e.message}`));
    await page.goto(`${baseUrl}/vix-cyb.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.vixenArrival === 'ready', null, { timeout: 10000 });

    // RP-02 Entrance live counts
    const statVals = await page.locator('#atelierThreshold .overview-stats .stat-value').allTextContents();
    assert.equal(statVals[0].trim(), '39');
    assert.equal(statVals[1].trim(), '[39, 47]');

    // RP-07 Observatory stage height, ring containment, direct hit-test & edition proposal
    await page.locator('#vixenRoomRail button[data-view="observatory"]').click();
    await page.waitForTimeout(350);
    const obsCheck = await page.evaluate(() => {
      const f = document.getElementById('vixenElectricFoundry');
      const st = f.querySelector('.ef-stage').getBoundingClientRect();
      const rg = f.querySelector('.ef-aperture-ring').getBoundingClientRect();
      const hit = (sel) => {
        const el = f.querySelector(sel);
        el.scrollIntoView({ block: 'center' });
        const b = el.getBoundingClientRect();
        const top = document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2)[0];
        return top === el || el.contains(top);
      };
      const applied = window.VIXEN_ELECTRIC_FOUNDRY.applyEditionProposal({
        edition_id: 'ed-test', focus_lab_id: 'LAB_TCC-05', ranked_lab_ids: ['LAB_TCC-05', 'LAB_TCC-01']
      });
      const bannerVisible = !f.querySelector('.ef-edition-proposal-banner').hidden;
      const cleared = window.VIXEN_ELECTRIC_FOUNDRY.clearEditionProposal();
      return {
        stageH: st.height,
        ringInside: rg.top >= st.top - 1 && rg.bottom <= st.bottom + 1,
        canvasHit: hit('.ef-canvas'),
        presetHit: hit('.ef-preset-btn'),
        dialHit: hit('.ef-dial input'),
        appliedOk: applied.applied && bannerVisible && cleared.cleared
      };
    });
    assert.ok(obsCheck.stageH >= 440, 'Observatory stage height relaxed');
    assert.equal(obsCheck.ringInside, true);
    assert.equal(obsCheck.canvasHit, true);
    assert.equal(obsCheck.presetHit, true);
    assert.equal(obsCheck.dialHit, true);
    assert.equal(obsCheck.appliedOk, true);

    // RP-01 Salon continuous scroll + RP-05 Manifestos & MANIFESTOS nav
    await page.locator('.site-header .header-actions button[data-nav-manifestos="true"]').click();
    await page.waitForFunction(() => document.body.dataset.view === 'collection');
    await page.waitForTimeout(300);
    const drifts = [];
    for (const sy of [0, 200, 480]) {
      await page.evaluate((y) => window.scrollTo(0, y), sy);
      await page.waitForTimeout(40);
      const d = await page.evaluate(() => {
        const sm = document.getElementById('vixenSalonScrollMesh');
        const st = document.querySelector('#vixenSynthesisSalon .vs-optical-stage');
        const lm = document.getElementById('vixenLivingMesh');
        const sr = st.getBoundingClientRect();
        const mr = sm.getBoundingClientRect();
        return {
          livingVisuallyHidden: getComputedStyle(lm).display === 'none' || getComputedStyle(lm).opacity === '0',
          smPos: getComputedStyle(sm).position,
          dy: Math.round((sr.top - mr.top) * 100) / 100
        };
      });
      drifts.push(d);
    }
    assert.ok(drifts.every((x) => x.livingVisuallyHidden && x.smPos === 'absolute'));
    assert.equal(new Set(drifts.map((x) => x.dy)).size, 1, 'Zero scroll compositor drift between garment stage and Salon scroll mesh');

    const emptyNotice = await page.locator('#salonManifestoCollection .sm-empty').innerText();
    assert.match(emptyNotice, /No multi-Work Manifestos saved yet/i);
    await page.locator('#smTitleInput').fill('Cross-Clock Control Manifesto');
    await page.locator('#smQuestionInput').fill('How does wait-free 48 kHz preemption stabilize hypervisor drift across clocks?');
    await page.locator('#smSaveBtn').click();
    await page.locator('#salonManifestoCollection .sm-card').first().waitFor({ state: 'visible' });
    await page.locator('#salonManifestoCollection [data-sm-ratify]').first().click();
    await page.locator('#vixenRoomRail button[data-view="overview"]').click();
    await page.waitForTimeout(150);
    assert.equal(await page.locator('#vixenEntranceFlagshipManifesto').isVisible(), true);
    assert.match(await page.locator('#vixenEntranceFlagshipManifesto').innerText(), /Cross-Clock Control Manifesto/);

    // RP-06 Works: no "Inspect exact source text and TeX", Download original popover, Dedicated Reader, Analytics
    await page.locator('#vixenRoomRail button[data-view="works"]').click();
    await page.waitForFunction(() => document.body.dataset.view === 'works');
    await page.waitForFunction(() => Boolean(document.querySelector('#expaCompanionBodyPre')?.children.length));
    const hasRawSummary = await page.evaluate(() => document.body.innerText.includes('Inspect exact source text and TeX'));
    assert.equal(hasRawSummary, false);

    await page.locator('#worksDownloadOriginalBtn').click();
    assert.equal(await page.locator('#worksDownloadOriginalMenu').isVisible(), true);
    const dlItems = await page.locator('#worksDownloadOriginalMenu .works-dl-menu-item').allInnerTexts();
    assert.ok(dlItems.some((txt) => /\.extracted\.txt/i.test(txt) && /original binary \.pdf held/i.test(txt)));

    await page.locator('#openDedicatedReaderBtn').click();
    await page.waitForFunction(() => document.getElementById('vixenDedicatedReader')?.open === true);
    await page.locator('#dedicatedReaderSearch').fill('algedonic');
    await page.waitForTimeout(80);
    const hitText = await page.locator('#dedicatedReaderMatchCount').innerText();
    assert.match(hitText, /\d+/);
    await page.locator('#vdrZoomInBtn').click();
    await page.locator('#closeDedicatedReaderBtn').click();

    await page.locator('#worksModeAnalyticsBtn').click();
    await page.locator('#worksAnalyticalEstate .wa-tier-card').first().waitFor({ state: 'visible' });
    const tierCount = await page.locator('#worksAnalyticalEstate .wa-tier-card').count();
    assert.equal(tierCount, 4);

    // Search hybrid mode badge check
    await page.locator('#worksModeCatalogBtn').click();
    await page.locator('#workSearchInput').fill('algedonic');
    await page.waitForTimeout(100);
    const badgeCount = await page.locator('#worksListContainer .works-match-badge').count();
    assert.ok(badgeCount >= 1);

    // RP-03/04 Human Podium La Répétition Générale end-to-end
    await page.goto(`${baseUrl}/vix-cyb/human-podium.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.VixenAIModes?.mounted === true, null, { timeout: 15000 });
    await page.locator('[data-vma-role="COMPOSER"]').click();
    await page.locator('#vmaStart').click();
    await page.waitForFunction(() => document.getElementById('vmaPlayPanel').hidden === false);
    await page.locator('#vmaComposerWorkbench button', { hasText: 'Compose & Refract Hypothesis' }).click();
    await page.locator('#vmaRepetitionGenerale .rg-surface-card').first().waitFor({ state: 'visible', timeout: 15000 });
    assert.equal(await page.locator('#vmaRepetitionGenerale .rg-surface-card').count(), 12);
    const shaBefore = await page.locator('#rgPayloadSha').innerText();
    await page.locator('#vmaRepetitionGenerale [data-rg-surface="03_salon_leads"][data-rg-decision="hold"]').click();
    await page.waitForTimeout(100);
    const shaAfterHold = await page.locator('#rgPayloadSha').innerText();
    assert.notEqual(shaAfterHold, shaBefore);
    await page.locator('#rgMaterializeBtn').click();
    await page.waitForFunction(() => document.getElementById('rgStatusLine')?.textContent.includes('AUTHORIZED & MATERIALIZED'));

    await page.close();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});
