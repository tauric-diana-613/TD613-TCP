// TD613 · Prospective Western Horizon #1002 x Loom Golden Egg 5-Surface Readiness Evaluator
// [PROSPECTIVE · DO NOT MERGE · HUMAN REOPENING RESERVED]
//
// Restores and enforces the canonical Western Horizon five-surface acceptance set
//   E* = { L <= 0.5 bits (Observer Leakage), R <= 0.2 (Reconstruction Distance),
//          J <= 0.1 bits (Joining Synergy), G (Empirical Binding), C (Observed Matched Return) }
// anchored verbatim to:
//   - dollhouse/lineage/README.md:15
//   - dollhouse/lineage/originals/rest-1002-western_horizon_current_estate_concordance_v0_1.md.source.md
//   - dollhouse/lineage/originals/western-992-loom_golden_egg_same_episode_acquisition_preregistration_v0_1.md.source.md
//   - dollhouse/lineage/originals/western-992-golden-egg-feasible-region.js.source.md
//   - docs/reentry/APERTURE_BROWSER_FINDINGS.md:66
//
// Enforces fail-closed non-circularity, canonical surface drift rejection, same-episode
// distinct route/return verification, and zero-exteriority-credit locks for synthetic,
// digital-twin, CEGIS sandbox, and ZETA-BO (PR #1868) design-only artifacts.

export const WESTERN_HORIZON_GOLDEN_EGG_SCHEMA =
  'td613.western-horizon.golden-egg-readiness/v0.2';

export const GOLDEN_EGG_THRESHOLDS = Object.freeze({
  maxL: 0.5,
  maxR: 0.2,
  maxJ: 0.1,
  units: Object.freeze({
    L: 'bits',
    R: 'dimensionless_distance',
    J: 'bits',
    G: 'boolean_empirical_binding',
    C: 'boolean_observed_matched_return'
  })
});

export const CANONICAL_LINEAGE_ANCHOR = Object.freeze({
  readme_anchor: 'dollhouse/lineage/README.md:15',
  concordance_anchor:
    'dollhouse/lineage/originals/rest-1002-western_horizon_current_estate_concordance_v0_1.md.source.md',
  preregistration_anchor:
    'dollhouse/lineage/originals/western-992-loom_golden_egg_same_episode_acquisition_preregistration_v0_1.md.source.md',
  feasible_region_anchor:
    'dollhouse/lineage/originals/western-992-golden-egg-feasible-region.js.source.md',
  aperture_separation_anchor: 'docs/reentry/APERTURE_BROWSER_FINDINGS.md:66',
  canonical_standard:
    'L <= 0.5 bits, R <= 0.2, J <= 0.1 bits, G empirical binding and C observed matched return on one qualified immutable episode, with the required distinct routes/returns, common frame and custody'
});

export const CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS = Object.freeze({
  L: Object.freeze({
    symbol: 'L',
    preregistration_axis: 'observer',
    metric_key: 'observer_leakage_bits',
    canonical_name: 'Observer Leakage',
    unit: 'bits',
    bound: 'L <= 0.5 bits',
    max: 0.5
  }),
  R: Object.freeze({
    symbol: 'R',
    preregistration_axis: 'reconstruction',
    metric_key: 'reconstruction_distance',
    canonical_name: 'Reconstruction Distance',
    unit: 'dimensionless_distance',
    bound: 'R <= 0.2',
    max: 0.2
  }),
  J: Object.freeze({
    symbol: 'J',
    preregistration_axis: 'joining',
    metric_key: 'joining_synergy_bits',
    canonical_name: 'Joining Synergy',
    unit: 'bits',
    bound: 'J <= 0.1 bits',
    max: 0.1
  }),
  G: Object.freeze({
    symbol: 'G',
    preregistration_axis: 'geometry',
    metric_key: 'empirical_binding',
    canonical_name: 'Empirical Binding',
    unit: 'boolean_empirical_binding',
    bound: 'G empirical binding on one qualified immutable episode'
  }),
  C: Object.freeze({
    symbol: 'C',
    preregistration_axis: 'matched_return',
    metric_key: 'observed_matched_return',
    canonical_name: 'Observed Matched Return',
    unit: 'boolean_observed_matched_return',
    bound:
      'C observed matched return on one qualified immutable episode with distinct control/protected routes/returns, common frame and custody'
  })
});

export const ZETA_BO_DESIGN_ONLY_BOUNDARY = Object.freeze({
  source_pr: 'PR #1868',
  role: 'EXPERIMENTAL_DESIGN_ONLY',
  alters_canonical_surfaces: false,
  zeta_bo_empirical_credit: 0,
  western_horizon_empirical_credit: 0,
  digital_twin_exteriority_credit: 0,
  invariant:
    'ZETA-BO (PR #1868) informs experimental design and adversarial pre-flight controls only; it never alters canonical (L, R, J, G, C) definitions and earns zero Western Horizon empirical or exteriority credit.'
});

const DIGITAL_TWIN_ORIGINS = new Set([
  'DIGITAL_TWIN',
  'CEGIS_SANDBOX',
  'ZETA_BO_TWIN',
  'PREDATOR_SIMULATION',
  'LOCAL_SIMULATION'
]);

const FORBIDDEN_SURFACE_DRIFT_PATTERNS = Object.freeze({
  L: [/\bzeta-bo\b/i, /\bdrift\b/i, /\breplay-envelope\b/i],
  R: [/\bzeta-bo\b/i, /\bgovernance\b/i, /\brpc aliasing\b/i],
  J: [
    /\bdrift\b/i,
    /\binstability jump\b/i,
    /\breplay-envelope\b/i,
    /\baperture\b/i,
    /\bzeta-bo\b/i
  ],
  G: [
    /\bgovernance\b/i,
    /\brpc aliasing\b/i,
    /\bzeta-bo\b/i,
    /\bnon-circularity\b/i,
    /\bpre-commitment\b/i
  ],
  C: [
    /\bcustody & non-circularity\b/i,
    /\bcustody and non-circularity\b/i,
    /\bgovernance\b/i,
    /\bzeta-bo\b/i,
    /\bmatched_reader_validation\b/i,
    /\brecovery_tail\b/i
  ]
});

const REQUIRED_SURFACE_PATTERNS = Object.freeze({
  L: /\bobserver\b|\bleakage\b/i,
  R: /\breconstruction\b/i,
  J: /\bjoining\b/i,
  G: /\bempirical binding\b|\bgeometry\b/i,
  C: /\bmatched return\b|\bmatched_return\b/i
});

const FORBIDDEN_PROXY_CLAIMS = new Set([
  'matched_reader_validation',
  'recovery_tail',
  'synthetic_proxy',
  'digital_twin_return',
  'unobserved_return'
]);

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

function isFiniteNonNegative(val) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

/**
 * Audits declared surface definitions against the canonical Western Horizon
 * (L <= 0.5 bits, R <= 0.2, J <= 0.1 bits, G empirical binding, C observed matched return)
 * standard, rejecting semantic drift and missing bits units fail-closed.
 */
export function auditGoldenEggSurfaceDefinitions(declaredDefinitions = null) {
  if (declaredDefinitions === null || declaredDefinitions === undefined) {
    return deepFreeze({
      audited: true,
      mode: 'CANONICAL_DEFAULT',
      drift_detected: false,
      violations: [],
      blockers: []
    });
  }

  if (typeof declaredDefinitions !== 'object' || Array.isArray(declaredDefinitions)) {
    return deepFreeze({
      audited: true,
      mode: 'DECLARED_CUSTOM',
      drift_detected: true,
      violations: ['INVALID_SURFACE_DEFINITIONS_OBJECT'],
      blockers: ['HELD_CANONICAL_SURFACE_DRIFT']
    });
  }

  const violations = [];
  for (const sym of ['L', 'R', 'J', 'G', 'C']) {
    const entry = declaredDefinitions[sym];
    if (entry === undefined) {
      violations.push(`SURFACE_${sym}_MISSING_DEFINITION`);
      continue;
    }
    const labelText =
      typeof entry === 'string'
        ? entry
        : `${entry?.name || ''} ${entry?.canonical_name || ''} ${entry?.description || ''} ${entry?.criterion || ''} ${entry?.bound || ''}`;
    const unitText =
      typeof entry === 'object' && entry !== null ? String(entry.unit || '') : labelText;

    for (const pat of FORBIDDEN_SURFACE_DRIFT_PATTERNS[sym]) {
      if (pat.test(labelText)) {
        violations.push(`SURFACE_${sym}_DRIFT_MATCH:${pat.source}`);
      }
    }

    if (!REQUIRED_SURFACE_PATTERNS[sym].test(labelText)) {
      violations.push(`SURFACE_${sym}_MISSING_CANONICAL_SEMANTICS`);
    }

    if ((sym === 'L' || sym === 'J') && !/\bbits?\b/i.test(`${unitText} ${labelText}`)) {
      violations.push(`SURFACE_${sym}_MISSING_BITS_UNIT`);
    }
  }

  return deepFreeze({
    audited: true,
    mode: 'DECLARED_CUSTOM',
    drift_detected: violations.length > 0,
    violations,
    blockers: violations.length > 0 ? ['HELD_CANONICAL_SURFACE_DRIFT'] : []
  });
}

function auditSameEpisodeBinding(binding) {
  if (binding === null || binding === undefined) {
    return { provided: false, valid: true, blockers: [] };
  }
  if (typeof binding !== 'object' || Array.isArray(binding)) {
    return {
      provided: true,
      valid: false,
      blockers: ['HELD_INVALID_SAME_EPISODE_BINDING']
    };
  }

  const blockers = [];
  const episodeId = String(binding.episode_id || '').trim();
  const custodyId = String(binding.custody_id || '').trim();
  const frameId = String(binding.comparison_frame_id || '').trim();
  const controlRoute = String(binding.control_route_id || '').trim();
  const protectedRoute = String(binding.protected_route_id || '').trim();
  const controlReturn = String(binding.control_return_id || '').trim();
  const protectedReturn = String(binding.protected_return_id || '').trim();
  const returnPairObserved = binding.return_pair_observed === true;
  const proxyKind = String(binding.return_proxy_kind || '').trim().toLowerCase();

  if (!episodeId || !custodyId || !frameId) {
    blockers.push('HELD_INCOMPLETE_SAME_EPISODE_FRAME_OR_CUSTODY');
  }
  if (!controlRoute || !protectedRoute || controlRoute.toLowerCase() === protectedRoute.toLowerCase()) {
    blockers.push('HELD_COLLAPSED_CONTROL_AND_PROTECTED_ROUTES');
  }
  if (!controlReturn || !protectedReturn || controlReturn.toLowerCase() === protectedReturn.toLowerCase()) {
    blockers.push('HELD_COLLAPSED_CONTROL_AND_PROTECTED_RETURNS');
  }
  if (!returnPairObserved) {
    blockers.push('HELD_MATCHED_RETURN_NOT_OBSERVED');
  }
  if (proxyKind && FORBIDDEN_PROXY_CLAIMS.has(proxyKind)) {
    blockers.push('HELD_PROXY_SUBSTITUTION_REJECTED');
  }

  return { provided: true, valid: blockers.length === 0, blockers };
}

function auditApertureEstimator(audit) {
  if (audit === null || audit === undefined) {
    return { provided: false, valid: true, blockers: [] };
  }
  if (typeof audit !== 'object' || Array.isArray(audit)) {
    return {
      provided: true,
      valid: false,
      blockers: ['HELD_APERTURE_ESTIMATOR_AUDIT_FAILED']
    };
  }
  const blockers = [];
  const disp = String(audit.disposition || '').trim().toUpperCase();
  const uStat = String(audit.uncertainty_status || '').trim().toUpperCase();
  if (
    audit.valid === false ||
    disp === 'REJECT' ||
    disp === 'ABSTAIN' ||
    (uStat && uStat !== 'VALID_DECLARED')
  ) {
    blockers.push('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
  }
  return { provided: true, valid: blockers.length === 0, blockers };
}

/**
 * Evaluates a candidate Western Horizon #1002 x Loom Golden Egg episode against canonical E*
 * while strictly enforcing canonical surface definitions, same-episode distinct routes/returns,
 * non-circularity, digital-twin zero-exteriority-credit, and human reopening authority.
 */
export function evaluateGoldenEggEpisodeReadiness(episode = {}) {
  const L = episode.L;
  const R = episode.R;
  const J = episode.J;
  const G = episode.G === true;
  const C = episode.C === true;

  const specimenOrigin = String(episode.specimen_origin || 'SYNTHETIC').trim().toUpperCase();
  const custodianId = String(episode.custodian_id || '').trim();
  const generatorId = String(episode.generator_id || '').trim();
  const externalCustodianVerified = episode.external_custodian_verified === true;
  const humanReopeningAuthorized = episode.human_reopening_authorized === true;
  const precommitmentSha256 =
    typeof episode.precommitment_sha256 === 'string' &&
    /^[0-9a-f]{64}$/i.test(episode.precommitment_sha256);

  const surfaceAudit = auditGoldenEggSurfaceDefinitions(episode.surface_definitions);
  const sameEpisodeAudit = auditSameEpisodeBinding(episode.same_episode_binding);
  const apertureAuditStatus = auditApertureEstimator(episode.aperture_estimator_audit);

  const lValid = isFiniteNonNegative(L) && L <= GOLDEN_EGG_THRESHOLDS.maxL;
  const rValid = isFiniteNonNegative(R) && R <= GOLDEN_EGG_THRESHOLDS.maxR;
  const jValid = isFiniteNonNegative(J) && J <= GOLDEN_EGG_THRESHOLDS.maxJ;
  const missingBindingForGC = (G || C) && !sameEpisodeAudit.provided;
  const gValid = G && sameEpisodeAudit.provided && sameEpisodeAudit.valid;
  const cValid = C && sameEpisodeAudit.provided && sameEpisodeAudit.valid;

  const isDigitalTwinOrigin = DIGITAL_TWIN_ORIGINS.has(specimenOrigin);
  const isSynthetic = specimenOrigin !== 'EXTERNAL_EMPIRICAL';
  const isCircularCustody =
    !custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase();
  const nonCircularityVerified =
    !isSynthetic &&
    !isDigitalTwinOrigin &&
    !isCircularCustody &&
    externalCustodianVerified &&
    precommitmentSha256;

  const blockers = [];
  if (surfaceAudit.drift_detected) blockers.push('HELD_CANONICAL_SURFACE_DRIFT');
  if (!apertureAuditStatus.valid) blockers.push('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
  if (!lValid) blockers.push('HELD_SURFACE_L_EXCEEDED');
  if (!rValid) blockers.push('HELD_SURFACE_R_EXCEEDED');
  if (!jValid) blockers.push('HELD_SURFACE_J_EXCEEDED');
  if (!G) blockers.push('HELD_SURFACE_G_UNSATISFIED');
  if (!C) blockers.push('HELD_SURFACE_C_UNSATISFIED');
  if (missingBindingForGC) blockers.push('HELD_MISSING_SAME_EPISODE_BINDING');
  for (const b of sameEpisodeAudit.blockers) {
    blockers.push(b);
  }
  if (isSynthetic) blockers.push('HELD_SYNTHETIC_SPECIMEN_ZERO_EMPIRICAL_CREDIT');
  if (isDigitalTwinOrigin) blockers.push('HELD_DIGITAL_TWIN_ZERO_EXTERIORITY_CREDIT');
  if (isCircularCustody) blockers.push('HELD_CIRCULAR_CUSTODIAN_GENERATOR_OVERLAP');
  if (!externalCustodianVerified) blockers.push('HELD_EXTERNAL_CUSTODIAN_UNVERIFIED');
  if (!precommitmentSha256) blockers.push('HELD_MISSING_PRECOMMITMENT_SHA256');
  if (!humanReopeningAuthorized) blockers.push('HELD_ISSUE_1002_HUMAN_REOPENING_RESERVED');

  const allFiveSurfacesPass =
    !surfaceAudit.drift_detected && lValid && rValid && jValid && gValid && cValid;
  const eligibleForHumanAdjudication =
    allFiveSurfacesPass && nonCircularityVerified && apertureAuditStatus.valid && humanReopeningAuthorized;

  let disposition = 'HELD_AT_REST';
  if (surfaceAudit.drift_detected) {
    disposition = 'HELD_CANONICAL_SURFACE_DRIFT';
  } else if (!apertureAuditStatus.valid) {
    disposition = 'HELD_APERTURE_ESTIMATOR_AUDIT_FAILED';
  } else if (!allFiveSurfacesPass) {
    disposition = 'HELD_E_STAR_SURFACE_FAILURE';
  } else if (!nonCircularityVerified) {
    disposition = 'HELD_NON_CIRCULARITY_FIREWALL';
  } else if (!humanReopeningAuthorized) {
    disposition = 'READY_PENDING_HUMAN_REOPENING_OF_1002';
  } else {
    disposition = 'ELIGIBLE_FOR_HUMAN_GOLDEN_EGG_ADJUDICATION';
  }

  return deepFreeze({
    schema: WESTERN_HORIZON_GOLDEN_EGG_SCHEMA,
    canonical_lineage_anchor: CANONICAL_LINEAGE_ANCHOR,
    canonical_surface_definitions: CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS,
    zeta_bo_design_only_boundary: ZETA_BO_DESIGN_ONLY_BOUNDARY,
    surface_definition_audit: surfaceAudit,
    same_episode_binding_audit: sameEpisodeAudit,
    aperture_estimator_audit_status: apertureAuditStatus,
    aperture_estimator_audit:
      episode.aperture_estimator_audit && typeof episode.aperture_estimator_audit === 'object' && !Array.isArray(episode.aperture_estimator_audit)
        ? episode.aperture_estimator_audit
        : null,
    issue_1002_status: humanReopeningAuthorized
      ? 'HUMAN_REOPENING_DECLARED_PENDING_CLOSURE'
      : 'AT_REST_HUMAN_REOPENING_RESERVED',
    auto_reopen_issue_1002: false,
    golden_egg_earned: false,
    human_closure_required: true,
    no_scalar_crown: true,
    thresholds: GOLDEN_EGG_THRESHOLDS,
    surfaces: {
      L: {
        canonical_name: 'Observer Leakage',
        metric_key: 'observer_leakage_bits',
        unit: 'bits',
        value: isFiniteNonNegative(L) ? L : null,
        max: GOLDEN_EGG_THRESHOLDS.maxL,
        pass: lValid
      },
      R: {
        canonical_name: 'Reconstruction Distance',
        metric_key: 'reconstruction_distance',
        unit: 'dimensionless_distance',
        value: isFiniteNonNegative(R) ? R : null,
        max: GOLDEN_EGG_THRESHOLDS.maxR,
        pass: rValid
      },
      J: {
        canonical_name: 'Joining Synergy',
        metric_key: 'joining_synergy_bits',
        unit: 'bits',
        value: isFiniteNonNegative(J) ? J : null,
        max: GOLDEN_EGG_THRESHOLDS.maxJ,
        pass: jValid
      },
      G: {
        canonical_name: 'Empirical Binding',
        metric_key: 'empirical_binding',
        value: G,
        pass: gValid
      },
      C: {
        canonical_name: 'Observed Matched Return',
        metric_key: 'observed_matched_return',
        value: C,
        pass: cValid
      }
    },
    all_five_surfaces_pass: allFiveSurfacesPass,
    non_circularity_verified: nonCircularityVerified,
    eligible_for_human_adjudication: eligibleForHumanAdjudication,
    // Always 0 until human closure is recorded outside automated code execution
    western_horizon_empirical_credit: 0,
    zeta_bo_empirical_credit: 0,
    digital_twin_exteriority_credit: 0,
    disposition,
    blockers
  });
}
