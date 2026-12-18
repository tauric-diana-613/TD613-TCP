import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

import * as BOL from '../src/app/body-of-light.mjs';
import { V3_CAUSTIC_FRAGMENT_SHADER, V2_CAUSTIC_FRAGMENT_SHADER, SIGNED_PSI_FRAGMENT_SHADER } from '../src/app/body-of-light/optical-field.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const SHOTS_DIR = path.join(ROOT, 'verify', 'screenshots-room3');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

// 1. Offline Mathematical & Shader Checks (`TSFT-28`, `TSFT-29`, `TSFT-35`, `TSFT-41`)
const quadRef = BOL.evaluateQuadratureReferenceCounterexample();
assert.equal(quadRef.coherent_intensity, 2);
assert.equal(quadRef.incoherent_reference, 2);
assert.equal(quadRef.coherent_amplitude_upper_bound, 4);

const glslIssues = [
  ...BOL.auditGlslSmoothstepEdges(V3_CAUSTIC_FRAGMENT_SHADER),
  ...BOL.auditGlslSmoothstepEdges(V2_CAUSTIC_FRAGMENT_SHADER),
  ...BOL.auditGlslSmoothstepEdges(SIGNED_PSI_FRAGMENT_SHADER)
];
assert.equal(glslIssues.length, 0, `Reversed smoothstep edges found: ${JSON.stringify(glslIssues)}`);

assert.deepEqual(Array.from(BOL.MATERIAL_MODES), ['swarm', 'opaline', 'mesh', 'cuirass']);
assert.equal(BOL.DEFAULT_BODY_STATE.mirrorSymmetry, false);

// Stationary-target solver invariant across all 21 joints (`TSFT-35`)
{
  const pose = BOL.applyPosePreset(BOL.DEFAULT_BODY_STATE, 'CONTRAPPOSTO').pose;
  const fk = BOL.evaluateManikinFK(pose);
  const camR = BOL.cameraTransformMatrix(0.42, 0.08);
  const vp = { cx: 0, cy: 0, stageScale: 1, fov: 4.2 };
  for (const id of BOL.BODY_JOINT_IDS) {
    const pt = BOL.projectWorldPoint(fk.joints[id], camR, vp);
    const dragged = BOL.dragManikinJoint(pose, id, pt.x, pt.y, { viewYaw: 0.42, viewPitch: 0.08, mirrorSymmetry: false });
    const nextFk = BOL.evaluateManikinFK(dragged.pose);
    for (const j2 of BOL.BODY_JOINT_IDS) {
      const pAfter = BOL.projectWorldPoint(nextFk.joints[j2], camR, vp);
      const dispPx = Math.hypot(pAfter.x - BOL.projectWorldPoint(fk.joints[j2], camR, vp).x, pAfter.y - BOL.projectWorldPoint(fk.joints[j2], camR, vp).y) * 900 * 0.42;
      assert.ok(dispPx < 1e-6, `Stationary drift on ${id} moved ${j2} by ${dispPx}px`);
    }
  }
}

// 2. Serve V5 Root via lightweight static HTTP for Playwright
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const filePath = path.join(ROOT, urlPath === '/' ? 'verify/room3_proving_harness.html' : urlPath);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/verify/room3_proving_harness.html`;

const consoleErrors = [];
const pageErrors = [];
const browser = await chromium.launch({ headless: true, ...(process.env.TSFT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.TSFT_CHROMIUM_EXECUTABLE } : {}), args: ['--enable-unsafe-swiftshader'] });

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', (msg) => {
    if (msg.type() === 'error') { consoleErrors.push(msg.text()); console.error('CONSOLE_ERR:', msg.text()); }
  });
  page.on('pageerror', (err) => { pageErrors.push(String(err)); console.error('PAGE_ERR:', err); });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  assert.equal(await page.locator('[data-el="gravitySelect"]').inputValue(), 'TERRESTRIAL');
  await page.selectOption('[data-el="gravitySelect"]', 'POSE');
  await page.selectOption('[data-el="presetSelect"]', 'ANATOMICAL_NEUTRAL');

  // Verify TSFT-41 canonical material button order
  const geomOrder = await page.evaluate(() => Array.from(document.querySelectorAll('[data-geom]')).map((b) => b.dataset.geom));
  assert.deepEqual(geomOrder, ['swarm', 'opaline', 'mesh', 'cuirass']);

  // Verify TSFT-40 Optics select directly left of Pose preset select in bottom dock
  const dockOrder = await page.evaluate(() => {
    const optic = document.querySelector('[data-el="opticSelect"]');
    const preset = document.querySelector('[data-el="presetSelect"]');
    const or = optic.getBoundingClientRect();
    const pr = preset.getBoundingClientRect();
    return {
      opticRight: or.right,
      presetLeft: pr.left,
      sameRow: Math.abs(or.top - pr.top) < 12,
      drawerHidden: document.querySelector('[data-el="drawer"]').hidden
    };
  });
  assert.equal(dockOrder.drawerHidden, true);
  assert.ok(dockOrder.opticRight <= dockOrder.presetLeft + 8 && dockOrder.sameRow, 'Optics select must sit left of Pose select on same dock row');

  // Record Floor/Cupola digest baseline before Room III play
  const initialDigests = await page.evaluate(() => {
    const st = window.__TSFT_ROOM3_HARNESS__.controller.state;
    return { floor: st.floor.digest, cupola: st.cupola.digest };
  });

  // TSFT-35 Stationary Click-Hold on rWrist, crown, lAnkle
  const statRes = await page.evaluate(() => {
    const h = window.__TSFT_ROOM3_HARNESS__;
    const before = h.room.getRoomStatus();
    const canvas = document.querySelector('[data-el="loomCanvas"]');
    const rect = canvas.getBoundingClientRect();
    return { before, rect: { left: rect.left, top: rect.top } };
  });

  for (const jId of ['rWrist', 'lElbow', 'crown', 'lAnkle']) {
    const pt = statRes.before.projectedJoints[jId];
    await page.mouse.move(statRes.rect.left + pt.x, statRes.rect.top + pt.y);
    await page.mouse.down();
    await page.waitForTimeout(40);
    await page.mouse.up();
    const after = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
    const dx = after.projectedJoints[jId].x - pt.x;
    const dy = after.projectedJoints[jId].y - pt.y;
    assert.ok(Math.hypot(dx, dy) < 0.05, `Stationary browser pointer click shifted ${jId} by ${Math.hypot(dx, dy)} px`);
  }

  // TSFT-37 Independent limb drag: drag rWrist -> lWrist must stay fixed
  const rWristStart = statRes.before.projectedJoints.rWrist;
  const lWristStart = statRes.before.projectedJoints.lWrist;
  await page.mouse.move(statRes.rect.left + rWristStart.x, statRes.rect.top + rWristStart.y);
  await page.mouse.down();
  await page.mouse.move(statRes.rect.left + rWristStart.x + 85, statRes.rect.top + rWristStart.y - 65, { steps: 10 });
  await page.mouse.up();

  const afterIndep = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
  assert.ok(Math.hypot(afterIndep.projectedJoints.rWrist.x - rWristStart.x, afterIndep.projectedJoints.rWrist.y - rWristStart.y) > 20, 'rWrist must move when dragged');
  assert.ok(Math.hypot(afterIndep.projectedJoints.lWrist.x - lWristStart.x, afterIndep.projectedJoints.lWrist.y - lWristStart.y) < 0.5, 'lWrist must remain independent with mirror OFF');
  assert.ok(afterIndep.boneLengthInvariant.maxAbsError < 1e-12);

  // TSFT-38 Pelvic rotation vs Body-Surface translation
  const pelvisBefore = afterIndep.projectedJoints.pelvis;
  const rootBefore = afterIndep.foundryState.pose.rootPos.slice();
  await page.mouse.move(statRes.rect.left + pelvisBefore.x, statRes.rect.top + pelvisBefore.y);
  await page.mouse.down();
  await page.mouse.move(statRes.rect.left + pelvisBefore.x + 36, statRes.rect.top + pelvisBefore.y + 12, { steps: 6 });
  await page.mouse.up();
  const afterPelvis = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
  assert.equal(afterPelvis.foundryState.pose.rootPos[0], rootBefore[0], 'Dragging pelvis joint must rotate pelvis without translating rootPos');

  // Grab upper chest torso surface (`0.72*sternum + 0.28*waist`) unambiguously outside joint handles & drag -> moves whole body!
  const chestX = afterPelvis.projectedJoints.sternum.x * 0.72 + afterPelvis.projectedJoints.waist.x * 0.28;
  const chestY = afterPelvis.projectedJoints.sternum.y * 0.72 + afterPelvis.projectedJoints.waist.y * 0.28;
  await page.mouse.move(statRes.rect.left + chestX, statRes.rect.top + chestY);
  await page.mouse.down();
  await page.mouse.move(statRes.rect.left + chestX - 52, statRes.rect.top + chestY - 24, { steps: 8 });
  await page.mouse.up();
  const afterBodyMove = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
  assert.ok(Math.abs(afterBodyMove.foundryState.pose.rootPos[0] - rootBefore[0]) > 0.05, 'Body surface drag must translate whole figure');

  // Double-click Silver Hold + drag + release -> silverHold enters true then clears after drop (`TSFT-38`)
  const chest2X = afterBodyMove.projectedJoints.sternum.x * 0.72 + afterBodyMove.projectedJoints.waist.x * 0.28;
  const chest2Y = afterBodyMove.projectedJoints.sternum.y * 0.72 + afterBodyMove.projectedJoints.waist.y * 0.28;
  await page.mouse.dblclick(statRes.rect.left + chest2X, statRes.rect.top + chest2Y);
  await page.waitForTimeout(320);
  const frozenStatus = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
  assert.equal(frozenStatus.foundryState.silverHold, true, 'Double-clicking body surface must engage Silver Hold');

  // Switch to dramatic pose and capture frozen-time Silver Hold screenshot first
  await page.evaluate(() => { window.__TSFT_FREEZE_BG_TIME__ = 1.85; });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(SHOTS_DIR, 'room3_silver_hold.png') });

  // Drag while frozen & drop -> releases Silver Hold
  await page.mouse.move(statRes.rect.left + chest2X, statRes.rect.top + chest2Y);
  await page.mouse.down();
  await page.mouse.move(statRes.rect.left + chest2X + 55, statRes.rect.top + chest2Y + 18, { steps: 6 });
  await page.mouse.up();
  const droppedStatus = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus());
  assert.equal(droppedStatus.foundryState.silverHold, false, 'Dropping repositioned figure must release Silver Hold');

  // Verify TSFT-34 / V6.2 Armoire placement, Material shuffle, and Reset Material
  const armoireLayout = await page.evaluate(() => {
    const bank = document.querySelector('.foundry-material-bank');
    const cuirass = bank.querySelector('[data-geom="cuirass"]').getBoundingClientRect();
    const shuffle = bank.querySelector('[data-act="shuffleMaterial"]').getBoundingClientRect();
    const dress = bank.querySelector('[data-act="toggleWardrobe"]').getBoundingClientRect();
    const resetPose = document.querySelector('[data-act="resetPose"]').getBoundingClientRect();
    const resetMat = document.querySelector('[data-act="resetMaterial"]').getBoundingClientRect();
    const text = document.body.innerText;
    return {
      hasAtelierText: /atelier/i.test(text),
      hasArmoireText: /armoire/i.test(bank.textContent),
      shuffleBetweenCuirassAndDress: cuirass.right <= shuffle.left + 4 && shuffle.right <= dress.left + 4,
      resetMaterialBelowResetPose: resetMat.top >= resetPose.bottom - 2
    };
  });
  assert.equal(armoireLayout.hasAtelierText, false, 'Atelier must not appear anywhere in Room III');
  assert.equal(armoireLayout.hasArmoireText, true, 'Armoire must appear inside Material bank');
  assert.equal(armoireLayout.shuffleBetweenCuirassAndDress, true, 'Material shuffle must sit between Cuirass and Dress');
  assert.equal(armoireLayout.resetMaterialBelowResetPose, true, 'Reset Material must sit below Reset Pose');

  const beforeShuffle = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus().foundryState);
  await page.click('[data-act="shuffleMaterial"]');
  await page.waitForTimeout(120);
  const afterShuffle = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus().foundryState);
  assert.notEqual(afterShuffle.geomMode, beforeShuffle.geomMode, 'Material shuffle must switch material');
  assert.notDeepEqual(afterShuffle.wardrobe, beforeShuffle.wardrobe, 'Material shuffle must randomize Armoire');

  await page.click('[data-act="resetMaterial"]');
  await page.waitForTimeout(120);
  const afterResetMat = await page.evaluate(() => window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus().foundryState);
  assert.equal(afterResetMat.geomMode, 'swarm', 'Reset Material must restore 39-Swarm');
  for (const k of ['bodice', 'skirt', 'sleeves', 'diadem', 'trails', 'floorRing']) {
    assert.equal(afterResetMat.wardrobe[k], false, `Reset Material must clear ${k}`);
  }

  // TSFT-34 Undo & Reset Pose check
  await page.click('[data-act="resetPose"]');
  await page.selectOption('[data-el="presetSelect"]', 'CONTRAPPOSTO');
  await page.selectOption('[data-el="opticSelect"]', 'PHI_QUASI');
  await page.click('[data-act="harmonicRing"]');
  await page.waitForTimeout(180);

  // TSFT-41 Capture all 4 materials with IDENTICAL frozen background time (`window.__TSFT_FREEZE_BG_TIME__ = 1.85`)
  for (const mode of ['swarm', 'opaline', 'mesh', 'cuirass']) {
    await page.click(`[data-geom="${mode}"]`);
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(SHOTS_DIR, `room3_${mode}.png`) });
  }

  // Also test Signed PSI registration and optics check (`TSFT-36`)
  await page.click('[data-field="SIGNED_PSI"]');
  await page.waitForTimeout(180);
  const regCheck = await page.evaluate(() => {
    const st = window.__TSFT_ROOM3_HARNESS__.room.getRoomStatus();
    const { viewport, projectedJoints, projectedSources } = st;
    let maxErrPx = 0;
    for (const s of projectedSources) {
      if (s.kind !== 'joint') continue;
      const jp = projectedJoints[s.id];
      const sx = viewport.cx + s.x * viewport.stageScale;
      const sy = viewport.cy + s.y * viewport.stageScale;
      maxErrPx = Math.max(maxErrPx, Math.hypot(sx - jp.x, sy - jp.y));
    }
    return { maxErrPx };
  });
  assert.ok(regCheck.maxErrPx < 0.05, `Projected source registration mismatch: ${regCheck.maxErrPx}px`);

  // TSFT-39 Gravity environments test + Room I isolation check
  await page.click('[data-geom="opaline"]');
  await page.click('[data-field="V3_CAUSTIC"]');
  for (const grav of ['WEIGHTLESS', 'LUNAR', 'TERRESTRIAL', 'PHASON_TIDE', 'POSE']) {
    await page.selectOption('[data-el="gravitySelect"]', grav);
    const stAfterSteps = await page.evaluate(() => {
      let s;
      for (let i = 0; i < 20; i++) s = window.__TSFT_ROOM3_HARNESS__.stepClock(0.032);
      return s;
    });
    assert.ok(stAfterSteps.boneLengthInvariant.maxAbsError < 1e-12, `Bone stretch detected in gravity mode ${grav}`);
  }

  const endDigests = await page.evaluate(() => {
    const st = window.__TSFT_ROOM3_HARNESS__.controller.state;
    return { floor: st.floor.digest, cupola: st.cupola.digest };
  });
  assert.equal(endDigests.floor, initialDigests.floor, 'Room III play must NOT mutate Room I Floor without Acquire click');
  assert.equal(endDigests.cupola, initialDigests.cupola, 'Room III play must NOT mutate Room I Cupola without Acquire click');

  // Mobile 390x844 screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS_DIR, 'room3_mobile_390.png') });

  assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
  assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);

  console.log(JSON.stringify({
    status: 'PASS',
    quadrature_ref: quadRef,
    glsl_issues: glslIssues.length,
    geom_order: geomOrder,
    registration_max_err_px: regCheck.maxErrPx,
    console_errors: consoleErrors.length,
    page_errors: pageErrors.length,
    screenshots_written: 6
  }, null, 2));
} finally {
  await browser.close();
  server.close();
}
