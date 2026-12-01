import { isDeepStrictEqual } from 'node:util';

function meaning(receipt) {
  const score = receipt.primary_materialization;
  const record = receipt.commission_record;
  return {
    propositions: receipt.candidates?.map(candidate => [candidate.id, candidate.formal_proposition]),
    structural_mechanisms: receipt.candidates?.map(c => c.structural_mechanisms),
    governing_instruments: receipt.candidates?.map(c => c.governing_instrument),
    medium_consequences: receipt.candidates?.map(c => c.medium_consequence),
    selection: receipt.instrument_selection,
    selected_instruments: receipt.selected_instruments,
    selection_credit: record?.selection,
    operation_study: receipt.operation_study,
    proposal_origins: receipt.candidates?.map(c => c.proposal_origin),
    invariants: receipt.comparative_analysis?.shared_invariants,
    mutation: receipt.refractive_variant && {
      parameter: receipt.refractive_variant.mutated_parameter,
      description: receipt.refractive_variant.mutation_description,
      difference: receipt.refractive_variant.material_difference,
      instruction: receipt.refractive_variant.instruction_trace,
      instrument: receipt.refractive_variant.governing_instrument
    },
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
    scope: Object.keys(previous),
    equivalence: 'WITHIN_RECORDED_COORDINATES_ONLY',
    changes: Object.keys(previous).filter(key => !isDeepStrictEqual(previous[key], current[key]))
      .map(field => ({ field, before: previous[field] ?? null, after: current[field] ?? null }))
  };
}
