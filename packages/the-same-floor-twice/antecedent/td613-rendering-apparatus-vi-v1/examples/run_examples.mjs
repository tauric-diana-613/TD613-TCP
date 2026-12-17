#!/usr/bin/env node
/**
 * Minimal neutral runnable examples exercising the thin-waist core, F1–F6
 * rendering/geometry operators, and optional Layer-0 companions headlessly.
 * Zero aesthetic prescription; empirical_credit = 0.
 */

import * as app from '../apparatus/index.mjs';
import * as goa07 from '../companions/atlas-goa/goa-v07-engine.mjs';
import * as atlasSucc from '../companions/atlas-goa/atlas-math-runtime-successor.mjs';

const clock = app.coreClock.createHostClock({ maxFps: 30, initialAmbientSec: 0.25 });
clock.step(100);
clock.advanceMathematical(0.5);
clock.recordEvent('EXAMPLE_RUN');

const vp = app.coreViewport.normalizeViewport({ width: 960, height: 600, dpr: 2 });
const samplePoints = [];
for (let y = 60; y <= 540; y += 80) for (let x = 80; x <= 880; x += 120) samplePoints.push({ x, y });

// F1: Field & Beat Radiometry
const f1Beats = app.beatRadiometry.measureCoutureBeats({
  width: vp.width, height: vp.height, devicePixelRatio: vp.dpr,
  time: clock.snapshot().domains.ambient, seed: 42, samplePoints
});

// F2: Parametric & Topological Geometry
const f2Opaline = app.opalineGeometry.coutureGeometry({
  width: vp.width, height: vp.height, time: clock.snapshot().domains.ambient, sourceIds: ['EX-A', 'EX-B'], devicePixelRatio: vp.dpr
});
const f2TheaterOpen = app.theaterGeometry.projectLoomGeometry({
  packet: {
    geometry: { pressure: 0.6, route: 'return', missingness: [], rest: false },
    analysis: { release_boundary: { raw_release_allowed: true } },
    alert: { observed_vs_modeled: 'MODELED_DEMO', severity: 'GREEN' }
  },
  progress: 0.5
});

// F3: 5-Director Semantic Motion Bridge
const f3Frame = app.semanticMotionBridge.renderDomeArt('cockpit', { relation: 'gathering', activeViewId: 'cockpit' }, { width: vp.width, height: vp.height, dpr: vp.dpr }, clock.snapshot().domains.ambient);
const f3DiagnosticSvg = app.semanticMotionBridge.renderDiagnosticSvg(f3Frame);

// F4: Bilateral Directional Seam
const corpus = app.biasGrain.buildGrainCorpus([
  { work_id: 'a', title: 'Sample A', text: 'holonomy curvature fiber rank variance covariance seam matrix projection' },
  { work_id: 'b', title: 'Sample B', text: 'covariance variance seam projection examination leverage anomaly matrix' },
  { work_id: 'c', title: 'Sample C', text: 'harmonic oscillator commutator ladder algebra parity qubit entropy' }
]);
const f4Grain = app.biasGrain.composeBiasGrain(corpus, { workIdA: 'a', workIdB: 'b', lag: 24 });
const f4Svg = app.biasGrain.renderBiasGrainSVG(f4Grain);

// F5: Decoupled Phasonic Stave
const f5Svg = app.phasonicStave.renderPhasonicStaveSVG({ width: 420, height: 48, gamma: 0.72, phaseOffset: 0.2, slippage: 0.3, parataxis: 0.5 });

// Optional F7 Companion Check
const c05 = goa07.evaluateClaimRelativeV7([[1, 0], [0, 1e-13]], [1, 5e-10], { noise_model: 'UNIT_ISOTROPIC' });
const invScale = atlasSucc.invertMatrixFloat([[1e-16, 0, 0], [0, 1e-16, 0], [0, 0, 1e-16]]);

console.log(JSON.stringify({
  clock_domains: clock.snapshot().domains,
  viewport: { width: vp.width, height: vp.height, backingPixels: vp.backingPixels },
  f1_beat_peaks: f1Beats.peakCount,
  f2_opaline_ribs: f2Opaline.ribs.length,
  f2_theater_open_segments: f2TheaterOpen.strands[0].split('M').length - 1,
  f3_diagnostic_svg_bytes: f3DiagnosticSvg.length,
  f4_bias_grain_svg_bytes: f4Svg.length,
  f5_decoupled_stave_svg_bytes: f5Svg.length,
  optional_f7_claim05_exact_Q_var: c05.stratum_3_exact_claim_statistical_estimability.exact_kkt_q_resolution.exact_blue_variance_Q,
  optional_f7_scale_safe_inv_diag: invScale[0][0]
}, null, 2));
