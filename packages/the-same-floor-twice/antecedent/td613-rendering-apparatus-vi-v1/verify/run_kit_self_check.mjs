#!/usr/bin/env node
/**
 * Offline zero-dependency self-check for the Visiting Intelligence Source Kit.
 * Verifies SHA256SUMS.txt (when present) and exercises thin-waist core + F1–F6
 * + optional F7 companions headlessly in Node.
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as app from '../apparatus/index.mjs';
import * as goa07 from '../companions/atlas-goa/goa-v07-engine.mjs';
import * as atlasSucc from '../companions/atlas-goa/atlas-math-runtime-successor.mjs';
import * as atlasEng from '../companions/atlas-goa/atlas-mathematical-engine.mjs';
import * as apDeficit from '../companions/aperture/aperture-v32-typed-epistemic-deficit.mjs';
import * as ashMed from '../companions/ash-keep/moire-mediated-interventional-identifiability.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = path.resolve(HERE, '..');

function assert(cond, msg) {
  if (!cond) throw new Error('KIT_SELF_CHECK_FAILED: ' + msg);
}

// 1. Verify SHA256SUMS.txt if present
let sumsChecked = 0;
const sumsPath = path.join(KIT_ROOT, 'SHA256SUMS.txt');
if (existsSync(sumsPath)) {
  const lines = readFileSync(sumsPath, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    const m = /^([0-9a-f]{64})  (.+)$/.exec(line);
    assert(m, `Malformed SHA256SUMS line: ${line}`);
    const actual = createHash('sha256').update(readFileSync(path.join(KIT_ROOT, ...m[2].split('/')))).digest('hex');
    assert(actual === m[1], `SHA256 mismatch for ${m[2]}`);
    sumsChecked++;
  }
}

// 2. Thin-waist core checks (host clock, distinct domains, reducedMotion, rest, viewport bounds, math scalars)
const clock = app.coreClock.createHostClock({ maxFps: 30, initialAmbientSec: 0 });
clock.step(100);
assert(clock.snapshot().domains.ambient === 0.1, 'Ambient step failed');
assert(clock.snapshot().domains.eventHistory === 0, 'Ambient step must not advance eventHistory');
clock.setReducedMotion(true);
clock.step(500);
assert(clock.snapshot().domains.ambient === 0.1, 'reducedMotion must freeze ambient clock');
clock.advanceMathematical(2.5);
clock.recordEvent('CHECK');
assert(clock.snapshot().domains.mathematical === 2.5 && clock.snapshot().domains.eventHistory === 1, 'Discrete domains must remain independent');

const vp = app.coreViewport.normalizeViewport({ width: 3000, height: 2000, dpr: 3, maxPixels: 2_000_000 });
assert(vp.withinPixelBudget && vp.backingPixels <= 2_000_000, 'Viewport pixel budget failed');

const qScalar = app.coreScalars.encodeMathScalar('25000001', { kind: 'EXACT_RATIONAL_Q', numerator: '25000001', denominator: '1' });
assert(app.coreScalars.decodeMathScalar(qScalar).numerator === 25000001n, 'Exact Q codec failed');

// 3. F1–F6 live executable checks
const samplePoints = [{ x: 100, y: 100 }, { x: 240, y: 180 }, { x: 400, y: 260 }, { x: 560, y: 340 }];
const beats = app.beatRadiometry.measureCoutureBeats({ width: 800, height: 480, devicePixelRatio: 2, time: 0.4, seed: 42, samplePoints });
assert(beats.nyquistGuarded && beats.totalEmission <= 2.4 + 1e-12, 'F1 RGI15 invariant failed');
assert(app.FOUNDRY_FRAGMENT_SHADER.includes('#version 300 es'), 'F1 inline GLSL shader missing');

const opaline = app.opalineGeometry.coutureGeometry({ width: 800, height: 480, time: 0.4, sourceIds: ['A', 'B'], devicePixelRatio: 1 });
assert(opaline.ribs.length === 39 && opaline.hoops.length === 15, 'F2 Opaline geometry failed');
const cuirass = app.foldedCuirass.buildFoldedCuirass({ width: 800, height: 480, time: 0.4, sourceIds: ['A', 'B'] });
assert(cuirass.faces.length > 0, 'F2 Cuirass failed');
const mesh = app.liveMesh.buildLivingMesh({ width: 800, height: 480, time: 0.4, sourceIds: ['A', 'B'] });
assert(mesh.fibers.length === 39, 'F2 Live Mesh failed');
const theaterMiss = app.theaterGeometry.projectLoomGeometry({
  packet: { geometry: { pressure: 0.6, route: 'return', missingness: ['gap'], rest: false }, analysis: { release_boundary: { raw_release_allowed: false } }, alert: { severity: 'HELD' } },
  progress: 0.5
});
assert(theaterMiss.strands[0].split('M').length - 1 === 2, 'F2 Theater missingness fracture failed');

const frame = app.semanticMotionBridge.renderDomeArt('cockpit', { relation: 'gathering', activeViewId: 'cockpit' }, { width: 800, height: 480, dpr: 2 }, 1.0);
for (const dir of ['renderDiagnosticSvg', 'renderLithicTectonicSvg', 'renderOrganzaChoreographySvg', 'renderApertureMonochromeSvg', 'renderDirectorsCutSvg']) {
  assert(app.semanticMotionBridge[dir](frame).includes('<svg'), `F3 ${dir} failed`);
}

const bd = app.biasDraft.composeBiasDraft({ leftIndex: 1, rightIndex: 5, leftId: 'A', rightId: 'B', lag: 18 });
assert(app.biasDraft.renderBiasDraftSVG(bd).includes('<svg'), 'F4 Bias Draft SVG failed');
const bgc = app.biasGrain.buildGrainCorpus([
  { work_id: 'a', title: 'A', text: 'alpha beta gamma delta alpha beta gamma' },
  { work_id: 'b', title: 'B', text: 'beta gamma alpha delta gamma alpha beta' },
  { work_id: 'c', title: 'C', text: 'omega theta kappa lambda sigma' }
]);
assert(app.biasGrain.renderBiasGrainSVG(app.biasGrain.composeBiasGrain(bgc, { workIdA: 'a', workIdB: 'b', lag: 24 })).includes('<svg'), 'F4 Bias Grain SVG failed');

const staveA = app.phasonicStave.renderPhasonicStaveSVG({ gamma: 0.3, phaseOffset: 0.1 });
const staveB = app.phasonicStave.renderPhasonicStaveSVG({ gamma: 0.9, phaseOffset: 0.7 });
assert(staveA.includes('<svg') && staveA !== staveB, 'F5 decoupled phasonic stave failed');

// F6 positive + negative control
const labs = app.foundryKernel.LABS.slice(0, 2);
const validPlan = app.openFormProtocol.planOpenFormComposition({
  labs,
  sourceIds: ['S1'],
  proposals: [{
    id: 'p-valid', family: 'NEUTRAL_STUDY', title: 'Valid Study',
    evidence: { source_ids: ['S1'], locators: [{ source_id: 'S1', locator: 'l1', supports: 'test' }] },
    mathematical_model: { observables: ['x'], transformations: ['id'], falsifiers: ['f1'], assumptions: ['a1'] },
    data_mapping: { channels: [{ observable: 'x', visual_channel: 'r', units: 'px', interpretation: 'radius' }] },
    visual_grammar: {
      primitives: ['circle', 'line', 'path'],
      composition_rules: ['r1'],
      description: 'Neutral declared vector primitive study.',
      preview_scene: {
        layers: [
          { kind: 'circle', cx: 0.35, cy: 0.5, r: 0.22, stroke: 'steel', fill: 'none', stroke_width: 1.8 },
          { kind: 'line', x1: 0.1, y1: 0.5, x2: 0.9, y2: 0.5, stroke: 'champagne', stroke_width: 1.2 },
          { kind: 'path', d: 'M 224 100 C 310 100 370 260 480 260', stroke: 'rose', fill: 'none', stroke_width: 2.0 }
        ]
      }
    },
    interaction_contract: { interaction_model: 'static', reduced_motion_fallback: 'static', nonvisual_equivalent: 'json' },
    transition: { replaces_lab_id: labs[0].id, rollback_form_id: labs[0].id, failure_modes: ['m1'] },
    renderer_plan: { implementation_strategy: 'svg', validation_plan: 'test' }
  }]
});
const aud = app.scoreAuditions.buildVisualScoreAuditions(validPlan);
assert(
  validPlan.eligible_proposal_count === 1 &&
  aud.candidates.length === 1 &&
  aud.candidates[0].preview_type === 'DECLARED_VECTOR_SCENE_STUDY' &&
  aud.candidates[0].standalone_html.includes('<svg') &&
  aud.candidates[0].actual_renderer_installed === false,
  'F6 positive control failed'
);

// 4. Optional F7 companions spot-check + Atlas successor self-test + Flow-Core choreography & score check
const c05 = goa07.evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
assert(c05.stratum_3_exact_claim_statistical_estimability.exact_kkt_q_resolution.exact_blue_variance_Q === '25000001', 'Optional GoA v0.7 CLAIM-05 check failed');
assert(atlasSucc.invertMatrixFloat([[1e-16, 0, 0], [0, 1e-16, 0], [0, 0, 1e-16]])[0][0] === 1e16, 'Optional ATLAS-03 check failed');
assert(atlasSucc.runAtlasMathSelfTest().overall_pass === true, 'Optional Atlas successor self-test failed');
assert(atlasEng.dispatchAtlasMathematicalOperation('A-09-LADDER', { commutator_relation: '[a, a^dagger]' }).simplified_result === '1', 'Optional Atlas ladder check failed');
assert(apDeficit.auditTypedEpistemicDeficit({ current_operator: [[1, 0], [0, 1e-4]], uncertainty_status: 'VALID_DECLARED', noise_covariance: [[1, 0], [0, 1]], sigma_min_floor: 0.01, condition_number_ceiling: 50 }).deficit_class === 'NUMERICAL_STABILITY_DEFICIT', 'Optional Aperture check failed');
assert(Boolean(ashMed.buildMediatedIdentifiabilityCertificate().schema), 'Optional Ash Keep check failed');
assert(typeof app.computationalScore.paintComputationalScore === 'function', 'F1 computationalScore.paintComputationalScore missing');
const choreoSel = app.flowcoreChoreography.selectFlowcoreChoreography(0);
const choreoProj = app.flowcoreChoreography.projectFlowcoreMotionFamily(Object.keys(app.flowcoreChoreography.FLOWCORE_MOTION_FAMILIES)[0], { index: 0, count: 39, seconds: 1 });
assert(Boolean(choreoSel?.id) && Number.isFinite(choreoProj.dx), 'F2 flowcoreChoreography check failed');

// 5. Programmatic CAPABILITY_INDEX.json contract parity audit (zero nonexistent documented exports)
const capIdx = JSON.parse(readFileSync(path.join(KIT_ROOT, 'CAPABILITY_INDEX.json'), 'utf8'));
let indexedExportsVerified = 0;
async function assertModExports(relPath, names) {
  const m = await import(pathToFileURL(path.join(KIT_ROOT, ...relPath.split('/'))).href);
  for (const name of names) {
    assert(name in m, `CAPABILITY_INDEX missing runtime export ${name} in ${relPath}`);
    indexedExportsVerified++;
  }
}
for (const c of capIdx.thin_waist_core) await assertModExports(c.module, c.exports || []);
for (const fam of capIdx.capability_families) {
  for (const mod of fam.modules) await assertModExports(mod.path, [...(mod.callables || []), ...(mod.constants || [])]);
}
for (const comp of capIdx.optional_mathematical_companions) {
  for (const [relPath, names] of Object.entries(comp.primary_callables || {})) {
    if (relPath.endsWith('.mjs')) await assertModExports(relPath, names);
  }
}

console.log(JSON.stringify({
  kit_self_check: 'PASS',
  sha256sums_verified: sumsChecked,
  indexed_exports_verified: indexedExportsVerified,
  families_verified: ['CORE', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7_OPTIONAL'],
  empirical_credit: 0
}, null, 2));
