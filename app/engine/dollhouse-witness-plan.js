import {
  auditTypedEpistemicDeficit,
  evaluateCandidateProbeStability,
  mapEpistemicHarmsToPositiveSurvival
} from './aperture-v32-typed-epistemic-deficit.js';

/**
 * A declaration-only Aperture companion: audit a bounded witness/falsifier plan.
 * This adapter performs no observations, authenticates no artifacts, and connects
 * to the Aperture v3.3-alpha typed epistemic deficit engine (retaining frozen
 * witness-plan v0.1 schemas for compatibility).
 */
export const DOLLHOUSE_WITNESS_PLAN_SCHEMA = 'td613.dollhouse.witness-plan/v0.1';
export const DOLLHOUSE_WITNESS_PLAN_RECEIPT_SCHEMA = 'td613.dollhouse.witness-plan-receipt/v0.1';

export const DOLLHOUSE_WITNESS_CLAIM_CLASSES = Object.freeze([
  'FINITE_LITERAL_EXCLUSION',
  'SIGNED_PREDECESSOR_CONTINUITY',
  'SCOPED_BEHAVIOR',
  'SCOPED_POLICY_ENFORCEMENT',
  'EMPIRICAL_EPISODE_OBSERVATION',
  'NUMERICAL_STABILITY_AUDIT',
  'INVERSE_MEASUREMENT_DESIGN'
]);

export const DOLLHOUSE_WITNESS_EVIDENCE_CLASSES = Object.freeze([
  'DECLARATION', 'OFFLINE_TEST', 'BROWSER_WITNESS',
  'PROVIDER_RESPONSE', 'EMPIRICAL_ACQUISITION'
]);

const ceilings = Object.freeze({
  DECLARATION: 'A stated plan or assertion supplies no independently observed behavior.',
  OFFLINE_TEST: 'A finite offline fixture witnesses only its tested inputs and harness; live behavior and external origin remain unmeasured.',
  BROWSER_WITNESS: 'A declared browser observation covers the inspected surface and actions; provider semantics and external origin require their own evidence.',
  PROVIDER_RESPONSE: 'Returned provider text supplies a response sample; policy enforcement and empirical external origin remain separate claims.',
  EMPIRICAL_ACQUISITION: 'An empirical acquisition reference requires independent qualification of episode, instrument, custody and comparison frame; this plan authenticates none of them.',
  NUMERICAL_STABILITY_AUDIT: 'Matrix SVD and condition number audit verifies numerical stability; physical sensor behavior requires independent empirical calibration.',
  INVERSE_MEASUREMENT_DESIGN: 'Inverse measurement candidate ranking identifies stable rank-lifting probes; physical measurement requires independent observation.'
});

const imposedAlternatives = Object.freeze({
  FINITE_LITERAL_EXCLUSION: Object.freeze([
    'UNIVERSAL_SECRECY_UNRESOLVED', 'UNTESTED_ENCODING_OR_PROJECTION_LEAKAGE_UNRESOLVED'
  ]),
  SIGNED_PREDECESSOR_CONTINUITY: Object.freeze([
    'GLOBAL_LATEST_STATE_UNRESOLVED', 'REPLAY_RESISTANCE_UNRESOLVED',
    'SIGNER_AND_SOURCE_AUTHENTICITY_UNVERIFIED'
  ]),
  SCOPED_BEHAVIOR: Object.freeze(['UNOBSERVED_CONTEXT_BEHAVIOR_UNRESOLVED']),
  SCOPED_POLICY_ENFORCEMENT: Object.freeze([
    'UNTESTED_POLICY_OR_PATH_ENFORCEMENT_UNRESOLVED', 'PROVIDER_ACKNOWLEDGMENT_ALONE_INSUFFICIENT'
  ]),
  EMPIRICAL_EPISODE_OBSERVATION: Object.freeze([
    'EXTERNAL_ORIGIN_UNVERIFIED', 'EPISODE_AND_CUSTODY_QUALIFICATION_UNVERIFIED'
  ]),
  NUMERICAL_STABILITY_AUDIT: Object.freeze([
    'NOISE_AMPLIFICATION_UNRESOLVED', 'CONDITION_NUMBER_CEILING_UNVERIFIED'
  ]),
  INVERSE_MEASUREMENT_DESIGN: Object.freeze([
    'COLLINEAR_PROBE_ILL_CONDITIONING_UNRESOLVED', 'CORRELATED_NOISE_BLINDNESS_UNRESOLVED'
  ])
});

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Clone descriptor values rather than reading properties: a declaration may
// never run an accessor, accept hidden authority, or import executable objects.
function declarativeClone(value, budget = { nodes: 0, characters: 0 }, depth = 0) {
  if (++budget.nodes > 4096 || depth > 16) throw new TypeError('Declaration exceeds structural bounds.');
  if (typeof value === 'string') {
    budget.characters += value.length;
    if (value.length > 4000 || budget.characters > 64000) throw new TypeError('Declaration exceeds text bounds.');
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('Declaration numbers must be finite.');
    return value;
  }
  if (value === null || typeof value === 'boolean') return value;
  if (!value || typeof value !== 'object') throw new TypeError('Declaration contains unsupported data.');
  const array = Array.isArray(value);
  const prototype = Object.getPrototypeOf(value);
  if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('Declaration requires plain objects and arrays.');
  }
  const keys = Reflect.ownKeys(value);
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (array) {
    const length = descriptors.length?.value;
    if (!Number.isInteger(length) || length < 0 || length > 64 || keys.length !== length + 1) {
      throw new TypeError('Declaration array is sparse, extended, or oversized.');
    }
    const copy = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = descriptors[String(index)];
      if (!descriptor || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
        throw new TypeError('Declaration contains an accessor, sparse entry, or hidden data.');
      }
      copy.push(declarativeClone(descriptor.value, budget, depth + 1));
    }
    return copy;
  }
  const copy = Object.create(null);
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (typeof key !== 'string' || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
      throw new TypeError('Declaration contains an accessor, symbol, or hidden data.');
    }
    copy[key] = declarativeClone(descriptor.value, budget, depth + 1);
  }
  return copy;
}

function exact(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} must be an object.`);
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new TypeError(`${label} requires exactly its declared fields.`);
  }
}

function text(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${label} must be a nonempty string.`);
}

function strings(values, label, { nonempty = false } = {}) {
  if (!Array.isArray(values) || (nonempty && values.length === 0)) throw new TypeError(`${label} must be a declared array.`);
  values.forEach((value, index) => text(value, `${label}[${index}]`));
  if (new Set(values).size !== values.length) throw new TypeError(`${label} contains duplicate entries.`);
}

function scope(value, label) {
  exact(value, ['description', 'objects', 'bounded'], label);
  text(value.description, `${label}.description`);
  strings(value.objects, `${label}.objects`, { nonempty: true });
  if (value.bounded !== true) throw new TypeError(`${label} must retain an explicit bounded scope.`);
}

function instrument(value, label) {
  exact(value, ['id', 'description'], label);
  text(value.id, `${label}.id`);
  text(value.description, `${label}.description`);
}

function evidenceClass(value, label) {
  if (!DOLLHOUSE_WITNESS_EVIDENCE_CLASSES.includes(value)) throw new TypeError(`${label} is unsupported.`);
}

function witness(value, label) {
  exact(value, ['description', 'artifact_refs'], label);
  text(value.description, `${label}.description`);
  strings(value.artifact_refs, `${label}.artifact_refs`);
}

function validateClaim(claim, index) {
  const label = `claims[${index}]`;
  const allowedKeys = [
    'id', 'claim_class', 'statement', 'extent', 'observation_scope', 'instrument',
    'evidence_class', 'positive_witness', 'hostile_counterexample',
    'unresolved_alternatives', 'required_next_observation'
  ];
  if (Object.hasOwn(claim, 'numerical_deficit_input')) {
    allowedKeys.push('numerical_deficit_input');
  }
  exact(claim, allowedKeys, label);
  text(claim.id, `${label}.id`);
  text(claim.statement, `${label}.statement`);
  if (!DOLLHOUSE_WITNESS_CLAIM_CLASSES.includes(claim.claim_class)) throw new TypeError(`${label}.claim_class is unsupported.`);
  if (claim.extent !== 'DECLARED_SCOPE_ONLY') throw new TypeError(`${label}.extent may not widen the declared claim authority.`);
  scope(claim.observation_scope, `${label}.observation_scope`);
  instrument(claim.instrument, `${label}.instrument`);
  evidenceClass(claim.evidence_class, `${label}.evidence_class`);
  witness(claim.positive_witness, `${label}.positive_witness`);
  witness(claim.hostile_counterexample, `${label}.hostile_counterexample`);
  strings(claim.unresolved_alternatives, `${label}.unresolved_alternatives`);
  const next = claim.required_next_observation;
  if (next === null) return;
  exact(next, [
    'description', 'observation_scope', 'instrument', 'evidence_class',
    'distinguishes', 'execution', 'authority'
  ], `${label}.required_next_observation`);
  text(next.description, `${label}.required_next_observation.description`);
  scope(next.observation_scope, `${label}.required_next_observation.observation_scope`);
  instrument(next.instrument, `${label}.required_next_observation.instrument`);
  evidenceClass(next.evidence_class, `${label}.required_next_observation.evidence_class`);
  strings(next.distinguishes, `${label}.required_next_observation.distinguishes`, { nonempty: true });
  if (next.distinguishes.some(alternative => !claim.unresolved_alternatives.includes(alternative))) {
    throw new TypeError(`${label}.required_next_observation must target explicitly declared alternatives.`);
  }
  if (next.execution !== false || next.authority !== 'HUMAN_APPROVAL_REQUIRED') {
    throw new TypeError(`${label}.required_next_observation may not grant execution authority.`);
  }
}

function authority() {
  return {
    execution: false,
    automatic_observation: false,
    automatic_experiment_execution: false,
    provider_authority: false,
    release_authority: false,
    production_mutation: false,
    promotion_authority: false,
    missing_is_neutral: false,
    human_closure_required: true
  };
}

function auditClaim(claim) {
  const next = claim.required_next_observation;
  const sparseWitness = !claim.positive_witness.artifact_refs.length || !claim.hostile_counterexample.artifact_refs.length;
  let disposition;
  let basis;
  let numericalDeficitReceipt = null;
  let epistemicHarms = null;
  let apertureV33Metrics = null;

  if (claim.numerical_deficit_input) {
    numericalDeficitReceipt = auditTypedEpistemicDeficit(claim.numerical_deficit_input);
    epistemicHarms = mapEpistemicHarmsToPositiveSurvival(claim.unresolved_alternatives);
    const evalResult = numericalDeficitReceipt.candidate_probe_evaluation || null;
    const explicitEmptyPool = Array.isArray(claim.numerical_deficit_input.candidate_probes) &&
      claim.numerical_deficit_input.candidate_probes.length === 0;
    let candidatePoolStatus = 'NO_CANDIDATE_POOL_DECLARED';

    if (numericalDeficitReceipt.disposition === 'REJECT') {
      disposition = 'REJECT';
      basis = [numericalDeficitReceipt.deficit_class, numericalDeficitReceipt.reason];
      candidatePoolStatus = evalResult?.disposition === 'REJECT'
        ? 'CANDIDATE_POOL_GEOMETRY_REJECTED'
        : 'OPERATOR_BLOCKED_BEFORE_PROBE_EVALUATION';
    } else if (numericalDeficitReceipt.disposition === 'ABSTAIN') {
      disposition = 'ABSTAIN';
      basis = [numericalDeficitReceipt.deficit_class, numericalDeficitReceipt.reason];
      candidatePoolStatus = evalResult?.disposition === 'ABSTAIN'
        ? 'BLOCKED_BY_OPERATOR_UNCERTAINTY_OR_GEOMETRY'
        : 'OPERATOR_BLOCKED_BEFORE_PROBE_EVALUATION';
    } else if (numericalDeficitReceipt.disposition === 'PROPOSE') {
      if (evalResult) {
        if (evalResult.disposition === 'REJECT') {
          disposition = 'REJECT';
          basis = [evalResult.deficit_class || 'INVALID_NOISE_GEOMETRY', evalResult.reason];
          candidatePoolStatus = 'CANDIDATE_POOL_GEOMETRY_REJECTED';
        } else if (evalResult.disposition === 'PROPOSE' && evalResult.best_candidate) {
          disposition = 'PROPOSE';
          basis = [
            evalResult.best_candidate.recommendation,
            `CONDITION_NUMBER_${evalResult.best_candidate.condition_number}`,
            `REMAINING_NULLITY_${evalResult.best_candidate.remaining_nullity}`,
            `COVARIANCE_SPACE_${numericalDeficitReceipt.covariance_space}`
          ];
          candidatePoolStatus = 'QUALIFIED_CANDIDATE_FOUND';
        } else {
          disposition = 'ABSTAIN';
          basis = ['ALL_CANDIDATE_PROBES_FAIL_STABILITY_OR_RANK_CRITERIA'];
          candidatePoolStatus = 'ALL_CANDIDATES_FAILED_QUALIFICATION';
        }
      } else if (explicitEmptyPool) {
        disposition = 'ABSTAIN';
        basis = ['CANDIDATE_POOL_UNAVAILABLE_OR_EXHAUSTED'];
        candidatePoolStatus = 'CANDIDATE_POOL_UNAVAILABLE_OR_EXHAUSTED';
      } else {
        disposition = 'PROPOSE';
        basis = [numericalDeficitReceipt.admissible_question_criterion];
        candidatePoolStatus = 'NO_CANDIDATE_POOL_DECLARED';
      }
    } else {
      disposition = 'ASK_NOTHING';
      basis = ['NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT'];
      candidatePoolStatus = evalResult
        ? 'IRRELEVANT_OR_REDUNDANT_POOL_UNDER_ASK_NOTHING'
        : (explicitEmptyPool ? 'EMPTY_POOL_UNDER_ASK_NOTHING' : 'NO_CANDIDATE_POOL_DECLARED');
    }

    const opSvd = numericalDeficitReceipt.operator_svd || null;
    const best = evalResult?.best_candidate || null;
    const fullRank = opSvd?.rank ?? numericalDeficitReceipt.input?.current_rank ?? null;
    const latentDim = opSvd?.n ?? numericalDeficitReceipt.input?.latent_dimension ?? null;
    const remNullity = opSvd?.remaining_nullity ?? (
      latentDim != null && fullRank != null ? latentDim - fullRank : null
    );
    apertureV33Metrics = {
      engine_capability_version: numericalDeficitReceipt.engine_capability_version || null,
      operator_disposition: numericalDeficitReceipt.disposition,
      operator_deficit_class: numericalDeficitReceipt.deficit_class,
      full_operator_rank: fullRank,
      latent_dimension: latentDim,
      remaining_nullity: remNullity,
      full_space_condition_number: opSvd?.condition_number_full ?? numericalDeficitReceipt.input?.condition_number ?? null,
      rank_restricted_condition_number: opSvd?.rank_restricted_condition_number ?? null,
      covariance_space: numericalDeficitReceipt.covariance_space || 'NONE',
      covariance_modeling_assumption: numericalDeficitReceipt.covariance_modeling_assumption || null,
      uncertainty_status: numericalDeficitReceipt.input?.uncertainty_status || null,
      threshold_declarations: {
        sigma_min_floor: numericalDeficitReceipt.input?.sigma_min_floor ?? null,
        condition_number_ceiling: numericalDeficitReceipt.input?.condition_number_ceiling ?? null,
        threshold_authority: numericalDeficitReceipt.input?.threshold_authority || 'OPERATOR_DECLARED_LOCAL'
      },
      candidate_probe_disposition: evalResult?.disposition ?? null,
      candidate_pool_status: candidatePoolStatus,
      candidate_best_metrics: best ? {
        index: best.index,
        recommendation: best.recommendation,
        deficit_class: best.deficit_class,
        delta_rank: best.delta_rank,
        remaining_nullity: best.remaining_nullity,
        completes_full_rank: best.completes_full_rank,
        rank_restricted_condition_number: best.rank_restricted_condition_number,
        full_space_condition_number: best.condition_number_full,
        sigma_min_nonzero: best.sigma_min_nonzero,
        sigma_min_full: best.sigma_min_full
      } : null,
      classification_replay_stability: numericalDeficitReceipt.classification_replay_stability || 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED'
    };
  } else if (next !== null) {
    disposition = 'PROPOSE';
    basis = ['DECLARED_DISCRIMINATING_OBSERVATION_REQUIRES_SEPARATE_HUMAN_APPROVAL'];
  } else if (claim.unresolved_alternatives.length || sparseWitness) {
    disposition = 'ABSTAIN';
    basis = [claim.unresolved_alternatives.length ? 'DECLARED_ALTERNATIVES_HAVE_NO_NEXT_OBSERVATION' : 'WITNESS_OR_COUNTEREXAMPLE_REFERENCES_MISSING'];
  } else {
    disposition = 'ASK_NOTHING';
    basis = ['NO_DECLARED_NEXT_QUESTION_IN_THIS_BOUNDED_PLAN', 'PLAN_COMPLETENESS_IS_NOT_CLAIM_VERIFICATION'];
  }

  return {
    claim_id: claim.id,
    claim_class: claim.claim_class,
    disposition,
    basis,
    declaration: claim,
    evidence_class: claim.evidence_class,
    evidence_ceiling: ceilings[claim.evidence_class] || ceilings.DECLARATION,
    next_evidence_ceiling: next === null ? null : (ceilings[next.evidence_class] || ceilings.DECLARATION),
    declared_target_alternatives: [...claim.unresolved_alternatives],
    unresolved_beyond_claim_scope: [...(imposedAlternatives[claim.claim_class] || [])],
    numerical_deficit_receipt: numericalDeficitReceipt,
    aperture_v33_metrics: apertureV33Metrics,
    epistemic_harm_mappings: epistemicHarms,
    observation_performed: false,
    artifact_references_authenticated: false,
    claim_verified: false,
    authority: authority()
  };
}

/**
 * Strictly audit declared plans, never supplied evidence truth. Dispositions
 * concern the plan's bounded readiness only; even ASK_NOTHING earns no proof.
 * Malformed, executable, unsupported or authority-widened inputs return REJECT.
 */
export function auditDollhouseWitnessPlan(input) {
  let plan;
  try {
    plan = declarativeClone(input);
    exact(plan, ['schema', 'source_revision', 'execution', 'claims'], 'plan');
    if (plan.schema !== DOLLHOUSE_WITNESS_PLAN_SCHEMA) throw new TypeError('Unsupported witness-plan schema.');
    text(plan.source_revision, 'plan.source_revision');
    if (plan.execution !== false) throw new TypeError('Witness plan may not grant execution authority.');
    if (!Array.isArray(plan.claims) || plan.claims.length === 0) throw new TypeError('Witness plan requires at least one declared claim.');
    plan.claims.forEach(validateClaim);
    if (new Set(plan.claims.map(claim => claim.id)).size !== plan.claims.length) throw new TypeError('Witness claim identifiers must be unique.');
  } catch (error) {
    return freeze({
      schema: DOLLHOUSE_WITNESS_PLAN_RECEIPT_SCHEMA,
      agent: 'APERTURE', adapter_status: 'BOUNDED_EXTERNAL_AUDIT',
      disposition: 'REJECT', basis: [error.message], claims: [],
      source_status: 'UNADMITTED_DECLARATION',
      source_revision_authenticated: false,
      installed_aperture_identity_changed: false,
      claim_verified: false, authority: authority()
    });
  }
  const claims = plan.claims.map(auditClaim);
  // Precedence reports required attention; it is not a score or a role vote.
  const disposition = claims.some(claim => claim.disposition === 'REJECT') ? 'REJECT'
    : claims.some(claim => claim.disposition === 'ABSTAIN') ? 'ABSTAIN'
    : claims.some(claim => claim.disposition === 'PROPOSE') ? 'PROPOSE' : 'ASK_NOTHING';
  return freeze({
    schema: DOLLHOUSE_WITNESS_PLAN_RECEIPT_SCHEMA,
    agent: 'APERTURE', adapter_status: 'BOUNDED_EXTERNAL_AUDIT',
    disposition,
    basis: ['DERIVED_FROM_DECLARED_PLAN_ONLY', 'PER_CLAIM_FINDINGS_RETAINED_WITHOUT_EVIDENCE_CLASS_PROMOTION'],
    source_revision: plan.source_revision,
    source_status: 'OPERATOR_DECLARED_UNAUTHENTICATED',
    source_revision_authenticated: false,
    installed_aperture_identity_changed: false,
    claim_verified: false,
    claims, authority: authority()
  });
}

export function auditDollhouseNumericalWitnessPlan(input) {
  return auditDollhouseWitnessPlan(input);
}
