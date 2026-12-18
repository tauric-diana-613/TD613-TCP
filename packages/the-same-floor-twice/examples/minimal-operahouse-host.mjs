import {
  mountOpticalStage,
  createPhasonicShuffleMechanism
} from '../src/operahouse/index.mjs';

export function startMinimalOperahouseHost({ canvas, glCanvas = null, telemetryEl = null, controls = {} } = {}) {
  const stage = mountOpticalStage({
    canvas,
    glCanvas,
    sigmaActual: [0.0082, 0.0037],
    tilted: true,
    register: 'OBSIDIAN_CAUSTIC'
  });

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
      stage.render();
      return presets[sampleIdx];
    }
  });

  function updateReadout(stepResult = null) {
    if (!telemetryEl) return;
    const st = stage.getState();
    const bi = stage.getBackendInfo();
    const frame = shuffle.sample(st.time, { frozen: st.paused, reducedMotion: st.reducedMotion });
    telemetryEl.textContent = JSON.stringify({
      floorDigest: st.floorDigest,
      cupolaDigest: st.cupolaDigest,
      backend: bi.backend,
      overlayBackend: bi.overlayBackend,
      foundryState: bi.foundryState,
      paused: st.paused,
      shuffleWeight0: frame.strata[0]?.weight,
      stepPainted: stepResult?.painted ?? null
    }, null, 2);
  }

  if (controls.sxInput && controls.syInput) {
    const syncSigma = () => {
      stage.setSigma(Number(controls.sxInput.value), Number(controls.syInput.value));
      stage.render();
      updateReadout();
    };
    controls.sxInput.addEventListener('input', syncSigma);
    controls.syInput.addEventListener('input', syncSigma);
  }
  controls.orbitBtn?.addEventListener('click', () => {
    stage.camera.applyLocalOrbit(0.35, -0.2);
    stage.render();
    updateReadout();
  });
  controls.pauseBtn?.addEventListener('click', () => {
    if (stage.getState().paused) stage.resume();
    else stage.pause();
    stage.render();
    updateReadout();
  });
  controls.shuffleBtn?.addEventListener('click', () => {
    shuffle.trigger(stage.getState().time);
    updateReadout();
  });

  const firstStep = stage.step(1 / 60);
  updateReadout(firstStep);
  return { stage, shuffle, updateReadout };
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
        orbitBtn: document.getElementById('orbit-btn'),
        pauseBtn: document.getElementById('pause-btn'),
        shuffleBtn: document.getElementById('shuffle-btn')
      }
    });
  }
}
