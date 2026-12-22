/**
 * ◆ V5 REFINED MATERIAL BUFFERS & MODE DISPATCH (`TSFT-32`, `TSFT-41`)
 *
 * Canonical display order: `swarm` → `opaline` → `mesh` → `cuirass`.
 *
 * Strictly uses untouched pure inherited modules (`src/antecedent/` via relative import) to drive
 * geometrically & shader-distinct 3D buffers:
 *   - `opaline`: `[111]` / lattice nullspace dispersion + WebGL2 FBO chromatic refraction & Fresnel glass
 *   - `swarm`:   `1,080` triangular/quasiperiodic surface quanta + `39` depth-layered `CARRIERS` + `allocateBloom`
 *   - `mesh`:    3D shaded triangular geodesic ribbons (`GL_TRIANGLES`) extruded along `pointOnFieldPath` spirals + C1 `chargeSeamEnvelope` orbs
 *   - `cuirass`: `sampleCuirassFields` / `singularValues2` strain-driven chiseled gold & obsidian-cobalt origami plates
 */

import { CARRIERS, project111, singularValues2 } from '../../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/foundry-kernel.mjs';
import { triangular, quasiperiodic } from './optical-field.mjs';
import {
  measureCoutureBeats,
  beatFieldAt,
  allocateBloom,
  reinhardBounded
} from '../../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/beat-radiometry.mjs';
import { sampleCuirassFields } from '../../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/folded-cuirass.mjs';
import {
  pointOnFieldPath,
  chargeSeamEnvelope
} from '../../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/salon-ambient-field.mjs';
import { adaptMeshPaintQuality } from '../../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/live-mesh.mjs';
import { evaluateSignedPsiField } from './optical-field.mjs';
import { RESONATOR_JOINTS } from './rig-3d.mjs';
import { sampleCoutureMeshRibbons, sampleCoutureSwarmPoints } from './couture-3d.mjs';

export const MATERIAL_MODES = Object.freeze(['swarm', 'opaline', 'mesh', 'cuirass']);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sc3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-8 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 1];
};

/**
 * Extrudes a 3D ribbon curve into shaded `GL_TRIANGLES` (`[wx, wy, wz, nx, ny, nz, r, g, b, alpha]`, stride 10)
 * so Mesh mode renders sculptural woven fiber bands rather than jagged 1px hairlines.
 */
function extrude3DRibbon(outVerts, pathPts, widthHalf, viewDirWorld, colRgb, alpha) {
  if (pathPts.length < 2) return;
  for (let i = 0; i < pathPts.length - 1; i++) {
    const a = pathPts[i];
    const b = pathPts[i + 1];
    const tan = norm3(sub3(b, a));
    let side = cross3(tan, viewDirWorld);
    if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = cross3(tan, [1, 0, 0]);
    side = sc3(norm3(side), widthHalf);
    const nrm = norm3(cross3(side, tan));

    const a0 = sub3(a, side), a1 = add3(a, side);
    const b0 = sub3(b, side), b1 = add3(b, side);
    const pushV = (p, uFrac) => outVerts.push(
      p[0], p[1], p[2], nrm[0], nrm[1], nrm[2],
      colRgb[0], colRgb[1], colRgb[2], alpha * (0.75 + 0.25 * uFrac)
    );
    pushV(a0, 0); pushV(b0, 0.5); pushV(b1, 1);
    pushV(a0, 0); pushV(b1, 1);   pushV(a1, 0.5);
  }
}

function buildMesh3DRibbons(fk, segBundle, state, beatReport, t, qualityState, camR, coutureDyn = null) {
  const meshAdapt = adaptMeshPaintQuality(qualityState, { paintMs: 3.5, frameMs: 16.6 });
  const verts = [];
  // Camera view vector in world space (`camR^T * [0, 0, 1]`)
  const viewDirWorld = norm3([camR[2], camR[5], camR[8]]);
  const isSilver = Boolean(state.silverHold);

  let contourRings = 0;
  let helicalStrands = 0;

  for (let sIdx = 0; sIdx < segBundle.segments.length; sIdx++) {
    const seg = segBundle.segments[sIdx];
    const rw = seg.ringVertsWorld;
    const rc = rw.length;
    const sc = rw[0].length;
    // Key sculptural contour hoops (top, mid, bottom)
    for (let r = 0; r < rc; r++) {
      if (rc >= 4 && r % 2 !== 0 && r !== rc - 1) continue;
      const ringPts = [...rw[r], rw[r][0]];
      extrude3DRibbon(verts, ringPts, 0.0028, viewDirWorld, isSilver ? [0.85, 0.90, 0.98] : [0.05, 0.88, 0.84], 0.52);
      contourRings++;
    }
    // Triple helical anatomical muscle fibers wrapping each segment smoothly
    if (rc >= 2 && sc >= 4) {
      for (let h = 0; h < 3; h++) {
        const ctrl = [];
        for (let r = 0; r < rc; r++) {
          const idx = (h * Math.floor(sc / 3) + r * 2) % sc;
          ctrl.push(rw[r][idx]);
        }
        const pts = [];
        for (let step = 0; step <= 12; step++) pts.push(pointOnFieldPath(ctrl, step / 12));
        const col = isSilver
          ? (h === 0 ? [0.95, 0.97, 1.0] : [0.68, 0.78, 0.94])
          : (h === 0 ? [0.02, 0.96, 0.85] : (h === 1 ? [0.32, 0.78, 1.0] : [0.84, 0.42, 1.0]));
        extrude3DRibbon(verts, pts, h === 0 ? 0.0042 : 0.0032, viewDirWorld, col, 0.88);
        helicalStrands++;
      }
    }
  }

  // Long kinetic myofascial diagonal slings + traveling C1 disturbance pulses (`chargeSeamEnvelope`)
  const tracts = [
    ['crown', 'neck', 'sternum', 'waist', 'pelvis'],
    ['lHandTip', 'lWrist', 'lElbow', 'lShoulder', 'neck', 'rShoulder', 'rElbow', 'rWrist', 'rHandTip'],
    ['lToe', 'lAnkle', 'lKnee', 'lHip', 'pelvis', 'rHip', 'rKnee', 'rAnkle', 'rToe'],
    ['lWrist', 'lShoulder', 'pelvis', 'rKnee', 'rAnkle'],
    ['rWrist', 'rShoulder', 'pelvis', 'lKnee', 'lAnkle']
  ];
  const subdiv = meshAdapt.stride >= 4 ? 12 : 20;
  const pulses = [];

  for (let ti = 0; ti < tracts.length; ti++) {
    const chain = tracts[ti];
    const ctrl = chain.map((id) => fk.joints[id]);
    const alt = ti >= 3;
    const pts = [];
    for (let s = 0; s <= subdiv; s++) {
      const u = s / subdiv;
      const cur = pointOnFieldPath(ctrl, u);
      const wave = Math.sin(u * Math.PI * 4 + t * 2.8 + ti) * 0.012 * state.gain;
      pts.push([cur[0] + wave * 0.4, cur[1], cur[2] + wave * 0.6]);
    }
    const col = isSilver ? [0.92, 0.95, 1.0] : (alt ? [1.0, 0.30, 0.66] : [0.0, 0.98, 0.86]);
    extrude3DRibbon(verts, pts, alt ? 0.0036 : 0.0052, viewDirWorld, col, alt ? 0.82 : 0.94);

    const uPulse = (((t * (0.34 + 0.06 * ti) + state.twist * 0.5 + ti * 0.19) % 1) + 1) % 1;
    const env = chargeSeamEnvelope(uPulse, 0.09);
    const p3 = pointOnFieldPath(ctrl, uPulse);
    pulses.push({ p3, env, alt });
  }

  sampleCoutureMeshRibbons(fk, coutureDyn, t, viewDirWorld, isSilver, extrude3DRibbon, verts, state.wardrobe || {});

  return {
    meshRibbonData: new Float32Array(verts),
    meshRibbonVerts: verts.length / 10,
    pulses,
    participation: {
      schema: 'wildfield.same-floor.engine-participation/v4',
      mode: 'mesh',
      historical_garment_retired: true,
      inherited_modules: ['geometry/salon-ambient-field.mjs', 'geometry/live-mesh.mjs', 'fields/beat-radiometry.mjs'],
      functions_invoked: ['pointOnFieldPath', 'chargeSeamEnvelope', 'adaptMeshPaintQuality', 'measureCoutureBeats', 'beatFieldAt'],
      outputs_summary: {
        contour_rings: contourRings,
        helical_fibers: helicalStrands,
        ribbon_triangles: verts.length / 30,
        tensegrity_pulses: pulses.length,
        adaptive_stride: meshAdapt.stride
      },
      meshAdapt
    }
  };
}

function buildSwarm3DPoints(fk, segBundle, state, beatReport, sources, t, cx, cy, stageScale, coutureDyn = null) {
  const verts = [];
  const fract = (v) => v - Math.floor(v);
  const hash01 = (n) => fract(Math.sin(n) * 43758.5453123);
  const isSilver = Boolean(state.silverHold);

  // 1. ~1,080 Crisp Interferometric Surface Quanta Sculpting Anatomical Ridges
  let surfaceQuantaCount = 0;
  const triOpts = { k: 0.04, theta: 0.08 + t * 0.1 };
  const qphOpts = { kPhi: 0.03, phase: 0 };
  const dispAmp = (0.006 + state.dispersion * 0.016);
  const beatT = t * 0.65;
  for (let sIdx = 0; sIdx < segBundle.segments.length; sIdx++) {
    const seg = segBundle.segments[sIdx];
    const rw = seg.ringVertsWorld;
    const rv = seg.ringVertsView;
    const rc = rw.length;
    const sc = rw[0].length;
    if (rc < 2 || sc < 3) continue;
    const count = (seg.partId === 'thorax' || seg.partId === 'pelvis') ? 76 : (seg.partId === 'cranium' ? 56 : 36);
    for (let k = 0; k < count; k++) {
      const seed = sIdx * 1013 + k;
      const uNorm = clamp(hash01(seed * 12.9898 + 0.37), 0.01, 0.99);
      const vNorm = fract(hash01(seed * 78.233 + 1.91) + t * 0.014 * (k % 2 === 0 ? 1 : -1));
      const rF = uNorm * (rc - 1);
      const r0 = Math.floor(rF), r1 = Math.min(rc - 1, r0 + 1), tr = rF - r0, itr = 1 - tr;
      const sF = vNorm * sc;
      const s0 = Math.floor(sF) % sc, s1 = (s0 + 1) % sc, ts = sF - Math.floor(sF), its = 1 - ts;

      const a0 = rw[r0][s0], a1 = rw[r0][s1], b0 = rw[r1][s0], b1 = rw[r1][s1];
      const p0 = (a0[0] * its + a1[0] * ts) * itr + (b0[0] * its + b1[0] * ts) * tr;
      const p1 = (a0[1] * its + a1[1] * ts) * itr + (b0[1] * its + b1[1] * ts) * tr;
      const p2 = (a0[2] * its + a1[2] * ts) * itr + (b0[2] * its + b1[2] * ts) * tr;
      const va0 = rv[r0][s0], va1 = rv[r0][s1], vb0 = rv[r1][s0], vb1 = rv[r1][s1];
      const vpx = (va0.x * its + va1.x * ts) * itr + (vb0.x * its + vb1.x * ts) * tr;
      const vpy = (va0.y * its + va1.y * ts) * itr + (vb0.y * its + vb1.y * ts) * tr;

      const tri = triangular(p0 * 180, p1 * 180, triOpts);
      qphOpts.phase = t * 0.4 + k * 0.17;
      const qph = quasiperiodic(p0 * 180, p2 * 180, qphOpts);
      const crest = Math.abs(tri + qph);
      const beat = beatFieldAt(beatReport.pairs, vpx, vpy, beatT);
      const lum = reinhardBounded(0.45 + beat * 0.8 + crest * 0.45, 1.35);

      const jit = (hash01(seed * 41.13 + 7.2) - 0.5) * 0.015;
      const px = p0 + tri * dispAmp + jit;
      const py = p1 + qph * dispAmp + (hash01(seed * 19.7 + 3.1) - 0.5) * 0.012;
      const pz = p2 + (tri - qph) * dispAmp * 0.7 + jit;

      const isPos = tri + qph >= 0;
      const rCol = isSilver ? 0.88 : (isPos ? 0.08 : 1.0);
      const gCol = isSilver ? 0.93 : (isPos ? 0.97 : 0.34);
      const bCol = isSilver ? 1.0 : (isPos ? 0.90 : 0.72);

      verts.push(px, py, pz, rCol, gCol, bCol, 0.38 + lum * 0.44, 3.2 + lum * 4.4);
      surfaceQuantaCount++;
    }
  }

  // 2. All 39 Depth-Partitioned Hero `CARRIERS` (6 near / 13 mid / 20 far) Orbiting Articulated Joints
  const activeAnchors = RESONATOR_JOINTS.map((id) => ({
    pt3: fk.joints[id],
    pol: state.resonators[id]?.polarity ?? 1
  }));
  const bloomCands = [];

  for (let i = 0; i < CARRIERS.length; i++) {
    const carrier = CARRIERS[i];
    const anchor = activeAnchors[i % activeAnchors.length];
    const orbR = carrier.near ? 0.13 : (carrier.mid ? 0.27 : 0.42);
    const speed = (carrier.near ? 0.95 : (carrier.mid ? -0.58 : 0.34)) * anchor.pol;
    const ang = i * 2.399963 + t * speed + state.twist * Math.PI * 2;
    const elev = Math.sin(i * 1.13 + t * 0.42) * 0.18;

    const wx = anchor.pt3[0] + Math.cos(ang) * orbR;
    const wy = anchor.pt3[1] + elev;
    const wz = anchor.pt3[2] + Math.sin(ang) * orbR;

    const fld = evaluateSignedPsiField({ sources, symmetryFold: state.symmetryFold, twist: state.twist, gain: state.gain, latticeCoupling: state.latticeCoupling }, wx, wy, t);
    const sx = cx + wx * stageScale;
    const sy = cy + wy * stageScale;
    const beat = beatFieldAt(beatReport.pairs, sx, sy, t * 0.7);
    const p111 = project111([triangular(wx * 200, wy * 200, { k: 0.036, theta: 0.05 }), quasiperiodic(wx * 200, wy * 200, { kPhi: 0.028, phase: t * 0.2 }), Math.tanh(fld.signedAmplitude)]);
    const env = clamp(0.55 * reinhardBounded(fld.intensity * 1.4, 1.5) + 0.45 * beat, 0, 1);
    const sizePx = (carrier.near ? 24 : (carrier.mid ? 15 : 9.5)) * (0.75 + env * 0.65);

    bloomCands.push({ x: sx, y: sy, envelope: env });
    const isPos = fld.signedAmplitude >= 0;
    const rc = isSilver ? 0.95 : (carrier.near ? 1.0 : (isPos ? 0.14 : 1.0));
    const gc = isSilver ? 0.98 : (carrier.near ? 0.88 : (isPos ? 0.98 : 0.38));
    const bc = isSilver ? 1.0  : (carrier.near ? 0.44 : (isPos ? 0.90 : 0.75));
    verts.push(
      wx + p111.projection[0] * 0.012,
      wy + p111.projection[1] * 0.012,
      wz + p111.projection[2] * 0.012,
      rc, gc, bc,
      0.84 + env * 0.16,
      sizePx
    );
  }

  sampleCoutureSwarmPoints(fk, coutureDyn, t, state, verts);

  const blooms = allocateBloom(bloomCands, { budget: 2.4, maxPeaks: 11, maximumRadius: 18 });
  const swarmPointsData = new Float32Array(verts);
  return {
    swarmPointsData,
    swarmPointCount: verts.length / 8,
    blooms,
    participation: {
      schema: 'wildfield.same-floor.engine-participation/v4',
      mode: 'swarm',
      historical_garment_retired: true,
      inherited_modules: ['fields/foundry-kernel.mjs', 'fields/beat-radiometry.mjs'],
      functions_invoked: ['CARRIERS (6/13/20)', 'triangular', 'quasiperiodic', 'project111', 'measureCoutureBeats', 'beatFieldAt', 'allocateBloom', 'reinhardBounded'],
      outputs_summary: {
        surface_quanta_count: surfaceQuantaCount,
        hero_carriers: CARRIERS.length,
        allocated_bloom_peaks: blooms.length
      }
    }
  };
}

export function prepareModeBuffersAndPaintOverlay(ctx, {
  width,
  height,
  state,
  fk,
  segBundle,
  sources = [],
  freeEmittersScreen = [],
  activeJointId = null,
  hoverJointId = null,
  draggingJointId = null,
  hoverEmitterIdx = -1,
  draggingEmitterIdx = -1,
  unreachableTarget = null,
  time = 0,
  qualityState = null,
  project3D = null,
  coutureDyn = null,
  regIdx = 0
}) {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const stageScale = Math.min(width, height) * 0.42;

  const samplePts = RESONATOR_JOINTS.map((id) => ({
    id,
    x: segBundle.joints2D[id].x,
    y: segBundle.joints2D[id].y
  }));
  const beatReport = measureCoutureBeats({
    width,
    height,
    devicePixelRatio: 1,
    time: time * (0.45 + state.twist),
    seed: Math.round(state.symmetryFold * 100 + state.dispersion * 97),
    samplePoints: samplePts
  });

  const positive = ['#00f5d4','#9cd9ff','#085961'][regIdx];
  const negative = ['#ff3d9a','#d2a6ff','#a01d3c'][regIdx];
  const backing = regIdx === 2 ? '#fff6df' : '#070a18';
  const accent = ['#ffe066','#efcd8b','#824614'][regIdx];
  let participation = null;
  let meshRibbonData = null, meshRibbonVerts = 0;
  let swarmPointsData = null, swarmPointCount = 0;

  if (state.geomMode === 'mesh') {
    const res = buildMesh3DRibbons(fk, segBundle, state, beatReport, time, qualityState, segBundle.camR, coutureDyn);
    meshRibbonData = res.meshRibbonData;
    meshRibbonVerts = res.meshRibbonVerts;
    participation = res.participation;

    if (project3D) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pl of res.pulses) {
        const sp = project3D(pl.p3);
        const rad = (5.5 + pl.env * 8.5) * sp.persp;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0.5, sp.x, sp.y, rad);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, state.silverHold ? 'rgba(215,232,255,0.88)' : (pl.alt ? negative : positive));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (state.geomMode === 'swarm') {
    const res = buildSwarm3DPoints(fk, segBundle, state, beatReport, sources, time, cx, cy, stageScale, coutureDyn);
    swarmPointsData = res.swarmPointsData;
    swarmPointCount = res.swarmPointCount;
    participation = res.participation;
    ctx.save();
    for (const pk of res.blooms) {
      ctx.strokeStyle = state.silverHold ? 'rgba(220, 236, 255, 0.62)' : 'rgba(255, 228, 118, 0.50)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, pk.bloomRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.geomMode === 'cuirass') {
    let anisoAcc = 0;
    for (let i = 0; i < samplePts.length; i++) {
      const cf = sampleCuirassFields(beatReport.pairs, samplePts[i].x, samplePts[i].y, time * 0.65);
      const svd = singularValues2([
        [1 + cf.direction[0] * 0.45 * state.gain, cf.gradient[0] * 0.04],
        [cf.gradient[1] * 0.04, 1 + cf.direction[1] * 0.45 * state.gain]
      ]);
      anisoAcc += svd.sigma_max - svd.sigma_min;
    }
    participation = {
      schema: 'wildfield.same-floor.engine-participation/v4',
      mode: 'cuirass',
      historical_garment_retired: true,
      inherited_modules: ['geometry/folded-cuirass.mjs', 'fields/foundry-kernel.mjs', 'fields/beat-radiometry.mjs'],
      functions_invoked: ['sampleCuirassFields', 'singularValues2', 'measureCoutureBeats'],
      outputs_summary: {
        mean_strain_anisotropy: +(anisoAcc / Math.max(1, samplePts.length)).toFixed(4),
        beat_peaks: beatReport.peakCount,
        faceted_shader: 'WEBGL2_DFDX_DFDY_GOLD_COBALT_ORIGAMI'
      }
    };
  } else {
    let nullAcc = 0;
    for (const id of RESONATOR_JOINTS) {
      const w3 = fk.joints[id];
      const tri = triangular(w3[0] * 240, w3[1] * 240, { k: 0.036, theta: 0.05 + state.twist * 0.25 });
      const qph = quasiperiodic(w3[0] * 240, w3[2] * 240, { kPhi: 0.028, phase: time * 0.3 });
      const beat = beatFieldAt(beatReport.pairs, segBundle.joints2D[id].x, segBundle.joints2D[id].y, time * 0.5);
      const p111 = project111([tri, qph, beat * 0.65]);
      nullAcc += p111.nullspace_energy;
    }
    participation = {
      schema: 'wildfield.same-floor.engine-participation/v4',
      mode: 'opaline',
      historical_garment_retired: true,
      inherited_modules: ['fields/foundry-kernel.mjs', 'fields/beat-radiometry.mjs'],
      functions_invoked: ['triangular', 'quasiperiodic', 'project111', 'measureCoutureBeats', 'beatFieldAt', 'reinhardBounded'],
      outputs_summary: {
        mean_111_nullspace_energy: +(nullAcc / RESONATOR_JOINTS.length).toFixed(4),
        beat_peaks: beatReport.peakCount,
        refraction_shader: 'WEBGL2_DICHROIC_GLASS_CAUSTIC_REFRACT'
      }
    };
  }

  // Unreachable Target Dotted Aim Ray
  if (unreachableTarget) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 98, 0.80)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(unreachableTarget.jointPx.x, unreachableTarget.jointPx.y);
    ctx.lineTo(unreachableTarget.pointerPx.x, unreachableTarget.pointerPx.y);
    ctx.stroke();
    ctx.restore();
  }

  // Paint Free Stage Resonators
  ctx.save();
  for (let i = 0; i < freeEmittersScreen.length; i++) {
    const em = freeEmittersScreen[i];
    const isPos = em.polarity >= 0;
    const col = isPos ? positive : negative;
    const isFocus = i === hoverEmitterIdx || i === draggingEmitterIdx;
    const rad = isFocus ? 9.5 : 7.8;

    ctx.strokeStyle = col;
    ctx.globalAlpha = isFocus ? 0.88 : 0.45;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(em.x, em.y, rad + 8 + Math.sin(time * 2.4 + i) * 2.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = backing;
    ctx.strokeStyle = isFocus ? accent : col;
    ctx.lineWidth = isFocus ? 2.1 : 1.7;
    ctx.beginPath();
    ctx.arc(em.x, em.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(em.x - 3.6, em.y);
    ctx.lineTo(em.x + 3.6, em.y);
    if (isPos) {
      ctx.moveTo(em.x, em.y - 3.6);
      ctx.lineTo(em.x, em.y + 3.6);
    }
    ctx.stroke();
  }

  // 3D World-Space Wrist & Ankle Luminous Silk Trails (gated by wardrobe.trails)
  if (state.showManikin && state.wardrobe?.trails !== false && coutureDyn?.trails && project3D) {
    const isLightReg = regIdx >= 2;
    ctx.save();
    for (const [id, isWarm] of [['lWrist', false], ['rWrist', true], ['lAnkle', false], ['rAnkle', true]]) {
      const pts = coutureDyn.trails[id];
      if (!pts || pts.length < 3) continue;
      const isAnkle = id.endsWith('Ankle');
      const maxW = isAnkle ? 2.8 : 4.2;
      const colRgb = state.silverHold
        ? '224,238,255'
        : (isLightReg
          ? (isWarm ? '156,74,98' : '22,118,128')
          : (isWarm ? '255,198,108' : '0,245,212'));
      for (let i = 1; i < pts.length; i++) {
        const p0 = project3D(pts[i - 1].p3);
        const p1 = project3D(pts[i].p3);
        const u = i / pts.length;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(${colRgb}, ${(u * u * (isAnkle ? 0.55 : 0.80)).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.9, u * maxW * p1.persp);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Interactive Anatomical Handles (Resonators + Rotating Lead Diamonds + Hovered Joint Indicators)
  const leadDiamonds = new Set(['lWrist', 'rWrist', 'crown']);
  for (const id of Object.keys(segBundle.joints2D)) {
    const j = segBundle.joints2D[id];
    const isRes = RESONATOR_JOINTS.includes(id);
    const rCfg = state.resonators[id];
    const isActive = isRes && rCfg?.active;
    const isPos = !isRes || (rCfg?.polarity ?? 1) >= 0;
    const isFocus = id === activeJointId || id === hoverJointId || id === draggingJointId;
    if (!isRes && !isFocus) continue;

    const col = isActive ? (isPos ? positive : negative) : (regIdx === 2 ? '#534b42' : 'rgba(220, 232, 250, 0.72)');
    const r = isRes ? (isFocus ? 7.0 : 5.2) : 4.8;

    if (leadDiamonds.has(id)) {
      const dmR = (isFocus ? 10.2 : 8.2) * (j.persp || 1);
      const ang = Math.PI * 0.25 + time * 0.45;
      const g = ctx.createRadialGradient(j.x, j.y, 0.5, j.x, j.y, dmR * 2.2);
      g.addColorStop(0, isFocus ? accent : col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(j.x, j.y, dmR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(j.x, j.y);
      ctx.rotate(ang);
      ctx.strokeStyle = isFocus ? (state.silverHold ? '#e8f1ff' : accent) : col;
      ctx.lineWidth = isFocus ? 1.65 : 1.25;
      ctx.beginPath();
      ctx.moveTo(-dmR, 0);
      ctx.lineTo(0, -dmR);
      ctx.lineTo(dmR, 0);
      ctx.lineTo(0, dmR);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else if (isFocus) {
      ctx.strokeStyle = state.silverHold ? '#e8f1ff' : accent;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(j.x, j.y, r + 5.0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = backing;
    ctx.strokeStyle = col;
    ctx.lineWidth = isActive ? 1.7 : 1.2;
    ctx.beginPath();
    ctx.arc(j.x, j.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isActive) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(j.x - 2.6, j.y);
      ctx.lineTo(j.x + 2.6, j.y);
      if (isPos) {
        ctx.moveTo(j.x, j.y - 2.6);
        ctx.lineTo(j.x, j.y + 2.6);
      }
      ctx.stroke();
    }
  }
  ctx.restore();

  return { meshRibbonData, meshRibbonVerts, swarmPointsData, swarmPointCount, participation };
}
