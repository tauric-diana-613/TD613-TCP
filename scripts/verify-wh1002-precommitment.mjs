#!/usr/bin/env node
/**
 * TD613 · Western Horizon #1002 Pre-Commitment, Chronology & Non-Circularity Verification CLI (RPB-B-24)
 *
 * Strictly read-only, domain-separated SHA-256 pre-commitment verifier enforcing:
 *   1. Domain-separated SHA-256 digest verification (`TD613_WH1002_PRECOMMIT_V1:` + canonical JSON)
 *   2. Strict monotonic chronology (`sealed_at_utc < executed_at_utc`; rejects retroactive seals)
 *   3. Canonical five-surface integrity (`L <= 0.5 bits`, `R <= 0.2`, `J <= 0.1 bits`, `G` empirical binding, `C` observed matched return)
 *   4. Non-circularity & digital-twin exteriority firewall (`custodian_id !== generator_id`, `external_custodian_verified === true`, rejects `SYNTHETIC`/`DIGITAL_TWIN`/`CEGIS_SANDBOX`/`ZETA_BO_TWIN`)
 *   5. Immutable empirical ceiling (`golden_egg_earned === false`, `western_horizon_empirical_credit === 0`, `zeta_bo_empirical_credit === 0`, `digital_twin_exteriority_credit === 0`, `auto_reopen_issue_1002 === false`)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const WH1002_PRECOMMIT_SCHEMA = 'td613.western-horizon.precommitment-verification/v1.1';
export const WH1002_PRECOMMIT_DOMAIN = 'TD613_WH1002_PRECOMMIT_V1:';

const DIGITAL_TWIN_ORIGINS = new Set([
  'DIGITAL_TWIN',
  'CEGIS_SANDBOX',
  'ZETA_BO_TWIN',
  'PREDATOR_SIMULATION',
  'LOCAL_SIMULATION'
]);

const FALLBACK_DRIFT_PATTERNS = Object.freeze({
  L: [/\bzeta-bo\b/i, /\bdrift\b/i, /\breplay-envelope\b/i],
  R: [/\bzeta-bo\b/i, /\bgovernance\b/i, /\brpc aliasing\b/i],
  J: [/\bdrift\b/i, /\binstability jump\b/i, /\breplay-envelope\b/i, /\baperture\b/i, /\bzeta-bo\b/i],
  G: [/\bgovernance\b/i, /\brpc aliasing\b/i, /\bzeta-bo\b/i, /\bnon-circularity\b/i, /\bpre-commitment\b/i],
  C: [
    /\bcustody & non-circularity\b/i,
    /\bcustody and non-circularity\b/i,
    /\bgovernance\b/i,
    /\bzeta-bo\b/i,
    /\bmatched_reader_validation\b/i,
    /\brecovery_tail\b/i
  ]
});

const FALLBACK_REQUIRED_PATTERNS = Object.freeze({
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

function canonicalize(value) {
  if (value === undefined) {
    throw new TypeError('UNSERIALIZABLE_COMMITMENT_VALUE: undefined is forbidden in canonical pre-commitment payloads');
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new RangeError('UNSERIALIZABLE_COMMITMENT_VALUE: non-finite number (NaN/Infinity) is forbidden');
    }
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function computeWh1002PrecommitmentDigest(commitmentPayload) {
  const canon = canonicalize(commitmentPayload);
  return crypto.createHash('sha256').update(`${WH1002_PRECOMMIT_DOMAIN}${canon}`, 'utf8').digest('hex');
}

function fallbackAuditSurfaceDefinitions(defs) {
  if (defs === null || defs === undefined) {
    return { audited: true, drift_detected: false, violations: [], blockers: [] };
  }
  if (typeof defs !== 'object' || Array.isArray(defs)) {
    return {
      audited: true,
      drift_detected: true,
      violations: ['INVALID_SURFACE_DEFINITIONS_OBJECT'],
      blockers: ['HELD_CANONICAL_SURFACE_DRIFT']
    };
  }
  const violations = [];
  for (const sym of ['L', 'R', 'J', 'G', 'C']) {
    const entry = defs[sym];
    if (entry === undefined) {
      violations.push(`SURFACE_${sym}_MISSING_DEFINITION`);
      continue;
    }
    const text =
      typeof entry === 'string'
        ? entry
        : `${entry?.name || ''} ${entry?.canonical_name || ''} ${entry?.description || ''} ${entry?.criterion || ''} ${entry?.bound || ''}`;
    const unitText = typeof entry === 'object' && entry !== null ? String(entry.unit || '') : text;
    for (const pat of FALLBACK_DRIFT_PATTERNS[sym]) {
      if (pat.test(text)) violations.push(`SURFACE_${sym}_DRIFT_MATCH:${pat.source}`);
    }
    if (!FALLBACK_REQUIRED_PATTERNS[sym].test(text)) {
      violations.push(`SURFACE_${sym}_MISSING_CANONICAL_SEMANTICS`);
    }
    if ((sym === 'L' || sym === 'J') && !/\bbits?\b/i.test(`${unitText} ${text}`)) {
      violations.push(`SURFACE_${sym}_MISSING_BITS_UNIT`);
    }
  }
  return {
    audited: true,
    drift_detected: violations.length > 0,
    violations,
    blockers: violations.length > 0 ? ['HELD_CANONICAL_SURFACE_DRIFT'] : []
  };
}

function fallbackAuditSameEpisode(binding) {
  if (binding === null || binding === undefined) {
    return { provided: false, valid: true, blockers: [] };
  }
  if (typeof binding !== 'object' || Array.isArray(binding)) {
    return { provided: true, valid: false, blockers: ['HELD_INVALID_SAME_EPISODE_BINDING'] };
  }
  const blockers = [];
  const episodeId = String(binding.episode_id || '').trim();
  const custodyId = String(binding.custody_id || '').trim();
  const frameId = String(binding.comparison_frame_id || '').trim();
  const controlRoute = String(binding.control_route_id || '').trim();
  const protectedRoute = String(binding.protected_route_id || '').trim();
  const controlReturn = String(binding.control_return_id || '').trim();
  const protectedReturn = String(binding.protected_return_id || '').trim();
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
  if (binding.return_pair_observed !== true) {
    blockers.push('HELD_MATCHED_RETURN_NOT_OBSERVED');
  }
  if (proxyKind && FORBIDDEN_PROXY_CLAIMS.has(proxyKind)) {
    blockers.push('HELD_PROXY_SUBSTITUTION_REJECTED');
  }
  return { provided: true, valid: blockers.length === 0, blockers };
}

function fallbackAuditApertureEstimator(audit) {
  if (audit === null || audit === undefined) {
    return { provided: false, valid: true, blockers: [] };
  }
  if (typeof audit !== 'object' || Array.isArray(audit)) {
    return { provided: true, valid: false, blockers: ['HELD_APERTURE_ESTIMATOR_AUDIT_FAILED'] };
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

function fallbackEvaluateGoldenEgg(episode = {}) {
  const isFNN = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  const surfaceAudit = fallbackAuditSurfaceDefinitions(episode.surface_definitions);
  const sameEpisodeAudit = fallbackAuditSameEpisode(episode.same_episode_binding);
  const apertureAudit = fallbackAuditApertureEstimator(episode.aperture_estimator_audit);
  const lValid = isFNN(episode.L) && episode.L <= 0.5;
  const rValid = isFNN(episode.R) && episode.R <= 0.2;
  const jValid = isFNN(episode.J) && episode.J <= 0.1;
  const G = episode.G === true;
  const C = episode.C === true;
  const missingBindingForGC = (G || C) && !sameEpisodeAudit.provided;
  const gValid = G && sameEpisodeAudit.provided && sameEpisodeAudit.valid;
  const cValid = C && sameEpisodeAudit.provided && sameEpisodeAudit.valid;
  const specimenOrigin = String(episode.specimen_origin || 'SYNTHETIC').trim().toUpperCase();
  const custodianId = String(episode.custodian_id || '').trim();
  const generatorId = String(episode.generator_id || '').trim();
  const externalCustodianVerified = episode.external_custodian_verified === true;
  const humanReopeningAuthorized = episode.human_reopening_authorized === true;
  const precommitOk =
    typeof episode.precommitment_sha256 === 'string' && /^[0-9a-f]{64}$/i.test(episode.precommitment_sha256);
  const isDigitalTwin = DIGITAL_TWIN_ORIGINS.has(specimenOrigin);
  const isSynthetic = specimenOrigin !== 'EXTERNAL_EMPIRICAL';
  const isCircular = !custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase();
  const nonCircular = !isSynthetic && !isDigitalTwin && !isCircular && externalCustodianVerified && precommitOk;
  const allFive = !surfaceAudit.drift_detected && lValid && rValid && jValid && gValid && cValid;

  const blockers = [];
  if (surfaceAudit.drift_detected) blockers.push('HELD_CANONICAL_SURFACE_DRIFT');
  if (!apertureAudit.valid) blockers.push('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
  if (!lValid) blockers.push('HELD_SURFACE_L_EXCEEDED');
  if (!rValid) blockers.push('HELD_SURFACE_R_EXCEEDED');
  if (!jValid) blockers.push('HELD_SURFACE_J_EXCEEDED');
  if (!G) blockers.push('HELD_SURFACE_G_UNSATISFIED');
  if (!C) blockers.push('HELD_SURFACE_C_UNSATISFIED');
  if (missingBindingForGC) blockers.push('HELD_MISSING_SAME_EPISODE_BINDING');
  for (const b of sameEpisodeAudit.blockers) blockers.push(b);
  if (isSynthetic) blockers.push('HELD_SYNTHETIC_SPECIMEN_ZERO_EMPIRICAL_CREDIT');
  if (isDigitalTwin) blockers.push('HELD_DIGITAL_TWIN_ZERO_EXTERIORITY_CREDIT');
  if (isCircular) blockers.push('HELD_CIRCULAR_CUSTODIAN_GENERATOR_OVERLAP');
  if (!externalCustodianVerified) blockers.push('HELD_EXTERNAL_CUSTODIAN_UNVERIFIED');
  if (!precommitOk) blockers.push('HELD_MISSING_PRECOMMITMENT_SHA256');
  if (!humanReopeningAuthorized) blockers.push('HELD_ISSUE_1002_HUMAN_REOPENING_RESERVED');

  let disposition = 'HELD_AT_REST';
  if (surfaceAudit.drift_detected) disposition = 'HELD_CANONICAL_SURFACE_DRIFT';
  else if (!apertureAudit.valid) disposition = 'HELD_APERTURE_ESTIMATOR_AUDIT_FAILED';
  else if (!allFive) disposition = 'HELD_E_STAR_SURFACE_FAILURE';
  else if (!nonCircular) disposition = 'HELD_NON_CIRCULARITY_FIREWALL';
  else if (!humanReopeningAuthorized) disposition = 'READY_PENDING_HUMAN_REOPENING_OF_1002';
  else disposition = 'ELIGIBLE_FOR_HUMAN_GOLDEN_EGG_ADJUDICATION';

  return {
    canonical_units: { L: 'bits', R: 'dimensionless_distance', J: 'bits' },
    surface_definition_audit: surfaceAudit,
    same_episode_binding_audit: sameEpisodeAudit,
    aperture_estimator_audit_status: apertureAudit,
    all_five_surfaces_pass: allFive,
    non_circularity_verified: nonCircular,
    eligible_for_human_adjudication: allFive && nonCircular && apertureAudit.valid && humanReopeningAuthorized,
    golden_egg_earned: false,
    western_horizon_empirical_credit: 0,
    zeta_bo_empirical_credit: 0,
    digital_twin_exteriority_credit: 0,
    auto_reopen_issue_1002: false,
    disposition,
    blockers
  };
}

async function loadGoldenEggEvaluator({ allowBuiltInFallback = false, evaluatorModulePath = null } = {}) {
  const candidate = evaluatorModulePath
    ? path.resolve(evaluatorModulePath)
    : path.resolve(
        process.cwd(),
        'app',
        'dome-world',
        'western-horizon',
        'golden-egg-readiness-evaluator.js'
      );
  if (fs.existsSync(candidate)) {
    try {
      const mod = await import(pathToFileURL(candidate).href);
      if (typeof mod.evaluateGoldenEggEpisodeReadiness === 'function') {
        return { fn: mod.evaluateGoldenEggEpisodeReadiness, source: 'PR1867_CANONICAL_EVALUATOR', available: true };
      }
      return { fn: null, source: 'CANONICAL_EVALUATOR_INVALID_EXPORT', available: false };
    } catch {
      return { fn: null, source: 'CANONICAL_EVALUATOR_IMPORT_FAILED', available: false };
    }
  }
  if (allowBuiltInFallback) {
    return { fn: fallbackEvaluateGoldenEgg, source: 'BUILT_IN_E_STAR_FALLBACK_NO_CANONICAL_MODULE', available: true };
  }
  return { fn: null, source: 'CANONICAL_EVALUATOR_MISSING', available: false };
}

export async function verifyWh1002PrecommitmentBundle(bundle = {}, options = {}) {
  const commitment =
    bundle.commitment_payload && typeof bundle.commitment_payload === 'object' && !Array.isArray(bundle.commitment_payload)
      ? bundle.commitment_payload
      : null;
  const declaredSha = String(bundle.precommitment_sha256 || '').trim().toLowerCase();
  const sealedAtRaw = String(bundle.sealed_at_utc ?? commitment?.sealed_at_utc ?? '').trim();
  const executedAtRaw = String(bundle.executed_at_utc || '').trim();
  const sealedAtMs = Date.parse(sealedAtRaw);
  const executedAtMs = Date.parse(executedAtRaw);
  const custodianId = String(bundle.custodian_id ?? commitment?.custodian_id ?? '').trim();
  const generatorId = String(bundle.generator_id ?? commitment?.generator_id ?? '').trim();
  const specimenOrigin = String(bundle.specimen_origin ?? commitment?.specimen_origin ?? 'SYNTHETIC').trim().toUpperCase();
  const externalCustodianVerified = bundle.external_custodian_verified === true;
  const candidateSurfaceDefs = [
    bundle.surface_definitions,
    bundle.episode?.surface_definitions,
    commitment?.surface_definitions
  ].filter((v) => v !== undefined && v !== null);
  const candidateSameEpisodes = [
    bundle.same_episode_binding,
    bundle.episode?.same_episode_binding,
    commitment?.same_episode_binding
  ].filter((v) => v !== undefined && v !== null);
  const surfaceDefinitions = commitment?.surface_definitions ?? candidateSurfaceDefs[0] ?? null;
  const sameEpisodeBinding = commitment?.same_episode_binding ?? candidateSameEpisodes[0] ?? null;

  const blockers = [];
  const pushBlocker = (b) => {
    if (!blockers.includes(b)) blockers.push(b);
  };
  let computedSha = null;
  if (!commitment) {
    pushBlocker('MISSING_COMMITMENT_PAYLOAD');
  } else {
    try {
      computedSha = computeWh1002PrecommitmentDigest(commitment);
      if (!/^[0-9a-f]{64}$/.test(declaredSha) || declaredSha !== computedSha) {
        pushBlocker('HASH_MISMATCH');
      }
    } catch {
      pushBlocker('UNSERIALIZABLE_COMMITMENT_PAYLOAD');
    }

    // C-2: Require security-critical metadata to be bound INSIDE the SHA-256 commitment_payload
    const requiredBoundFields = [
      'sealed_at_utc',
      'custodian_id',
      'generator_id',
      'specimen_origin',
      'surface_definitions',
      'same_episode_binding'
    ];
    for (const field of requiredBoundFields) {
      if (commitment[field] === undefined || commitment[field] === null || commitment[field] === '') {
        pushBlocker('HELD_UNBOUND_PRECOMMITMENT_METADATA');
        break;
      }
    }

    // Reject any outer-field tampering disagreeing with the signed commitment_payload
    const normStr = (v) => String(v ?? '').trim();
    const outerMatches = [
      bundle.sealed_at_utc !== undefined && normStr(bundle.sealed_at_utc) !== normStr(commitment.sealed_at_utc),
      bundle.custodian_id !== undefined && normStr(bundle.custodian_id) !== normStr(commitment.custodian_id),
      bundle.generator_id !== undefined && normStr(bundle.generator_id) !== normStr(commitment.generator_id),
      bundle.specimen_origin !== undefined && normStr(bundle.specimen_origin).toUpperCase() !== normStr(commitment.specimen_origin).toUpperCase()
    ];
    if (outerMatches.some(Boolean)) {
      pushBlocker('HELD_PRECOMMITMENT_FIELD_MISMATCH');
    }

    // Enforce cross-location canonical equality for surface_definitions & same_episode_binding
    try {
      if (candidateSurfaceDefs.length > 1) {
        const ref = canonicalize(candidateSurfaceDefs[0]);
        if (candidateSurfaceDefs.some((d) => canonicalize(d) !== ref)) {
          pushBlocker('HELD_PRECOMMITMENT_FIELD_MISMATCH');
        }
      }
      if (candidateSameEpisodes.length > 1) {
        const ref = canonicalize(candidateSameEpisodes[0]);
        if (candidateSameEpisodes.some((b) => canonicalize(b) !== ref)) {
          pushBlocker('HELD_PRECOMMITMENT_FIELD_MISMATCH');
        }
      }
    } catch {
      pushBlocker('UNSERIALIZABLE_COMMITMENT_PAYLOAD');
    }
  }

  if (!Number.isFinite(sealedAtMs) || !Number.isFinite(executedAtMs)) {
    pushBlocker('INVALID_CHRONOLOGY_TIMESTAMPS');
  } else if (!(sealedAtMs < executedAtMs)) {
    pushBlocker('RETROACTIVE_SEAL_TIMESTAMP');
  }

  if (!custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase()) {
    pushBlocker('CIRCULAR_CUSTODIAN_OVERLAP');
  }
  if (!externalCustodianVerified) {
    pushBlocker('EXTERNAL_CUSTODIAN_UNVERIFIED');
  }
  if (specimenOrigin !== 'EXTERNAL_EMPIRICAL') {
    pushBlocker('SYNTHETIC_ORIGIN_HELD');
  }
  if (DIGITAL_TWIN_ORIGINS.has(specimenOrigin)) {
    pushBlocker('DIGITAL_TWIN_ZERO_EXTERIORITY_CREDIT');
  }

  const canonicalModulePath = options.evaluatorModulePath
    ? path.resolve(options.evaluatorModulePath)
    : path.resolve(
        process.cwd(),
        'app',
        'dome-world',
        'western-horizon',
        'golden-egg-readiness-evaluator.js'
      );
  const canonicalEvaluatorPresent = fs.existsSync(canonicalModulePath);
  const allowFallback =
    options.allowBuiltInFallback !== undefined
      ? Boolean(options.allowBuiltInFallback)
      : (!options.evaluatorModulePath && !canonicalEvaluatorPresent);
  const { fn: evalReadiness, source: evaluatorSource, available: evaluatorAvailable } =
    await loadGoldenEggEvaluator({
      allowBuiltInFallback: allowFallback,
      evaluatorModulePath: options.evaluatorModulePath || null
    });
  const evaluatorCeilingNote =
    evaluatorSource === 'PR1867_CANONICAL_EVALUATOR'
      ? 'Evaluated via PR #1867 canonical golden-egg-readiness-evaluator.js.'
      : !evaluatorAvailable
        ? 'HELD_CANONICAL_EVALUATOR_UNAVAILABLE: requested canonical golden-egg-readiness-evaluator.js could not be loaded and built-in fallback was not permitted.'
        : 'NON_CANONICAL_FALLBACK_EVALUATOR: PR #1867 canonical module is absent on this branch; built-in E* parity fallback verifies pre-commitment syntax/non-circularity only and confers zero PR #1867 evaluator authority.';

  if (!evaluatorAvailable || typeof evalReadiness !== 'function') {
    pushBlocker('HELD_CANONICAL_EVALUATOR_UNAVAILABLE');
    return Object.freeze({
      schema: WH1002_PRECOMMIT_SCHEMA,
      precommitment_verified: false,
      computed_precommitment_sha256: computedSha,
      declared_precommitment_sha256: declaredSha || null,
      chronology_monotonic:
        Number.isFinite(sealedAtMs) && Number.isFinite(executedAtMs) && sealedAtMs < executedAtMs,
      blockers: Object.freeze(blockers),
      canonical_evaluator_present: canonicalEvaluatorPresent,
      evaluator_source: evaluatorSource,
      evaluator_ceiling_note: evaluatorCeilingNote,
      readiness: null,
      golden_egg_earned: false,
      western_horizon_empirical_credit: 0,
      zeta_bo_empirical_credit: 0,
      digital_twin_exteriority_credit: 0,
      auto_reopen_issue_1002: false,
      human_closure_required: true,
      disposition: 'HELD_CANONICAL_EVALUATOR_UNAVAILABLE'
    });
  }

  const readiness = evalReadiness({
    ...(bundle.episode || {}),
    surface_definitions: surfaceDefinitions,
    same_episode_binding: sameEpisodeBinding,
    specimen_origin: specimenOrigin,
    custodian_id: custodianId,
    generator_id: generatorId,
    external_custodian_verified: externalCustodianVerified,
    human_reopening_authorized: bundle.human_reopening_authorized === true,
    precommitment_sha256: blockers.includes('HASH_MISMATCH') ? '' : declaredSha
  });

  for (const extraDefs of candidateSurfaceDefs) {
    const extraAudit = fallbackAuditSurfaceDefinitions(extraDefs);
    if (extraAudit.drift_detected) pushBlocker('HELD_CANONICAL_SURFACE_DRIFT');
  }
  for (const extraBinding of candidateSameEpisodes) {
    const extraEp = fallbackAuditSameEpisode(extraBinding);
    if (extraEp.provided && !extraEp.valid) {
      for (const b of extraEp.blockers) pushBlocker(b);
    }
  }

  if (readiness?.surface_definition_audit?.drift_detected) {
    pushBlocker('HELD_CANONICAL_SURFACE_DRIFT');
  }
  if (readiness?.same_episode_binding_audit?.provided && !readiness?.same_episode_binding_audit?.valid) {
    for (const b of readiness.same_episode_binding_audit.blockers || []) pushBlocker(b);
  }
  if (readiness?.blockers?.includes('HELD_MISSING_SAME_EPISODE_BINDING')) {
    pushBlocker('HELD_MISSING_SAME_EPISODE_BINDING');
  }
  if (readiness?.blockers?.includes('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED')) {
    pushBlocker('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
  }

  const precommitmentValid = blockers.length === 0;
  let disposition = readiness.disposition;
  if (blockers.includes('HELD_CANONICAL_SURFACE_DRIFT')) {
    disposition = 'HELD_CANONICAL_SURFACE_DRIFT';
  } else if (blockers.includes('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED')) {
    disposition = 'HELD_APERTURE_ESTIMATOR_AUDIT_FAILED';
  } else if (!precommitmentValid) {
    disposition = 'HELD_PRECOMMITMENT_VERIFICATION_FAILED';
  }

  return Object.freeze({
    schema: WH1002_PRECOMMIT_SCHEMA,
    precommitment_verified: precommitmentValid,
    computed_precommitment_sha256: computedSha,
    declared_precommitment_sha256: declaredSha || null,
    chronology_monotonic:
      Number.isFinite(sealedAtMs) && Number.isFinite(executedAtMs) && sealedAtMs < executedAtMs,
    blockers: Object.freeze(blockers),
    canonical_evaluator_present: canonicalEvaluatorPresent,
    evaluator_source: evaluatorSource,
    evaluator_ceiling_note: evaluatorCeilingNote,
    readiness,
    golden_egg_earned: false,
    western_horizon_empirical_credit: 0,
    zeta_bo_empirical_credit: 0,
    digital_twin_exteriority_credit: 0,
    auto_reopen_issue_1002: false,
    human_closure_required: true,
    disposition
  });
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]).toLowerCase().endsWith('verify-wh1002-precommitment.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  let inputPath = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--bundle' && args[i + 1]) {
      inputPath = path.resolve(args[i + 1]);
      i += 1;
    }
  }
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error('Usage: node scripts/verify-wh1002-precommitment.mjs --bundle <bundle.json>');
    process.exit(2);
  }
  const bundle = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = await verifyWh1002PrecommitmentBundle(bundle);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.precommitment_verified ? 0 : 1);
}
