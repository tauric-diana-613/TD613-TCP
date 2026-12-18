/**
 * OPERAHOUSE ≠ OPERA ≠ PERFORMER — Generative UI/UX Apparatus (`AIx-14`).
 *
 * Composable, theme-agnostic behavioral mechanisms extracted from the computational
 * estate without TSFT's HTML shell, room names, 72-degree chrome, or palette.
 * Receivers supply their own glyphs, typography, palettes, and semantics.
 */
import { triangular, quasiperiodic } from '../app/body-of-light/optical-field.mjs';

function phasonicSignal(phase, coupling = 0.86) {
  const tri = triangular(phase, phase * 0.6180339887498949);
  const qp = quasiperiodic(phase * 1.13, phase * 0.77, { phase: coupling });
  const interference = 0.5 * tri + 0.5 * qp;
  return {
    periodic_d3: tri,
    quasiperiodic_phi: qp,
    interference
  };
}

/**
 * Multi-stratum phasonic shuffle mechanism (`AIx-14`).
 * Works with any glyph/label, strata count, palette function, and state callback.
 */
export function createPhasonicShuffleMechanism({
  strataCount = 4,
  baseHue = 174,
  hueStep = 78,
  minWeight = 620,
  maxWeight = 780,
  onShuffle = null,
  paletteForStratum = null,
  applyToElement = null
} = {}) {
  const count = Math.max(1, Math.min(12, Math.floor(strataCount)));
  let lastTriggerTime = -Infinity;
  let triggerCount = 0;

  function sample(time = 0, { reducedMotion = false, frozen = false } = {}) {
    const still = Boolean(reducedMotion || frozen);
    const effectiveTime = still ? 0 : (Number.isFinite(time) ? time : 0);
    const radiance = phasonicSignal(effectiveTime * 0.12, 0.86);
    const pull = still ? 0 : Math.max(0, 1 - (effectiveTime - lastTriggerTime) * 3.1);
    const jewelHue = still ? baseHue : (effectiveTime * 54 + radiance.periodic_d3 * 33) % 360;
    const jewelGlow = still ? 0.62 : 0.57 + 0.19 * radiance.quasiperiodic_phi;
    const strata = [];

    for (let i = 0; i < count; i++) {
      const w = phasonicSignal(i * 0.19 + effectiveTime * 0.13, 0.86);
      const dy = still ? 0 : w.interference * 1.45 + (i - (count - 1) / 2) * pull * 2.2;
      const sx = still ? 1 : 1 + w.quasiperiodic_phi * 0.10 - pull * 0.17;
      const hue = still ? baseHue : ((effectiveTime * 76 + i * hueStep + w.periodic_d3 * 24) % 360 + 360) % 360;
      const color = typeof paletteForStratum === 'function'
        ? paletteForStratum({ index: i, hue, still, signal: w })
        : `hsl(${hue.toFixed(1)} 96% 80%)`;
      const weight = still
        ? Math.round((minWeight + maxWeight) * 0.5)
        : Math.round(minWeight + ((w.quasiperiodic_phi + 1) * 0.5) * (maxWeight - minWeight));
      strata.push({ index: i, dy, sx, hue, color, weight });
    }

    const frame = { jewelHue, jewelGlow, pull, still, strata, triggerCount };
    if (typeof applyToElement === 'function') {
      applyToElement(frame);
    }
    return frame;
  }

  function trigger(time = 0, payload = undefined) {
    lastTriggerTime = Number.isFinite(time) ? time : 0;
    triggerCount += 1;
    const result = typeof onShuffle === 'function' ? onShuffle({ time: lastTriggerTime, triggerCount, payload }) : payload;
    return { triggerCount, time: lastTriggerTime, result };
  }

  function attach(buttonEl, { stratumSelector = '[data-stratum]', getTime = () => performance.now() / 1000 } = {}) {
    if (!buttonEl || typeof buttonEl.addEventListener !== 'function') {
      return { sample, trigger, dispose() {} };
    }
    const onClick = () => trigger(getTime());
    buttonEl.addEventListener('click', onClick);
    const render = (time, opts = {}) => {
      const frame = sample(time, opts);
      buttonEl.style?.setProperty?.('--jewel-hue', String(frame.jewelHue));
      buttonEl.style?.setProperty?.('--jewel-glow', String(frame.jewelGlow));
      const nodes = buttonEl.querySelectorAll ? [...buttonEl.querySelectorAll(stratumSelector)] : [];
      for (let i = 0; i < Math.min(nodes.length, frame.strata.length); i++) {
        const s = frame.strata[i];
        const el = nodes[i];
        el.style.transform = `translateY(${s.dy.toFixed(2)}px) scaleX(${s.sx.toFixed(3)})`;
        el.style.color = s.color;
        el.style.fontVariationSettings = `"wght" ${s.weight}`;
      }
      return frame;
    };
    return {
      sample: render,
      trigger,
      dispose() {
        buttonEl.removeEventListener('click', onClick);
      }
    };
  }

  return { sample, trigger, attach };
}

/**
 * Variable-weight phasonic typography controller (`AIx-14`).
 * Modulates any heading or label without prescribing font family, colors, or copy.
 */
export function createLivingVariableTypography({
  minWeight = 320,
  maxWeight = 760,
  quantizeStep = 4,
  cadence = 0.24
} = {}) {
  function evaluate(time = 0, { reducedMotion = false, frozen = false, phaseOffset = 0 } = {}) {
    if (reducedMotion || frozen) {
      const mid = Math.round((minWeight + maxWeight) * 0.5);
      return { weight: mid, letterSpacingEm: 0, still: true };
    }
    const s = phasonicSignal(time * cadence + phaseOffset, 0.72);
    const u = Math.max(0, Math.min(1, 0.5 + 0.5 * s.interference));
    const rawW = minWeight + u * (maxWeight - minWeight);
    const weight = Math.round(rawW / quantizeStep) * quantizeStep;
    const letterSpacingEm = Number((s.quasiperiodic_phi * 0.015).toFixed(4));
    return { weight, letterSpacingEm, still: false };
  }

  function attach(element) {
    if (!element) return { update: evaluate, dispose() {} };
    return {
      update(time, opts = {}) {
        const st = evaluate(time, opts);
        if (element.style) {
          element.style.fontVariationSettings = `"wght" ${st.weight}`;
          element.style.letterSpacing = `${st.letterSpacingEm}em`;
        }
        return st;
      },
      dispose() {}
    };
  }

  return { evaluate, attach };
}

/**
 * Staggered luminous-envelope controller for arbitrary navigation/control sets (`AIx-14`).
 */
export function createSpeculativeGleamController({
  itemCount = 4,
  basePeriodSec = 7.5
} = {}) {
  const n = Math.max(1, Math.floor(itemCount));
  const phases = Array.from({ length: n }, (_, i) => ({
    offset: ((i * 1.618033988749895) % 1) * basePeriodSec,
    period: basePeriodSec * (0.85 + ((i * 0.381966) % 0.45))
  }));

  function sample(time = 0, { reducedMotion = false, frozen = false } = {}) {
    const still = Boolean(reducedMotion || frozen);
    return phases.map((p, index) => {
      if (still) return { index, intensity: 0, progress: 0 };
      const u = ((time + p.offset) % p.period) / p.period;
      const intensity = u < 0.28 ? Math.sin((u / 0.28) * Math.PI) : 0;
      return { index, intensity: Number(intensity.toFixed(4)), progress: Number(u.toFixed(4)) };
    });
  }

  return { sample };
}

/**
 * Device-aware responsive stage & drawer coordinator for desktop and portrait mobile (`AIx-05`).
 */
export function createResponsiveStageHost({
  mobileBreakpointPx = 820,
  onLayout = null
} = {}) {
  let state = { width: 1280, height: 800, isMobile: false, dpr: 1 };

  function measure(width, height, dpr = 1) {
    const w = Math.max(1, Number(width) || 390);
    const h = Math.max(1, Number(height) || 844);
    const isMobile = w <= mobileBreakpointPx;
    const clampedDpr = isMobile ? Math.min(2, Math.max(1, dpr)) : Math.min(2.5, Math.max(1, dpr));
    state = {
      width: w,
      height: h,
      isMobile,
      dpr: clampedDpr,
      stageMaxPixels: isMobile ? 960_000 : 1_800_000,
      orientation: w >= h ? 'landscape' : 'portrait'
    };
    if (typeof onLayout === 'function') onLayout(state);
    return state;
  }

  function attach(container) {
    if (!container || typeof ResizeObserver === 'undefined') {
      return { measure, getState: () => state, dispose() {} };
    }
    const update = () => {
      const rect = container.getBoundingClientRect();
      measure(rect.width, rect.height, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    };
    const ro = new ResizeObserver(update);
    ro.observe(container);
    update();
    return {
      measure,
      getState: () => state,
      dispose() { ro.disconnect(); }
    };
  }

  return { measure, attach, getState: () => state };
}
