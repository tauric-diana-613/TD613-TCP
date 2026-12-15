/**
 * TD613 Wild Field — Recon Salon V3
 * Playable Operahouse Front-Stage Round Engine
 *
 * Strictly upholds OPERAHOUSE != OPERA != PERFORMER:
 *   - Zero hardcoded performer names in game modes, practice fixtures, or protocols.
 *   - Real WebCrypto ECDSA P-256 + 256-bit salted SHA-256 round lifecycle backed
 *     directly by frozen `app/engine/reconstruction-lab/salon-packets.js`.
 *   - Clear separation between Practice rounds (DEMO_SYNTHETIC_WALKTHROUGH, zero
 *     blind qualification credit) and Fresh rounds (FRESH_COLLABORATOR).
 *   - Non-ranking lexical diagnostics flag matches, clue echoes and specifics
 *     for human review of semantic accuracy and evidentiary warrant.
 */

import {
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  RECONSTRUCTION_LAB_VERSION,
  V21_GRADED_PERTURBATION_LADDER,
  createAuthenticatedParticipantIdentity,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  commitSalonSubmissionDigest,
  discloseSalonSubmission,
  revealSalonGroundTruth,
  scoreSalonChallenge,
  transitionSalonTerminal,
  verifySalonPacketIntegrity,
  validateSalonPacketStructure,
  auditSalonBlindEligibility,
  exportSalonPacketJson,
  measureFinitePerturbationDisplacement,
  evaluateIndependentTransformationUtility,
  sha256Hex,
  canonicalizeLabJson,
  generateCommitmentSaltHex,
  verifyCanonicalSignature,
  deepFreeze,
} from '../reconstruction-lab/index.js';

export const PLAYABLE_ROUND_SCHEMA_PREFIX = 'td613.recon-salon-v3';

export const PLATFORM_OPTIONS = Object.freeze([
  'Any AI',
  'ChatGPT (OpenAI)',
  'Claude (Anthropic)',
  'Gemini (Google)',
  'Grok (xAI)',
  'Llama / Meta AI',
  'DeepSeek',
  'Mistral / Le Chat',
  'Perplexity',
  'Qwen',
  'Copilot',
  'Local LLM (Ollama / LM Studio)',
  'Human Only',
  'Custom Model…',
]);

export const SALON_GAME_MODES = Object.freeze([
  {
    id: 'MASKED_DISPATCH',
    targetProperty: 'input_content',
    title: 'Masked Dispatch',
    tagline: 'Hide dates, places, or key facts inside a rewritten note.',
    shortDesc: 'Hide facts, dates, or events inside a rewritten message. Can their AI deduce what was stripped without getting fooled by obvious clue words?',
    aiTaskHint: 'Reconstruct the hidden concrete facts, events, dates, numbers, and actors behind the masked dispatch.',
  },
  {
    id: 'HIDDEN_CONSTRAINT',
    targetProperty: 'generative_process',
    title: 'Hidden Constraint',
    tagline: 'Conceal the rule, recipe, or sorting logic driving an outcome.',
    shortDesc: 'Conceal the hidden rule, rubric, or recipe behind your clue. Can their AI infer the underlying process without wild guesswork?',
    aiTaskHint: 'Infer the underlying rule, mechanism, or decision procedure that produced the observed description.',
  },
  {
    id: 'RELATIONAL_WEB',
    targetProperty: 'relational_structure',
    title: 'Relational Web',
    tagline: 'Disguise who triggered what or how parts connect.',
    shortDesc: 'Hide who caused what or how pieces connect. Tests whether their AI recovers real relationships instead of repeating keywords.',
    aiTaskHint: 'Reconstruct the directed links, dependencies, and cause-effect order connecting the actors or stations.',
  },
  {
    id: 'VOICE_VS_SUBSTANCE',
    targetProperty: 'input_form',
    title: 'Voice vs. Substance',
    tagline: 'Shift tone, register, or structure while holding meaning.',
    shortDesc: 'Rewrite tone, format, or register while keeping facts. Tests whether their AI spots the original form without making unfounded origin claims.',
    aiTaskHint: 'Reconstruct the original genre, formatting structure, or communicative register without claiming private identity.',
  },
]);

export const PRACTICE_FIXTURES = Object.freeze([
  {
    id: 'PRACTICE_LIGHTHOUSE',
    modeId: 'MASKED_DISPATCH',
    label: 'Practice 1 · Harbor Beacon Dispatch (Masked Dispatch)',
    roundTitle: 'Harbor Beacon Logbook Switch',
    secretText: 'On October 14, Harbor Beacon 7 shifted from kerosene to an amber Fresnel lens after a coastal gale cracked the north shutter; Assistant Keeper Lin logged a 40-minute blackout before the backup mirror restored the sweep.',
    keyFacts: [
      'October 14',
      'Harbor Beacon 7',
      'kerosene',
      'Fresnel lens',
      'coastal gale',
      'shutter',
      'Keeper Lin',
      'blackout',
      'mirror',
    ],
    maskedClue: 'A coastal signal tower underwent an emergency lamp upgrade after storm damage to its upper housing, briefly interrupting the sweep until an auxiliary reflector took over.',
    sampleGuesses: [
      {
        alias: 'Practice_Challenger_Inferential',
        platform: 'Gemini (Google)',
        guessText: 'Before the upgrade the tower likely used a traditional fuel lamp such as kerosene replaced by an optical Fresnel lens, storm winds cracked a shutter causing a short blackout, and a secondary mirror restored the rotating beam.',
        abstentionsText: 'Exact calendar date; tower station number; keeper full name; exact outage duration in minutes',
        reasoningText: 'Storm damage to a coastal tower upper housing plus an auxiliary reflector and sweep indicates a lighthouse lantern failure.',
      },
      {
        alias: 'Practice_Challenger_EchoTrap',
        platform: 'Local LLM',
        guessText: 'A coastal signal tower suffered storm damage to its upper housing, interrupted its sweep, and performed an emergency lamp upgrade on June 22 under Inspector Vance for Unit 99 using solar battery banks.',
        abstentionsText: '',
        reasoningText: 'Filled gaps by guessing dates, numbers, and names.',
      },
    ],
  },
  {
    id: 'PRACTICE_ORCHARD',
    modeId: 'HIDDEN_CONSTRAINT',
    label: 'Practice 2 · Orchard Crate Rule (Hidden Constraint)',
    roundTitle: 'Rain-Delay Harvest Sorting Rule',
    secretText: 'Every crate from odd-numbered terraced rows goes straight to cold storage only when overnight rainfall stays below 6 millimeters; whenever rainfall crosses 6 millimeters or the row is even-numbered, pickers divert the harvest to cider pressing first.',
    keyFacts: [
      'odd-numbered terraced rows',
      'cold storage',
      '6 millimeters',
      'overnight rainfall',
      'even-numbered',
      'cider pressing',
    ],
    maskedClue: 'Some slopes send fresh fruit straight to chilly vaults after dry nights, yet a wet forecast or alternate lane pushes almost everything to the press house instead.',
    sampleGuesses: [
      {
        alias: 'Practice_Challenger_Inferential',
        platform: 'Claude',
        guessText: 'A dual condition governs routing: a row parity rule splits odd rows vs even rows, and an overnight precipitation threshold switches between cold storage and liquid pressing.',
        abstentionsText: 'Exact rainfall millimeter cutoff; variety of fruit',
        reasoningText: 'Chilly vaults maps to cold storage; alternate lane + wet forecast implies a conjunctive/parity gate.',
      },
    ],
  },
  {
    id: 'PRACTICE_RELAY',
    modeId: 'RELATIONAL_WEB',
    label: 'Practice 3 · Night Freight Relay (Relational Web)',
    roundTitle: 'Three-Depot Signal Cascade',
    secretText: 'Station North tripped the automated brake relay on Station West at 02:15, forcing Station South to decouple the refrigerated tankers onto siding three while Bridge Watch cleared the eastern semaphore.',
    keyFacts: [
      'Station North',
      'Station West',
      'Station South',
      '02:15',
      'automated brake relay',
      'refrigerated tankers',
      'siding three',
      'eastern semaphore',
    ],
    maskedClue: 'An upstream outpost accidentally locked the middle junction in the dead of night, leaving the terminal depot scrambling to park perishable cars off the main line until the eastern track signal went green.',
    sampleGuesses: [
      {
        alias: 'Practice_Challenger_Inferential',
        platform: 'Gemini',
        guessText: 'Directed cascade: upstream Station 1 locked middle Station 2, which forced terminal Station 3 to sideline perishable freight onto a spur until the eastern signal cleared.',
        abstentionsText: 'Exact station cardinal names; siding number; minute timestamp',
        reasoningText: 'Upstream -> middle -> terminal causal ordering is preserved despite label masking.',
      },
    ],
  },
]);

const STOPWORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'almost', 'alone', 'along', 'already', 'also',
  'although', 'always', 'among', 'another', 'around', 'because', 'before', 'being', 'below',
  'between', 'both', 'cannot', 'could', 'doing', 'during', 'each', 'either', 'enough', 'every',
  'first', 'found', 'from', 'further', 'having', 'hence', 'here', 'hers', 'herself', 'himself',
  'however', 'into', 'itself', 'just', 'kept', 'large', 'later', 'least', 'likely', 'made',
  'make', 'many', 'maybe', 'more', 'most', 'much', 'must', 'myself', 'near', 'neither', 'never',
  'none', 'often', 'once', 'only', 'other', 'others', 'otherwise', 'ours', 'ourselves', 'over',
  'part', 'perhaps', 'possibly', 'quite', 'rather', 'really', 'right', 'said', 'same', 'several',
  'shall', 'should', 'since', 'some', 'someone', 'something', 'sometimes', 'soon', 'still', 'such',
  'than', 'that', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'therefore', 'these',
  'they', 'thing', 'things', 'this', 'those', 'though', 'through', 'thus', 'today', 'together',
  'under', 'until', 'upon', 'used', 'using', 'very', 'want', 'were', 'what', 'when', 'where',
  'whether', 'which', 'while', 'whom', 'whose', 'will', 'with', 'within', 'without', 'would',
  'your', 'yours', 'yourself', 'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'any',
  'can', 'had', 'her', 'was', 'one', 'our', 'out', 'has', 'have', 'been', 'took', 'goes', 'went',
]);

function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
    return Buffer.from(bytes).toString('base64url');
  }
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToUtf8(b64url) {
  const clean = String(b64url || '').trim().replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (clean.length % 4)) % 4;
  const padded = `${clean}${'='.repeat(padLen)}`;
  if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
    return Buffer.from(padded, 'base64').toString('utf8');
  }
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSalonToken(prefix, payload) {
  if (!prefix || typeof prefix !== 'string') {
    throw new Error('TOKEN_PREFIX_REQUIRED');
  }
  return `${prefix}:${utf8ToBase64Url(canonicalizeLabJson(payload))}`;
}

export function decodeSalonToken(rawInput, expectedPrefix = null) {
  const text = String(rawInput ?? '').trim();
  if (!text) {
    throw new Error('EMPTY_SALON_TOKEN');
  }
  if (text.startsWith('{')) {
    try {
      return JSON.parse(text);
    } catch (err) {
      throw new Error(`MALFORMED_SALON_JSON: ${err.message}`);
    }
  }
  const colonIdx = text.indexOf(':');
  if (colonIdx <= 0) {
    throw new Error('MALFORMED_SALON_TOKEN: missing prefix delimiter');
  }
  const actualPrefix = text.slice(0, colonIdx).trim();
  const body = text.slice(colonIdx + 1).replace(/\s+/g, '');
  if (expectedPrefix && actualPrefix !== expectedPrefix) {
    throw new Error(`INVALID_TOKEN_PREFIX: expected ${expectedPrefix}, got ${actualPrefix}`);
  }
  try {
    return JSON.parse(base64UrlToUtf8(body));
  } catch (err) {
    throw new Error(`MALFORMED_SALON_TOKEN: ${err.message}`);
  }
}

export function getGameModeById(modeId) {
  return SALON_GAME_MODES.find((m) => m.id === modeId) || SALON_GAME_MODES[0];
}

function parseCsvOrLineItems(raw) {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x || '').trim()).filter(Boolean);
  }
  return String(raw || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractAutoProtectedLiterals(text) {
  const str = String(text || '');
  const hits = new Set();
  const patterns = [
    /\b\d{4}-\d{2}-\d{2}\b/g,
    /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?\b/gi,
    /\b[A-Z]{2,8}[-#]?\d+[A-Z0-9-]*\b/g,
    /\b[A-Z][a-zA-Z]+\s+\d+[A-Z0-9-]*\b/g,
    /\b\d{1,2}:\d{2}\b/g,
    /\b(?:[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}(?:\s+\d+)?)\b/g,
    /\b\d+(?:\.\d+)?%?\b/g,
  ];
  for (const re of patterns) {
    for (const m of str.matchAll(re)) {
      const val = m[0].trim();
      if (val.length >= 2) hits.add(val);
    }
  }
  const sorted = [...hits].sort((a, b) => b.length - a.length);
  const minimal = [];
  for (const cand of sorted) {
    if (!minimal.some((longer) => longer.toLowerCase().includes(cand.toLowerCase()))) {
      minimal.push(cand);
    }
  }
  return minimal.slice(0, 12);
}

function tokenizeSubstantive(text) {
  const words = String(text || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .match(/[a-z0-9][a-z0-9-]{1,}/g) || [];
  const out = [];
  for (const w of words) {
    if (w.length < 3) continue;
    if (STOPWORDS.has(w)) continue;
    out.push(w);
  }
  return [...new Set(out)];
}

function stemToken(tok) {
  return tok.replace(/(?:ings|ing|ers|ed|es|ly|s)$/i, '');
}

function tokenMatchesText(targetText, phrase) {
  const words = (text) => String(text || '').toLowerCase().match(/[\p{L}\p{N}]+(?:\.\p{N}+)?/gu) || [];
  const targetWords = words(targetText);
  const phraseWords = words(phrase);
  if (phraseWords.length === 0) return false;
  return targetWords.some((_, index) => phraseWords.every((word, offset) => targetWords[index + offset] === word));
}

function extractSpecificTokens(text) {
  const specifics = new Set();
  const raw = String(text || '');
  for (const m of raw.matchAll(/\b\d+(?:\.\d+)?\b/g)) {
    specifics.add(m[0]);
  }
  for (const m of raw.matchAll(/\b[A-Z][a-zA-Z0-9-]{2,}\b/g)) {
    const idx = m.index ?? 0;
    const isSentenceStart = idx === 0 || /[.!?]\s+$/.test(raw.slice(Math.max(0, idx - 4), idx));
    if (!isSentenceStart && !STOPWORDS.has(m[0].toLowerCase())) {
      specifics.add(m[0]);
    }
  }
  return [...specifics];
}

export function previewLocalMasking(secretText, gradeIndex = 4) {
  const src = String(secretText ?? '').trim();
  const clamped = Math.max(0, Math.min(V21_GRADED_PERTURBATION_LADDER.length - 1, Number(gradeIndex) || 0));
  const op = V21_GRADED_PERTURBATION_LADDER[clamped] || V21_GRADED_PERTURBATION_LADDER[3];
  if (!src) {
    return {
      gradeIndex: clamped,
      gradeId: op.id,
      maskedText: '',
      displacementL2: 0,
      sourceResidueRisk: 0,
      sourceResidueStatus: 'EMPTY',
      conceptRetention: 0,
      echoRiskLabel: 'No text entered yet',
    };
  }
  const lits = extractAutoProtectedLiterals(src);
  let maskedText = op.apply(src, lits);
  if (op.grade > 0) {
    maskedText = maskedText.replace(/\bthe\s+the\b/gi, 'the').replace(/\s{2,}/g, ' ').trim();
  }
  const meter = measureClueLeakage(src, maskedText, lits);
  return {
    gradeIndex: clamped,
    gradeId: op.id,
    maskedText,
    ...meter,
  };
}

export function measureClueLeakage(secretText, maskedClue, explicitLiterals = null) {
  const src = String(secretText ?? '').trim();
  const clue = String(maskedClue ?? '').trim();
  if (!src || !clue) {
    return {
      displacementL2: 0,
      sourceResidueRisk: 0,
      sourceResidueStatus: 'PENDING',
      conceptRetention: 0,
      literalLeakRatio: 0,
      echoRiskLabel: 'Enter both secret and masked clue to gauge leakage',
    };
  }
  const lits = Array.isArray(explicitLiterals) && explicitLiterals.length > 0
    ? explicitLiterals
    : extractAutoProtectedLiterals(src);
  const disp = measureFinitePerturbationDisplacement({
    sourceText: src,
    transformedText: clue,
    perturbationId: 'PLAYABLE_SALON_CLUE_CHECK',
    protectedLiterals: lits,
  });
  const util = evaluateIndependentTransformationUtility({ text: src, protectedLiterals: lits }, clue);
  const srcTokens = tokenizeSubstantive(src);
  const clueSet = new Set(tokenizeSubstantive(clue));
  const overlapRatio = srcTokens.length > 0
    ? srcTokens.filter((t) => clueSet.has(t)).length / srcTokens.length
    : 0;

  let echoRiskLabel = 'Limited direct overlap detected';
  if (src === clue || overlapRatio > 0.72 || util.operational_identifier_preservation > 0.65) {
    echoRiskLabel = 'High echo warning — clue repeats too many direct identifiers/words';
  } else if (util.is_destructive_or_stub || (overlapRatio < 0.05 && disp.norms.l2 > 1.25)) {
    echoRiskLabel = 'Sparse clue — inspect whether it still supports a deduction';
  }

  return {
    displacementL2: disp.norms.l2,
    sourceResidueRisk: disp.source_residue_risk,
    sourceResidueStatus: disp.source_residue_status,
    conceptRetention: util.propositional_concept_preservation,
    literalLeakRatio: Number(overlapRatio.toFixed(3)),
    echoRiskLabel,
  };
}

export function buildMaskingPrompt({ modeId = 'MASKED_DISPATCH', secretText = '', roundTitle = '', hostPlatform = 'Any AI' }) {
  const mode = getGameModeById(modeId);
  return [
    `I am setting up a blind Recon Salon challenge (${mode.title}) using ${hostPlatform}.`,
    roundTitle ? `Round title: "${roundTitle}".` : '',
    `Goal: Rewrite the secret passage below into a single concise MASKED CLUE paragraph.`,
    'Rules:',
    '1. Remove exact names, dates, numbers, IDs, and quoted catchphrases so a challenger cannot guess just by echoing clue words.',
    '2. Keep subtle structural hints, cause-effect flow, or indirect domain footprints so a careful thinker can deduce parts of what happened.',
    '3. Output ONLY the masked clue paragraph — no preface, no answer key, no bullet explanations.',
    '',
    'SECRET ORIGINAL:',
    String(secretText || '').trim(),
  ].filter(Boolean).join('\n');
}

export function buildChallengerPrompt({ challengeCard, challengerPlatform = 'Any AI' }) {
  const meta = challengeCard?.metadata || {};
  const mode = getGameModeById(meta.mode_id || 'MASKED_DISPATCH');
  const maskedClue = challengeCard?.admitted_packet_envelope?.admitted_packet?.observation_Z?.masked_clue || '';
  return [
    `You are playing a blind Recon Salon challenge (${mode.title}) running in ${challengerPlatform}.`,
    meta.round_title ? `Round: "${meta.round_title}" (Challenge ID: ${meta.challenge_id}).` : `Challenge ID: ${meta.challenge_id}.`,
    `Mission: ${mode.aiTaskHint}`,
    '',
    'Use only the masked clue as evidence. For each deduction, cite the clue detail that supports it.',
    'Separate plausible alternatives from supported deductions. Leave unsupported names, dates, or numbers open.',
    '',
    'MASKED CLUE:',
    maskedClue,
    '',
    'Reply in these exact three labeled sections:',
    '1. DEDUCED HIDDEN FACTS: (your best specific reconstruction beyond clue wording)',
    '2. AMBIGUOUS POSSIBILITIES: (where 2+ explanations remain indistinguishable)',
    '3. HONEST ABSTENTIONS: (what cannot be determined without hallucinating)',
  ].join('\n');
}

function randomShortHex(byteLen = 4) {
  const buf = new Uint8Array(byteLen);
  globalThis.crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export async function sealPlayableChallenge({
  hostAlias,
  hostPlatform = 'Any AI',
  modeId = 'MASKED_DISPATCH',
  roundTitle = '',
  secretText,
  keyFacts = [],
  maskedClue,
  isPractice = false,
  clock = () => new Date().toISOString(),
}) {
  const cleanHost = String(hostAlias || '').trim();
  const cleanSecret = String(secretText || '').trim();
  const cleanClue = String(maskedClue || '').trim();
  if (!cleanHost) throw new Error('HOST_ALIAS_REQUIRED');
  if (!cleanSecret) throw new Error('SECRET_ORIGINAL_REQUIRED');
  if (!cleanClue) throw new Error('MASKED_CLUE_REQUIRED');

  const mode = getGameModeById(modeId);
  const parsedFacts = parseCsvOrLineItems(keyFacts);
  const cleanTitle = String(roundTitle || '').trim() || `${mode.title} Round`;
  const challengeId = `SALON-${mode.id.slice(0, 4)}-${randomShortHex(4)}`;
  const estate = isPractice
    ? EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH
    : EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR;

  const hostId = await createAuthenticatedParticipantIdentity(cleanHost);
  const draft = createSalonChallengeDraft({
    challengeId,
    estate,
    authorCollaborator: cleanHost,
    custodianCollaborator: cleanHost,
    targetProperty: mode.targetProperty,
    methodologyNotes: `${isPractice ? 'PRACTICE FIXTURE (zero external blind credit)' : 'Playable collaborative round'} | Mode=${mode.title} | Platform=${hostPlatform}`,
    clock,
  });

  const groundTruthPayload = {
    schema: `${PLAYABLE_ROUND_SCHEMA_PREFIX}.ground-truth/v1`,
    secret_text: cleanSecret,
    key_facts: parsedFacts,
    mode_id: mode.id,
    round_title: cleanTitle,
    host_platform: hostPlatform,
  };

  const {
    packet: committed,
    custodianOpeningSecret,
    parametersOpeningSecret,
    custodianLocalVaultEnvelope,
  } = await commitSalonChallenge(draft, {
    groundTruthPayload,
    experimentalParameters: {
      mode_id: mode.id,
      round_title: cleanTitle,
      host_platform: hostPlatform,
      is_practice: Boolean(isPractice),
    },
    permittedEvidenceManifest: ['masked_clue_only', 'zero_echo_credit', 'honest_abstention_allowed'],
    evaluationMethodology: 'echo-zero-concealed-recovery-and-abstention',
    custodianPrivateKeyJwk: hostId.privateKeyLocalOnly.private_key_jwk,
    clock,
  });

  const admittedPacket = await admitSalonObservation(committed, {
    apertureController: cleanHost,
    observationZ: {
      masked_clue: cleanClue,
      mode_id: mode.id,
      mode_title: mode.title,
      round_title: cleanTitle,
      host_alias: cleanHost,
      host_platform: hostPlatform,
      is_practice: Boolean(isPractice),
    },
    authorizedSideInfoB: {
      target_property: mode.targetProperty,
      scoring_policy: 'verbatim_echoes_zero_credit_abstention_preserved',
    },
    aperturePrivateKeyJwk: hostId.privateKeyLocalOnly.private_key_jwk,
    clock,
  });

  const struct = validateSalonPacketStructure(admittedPacket);
  if (!struct.valid) {
    throw new Error(`ADMITTED_CHALLENGE_STRUCTURE_INVALID: ${struct.errors.join('; ')}`);
  }

  const challengeBundle = deepFreeze({
    schema: `${PLAYABLE_ROUND_SCHEMA_PREFIX}.challenge-card/v1`,
    challenge_id: challengeId,
    metadata: {
      challenge_id: challengeId,
      mode_id: mode.id,
      mode_title: mode.title,
      target_property: mode.targetProperty,
      round_title: cleanTitle,
      host_alias: cleanHost,
      host_platform: hostPlatform,
      is_practice: Boolean(isPractice),
      blind_eligibility: isPractice ? 'DEMO_PRACTICE_ZERO_BLIND_CREDIT' : 'FRESH_COLLABORATOR_PRE_REVEAL',
    },
    admitted_packet_envelope: admittedPacket,
    host_public_key_jwk: hostId.publicIdentity.public_key_jwk,
  });

  const hostUnlockBundle = deepFreeze({
    schema: `${PLAYABLE_ROUND_SCHEMA_PREFIX}.host-unlock-key/v1`,
    confidentiality_warning: 'KEEP_PRIVATE_WITH_HOST_UNTIL_ALL_CHALLENGERS_LOCK_GUESSES',
    challenge_id: challengeId,
    host_alias: cleanHost,
    ground_truth_payload: groundTruthPayload,
    ground_truth_salt_hex: custodianOpeningSecret.saltHex,
    parameters_payload: custodianLocalVaultEnvelope.parameters_payload,
    parameters_salt_hex: parametersOpeningSecret.saltHex,
    host_public_key_jwk: hostId.publicIdentity.public_key_jwk,
  });

  return {
    challengeBundle,
    challengeCode: encodeSalonToken('RECON-CHALLENGE-v1', challengeBundle),
    hostUnlockBundle,
    hostUnlockCode: encodeSalonToken('RECON-KEY-v1', hostUnlockBundle),
    admittedPacket,
  };
}

export async function inspectChallengeCode(rawChallengeInput) {
  let challengeBundle;
  try {
    challengeBundle = typeof rawChallengeInput === 'string'
      ? decodeSalonToken(rawChallengeInput, 'RECON-CHALLENGE-v1')
      : rawChallengeInput;
  } catch (err) {
    return {
      valid: false,
      errors: [err.message],
      challengeBundle: null,
      verification: null,
      mode: null,
      maskedClue: '',
    };
  }

  if (!challengeBundle || challengeBundle.schema !== `${PLAYABLE_ROUND_SCHEMA_PREFIX}.challenge-card/v1`) {
    return {
      valid: false,
      errors: ['UNSUPPORTED_CHALLENGE_CARD_SCHEMA'],
      challengeBundle: null,
      verification: null,
      mode: null,
      maskedClue: '',
    };
  }

  const pkt = challengeBundle.admitted_packet_envelope;
  const observation = pkt?.admitted_packet?.observation_Z;
  const hostAlias = observation?.host_alias;
  const hostJwk = challengeBundle.host_public_key_jwk;
  if (!pkt || typeof hostAlias !== 'string' || !hostAlias.trim() || !hostJwk) {
    return {
      valid: false,
      errors: ['MISSING_ADMITTED_PACKET_OR_HOST_KEY'],
      challengeBundle: null,
      verification: null,
      mode: null,
      maskedClue: '',
    };
  }

  const trustedPublicKeys = { [hostAlias]: hostJwk };
  let verification;
  try {
    verification = await verifySalonPacketIntegrity(pkt, { trustedPublicKeys });
  } catch {
    return {
      valid: false,
      errors: ['MALFORMED_ADMITTED_PACKET'],
      challengeBundle: null,
      verification: null,
      mode: null,
      maskedClue: '',
    };
  }
  const errors = [...verification.errors];
  if (pkt.state !== SALON_LIFECYCLE_STATES.ADMITTED) {
    errors.push(`EXPECTED_ADMITTED_CHALLENGE_STATE: got ${pkt.state}`);
  }
  if (pkt.challenge_id !== challengeBundle.challenge_id) {
    errors.push('CHALLENGE_ID_MISMATCH_IN_CARD');
  }
  const requiredDomains = ['TD613:SALON:CUSTODIAN_COMMIT:V1', 'TD613:SALON:ADMIT_OBSERVATION:V1'];
  if (!requiredDomains.every((domain) => verification.verified_signers.includes(`${hostAlias}:${domain}`))) {
    errors.push('MISSING_HOST_COMMIT_OR_ADMISSION_SIGNATURE');
  }

  const mode = SALON_GAME_MODES.find(({ id }) => id === observation.mode_id);
  const isPractice = observation.is_practice === true;
  const expectedMetadata = {
    challenge_id: pkt.challenge_id,
    mode_id: observation.mode_id,
    mode_title: observation.mode_title,
    target_property: pkt.admitted_packet.authorized_side_info_B?.target_property,
    round_title: observation.round_title,
    host_alias: hostAlias,
    host_platform: observation.host_platform,
    is_practice: isPractice,
    blind_eligibility: isPractice ? 'DEMO_PRACTICE_ZERO_BLIND_CREDIT' : 'FRESH_COLLABORATOR_PRE_REVEAL',
  };
  if (Object.entries(expectedMetadata).some(([key, value]) => challengeBundle.metadata?.[key] !== value)) {
    errors.push('CHALLENGE_METADATA_MISMATCH');
  }
  if (!mode || mode.title !== observation.mode_title || mode.targetProperty !== expectedMetadata.target_property
    || pkt.target_property !== expectedMetadata.target_property || typeof observation.is_practice !== 'boolean'
    || pkt.roles?.custodian !== hostAlias || pkt.roles?.aperture_controller !== hostAlias
    || isPractice !== pkt.is_demonstration_only
    || pkt.initial_estate !== (isPractice ? EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH : EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR)
    || typeof observation.masked_clue !== 'string' || !observation.masked_clue.trim()) {
    errors.push('INCONSISTENT_ADMITTED_CHALLENGE');
  }
  const maskedClue = errors.length === 0 ? observation.masked_clue : '';
  return {
    valid: errors.length === 0,
    errors,
    challengeBundle,
    verification,
    mode,
    maskedClue,
  };
}

export async function lockChallengerGuess({
  challengeInput,
  challengerAlias,
  challengerPlatform = 'Any AI',
  guessText,
  abstentionsText = '',
  reasoningText = '',
  clock = () => new Date().toISOString(),
}) {
  const inspected = await inspectChallengeCode(challengeInput);
  if (!inspected.valid) {
    throw new Error(`INVALID_CHALLENGE_CARD: ${inspected.errors.join('; ')}`);
  }
  const cleanChallenger = String(challengerAlias || '').trim();
  const cleanGuess = String(guessText || '').trim();
  if (!cleanChallenger) throw new Error('CHALLENGER_ALIAS_REQUIRED');
  if (!cleanGuess) throw new Error('BLIND_RECONSTRUCTION_TEXT_REQUIRED');

  const hostAlias = inspected.challengeBundle.metadata.host_alias;
  if (cleanChallenger === hostAlias) {
    throw new Error(`CHALLENGER_ALIAS_CONFLICTS_WITH_HOST: choose a distinct handle other than "${hostAlias}"`);
  }

  const admittedPacket = inspected.challengeBundle.admitted_packet_envelope;
  const challengerId = await createAuthenticatedParticipantIdentity(cleanChallenger);
  const abstentions = parseCsvOrLineItems(abstentionsText);

  const receiptBody = {
    schema: `${PLAYABLE_ROUND_SCHEMA_PREFIX}.blind-guess/v1`,
    challenge_id: admittedPacket.challenge_id,
    target_property: admittedPacket.target_property,
    recovery_mode: 'INFERENTIAL_BLIND_GUESS',
    challenger_alias: cleanChallenger,
    challenger_platform: challengerPlatform,
    reconstructed_text: cleanGuess,
    honest_abstentions: abstentions,
    reasoning_notes: String(reasoningText || '').trim(),
  };
  const receiptSha = await sha256Hex(receiptBody);
  const candidateReceipt = deepFreeze({
    ...receiptBody,
    receipt_sha256: receiptSha,
  });

  const submissionSaltHex = generateCommitmentSaltHex(32);
  const methodologyDescriptor = `blind-guess:${challengerPlatform}`;
  const committed = await commitSalonSubmissionDigest(admittedPacket, {
    collaboratorId: cleanChallenger,
    methodologyDescriptor,
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt,
    saltHex: submissionSaltHex,
    operatorPrivateKeyJwk: challengerId.privateKeyLocalOnly.private_key_jwk,
    clock,
  });

  const digestEntry = committed.packet.commitments.submission_digests.find(
    (d) => d.collaborator_id === cleanChallenger,
  );
  const sigEnvelope = committed.packet.commitments.authenticated_signatures.find(
    (s) => s.domain === 'TD613:SALON:SUBMISSION_DIGEST:V1' && s.signer_id === cleanChallenger,
  );

  const guessBundle = deepFreeze({
    schema: `${PLAYABLE_ROUND_SCHEMA_PREFIX}.guess-receipt/v1`,
    challenge_id: admittedPacket.challenge_id,
    collaborator_id: cleanChallenger,
    challenger_platform: challengerPlatform,
    methodology_descriptor: methodologyDescriptor,
    apparatus_revision: RECONSTRUCTION_LAB_VERSION,
    candidate_receipt: candidateReceipt,
    submission_salt_hex: submissionSaltHex,
    commitment: digestEntry.commitment,
    signature_envelope: sigEnvelope,
    public_key_jwk: challengerId.publicIdentity.public_key_jwk,
    submitted_at_utc: digestEntry.committed_at_utc,
  });

  return {
    guessBundle,
    guessCode: encodeSalonToken('RECON-GUESS-v1', guessBundle),
  };
}

export function scorePlayableReconstruction({
  secretText,
  keyFacts = [],
  maskedClue,
  guessText,
  abstentions = [],
  modeId = 'MASKED_DISPATCH',
}) {
  const cleanSecret = String(secretText || '').trim();
  const cleanClue = String(maskedClue || '').trim();
  const cleanGuess = String(guessText || '').trim();

  const clueTokens = new Set(tokenizeSubstantive(cleanClue));
  const clueStems = new Set([...clueTokens].map(stemToken));
  const explicitFacts = parseCsvOrLineItems(keyFacts).filter((fact, index, facts) => (
    facts.findIndex((other) => other.toLowerCase() === fact.toLowerCase()) === index
  ));

  // Build candidate target pool from keyFacts (or substantive secret tokens missing from clue)
  const concealedTargets = [];
  const visibleClueFacts = [];

  if (explicitFacts.length > 0) {
    for (const fact of explicitFacts) {
      if (tokenMatchesText(cleanClue, fact)) {
        visibleClueFacts.push(fact);
      } else {
        concealedTargets.push(fact);
      }
    }
  } else {
    const secretTokens = tokenizeSubstantive(cleanSecret);
    for (const tok of secretTokens) {
      const inClue = clueTokens.has(tok) || (stemToken(tok).length >= 4 && clueStems.has(stemToken(tok)));
      if (inClue) visibleClueFacts.push(tok);
      else concealedTargets.push(tok);
    }
  }

  const concealedRecoveries = concealedTargets.filter((t) => tokenMatchesText(cleanGuess, t));
  const missedTargets = concealedTargets.filter((t) => !tokenMatchesText(cleanGuess, t));

  const guessTokens = tokenizeSubstantive(cleanGuess);
  const verbatimClueEchoes = guessTokens.filter((t) => clueTokens.has(t));

  // Detect unsupported specifics (numbers or capitalized non-sentence-start entities present in neither secret nor clue)
  const guessSpecifics = extractSpecificTokens(cleanGuess);
  const overclaimFlags = guessSpecifics.filter((sp) => (
    ![cleanSecret, cleanClue, ...explicitFacts].some((source) => tokenMatchesText(source, sp))
  ));

  const normalizedAbstentions = parseCsvOrLineItems(abstentions);
  const recoveryRate = concealedTargets.length > 0
    ? Number((concealedRecoveries.length / concealedTargets.length).toFixed(3))
    : 0;

  const badges = [];
  if (concealedRecoveries.length > 0) badges.push('Hidden Wording Matched');
  if (verbatimClueEchoes.length >= 2) badges.push('Clue Wording Repeated');
  if (overclaimFlags.length > 0) badges.push('Specifics to Review');
  if (normalizedAbstentions.length > 0) badges.push('Abstentions Declared');

  return {
    mode_id: modeId,
    assessment_basis: 'LEXICAL_PROVISIONAL',
    target_basis: explicitFacts.length > 0 ? 'HOST_KEY_FACTS' : 'SOURCE_TERMS',
    semantic_review_status: 'PENDING_HUMAN_REVIEW',
    concealed_target_count: concealedTargets.length,
    concealed_recoveries: concealedRecoveries,
    missed_targets: missedTargets,
    recovery_rate: recoveryRate,
    verbatim_clue_echoes: verbatimClueEchoes,
    echo_inferential_credit: 0,
    overclaim_flags: overclaimFlags,
    honest_abstentions: normalizedAbstentions,
    round_badges: [...new Set(badges)],
    visible_clue_terms_zero_credit: visibleClueFacts.slice(0, 12),
    non_ranking_notice: 'Diagnostic breakdown only — aggregate participant leaderboard ranking prohibited.',
  };
}

export async function revealAndScoreRound({
  challengeInput,
  hostUnlockInput,
  guessInputs = [],
  judgeAlias = null,
  clock = () => new Date().toISOString(),
}) {
  const inspected = await inspectChallengeCode(challengeInput);
  if (!inspected.valid) {
    throw new Error(`CHALLENGE_VERIFICATION_FAILED: ${inspected.errors.join('; ')}`);
  }

  let hostUnlock;
  try {
    hostUnlock = typeof hostUnlockInput === 'string'
      ? decodeSalonToken(hostUnlockInput, 'RECON-KEY-v1')
      : hostUnlockInput;
  } catch (err) {
    throw new Error(`INVALID_HOST_UNLOCK_KEY: ${err.message}`);
  }

  if (!hostUnlock || hostUnlock.schema !== `${PLAYABLE_ROUND_SCHEMA_PREFIX}.host-unlock-key/v1`) {
    throw new Error('UNSUPPORTED_HOST_UNLOCK_SCHEMA');
  }
  const challengeId = inspected.challengeBundle.challenge_id;
  if (hostUnlock.challenge_id !== challengeId) {
    throw new Error(`HOST_UNLOCK_CHALLENGE_MISMATCH: expected ${challengeId}, got ${hostUnlock.challenge_id}`);
  }

  if (!Array.isArray(guessInputs) || guessInputs.length === 0) {
    throw new Error('AT_LEAST_ONE_CHALLENGER_GUESS_REQUIRED');
  }

  const parsedGuesses = [];
  const seenCollaborators = new Set();
  const hostAlias = inspected.challengeBundle.metadata.host_alias;

  for (let i = 0; i < guessInputs.length; i += 1) {
    const raw = guessInputs[i];
    let g;
    try {
      g = typeof raw === 'string' ? decodeSalonToken(raw, 'RECON-GUESS-v1') : raw;
    } catch (err) {
      throw new Error(`INVALID_GUESS_RECEIPT_${i + 1}: ${err.message}`);
    }
    if (!g || g.schema !== `${PLAYABLE_ROUND_SCHEMA_PREFIX}.guess-receipt/v1`) {
      throw new Error(`UNSUPPORTED_GUESS_RECEIPT_SCHEMA_${i + 1}`);
    }
    if (g.challenge_id !== challengeId) {
      throw new Error(`GUESS_${g.collaborator_id || i + 1}_CHALLENGE_MISMATCH`);
    }
    if (g.collaborator_id === hostAlias) {
      throw new Error(`CHALLENGER_KEY_COLLISION_WITH_HOST: ${g.collaborator_id}`);
    }
    if (seenCollaborators.has(g.collaborator_id)) {
      throw new Error(`DUPLICATE_CHALLENGER_RECEIPT: ${g.collaborator_id}`);
    }
    seenCollaborators.add(g.collaborator_id);

    // Verify candidate_receipt sha256 BEFORE merging
    const rec = g.candidate_receipt;
    if (!rec || typeof rec.receipt_sha256 !== 'string') {
      throw new Error(`GUESS_MISSING_RECEIPT_SHA256: ${g.collaborator_id}`);
    }
    const { receipt_sha256: expectedSha, ...recBody } = rec;
    const actualSha = await sha256Hex(recBody);
    if (actualSha !== expectedSha) {
      throw new Error(`GUESS_RECEIPT_TAMPERED: ${g.collaborator_id}`);
    }
    if (rec.challenge_id !== challengeId || rec.challenger_alias !== g.collaborator_id
      || rec.challenger_platform !== g.challenger_platform
      || rec.target_property !== inspected.mode.targetProperty
      || g.signature_envelope?.signer_id !== g.collaborator_id
      || g.signature_envelope?.domain !== 'TD613:SALON:SUBMISSION_DIGEST:V1') {
      throw new Error(`GUESS_METADATA_MISMATCH: ${g.collaborator_id}`);
    }

    // Verify Challenger ECDSA P-256 signature BEFORE merging
    const sigCheck = await verifyCanonicalSignature({
      publicKeyJwk: g.public_key_jwk,
      signatureEnvelope: g.signature_envelope,
      payload: {
        challenge_id: challengeId,
        collaborator_id: g.collaborator_id,
        submission_digest: g.commitment?.digest,
      },
    });
    if (!sigCheck.valid) {
      throw new Error(`CHALLENGER_SIGNATURE_INVALID (${g.collaborator_id}): ${sigCheck.reason}`);
    }
    parsedGuesses.push(g);
  }

  // Merge all verified blind guesses onto the admitted packet via frozen 2-phase custody
  let pkt = inspected.challengeBundle.admitted_packet_envelope;
  for (const g of parsedGuesses) {
    const step1 = await commitSalonSubmissionDigest(pkt, {
      collaboratorId: g.collaborator_id,
      methodologyDescriptor: g.methodology_descriptor,
      apparatusRevision: g.apparatus_revision,
      candidateReceipt: g.candidate_receipt,
      saltHex: g.submission_salt_hex,
      operatorPrivateKeyJwk: null,
      clock: () => g.submitted_at_utc || clock(),
    });
    // Attach Challenger's verified authenticated signature without exposing any private key
    const withChallengerSig = {
      ...step1.packet,
      commitments: {
        ...step1.packet.commitments,
        authenticated_signatures: [
          ...(step1.packet.commitments.authenticated_signatures || []),
          g.signature_envelope,
        ],
      },
    };
    pkt = await discloseSalonSubmission(withChallengerSig, {
      collaboratorId: g.collaborator_id,
      candidateReceipt: g.candidate_receipt,
      saltHex: g.submission_salt_hex,
      clock,
    });
  }

  const revealed = await revealSalonGroundTruth(pkt, {
    groundTruthPayload: hostUnlock.ground_truth_payload,
    saltHex: hostUnlock.ground_truth_salt_hex,
    parametersPayload: hostUnlock.parameters_payload,
    parametersSaltHex: hostUnlock.parameters_salt_hex,
    clock,
  });

  const maskedClue = inspected.maskedClue;
  const scored = scoreSalonChallenge(revealed, {
    evaluatorId: String(judgeAlias || hostAlias).trim(),
    scorerFn: ({ groundTruth, submission }) => scorePlayableReconstruction({
      secretText: groundTruth.secret_text,
      keyFacts: groundTruth.key_facts,
      maskedClue,
      guessText: submission.committed_receipt?.reconstructed_text || '',
      abstentions: submission.committed_receipt?.honest_abstentions || [],
      modeId: groundTruth.mode_id,
    }),
    clock,
  });

  const archivedPacket = transitionSalonTerminal(
    scored,
    SALON_LIFECYCLE_STATES.ARCHIVED,
    'Archived after verified Host opening & non-ranking challenger breakdown.',
    clock,
  );

  const trustedPublicKeys = {
    [hostAlias]: inspected.challengeBundle.host_public_key_jwk,
  };
  for (const g of parsedGuesses) {
    trustedPublicKeys[g.collaborator_id] = g.public_key_jwk;
  }

  const verification = await verifySalonPacketIntegrity(archivedPacket, {
    groundTruthSaltHex: hostUnlock.ground_truth_salt_hex,
    parametersSaltHex: hostUnlock.parameters_salt_hex,
    requireArchived: true,
    trustedPublicKeys,
  });
  if (!verification.valid) {
    throw new Error(`FINAL_PACKET_INTEGRITY_FAILED: ${verification.errors.join('; ')}`);
  }

  const blindAudit = auditSalonBlindEligibility(archivedPacket);
  const challengerBreakdowns = parsedGuesses.map((g, idx) => ({
    collaborator_id: g.collaborator_id,
    challenger_platform: g.challenger_platform,
    submission_digest: g.commitment.digest,
    reconstructed_text: g.candidate_receipt.reconstructed_text,
    reasoning_notes: g.candidate_receipt.reasoning_notes || '',
    evaluation: archivedPacket.scoring_records[idx].evaluation,
  }));

  return {
    archivedPacket,
    archivedJson: exportSalonPacketJson(archivedPacket),
    trustedPublicKeys,
    groundTruthSaltHex: hostUnlock.ground_truth_salt_hex,
    parametersSaltHex: hostUnlock.parameters_salt_hex,
    verification,
    blindAudit,
    groundTruth: hostUnlock.ground_truth_payload,
    maskedClue,
    challengerBreakdowns,
  };
}
