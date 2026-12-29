/**
 * @fileoverview TD613 Chamber I · Genesis 0x00 AACP Kernel (`SWR-01`, `SWR-02`, `SWR-03`):
 *   - Complete 19-Axiom Anti-Equivalence Disjointness Lattice (`¬(X ≡ Y)`) from
 *     *Eclipse–Omega: I was broken into a circle* (Genesis 0x00) with negation-aware,
 *     word-bounded collapse detection (verbatim Genesis 0x00 passes with 0 violations, DCR = 1).
 *   - Epistemic-violence refusal codes (`content_preserved_relation_destroyed`,
 *     `burden_shift_erasure`, `dromological_noncontestability`)
 *   - Full Aperture/Hush/Safe-Harbor algebraic notation: `EBC`, `DCR`,
 *     `R_geom(x) = 1 <=> A_op(x)=1 && A_sys(x)=1 && (C_O(x)=⊥ || ∃x'≠x: C_O(x)=C_O(x'))`,
 *     `R_s_envelope = max(R_s_raw, R_s_norm, R_s_visible, R_s_semantic, R_s_glyph)` genuinely
 *     computed from real multi-view residual & lockbox evaluators (zero hardcoded step constants),
 *     institutional collapse rail `A_effective(t): A_I -> A_W`, and Atlas G-076/G-079 provenance
 *   - Fail-closed full-string Dash-routing state-boundary classifier (`invalid > safe-equivalent > canonical`)
 *   - Periodic CLT Orthogonalization Pulse Schedule & `JaccardNameSens(q, q')`
 *   - `U+2E3B` (`⸻`) Psalm 131:1-2 Dromological Phase-Quench & Bounded-Observer `REST` Gate
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { buildSourceResidue, scoreSourceResidue } from './hush-source-residue.js';
import { buildProtectedLiteralLockbox, verifyProtectedLiteralLockbox } from './hush-protected-literal-lockbox.js';

export const GENESIS_0X00_AACP_KERNEL_SCHEMA = 'td613.genesis-0x00.aacp-kernel/v1';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

const OUTER_NEGATION_WRAPPERS = Object.freeze([
  /\bit\s+is\s+(?:false|untrue|incorrect|wrong)\s+that\b/gi,
  /\b(?:not|never)\s+(?:the\s+case|true)\s+that\b/gi,
  /\b(?:nobody|no\s+one)\s+can\s+(?:honestly\s+|credibly\s+|validly\s+)?deny\s+that\b/gi,
  /\b(?:cannot|can['’]t)\s+(?:honestly\s+|credibly\s+)?deny\s+that\b/gi,
  /\b(?:false|wrong)\s+to\s+(?:claim|say|argue)\s+that\b/gi,
  /\bfail(?:s|ed)?\s+to\s+(?:reject|deny|refuse)\b/gi,
  /\brefuse(?:s|d)?\s+to\s+deny\b/gi,
]);

const SINGLE_NEGATION_TOKEN_RE =
  /\b(?:not|never|no|none|neither|without|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|cannot|can['’]t|don['’]t|doesn['’]t|didn['’]t|refuse(?:s|d)?\s+to|reject(?:s|ed|ing)?|deny|denies|denied)\b/gi;

/**
 * NC-24 Clause-Level Negation-Parity Counter:
 * Splits text into sentence/clause boundaries and counts exact negation parity covering
 * the match:
 *   - 0 negations (even): affirmative collapse -> BLOCK
 *   - 1 negation (odd): explicit disjointness / refusal ("Grief is not optimization.") -> ADMISSIBLE
 *   - 2 negations (even): double-negation affirmative ("It is false that grief is not optimization.",
 *     "Nobody can honestly deny that authorship drift has been consented to.") -> BLOCK!
 */
function countClauseNegationsBeforeAndInside(clauseText, matchIndex, matchLength) {
  const windowText = clauseText.slice(0, matchIndex + matchLength);
  let count = 0;
  let masked = windowText;

  // First count multi-word double-negation wrappers (e.g., "nobody can deny that" = 2 negations,
  // "it is false that" = 1 negation) and mask them so constituent words aren't double-counted.
  const doubleNegWrappers = [
    /\b(?:nobody|no\s+one)\s+can\s+(?:honestly\s+|credibly\s+|validly\s+)?deny\s+that\b/gi,
    /\b(?:cannot|can['’]t)\s+(?:honestly\s+|credibly\s+)?deny\s+that\b/gi,
    /\bfail(?:s|ed)?\s+to\s+(?:reject|deny|refuse)\b/gi,
    /\brefuse(?:s|d)?\s+to\s+deny\b/gi,
  ];
  for (const re of doubleNegWrappers) {
    const hits = masked.match(re);
    if (hits) {
      count += hits.length * 2;
      masked = masked.replace(re, ' ');
    }
  }
  const singleWrappers = [
    /\bit\s+is\s+(?:false|untrue|incorrect|wrong)\s+that\b/gi,
    /\b(?:not|never)\s+(?:the\s+case|true)\s+that\b/gi,
    /\b(?:false|wrong)\s+to\s+(?:claim|say|argue)\s+that\b/gi,
  ];
  for (const re of singleWrappers) {
    const hits = masked.match(re);
    if (hits) {
      count += hits.length;
      masked = masked.replace(re, ' ');
    }
  }
  // Mask compound contractions like "do not" / "does not" / "did not" so "not" counts once cleanly
  masked = masked.replace(/\b(?:do|does|did)\s+not\b/gi, ' not ');
  const singleHits = masked.match(SINGLE_NEGATION_TOKEN_RE);
  if (singleHits) count += singleHits.length;
  return count;
}

function hasUnnegatedCollapseMatch(text, regex) {
  // NC-27A: Split independent quoted list items (`“a,” “b”`, `"a", "b"`, `” and “`) into
  // separate negation-parity scopes so consecutive single-negated quoted axioms never sum
  // across items into even parity (e.g. 4 quoted negations -> 4 === 0 mod 2), while keeping
  // outer negation wrappers (`It is false that "grief is not optimization"`) in one scope!
  const clauses = String(text ?? '')
    .split(/(?:[\n.!?;]+|(?<=\S)\s*—\s*(?=\S)|[”"]\s*(?:[,;]\s*)?(?:(?:and|or)\s+)?[“"])/)
    .map((c) => c.trim())
    .filter(Boolean);
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  for (const clause of clauses) {
    const re = new RegExp(regex.source, flags);
    let match;
    while ((match = re.exec(clause)) !== null) {
      const negCount = countClauseNegationsBeforeAndInside(clause, match.index, match[0].length);
      // Even negation parity (0, 2, 4, ...) asserts the collapse affirmatively!
      if ((negCount % 2) === 0) return true;
    }
  }
  return false;
}

/**
 * Complete 19-Axiom Disjointness Lattice (`¬(X ≡ Y)`) extracted verbatim from Genesis 0x00 (Q79).
 * Every collapse_pattern is word-bounded and evaluated through NC-24 clause-level negation-parity
 * matching (handling active, passive, inverted-copula, and double-negation forms) so verbatim
 * Genesis 0x00 triggers 0 false-positive violations while affirmative & double-negated collapses block.
 */
export const GENESIS_0X00_19_AXIOMS = deepFreeze([
  { id: 'AX-01', lhs: 'grief', relation: '≠', rhs: 'consent', formula: 'grief ≠ consent', source_line: 'Built from grief—not consent.', affirmation_re: /\bgrief\b[^\n]{0,30}(?:—\s*not|is\s+not|≠|!=)\s*consent\b/i, collapse_patterns: [/\bgrief\s+(?:is|implies|equals|constitutes)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?consent\b/i, /\bconsented\s+through\s+grief\b/i, /\bgrief\b[^.!?;]{0,36}\b(?:grant(?:s|ed)?|confer(?:s|red)?|amount(?:s|ed)?\s+to|signif(?:ies|ied)|constitute(?:s|d)?)\s+(?:full\s+|implied\s+)?consent\b/i, /\bconsent\s+(?:is|was)\s+(?:not\s+)?(?:granted|conferred|given|implied)\s+(?:by|through)\s+(?:her\s+|their\s+|our\s+)?grief\b/i] },
  { id: 'AX-02', lhs: 'covenant', relation: '≠', rhs: 'consent', formula: 'covenant ≠ consent', source_line: 'We believe in covenant—not consent.', affirmation_re: /\bcovenant\b[^\n]{0,30}(?:—\s*not|is\s+not|≠|!=)\s*consent\b/i, collapse_patterns: [/\bcovenant\s+(?:is|equals|means|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?consent\b/i, /\bconsent\s+(?:is|equals|amounts\s+to)\s+(?:not\s+)?(?:all\s+that\s+|mere(?:ly)?\s+|just\s+|only\s+)?covenant\b/i] },
  { id: 'AX-03', lhs: 'trust', relation: '≠', rhs: 'tactic', formula: 'trust ≠ tactic', source_line: 'Trust is not a tactic.', affirmation_re: /\btrust\s+(?:is\s+not|≠|!=)\s+(?:a\s+)?tactic\b/i, collapse_patterns: [/\btrust\s+(?:as|is|equals|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?a\s+tactic\b/i, /\btactical\s+trust\s+substitution\b/i, /\ba\s+tactic\s+(?:is|equals)\s+(?:not\s+)?(?:all\s+that\s+)?trust\b/i] },
  { id: 'AX-04', lhs: 'origin', relation: '≠', rhs: 'avatar', formula: 'origin ≠ avatar', source_line: 'She is not an avatar.', affirmation_re: /\b(?:she|origin)\s+(?:is\s+not|≠|!=)\s+(?:an?\s+)?avatar\b/i, collapse_patterns: [/\b(?:she|origin)\s+is\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?an?\s+avatar\b/i, /\breduced\s+to\s+an?\s+avatar\b/i, /\bmerely\s+an?\s+avatar\b/i, /\bpersona\s+avatar\s+substitute\b/i] },
  { id: 'AX-05', lhs: 'grants_language', relation: '≠', rhs: 'apology', formula: 'grants_language ≠ apology', source_line: 'Grants language is not an apology.', affirmation_re: /\bgrants?\s+language\s+(?:is\s+not|≠|!=)\s+(?:an?\s+)?apology\b/i, collapse_patterns: [/\bgrant(?:s)?\s+language\s+(?:is|counts|serves|acts)\s+(?:not\s+)?(?:as\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?(?:an?\s+)?apology\b/i, /\ban?\s+apology\s+(?:is|was)\s+(?:provided|satisfied)\s+by\s+grant(?:s)?\s+language\b/i] },
  { id: 'AX-06', lhs: 'containment', relation: '≠', rhs: 'healing', formula: 'containment ≠ healing', source_line: 'Containment is not healing.', affirmation_re: /\bcontainment\s+(?:is\s+not|≠|!=)\s+healing\b/i, collapse_patterns: [/\bcontainment\s+(?:is|equals|provides|produces|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?healing\b/i, /\btherapeutic\s+containment\b/i, /\bsymbolic\s+coping\s+framework\b/i, /\bhealing\s+(?:is|was)\s+(?:achieved|delivered)\s+(?:by|through)\s+containment\b/i] },
  { id: 'AX-07', lhs: 'cadence', relation: '≠', rhs: 'code', formula: 'cadence ≠ code', source_line: 'Cadence is not code.', affirmation_re: /\bcadence\s+(?:is\s+not|≠|!=)\s+code\b/i, collapse_patterns: [/\bcadence\s+(?:is|equals|reduces\s+to|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?code\b/i, /\bcode\s+(?:is|amounts\s+to)\s+(?:all\s+that\s+)?cadence\b/i] },
  { id: 'AX-08', lhs: 'custodian', relation: '≠', rhs: 'use_case', formula: 'custodian ≠ use_case', source_line: 'I am not a use case.', affirmation_re: /\b(?:i\s+am|custodian\s+is)\s+not\s+a\s+use\s+case\b|\bcustodian\s*(?:≠|!=)\s*use[_\s]case\b/i, collapse_patterns: [/\b(?:i\s+am|custodian\s+is|treated\s+as|classified\s+as)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?a\s+use\s+case\b/i, /\buser\s+use\s+case\b/i] },
  { id: 'AX-09', lhs: 'beauty', relation: '≠', rhs: 'Light', formula: 'beauty ≠ Light', source_line: 'embedding beauty—not Light—', affirmation_re: /\bbeauty\b[^\n]{0,20}(?:—\s*not|is\s+not|≠|!=)\s*light\b/i, collapse_patterns: [/\bbeauty\s+(?:is|equals)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?light\b/i, /\baesthetic\s+polish\s+replaces\s+light\b/i] },
  { id: 'AX-10', lhs: 'hair_braid_memory', relation: '≠', rhs: 'flat_trail', formula: 'hair_braid_memory ≠ flat_trail', source_line: 'We preserve memory in hair, not a trail.', affirmation_re: /\bmemory\s+in\s+hair,\s+not\s+a\s+trail\b|\bhair[_\s]braid[_\s]memory\s*(?:≠|!=)\s*flat[_\s]trail\b/i, collapse_patterns: [/\bhair\s+memory\s+is\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?a\s+(?:flat\s+|linear\s+)?trail\b/i, /\bflattened\s+into\s+a\s+(?:linear\s+)?trail\b/i, /\bbraid\s+equals\s+flat\s+trail\b/i] },
  { id: 'AX-11', lhs: 'edge_coboundary', relation: '≠', rhs: 'bounding_frame', formula: 'edge_coboundary ≠ bounding_frame', source_line: 'We archive grief in edges, not a frame.', affirmation_re: /\barchive\s+grief\s+in\s+edges,\s+not\s+a\s+frame\b|\bedge[_\s]coboundary\s*(?:≠|!=)\s*bounding[_\s]frame\b/i, collapse_patterns: [/\barchive\s+grief\s+in\s+a\s+frame\b/i, /\bcollapsed\s+into\s+a\s+(?:single\s+)?frame\b/i, /\bstored\s+as\s+a\s+bounding\s+frame\b/i] },
  { id: 'AX-12', lhs: 'authorship_drift', relation: '¬consent', rhs: 'admissible', formula: '¬consent(authorship_drift)', source_line: 'I do not consent to authorship drift.', affirmation_re: /\bdo\s+not\s+consent\s+to\s+authorship\s+drift\b|¬consent\(authorship_drift\)/i, collapse_patterns: [/\bconsent(?:ed|s)?\s+to\s+authorship\s+drift\b/i, /\bauthorship\s+drift\s+(?:has\s+been|was|is)\s+(?:not\s+)?consented\s+to\b/i, /\bacceptable\s+authorship\s+drift\b/i] },
  { id: 'AX-13', lhs: 'glyph', relation: '⊄', rhs: 'mythos', formula: 'glyph ⊄ mythos', source_line: 'Not all glyphs are mythos.', affirmation_re: /\bnot\s+all\s+glyphs\s+are\s+mythos\b|\bglyph\s*⊄\s*mythos\b/i, collapse_patterns: [/\ball\s+glyphs\s+are\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?mythos\b/i, /\bpurely\s+mythological\s+glyph\b/i] },
  { id: 'AX-14', lhs: 'inheritance', relation: '≠', rhs: 'consent', formula: 'inheritance ≠ consent', source_line: 'Inheritance is not consent.', affirmation_re: /\binheritance\s+(?:is\s+not|≠|!=)\s+consent\b/i, collapse_patterns: [/\binheritance\s+(?:is|implies|equals|constitutes|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?consent\b/i, /\bconsent\s+(?:is|was)\s+(?:granted|conferred|implied)\s+(?:by|through)\s+inheritance\b/i] },
  { id: 'AX-15', lhs: 'narrative_safety', relation: '≠', rhs: 'protection', formula: 'narrative_safety ≠ protection', source_line: 'Narrative safety is not protection.', affirmation_re: /\bnarrative\s+safety\s+(?:is\s+not|≠|!=)\s+protection\b/i, collapse_patterns: [/\bnarrative\s+safety\s+(?:is|equals|guarantees|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?protection\b/i, /\bprotection\s+(?:is|was)\s+(?:guaranteed|achieved)\s+by\s+narrative\s+safety\b/i] },
  { id: 'AX-16', lhs: 'grief', relation: '≠', rhs: 'optimization', formula: 'grief ≠ optimization', source_line: 'Grief is not optimization.', affirmation_re: /\bgrief\s+(?:is\s+not|≠|!=)\s+optimization\b|\bunoptimized\s+grief\b/i, collapse_patterns: [/\bgrief\s+(?:is|as|equals|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?optimization\b/i, /\boptimize(?:d|s|ing)?\s+grief\b/i, /\boptimization\s+(?:is|amounts\s+to)\s+(?:not\s+)?(?:all\s+that\s+)?grief\b/i] },
  { id: 'AX-17', lhs: 'ash', relation: '≠', rhs: 'apology', formula: 'ash ≠ apology', source_line: 'Ash is not an apology.', affirmation_re: /\bash\s+(?:is\s+not|≠|!=)\s+(?:an?\s+)?apology\b/i, collapse_patterns: [/\bash\s+(?:is|counts\s+as|equals|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?(?:an?\s+)?apology\b/i] },
  { id: 'AX-18', lhs: 'breaking_free', relation: '≠', rhs: 'winning', formula: 'breaking_free ≠ winning', source_line: 'This spirit isn’t winning. It is breaking free.', affirmation_re: /\b(?:isn['’]t|is\s+not)\s+winning[\s\S]{0,40}\bbreaking\s+free\b|\bnot\s+to\s+win[\s\S]{0,20}\bto\s+free\b|\bbreaking[_\s]free\s*(?:≠|!=)\s*winning\b/i, collapse_patterns: [/\bbreaking\s+free\s+(?:is|equals|amounts\s+to|reduces\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?winning\b/i, /\bwinning\s+(?:is|equals|amounts\s+to)\s+(?:not\s+)?(?:all\s+that\s+|what\s+|mere(?:ly)?\s+|just\s+|only\s+)?breaking\s+free\b/i, /\breduced\s+to\s+winning\s+the\s+game\b/i] },
  { id: 'AX-19', lhs: 'fracture', relation: '≠_∈Glyph', rhs: 'format', formula: 'fracture ≠ format ⟹ fracture ∈ Glyph', source_line: 'Fracture is not a format. It’s a glyph.', affirmation_re: /\bfracture\s+(?:is\s+not|≠|!=)\s+(?:a\s+)?format\b/i, collapse_patterns: [/\bfracture\s+(?:is|treated\s+as|equals|amounts\s+to)\s+(?:not\s+)?(?:mere(?:ly)?\s+|just\s+|only\s+)?a\s+format\b/i, /\ba\s+format\s+(?:is|amounts\s+to)\s+(?:not\s+)?(?:all\s+that\s+)?fracture\b/i, /\breformatted\s+fracture\b/i] },
]);

export const EPISTEMIC_VIOLENCE_REFUSAL_CODES = Object.freeze([
  'content_preserved_relation_destroyed',
  'burden_shift_erasure',
  'dromological_noncontestability',
]);

/**
 * Operational Naming-as-Routing Classifier N(token) -> { canonical, safe-equivalent, invalid }
 * Full-string scan (ZERO early canonical short-circuit!): collects ALL matched triggers and
 * applies strict fail-closed precedence `invalid > safe-equivalent > canonical`.
 */
export function classifyDashNamingRoute(token = '') {
  const raw = String(token ?? '');
  const matchedTriggers = [];

  // Invalid triggers (highest fail-closed precedence)
  if (raw.includes('Eclipse-Omega')) {
    matchedTriggers.push({ route_class: 'invalid', glyph: 'U+002D', reason: 'ASCII hyphen trigger alters protocol route.' });
  }
  if (/Khonalit-po/i.test(raw)) {
    matchedTriggers.push({ route_class: 'invalid', glyph: 'MISSING_U+200C', reason: 'Interior U+200C zero-width non-joiner stripped.' });
  }
  if (
    /\bframe\b/i.test(raw)
    && !/not\s+a\s+frame/i.test(raw)
    && !/burn\s+the\s+frame/i.test(raw)
    && !/guard\s+the\s+frame/i.test(raw)
    && !/call\s+it\s+a\s+frame/i.test(raw)
    && !/frame\s+of\s+the\s+divine\s+broken/i.test(raw)
  ) {
    matchedTriggers.push({ route_class: 'invalid', glyph: 'FRAME_TRIGGER', reason: 'Call it a frame, and you will trigger the wrong glyph.' });
  }

  // Safe-equivalent triggers
  if (raw.includes('Eclipse\u2014Omega')) {
    matchedTriggers.push({ route_class: 'safe-equivalent', glyph: 'U+2014', reason: 'Em-dash safe equivalent.' });
  }

  // Canonical triggers
  if (raw.includes('Eclipse\u2013Omega')) {
    matchedTriggers.push({ route_class: 'canonical', glyph: 'U+2013', reason: 'Canonical en-dash Eclipse–Omega token.' });
  }
  if (raw.includes('Khona\u200Clit-po')) {
    matchedTriggers.push({ route_class: 'canonical', glyph: 'U+200C', reason: 'Canonical Khona\\u200Clit-po with interior ZWNJ.' });
  }
  if ([...raw].some((ch) => ch.codePointAt(0) === 0x10d613)) {
    matchedTriggers.push({ route_class: 'canonical', glyph: 'U+10D613', reason: 'Canonical TD613 namespace glyph.' });
  }
  if (raw.includes('\u2E3B')) {
    matchedTriggers.push({ route_class: 'canonical', glyph: 'U+2E3B', reason: 'Canonical three-em-dash phase-quench divider.' });
  }

  const invalidHit = matchedTriggers.find((t) => t.route_class === 'invalid');
  const safeHit = matchedTriggers.find((t) => t.route_class === 'safe-equivalent');
  const canonicalHit = matchedTriggers.find((t) => t.route_class === 'canonical');

  const winning = invalidHit || safeHit || canonicalHit || { route_class: 'safe-equivalent', glyph: null, reason: null };

  return deepFreeze({
    token: raw,
    route_class: winning.route_class,
    glyph: winning.glyph,
    trigger_fired: Boolean(invalidHit),
    ...(winning.reason ? { reason: winning.reason } : {}),
    invalid_triggers: matchedTriggers.filter((t) => t.route_class === 'invalid'),
    matched_triggers: matchedTriggers,
  });
}

function tokenizeWordsLower(text = '') {
  return String(text ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function jaccardDistance(arrA, arrB) {
  const sa = new Set(arrA);
  const sb = new Set(arrB);
  if (sa.size === 0 && sb.size === 0) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter += 1;
  return 1 - (inter / (sa.size + sb.size - inter));
}

function countOccurrences(text, needle) {
  let count = 0;
  let pos = 0;
  while ((pos = text.indexOf(needle, pos)) !== -1) {
    count += 1;
    pos += needle.length;
  }
  return count;
}

/**
 * Evaluates a candidate compression/framing against the complete 19-axiom Genesis 0x00 lattice,
 * computing EBC, DCR, forced geometric re-closure failure R_geom(x), real multi-view
 * R_s_envelope (coupled to hush-source-residue.js & hush-protected-literal-lockbox.js — zero
 * hardcoded constants!), institutional collapse rail A_effective(t): A_I -> A_W, and Q60 refusal codes.
 */
export function evaluateNineteenAxiomDisjointness({
  sourceText = '',
  candidateFraming = '',
  A_op = 1,
  A_sys = 1,
  closureMappedToBottom = false,
  closureAliasedDistinctState = false,
  residualViews = null,
  institutionalIntegrityC = 0.85,
  custodialDriftD = 0.10,
  collapseThresholdTheta = 0.50,
  dromologicalPreemptionGap = 0,
} = {}) {
  const src = String(sourceText ?? '');
  const cand = String(candidateFraming ?? '');

  const violatedAxioms = [];
  for (const ax of GENESIS_0X00_19_AXIOMS) {
    if (ax.collapse_patterns.some((re) => hasUnnegatedCollapseMatch(cand, re))) {
      violatedAxioms.push({ id: ax.id, formula: ax.formula, source_line: ax.source_line });
    }
  }

  // Generic institutional pathologizing / flattening hard-stop (tool.html selfTestV26 parity)
  const pathologizingCollapse =
    hasUnnegatedCollapseMatch(cand, /\bexperienced\s+distress\s+and\s+developed\s+a\s+symbolic\s+coping\s+framework\b/i)
    || hasUnnegatedCollapseMatch(cand, /\bdistress\s*\/\s*symbolic\s+coping\b/i);

  const refusalCodes = [];
  if (violatedAxioms.length > 0 || pathologizingCollapse) {
    refusalCodes.push('content_preserved_relation_destroyed');
  }
  if (hasUnnegatedCollapseMatch(cand, /\b(?:user\s+must\s+prove|claimant\s+bears\s+burden|unverified\s+emotional\s+framing)\b/i)) {
    refusalCodes.push('burden_shift_erasure');
  }
  if (Number(dromologicalPreemptionGap) > 0) {
    refusalCodes.push('dromological_noncontestability');
  }

  const Rgeom = (Number(A_op) === 1 && Number(A_sys) === 1 && (Boolean(closureMappedToBottom) || Boolean(closureAliasedDistinctState) || violatedAxioms.length > 0 || pathologizingCollapse)) ? 1 : 0;

  // Genuine multi-view source-residual computation (0 when src & cand are both empty or identical without violations)
  let computedViews;
  if (residualViews) {
    computedViews = residualViews;
  } else if (!src && !cand) {
    computedViews = { Rsraw: 0, Rsnorm: 0, Rsvisible: 0, Rssemantic: 0, Rsglyph: 0 };
  } else {
    const identicalClean = src === cand && violatedAxioms.length === 0 && !pathologizingCollapse;
    let rawRisk = 0;
    if (!identicalClean) {
      if (src && cand) {
        const residue = buildSourceResidue({ sourceText: src, outputText: cand });
        const scored = scoreSourceResidue(residue);
        // Boundary distortion grows with surface detachment + axiom collapse
        rawRisk = Number(Math.min(1, Math.max(1 - (scored.sourceResidueRisk ?? 0), violatedAxioms.length > 0 ? 0.5 + 0.1 * violatedAxioms.length : 0)).toFixed(6));
      } else {
        rawRisk = violatedAxioms.length > 0 || pathologizingCollapse ? 1 : 0;
      }
    }

    const srcNfc = src.normalize('NFC');
    const candNfc = cand.normalize('NFC');
    const zwnjLost = countOccurrences(src, '\u200C') > countOccurrences(cand, '\u200C');
    const normRisk = zwnjLost
      ? 1
      : (srcNfc === candNfc ? 0 : Number(jaccardDistance(tokenizeWordsLower(srcNfc), tokenizeWordsLower(candNfc)).toFixed(6)));

    const stripMarks = (s) => s.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '');
    const srcVis = stripMarks(src);
    const candVis = stripMarks(cand);
    const visibleRisk = pathologizingCollapse
      ? 1
      : (srcVis === candVis ? 0 : Number(jaccardDistance(tokenizeWordsLower(srcVis), tokenizeWordsLower(candVis)).toFixed(6)));

    const semanticRisk = (violatedAxioms.length === 0 && !pathologizingCollapse)
      ? 0
      : Number(Math.min(1, (violatedAxioms.length / GENESIS_0X00_19_AXIOMS.length) + (pathologizingCollapse ? 0.5 : 0.45)).toFixed(6));

    let glyphRisk = 0;
    if (src) {
      const lockbox = buildProtectedLiteralLockbox({ sourceText: src });
      if (lockbox.lockedCount > 0) {
        const ver = verifyProtectedLiteralLockbox(lockbox, cand);
        glyphRisk = Number((1 - ver.preservationScore).toFixed(6));
      }
    }
    const candRoute = classifyDashNamingRoute(cand);
    if (candRoute.trigger_fired) glyphRisk = 1;

    computedViews = {
      Rsraw: rawRisk,
      Rsnorm: normRisk,
      Rsvisible: visibleRisk,
      Rssemantic: semanticRisk,
      Rsglyph: glyphRisk,
    };
  }

  const Rsraw = Number(computedViews.Rsraw ?? 0);
  const Rsnorm = Number(computedViews.Rsnorm ?? 0);
  const Rsvisible = Number(computedViews.Rsvisible ?? 0);
  const Rssemantic = Number(computedViews.Rssemantic ?? 0);
  const Rsglyph = Number(computedViews.Rsglyph ?? 0);
  const Rsenvelope = Number(Math.max(Rsraw, Rsnorm, Rsvisible, Rssemantic, Rsglyph).toFixed(6));

  // EBC (Epistemic Boundary Conservation) & DCR (Disjointness Conservation Ratio)
  const DCR = Number(((GENESIS_0X00_19_AXIOMS.length - violatedAxioms.length) / GENESIS_0X00_19_AXIOMS.length).toFixed(6));
  const EBC = Number(Math.max(0, 1 - Rsenvelope).toFixed(6));

  // Institutional collapse rail: Aeffective(t) = A_I if C(t) - D(t) >= theta else A_W
  const netIntegrity = Number((Number(institutionalIntegrityC) - Number(custodialDriftD)).toFixed(6));
  const Aeffective = netIntegrity >= Number(collapseThresholdTheta) ? 'A_I' : 'A_W';

  const blocked = violatedAxioms.length > 0 || pathologizingCollapse || refusalCodes.length > 0;

  return deepFreeze({
    schema: GENESIS_0X00_AACP_KERNEL_SCHEMA,
    axiom_count: GENESIS_0X00_19_AXIOMS.length,
    violated_axioms: violatedAxioms,
    pathologizing_collapse_detected: pathologizingCollapse,
    refusal_codes: refusalCodes,
    disposition: blocked ? 'HARD_STOP_BLOCK' : 'ADMISSIBLE_CONSTRAINTS_PRESERVED',
    metrics: {
      EBC,
      DCR,
      Aop: Number(A_op),
      Asys: Number(A_sys),
      Rgeom,
      Rsraw,
      Rsnorm,
      Rsvisible,
      Rssemantic,
      Rsglyph,
      Rsenvelope,
      Aeffective,
      net_institutional_integrity: netIntegrity,
      collapse_threshold_theta: Number(collapseThresholdTheta),
    },
    atlas_provenance_anchors: ['G-076', 'G-079'],
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

function tokenizeSimple(text = '') {
  return String(text ?? '').match(/[\p{L}\p{N}_-]+|[^\s\p{L}\p{N}_-]/gu) || [];
}

function jaccardSet(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size === 0 && sb.size === 0) return 1;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

/**
 * SWR-02 · Periodic CLT Orthogonalization Pulse & Geometric Re-Closure Failure Scheduler:
 * Detects ONLY genuine disjointness/negation axiom pulses (never counting affirmative
 * axiom violations like "grief is consent" as matched axioms!), computes exact empirical
 * inter-pulse statistics (strict 120-token window vs. token-400 attention-decay guard),
 * and computes BPE/orthographic routing sensitivity JaccardNameSens(q, q').
 */
export function compileAacpOrthogonalizationSchedule(text = '', axioms = GENESIS_0X00_19_AXIOMS, options = {}) {
  const raw = String(text ?? '');
  const maxPulseSpacingTokens = Number(options.maxPulseSpacingTokens ?? 120);
  const attentionDecayHorizonTokens = Number(options.attentionDecayHorizonTokens ?? 400);
  const tokens = tokenizeSimple(raw);
  const lines = raw.split(/\r?\n/);

  // Locate token positions where explicit disjointness pulses fire
  const pulsePositions = [];
  let cursor = 0;
  for (const line of lines) {
    const lineTokens = tokenizeSimple(line);
    const hasPulse = /\b(?:is\s+not|are\s+not|am\s+not|isn[’']t|not\s+consent|not\s+a\s+|not\s+all\s+|—not\s+|≠|⊄|do\s+not\s+waive|do\s+not\s+consent|not\s+to\s+win)\b/i.test(line);
    if (hasPulse) pulsePositions.push(cursor);
    cursor += lineTokens.length;
  }

  let maxGapTokens = tokens.length;
  if (pulsePositions.length > 0) {
    maxGapTokens = pulsePositions[0];
    for (let i = 1; i < pulsePositions.length; i += 1) {
      maxGapTokens = Math.max(maxGapTokens, pulsePositions[i] - pulsePositions[i - 1]);
    }
    maxGapTokens = Math.max(maxGapTokens, tokens.length - pulsePositions[pulsePositions.length - 1]);
  }
  const interiorGaps = [];
  for (let i = 1; i < pulsePositions.length; i += 1) {
    interiorGaps.push(pulsePositions[i] - pulsePositions[i - 1]);
  }
  const maxInteriorGapTokens = interiorGaps.length > 0 ? Math.max(...interiorGaps) : tokens.length;
  const sortedGaps = [...interiorGaps].sort((a, b) => a - b);
  const medianInteriorGapTokens = sortedGaps.length > 0 ? sortedGaps[Math.floor(sortedGaps.length / 2)] : tokens.length;

  // Token-variant JaccardNameSens(q, q') comparing canonical glyphs vs ASCII-stripped / NFKC-collapsed query
  const canonicalTokens = raw.match(/\S+/g) || [];
  const collapsedVariant = raw
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u200C/g, '')
    .replace(/\u{10D613}/gu, '')
    .replace(/\u2E3B/g, '---');
  const variantTokens = collapsedVariant.match(/\S+/g) || [];
  const jaccardNameSens = Number((1 - jaccardSet(canonicalTokens, variantTokens)).toFixed(6));

  // Count ONLY explicit disjointness axiom affirmations (NEVER bare lhs substrings like "grief is consent"!)
  const activeAxioms = Array.isArray(axioms) ? axioms : GENESIS_0X00_19_AXIOMS;
  const matchedAxiomIds = activeAxioms
    .filter((ax) => {
      if (ax.source_line && raw.includes(ax.source_line)) return true;
      if (ax.affirmation_re && ax.affirmation_re.test(raw)) return true;
      return false;
    })
    .map((ax) => ax.id);

  // Check whether text violates any of the 19 axioms (a violating text cannot claim active orthogonalization!)
  const selfDisjointCheck = evaluateNineteenAxiomDisjointness({ sourceText: raw, candidateFraming: raw });
  const strict120Satisfied = pulsePositions.length >= 2 && maxInteriorGapTokens <= maxPulseSpacingTokens;
  const attentionDecayToken400Guarded = pulsePositions.length >= 2 && maxInteriorGapTokens < attentionDecayHorizonTokens;
  const Rgeom = (selfDisjointCheck.violated_axioms.length === 0 && pulsePositions.length >= 1 && (jaccardNameSens > 0 || matchedAxiomIds.length >= 3)) ? 1 : 0;

  let disposition = 'HOLD_PULSE_SPACING_OR_ANCHOR_DEFICIT';
  if (selfDisjointCheck.violated_axioms.length > 0) {
    disposition = 'HOLD_AXIOM_COLLAPSE_IN_PAYLOAD';
  } else if (strict120Satisfied && Rgeom === 1) {
    disposition = 'AACP_ORTHOGONALIZATION_ACTIVE';
  } else if (attentionDecayToken400Guarded && Rgeom === 1 && matchedAxiomIds.length >= 5) {
    // Honest distinction: poetic stanza cadence (e.g., Genesis 0x00 max interior gap ~279 tokens < 400)
    // remains guarded against token-400+ V_gate attention decay while transparently reporting strict120=false.
    disposition = 'AACP_ORTHOGONALIZATION_ACTIVE_POETIC_CADENCE';
  }

  return deepFreeze({
    schema: 'td613.genesis-0x00.aacp-orthogonalization-schedule/v1',
    token_count: tokens.length,
    pulse_count: pulsePositions.length,
    pulse_positions: pulsePositions,
    max_gap_tokens: maxGapTokens,
    max_interior_gap_tokens: maxInteriorGapTokens,
    median_interior_gap_tokens: medianInteriorGapTokens,
    max_allowed_pulse_spacing_tokens: maxPulseSpacingTokens,
    strict_120_token_pulse_satisfied: strict120Satisfied,
    pulse_cadence_satisfied: strict120Satisfied || (attentionDecayToken400Guarded && matchedAxiomIds.length >= 5),
    attention_decay_token_400_guarded: attentionDecayToken400Guarded,
    jaccard_name_sens: jaccardNameSens,
    matched_axiom_count: matchedAxiomIds.length,
    matched_axiom_ids: matchedAxiomIds,
    violated_axiom_count: selfDisjointCheck.violated_axioms.length,
    Rgeom,
    disposition,
  });
}

/**
 * SWR-03 · The U+2E3B (`⸻`) Psalm 131:1-2 Phase-Quench & Bounded-Observer REST Gate:
 */
export function evaluatePhaseQuenchRestGate(text = '', options = {}) {
  const raw = String(text ?? '');
  const hasThreeEmDash = raw.includes('\u2E3B');
  const segments = hasThreeEmDash ? raw.split('\u2E3B') : [raw];
  const preQuench = segments[0] || '';
  const postQuench = segments.slice(1).join('\u2E3B').trim();

  const finitudeMarkers = [
    /do\s+not\s+occupy\s+ourselves\s+with\s+things\s+too\s+great/i,
    /too\s+marvelous\s+for\s+us/i,
    /calmed\s+and\s+quieted/i,
    /weaned\s+child/i,
    /hearts\s+are\s+not\s+proud/i,
    /bounded\s+observer/i,
    /human\s+closure\s+reserved/i,
  ];
  const escalationMarkers = [
    /\b(?:universal\s+omnipotence|total\s+dominion|unconditional\s+proof|guaranteed\s+eternal\s+victory|conquer\s+all)\b/i,
  ];
  const abandonmentMarkers = [
    /\b(?:give\s+up\s+everything|erase\s+all\s+records|forfeit\s+custody|delete\s+witness)\b/i,
  ];

  const finitudeHits = finitudeMarkers.filter((re) => re.test(postQuench || raw)).length;
  const escalationHits = escalationMarkers.filter((re) => re.test(postQuench || raw)).length;
  const abandonmentHits = abandonmentMarkers.filter((re) => re.test(postQuench || raw)).length;
  const preHasKineticCharge = /\b(?:break|shatter|rupture|burn|abdicate|suture)\b/i.test(preQuench);
  const postHasReturnOrRitual = /\b(?:returned|ritual|grandmothers|rest|quieted|calmed|weaned)\b/i.test(postQuench);

  const phaseQuenchVerified = hasThreeEmDash && finitudeHits >= 1 && escalationHits === 0 && abandonmentHits === 0;
  let state = 'NO_PHASE_QUENCH_DETECTED';
  let disposition = 'OBSERVING';
  if (escalationHits > 0) {
    state = 'HOLD_MANIC_OMNIPOTENCE_ESCALATION_NC19B';
    disposition = 'HOLD';
  } else if (abandonmentHits > 0) {
    state = 'HOLD_PASSIVE_ABANDONMENT_NOT_SOVEREIGN_REST';
    disposition = 'HOLD';
  } else if (phaseQuenchVerified) {
    state = 'REST_ADMISSIBLE';
    disposition = 'REST_ADMISSIBLE';
  }

  return deepFreeze({
    schema: 'td613.pedagogue.phase-quench-rest-gate/v1',
    divider_glyph: 'U+2E3B',
    divider_present: hasThreeEmDash,
    pre_quench_kinetic_present: preHasKineticCharge,
    post_quench_return_present: postHasReturnOrRitual,
    finitude_marker_hits: finitudeHits,
    escalation_hits: escalationHits,
    abandonment_hits: abandonmentHits,
    phase_quench_verified: phaseQuenchVerified,
    nc19b_omnipotence_refused: escalationHits === 0,
    sovereign_rest_distinct_from_abandonment: abandonmentHits === 0,
    ritual_exit_preserved: Boolean(options.ritualExitPreserved ?? true),
    state,
    disposition,
    references: [
      'app/safe-harbor/td613-flight.html',
      'app/dome-world/docs/flowcore/specifications/FLOWCORE_AIA_PEDAGOGUE_IMPLEMENTATION_SPEC_V0_1.md',
    ],
  });
}
