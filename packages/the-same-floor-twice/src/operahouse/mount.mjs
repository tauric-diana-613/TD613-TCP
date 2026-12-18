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
  glCanvas = null,
  sigmaActual = [0.0082, 0.0037],
  approach = [1, 0.6180339887498949],
  windowRadius = 1.25,
  windowKind = 'SPHERE',
  shift = [0, 0, 0],
  register = 'OBSIDIAN_CAUSTIC',
  performanceTier = 'AUTO',
  layers = {},
  reducedMotion = false,
  autoRotate = false,
  ambientDrift = false,
  tilted = true,
  onPickCandidate = null,
  onPickCupolaVertex = null,
  onCameraInteraction = null
} = {}) {
  const field5d = TG.buildCandidateField({ radius: 11 });
  const field6d = TG.cupola6d.buildCupola6DField({ maxNorm2: 5 });
  const camera = createArcballCamera({ autoRotate, ambientDrift, tilted });

  let paused = false;
  let disposed = false;
  let time = 0;
  let curApproach = Array.isArray(approach) && approach.length >= 2 ? [Number(approach[0]), Number(approach[1])] : [1, 0.6180339887498949];
  let sigma = TG.sigmaFromActual(sigmaActual[0], sigmaActual[1]);
  let floor = TG.generateFloor(field5d, { sigma, approach: curApproach, tieMode: 'APPROACH' });
  let cupola = TG.cupola6d.generateCupola6D(field6d, { shift, windowRadius, windowKind });
  let curRegister = register;
  let curLayers = {
    tiles: true,
    grid: false,
    cupola6d: true,
    underlight: true,
    underlightOptic: 'GRADIENT_CAUSTIC',
    beat: false,
    scars: false,
    stars: false,
    fairyLights: false,
    autoOrbit: Boolean(autoRotate),
    tilt3d: Boolean(tilted),
    ...layers
  };
  const edgeScars = new Map();
  const shockwaves = [];

  const renderer = canvas
    ? createFloorCanvas(canvas, {
      glCanvas,
      camera,
      onPickCandidate,
      onPickCupolaVertex,
      onCameraInteraction
    })
    : null;

  function clockSnap() {
    return {
      domains: { ambient: time },
      ambient_frozen: paused,
      reduced_motion: Boolean(reducedMotion)
    };
  }

  function renderState() {
    return {
      field: field5d,
      floor,
      cupola,
      sigma,
      approach: curApproach,
      register: curRegister,
      performanceTier,
      layers: { ...curLayers },
      edgeScars,
      shockwaves,
      cupolaFocus: false,
      inspectedKey: null
    };
  }

  function render() {
    if (disposed || !renderer || typeof renderer.paint !== 'function') return false;
    return Boolean(renderer.paint(renderState(), clockSnap()));
  }

  function step(dtSec = 1 / 60) {
    if (disposed || paused) {
      return {
        time,
        paused,
        disposed,
        painted: false,
        layers: getLayerStatus(),
        floorDigest: floor.digest,
        cupolaDigest: cupola.digest
      };
    }
    const dt = Math.max(0, Math.min(0.1, Number(dtSec) || 0));
    time += dt;
    const painted = render();
    return {
      time,
      paused,
      disposed,
      painted,
      layers: getLayerStatus(),
      floorDigest: floor.digest,
      cupolaDigest: cupola.digest
    };
  }

  function getLayerStatus() {
    if (disposed) return { overlay: 'DISPOSED', underlight: 'DISPOSED' };
    if (!canvas) return { overlay: 'HEADLESS', underlight: 'HEADLESS' };
    const st = renderer?.status?.() || null;
    return st?.layerStatus ? { ...st.layerStatus } : { overlay: 'UNAVAILABLE', underlight: 'UNAVAILABLE' };
  }

  function setSigma(sx, sy) {
    if (disposed) return floor;
    sigma = TG.sigmaFromActual(sx, sy);
    floor = TG.generateFloor(field5d, { sigma, approach: curApproach, tieMode: 'APPROACH' });
    return floor;
  }

  function setApproach(ax, ay) {
    if (disposed) return floor;
    curApproach = [Number(ax), Number(ay)];
    floor = TG.generateFloor(field5d, { sigma, approach: curApproach, tieMode: 'APPROACH' });
    return floor;
  }

  function setLayers(patch = {}) {
    if (disposed || !patch || typeof patch !== 'object') return { ...curLayers };
    curLayers = { ...curLayers, ...patch };
    return { ...curLayers };
  }

  function setRegister(nextRegister) {
    if (!disposed && typeof nextRegister === 'string' && nextRegister.length > 0) {
      curRegister = nextRegister;
    }
    return curRegister;
  }

  function pause() { if (!disposed) paused = true; }
  function resume() { if (!disposed) paused = false; }

  function getBackendInfo() {
    if (!canvas) {
      return {
        backend: 'headless-math',
        overlayBackend: 'NONE',
        foundryBackend: 'NONE',
        foundryState: 'HEADLESS',
        foundryReady: false,
        hasDedicatedGl: false,
        layers: { overlay: 'HEADLESS', underlight: 'HEADLESS' },
        hardware_verified: false,
        paused,
        disposed,
        empirical_credit: 0
      };
    }
    const st = renderer?.status?.() || null;
    const overlayBackend = disposed ? 'DISPOSED' : (st?.overlayBackend || 'UNAVAILABLE');
    const foundryBackend = disposed ? 'DISPOSED' : (st?.foundryBackend || 'UNAVAILABLE');
    const foundryState = disposed ? 'DISPOSED' : (st?.foundryState || 'UNAVAILABLE');
    const fbUpper = String(foundryBackend).toUpperCase();
    let derivedBackend = 'canvas2d';
    if (disposed) {
      derivedBackend = 'disposed';
    } else if (overlayBackend === 'UNAVAILABLE') {
      derivedBackend = 'unavailable';
    } else if (/webgl/i.test(String(foundryBackend)) && st?.foundryReady) {
      derivedBackend = fbUpper.includes('WEBGL2') ? 'webgl2+canvas2d' : 'webgl+canvas2d';
    } else if (fbUpper === 'CANVAS2D_DETERMINISTIC_FIELD' && st?.foundryReady) {
      derivedBackend = 'canvas2d+deterministic-field';
    } else if ((fbUpper === 'FALLBACK_2D' || fbUpper === '2D_FALLBACK') && st?.foundryReady) {
      derivedBackend = 'canvas2d-fallback';
    } else if (foundryState === 'PENDING') {
      derivedBackend = 'canvas2d+foundry-pending';
    }
    return {
      backend: derivedBackend,
      overlayBackend,
      foundryBackend,
      foundryState,
      foundryReady: Boolean(!disposed && st?.foundryReady),
      hasDedicatedGl: Boolean(st?.hasDedicatedGl),
      rendererHardwareClass: st?.rendererHardwareClass || 'UNKNOWN',
      layers: getLayerStatus(),
      hardware_verified: false,
      paused,
      disposed,
      empirical_credit: 0
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    paused = true;
    renderer?.dispose?.();
  }

  return {
    camera,
    step,
    render,
    setSigma,
    setApproach,
    setLayers,
    setRegister,
    pause,
    resume,
    getFloor: () => floor,
    getCupola: () => cupola,
    getLayerStatus,
    getState: () => ({
      time,
      paused,
      disposed,
      register: curRegister,
      reducedMotion: Boolean(reducedMotion),
      layers: getLayerStatus(),
      floorDigest: floor.digest,
      cupolaDigest: cupola.digest,
      camera: camera.getState()
    }),
    getBackendInfo,
    dispose
  };
}

function clonePoseSnapshot(pose) {
  if (!pose || typeof pose !== 'object') return pose;
  const out = {};
  for (const [k, v] of Object.entries(pose)) {
    out[k] = Array.isArray(v) ? v.slice() : v;
  }
  return out;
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

  let curPose = clonePoseSnapshot(bodyState.pose);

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
    const poseSnapshot = clonePoseSnapshot(curPose);
    const projected = extractProjectedSources3D({ ...bodyState, pose: poseSnapshot });
    const sample = evaluateBodyOpticalField({ ...bodyState, pose: poseSnapshot }, 0, 0, time);
    return { time, pose: poseSnapshot, projectedCount: projected.length, sample };
  }

  return {
    step,
    pause: () => { paused = true; },
    resume: () => { if (!disposed) paused = false; },
    dispose: () => { disposed = true; paused = true; },
    getState: () => ({
      time,
      paused,
      disposed,
      gravityMode: bodyState.gravityMode,
      choreography,
      pose: clonePoseSnapshot(curPose)
    })
  };
}
