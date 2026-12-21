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
export {
  THOMA_VERSION_MAJOR,
  THOMA_VERSION_MINOR,
  THOMA_VERSION_NUMBER,
  THOMA_VERSION_COMPACT,
  THOMA_VERSION_UNDERSCORE,
  THOMA_RELEASE_VERSION,
  THOMA_VERSION_SLUG,
  RECON_SALON_PRESENTATION_VERSION,
  THOMA_STANDALONE_ENGINE_SCHEMA,
  THOMA_STANDALONE_DEFAULT_FILENAME,
  THOMA_BOUNDARY_VERSION,
  THOMA_OPERATOR_SESSION_MODE,
  THOMA_HANDGUIDE_FILENAME,
  THOMA_HANDGUIDE_DOWNLOAD_FILENAME,
  THOMA_KERNEL_QUALIFICATION_FILENAME,
  THOMA_KERNEL_DOWNLOAD_FILENAME,
  THOMA_VERSION_META,
} from './thoma-version.js';
export const RECON_IR_SCHEMA = 'td613.wild-field.recon-salon-v3.recon-ir/v1';
export const RECON_IR_BUNDLE_SCHEMA = 'td613.wild-field.recon-salon-v3.recon-ir-bundle/v1';

export const VALID_COMPOSITION_MODES = Object.freeze([
  'MATHEMATICAL_TRANSFORMATION',
  'AGGREGATED_EVIDENCE_RECEIPT',
  'HYBRID_TRANSFORMATION_AND_AUDIT',
]);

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
  if (
    fb.canonical_aperture_replay_stability !== 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED' &&
    fb.canonical_aperture_replay_stability !== 'HELD_NOT_YET_WITNESSED'
  ) {
    throw new Error('ATLAS05_FIREBREAK_VIOLATION_APERTURE_REPLAY');
  }
  return true;
}

export function defaultHeldFirebreaks(extra = {}) {
  return deepFreeze({
    hosted_frontier: 'HELD_PENDING_HUMAN_AUTHORIZATION',
    western_horizon: 'AT_REST_GOLDEN_EGG_UNEARNED',
    canonical_aperture_replay_stability: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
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
  compositionLineage = null,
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
  let validatedCompositionLineage = null;
  if (compositionLineage !== null && compositionLineage !== undefined) {
    validatedCompositionLineage = validateCompositionLineage(compositionLineage, parentIds);
  }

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
    ...(validatedCompositionLineage ? { composition_lineage: validatedCompositionLineage } : {}),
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
  compositionMode = 'AGGREGATED_EVIDENCE_RECEIPT',
  dataflowEdges = [],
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
    compositionLineage: {
      mode: compositionMode,
      dataflow_edges: dataflowEdges,
    },
    compositionalFalsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

function validateCompositionLineage(lineage, parentIds) {
  if (!lineage || typeof lineage !== 'object') {
    throw new Error('INVALID_COMPOSITION_LINEAGE');
  }
  if (!VALID_COMPOSITION_MODES.includes(lineage.mode)) {
    throw new Error(`INVALID_COMPOSITION_MODE: ${String(lineage.mode)}`);
  }
  if (!Array.isArray(lineage.dataflow_edges)) {
    throw new Error('COMPOSITION_DATAFLOW_EDGES_MUST_BE_ARRAY');
  }
  const parentSet = new Set(parentIds);
  const normalizedEdges = lineage.dataflow_edges.map((e) => {
    if (!e || typeof e !== 'object' || typeof e.from_ir_id !== 'string' || typeof e.from_field !== 'string') {
      throw new Error('INVALID_DATAFLOW_EDGE');
    }
    if (!parentSet.has(e.from_ir_id)) {
      throw new Error(`DATAFLOW_EDGE_UNKNOWN_PARENT: ${e.from_ir_id}`);
    }
    return {
      from_ir_id: e.from_ir_id,
      from_field: e.from_field,
      to_instrument: String(e.to_instrument || ''),
      to_input: String(e.to_input || ''),
      transformation_kind: String(e.transformation_kind || lineage.mode),
    };
  });
  return deepFreeze({
    mode: lineage.mode,
    dataflow_edges: normalizedEdges,
  });
}

async function resolveParentFromProvider(parentResolver, pid) {
  if (typeof parentResolver === 'function') {
    return parentResolver(pid);
  }
  if (parentResolver instanceof Map) {
    return parentResolver.get(pid);
  }
  if (parentResolver && typeof parentResolver === 'object') {
    return Object.prototype.hasOwnProperty.call(parentResolver, pid) ? parentResolver[pid] : undefined;
  }
  return undefined;
}

/**
 * Independently verify a ReconIR artifact's schema, dual digests, scalar tags,
 * ceiling invariants, ATLAS-05 context completeness, and optional recursive
 * parent lineage / admissibility propagation / ceiling non-amplification.
 */
export async function verifyReconIR(
  ir,
  { parentResolver = null, requireResolvableParents = false, _stack = null, _memo = null } = {},
) {
  const errors = [];
  if (!ir || typeof ir !== 'object' || ir.schema !== RECON_IR_SCHEMA) {
    return deepFreeze({ valid: false, errors: ['INVALID_RECON_IR_SCHEMA'] });
  }
  const stack = _stack || new Set();
  const memo = _memo || new Map();

  if (typeof ir.ir_id === 'string' && stack.has(ir.ir_id)) {
    return deepFreeze({
      valid: false,
      admissibility: ir.admissibility ?? 'FALSIFIED_HOLD',
      canonical_scientific_sha256: ir.digests?.canonical_scientific_sha256 ?? null,
      errors: [`PARENT_LINEAGE_CYCLE_DETECTED:${ir.ir_id}`],
    });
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
  if (
    !ir.epistemic_ceiling
    || !(ir.epistemic_ceiling.level in CEILING_RANK)
    || ir.epistemic_ceiling.rank !== CEILING_RANK[ir.epistemic_ceiling.level]
    || ir.epistemic_ceiling.empirical_open_world_credit !== 'R0_UNEARNED'
    || ir.epistemic_ceiling.non_amplification_enforced !== true
  ) {
    errors.push('INVALID_EPISTEMIC_CEILING_OR_CREDIT');
  }
  try {
    validateMathScalarsMap(ir.math_scalars);
  } catch (err) {
    errors.push(err.message);
  }
  if (!Array.isArray(ir.parent_ir_ids)) {
    errors.push('PARENT_IR_IDS_MUST_BE_ARRAY');
  }
  if (ir.composition_lineage !== undefined && ir.composition_lineage !== null) {
    try {
      validateCompositionLineage(ir.composition_lineage, Array.isArray(ir.parent_ir_ids) ? ir.parent_ir_ids : []);
    } catch (err) {
      errors.push(err.message);
    }
  }
  const localBlockFailed = Array.isArray(ir.compositional_falsifiers)
    && ir.compositional_falsifiers.some((f) => f && f.severity === 'BLOCK' && !f.passed);
  if (localBlockFailed && ir.admissibility !== 'FALSIFIED_HOLD') {
    errors.push('ADMISSIBILITY_LOCAL_FALSIFIER_MISMATCH');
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
      ...(ir.composition_lineage !== undefined ? { composition_lineage: ir.composition_lineage } : {}),
      compositional_falsifiers: ir.compositional_falsifiers,
      payload: ir.payload,
    },
  });
  if (recomputedContentDigest !== ir.digests?.canonical_scientific_sha256) {
    errors.push('TOP_LEVEL_FIELDS_DIVERGE_FROM_DIGEST');
  }

  const parentIds = Array.isArray(ir.parent_ir_ids) ? ir.parent_ir_ids : [];
  if ((requireResolvableParents || parentResolver !== null) && parentIds.length > 0) {
    if (!parentResolver) {
      errors.push('PARENT_RESOLVER_REQUIRED_FOR_NON_LEAF_IR');
    } else {
      const nextStack = new Set(stack);
      if (typeof ir.ir_id === 'string') nextStack.add(ir.ir_id);

      let minParentRank = Infinity;
      let anyParentFalsified = false;
      for (const pid of parentIds) {
        if (nextStack.has(pid)) {
          errors.push(`PARENT_LINEAGE_CYCLE_DETECTED:${pid}`);
          continue;
        }
        const parentIR = await resolveParentFromProvider(parentResolver, pid);
        if (!parentIR) {
          errors.push(`UNRESOLVED_PARENT_IR:${pid}`);
          continue;
        }
        if (parentIR.ir_id !== pid) {
          errors.push(`RESOLVED_PARENT_ID_MISMATCH:${pid}`);
        }
        let parentVer = memo.get(pid);
        if (!parentVer) {
          parentVer = await verifyReconIR(parentIR, {
            parentResolver,
            requireResolvableParents: true,
            _stack: nextStack,
            _memo: memo,
          });
          memo.set(pid, parentVer);
        }
        if (!parentVer.valid) {
          errors.push(`ANCESTOR_VERIFICATION_FAILED:${pid}`);
        }
        if (parentIR.admissibility === 'FALSIFIED_HOLD') {
          anyParentFalsified = true;
        }
        const pRank = CEILING_RANK[parentIR.epistemic_ceiling?.level];
        if (typeof pRank === 'number' && pRank < minParentRank) {
          minParentRank = pRank;
        }
      }
      if (anyParentFalsified && ir.admissibility !== 'FALSIFIED_HOLD') {
        errors.push('ADMISSIBILITY_PROPAGATION_VIOLATION_PARENT_FALSIFIED');
      }
      const childRank = CEILING_RANK[ir.epistemic_ceiling?.level];
      if (typeof childRank === 'number' && Number.isFinite(minParentRank) && childRank > minParentRank) {
        errors.push('IMPORT_CEILING_AMPLIFICATION_VIOLATION');
      }
    }
  }

  return deepFreeze({
    valid: errors.length === 0,
    admissibility: ir.admissibility,
    canonical_scientific_sha256: ir.digests?.canonical_scientific_sha256 ?? null,
    errors,
  });
}

/**
 * Export a self-contained ReconIR bundle enclosing rootIR and all transitive parents.
 */
export function exportReconIRBundle(rootIR, ancestorIRs = []) {
  if (!rootIR || typeof rootIR !== 'object' || rootIR.schema !== RECON_IR_SCHEMA) {
    throw new Error('EXPORT_BUNDLE_REQUIRES_VALID_ROOT_IR');
  }
  const pool = new Map();
  pool.set(rootIR.ir_id, rootIR);
  const items = ancestorIRs instanceof Map ? ancestorIRs.values() : ancestorIRs;
  for (const item of items || []) {
    if (item && typeof item === 'object' && typeof item.ir_id === 'string') {
      pool.set(item.ir_id, item);
    }
  }

  const collected = new Map();
  const queue = [rootIR.ir_id];
  while (queue.length > 0) {
    const id = queue.shift();
    if (collected.has(id)) continue;
    const node = pool.get(id);
    if (!node) {
      throw new Error(`EXPORT_BUNDLE_MISSING_PARENT_IR:${id}`);
    }
    collected.set(id, node);
    for (const pid of node.parent_ir_ids || []) {
      if (!collected.has(pid)) queue.push(pid);
    }
  }

  const nodes = {};
  for (const id of [...collected.keys()].sort()) {
    nodes[id] = collected.get(id);
  }
  return deepFreeze({
    schema: RECON_IR_BUNDLE_SCHEMA,
    root_ir_id: rootIR.ir_id,
    node_count: collected.size,
    nodes,
  });
}

/**
 * Fail-closed recursive import qualification of an exported ReconIR bundle (object or JSON).
 */
export async function importAndQualifyReconIRBundle(bundleOrJson) {
  let bundle = bundleOrJson;
  if (typeof bundleOrJson === 'string') {
    try {
      bundle = JSON.parse(bundleOrJson);
    } catch {
      return deepFreeze({
        valid: false,
        root_ir_id: null,
        verified_node_count: 0,
        errors: ['INVALID_BUNDLE_JSON'],
      });
    }
  }
  if (!bundle || typeof bundle !== 'object' || bundle.schema !== RECON_IR_BUNDLE_SCHEMA) {
    return deepFreeze({
      valid: false,
      root_ir_id: bundle?.root_ir_id ?? null,
      verified_node_count: 0,
      errors: ['INVALID_RECON_IR_BUNDLE_SCHEMA'],
    });
  }
  if (!bundle.nodes || typeof bundle.nodes !== 'object' || typeof bundle.root_ir_id !== 'string') {
    return deepFreeze({
      valid: false,
      root_ir_id: bundle.root_ir_id ?? null,
      verified_node_count: 0,
      errors: ['MALFORMED_RECON_IR_BUNDLE_NODES'],
    });
  }

  const rootIR = Object.prototype.hasOwnProperty.call(bundle.nodes, bundle.root_ir_id)
    ? bundle.nodes[bundle.root_ir_id]
    : null;
  if (!rootIR) {
    return deepFreeze({
      valid: false,
      root_ir_id: bundle.root_ir_id,
      verified_node_count: 0,
      errors: [`MISSING_BUNDLE_ROOT_IR:${bundle.root_ir_id}`],
    });
  }

  const errors = [];
  for (const [k, node] of Object.entries(bundle.nodes)) {
    if (!node || typeof node !== 'object' || node.ir_id !== k) {
      errors.push(`BUNDLE_NODE_KEY_MISMATCH:${k}`);
    }
  }

  const memo = new Map();
  const rootResult = await verifyReconIR(rootIR, {
    parentResolver: (id) => (Object.prototype.hasOwnProperty.call(bundle.nodes, id) ? bundle.nodes[id] : undefined),
    requireResolvableParents: true,
    _memo: memo,
  });
  for (const e of rootResult.errors) {
    if (!errors.includes(e)) errors.push(e);
  }

  return deepFreeze({
    valid: errors.length === 0,
    root_ir_id: bundle.root_ir_id,
    verified_node_count: 1 + memo.size,
    admissibility: rootIR.admissibility ?? null,
    epistemic_ceiling: rootIR.epistemic_ceiling ?? null,
    composition_mode: rootIR.composition_lineage?.mode ?? null,
    canonical_scientific_sha256: rootResult.canonical_scientific_sha256 ?? null,
    errors,
  });
}

export { canonicalizeLabJson, deepFreeze, sha256Hex };
