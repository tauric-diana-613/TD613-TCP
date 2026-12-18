// Bounded evidence classifier; attributed hints never become observed facts.
const FEATURES = Object.freeze({
  transaction_relation: ['same', 'separate'],
  explicit_time_condition: ['present', 'absent'],
  linkage_evidence: ['present', 'absent'],
});
const QUESTIONS = Object.freeze({
  transaction_relation: 'Do the public records place the two observed effects in the same transaction or in separate transactions?',
  explicit_time_condition: 'Does a public record establish an explicit time condition, rather than simply elapsed time?',
  linkage_evidence: 'Is there independently inspectable evidence linking the two effects?',
});
const MODELS = Object.freeze([
  { id: 'ATOMIC_MODEL', label: 'Single-transaction linked effect', features: { transaction_relation: 'same', explicit_time_condition: 'absent', linkage_evidence: 'present' } },
  { id: 'TIMED_ATOMIC_MODEL', label: 'Time-conditioned single-transaction linked effect', features: { transaction_relation: 'same', explicit_time_condition: 'present', linkage_evidence: 'present' } },
  { id: 'LINKED_SEPARATE_MODEL', label: 'Linked separate transactions', features: { transaction_relation: 'separate', explicit_time_condition: 'absent', linkage_evidence: 'present' } },
  { id: 'TIMED_SEPARATE_MODEL', label: 'Time-conditioned linked separate transactions', features: { transaction_relation: 'separate', explicit_time_condition: 'present', linkage_evidence: 'present' } },
  { id: 'UNLINKED_MODEL', label: 'Separate effects with no established linkage', features: { transaction_relation: 'separate', explicit_time_condition: 'absent', linkage_evidence: 'absent' } },
  { id: 'UNLINKED_TIME_MODEL', label: 'Separate time-conditioned effects with no established linkage', features: { transaction_relation: 'separate', explicit_time_condition: 'present', linkage_evidence: 'absent' } },
]);

export const EXAMPLE_CLUE_INPUT = 'hint: transaction_relation=separate\nhint: explicit_time_condition=present';

export function reconstructLocalClues(input) {
  if (typeof input !== 'string' || input.length > 2048) throw new Error('INVALID_EVIDENCE_FORMAT');
  const rows = input.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (rows.length > 12) throw new Error('EVIDENCE_LIMIT');
  const observations = new Map();
  const hints = new Map();
  for (const row of rows) {
    const match = /^(record|hint): ([a-z_]+)=([a-z]+)$/.exec(row);
    if (!match || !Object.hasOwn(FEATURES, match[2]) || !FEATURES[match[2]].includes(match[3])) {
      throw new Error('INVALID_EVIDENCE_FORMAT');
    }
    const [, type, feature, value] = match;
    const target = type === 'record' ? observations : hints;
    if (target.has(feature) && target.get(feature) !== value) throw new Error('CONTRADICTORY_INPUT');
    target.set(feature, value);
  }
  const survivors = MODELS.filter(m => [...observations].every(([feature, value]) => m.features[feature] === value));
  const candidates = survivors.map(m => ({
    model: m.id, explanation: m.label,
    matching_attributed_hints: [...hints].filter(([feature, value]) => m.features[feature] === value).length,
  })).sort((a, b) => b.matching_attributed_hints - a.matching_attributed_hints || a.model.localeCompare(b.model));
  const next = Object.keys(FEATURES).filter(k => !observations.has(k)).map(feature => {
    const counts = FEATURES[feature].map(v => survivors.filter(m => m.features[feature] === v).length);
    return { feature, question: QUESTIONS[feature], largest_remaining_partition: Math.max(...counts), partitions: Object.fromEntries(FEATURES[feature].map((v,i) => [v,counts[i]])) };
  }).filter(r => r.largest_remaining_partition < survivors.length)
    .sort((a,b) => a.largest_remaining_partition - b.largest_remaining_partition || a.feature.localeCompare(b.feature));
  return {
    status: survivors.length === 0 ? 'MODEL_CONFLICT' : survivors.length === 1 ? 'UNIQUE_WITHIN_DECLARED_MODELS' : 'UNDERDETERMINED',
    candidates, eliminated_count: MODELS.length - survivors.length,
    attributed_hints: Object.fromEntries(hints), operator_attested_observations: Object.fromEntries(observations),
    next_clue: next[0] || null, remaining_clues: next.slice(1),
    external_evidence_verified: false, models_exhaustive: false,
    interpretation: 'Hints rank models only. Operator-entered observations constrain this finite instructional model; they do not establish a real-world causal conclusion.',
  };
}
