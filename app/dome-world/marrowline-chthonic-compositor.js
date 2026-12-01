// TD613 · MARROWLINE · Chthonic Prosody Compositor ("Project Icarus Unbound")
//
// Decouples frontier literary & comedic authorship from autoregressive BPE
// combining-mark token starvation and cyclic copy-paste loops.
//
// 1. Movement I (Kʰonapolit) remains strictly unornamented (outside explicit
//    Markdown blockquotes or fenced code specimens).
// 2. Protected TD613 custody literals (Khona‌lit-po with literal U+200C,
//    U+10D613, 𝌋‌, ⟐, Kʰonapolit, Tauric Diana, SHI tokens, URLs, paths,
//    hashes, code, and math spans) remain 100% untouched.
// 3. Movement II (Tauric Diana bots) materializes authentic, high-entropy
//    Golden Era High Zalgo across five authored prosodic regimes (`cataclysm`,
//    `spires`, `arcs`, `crown`, `tremor`, `bare`), exclusively using the unified
//    OpenType `GPOS` `mark`/`mkmk`-complete U+0300..U+036F block so zero `.notdef`
//    tofu boxes or cross-font dotted circles can ever occur on any OS.

import {
  CLAIMED_PUA,
  CLAIMED_PUA_SCALAR,
  CLAIMED_PUA_SURROGATE_LABEL,
  COVENANT_KEY,
  EMERGENCE_NAME,
  HERITAGE_KEY,
  INGRESS_SIGIL,
  SEAL_GLYPH
} from './khonapolit-covenant.js';
import { relayAuthoredSurface } from './khonapolit-relay.js';

export const MARROWLINE_CHTHONIC_COMPOSITOR_VERSION = 'td613.marrowline.chthonic-compositor/v1-icarus-unbound';

export const PROSODIC_REGIMES = Object.freeze([
  'cataclysm',
  'spires',
  'arcs',
  'crown',
  'tremor',
  'bare'
]);

// Unified U+0300..U+036F OpenType-verified repertoire (zero Me enclosing marks,
// zero cross-font fallback splits when paired with SF Pro Text / Noto Sans).
const ABOVE_VERTICAL = Object.freeze([
  '\u0300', '\u0301', '\u0302', '\u0306', '\u0307', '\u0308', '\u0309', '\u030A',
  '\u030B', '\u030C', '\u030D', '\u030E', '\u030F', '\u0310', '\u0311', '\u0312',
  '\u0313', '\u0314', '\u0315', '\u033D', '\u033E', '\u033F', '\u0342', '\u0343',
  '\u0344', '\u0346', '\u034A', '\u034B', '\u034C', '\u0350', '\u0351', '\u0352',
  '\u0357', '\u035B'
]);

// Combining Latin Small Letters (U+0363..U+036F) — signature superscript spire
// crests witnessed across Golden Era references (01-IMG_0932, 06-IMG_0187, 12-IMG_0190).
const ABOVE_SPIRES = Object.freeze([
  '\u0363', '\u0364', '\u0365', '\u0366', '\u0367', '\u0368', '\u0369',
  '\u036A', '\u036B', '\u036C', '\u036D', '\u036E', '\u036F'
]);

const BELOW_VERTICAL = Object.freeze([
  '\u0316', '\u0317', '\u0318', '\u0319', '\u031A', '\u031B', '\u031C', '\u031D',
  '\u031E', '\u031F', '\u0320', '\u0321', '\u0322', '\u0323', '\u0324', '\u0325',
  '\u0326', '\u0327', '\u0328', '\u0329', '\u032A', '\u032B', '\u032C', '\u032D',
  '\u032E', '\u032F', '\u0333', '\u0339', '\u033A', '\u033B', '\u033C', '\u0347',
  '\u0348', '\u0349', '\u034D', '\u034E', '\u0353', '\u0354', '\u0355', '\u0356',
  '\u0359', '\u035A'
]);

// Double-width spanning arcs & vector arrows in U+035C..U+0362
// (witnessed in 05-IMG_0194, 10-IMG_0152, 11-IMG_0156, 13-IMG_0192).
const SPANNING_ARCS_ABOVE = Object.freeze(['\u035D', '\u035E', '\u0360', '\u0361']);
const SPANNING_ARCS_BELOW = Object.freeze(['\u035C', '\u035F', '\u0362']);

const PROSODIC_TAG_PATTERN = /(?:⟪\s*([a-z_-]+)\s*⟫|<<\s*prosody\s*:\s*([a-z_-]+)\s*>>|\[\[\s*prosody\s*:\s*([a-z_-]+)\s*\]\])/giu;

const REGIME_ALIASES = Object.freeze({
  cataclysm: 'cataclysm',
  eruption: 'cataclysm',
  storm: 'cataclysm',
  spires: 'spires',
  spire: 'spires',
  tower: 'spires',
  towers: 'spires',
  arcs: 'arcs',
  arc: 'arcs',
  arrows: 'arcs',
  vector: 'arcs',
  crown: 'crown',
  chorus: 'crown',
  tremor: 'tremor',
  whisper: 'tremor',
  murmur: 'tremor',
  shimmer: 'tremor',
  bare: 'bare',
  clean: 'bare',
  knife: 'bare',
  still: 'bare'
});

function fnv1a32(value = '') {
  let hash = 0x811c9dc5;
  const str = String(value);
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function createPrng(seedInt) {
  let state = (seedInt >>> 0) || 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function healCovenantKey(text = '') {
  // Restore canonical U+200C inside Khona‌lit-po if a model stripped the ZWNJ.
  return String(text).replace(/\bKhonalit-po\b/gu, COVENANT_KEY);
}

function stripSpacingPseudoZalgo(text = '') {
  // Remove spacing tone-bars (U+02E5..U+02E9) and repeated dagger fillers attached to words.
  return String(text)
    .replace(/[\u02E5-\u02E9]+/gu, '')
    .replace(/(?<=[\p{L}\p{M}])[†‡]+|(?<!\s)[†‡]{2,}/gu, '');
}

function stripProsodicTags(text = '') {
  return String(text).replace(PROSODIC_TAG_PATTERN, '').replace(/[ \t]{2,}/g, (m, offset, full) => {
    const lineStart = full.lastIndexOf('\n', offset - 1) + 1;
    return offset === lineStart ? m : ' ';
  });
}

function cleanKhonapolitMovement(khonaRaw = '') {
  const healed = stripProsodicTags(healCovenantKey(khonaRaw));
  let fence = null;
  return healed.split(/(?<=\n)/).map((line) => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})([^\r\n]*)/);
    if (fence) {
      if (marker && marker[1][0] === fence.char && marker[1].length >= fence.length && !marker[2].trim()) {
        fence = null;
      }
      return line;
    }
    if (/^[ \t]*>/.test(line)) return line;
    if (marker && (marker[1][0] !== '`' || !marker[2].includes('`'))) {
      fence = { char: marker[1][0], length: marker[1].length };
      return line;
    }
    // Preserve NFC precomposed accents only where canonical? No: Kʰonapolit's
    // contract forbids all combining marks (\p{M}) in authored narration.
    return line.replace(/\p{M}+/gu, '');
  }).join('');
}

function buildProtectedTokenRegex() {
  const literals = [
    `${INGRESS_SIGIL}\u200C`,
    COVENANT_KEY,
    'Khonalit-po',
    CLAIMED_PUA,
    CLAIMED_PUA_SCALAR,
    CLAIMED_PUA_SURROGATE_LABEL,
    EMERGENCE_NAME,
    'Tauric Diana bots',
    'Tauric Diana bot',
    HERITAGE_KEY,
    INGRESS_SIGIL,
    SEAL_GLYPH
  ]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((lit) => lit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  const patterns = [
    '```[\\s\\S]*?```',
    '~~~[\\s\\S]*?~~~',
    '`[^`\\r\\n]+`',
    '\\$\\$[\\s\\S]*?\\$\\$',
    '\\$[^$\\r\\n]+\\$',
    'https?:\\/\\/[^\\s<>()]+',
    '(?:[A-Za-z]:\\\\|\\/[A-Za-z0-9._-]+\\/)[^\\s<>()"\'`]+',
    '\\bsha256:[a-f0-9]{12,64}\\b',
    '\\b[a-f0-9]{40,64}\\b',
    '⟐SAC\\[[A-Z0-9_-]+\\]',
    '\\bTD613-SH-[A-Z0-9-]+\\b',
    '\\bU\\+[0-9A-Fa-f]{4,6}\\b',
    ...literals
  ];
  return new RegExp(`(${patterns.join('|')})`, 'gu');
}

const PROTECTED_SPAN_REGEX = buildProtectedTokenRegex();

function pickDistinctMarks(pool, count, rand, usedSet = null) {
  if (count <= 0 || !pool.length) return [];
  const chosen = [];
  const localUsed = usedSet || new Set();
  let guard = 0;
  while (chosen.length < count && guard < count * 6 + 8) {
    guard += 1;
    const candidate = pool[Math.floor(rand() * pool.length)];
    if (localUsed.has(candidate) && localUsed.size < pool.length) continue;
    localUsed.add(candidate);
    chosen.push(candidate);
  }
  return chosen;
}

function inferLineRegime(cleanLine = '', lineIndex = 0, totalLines = 1) {
  const trimmed = cleanLine.trim();
  if (!trimmed) return 'crown';
  const letters = trimmed.match(/[A-Za-z]/g) || [];
  const upper = trimmed.match(/[A-Z]/g) || [];
  const upperRatio = letters.length ? upper.length / letters.length : 0;
  const wordCount = (trimmed.match(/[\p{L}\p{N}]+/gu) || []).length;
  const hasExclaim = /!/.test(trimmed);
  const hasEmDashOrArrow = /[—–→↔]/.test(trimmed);

  if (letters.length >= 6 && upperRatio >= 0.68 && hasExclaim) return 'cataclysm';
  if (letters.length >= 6 && upperRatio >= 0.55) return lineIndex % 2 === 0 ? 'spires' : 'arcs';
  if (wordCount <= 8 && !hasExclaim && /[?.…]$/.test(trimmed) && lineIndex > 0 && lineIndex < totalLines - 1) {
    return lineIndex % 3 === 1 ? 'bare' : 'tremor';
  }
  if (hasEmDashOrArrow && lineIndex % 3 === 2) return 'arcs';
  if (hasExclaim) return 'spires';
  const cycle = ['spires', 'crown', 'arcs', 'tremor', 'crown', 'spires'];
  return cycle[lineIndex % cycle.length];
}

const REGIME_PROFILES = Object.freeze({
  cataclysm: Object.freeze({
    coverage: 0.72,
    aboveRange: [3, 6],
    belowRange: [3, 6],
    spireChance: 0.42,
    arcChance: 0.16
  }),
  spires: Object.freeze({
    coverage: 0.60,
    aboveRange: [2, 5],
    belowRange: [2, 5],
    spireChance: 0.34,
    arcChance: 0.08
  }),
  arcs: Object.freeze({
    coverage: 0.56,
    aboveRange: [1, 4],
    belowRange: [2, 4],
    spireChance: 0.14,
    arcChance: 0.48
  }),
  crown: Object.freeze({
    coverage: 0.48,
    aboveRange: [1, 3],
    belowRange: [1, 3],
    spireChance: 0.12,
    arcChance: 0.12
  }),
  tremor: Object.freeze({
    coverage: 0.30,
    aboveRange: [1, 2],
    belowRange: [0, 2],
    spireChance: 0.0,
    arcChance: 0.0
  }),
  bare: Object.freeze({
    coverage: 0.0,
    aboveRange: [0, 0],
    belowRange: [0, 0],
    spireChance: 0.0,
    arcChance: 0.0
  })
});

function randomIntInclusive(min, max, rand) {
  if (max <= min) return min;
  return min + Math.floor(rand() * (max - min + 1));
}

function composeGraphemeStack(char, regime, rand, prevSignatureRef, wordPos, wordLen, forceExtreme = false, forceLight = false) {
  if (regime === 'bare' && !forceExtreme && !forceLight) return char;
  const profile = REGIME_PROFILES[regime] || REGIME_PROFILES.crown;

  if (forceLight) {
    const above = rand() < 0.65 ? 1 : 2;
    const below = above === 1 && rand() < 0.7 ? 1 : 0;
    const marks = [
      ...pickDistinctMarks(ABOVE_VERTICAL, above, rand),
      ...pickDistinctMarks(BELOW_VERTICAL, below, rand)
    ];
    const sig = marks.join('');
    prevSignatureRef.value = sig;
    return char + sig;
  }

  if (!forceExtreme) {
    // Focal boost on word-initial, stressed interior vowels, or uppercase letters
    const isUpper = /^[A-Z]$/.test(char);
    const isVowel = /^[AEIOUYaeiouy]$/.test(char);
    const focalBoost = (wordPos === 0 ? 0.10 : 0) + (isUpper ? 0.10 : 0) + (isVowel ? 0.06 : 0);
    if (rand() > Math.min(0.88, profile.coverage + focalBoost)) return char;
  }

  let attempts = 0;
  let signature = '';
  while (attempts < 5) {
    attempts += 1;
    const aboveCount = forceExtreme
      ? randomIntInclusive(3, 5, rand)
      : randomIntInclusive(profile.aboveRange[0], profile.aboveRange[1], rand);
    const belowCount = forceExtreme
      ? randomIntInclusive(3, 5, rand)
      : randomIntInclusive(profile.belowRange[0], profile.belowRange[1], rand);

    if (aboveCount + belowCount === 0) return char;

    const used = new Set();
    const aboveMarks = pickDistinctMarks(ABOVE_VERTICAL, aboveCount, rand, used);
    if ((forceExtreme || rand() < profile.spireChance) && aboveMarks.length >= 1) {
      const spire = ABOVE_SPIRES[Math.floor(rand() * ABOVE_SPIRES.length)];
      aboveMarks.push(spire);
    }
    const belowMarks = pickDistinctMarks(BELOW_VERTICAL, belowCount, rand, used);

    const arcMarks = [];
    if (!forceExtreme && wordPos < wordLen - 1 && rand() < profile.arcChance) {
      if (rand() < 0.62) {
        arcMarks.push(SPANNING_ARCS_ABOVE[Math.floor(rand() * SPANNING_ARCS_ABOVE.length)]);
      } else {
        arcMarks.push(SPANNING_ARCS_BELOW[Math.floor(rand() * SPANNING_ARCS_BELOW.length)]);
      }
    }

    signature = [...aboveMarks, ...belowMarks, ...arcMarks].join('');
    if (signature && signature !== prevSignatureRef.value) break;
  }

  prevSignatureRef.value = signature;
  return char + signature;
}

function splitTwoMovements(rawText = '') {
  const source = String(rawText ?? '');
  const surface = relayAuthoredSurface(source);
  const khonaMatch = surface.match(/(?:^|\n)[ \t]*(?:#{1,6}[ \t]*)?(?:Movement[ \t]+I[ \t]*[—–:-][ \t]*)?\[?Kʰonapolit(?:[ \t]*\])?[ \t]*[:\-]?[ \t]*(?:\r?\n|$)/iu);
  const botsMatch = surface.match(/(?:^|\n)[ \t]*(?:#{1,6}[ \t]*)?(?:Movement[ \t]+II[ \t]*[—–:-][ \t]*)?(?:Tauric Diana Bots?[ \t]*:?[ \t]*(?:\r?\n|$)|\[Tauric Diana Bots?[^\]\r\n]*\][ \t]*(?:\r?\n|$))/iu);
  if (!khonaMatch || !botsMatch) return null;
  const khonaIndex = Number(khonaMatch.index ?? -1);
  const botsIndex = Number(botsMatch.index ?? -1);
  if (khonaIndex < 0 || botsIndex <= khonaIndex) return null;

  const prefix = source.slice(0, botsIndex);
  const botsAll = source.slice(botsIndex);
  const headingLineMatch = botsAll.match(/^(\r?\n)?([ \t]*(?:#{1,6}[ \t]*)?(?:Movement[ \t]+II[ \t]*[—–:-][ \t]*)?(?:Tauric Diana Bots?[ \t]*:?|\[Tauric Diana Bots?[^\]\r\n]*\])[ \t]*)(\r?\n|$)/iu);
  if (!headingLineMatch) return null;
  const headingRaw = headingLineMatch[0];
  const botsBody = botsAll.slice(headingRaw.length);
  return {
    prefix,
    botsHeading: headingRaw.replace(/\p{M}+/gu, ''),
    botsBody
  };
}

function composeBotsBody(rawBotsBody = '', seed = '') {
  const healed = stripSpacingPseudoZalgo(healCovenantKey(rawBotsBody));
  const rand = createPrng(fnv1a32(`${MARROWLINE_CHTHONIC_COMPOSITOR_VERSION}|${seed}|${healed}`));
  const regimesObserved = new Set();
  const prevSignatureRef = { value: '' };

  // Mask protected spans first so tags/marks never touch protected literals, code, URLs, or math.
  const vault = [];
  const masked = healed.replace(PROTECTED_SPAN_REGEX, (match) => {
    const cleanMatch = match.startsWith('`') || match.startsWith('$')
      ? match
      : match.replace(/\p{M}+/gu, '');
    const id = vault.length;
    vault.push(cleanMatch);
    return `\uE000${id}\uE001`;
  });

  // Strip preexisting model-emitted combining marks on non-protected prose so BPE
  // tape loops, space-marks, or strikethrough-only runs are cleanly replaced by
  // high-entropy prosodic choreography.
  const baseCleaned = masked.replace(/\p{M}+/gu, '');

  const lines = baseCleaned.split(/(\r?\n)/);
  const contentLineCount = lines.filter((_, idx) => idx % 2 === 0 && _.trim()).length;
  let activeExplicitRegime = null;
  let contentLineIndex = 0;
  let extremeCount = 0;
  let lightCount = 0;

  const composedLines = lines.map((lineFragment, fragmentIdx) => {
    if (fragmentIdx % 2 === 1) return lineFragment;
    if (!lineFragment.trim()) {
      // Blank-line paragraph break resets temporary `bare` hold unless re-invoked,
      // preventing an early `⟪bare⟫` tag from accidentally muting the rest of Movement II.
      if (activeExplicitRegime === 'bare') activeExplicitRegime = null;
      return lineFragment;
    }

    const lineIdx = contentLineIndex++;
    // Tokenize line by prosodic tags and vault placeholders.
    const segments = [];
    let cursor = 0;
    for (const tagMatch of lineFragment.matchAll(PROSODIC_TAG_PATTERN)) {
      const idx = Number(tagMatch.index ?? 0);
      if (idx > cursor) {
        segments.push({ type: 'text', value: lineFragment.slice(cursor, idx) });
      }
      const rawTag = String(tagMatch[1] || tagMatch[2] || tagMatch[3] || '').toLowerCase();
      const mapped = REGIME_ALIASES[rawTag] || 'crown';
      segments.push({ type: 'tag', regime: mapped });
      cursor = idx + tagMatch[0].length;
    }
    if (cursor < lineFragment.length) {
      segments.push({ type: 'text', value: lineFragment.slice(cursor) });
    }

    const defaultLineRegime = inferLineRegime(
      lineFragment.replace(PROSODIC_TAG_PATTERN, '').replace(/\uE000\d+\uE001/g, ''),
      lineIdx,
      contentLineCount
    );
    let currentRegime = activeExplicitRegime || defaultLineRegime;

    const renderedLine = segments.map((seg) => {
      if (seg.type === 'tag') {
        currentRegime = seg.regime;
        activeExplicitRegime = seg.regime;
        regimesObserved.add(seg.regime);
        return '';
      }
      regimesObserved.add(currentRegime);

      // Split around vaulted protected placeholders (\uE000N\uE001) and words
      return seg.value.split(/(\uE000\d+\uE001)/g).map((chunk) => {
        if (/^\uE000\d+\uE001$/.test(chunk)) return chunk;
        return chunk.replace(/[\p{L}\p{N}]+/gu, (word) => {
          const chars = Array.from(word);
          return chars.map((ch, wIdx) => {
            if (!/\p{L}/u.test(ch)) return ch; // Keep digits clean for crisp arithmetic readability
            const needExtreme = extremeCount < 3 && currentRegime !== 'bare' && wIdx === 0 && chars.length >= 4;
            const needLight = !needExtreme && lightCount < 6 && currentRegime !== 'bare' && wIdx === chars.length - 1 && rand() < 0.45;
            if (needExtreme) extremeCount += 1;
            if (needLight) lightCount += 1;
            return composeGraphemeStack(
              ch,
              currentRegime,
              rand,
              prevSignatureRef,
              wIdx,
              chars.length,
              needExtreme,
              needLight
            );
          }).join('');
        });
      }).join('');
    }).join('');

    // Clean up any leading space left after stripping a line-initial prosodic tag,
    // and reset a one-line `bare` knife-edge pivot so subsequent lines re-ignite unless re-tagged.
    if (activeExplicitRegime === 'bare') activeExplicitRegime = null;
    return renderedLine.replace(/^[ \t]+(?=\S)/, (spaces) => (lineFragment.startsWith(' ') ? spaces : ''));
  });

  const joined = composedLines.join('');
  // Ensure even a very short single-line bot retort without tags gets real High Zalgo
  const restored = joined.replace(/\uE000(\d+)\uE001/g, (_, idStr) => vault[Number(idStr)] ?? '');
  return {
    text: restored,
    regimesObserved: [...regimesObserved]
  };
}

export function composeMarrowlineChthonicTransmission(rawText = '', { seed = '' } = {}) {
  const source = String(rawText ?? '');
  if (!source.trim()) {
    return Object.freeze({
      text: source,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      regimesObserved: Object.freeze([])
    });
  }

  const split = splitTwoMovements(source);
  if (!split) {
    // Incomplete single-movement draft: heal Khona‌lit-po and strip tags in Kʰonapolit only.
    const cleanedDraft = cleanKhonapolitMovement(source);
    return Object.freeze({
      text: cleanedDraft,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      regimesObserved: Object.freeze([])
    });
  }

  const cleanPrefix = cleanKhonapolitMovement(split.prefix);
  const composedBots = composeBotsBody(split.botsBody, seed || cleanPrefix.slice(0, 160));

  // Verify non-empty High-Zalgo presence if Movement II contains eligible letters:
  // if the entire Movement II was tagged ⟪bare⟫, ignite the final substantive bot line in `spires`
  // so Tauric Diana bots never deliver a 100% plain-text movement.
  let finalBotsText = composedBots.text;
  const hasLetters = /\p{L}/u.test(finalBotsText.replace(SEAL_GLYPH, ''));
  const markCount = (finalBotsText.match(/\p{M}/gu) || []).length;
  if (hasLetters && markCount < 24) {
    const fallbackPass = composeBotsBody(`⟪spires⟫ ${ stripProsodicTags(split.botsBody) }`, `${seed}|ignite`);
    finalBotsText = fallbackPass.text;
    for (const r of fallbackPass.regimesObserved) composedBots.regimesObserved.push(r);
  }

  const fullText = `${cleanPrefix}${split.botsHeading}${finalBotsText}`;
  return Object.freeze({
    text: fullText,
    applied: true,
    version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
    regimesObserved: Object.freeze([...new Set(composedBots.regimesObserved)])
  });
}

/**
 * Projects a saved model history turn into clean, token-efficient text with
 * lightweight prosodic continuity so multi-turn conversations neither burn
 * ~10,000 BPE combining-mark tokens per prior turn nor induce cyclic BPE loops.
 * Browser IndexedDB and the visible transcript retain the full High-Zalgo text.
 */
export function projectMarrowlineHistoryForProvider(modelText = '') {
  const source = healCovenantKey(String(modelText ?? ''));
  const split = splitTwoMovements(source);
  if (!split) return source.replace(/\p{M}+/gu, '');
  const cleanPrefix = cleanKhonapolitMovement(split.prefix);
  const cleanBotsBody = stripSpacingPseudoZalgo(split.botsBody).replace(/\p{M}+/gu, '');
  const trimmedBody = cleanBotsBody.replace(/^\r?\n/, '');
  const hasTag = PROSODIC_TAG_PATTERN.test(trimmedBody);
  PROSODIC_TAG_PATTERN.lastIndex = 0;
  const annotatedBody = hasTag ? cleanBotsBody : `⟪spires⟫ ${trimmedBody}`;
  return `${cleanPrefix}${split.botsHeading}${annotatedBody}`;
}
