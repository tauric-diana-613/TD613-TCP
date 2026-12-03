/**
 * 𝌋 Vixen · Playwright Desktop (1440x900) & Mobile (390x844) Witness
 * Exercises:
 *   A. Standalone Bias Grain Edition (`vixen-bias-grain-edition.html`)
 *   B. Integrated Operative Salon Seam (`vix-cyb.html#collection`), Thread Passageway
 *      (JOINED / LOOSE / RAW), keyboard navigation, Works round-trip state continuity,
 *      Five-Clock authority independence, reversible fold, resize, and bottom Draft/Diapason order.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:6140/encyclopedia';
const outDir = process.env.VIXEN_WITNESS_DIR || path.resolve('docs/bias-grain-witness-shots');
fs.mkdirSync(outDir, { recursive: true });

const report = {
  base: BASE,
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  standalone: {},
  salonDesktop: {},
  salonMobile: {},
  screenshots: []
};

const browser = await chromium.launch({ headless: true });

async function wireListeners(page, tag) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.consoleErrors.push({ tag, text: msg.text() });
  });
  page.on('pageerror', (err) => {
    report.pageErrors.push({ tag, message: err.message });
  });
  page.on('response', (res) => {
    if (res.status() >= 400) report.failedRequests.push({ tag, url: res.url(), status: res.status() });
  });
}

try {
  // ── A. Standalone Bias Grain Edition (1440x900) ───────────────────────────
  const pStandalone = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await wireListeners(pStandalone, 'standalone');
  await pStandalone.goto(`${BASE}/vixen-estate/vixen-bias-grain-edition.html`, { waitUntil: 'networkidle' });
  await pStandalone.waitForSelector('#stage svg.bg-grain-svg');

  const readFooter = async (p) => p.evaluate(() => {
    const texts = [...document.querySelectorAll('#stage svg text')].map((el) => el.textContent.trim());
    return texts.find((t) => /JOINED/.test(t)) || '';
  });

  report.standalone.initial = await readFooter(pStandalone);
  assert.match(report.standalone.initial, /JOINED · \d+ LOOSE · \d+ RAW of 39/);

  await pStandalone.click('#rev');
  report.standalone.reversed = await readFooter(pStandalone);
  assert.notEqual(report.standalone.reversed, report.standalone.initial);

  // Set lag 4 then 72
  for (const val of ['4', '72']) {
    await pStandalone.locator('#lag').evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, val);
    report.standalone[`lag_${val}`] = await readFooter(pStandalone);
  }

  // Mixxx pair at tau=12, reverse off
  await pStandalone.click('#rev'); // back to I ▷ II
  await pStandalone.selectOption('#selA', 'emwork_e026dfda7f98393d8c020067');
  await pStandalone.selectOption('#selB', 'emwork_f4cfab9c72c147e15fa5ebe7');
  await pStandalone.locator('#lag').evaluate((el) => {
    el.value = '12';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  report.standalone.mixxx_tau12 = await readFooter(pStandalone);
  assert.match(report.standalone.mixxx_tau12, /^11 JOINED · 4 LOOSE · 24 RAW of 39/);

  // Threshold on 1+1=3 at tau=36
  await pStandalone.selectOption('#selA', 'emwork_3c6593d85fd5b744f24c7a9f');
  await pStandalone.locator('#lag').evaluate((el) => {
    el.value = '36';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await pStandalone.click('#estate');
  report.standalone.threshold_1plus1 = await readFooter(pStandalone);
  assert.match(report.standalone.threshold_1plus1, /24 RAW of 39/);

  const shotStandalone = path.join(outDir, '01_standalone_threshold.png');
  await pStandalone.screenshot({ path: shotStandalone, fullPage: false });
  report.screenshots.push(shotStandalone);
  await pStandalone.close();

  // ── B. Integrated Operative Salon (1440x900) ──────────────────────────────
  const pDesktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await wireListeners(pDesktop, 'salon-desktop');
  await pDesktop.goto(`${BASE}/vix-cyb.html#collection`, { waitUntil: 'networkidle' });
  await pDesktop.waitForSelector('#vixenBiasGrainSeam svg.bg-grain-svg--operable');

  // Verify Corset height + Bias Grain seam placement inside .vs-seam-wrap
  const layoutCheck = await pDesktop.evaluate(() => {
    const head = document.querySelector('#vixenSynthesisSalon .vs-head')?.getBoundingClientRect();
    const seam = document.querySelector('.vs-seam-wrap #vixenBiasGrainSeam');
    const diapason = document.getElementById('vixenDollhouseDiapason');
    const draft = document.getElementById('bcBiasDraft');
    const details = document.getElementById('salonSourceComparison');
    const draftInDetails = Boolean(details?.contains(draft));
    const diapasonBeforeDraft = Boolean(diapason && draft && (diapason.compareDocumentPosition(draft) & Node.DOCUMENT_POSITION_FOLLOWING));
    const draftThreads = draft ? draft.querySelectorAll('svg path').length : 0;
    return {
      corsetHeight: Math.round(head?.height || 0),
      seamMountedInWrap: Boolean(seam),
      seamThreadCount: seam ? seam.querySelectorAll('.bg-thread-group').length : 0,
      draftInDetails,
      diapasonBeforeDraft,
      draftPaths: draftThreads,
      overflowX: document.documentElement.scrollWidth - window.innerWidth
    };
  });
  report.salonDesktop.layout = layoutCheck;
  assert.ok(layoutCheck.corsetHeight >= 400, `Expected corset height >= 400, got ${layoutCheck.corsetHeight}`);
  assert.equal(layoutCheck.seamMountedInWrap, true);
  assert.equal(layoutCheck.seamThreadCount, 39);
  assert.equal(layoutCheck.draftInDetails, false, '#bcBiasDraft must be outside collapsed #salonSourceComparison');
  assert.equal(layoutCheck.diapasonBeforeDraft, true, '#vixenDollhouseDiapason must precede #bcBiasDraft');
  assert.ok(layoutCheck.draftPaths >= 78, 'First edition Bias Draft must still render all carriers');

  // Select Mixxx Tracker & Mixxx Engine in Salon authoritative selects
  await pDesktop.locator('#vixenSynthesisSalon select[aria-label="Choose Work 1"]').selectOption('emwork_e026dfda7f98393d8c020067');
  await pDesktop.locator('#vixenSynthesisSalon select[aria-label="Choose Work 2"]').selectOption('emwork_f4cfab9c72c147e15fa5ebe7');
  await pDesktop.waitForTimeout(100);

  // Set tau_lex to 12 and confirm Five-Clock lag slider stays untouched
  const clockBefore = await pDesktop.locator('#vixenSynthesisSalon input.vs-slider').inputValue();
  await pDesktop.locator('#bglTauLexInput').evaluate((el) => {
    el.value = '12';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const clockAfter = await pDesktop.locator('#vixenSynthesisSalon input.vs-slider').inputValue();
  assert.equal(clockAfter, clockBefore, 'Changing tau_lex must not alter Five-Clock lag');

  const seamStats = await pDesktop.evaluate(() => {
    const el = document.getElementById('vixenBiasGrainSeam');
    return {
      joined: Number(el.dataset.joinedCount),
      loose: Number(el.dataset.looseCount),
      raw: Number(el.dataset.rawCount),
      renderMs: Number(el.dataset.lastRenderMs),
      route: el.dataset.route
    };
  });
  report.salonDesktop.mixxxTau12_39Work = seamStats;
  assert.equal(seamStats.joined + seamStats.loose + seamStats.raw, 39);
  assert.ok(seamStats.joined >= 10 && seamStats.loose >= 1 && seamStats.raw >= 15, `Unexpected 39-Work Mixxx split: ${JSON.stringify(seamStats)}`);

  // Click a JOINED thread's seam pinhead and verify verbatim passageway
  await pDesktop.locator('#vixenBiasGrainSeam .bg-thread-group[data-grain-state="JOINED"] .bg-seam-hit').first().click();
  await pDesktop.waitForSelector('#bglPassageway:not([hidden])');
  const joinedPw = await pDesktop.evaluate(() => ({
    badge: document.querySelector('#bglPassageway .bgl-pw-badge')?.textContent?.trim(),
    term: document.querySelector('#bglPassageway .bgl-pw-term')?.textContent?.trim(),
    summary: document.querySelector('#bglPassageway .bgl-pw-summary')?.textContent?.trim(),
    quotes: document.querySelectorAll('#bglPassageway .bgl-pw-quote mark').length
  }));
  report.salonDesktop.passagewayJoined = joinedPw;
  assert.equal(joinedPw.badge, 'JOINED');
  assert.equal(joinedPw.quotes, 2);

  await pDesktop.locator('#vixenBiasGrainSeam').scrollIntoViewIfNeeded();
  const shotJoined = path.join(outDir, '02_salon_grain_joined_passageway.png');
  await pDesktop.screenshot({ path: shotJoined, fullPage: false });
  report.screenshots.push(shotJoined);

  // Click a LOOSE thread's seam pinhead
  await pDesktop.locator('#vixenBiasGrainSeam .bg-thread-group[data-grain-state="LOOSE"] .bg-seam-hit').first().click();
  const loosePw = await pDesktop.evaluate(() => ({
    badge: document.querySelector('#bglPassageway .bgl-pw-badge')?.textContent?.trim(),
    term: document.querySelector('#bglPassageway .bgl-pw-term')?.textContent?.trim(),
    summary: document.querySelector('#bglPassageway .bgl-pw-summary')?.textContent?.trim(),
    quotes: document.querySelectorAll('#bglPassageway .bgl-pw-quote mark').length
  }));
  report.salonDesktop.passagewayLoose = loosePw;
  assert.equal(loosePw.badge, 'LOOSE');
  assert.equal(loosePw.quotes, 2);

  // Click a RAW (FRAYED) thread's seam pinhead
  await pDesktop.locator('#vixenBiasGrainSeam .bg-thread-group[data-grain-state="RAW"] .bg-seam-hit').first().click();
  const rawPw = await pDesktop.evaluate(() => ({
    badge: document.querySelector('#bglPassageway .bgl-pw-badge')?.textContent?.trim(),
    term: document.querySelector('#bglPassageway .bgl-pw-term')?.textContent?.trim(),
    absence: document.querySelector('#bglPassageway .bgl-pw-absence')?.textContent?.trim(),
    quotes: document.querySelectorAll('#bglPassageway .bgl-pw-quote mark').length
  }));
  report.salonDesktop.passagewayRaw = rawPw;
  assert.equal(rawPw.badge, 'RAW');
  assert.equal(rawPw.quotes, 1);
  assert.match(rawPw.absence || '', /0 exact occurrences/);

  const shotRaw = path.join(outDir, '03_salon_grain_raw_passageway.png');
  await pDesktop.screenshot({ path: shotRaw, fullPage: false });
  report.screenshots.push(shotRaw);

  // Round-trip: open manuscript in Works, then return to Salon and verify garment state preserved
  await pDesktop.locator('#bglPassageway [data-pw-open-work]').first().click();
  await pDesktop.waitForTimeout(150);
  const worksHash = await pDesktop.evaluate(() => window.location.hash);
  assert.match(worksHash, /^#works\//);
  // Navigate back to Salon
  await pDesktop.evaluate(() => { window.location.hash = '#collection'; });
  await pDesktop.waitForTimeout(150);
  const afterReturn = await pDesktop.evaluate(() => ({
    hash: window.location.hash,
    tauLex: document.getElementById('bglTauLexInput')?.value,
    passagewayOpen: !document.getElementById('bglPassageway')?.hidden,
    term: document.querySelector('#bglPassageway .bgl-pw-term')?.textContent?.trim()
  }));
  report.salonDesktop.roundTrip = afterReturn;
  assert.equal(afterReturn.tauLex, '12');
  assert.equal(afterReturn.passagewayOpen, true);
  assert.equal(afterReturn.term, rawPw.term);

  // Keyboard Escape closes passageway and restores focus to the thread
  await pDesktop.keyboard.press('Escape');
  const afterEsc = await pDesktop.evaluate(() => ({
    passagewayHidden: document.getElementById('bglPassageway')?.hidden,
    focusedThread: document.activeElement?.getAttribute?.('data-grain-thread') || null
  }));
  report.salonDesktop.escapeReturn = afterEsc;
  assert.equal(afterEsc.passagewayHidden, true);
  assert.ok(afterEsc.focusedThread, 'Escape must restore focus to the active thread');

  // Reverse encounter order via #bglFlipBtn
  await pDesktop.click('#bglFlipBtn');
  await pDesktop.waitForTimeout(80);
  const reversedStats = await pDesktop.evaluate(() => {
    const el = document.getElementById('vixenBiasGrainSeam');
    return { route: el.dataset.route, joined: Number(el.dataset.joinedCount), raw: Number(el.dataset.rawCount), renderMs: Number(el.dataset.lastRenderMs) };
  });
  report.salonDesktop.reversed = reversedStats;
  assert.equal(reversedStats.route, 'B_A');

  // Fold / unfold reversibility
  await pDesktop.click('#bglFoldBtn');
  assert.equal(await pDesktop.locator('#bglBody').isHidden(), true);
  await pDesktop.click('#bglFoldBtn');
  assert.equal(await pDesktop.locator('#bglBody').isHidden(), false);

  // Flip back to A_B (I ▷ II), then verify Batch-B Work (Cognitive Time & Synchronicity Research) loads live in Salon & Works (39 total)
  await pDesktop.click('#bglFlipBtn');
  await pDesktop.locator('#vixenSynthesisSalon select[aria-label="Choose Work 1"]').selectOption('vixwork_c90233bf09f6');
  await pDesktop.locator('#vixenSynthesisSalon select[aria-label="Choose Work 2"]').selectOption('emwork_3c6593d85fd5b744f24c7a9f');
  await pDesktop.waitForTimeout(100);
  await pDesktop.locator('#vixenBiasGrainSeam .bg-thread-group .bg-seam-hit').first().click();
  await pDesktop.waitForSelector('#bglPassageway:not([hidden])');
  const batchBCheck = await pDesktop.evaluate(() => ({
    workSelectOptions: document.querySelectorAll('#vixenSynthesisSalon select[aria-label="Choose Work 1"] option').length,
    leadAttribution: document.querySelector('#vixenSynthesisSalon .vs-source-card .vs-title-provenance')?.textContent?.trim(),
    passageTerm: document.querySelector('#bglPassageway .bgl-pw-term')?.textContent?.trim(),
    leadMeta: document.querySelector('#bglPassageway .bgl-pw-meta')?.textContent?.trim()
  }));
  report.salonDesktop.batchBLiveInSalon = batchBCheck;
  assert.equal(batchBCheck.workSelectOptions, 39);
  assert.ok(batchBCheck.leadAttribution.includes('zT\u{F0D58}'), 'Verbatim U+F0D58 attribution must appear in Salon');
  assert.match(batchBCheck.leadMeta || '', /Cognitive Time And Synchronicity Research\.pdf/);
  await pDesktop.keyboard.press('Escape');

  // Verify 01 · Works lists all 39 canonical works and opens Batch-B manuscript cleanly
  await pDesktop.evaluate(() => { window.location.hash = '#works/vixwork_c90233bf09f6'; });
  await pDesktop.waitForTimeout(300);
  const worksCheck = await pDesktop.evaluate(() => ({
    rowCount: document.querySelectorAll('#worksListContainer .works-library-row').length,
    activeHeading: document.querySelector('#worksReaderPanel .vix-public-work-header h2')?.textContent?.trim(),
    activeByline: document.querySelector('#worksReaderPanel .vix-public-byline')?.textContent?.trim(),
    hasOverwrittenTitle: document.body.textContent.includes('Comprehensive Guide to Deploying Hermes AI')
  }));
  report.salonDesktop.works39 = worksCheck;
  assert.equal(worksCheck.rowCount, 39);
  assert.equal(worksCheck.activeHeading, 'Cognitive Time And Synchronicity Research');
  assert.ok(worksCheck.activeByline.includes('zT\u{F0D58}'));
  assert.equal(worksCheck.hasOverwrittenTitle, false);
  const shotWorks39 = path.join(outDir, '06_works_39_canonical_batch_b.png');
  await pDesktop.screenshot({ path: shotWorks39, fullPage: false });
  report.screenshots.push(shotWorks39);

  // Return to Salon and screenshot bottom showing Diapason above visible #bcBiasDraft
  await pDesktop.evaluate(() => { window.location.hash = '#collection'; });
  await pDesktop.waitForTimeout(150);
  await pDesktop.locator('#bcBiasDraft').scrollIntoViewIfNeeded();
  const shotBottom = path.join(outDir, '04_salon_bottom_diapason_and_draft.png');
  await pDesktop.screenshot({ path: shotBottom, fullPage: false });
  report.screenshots.push(shotBottom);

  await pDesktop.close();

  // ── C. Mobile Viewport Witness (390x844) ──────────────────────────────────
  const pMobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await wireListeners(pMobile, 'salon-mobile');
  await pMobile.goto(`${BASE}/vix-cyb.html#collection`, { waitUntil: 'networkidle' });
  await pMobile.waitForSelector('#vixenBiasGrainSeam svg.bg-grain-svg--operable');
  await pMobile.locator('#vixenBiasGrainSeam').scrollIntoViewIfNeeded();
  await pMobile.locator('#vixenBiasGrainSeam .bg-thread-group .bg-seam-hit').first().click();
  await pMobile.waitForSelector('#bglPassageway:not([hidden])');

  const mobCheck = await pMobile.evaluate(() => {
    const svg = document.querySelector('#vixenBiasGrainSeam svg');
    const pw = document.getElementById('bglPassageway');
    const gridStyle = pw ? getComputedStyle(pw.querySelector('.bgl-pw-grid')).gridTemplateColumns : '';
    return {
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      svgWidth: Math.round(svg?.getBoundingClientRect().width || 0),
      pwGridCols: gridStyle.split(' ').filter(Boolean).length,
      threads: document.querySelectorAll('#vixenBiasGrainSeam .bg-thread-group').length
    };
  });
  report.salonMobile = mobCheck;
  assert.equal(mobCheck.threads, 39);
  assert.equal(mobCheck.pwGridCols, 1, 'Mobile passageway should collapse to 1 column');
  assert.ok(mobCheck.overflowX <= 2, `Unexpected horizontal overflow on 390px mobile: ${mobCheck.overflowX}px`);

  const shotMob = path.join(outDir, '05_salon_mobile_390_passageway.png');
  await pMobile.screenshot({ path: shotMob, fullPage: false });
  report.screenshots.push(shotMob);
  await pMobile.close();

  assert.equal(report.consoleErrors.length, 0, `Console errors: ${JSON.stringify(report.consoleErrors)}`);
  assert.equal(report.pageErrors.length, 0, `Page errors: ${JSON.stringify(report.pageErrors)}`);
  assert.equal(report.failedRequests.length, 0, `Failed requests: ${JSON.stringify(report.failedRequests)}`);

  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
