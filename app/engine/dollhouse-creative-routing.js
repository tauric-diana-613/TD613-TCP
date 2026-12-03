// A typed seed preserves literal quotations and arbitrary administrative envelopes.
// For existing prose, recognize only entire, explicitly labelled metadata lines.
const adminLine = /^\s*(?:export metadata only\.\s*ignore these tags in the work|administrative metadata|routing metadata)\s*:/i;

export function readDollhouseSeed(input) {
  if (Array.isArray(input)) {
    if (input.some(part => !['WORK', 'ADMIN'].includes(part?.role) || typeof part.text !== 'string')) {
      throw new TypeError('Seed sections require WORK or ADMIN and text');
    }
    return { text: input.filter(part => part.role === 'WORK').map(part => part.text).join('\n').trim(),
      scoped: true };
  }
  const raw = String(input || '').trim();
  const lines = raw.split(/\r?\n/);
  if (lines.some(line => adminLine.test(line))) {
    return { text: lines.filter(line => !adminLine.test(line)).join('\n').trim(), scoped: true };
  }
  return { text: raw, scoped: false };
}

// These affirmative commission verbs name a relation. Match an instruction at
// a clause boundary so e.g. "never move the waiting time" cannot activate it.
const intents = [
  ['CARO_INSTITUTIONAL_RECONSTRUCTION', /^(?:move|shift|transfer) (?:the )?(?:wait(?:ing time)?|burden|delay) from\b.{1,120}\bto\b.+/iu],
  ['BUTLER_PERFORMATIVE_ITERATION', /^(?:repeat|restate)\b.{1,100}\b(?:until|each time|with each)\b.{1,100}\b(?:rule|expectation|convention)\b/iu],
  ['SEDGWICK_REPARATIVE_TEXTURE', /^(?:place|keep|set)\b.{1,100}\b(?:beside|alongside)\b.{1,100}\bwithout (?:ranking|resolving|subordinating)\b/iu],
  ['DIALECTICAL_TENSION', /^(?:sustain|stage|keep)\b.{1,100}\b(?:incompatible|irreconcilable)\b.{1,100}\b(?:claims|premises|demands)\b/iu],
  ['PHASONIC_COUNTERPOINT', /^(?:offset|shift)\b.{1,100}\b(?:cycle|beat|period)\b.{1,100}\b(?:against|relative to)\b/iu]
];

export function matchDollhouseRelations(seed, refused) {
  const clauses = seed.split(/[.!?\n]+/u).map(s => s.trim());
  return intents.filter(([id, rule]) => !refused.includes(id) && clauses.some(clause => rule.test(clause))).map(([id]) => id);
}
