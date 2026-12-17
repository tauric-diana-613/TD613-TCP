/**
 * Independent OPERAHOUSE Mounting Routes (`AIx-01`, `AIx-05`).
 *
 * Mounts optical fields, exact Z[τ] / 6D cut-and-project geometry, 3D cameras, and
 * 32-DOF coupled vessel physics into any host `<canvas>` or headless step loop
 * without TSFT's HTML shell, 7-room router, or branding.
 */
import * as TG from '../tau-gate/index.mjs';
import { createArcballCamera } from '../app/camera-3d.mjs';
import { createFloorCanvas } from '../app/floor-canvas.mjs';
import {
  createDefaultBodyState,
  evaluateBodyOpticalField,
  extractProjectedSources3D
} from '../app/body-of-light.mjs';
import { createPhysicsSimulationState, stepBodyPhysics } from '../app/body-of-light/physics-body.mjs';

export const OPERAHOUSE_BOUNDARY = Object.freeze({
  schema: 'wildfield.operahouse.boundary/v1',
  principle: 'OPERAHOUSE != OPERA != PERFORMER',
  computational_apparatus: Object.freeze([
    'src/operahouse/index.mjs',
    'src/operahouse/mount.mjs',
    'src/operahouse/ui-apparatus.mjs',
    'src/tau-gate/*',
    'src/app/camera-3d.mjs',
    'src/app/floor-canvas.mjs',
    'src/app/body-of-light.mjs',
    'src/app/body-of-light/*'
  ]),
  authored_tsft_opera_excluded_from_default_mount: Object.freeze([
    'src/rooms/*',
    'src/styles/exhibition.css',
    'src/app/main.mjs',
    'dist/The_Same_Floor_Twice_v6.2.0.html'
  ]),
  empirical_credit: 0
});

/**
 * Mounts an independent optical + quasicrystal stage without TSFT HTML/shell (`AIx-01`).
 * Supports headless operation (when `canvas` is null) as well as live browser `<canvas>`.
 */
export function mountOpticalStage({
  canvas = null,
  sigmaActual = [0.0082, 0.0037],
  approach = [1, 0.6180339887498949],
  windowRadius = 1.25,
  reducedMotion = false
} = {}) {
  const field5d = TG.buildCandidateField({ radius: 11 });
  const field6d = TG.cupola6d.buildCupola6DField({ maxNorm2: 5 });
  const camera = createArcballCamera({ autoRotate: false, tilted: false });

  let paused = false;
  let disposed = false;
  let time = 0;
  let sigma = TG.sigmaFromActual(sigmaActual[0], sigmaActual[1]);
  let floor = TG.generateFloor(field5d, { sigma, approach, tieMode: 'APPROACH' });
  let cupola = TG.cupola6d.generateCupola6D(field6d, { shift: [0, 0, 0], windowRadius, windowKind: 'SPHERE' });

  let renderer = null;
  let backend = 'headless-math';
  if (canvas) {
    const gl = typeof canvas.getContext === 'function' ? canvas.getContext('webgl2') : null;
    backend = gl ? 'webgl2' : 'canvas2d';
    renderer = createFloorCanvas(canvas, {
      getState: () => ({
        floor,
        cupola,
        sigma,
        approach,
        camera: camera.getState(),
        time,
        reducedMotion
      })
    });
  }

  function step(dtSec = 1 / 60) {
    if (disposed || paused) return { time, paused, disposed, floorDigest: floor.digest };
    const dt = Math.max(0, Math.min(0.1, Number(dtSec) || 0));
    time += dt;
    renderer?.render?.();
    return { time, paused, disposed, floorDigest: floor.digest, cupolaDigest: cupola.digest };
  }

  function setSigma(sx, sy) {
    if (disposed) return floor;
    sigma = TG.sigmaFromActual(sx, sy);
    floor = TG.generateFloor(field5d, { sigma, approach, tieMode: 'APPROACH' });
    return floor;
  }

  function pause() { paused = true; }
  function resume() { if (!disposed) paused = false; }

  function getBackendInfo() {
    return {
      backend,
      hardware_verified: false,
      paused,
      disposed,
      empirical_credit: 0
    };
  }

  function dispose() {
    disposed = true;
    paused = true;
    renderer?.dispose?.();
    renderer = null;
  }

  return {
    camera,
    step,
    setSigma,
    pause,
    resume,
    getFloor: () => floor,
    getCupola: () => cupola,
    getBackendInfo,
    dispose
  };
}

/**
 * Mounts an independent 32-DOF coupled optical-vessel simulation without Room III DOM (`AIx-01`).
 */
export function mountCoupledVesselStage({
  gravityMode = 'AETHER',
  choreography = true
} = {}) {
  const bodyState = {
    ...createDefaultBodyState(),
    gravityMode,
    wardrobe: { ...createDefaultBodyState().wardrobe, choreography }
  };
  const sim = createPhysicsSimulationState(bodyState.pose);
  let paused = false;
  let disposed = false;
  let time = 0;

  let curPose = bodyState.pose;

  function step(dtSec = 1 / 120) {
    if (disposed || paused) return null;
    const dt = Math.max(0, Math.min(0.05, Number(dtSec) || 0));
    time += dt;
    curPose = stepBodyPhysics(sim, curPose, {
      gravityMode: bodyState.gravityMode,
      silverHold: false,
      choreography,
      dtSec: dt,
      time,
      dragPin: null
    });
    const projected = extractProjectedSources3D({ ...bodyState, pose: curPose });
    const sample = evaluateBodyOpticalField({ ...bodyState, pose: curPose }, 0, 0, time);
    return { time, pose: curPose, projectedCount: projected.length, sample };
  }

  return {
    step,
    pause: () => { paused = true; },
    resume: () => { if (!disposed) paused = false; },
    dispose: () => { disposed = true; paused = true; },
    getState: () => ({ time, paused, disposed, gravityMode, choreography })
  };
}
