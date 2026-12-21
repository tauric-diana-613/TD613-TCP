// TD613 · Prospective Western Horizon #1002 x Loom Golden Egg 5-Surface Readiness Evaluator
// [PROSPECTIVE · DO NOT MERGE · HUMAN REOPENING RESERVED]
//
// Enforces the five-surface acceptance set E* = { L <= 0.5, R <= 0.2, J <= 0.1, G, C }
// with a fail-closed non-circularity firewall guaranteeing western_horizon_empirical_credit === 0
// on all synthetic, circular, or un-reopened runs.

export const WESTERN_HORIZON_GOLDEN_EGG_SCHEMA =
  'td613.western-horizon.golden-egg-readiness/v0.1';

export const GOLDEN_EGG_THRESHOLDS = Object.freeze({
  maxL: 0.5,
  maxR: 0.2,
  maxJ: 0.1
});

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
 * Evaluates a candidate Western Horizon #1002 x Loom Golden Egg episode against E*
 * while strictly enforcing non-circularity and human reopening authority.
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
  const precommitmentSha256 = typeof episode.precommitment_sha256 === 'string' && /^[0-9a-f]{64}$/i.test(episode.precommitment_sha256);

  const lValid = isFiniteNonNegative(L) && L <= GOLDEN_EGG_THRESHOLDS.maxL;
  const rValid = isFiniteNonNegative(R) && R <= GOLDEN_EGG_THRESHOLDS.maxR;
  const jValid = isFiniteNonNegative(J) && J <= GOLDEN_EGG_THRESHOLDS.maxJ;

  const isSynthetic = specimenOrigin !== 'EXTERNAL_EMPIRICAL';
  const isCircularCustody = !custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase();
  const nonCircularityVerified = !isSynthetic && !isCircularCustody && externalCustodianVerified && precommitmentSha256;

  const blockers = [];
  if (!lValid) blockers.push('HELD_SURFACE_L_EXCEEDED');
  if (!rValid) blockers.push('HELD_SURFACE_R_EXCEEDED');
  if (!jValid) blockers.push('HELD_SURFACE_J_EXCEEDED');
  if (!G) blockers.push('HELD_SURFACE_G_UNSATISFIED');
  if (!C) blockers.push('HELD_SURFACE_C_UNSATISFIED');
  if (isSynthetic) blockers.push('HELD_SYNTHETIC_SPECIMEN_ZERO_EMPIRICAL_CREDIT');
  if (isCircularCustody) blockers.push('HELD_CIRCULAR_CUSTODIAN_GENERATOR_OVERLAP');
  if (!externalCustodianVerified) blockers.push('HELD_EXTERNAL_CUSTODIAN_UNVERIFIED');
  if (!precommitmentSha256) blockers.push('HELD_MISSING_PRECOMMITMENT_SHA256');
  if (!humanReopeningAuthorized) blockers.push('HELD_ISSUE_1002_HUMAN_REOPENING_RESERVED');

  const allFiveSurfacesPass = lValid && rValid && jValid && G && C;
  const eligibleForHumanAdjudication = allFiveSurfacesPass && nonCircularityVerified && humanReopeningAuthorized;

  let disposition = 'HELD_AT_REST';
  if (!allFiveSurfacesPass) {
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
    issue_1002_status: humanReopeningAuthorized ? 'HUMAN_REOPENING_DECLARED_PENDING_CLOSURE' : 'AT_REST_HUMAN_REOPENING_RESERVED',
    auto_reopen_issue_1002: false,
    human_closure_required: true,
    no_scalar_crown: true,
    thresholds: GOLDEN_EGG_THRESHOLDS,
    surfaces: {
      L: { value: isFiniteNonNegative(L) ? L : null, max: GOLDEN_EGG_THRESHOLDS.maxL, pass: lValid },
      R: { value: isFiniteNonNegative(R) ? R : null, max: GOLDEN_EGG_THRESHOLDS.maxR, pass: rValid },
      J: { value: isFiniteNonNegative(J) ? J : null, max: GOLDEN_EGG_THRESHOLDS.maxJ, pass: jValid },
      G: { value: G, pass: G },
      C: { value: C, pass: C }
    },
    all_five_surfaces_pass: allFiveSurfacesPass,
    non_circularity_verified: nonCircularityVerified,
    eligible_for_human_adjudication: eligibleForHumanAdjudication,
    // Always 0 until human closure is recorded outside automated code execution
    western_horizon_empirical_credit: 0,
    disposition,
    blockers
  });
}
