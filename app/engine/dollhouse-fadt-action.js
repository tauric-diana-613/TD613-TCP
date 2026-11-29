import { evaluateFadtDiscrepancyIdentity } from './dollhouse-fadt-reparative-assistance.js';

function invalid() {
  return {
    disposition: 'INVALID_ACTION_INPUT',
    occurrence: 'INVALID',
    permits_action: false,
    recommendation: 'SUPPLY_TYPED_ACTION_CONDITION_AND_OBSERVATIONS'
  };
}

export function evaluateDollhouseFadtAction(input) {
  const spec = input.action_evaluation;
  const rows = input.fiberRows ?? input.fiber_rows;
  if (!spec || typeof spec.action !== 'string' || !spec.action.trim()
    || !Array.isArray(rows) || rows.length === 0
    || rows.some(row => typeof row?.condition !== 'string' || !row.condition.trim()
      || !Array.isArray(row.support) || row.support.some(action => typeof action !== 'string' || !action.trim()))
    || new Set(rows.map(row => row.condition)).size !== rows.length
    || (spec.condition !== undefined && !rows.some(row => row.condition === spec.condition))
    || (input.attempts_unconditioned_action !== undefined && typeof input.attempts_unconditioned_action !== 'boolean')) {
    return invalid();
  }
  const observations = spec.observations === undefined ? [] : spec.observations;
  if (!Array.isArray(observations) || observations.some(o => !o || typeof o.actor !== 'string' || !o.actor.trim()
    || !['ASSERTED', 'ATTEMPTED', 'WITNESSED', 'GRANTED'].includes(o.kind) || typeof o.occurred !== 'boolean'
    || (o.kind === 'WITNESSED' && (typeof o.evidence_id !== 'string' || !o.evidence_id.trim())))) {
    return invalid();
  }

  const action = spec.action.trim();
  const discrepancy = evaluateFadtDiscrepancyIdentity([action], rows);
  const conditioned = rows.find(row => row.condition === spec.condition);
  const applied = conditioned ? evaluateFadtDiscrepancyIdentity([action], [conditioned]) : discrepancy;
  const permitsAction = applied.intersection_support.includes(action);
  let disposition = 'PERMITTED';
  if (!permitsAction) {
    if (discrepancy.unlawful_widening || conditioned) disposition = 'REJECTED';
    else disposition = 'CONDITION_REQUIRED';
  }
  const kinds = ['ASSERTED', 'ATTEMPTED', 'WITNESSED', 'GRANTED'];
  const event_occurrences = Object.fromEntries(kinds.map(kind => {
    const values = new Set(observations.filter(o => o.kind === kind).map(o => o.occurred));
    const state = values.size > 1 ? 'DISPUTED' : values.size === 0 ? 'UNKNOWN'
      : values.has(true) ? 'REPORTED' : 'DENIED';
    return [kind, state];
  }));
  const observed = new Set(Object.values(event_occurrences).filter(value => value !== 'UNKNOWN'));
  const occurrence = observed.has('DISPUTED') ? 'DISPUTED' : observed.size > 1 ? 'DISTINCT_EVENTS'
    : observed.values().next().value ?? 'UNKNOWN';

  return {
    action,
    condition: spec.condition ?? null,
    disposition,
    permits_action: permitsAction,
    occurrence,
    event_occurrences,
    observations: structuredClone(observations),
    discrepancy,
    recommendation: applied.recommendation
  };
}

export function fadtActionFinding(action, jurisdiction) {
  const supported = action.permits_action && action.occurrence !== 'DISPUTED';
  const status = action.occurrence === 'DISPUTED' ? 'ACTION_OCCURRENCE_DISPUTED' : action.disposition;
  return {
    verdict: supported ? 'SUPPORTED' : 'HELD',
    status,
    infractions: supported ? [] : [status],
    concern: supported ? null : action.recommendation,
    action_evaluation: action,
    jurisdiction
  };
}
