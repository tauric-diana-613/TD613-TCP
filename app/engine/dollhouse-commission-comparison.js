import { isDeepStrictEqual } from 'node:util';

function meaning(receipt) {
  const score = receipt.primary_materialization;
  const record = receipt.commission_record;
  return {
    propositions: receipt.candidates?.map(candidate => [candidate.id, candidate.formal_proposition]),
    roles: receipt.historical_references?.map(source => ({
      reference_id: source.reference_id, byte_id: source.sha256, role: source.classification,
      purpose: source.purpose ?? source.summary, assigned_by: source.assigned_by, relation_id: source.id
    })),
    formal_architecture: score?.formal_architecture,
    directives: score?.operative_verbs,
    execution: record?.execution?.operations,
    delivered_edition: record?.edition ?? record?.delivered_edition,
    witnessed_effects: record?.effects ?? record?.witnessed_effects,
    refractive_consequence: receipt.refractive_variant?.formal_consequence,
    dispositions: {
      status: record?.status,
      decisions: record?.decisions,
      blockers: record?.blockers,
      ruling: record?.ruling,
      overall: receipt.overall_decision ?? receipt.scientific_companion_audit?.overall_decision,
      nested_holds: receipt.nested_extension_holds ?? receipt.scientific_companion_audit?.nested_extension_holds
    }
  };
}

// Independent of Historical Outcome Replay, which retains its archived projection.
export function compareDollhouseCommissionMeaning(before, after) {
  const previous = meaning(before);
  const current = meaning(after);
  return {
    name: 'Commission Meaning and Disposition Comparison',
    changes: Object.keys(previous).filter(key => !isDeepStrictEqual(previous[key], current[key]))
      .map(field => ({ field, before: previous[field] ?? null, after: current[field] ?? null }))
  };
}
