/**
 * TD613 Wild Field — Recon Salon V3
 * Compositional Substrate: ReconIR (Typed, Provenance-Preserving Intermediate Representation)
 *
 * Commission: TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1
 *
 * Enforces:
 *   - Scientific Non-Amplification across compositions (child ceiling <= min parent ceilings)
 *   - R0_UNEARNED open-world empirical credit lock
 *   - Mandatory 6/6 ATLAS-05 context preservation
 *   - Strict ATLAS-04 typed math-scalar codec
 *   - Explicit intervention authority typing (never autonomous action or private-person inference)
 *   - Explicit compositional falsifiers (any failed BLOCK falsifier yields FALSIFIED_HOLD)
 *   - Dual-digest envelope separation (canonical_scientific_sha256 vs execution_receipt_sha256)
 */

import {
  canonicalizeLabJson,
  deepFreeze,
  sha256Hex,
  buildDualDigestEnvelope,
  verifyDualDigestEnvelope,
} from '../reconstruction-lab/types-and-custody.js';

export const RECON_SALON_V3_VERSION = '3.0.0-wild-field';
export const RECON_IR_SCHEMA = 'td613.wild-field.recon-salon-v3.recon-ir/v1';

export const RECON_PLANES = Object.freeze({
  P1_ACQUISITION: 'P1_ACQUISITION',
  P2_ALGEBRA: 'P2_ALGEBRA',
  P3_TOMOGRAPHY: 'P3_TOMOGRAPHY',
  P4_CUSTODY: 'P4_CUSTODY',
  P5_EXCHANGE: 'P5_EXCHANGE',
  COMPOSITION: 'COMPOSITION',
});

export const CEILING_RANK = Object.freeze({
  HELD_ZERO_CREDIT: 0,
  SYNTHETIC_CONTROLLED_MODEL: 1,
  FINITE_EXACT_WITNESS: 2,
  FORMAL_ALGEBRAIC_THEOREM: 3,
});

export const VALID_INTERVENTION_CLASSES = Object.freeze([
  'READ_ONLY_COMPUTATION',
  'SYNTHETIC_COUNTERWORLD_PROBE',
  'RECOMMENDATION_ONLY',
]);

export const VALID_MATH_SCALAR_TAGS = Object.freeze([
  'FINITE',
  'UNBOUNDED_POSITIVE_INFINITY',
  'INDETERMINATE_NAN',
  'MISSING_UNDECLARED',
  'NOT_APPLICABLE',
]);

export const MANDATORY_ATLAS05_CATEGORIES = Object.freeze([
  'edition_provenance',
  'epistemic_coordinates',
  'covariance_and_nullity_state',
  'negative_control_outcomes',
  'lineage_cluster_ids',
  'held_firebreaks',
]);

/**
 * ATLAS-04 typed math-scalar codec: prevents Infinity/NaN/missingness coercion into silent numbers.
 */
export function encodeMathScalar(value, { missingReason = 'MISSING_UNDECLARED', notApplicable = false } = {}) {
  if (notApplicable) {
    return Object.freeze({ tag: 'NOT_APPLICABLE', value: null });
  }
  if (value === null || value === undefined) {
    return Object.freeze({
      tag: missingReason === 'NOT_APPLICABLE' ? 'NOT_APPLICABLE' : 'MISSING_UNDECLARED',
      value: null,
    });
  }
  if (typeof value === 'bigint') {
    return Object.freeze({ tag: 'FINITE', value: value.toString(), exact_integer: true });
  }
  if (typeof value === 'number') {
    if (Number.isNaN(value)) {
      return Object.freeze({ tag: 'INDETERMINATE_NAN', value: null });
    }
    if (value === Infinity) {
      return Object.freeze({ tag: 'UNBOUNDED_POSITIVE_INFINITY', value: null });
    }
    if (value === -Infinity) {
      return Object.freeze({ tag: 'INDETERMINATE_NAN', value: null, note: 'negative_unbounded' });
    }
    return Object.freeze({ tag: 'FINITE', value: Object.is(value, -0) ? 0 : value });
  }
  if (typeof value === 'string' && /^-?\d+(\/\d+)?$/.test(value)) {
    return Object.freeze({ tag: 'FINITE', value, exact_rational: true });
  }
  throw new Error(`INVALID_MATH_SCALAR_INPUT: ${String(value)}`);
}

export function validateMathScalar(encoded) {
  if (!encoded || typeof encoded !== 'object') {
    return { valid: false, reason: 'SCALAR_NOT_OBJECT' };
  }
  if (!VALID_MATH_SCALAR_TAGS.includes(encoded.tag)) {
    return { valid: false, reason: `UNRECOGNIZED_SCALAR_TAG:${encoded.tag}` };
  }
  if (encoded.tag === 'FINITE') {
    if (typeof encoded.value === 'number' && Number.isFinite(encoded.value)) {
      return { valid: true };
    }
    if (typeof encoded.value === 'string' && /^-?\d+(\/\d+)?$/.test(encoded.value)) {
      return { valid: true };
    }
    return { valid: false, reason: 'FINITE_TAG_WITH_INVALID_VALUE' };
  }
  if (encoded.value !== null) {
    return { valid: false, reason: `${encoded.tag}_MUST_CARRY_NULL_VALUE` };
  }
  return { valid: true };
}

/**
 * Enforce all 6/6 ATLAS-05 context categories fail-closed.
 */
export function validateAtlas05Context(ctx) {
  if (!ctx || typeof ctx !== 'object') {
    throw new Error('ATLAS05_CONTEXT_REQUIRED');
  }
  const missing = [];
  for (const key of MANDATORY_ATLAS05_CATEGORIES) {
    const v = ctx[key];
    if (v === undefined || v === null) {
      missing.push(key);
    } else if (Array.isArray(v) && v.length === 0 && key !== 'negative_control_outcomes' && key !== 'lineage_cluster_ids') {
      missing.push(key);
    } else if (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    throw new Error(`ATLAS05_MISSING_CATEGORIES: ${missing.join(', ')}`);
  }
  const fb = ctx.held_firebreaks;
  if (fb.hosted_frontier !== 'HELD' && fb.hosted_frontier !== 'HELD_PENDING_HUMAN_AUTHORIZATION') {
    throw new Error('ATLAS05_FIREBREAK_VIOLATION_HOSTED_FRONTIER');
  }
  if (fb.western_horizon !== 'AT_REST_GOLDEN_EGG_UNEARNED') {
    throw new Error('ATLAS05_FIREBREAK_VIOLATION_WESTERN_HORIZON');
  }
  if (fb.canonical_aperture_replay_stability !== 'HELD_NOT_YET_WITNESSED') {
    throw new Error('ATLAS05_FIREBREAK_VIOLATION_APERTURE_REPLAY');
  }
  return true;
}

export function defaultHeldFirebreaks(extra = {}) {
  return deepFreeze({
    hosted_frontier: 'HELD_PENDING_HUMAN_AUTHORIZATION',
    western_horizon: 'AT_REST_GOLDEN_EGG_UNEARNED',
    canonical_aperture_replay_stability: 'HELD_NOT_YET_WITNESSED',
    external_blind_qualification: 'UNEARNED_R0',
    human_p044_delta_obs: 'HELD',
    issue_405_release_authority: 'CLOSED_AT_REST',
    ...extra,
  });
}

/**
 * Enforce Scientific Non-Amplification across ReconIR compositions:
 *   - Child ceiling cannot exceed minimum parent ceiling.
 *   - empirical_open_world_credit must remain strictly 'R0_UNEARNED'.
 */
export function composeCeilings(parents, declaredCeiling) {
  if (!(declaredCeiling in CEILING_RANK)) {
    throw new Error(`UNKNOWN_EPISTEMIC_CEILING: ${String(declaredCeiling)}`);
  }
  if (Array.isArray(parents) && parents.length > 0) {
    let minParentRank = Infinity;
    let minParentCeiling = declaredCeiling;
    for (const p of parents) {
      const pCeil = p?.epistemic_ceiling?.level;
      if (!(pCeil in CEILING_RANK)) {
        throw new Error(`PARENT_INVALID_EPISTEMIC_CEILING: ${String(pCeil)}`);
      }
      if (p?.epistemic_ceiling?.empirical_open_world_credit !== 'R0_UNEARNED') {
        throw new Error('PARENT_ILLEGAL_EMPIRICAL_CREDIT');
      }
      if (CEILING_RANK[pCeil] < minParentRank) {
        minParentRank = CEILING_RANK[pCeil];
        minParentCeiling = pCeil;
      }
    }
    if (CEILING_RANK[declaredCeiling] > minParentRank) {
      throw new Error(
        `SCIENTIFIC_NON_AMPLIFICATION_VIOLATION: child ceiling ${declaredCeiling} exceeds min parent ceiling ${minParentCeiling}`
      );
    }
  }
  return deepFreeze({
    level: declaredCeiling,
    rank: CEILING_RANK[declaredCeiling],
    empirical_open_world_credit: 'R0_UNEARNED',
    non_amplification_enforced: true,
  });
}

function validateInterventionAuthority(auth) {
  if (!auth || typeof auth !== 'object') {
    throw new Error('INTERVENTION_AUTHORITY_REQUIRED');
  }
  if (!VALID_INTERVENTION_CLASSES.includes(auth.class)) {
    throw new Error(`INVALID_INTERVENTION_CLASS: ${String(auth.class)}`);
  }
  if (auth.authorized_environment !== 'SYNTHETIC_LOCAL_RESEARCH') {
    throw new Error(`UNAUTHORIZED_ENVIRONMENT: ${String(auth.authorized_environment)}`);
  }
  if (auth.private_person_inference !== 'PROHIBITED') {
    throw new Error('PRIVATE_PERSON_INFERENCE_MUST_BE_PROHIBITED');
  }
  if (auth.human_closure_required !== true || auth.automatic_execution !== false) {
    throw new Error('HUMAN_CLOSURE_AND_NO_AUTO_EXECUTION_REQUIRED');
  }
  return deepFreeze({ ...auth });
}

function validateMathScalarsMap(mathScalars) {
  const out = {};
  for (const [k, v] of Object.entries(mathScalars || {})) {
    const check = validateMathScalar(v);
    if (!check.valid) {
      throw new Error(`INVALID_MATH_SCALAR_${k}: ${check.reason}`);
    }
    out[k] = v;
  }
  return deepFreeze(out);
}

function normalizeFalsifiers(falsifiers) {
  const list = Array.isArray(falsifiers) ? falsifiers : [];
  return deepFreeze(
    list.map((f) => {
      if (!f || typeof f.id !== 'string' || typeof f.passed !== 'boolean') {
        throw new Error('INVALID_COMPOSITIONAL_FALSIFIER_ENTRY');
      }
      const severity = f.severity === 'WARN' ? 'WARN' : 'BLOCK';
      return {
        id: f.id,
        passed: f.passed,
        severity,
        message: String(f.message || ''),
      };
    })
  );
}

/**
 * Create an immutable, dual-digested ReconIR envelope.
 */
export async function createReconIR({
  plane,
  instrumentId,
  parents = [],
  epistemicCeiling = 'SYNTHETIC_CONTROLLED_MODEL',
  empiricalOpenWorldCredit = 'R0_UNEARNED',
  interventionAuthority = {
    class: 'READ_ONLY_COMPUTATION',
    authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
    private_person_inference: 'PROHIBITED',
    human_closure_required: true,
    automatic_execution: false,
  },
  atlas05Context,
  mathScalars = {},
  payload = {},
  compositionalFalsifiers = [],
  elapsedMs = 0,
  executedAtUtc = null,
}) {
  if (!Object.values(RECON_PLANES).includes(plane)) {
    throw new Error(`UNKNOWN_RECON_PLANE: ${String(plane)}`);
  }
  if (!instrumentId || typeof instrumentId !== 'string') {
    throw new Error('INSTRUMENT_ID_REQUIRED');
  }
  if (empiricalOpenWorldCredit !== 'R0_UNEARNED') {
    throw new Error(`ILLEGAL_OPEN_WORLD_CREDIT_CLAIM: ${String(empiricalOpenWorldCredit)}`);
  }

  for (const p of parents) {
    if (!p || p.schema !== RECON_IR_SCHEMA) {
      throw new Error('PARENT_MUST_BE_VALID_RECON_IR');
    }
    if (p.admissibility === 'FALSIFIED_HOLD') {
      // Allow downstream composition to record inherited falsification only if caller propagates or triggers its own BLOCK falsifier,
      // unless explicitly checked in composeReconIR. Still validate ceiling non-amplification.
    }
  }

  validateAtlas05Context(atlas05Context);
  const validatedCeiling = composeCeilings(parents, epistemicCeiling);
  const validatedAuthority = validateInterventionAuthority(interventionAuthority);
  const validatedScalars = validateMathScalarsMap(mathScalars);
  const falsifiers = normalizeFalsifiers(compositionalFalsifiers);

  const parentIds = parents.map((p) => p.ir_id);
  const parentBlocked = parents.some((p) => p.admissibility === 'FALSIFIED_HOLD');
  const localBlocked = falsifiers.some((f) => f.severity === 'BLOCK' && !f.passed);
  const admissibility = localBlocked || parentBlocked ? 'FALSIFIED_HOLD' : 'ADMISSIBLE_WITHIN_CEILING';

  const scientificContent = {
    schema: RECON_IR_SCHEMA,
    plane,
    instrument_id: instrumentId,
    parent_ir_ids: parentIds,
    admissibility,
    epistemic_ceiling: validatedCeiling,
    intervention_authority: validatedAuthority,
    atlas05_context: atlas05Context,
    math_scalars: validatedScalars,
    compositional_falsifiers: falsifiers,
    payload,
  };

  const digests = await buildDualDigestEnvelope({
    specificationVersion: RECON_IR_SCHEMA,
    implementationVersion: RECON_SALON_V3_VERSION,
    scientificContent,
    executionMetadata: {
      elapsed_ms: Number.isFinite(elapsedMs) ? Number(elapsedMs.toFixed(3)) : 0,
      executed_at_utc: executedAtUtc || new Date().toISOString(),
    },
  });

  const irId = `ir_${plane.toLowerCase()}_${digests.canonical_scientific_sha256.slice(0, 16)}`;

  return deepFreeze({
    schema: RECON_IR_SCHEMA,
    ir_id: irId,
    ...scientificContent,
    digests,
  });
}

/**
 * Compose multiple parent ReconIR artifacts into a derived ReconIR artifact,
 * enforcing ceiling non-amplification, parent admissibility propagation, and
 * merged 6/6 ATLAS-05 context.
 */
export async function composeReconIR({
  compositionId,
  parents,
  declaredCeiling = null,
  interventionAuthority = {
    class: 'RECOMMENDATION_ONLY',
    authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
    private_person_inference: 'PROHIBITED',
    human_closure_required: true,
    automatic_execution: false,
  },
  extraContext = {},
  mathScalars = {},
  payload = {},
  compositionalFalsifiers = [],
  elapsedMs = 0,
  executedAtUtc = null,
}) {
  if (!Array.isArray(parents) || parents.length === 0) {
    throw new Error('COMPOSE_REQUIRES_AT_LEAST_ONE_PARENT_IR');
  }
  for (const p of parents) {
    const check = await verifyReconIR(p);
    if (!check.valid) {
      throw new Error(`PARENT_IR_VERIFICATION_FAILED: ${check.errors.join(',')}`);
    }
  }

  let minParentRank = Infinity;
  let minCeiling = 'FORMAL_ALGEBRAIC_THEOREM';
  for (const p of parents) {
    const lvl = p.epistemic_ceiling.level;
    if (CEILING_RANK[lvl] < minParentRank) {
      minParentRank = CEILING_RANK[lvl];
      minCeiling = lvl;
    }
  }
  const targetCeiling = declaredCeiling || minCeiling;

  const mergedLineages = [];
  const mergedNegControls = [];
  const parentEditions = [];
  const parentCovStates = [];
  const parentCoords = [];
  for (const p of parents) {
    parentEditions.push({ ir_id: p.ir_id, edition: p.atlas05_context.edition_provenance });
    parentCoords.push({ ir_id: p.ir_id, coords: p.atlas05_context.epistemic_coordinates });
    parentCovStates.push({ ir_id: p.ir_id, cov: p.atlas05_context.covariance_and_nullity_state });
    for (const id of p.atlas05_context.lineage_cluster_ids || []) {
      if (!mergedLineages.includes(id)) mergedLineages.push(id);
    }
    for (const nc of p.atlas05_context.negative_control_outcomes || []) {
      mergedNegControls.push(nc);
    }
  }

  const atlas05Context = {
    edition_provenance: {
      composed_by: compositionId,
      v3_version: RECON_SALON_V3_VERSION,
      parent_editions: parentEditions,
      ...(extraContext.edition_provenance || {}),
    },
    epistemic_coordinates: {
      composed_from_planes: parents.map((p) => p.plane),
      parent_coordinates: parentCoords,
      ...(extraContext.epistemic_coordinates || {}),
    },
    covariance_and_nullity_state: {
      inherited_states: parentCovStates,
      ...(extraContext.covariance_and_nullity_state || {}),
    },
    negative_control_outcomes: [
      ...mergedNegControls,
      ...(extraContext.negative_control_outcomes || []),
    ],
    lineage_cluster_ids: [
      ...new Set([...mergedLineages, ...(extraContext.lineage_cluster_ids || [])]),
    ],
    held_firebreaks: defaultHeldFirebreaks(extraContext.held_firebreaks || {}),
  };

  return createReconIR({
    plane: RECON_PLANES.COMPOSITION,
    instrumentId: compositionId,
    parents,
    epistemicCeiling: targetCeiling,
    empiricalOpenWorldCredit: 'R0_UNEARNED',
    interventionAuthority,
    atlas05Context,
    mathScalars,
    payload,
    compositionalFalsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

/**
 * Independently verify a ReconIR artifact's schema, dual digests, scalar tags,
 * ceiling invariants, and ATLAS-05 context completeness.
 */
export async function verifyReconIR(ir) {
  const errors = [];
  if (!ir || typeof ir !== 'object' || ir.schema !== RECON_IR_SCHEMA) {
    return deepFreeze({ valid: false, errors: ['INVALID_RECON_IR_SCHEMA'] });
  }
  try {
    validateAtlas05Context(ir.atlas05_context);
  } catch (err) {
    errors.push(err.message);
  }
  try {
    validateInterventionAuthority(ir.intervention_authority);
  } catch (err) {
    errors.push(err.message);
  }
  if (!ir.epistemic_ceiling || ir.epistemic_ceiling.empirical_open_world_credit !== 'R0_UNEARNED') {
    errors.push('INVALID_OPEN_WORLD_CREDIT');
  }
  try {
    validateMathScalarsMap(ir.math_scalars);
  } catch (err) {
    errors.push(err.message);
  }
  const digestCheck = await verifyDualDigestEnvelope(ir.digests);
  if (!digestCheck.valid) {
    errors.push(...digestCheck.errors);
  } else {
    const expectedId = `ir_${String(ir.plane).toLowerCase()}_${digestCheck.recomputed_canonical_sha256.slice(0, 16)}`;
    if (ir.ir_id !== expectedId) {
      errors.push('IR_ID_DIGEST_MISMATCH');
    }
  }
  // Verify canonical scientific content matches top-level IR fields
  const recomputedContentDigest = await sha256Hex({
    digest_scope: 'CANONICAL_SCIENTIFIC_CONTENT_ONLY',
    specification_version: RECON_IR_SCHEMA,
    implementation_version: RECON_SALON_V3_VERSION,
    scientific_content: {
      schema: ir.schema,
      plane: ir.plane,
      instrument_id: ir.instrument_id,
      parent_ir_ids: ir.parent_ir_ids,
      admissibility: ir.admissibility,
      epistemic_ceiling: ir.epistemic_ceiling,
      intervention_authority: ir.intervention_authority,
      atlas05_context: ir.atlas05_context,
      math_scalars: ir.math_scalars,
      compositional_falsifiers: ir.compositional_falsifiers,
      payload: ir.payload,
    },
  });
  if (recomputedContentDigest !== ir.digests?.canonical_scientific_sha256) {
    errors.push('TOP_LEVEL_FIELDS_DIVERGE_FROM_DIGEST');
  }
  return deepFreeze({
    valid: errors.length === 0,
    admissibility: ir.admissibility,
    canonical_scientific_sha256: ir.digests?.canonical_scientific_sha256 ?? null,
    errors,
  });
}

export { canonicalizeLabJson, deepFreeze, sha256Hex };
