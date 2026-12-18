import {
  mountOpticalStage,
  createPhasonicShuffleMechanism
} from '../src/operahouse/index.mjs';

/**
 * Diagnostic minimal OPERAHOUSE host (`AIx-01`, `AIx-13`, `R4-03`).
 * Not a visual design template; demonstrates a host-owned clamped clock loop,
 * document visibility suspension, reduced-motion handling, manual single-step
 * inspection while paused, programmatic slider sync, and clean disposal.
 */
export function startMinimalOperahouseHost({
  canvas,
  glCanvas = null,
  telemetryEl = null,
  controls = {},
  autoLoop = true,
  reducedMotion = undefined
} = {}) {
  const prefersReduced = reducedMotion !== undefined
    ? Boolean(reducedMotion)
    : Boolean(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hostReducedMotion = prefersReduced;
  let userPaused = prefersReduced;
  let hostDisposed = false;
  let rafId = null;
  let timerId = null;
  let lastTickMs = performance.now();
  let lastStepResult = null;

  const stage = mountOpticalStage({
    canvas,
    glCanvas,
    sigmaActual: [0.0082, 0.0037],
    tilted: true,
    reducedMotion: hostReducedMotion,
    register: 'OBSIDIAN_CAUSTIC'
  });

  if (controls.reducedMotionCheckbox) {
    controls.reducedMotionCheckbox.checked = hostReducedMotion;
  }

  let sampleIdx = 0;
  const presets = [
    [0.0082, 0.0037],
    [0.42, -0.31],
    [-0.27, 0.54]
  ];
  const shuffle = createPhasonicShuffleMechanism({
    strataCount: 4,
    onShuffle: () => {
      sampleIdx = (sampleIdx + 1) % presets.length;
      const [sx, sy] = presets[sampleIdx];
      stage.setSigma(sx, sy);
      if (controls.sxInput) controls.sxInput.value = String(sx);
      if (controls.syInput) controls.syInput.value = String(sy);
      stage.render();
      return presets[sampleIdx];
    }
  });

  function updateReadout(stepResult = lastStepResult) {
    if (!telemetryEl) return;
    const st = stage.getState();
    const bi = stage.getBackendInfo();
    const frame = shuffle.sample(st.time, { frozen: st.paused, reducedMotion: hostReducedMotion });
    telemetryEl.textContent = JSON.stringify({
      floorDigest: st.floorDigest,
      cupolaDigest: st.cupolaDigest,
      time: Number(st.time.toFixed(4)),
      backend: bi.backend,
      overlayBackend: bi.overlayBackend,
      foundryState: bi.foundryState,
      layerStatus: bi.layers,
      paused: st.paused,
      reducedMotion: hostReducedMotion,
      shuffleWeight0: frame.strata[0]?.weight,
      stepPainted: stepResult?.painted ?? null
    }, null, 2);
  }

  function clearScheduledTick() {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function isHiddenOrStill() {
    const hidden = typeof document !== 'undefined' && Boolean(document.hidden);
    return hostDisposed || stage.getState().disposed || userPaused || hostReducedMotion || hidden;
  }

  function scheduleNextTick() {
    if (!autoLoop || isHiddenOrStill()) return;
    clearScheduledTick();
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(onFrame);
    } else {
      timerId = setTimeout(() => onFrame(performance.now()), 16);
      timerId?.unref?.();
    }
  }

  function onFrame(nowMs = performance.now()) {
    rafId = null;
    timerId = null;
    if (hostDisposed || stage.getState().disposed) return;
    if (isHiddenOrStill()) {
      if (!stage.getState().paused) stage.pause();
      updateReadout();
      return;
    }
    const rawDt = (nowMs - lastTickMs) / 1000;
    lastTickMs = nowMs;
    const clampedDt = Math.max(0.001, Math.min(0.05, Number.isFinite(rawDt) ? rawDt : (1 / 60)));
    lastStepResult = stage.step(clampedDt);
    updateReadout(lastStepResult);
    scheduleNextTick();
  }

  function syncPausePolicy() {
    if (hostDisposed || stage.getState().disposed) return;
    if (isHiddenOrStill()) {
      clearScheduledTick();
      stage.pause();
      stage.render();
    } else {
      stage.resume();
      lastTickMs = performance.now();
      scheduleNextTick();
    }
    updateReadout();
  }

  function stepOnce(dtSec = 1 / 60) {
    if (hostDisposed || stage.getState().disposed) return null;
    const wasPaused = stage.getState().paused;
    if (wasPaused) stage.resume();
    lastStepResult = stage.step(Math.max(0, Math.min(0.05, Number(dtSec) || (1 / 60))));
    if (wasPaused) stage.pause();
    updateReadout(lastStepResult);
    return lastStepResult;
  }

  const cleanups = [];
  if (controls.sxInput && controls.syInput) {
    const syncSigma = () => {
      stage.setSigma(Number(controls.sxInput.value), Number(controls.syInput.value));
      stage.render();
      updateReadout();
    };
    controls.sxInput.addEventListener('input', syncSigma);
    controls.syInput.addEventListener('input', syncSigma);
    cleanups.push(() => {
      controls.sxInput.removeEventListener('input', syncSigma);
      controls.syInput.removeEventListener('input', syncSigma);
    });
  }
  if (controls.orbitBtn) {
    const onOrbit = () => {
      stage.camera.applyLocalOrbit(0.35, -0.2);
      stage.render();
      updateReadout();
    };
    controls.orbitBtn.addEventListener('click', onOrbit);
    cleanups.push(() => controls.orbitBtn.removeEventListener('click', onOrbit));
  }
  if (controls.pauseBtn) {
    const onPause = () => {
      userPaused = !userPaused;
      syncPausePolicy();
    };
    controls.pauseBtn.addEventListener('click', onPause);
    cleanups.push(() => controls.pauseBtn.removeEventListener('click', onPause));
  }
  if (controls.stepBtn) {
    const onStep = () => {
      stepOnce(1 / 60);
    };
    controls.stepBtn.addEventListener('click', onStep);
    cleanups.push(() => controls.stepBtn.removeEventListener('click', onStep));
  }
  if (controls.shuffleBtn) {
    const onShuffle = () => {
      shuffle.trigger(stage.getState().time);
      updateReadout();
    };
    controls.shuffleBtn.addEventListener('click', onShuffle);
    cleanups.push(() => controls.shuffleBtn.removeEventListener('click', onShuffle));
  }
  if (controls.reducedMotionCheckbox) {
    const onRm = () => {
      hostReducedMotion = Boolean(controls.reducedMotionCheckbox.checked);
      syncPausePolicy();
    };
    controls.reducedMotionCheckbox.addEventListener('change', onRm);
    cleanups.push(() => controls.reducedMotionCheckbox.removeEventListener('change', onRm));
  }
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    const onVis = () => syncPausePolicy();
    document.addEventListener('visibilitychange', onVis);
    cleanups.push(() => document.removeEventListener('visibilitychange', onVis));
  }

  // Initial synchronous step + start clamped host clock loop unless paused/reducedMotion/hidden
  if (userPaused) {
    stage.pause();
    lastStepResult = stepOnce(1 / 60);
  } else {
    lastStepResult = stage.step(1 / 60);
    lastTickMs = performance.now();
    scheduleNextTick();
  }
  updateReadout(lastStepResult);

  function dispose() {
    if (hostDisposed) return;
    hostDisposed = true;
    clearScheduledTick();
    for (const off of cleanups) {
      try { off(); } catch {}
    }
    cleanups.length = 0;
    stage.dispose();
  }

  return { stage, shuffle, stepOnce, updateReadout, dispose };
}

if (typeof document !== 'undefined') {
  const canvas = document.getElementById('stage-canvas');
  if (canvas) {
    startMinimalOperahouseHost({
      canvas,
      glCanvas: document.getElementById('gl-canvas'),
      telemetryEl: document.getElementById('telemetry'),
      controls: {
        sxInput: document.getElementById('sx'),
        syInput: document.getElementById('sy'),
        reducedMotionCheckbox: document.getElementById('reduced-motion-toggle'),
        orbitBtn: document.getElementById('orbit-btn'),
        pauseBtn: document.getElementById('pause-btn'),
        stepBtn: document.getElementById('step-btn'),
        shuffleBtn: document.getElementById('shuffle-btn')
      }
    });
  }
}
