/**
 * TD613 Portable Computational Rendering Apparatus — Thin-Waist Core
 * Source/Transformation Provenance & Inspectable Mathematical Disclosure Contract.
 *
 * Separates mathematical truth disclosure obligations from visual design choices:
 * disclosures belong in inspectable provenance records without prescribing any
 * particular palette, layout, glyph, or visual metaphor.
 */

export const PROVENANCE_SCHEMA = 'td613.rendering-apparatus.provenance/v1';

export const DISCLOSURE_CLASSES = Object.freeze({
  COMPRESSION_DYNAMIC_RANGE: 'TONE_MAPPING_OR_CLAMPING_COMPRESSION',
  EXACT_VS_FLOAT64_DIVERGENCE: 'EXACT_Q_VS_FLOAT64_RETENTION_DIVERGENCE',
  SCALE_NORMALIZATION: 'COVARIANCE_OR_MATRIX_SCALE_NORMALIZATION',
  NON_COLLINEAR_OBJECTIVES: 'NON_COLLINEAR_MULTI_OBJECTIVE_SEPARATION',
  ESTIMATOR_MECHANICS: 'DISCRETE_ESTIMATOR_REFLEXIVITY_OR_SCOPE_LIMIT',
  MISSINGNESS_VS_LOW_MARGIN: 'MISSING_EVIDENCE_DISTINCT_FROM_LOW_MARGIN',
  NYQUIST_SAMPLING: 'SPATIAL_NYQUIST_SAMPLING_BOUND',
  TEMPORAL_PROVENANCE: 'AMBIENT_CLOCK_DISTINCT_FROM_EVENT_HISTORY',
  BROWSER_SURROGATE_LIMIT: 'FLOAT_DISPLAY_SURROGATE_NOT_EXACT_ALGEBRAIC_PROOF'
});

function shallowCopy(obj) {
  if (!obj || typeof obj !== 'object') return null;
  return Array.isArray(obj) ? obj.slice() : { ...obj };
}

export function createDisclosure({
  code,
  summary,
  rawValues = null,
  displayValues = null,
  severity = 'INFO'
} = {}) {
  if (!code || typeof code !== 'string') {
    throw new TypeError('DISCLOSURE_CODE_REQUIRED');
  }
  return Object.freeze({
    code,
    severity,
    summary: String(summary || ''),
    rawValues: shallowCopy(rawValues),
    displayValues: shallowCopy(displayValues),
    visual_prescription: null
  });
}

export function createProvenanceRecord({
  operatorId,
  family,
  lineage = null,
  backend = 'HEADLESS_COMPUTATION',
  clockDomain = 'mathematical',
  clockSnapshot = null,
  viewport = null,
  sourceModule = null,
  rawMetrics = null,
  displayMetrics = null,
  disclosures = [],
  claimCeiling = 'COMPUTATIONAL_MODEL_ONLY_NO_EMPIRICAL_CREDIT'
} = {}) {
  if (!operatorId || typeof operatorId !== 'string') {
    throw new TypeError('PROVENANCE_OPERATOR_ID_REQUIRED');
  }
  const normalizedDisclosures = (Array.isArray(disclosures) ? disclosures : []).map((d) =>
    Object.isFrozen(d) ? d : createDisclosure(d)
  );
  return Object.freeze({
    schema: PROVENANCE_SCHEMA,
    operatorId,
    family: String(family || 'UNSPECIFIED'),
    lineage: lineage ? String(lineage) : null,
    backend: String(backend),
    clockDomain: String(clockDomain),
    clockSnapshot: clockSnapshot || null,
    viewport: viewport || null,
    sourceModule: sourceModule ? String(sourceModule) : null,
    rawMetrics: shallowCopy(rawMetrics),
    displayMetrics: shallowCopy(displayMetrics),
    disclosures: Object.freeze(normalizedDisclosures),
    claimCeiling: String(claimCeiling),
    empirical_credit: 0,
    visual_prescription: null
  });
}
