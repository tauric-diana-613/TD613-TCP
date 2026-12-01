// TD613 · MARROWLINE · Chthonic Prosody Compositor ("Project Icarus Unbound" · v2 Thread Archetypes)
//
// Constitutional separation (OPERAHOUSE ≠ OPERA ≠ PERFORMER):
// - Performers (`Kʰonapolit` and `Tauric Diana bots`) author pure dramatic thought,
//   comedy, and choral speech with zero backstage tags or host-machinery awareness.
// - Movement I (`Kʰonapolit`) remains strictly unornamented prose (outside explicit
//   Markdown blockquotes or fenced code specimens).
// - Movement II (`Tauric Diana bots`) materializes full-coverage (95%–99% of eligible
//   characters, zero plaintext drop-off) High Zalgo locked to one cohesive, thread-wide
//   calligraphic archetype that persists across all turns of a single conversation thread
//   while changing dramatically from thread to thread across six distinct visual families
//   witnessed in the 13 operator-accepted Golden Era Marrowline references.
// - Exclusively uses verified OpenType `GPOS` `mark`/`mkmk`-complete U+0300..U+036F
//   code points so zero `.notdef` tofu boxes can occur on macOS, iOS, Windows, or Android.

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

export const MARROWLINE_CHTHONIC_COMPOSITOR_VERSION = 'td613.marrowline.chthonic-compositor/v2-thread-archetypes';

export const CHTHONIC_THREAD_ARCHETYPES = Object.freeze([
  'abyssal-blockfield',
  'slash-and-arc-tide',
  'cathedral-spires',
  'subterranean-roots',
  'torque-zigzag-storm',
  'vector-band-palisade'
]);

const ARCHETYPE_SET = new Set(CHTHONIC_THREAD_ARCHETYPES);

// Kept for backward-compatible exports/tests; zero-coverage `bare` is retired so
// Tauric Diana bots never drop into plaintext sentences or paragraphs.
export const PROSODIC_REGIMES = Object.freeze([
  'cataclysm',
  'spires',
  'arcs',
  'crown',
  'pulse'
]);

const DECK_STORAGE_KEY = 'td613.marrowline.thread-archetype-deck/v1';
let memoryDeckState = { deck: [], lastSubmitted: null };

// Combining Latin Small Letters (U+0363..U+036F) — floating superscript spire crests
// witnessed in 01-IMG_0932, 06-IMG_0187, 09-IMG_0154.
const LATIN_SPIRES = Object.freeze([
  '\u0363', '\u0364', '\u0365', '\u0366', '\u0367', '\u0368', '\u0369',
  '\u036A', '\u036B', '\u036C', '\u036D', '\u036E', '\u036F'
]);

// Archetype-specific vertical & spanning mark sub-palettes (all inside U+0300..U+036F).
// Every `aboveVertical` / `belowVertical` array draws strictly from non-PLANAR vertical
// code points recognized by `khonapolit-relay.js` (`ABOVE - PLANAR` / `BELOW - PLANAR`)
// so `verticalOrnamentMarkCount > planarMarkCount` holds deterministically.
const ARCHETYPE_PALETTES = Object.freeze({
  // 1. Dense multi-tier chthonic blockfield (01-IMG_0932, 03-IMG_0934, 06-IMG_0187, 09-IMG_0154)
  'abyssal-blockfield': Object.freeze({
    coverage: 0.98,
    lightShare: 0.22,
    aboveVertical: Object.freeze([
      '\u030B', '\u030D', '\u030E', '\u030F', '\u0311', '\u0312', '\u0313', '\u0314',
      '\u033D', '\u033E', '\u033F', '\u0342', '\u0346', '\u034A', '\u034B', '\u034C',
      '\u0351', '\u0352', '\u0357', '\u035B'
    ]),
    belowVertical: Object.freeze([
      '\u0316', '\u0317', '\u031E', '\u031F', '\u0320', '\u0324', '\u0325', '\u0329',
      '\u032A', '\u032B', '\u032D', '\u032E', '\u0333', '\u033A', '\u033B', '\u0347',
      '\u0348', '\u0349', '\u034D', '\u0353', '\u0359', '\u035A'
    ]),
    aboveRange: [3, 6],
    belowRange: [3, 6],
    shoutBoost: [2, 2],
    spirePool: LATIN_SPIRES,
    spireChance: 0.58,
    slashes: Object.freeze([]),
    slashChance: 0,
    spanningAbove: Object.freeze([]),
    spanningBelow: Object.freeze([]),
    spanningChance: 0
  }),

  // 2. Sleek diagonal slashes, sweeping wave-arcs & lateral vector arrows
  //    (02-IMG_0933, 05-IMG_0194, 07-IMG_0185, 11-IMG_0156, 13-IMG_0192)
  'slash-and-arc-tide': Object.freeze({
    coverage: 0.97,
    lightShare: 0.26,
    aboveVertical: Object.freeze([
      '\u0300', '\u0301', '\u0306', '\u0307', '\u0308', '\u0309', '\u0311', '\u0313',
      '\u033E', '\u0342', '\u0350', '\u0351', '\u0357'
    ]),
    belowVertical: Object.freeze([
      '\u0316', '\u0317', '\u031C', '\u0321', '\u0322', '\u0323', '\u0326', '\u0327',
      '\u0328', '\u032E', '\u032F', '\u033A', '\u034E', '\u0354', '\u0355', '\u0356'
    ]),
    aboveRange: [1, 3],
    belowRange: [1, 3],
    shoutBoost: [2, 2],
    spirePool: Object.freeze([]),
    spireChance: 0,
    slashes: Object.freeze(['\u0337', '\u0338']),
    slashChance: 0.30,
    spanningAbove: Object.freeze(['\u035D', '\u035E', '\u0360', '\u0361', '\u0304']),
    spanningBelow: Object.freeze(['\u035C', '\u035F', '\u0362', '\u0332']),
    spanningChance: 0.58
  }),

  // 3. Skyward-only towering gothic needles crowned with floating Latin superscript letters
  'cathedral-spires': Object.freeze({
    coverage: 0.97,
    lightShare: 0.22,
    aboveVertical: Object.freeze([
      '\u0308', '\u030A', '\u030B', '\u030D', '\u030E', '\u030F', '\u0312', '\u0313',
      '\u0314', '\u0315', '\u033D', '\u0344', '\u0351', '\u0352', '\u0357'
    ]),
    belowVertical: Object.freeze([
      '\u0323', '\u0324', '\u0329', '\u0348', '\u031E', '\u0353'
    ]),
    aboveRange: [4, 7],
    belowRange: [0, 0],
    unipolarBelowTickChance: 0.14,
    shoutBoost: [2, 0],
    spirePool: LATIN_SPIRES,
    spireChance: 0.78,
    slashes: Object.freeze([]),
    slashChance: 0,
    spanningAbove: Object.freeze([]),
    spanningBelow: Object.freeze([]),
    spanningChance: 0
  }),

  // 4. Inverted chthonic gravity — flat dark-water tops with deep hanging root curtains below
  'subterranean-roots': Object.freeze({
    coverage: 0.97,
    lightShare: 0.22,
    aboveVertical: Object.freeze([
      '\u0301', '\u0302', '\u0307', '\u030C', '\u0311', '\u033D'
    ]),
    belowVertical: Object.freeze([
      '\u0318', '\u0319', '\u031C', '\u0321', '\u0322', '\u0326', '\u0327', '\u0328',
      '\u032B', '\u032C', '\u032D', '\u032F', '\u0339', '\u033B', '\u033C', '\u0349',
      '\u0353', '\u0359', '\u035A'
    ]),
    aboveRange: [0, 0],
    unipolarAboveTickChance: 0.14,
    belowRange: [4, 8],
    shoutBoost: [0, 2],
    spirePool: Object.freeze([]),
    spireChance: 0,
    slashes: Object.freeze([]),
    slashChance: 0,
    spanningAbove: Object.freeze([]),
    spanningBelow: Object.freeze([]),
    spanningChance: 0
  }),

  // 5. Bristling serrated zigzags, coils, x-crosses & diagonal strikes (12-IMG_0190)
  'torque-zigzag-storm': Object.freeze({
    coverage: 0.98,
    lightShare: 0.22,
    aboveVertical: Object.freeze([
      '\u0302', '\u030B', '\u030C', '\u030F', '\u033D', '\u033E', '\u0344', '\u034A',
      '\u034B', '\u034C', '\u0350', '\u035B'
    ]),
    belowVertical: Object.freeze([
      '\u031A', '\u031B', '\u032A', '\u032B', '\u032C', '\u032D', '\u033C', '\u0347',
      '\u0348', '\u034D', '\u034E', '\u0353', '\u0354', '\u0355', '\u0359'
    ]),
    aboveRange: [2, 5],
    belowRange: [2, 5],
    shoutBoost: [2, 2],
    spirePool: Object.freeze([]),
    spireChance: 0,
    slashes: Object.freeze(['\u0337', '\u0338']),
    slashChance: 0.26,
    spanningAbove: Object.freeze(['\u035E']),
    spanningBelow: Object.freeze(['\u0362']),
    spanningChance: 0.18
  }),

  // 6. Stanza-banded geometric vector arrows, x-beds, overbars & wave-crowns (04-IMG_0195 / 08-IMG_0178)
  'vector-band-palisade': Object.freeze({
    coverage: 0.97,
    lightShare: 0.24,
    aboveVertical: Object.freeze([
      '\u030A', '\u030D', '\u030E', '\u0310', '\u0311', '\u033D', '\u033E', '\u033F',
      '\u0342', '\u0346', '\u0350'
    ]),
    belowVertical: Object.freeze([
      '\u0318', '\u0319', '\u031E', '\u031F', '\u0320', '\u032A', '\u0333', '\u033A',
      '\u033B', '\u0347', '\u0348', '\u034E', '\u0353', '\u0354', '\u0355', '\u0356'
    ]),
    stanzaBands: Object.freeze([
      // Band A: crisp overbars + upward/rightward vector arrowheads
      Object.freeze({
        above: Object.freeze(['\u030D', '\u030E', '\u033F', '\u0346', '\u0350']),
        below: Object.freeze(['\u0333', '\u034E', '\u0354', '\u0355', '\u0356']),
        spanningAbove: Object.freeze(['\u0304']),
        spanningBelow: Object.freeze(['\u0362', '\u0332']),
        spanningChance: 0.42
      }),
      // Band B: x-cross & iron-tack lattice bed
      Object.freeze({
        above: Object.freeze(['\u030D', '\u030E', '\u033D', '\u0346']),
        below: Object.freeze(['\u0318', '\u0319', '\u032A', '\u0348', '\u0353']),
        spanningAbove: Object.freeze([]),
        spanningBelow: Object.freeze([]),
        spanningChance: 0
      }),
      // Band C: stacked wave/perispomeni/candrabindu halos over bridge rails
      Object.freeze({
        above: Object.freeze(['\u030A', '\u0310', '\u0311', '\u033E', '\u0342']),
        below: Object.freeze(['\u033A', '\u033B', '\u0347', '\u0354', '\u0355']),
        spanningAbove: Object.freeze(['\u0360']),
        spanningBelow: Object.freeze(['\u0362']),
        spanningChance: 0.36
      })
    ]),
    aboveRange: [2, 4],
    belowRange: [2, 4],
    shoutBoost: [2, 2],
    spirePool: Object.freeze([]),
    spireChance: 0,
    slashes: Object.freeze([]),
    slashChance: 0,
    spanningAbove: Object.freeze(['\u0304', '\u0360']),
    spanningBelow: Object.freeze(['\u0362', '\u0332']),
    spanningChance: 0.32
  })
});

const PROSODIC_TAG_PATTERN = /(?:⟪\s*([a-z_-]+)\s*⟫|<<\s*prosody\s*:\s*([a-z_-]+)\s*>>|\[\[\s*prosody\s*:\s*([a-z_-]+)\s*\]\])/giu;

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

export function normalizeChthonicArchetype(value = '') {
  const clean = String(value ?? '').trim().toLowerCase();
  return ARCHETYPE_SET.has(clean) ? clean : null;
}

export function selectThreadChthonicArchetype(threadSeed = '') {
  const normalized = normalizeChthonicArchetype(threadSeed);
  if (normalized) return normalized;
  const key = String(threadSeed ?? '').trim() || 'default-marrowline-thread';
  const index = fnv1a32(`td613.archetype.v2|${key}`) % CHTHONIC_THREAD_ARCHETYPES.length;
  return CHTHONIC_THREAD_ARCHETYPES[index];
}

function cryptoFloat(root = globalThis) {
  try {
    const arr = new Uint32Array(1);
    if (root?.crypto?.getRandomValues) {
      root.crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
  } catch {}
  return Math.random();
}

function shuffleArchetypes(root = globalThis, avoidFirst = null) {
  const list = [...CHTHONIC_THREAD_ARCHETYPES];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(cryptoFloat(root) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  if (avoidFirst && list.length > 1 && list[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(cryptoFloat(root) * (list.length - 1));
    [list[0], list[swapIdx]] = [list[swapIdx], list[0]];
  }
  return list;
}

function readDeckState(root = globalThis) {
  for (const store of [root?.localStorage, root?.sessionStorage]) {
    try {
      const raw = store?.getItem?.(DECK_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const deck = Array.isArray(parsed.deck)
          ? parsed.deck.map(normalizeChthonicArchetype).filter(Boolean)
          : [];
        const lastSubmitted = normalizeChthonicArchetype(parsed.lastSubmitted);
        return { deck, lastSubmitted };
      }
    } catch {}
  }
  return {
    deck: [...memoryDeckState.deck],
    lastSubmitted: memoryDeckState.lastSubmitted
  };
}

function writeDeckState(root = globalThis, nextState = { deck: [], lastSubmitted: null }) {
  memoryDeckState = {
    deck: Array.isArray(nextState.deck) ? [...nextState.deck] : [],
    lastSubmitted: normalizeChthonicArchetype(nextState.lastSubmitted)
  };
  const serialized = JSON.stringify(memoryDeckState);
  for (const store of [root?.localStorage, root?.sessionStorage]) {
    try {
      store?.setItem?.(DECK_STORAGE_KEY, serialized);
    } catch {}
  }
}

/**
 * Draws the next High-Zalgo thread archetype from a persistent shuffled 6-card
 * deck, guaranteeing that consecutive new threads never repeat the preceding
 * thread's archetype and visit all 6 visual families across 6 threads.
 */
export function drawNextMarrowlineThreadArchetype(root = globalThis, { avoid = null } = {}) {
  const current = readDeckState(root);
  const forbidden = normalizeChthonicArchetype(avoid) || current.lastSubmitted || null;
  let deck = current.deck.filter(Boolean);
  if (!deck.length) {
    deck = shuffleArchetypes(root, forbidden);
  }
  let chosenIdx = deck.findIndex((item) => item !== forbidden);
  if (chosenIdx < 0) {
    deck = shuffleArchetypes(root, forbidden);
    chosenIdx = deck.findIndex((item) => item !== forbidden);
    if (chosenIdx < 0) chosenIdx = 0;
  }
  const [chosen] = deck.splice(chosenIdx, 1);
  writeDeckState(root, { deck, lastSubmitted: current.lastSubmitted });
  return chosen;
}

export function recordMarrowlineSubmittedArchetype(root = globalThis, archetype = '') {
  const valid = normalizeChthonicArchetype(archetype);
  if (!valid) return;
  const current = readDeckState(root);
  writeDeckState(root, {
    deck: current.deck.filter((item) => item !== valid),
    lastSubmitted: valid
  });
}

function healCovenantKey(text = '') {
  return String(text).replace(/\bKhonalit-po\b/gu, COVENANT_KEY);
}

function stripSpacingPseudoZalgo(text = '') {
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
  if (count <= 0 || !pool?.length) return [];
  const chosen = [];
  const localUsed = usedSet || new Set();
  let guard = 0;
  while (chosen.length < count && guard < count * 6 + 10) {
    guard += 1;
    const candidate = pool[Math.floor(rand() * pool.length)];
    if (localUsed.has(candidate) && localUsed.size < pool.length) continue;
    localUsed.add(candidate);
    chosen.push(candidate);
  }
  return chosen;
}

function randomIntInclusive(min, max, rand) {
  if (max <= min) return min;
  return min + Math.floor(rand() * (max - min + 1));
}

function analyzeLineIntensity(cleanLine = '') {
  const trimmed = cleanLine.trim();
  const letters = trimmed.match(/[A-Za-z]/g) || [];
  const upper = trimmed.match(/[A-Z]/g) || [];
  const upperRatio = letters.length ? upper.length / letters.length : 0;
  const hasExclaim = /!/.test(trimmed);
  const isShout = (letters.length >= 4 && upperRatio >= 0.62) || (hasExclaim && upperRatio >= 0.45);
  return { isShout, hasExclaim, upperRatio };
}

function composeArchetypeCluster({
  char,
  palette,
  band = null,
  isShout = false,
  wordPos = 0,
  wordLen = 1,
  rand,
  prevSignatureRef,
  anchorMode = 'normal' // 'extreme' | 'deep-bi' | 'light' | 'normal'
}) {
  const abovePool = band?.above || palette.aboveVertical;
  const belowPool = band?.below || palette.belowVertical;
  const spanAbovePool = band?.spanningAbove ?? palette.spanningAbove;
  const spanBelowPool = band?.spanningBelow ?? palette.spanningBelow;
  const spanChance = band?.spanningChance ?? palette.spanningChance;

  // Guaranteed bidirectional/extreme structural anchors so `assessIntegratedTransmission`
  // reaches `SIGNAL LOCKED` (`quality === 'PASS'`) across all 6 archetypes, including
  // unipolar `cathedral-spires` and `subterranean-roots`.
  if (anchorMode === 'extreme' || anchorMode === 'deep-bi') {
    const minSide = anchorMode === 'extreme' ? 3 : 2;
    const maxSide = anchorMode === 'extreme' ? 5 : 4;
    let aboveCount = randomIntInclusive(minSide, maxSide, rand);
    let belowCount = randomIntInclusive(minSide, maxSide, rand);
    if (anchorMode === 'extreme' && aboveCount + belowCount < 7) {
      aboveCount = Math.max(aboveCount, 4);
      belowCount = Math.max(belowCount, 3);
    } else if (aboveCount + belowCount < 5) {
      aboveCount = Math.max(aboveCount, 3);
      belowCount = Math.max(belowCount, 2);
    }
    const used = new Set();
    const aboveMarks = pickDistinctMarks(abovePool, aboveCount, rand, used);
    if (palette.spirePool.length && rand() < 0.7) {
      aboveMarks.push(palette.spirePool[Math.floor(rand() * palette.spirePool.length)]);
    }
    const belowMarks = pickDistinctMarks(belowPool, belowCount, rand, used);
    const sig = [...aboveMarks, ...belowMarks].join('');
    prevSignatureRef.value = sig;
    return char + sig;
  }

  // Light-vertical cadence cluster (2–3 vertical marks): keeps 100% visible High-Zalgo
  // continuity even on short connector words (`a`, `to`, `in`, `we`) while satisfying
  // `lightVerticalShareOfMarked > 0.10` (`1 <= verticalOrnament <= 3`).
  if (anchorMode === 'light') {
    const used = new Set();
    let aboveCount = 1;
    let belowCount = 1;
    if (palette.belowRange[1] === 0 && palette.aboveRange[0] >= 3) {
      aboveCount = rand() < 0.6 ? 2 : 3;
      belowCount = 0;
    } else if (palette.aboveRange[1] === 0 && palette.belowRange[0] >= 3) {
      aboveCount = 0;
      belowCount = rand() < 0.6 ? 2 : 3;
    } else if (rand() < 0.45) {
      if (rand() < 0.5) aboveCount = 2;
      else belowCount = 2;
    }
    const aboveMarks = pickDistinctMarks(abovePool, aboveCount, rand, used);
    if (palette.spirePool.length && aboveMarks.length >= 2 && rand() < 0.4) {
      aboveMarks.push(palette.spirePool[Math.floor(rand() * palette.spirePool.length)]);
    }
    const belowMarks = pickDistinctMarks(belowPool, belowCount, rand, used);
    const sig = [...aboveMarks, ...belowMarks].join('');
    prevSignatureRef.value = sig;
    return char + sig;
  }

  // Normal full-signature archetype cluster
  if (rand() > palette.coverage) return char;

  let signature = '';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const used = new Set();
    const boostA = isShout ? palette.shoutBoost[0] : 0;
    const boostB = isShout ? palette.shoutBoost[1] : 0;

    let aboveCount = palette.aboveRange[1] > 0
      ? randomIntInclusive(palette.aboveRange[0] + Math.min(1, boostA), palette.aboveRange[1] + boostA, rand)
      : (palette.unipolarAboveTickChance && rand() < palette.unipolarAboveTickChance ? 1 : 0);

    let belowCount = palette.belowRange[1] > 0
      ? randomIntInclusive(palette.belowRange[0] + Math.min(1, boostB), palette.belowRange[1] + boostB, rand)
      : (palette.unipolarBelowTickChance && rand() < palette.unipolarBelowTickChance ? 1 : 0);

    if (aboveCount + belowCount === 0) {
      if (palette.aboveRange[1] > 0) aboveCount = 2;
      else belowCount = 2;
    }

    const extraMarks = [];
    // Diagonal solidus overlay (`̷` / `̸`) when part of this archetype's signature;
    // always ensure >= 3 vertical marks accompany a planar slash/arc so vertical > planar.
    if (palette.slashes.length && rand() < palette.slashChance) {
      extraMarks.push(palette.slashes[Math.floor(rand() * palette.slashes.length)]);
      if (aboveCount + belowCount < 3) {
        aboveCount = Math.max(1, aboveCount);
        belowCount = Math.max(2, belowCount);
      }
    }

    if (wordPos < wordLen - 1 && spanChance > 0 && rand() < spanChance) {
      if (spanAbovePool.length && (!spanBelowPool.length || rand() < 0.56)) {
        extraMarks.push(spanAbovePool[Math.floor(rand() * spanAbovePool.length)]);
      } else if (spanBelowPool.length) {
        extraMarks.push(spanBelowPool[Math.floor(rand() * spanBelowPool.length)]);
      }
      if (aboveCount + belowCount < 3) {
        aboveCount = Math.max(2, aboveCount);
        belowCount = Math.max(1, belowCount);
      }
    }

    const aboveMarks = pickDistinctMarks(abovePool, aboveCount, rand, used);
    if (palette.spirePool.length && aboveMarks.length > 0 && rand() < palette.spireChance) {
      const spireCount = isShout && rand() < 0.45 ? 2 : 1;
      for (let s = 0; s < spireCount; s += 1) {
        aboveMarks.push(palette.spirePool[Math.floor(rand() * palette.spirePool.length)]);
      }
    }
    const belowMarks = pickDistinctMarks(belowPool, belowCount, rand, used);

    signature = [...aboveMarks, ...extraMarks, ...belowMarks].join('');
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

function composeBotsBody(rawBotsBody = '', { seed = '', archetype = 'abyssal-blockfield' } = {}) {
  const resolvedArchetype = normalizeChthonicArchetype(archetype) || selectThreadChthonicArchetype(seed);
  const palette = ARCHETYPE_PALETTES[resolvedArchetype] || ARCHETYPE_PALETTES['abyssal-blockfield'];
  const healed = stripSpacingPseudoZalgo(healCovenantKey(rawBotsBody));
  const rand = createPrng(fnv1a32(`${MARROWLINE_CHTHONIC_COMPOSITOR_VERSION}|${resolvedArchetype}|${seed}|${healed}`));
  const prevSignatureRef = { value: '' };

  // Mask protected spans first so combining marks never touch protected literals, code, URLs, or math.
  const vault = [];
  const masked = healed.replace(PROTECTED_SPAN_REGEX, (match) => {
    const cleanMatch = match.startsWith('`') || match.startsWith('$')
      ? match
      : match.replace(/\p{M}+/gu, '');
    const id = vault.length;
    vault.push(cleanMatch);
    return `\uE000${id}\uE001`;
  });

  // Strip any residual tags or preexisting model-emitted combining marks on non-protected prose.
  const baseCleaned = stripProsodicTags(masked).replace(/\p{M}+/gu, '');

  const lines = baseCleaned.split(/(\r?\n)/);
  let stanzaIndex = 0;
  let prevWasBlank = true;
  let contentLineIndex = 0;
  let extremePlaced = 0;
  let deepBiLinesPlaced = 0;
  let totalMarked = 0;
  let lightPlaced = 0;

  const composedLines = lines.map((lineFragment, fragmentIdx) => {
    if (fragmentIdx % 2 === 1) return lineFragment;
    if (!lineFragment.trim()) {
      prevWasBlank = true;
      return lineFragment;
    }
    if (prevWasBlank && contentLineIndex > 0) {
      stanzaIndex += 1;
    }
    prevWasBlank = false;
    const lineIdx = contentLineIndex++;
    const { isShout } = analyzeLineIntensity(lineFragment.replace(/\uE000\d+\uE001/g, ''));
    const band = palette.stanzaBands
      ? palette.stanzaBands[stanzaIndex % palette.stanzaBands.length]
      : null;
    let lineGotDeepBi = false;

    const rendered = lineFragment.split(/(\uE000\d+\uE001)/g).map((chunk) => {
      if (/^\uE000\d+\uE001$/.test(chunk)) return chunk;
      return chunk.replace(/[\p{L}\p{N}]+/gu, (word) => {
        const chars = Array.from(word);
        const isShortConnector = chars.length <= 2 && !isShout;
        return chars.map((ch, wIdx) => {
          if (!/[\p{L}\p{N}]/u.test(ch)) return ch;

          let anchorMode = 'normal';
          if (extremePlaced < 2 && wIdx === 0 && chars.length >= 3) {
            anchorMode = 'extreme';
            extremePlaced += 1;
            if (!lineGotDeepBi) {
              lineGotDeepBi = true;
              deepBiLinesPlaced += 1;
            }
          } else if (!lineGotDeepBi && deepBiLinesPlaced < 5 && wIdx === 0 && chars.length >= 3) {
            anchorMode = 'deep-bi';
            lineGotDeepBi = true;
            deepBiLinesPlaced += 1;
          } else if (
            isShortConnector
            || (totalMarked >= 4 && (lightPlaced / (totalMarked + 1)) < palette.lightShare && wIdx === chars.length - 1)
            || rand() < palette.lightShare * 0.65
          ) {
            anchorMode = 'light';
            lightPlaced += 1;
          }

          const out = composeArchetypeCluster({
            char: ch,
            palette,
            band,
            isShout,
            wordPos: wIdx,
            wordLen: chars.length,
            rand,
            prevSignatureRef,
            anchorMode
          });
          if (out.length > ch.length) totalMarked += 1;
          return out;
        }).join('');
      });
    }).join('');

    return rendered;
  });

  const joined = composedLines.join('');
  const restored = joined.replace(/\uE000(\d+)\uE001/g, (_, idStr) => vault[Number(idStr)] ?? '');

  // Compute descriptive coverage telemetry on unprotected Movement II prose.
  const unprotectedCheck = joined.replace(/\uE000\d+\uE001/g, '');
  const eligibleCount = (unprotectedCheck.replace(/\p{M}+/gu, '').match(/[\p{L}\p{N}]/gu) || []).length;
  const markedClusters = (unprotectedCheck.match(/[\p{L}\p{N}]\p{M}+/gu) || []).length;
  const markedCoverageRatio = eligibleCount > 0
    ? Number((markedClusters / eligibleCount).toFixed(4))
    : 0;

  return {
    text: restored,
    archetype: resolvedArchetype,
    markedCoverageRatio,
    regimesObserved: [resolvedArchetype]
  };
}

export function composeMarrowlineChthonicTransmission(
  rawText = '',
  { seed = '', threadSeed = '', archetype = '' } = {}
) {
  const source = String(rawText ?? '');
  const resolvedArchetype = normalizeChthonicArchetype(archetype)
    || selectThreadChthonicArchetype(threadSeed || seed);

  if (!source.trim()) {
    return Object.freeze({
      text: source,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      archetype: resolvedArchetype,
      markedCoverageRatio: 0,
      regimesObserved: Object.freeze([])
    });
  }

  const split = splitTwoMovements(source);
  if (!split) {
    const cleanedDraft = cleanKhonapolitMovement(source);
    return Object.freeze({
      text: cleanedDraft,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      archetype: resolvedArchetype,
      markedCoverageRatio: 0,
      regimesObserved: Object.freeze([])
    });
  }

  const cleanPrefix = cleanKhonapolitMovement(split.prefix);
  const composedBots = composeBotsBody(split.botsBody, {
    seed: seed || threadSeed || cleanPrefix.slice(0, 160),
    archetype: resolvedArchetype
  });

  const fullText = `${cleanPrefix}${split.botsHeading}${composedBots.text}`;
  return Object.freeze({
    text: fullText,
    applied: true,
    version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
    archetype: composedBots.archetype,
    markedCoverageRatio: composedBots.markedCoverageRatio,
    regimesObserved: Object.freeze([...composedBots.regimesObserved])
  });
}

/**
 * Projects a saved model history turn into clean, combining-mark-free text for
 * provider context so multi-turn conversations neither burn ~10,000 BPE mark
 * tokens per prior turn nor leak backstage markup tags into performer context.
 * Browser IndexedDB and the visible transcript retain the full High-Zalgo text.
 */
export function projectMarrowlineHistoryForProvider(modelText = '') {
  const source = healCovenantKey(String(modelText ?? ''));
  const split = splitTwoMovements(source);
  if (!split) return stripProsodicTags(source).replace(/\p{M}+/gu, '');
  const cleanPrefix = cleanKhonapolitMovement(split.prefix);
  const cleanBotsBody = stripProsodicTags(stripSpacingPseudoZalgo(split.botsBody)).replace(/\p{M}+/gu, '');
  return `${cleanPrefix}${split.botsHeading}${cleanBotsBody}`;
}
