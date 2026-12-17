/**
 * TD613 Portable Computational Rendering Apparatus — Thin-Waist Core
 * Backend Invocation & Composition Interface.
 *
 * Keeps every operator's native mathematical and geometric representation
 * intact (no forced universal scene graph or visual ontology) while providing
 * uniform clock, viewport, and provenance attachment.
 */

import { normalizeViewport } from './viewport-bounds.mjs';
import { createProvenanceRecord } from './provenance-truth.mjs';

export const BACKEND_KINDS = Object.freeze({
  HEADLESS_MATH: 'HEADLESS_MATH',
  HEADLESS_GEOMETRY: 'HEADLESS_GEOMETRY',
  SVG_STRING: 'SVG_STRING',
  CANVAS_2D: 'CANVAS_2D',
  WEBGL2_SHADER: 'WEBGL2_SHADER',
  CPU_2D_FALLBACK: 'CPU_2D_FALLBACK',
  DECLARATIVE_PROTOCOL: 'DECLARATIVE_PROTOCOL'
});

export const OUTPUT_KINDS = Object.freeze({
  SCALAR_FIELD: 'SCALAR_FIELD',
  GEOMETRY_MODEL: 'GEOMETRY_MODEL',
  SVG_STRING: 'SVG_STRING',
  RASTER_FRAME: 'RASTER_FRAME',
  DECLARATIVE_PLAN: 'DECLARATIVE_PLAN',
  MATHEMATICAL_RECEIPT: 'MATHEMATICAL_RECEIPT'
});

export function invokeOperator({
  operatorId,
  family,
  lineage = null,
  backend = BACKEND_KINDS.HEADLESS_MATH,
  outputKind = OUTPUT_KINDS.MATHEMATICAL_RECEIPT,
  sourceModule = null,
  clock = null,
  clockDomain = 'mathematical',
  viewport = null,
  claimCeiling = 'COMPUTATIONAL_MODEL_ONLY_NO_EMPIRICAL_CREDIT',
  execute,
  extractMetrics = null,
  extractDisclosures = null
} = {}) {
  if (typeof execute !== 'function') {
    throw new TypeError('INVOKE_OPERATOR_EXECUTE_REQUIRED');
  }
  const clockSnapshot = clock && typeof clock.snapshot === 'function' ? clock.snapshot() : clock;
  const boundedViewport = viewport && viewport.schema
    ? viewport
    : (viewport && viewport.width && viewport.height ? normalizeViewport(viewport) : null);

  const payload = execute({ clock: clockSnapshot, viewport: boundedViewport });
  const metrics = typeof extractMetrics === 'function' ? (extractMetrics(payload) || {}) : {};
  const disclosures = typeof extractDisclosures === 'function' ? (extractDisclosures(payload) || []) : [];

  const provenance = createProvenanceRecord({
    operatorId,
    family,
    lineage,
    backend,
    clockDomain,
    clockSnapshot,
    viewport: boundedViewport,
    sourceModule,
    rawMetrics: metrics.raw || null,
    displayMetrics: metrics.display || null,
    disclosures,
    claimCeiling
  });

  return Object.freeze({
    ok: true,
    operatorId,
    backend,
    outputKind,
    payload,
    provenance
  });
}
