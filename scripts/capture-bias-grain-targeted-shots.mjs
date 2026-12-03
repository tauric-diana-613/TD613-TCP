import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const outDir = path.resolve('docs/bias-grain-preview-shots');
fs.mkdirSync(outDir, { recursive: true });
const BASE = 'http://127.0.0.1:6140/encyclopedia';
const browser = await chromium.launch({ headless: true });

try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  // 1. Salon Top — Folded Cuirass Corset restored
  await p.goto(`${BASE}/vix-cyb.html#collection`, { waitUntil: 'networkidle' });
  await p.waitForSelector('#vixenBiasGrainSeam svg.bg-grain-svg--operable');
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(250);
  await p.screenshot({ path: path.join(outDir, '01_salon_corset_top.png') });

  // 2. Salon Operative Bias Grain + JOINED Thread Passageway
  await p.locator('#vixenSynthesisSalon select[aria-label="Choose Work 1"]').selectOption('emwork_e026dfda7f98393d8c020067');
  await p.locator('#vixenSynthesisSalon select[aria-label="Choose Work 2"]').selectOption('emwork_f4cfab9c72c147e15fa5ebe7');
  await p.locator('#bglTauLexInput').evaluate((el) => {
    el.value = '12';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.locator('#vixenBiasGrainSeam .bg-thread-group[data-grain-state="JOINED"] .bg-seam-hit').first().click();
  await p.waitForSelector('#bglPassageway:not([hidden])');
  await p.locator('#vixenBiasGrainSeam').scrollIntoViewIfNeeded();
  await p.screenshot({ path: path.join(outDir, '02_salon_bias_grain_passageway.png') });

  // 3. Salon Bottom — Diapason above visible First-Edition Bias Draft
  await p.keyboard.press('Escape');
  await p.locator('#bcBiasDraft').scrollIntoViewIfNeeded();
  await p.screenshot({ path: path.join(outDir, '03_salon_bottom_diapason_and_draft.png') });

  // 4. Works — 39 Canonical Works + Batch-B verbatim zT attribution
  await p.evaluate(() => { window.location.hash = '#works/vixwork_c90233bf09f6'; });
  await p.waitForTimeout(350);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: path.join(outDir, '04_works_39_canonical.png') });

  // 5. Podium Entrance (Threshold Bias Draft + Human/AI doors)
  await p.goto(`${BASE}/vix-cyb/podium.html`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(250);
  await p.screenshot({ path: path.join(outDir, '05_podium_entrance.png') });

  // 6. Human Podium (active Maestro collaboration session with source trail + contextual naming notes)
  await p.goto(`${BASE}/vix-cyb/human-podium.html`, { waitUntil: 'networkidle' });
  await p.waitForSelector('[data-vma-role="MAESTRO"]');
  await p.locator('[data-vma-role="MAESTRO"]').click();
  await p.locator('#vmaStart').click();
  await p.waitForSelector('#vmaPlayPanel:not([hidden])');
  await p.waitForSelector('#vmaTitleConventionAdvisory');
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(250);
  await p.screenshot({ path: path.join(outDir, '06_human_podium_title_advisory.png') });
  await p.close();

  // 7. Mobile 390x844 Salon Bias Grain + Passageway
  const pm = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await pm.goto(`${BASE}/vix-cyb.html#collection`, { waitUntil: 'networkidle' });
  await pm.waitForSelector('#vixenBiasGrainSeam svg.bg-grain-svg--operable');
  await pm.locator('#vixenBiasGrainSeam').scrollIntoViewIfNeeded();
  await pm.locator('#vixenBiasGrainSeam .bg-thread-group .bg-seam-hit').first().click();
  await pm.waitForSelector('#bglPassageway:not([hidden])');
  await pm.screenshot({ path: path.join(outDir, '07_salon_mobile_390.png') });
  await pm.close();

  console.log('TARGETED_SHOTS_OK', fs.readdirSync(outDir));
} finally {
  await browser.close();
}
