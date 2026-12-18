/**
 * TD613 Portable Computational Rendering Apparatus — Thin-Waist Core
 * Viewport & Computational Resource Bounds.
 */

export const VIEWPORT_SCHEMA = 'td613.rendering-apparatus.viewport-bounds/v1';

export const DEFAULT_RESOURCE_LIMITS = Object.freeze({
  minWidth: 120,
  minHeight: 80,
  maxWidth: 4096,
  maxHeight: 4096,
  maxDpr: 2,
  maxPixels: 2_000_000,
  nyquistRatioCeiling: 0.45
});

function finitePositive(v, name) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) {
    throw new RangeError(`INVALID_POSITIVE_FINITE:${name}`);
  }
  return v;
}

export function normalizeViewport({
  width,
  height,
  dpr = 1,
  maxDpr = DEFAULT_RESOURCE_LIMITS.maxDpr,
  maxPixels = DEFAULT_RESOURCE_LIMITS.maxPixels,
  minWidth = DEFAULT_RESOURCE_LIMITS.minWidth,
  minHeight = DEFAULT_RESOURCE_LIMITS.minHeight,
  maxWidth = DEFAULT_RESOURCE_LIMITS.maxWidth,
  maxHeight = DEFAULT_RESOURCE_LIMITS.maxHeight
} = {}) {
  const rawW = finitePositive(width, 'width');
  const rawH = finitePositive(height, 'height');
  const rawDpr = finitePositive(dpr, 'dpr');
  const capDpr = finitePositive(maxDpr, 'maxDpr');
  const capPixels = finitePositive(maxPixels, 'maxPixels');

  const cssWidth = Math.round(Math.min(maxWidth, Math.max(minWidth, rawW)));
  const cssHeight = Math.round(Math.min(maxHeight, Math.max(minHeight, rawH)));
  let effectiveDpr = Math.min(capDpr, Math.max(0.5, rawDpr));

  const rawBackingPixels = cssWidth * cssHeight * effectiveDpr * effectiveDpr;
  let pixelClamped = false;
  if (rawBackingPixels > capPixels) {
    effectiveDpr = Math.sqrt(capPixels / (cssWidth * cssHeight));
    pixelClamped = true;
  }

  const backingWidth = Math.max(1, Math.floor(cssWidth * effectiveDpr));
  const backingHeight = Math.max(1, Math.floor(cssHeight * effectiveDpr));
  const backingPixels = backingWidth * backingHeight;

  return Object.freeze({
    schema: VIEWPORT_SCHEMA,
    width: cssWidth,
    height: cssHeight,
    dpr: Number(effectiveDpr.toFixed(6)),
    backingWidth,
    backingHeight,
    backingPixels,
    maxPixels: capPixels,
    withinPixelBudget: backingPixels <= capPixels,
    clamped: pixelClamped || cssWidth !== Math.round(rawW) || cssHeight !== Math.round(rawH) || effectiveDpr < rawDpr
  });
}

/**
 * Evaluates spatial Nyquist sampling ratio k / (pi * dpr) for a CSS-space wavevector magnitude k.
 * Aliasing begins at ratio >= 0.5; conservative guard defaults to < 0.45.
 */
export function checkNyquistSampling({ wavevectorMagnitudeK, dpr = 1, ceiling = DEFAULT_RESOURCE_LIMITS.nyquistRatioCeiling } = {}) {
  const k = finitePositive(wavevectorMagnitudeK, 'wavevectorMagnitudeK');
  const scale = finitePositive(dpr, 'dpr');
  const ratio = k / (Math.PI * scale);
  return Object.freeze({
    wavevectorMagnitudeK: k,
    dpr: scale,
    nyquistRatio: Number(ratio.toFixed(6)),
    ceiling,
    nyquistGuarded: ratio < ceiling,
    strictlyBelowAliasLimit: ratio < 0.5
  });
}
