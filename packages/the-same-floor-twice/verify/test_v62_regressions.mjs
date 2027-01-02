#!/usr/bin/env node
/**
 * V6.2 Regression Coverage (`PR #1849`, `PR #1853`, `Wave 1A`, `Wave 3`).
 * Verifies 3D couture dynamics/geometry, Dancer Aether vs Ragdoll, async shader compile,
 * living-title sprite cache budget, and Room III Armoire / Material shuffle / mobile reset contracts.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateManikinFK } from '../src/app/body-of-light/rig-3d.mjs';
import { createDefaultBodyState } from '../src/app/body-of-light.mjs';
import { createPhysicsSimulationState, stepBodyPhysics } from '../src/app/body-of-light/physics-body.mjs';
import {
  createCoutureDynamicsState,
  resetCoutureDynamics,
  stepCoutureDynamics,
  buildCouture3DGeometry
} from '../src/app/body-of-light/couture-3d.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// 1. PR #1849: 3D couture dynamics + geometry (equipped positive check + empty negative control)
const body = createDefaultBodyState();
const fk = evaluateManikinFK(body.pose);
const dyn = createCoutureDynamicsState();
stepCoutureDynamics(dyn, fk, 1 / 60, false);
const equippedGeo = buildCouture3DGeometry(fk, {
  dyn,
  time: 0.5,
  wardrobe: { bodice: true, skirt: true, sleeves: true, diadem: true, trails: true, floorRing: true }
});
function assertEquippedCoutureGeometry(geo) {
  assert.ok(geo && geo.data instanceof Float32Array, 'couture geometry data must be Float32Array');
  assert.ok(Number.isInteger(geo.vertexCount) && geo.vertexCount > 0, 'equipped couture vertexCount must be > 0');
  assert.equal(geo.data.length, geo.vertexCount * 9, 'couture geometry stride must equal 9 floats per vertex');
  assert.ok(geo.diademVerts > 0 && geo.gownVerts > 0 && geo.veilVerts > 0, 'equipped couture must populate diadem, gown, and veil slices');
  for (let i = 0; i < geo.data.length; i += 9) {
    const px = geo.data[i], py = geo.data[i + 1], pz = geo.data[i + 2];
    const nx = geo.data[i + 3], ny = geo.data[i + 4], nz = geo.data[i + 5];
    const u = geo.data[i + 6], v = geo.data[i + 7], kind = geo.data[i + 8];
    assert.ok(Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(pz), 'positions must be finite');
    assert.ok(Math.abs(px) < 10 && Math.abs(py) < 10 && Math.abs(pz) < 10, 'positions must stay within bounded stage range');
    const nLen = Math.hypot(nx, ny, nz);
    assert.ok(Number.isFinite(nLen) && nLen > 0.5 && nLen < 1.5, 'normals must be finite near-unit vectors');
    assert.ok(Number.isFinite(u) && Number.isFinite(v) && Number.isFinite(kind), 'uv and kind attributes must be finite');
  }
}
assertEquippedCoutureGeometry(equippedGeo);

const emptyGeo = buildCouture3DGeometry(fk, {
  dyn,
  time: 0.5,
  wardrobe: { bodice: false, skirt: false, sleeves: false, diadem: false, trails: false, floorRing: false }
});
assert.equal(emptyGeo.vertexCount, 0, 'empty wardrobe control must emit 0 vertices');
assert.equal(emptyGeo.data.length, 0, 'empty wardrobe control must emit 0 floats');
assert.throws(
  () => assertEquippedCoutureGeometry(emptyGeo),
  /vertexCount must be > 0/,
  'empty wardrobe control must fail equipped geometry assertion'
);
resetCoutureDynamics(dyn);

// 2. PR #1849: Dancer Aether (choreography: true) vs Free Ragdoll (choreography: false)
const simDance = createPhysicsSimulationState(body.pose);
const simRag = createPhysicsSimulationState(body.pose);
let pDance = body.pose;
let pRag = body.pose;
for (let i = 1; i <= 30; i++) {
  pDance = stepBodyPhysics(simDance, pDance, { gravityMode: 'AETHER', choreography: true, dtSec: 1 / 60, time: i / 60 });
  pRag = stepBodyPhysics(simRag, pRag, { gravityMode: 'AETHER', choreography: false, dtSec: 1 / 60, time: i / 60 });
}
assert.notDeepEqual(pDance, pRag, 'Dancer Aether choreography must diverge from Free Ragdoll');

// 3. PR #1853: Async shader compile + 48 MiB sprite cache contracts
const floorCanvasSrc = fs.readFileSync(path.join(rootDir, 'src', 'app', 'floor-canvas.mjs'), 'utf8');
assert.ok(floorCanvasSrc.includes('KHR_parallel_shader_compile'), 'floor-canvas must use KHR_parallel_shader_compile');
assert.ok(floorCanvasSrc.includes('COMPLETION_STATUS_KHR'), 'floor-canvas must check COMPLETION_STATUS_KHR');
const tauTypoSrc = fs.readFileSync(path.join(rootDir, 'src', 'app', 'tau-typography.mjs'), 'utf8');
assert.ok(tauTypoSrc.includes('48*1024*1024') || tauTypoSrc.includes('48 * 1024 * 1024'), 'tau-typography must keep 48 MiB sprite cache');

// 4. Wave 1A + Wave 3 Room III Armoire / Material shuffle / reset recovery / open disclosure
const room3Src = fs.readFileSync(path.join(rootDir, 'src', 'rooms', 'room-tawanna-amari.mjs'), 'utf8');
assert.ok(!/atelier/i.test(room3Src), 'Room III source must not contain Atelier');
assert.ok(room3Src.includes('Armoire'), 'Room III must use Armoire');
assert.ok(room3Src.includes('data-act="shuffleMaterial"'), 'Room III must include Material shuffle button');
assert.ok(room3Src.includes('data-act="resetMaterial"'), 'Room III must include Reset Material button');
// The reparative commission moves the legacy bare reset into the shared reset group.
assert.ok(!room3Src.includes('class="foundry-mobile-reset-float"'), 'No competing floating reset');
assert.match(room3Src, /data-act="mobileResetRoom"[^>]*>Bare starting pose<\/button>/, 'Legacy bare reset remains named and available');
assert.equal((room3Src.match(/data-act="mobileResetRoom"/g)||[]).length, 3, 'One markup action plus its two existing selectors');
assert.ok(room3Src.includes("confirm('Return to the bare starting pose?"), 'Destructive bare reset discloses its consequence');
assert.match(room3Src, /data-act="resetRoom"[^>]*>Reset Room<\/button>/, 'Ordinary Room reset remains a separate action');
assert.ok(room3Src.includes("['openStudio','Studio','room3-studio']"),'Studio has a direct opening');
assert.ok(room3Src.includes("els.studio.hidden=layer!=='studio'") && room3Src.includes('els.drawer.hidden=!instrument') && room3Src.includes('els.wardrobeDrawer.hidden=!wardrobe'),'Only the chosen face is exposed');
assert.ok(room3Src.includes('watchInput(root);'),'Input change preserves the selected face');
const cssSrc = fs.readFileSync(path.join(rootDir, 'src', 'styles', 'exhibition.css'), 'utf8');
assert.ok(cssSrc.includes('@media(min-width:821px) and (max-height:520px)'), 'Room III must keep short-landscape sidebar clearance rules');

console.log(JSON.stringify({
  schema: 'wildfield.same-floor.v62-regressions/v1',
  couture_3d_ok: true,
  dancer_aether_vs_ragdoll_ok: true,
  async_shader_and_sprite_cache_ok: true,
  room3_armoire_mobile_contracts_ok: true,
  empirical_credit: 0,
  overall: 'PASS'
}, null, 2));
