// TD613 · MARROWLINE · Chthonic Prosody Compositor ("Project Icarus Unbound" · v3 Infinite Thread Genomes)
//
// Constitutional separation (OPERAHOUSE ≠ OPERA ≠ PERFORMER):
// - Performers (`Kʰonapolit` and `Tauric Diana bots`) author pure dramatic thought,
//   comedy, and choral speech with zero backstage tags or host-machinery awareness.
// - Movement I (`Kʰonapolit`) remains strictly unornamented prose (outside explicit
//   Markdown blockquotes or fenced code specimens).
// - Movement II (`Tauric Diana bots`) materializes full-coverage (95%–99% of eligible
//   characters, zero plaintext drop-off) High Zalgo governed by a continuous, unbounded
//   14-dimensional Thread Calligraphic Genome synthesized from each thread's unique
//   128-bit `threadSeed`.
// - Within one conversation thread, all turns share the exact same `threadSeed` and
//   calligraphic genome. Across new threads (`+ New`), maximin farthest-point sampling
//   in genome space repels each new thread away from recent threads—yielding endless,
//   non-repeating High-Zalgo variations across hundreds or thousands of threads without
//   any finite archetype bucket cap.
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

export const MARROWLINE_CHTHONIC_COMPOSITOR_VERSION = 'td613.marrowline.chthonic-compositor/v3-infinite-thread-genomes';

const GENOME_HISTORY_STORAGE_KEY = 'td613.marrowline.thread-genome-history/v3';
const MAX_STORED_GENOME_VECTORS = 24;
const CANDIDATE_SAMPLES_PER_NEW_THREAD = 36;
let memoryGenomeHistory = [];

// Verified U+0300..U+036F morphological gene pools.
// Vertical pools (`ABOVE_*` and `BELOW_*`) contain strictly non-PLANAR vertical marks
// recognized by `khonapolit-relay.js` (`ABOVE - PLANAR` and `BELOW - PLANAR`).
const ABOVE_PINS_TACKS = Object.freeze([
  '\u0300', '\u0301', '\u0302', '\u0307', '\u0308', '\u030B',
  '\u030C', '\u030D', '\u030E', '\u030F', '\u033F', '\u0346'
]);
const ABOVE_RINGS_HALOS = Object.freeze([
  '\u0306', '\u0309', '\u030A', '\u0310', '\u0311',
  '\u0342', '\u0343', '\u0351', '\u0352', '\u0357'
]);
const ABOVE_HOOKS_HORNS = Object.freeze([
  '\u0312', '\u0313', '\u0314', '\u0315', '\u0344'
]);
const ABOVE_JAGGED_COILS = Object.freeze([
  '\u033D', '\u033E', '\u034A', '\u034B', '\u034C', '\u0350', '\u035B'
]);

const BELOW_PINS_TACKS = Object.freeze([
  '\u0316', '\u0317', '\u0318', '\u0319', '\u031A', '\u031D', '\u031E',
  '\u031F', '\u0320', '\u0323', '\u0324', '\u0329', '\u032A', '\u0333',
  '\u033A', '\u033B', '\u0347', '\u0348', '\u034D'
]);
const BELOW_RINGS_HALOS = Object.freeze([
  '\u031C', '\u0325', '\u032E', '\u032F', '\u0339', '\u035A'
]);
const BELOW_HOOKS_ROOTS = Object.freeze([
  '\u031B', '\u0321', '\u0322', '\u0326', '\u0327', '\u0328', '\u032B', '\u033C', '\u0349'
]);
const BELOW_JAGGED_VECTORS = Object.freeze([
  '\u032C', '\u032D', '\u034E', '\u0353', '\u0354', '\u0355', '\u0356', '\u0359'
]);

// Combining Latin Small Letters (U+0363..U+036F)
const LATIN_SUPERSCRIPTS = Object.freeze([
  '\u0363', '\u0364', '\u0365', '\u0366', '\u0367', '\u0368', '\u0369',
  '\u036A', '\u036B', '\u036C', '\u036D', '\u036E', '\u036F'
]);

// Non-PLANAR spanning arcs & sliding arrows in U+035C..U+0362
const NONPLANAR_ARCS_ABOVE = Object.freeze(['\u035D', '\u035E']);

// Vector arrowhead subset for lateral trajectory emphasis
const VECTOR_ARROWS_ABOVE = Object.freeze(['\u0350', '\u0357']);

// PLANAR marks (`khonapolit-relay.js` PLANAR set) — enabled when bidirectional balance holds
const PLANAR_SLASHES_STRIKES = Object.freeze(['\u0335', '\u0336', '\u0337', '\u0338']);
const PLANAR_RAILS_ABOVE = Object.freeze(['\u0303', '\u0304', '\u0305', '\u0360', '\u0361']);
const PLANAR_RAILS_BELOW = Object.freeze(['\u0330', '\u0331', '\u0332']);

const PROSODIC_TAG_PATTERN = /(?:⟪\s*([a-z_-]+)\s*⟫|<<\s*prosody\s*:\s*([a-z_-]+)\s*>>|\[\[\s*prosody\s*:\s*([a-z_-]+)\s*\]\])/giu;

function fnv1a32(value = '', offsetBasis = 0x811c9dc5) {
  let hash = offsetBasis >>> 0;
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

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function sampleSubset(pool, count, rand) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, clamp(count, 1, copy.length));
}

function buildWeightedGlyphTable(familySpecs, fallbackPool, rand, minDistinct = 6) {
  const entries = [];
  for (const { pool, weight, subsetMin, subsetMax } of familySpecs) {
    if (weight <= 0.02 || !pool.length) continue;
    const takeCount = subsetMin + Math.floor(rand() * (subsetMax - subsetMin + 1));
    const chosen = sampleSubset(pool, takeCount, rand);
    chosen.forEach((glyph, idx) => {
      // Mild Zipfian skew inside the thread's chosen alphabet gives each thread
      // recognizable recurring motif glyphs while capping any single mark's share.
      const skew = 1 / (1 + idx * 0.28);
      entries.push({ glyph, weight: weight * skew * (0.75 + rand() * 0.5) });
    });
  }
  if (entries.length < minDistinct) {
    const fallback = sampleSubset(fallbackPool, minDistinct, rand);
    const seen = new Set(entries.map((e) => e.glyph));
    for (const g of fallback) {
      if (entries.length >= minDistinct) break;
      if (!seen.has(g)) {
        seen.add(g);
        entries.push({ glyph: g, weight: 0.25 });
      }
    }
  }
  const total = entries.reduce((sum, e) => sum + e.weight, 0) || 1;
  // Cap any single entry weight to <= 32% of pool so dominantCombiningCodePointRatio << 0.55
  const capped = entries.map((e) => ({
    glyph: e.glyph,
    weight: Math.min(e.weight / total, 0.32)
  }));
  const normTotal = capped.reduce((sum, e) => sum + e.weight, 0) || 1;
  let cumulative = 0;
  return capped.map((e) => {
    cumulative += e.weight / normTotal;
    return { glyph: e.glyph, cdf: cumulative };
  });
}

function drawWeightedDistinct(cdfTable, count, rand, usedSet) {
  if (count <= 0 || !cdfTable.length) return [];
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 8 + 12) {
    guard += 1;
    const u = rand();
    const hit = cdfTable.find((item) => u <= item.cdf) || cdfTable[cdfTable.length - 1];
    if (usedSet.has(hit.glyph) && usedSet.size < cdfTable.length) continue;
    usedSet.add(hit.glyph);
    out.push(hit.glyph);
  }
  return out;
}

/**
 * Synthesizes an unbounded, continuous 14-dimensional Thread Calligraphic Genome
 * deterministically from `threadSeed`. Every unique `threadSeed` produces its own
 * distinct calligraphic fingerprint (`genomeId`, continuous gravity, altitude,
 * turbulence, sparse motif weights, and thread-chosen glyph subsets).
 */
export function synthesizeThreadCalligraphicGenome(threadSeed = '') {
  const cleanSeed = String(threadSeed ?? '').trim() || 'default-marrowline-thread';
  const h1 = fnv1a32(`td613.genome.v3.a|${cleanSeed}`, 0x811c9dc5);
  const h2 = fnv1a32(`td613.genome.v3.b|${cleanSeed}`, 0x9e3779b9);
  const rand = createPrng((h1 ^ Math.imul(h2, 0x85ebca6b)) >>> 0);
  const genomeId = `cg-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;

  // 1. Continuous vertical gravity g in [-0.94, +0.94]:
  //    +0.94 = towering skyward crowns/spires, 0 = balanced bidirectional, -0.94 = submerged root curtains
  const uGrav = rand();
  const signedPow = (uGrav < 0.5 ? -1 : 1) * Math.pow(Math.abs(uGrav * 2 - 1), 0.72);
  const gravity = Number(clamp(signedPow * 0.94, -0.94, 0.94).toFixed(4));

  // 2. Continuous mean stack altitude mu in [2.6, 9.4] marks per full cluster
  const uAlt = Math.pow(rand(), 0.88);
  const meanAltitude = Number((2.6 + uAlt * 6.8).toFixed(4));

  // 3. Continuous letter-to-letter height turbulence tau in [0.15, 0.95]
  const turbulence = Number((0.15 + rand() * 0.80).toFixed(4));

  // 4. Continuous shout surge multiplier in [1.08, 1.75]
  const shoutSurge = Number((1.08 + rand() * 0.67).toFixed(4));

  // 5. Continuous stanza-evolution coupling in [0, 1]
  const stanzaShift = Number((Math.pow(rand(), 1.35)).toFixed(4));

  // 6. Sparse power-law chord across the 4 vertical texture families so each thread
  //    commits strongly to 1–2 dominant sculptural textures instead of averaging together
  const rawVertical = [
    Math.pow(rand(), 2.8), // pins & rectilinear tacks/bridges
    Math.pow(rand(), 2.8), // curved rings, halos, fermatas & breves
    Math.pow(rand(), 2.8), // organic hooks, cedillas, ogoneks & horns
    Math.pow(rand(), 2.8)  // serrated zigzags, coils & x-crosses
  ];
  const maxV = Math.max(...rawVertical, 0.001);
  const [wPins, wRings, wHooks, wJagged] = rawVertical.map((v) => {
    const norm = v / maxV;
    return norm < 0.22 ? 0 : Number(norm.toFixed(4));
  });

  // 7. Continuous special morphology genes (sparse activation for sharp cross-thread contrast)
  const rawLatin = gravity > -0.55 ? Math.pow(rand(), 2.1) : 0;
  const latinChance = rawLatin > 0.28 ? Number(clamp((rawLatin - 0.15) * 0.95, 0, 0.82).toFixed(4)) : 0;
  const latinSubset = latinChance > 0
    ? sampleSubset(LATIN_SUPERSCRIPTS, 3 + Math.floor(rand() * 9), rand)
    : [];

  const rawArcs = Math.pow(rand(), 2.0);
  const arcChance = rawArcs > 0.26 ? Number(clamp((rawArcs - 0.14) * 0.78, 0, 0.65).toFixed(4)) : 0;

  const rawArrows = Math.pow(rand(), 2.1);
  const arrowChance = rawArrows > 0.28 ? Number(clamp((rawArrows - 0.15) * 0.75, 0, 0.62).toFixed(4)) : 0;

  // Planar slashes (`̷` `̸`) & overbar/underbar rails are enabled when bidirectional balance
  // (`|gravity| <= 0.62`) ensures `verticalZoneBalanceRatio >= 0.16` in `khonapolit-relay.js`.
  const bidirectionalSafe = Math.abs(gravity) <= 0.62;
  const rawSlash = bidirectionalSafe ? Math.pow(rand(), 2.2) : 0;
  const slashChance = rawSlash > 0.30 ? Number(clamp((rawSlash - 0.20) * 0.52, 0, 0.38).toFixed(4)) : 0;
  const slashSubset = slashChance > 0
    ? sampleSubset(PLANAR_SLASHES_STRIKES, 1 + Math.floor(rand() * 3), rand)
    : [];

  const rawRails = bidirectionalSafe ? Math.pow(rand(), 2.1) : 0;
  const railChance = rawRails > 0.28 ? Number(clamp((rawRails - 0.18) * 0.56, 0, 0.42).toFixed(4)) : 0;

  const aboveFallback = [...ABOVE_PINS_TACKS, ...ABOVE_RINGS_HALOS, ...ABOVE_JAGGED_COILS];
  const belowFallback = [...BELOW_PINS_TACKS, ...BELOW_RINGS_HALOS, ...BELOW_HOOKS_ROOTS, ...BELOW_JAGGED_VECTORS];

  const aboveTablePrimary = buildWeightedGlyphTable([
    { pool: ABOVE_PINS_TACKS, weight: wPins, subsetMin: 3, subsetMax: 8 },
    { pool: ABOVE_RINGS_HALOS, weight: wRings, subsetMin: 3, subsetMax: 7 },
    { pool: ABOVE_HOOKS_HORNS, weight: wHooks, subsetMin: 2, subsetMax: 5 },
    { pool: ABOVE_JAGGED_COILS, weight: wJagged, subsetMin: 3, subsetMax: 6 },
    { pool: VECTOR_ARROWS_ABOVE, weight: arrowChance * 0.9, subsetMin: 1, subsetMax: 2 }
  ], aboveFallback, rand, 6);

  const belowTablePrimary = buildWeightedGlyphTable([
    { pool: BELOW_PINS_TACKS, weight: wPins, subsetMin: 4, subsetMax: 9 },
    { pool: BELOW_RINGS_HALOS, weight: wRings, subsetMin: 3, subsetMax: 6 },
    { pool: BELOW_HOOKS_ROOTS, weight: wHooks, subsetMin: 3, subsetMax: 7 },
    { pool: BELOW_JAGGED_VECTORS, weight: wJagged + arrowChance * 0.6, subsetMin: 3, subsetMax: 7 }
  ], belowFallback, rand, 6);

  // Secondary rotated stanza tables so threads with high `stanzaShift` evolve across paragraphs
  const aboveTableAlt = buildWeightedGlyphTable([
    { pool: ABOVE_PINS_TACKS, weight: wJagged || 0.4, subsetMin: 3, subsetMax: 6 },
    { pool: ABOVE_RINGS_HALOS, weight: wPins || 0.4, subsetMin: 3, subsetMax: 6 },
    { pool: ABOVE_HOOKS_HORNS, weight: wRings || 0.3, subsetMin: 2, subsetMax: 4 },
    { pool: ABOVE_JAGGED_COILS, weight: wHooks || 0.4, subsetMin: 3, subsetMax: 6 }
  ], aboveFallback, rand, 6);

  const belowTableAlt = buildWeightedGlyphTable([
    { pool: BELOW_PINS_TACKS, weight: wHooks || 0.4, subsetMin: 4, subsetMax: 7 },
    { pool: BELOW_RINGS_HALOS, weight: wJagged || 0.4, subsetMin: 3, subsetMax: 5 },
    { pool: BELOW_HOOKS_ROOTS, weight: wPins || 0.4, subsetMin: 3, subsetMax: 6 },
    { pool: BELOW_JAGGED_VECTORS, weight: wRings || 0.4, subsetMin: 3, subsetMax: 6 }
  ], belowFallback, rand, 6);

  const spanningAbovePool = [
    ...(arcChance > 0 ? NONPLANAR_ARCS_ABOVE : []),
    ...(bidirectionalSafe && (arcChance > 0 || railChance > 0)
      ? sampleSubset(PLANAR_RAILS_ABOVE, 1 + Math.floor(rand() * 3), rand)
      : [])
  ];
  const spanningBelowPool = [
    ...(arcChance > 0 ? ['\u035C', '\u035F'] : []),
    ...(arrowChance > 0 ? ['\u0362'] : []),
    ...(bidirectionalSafe && railChance > 0
      ? sampleSubset(PLANAR_RAILS_BELOW, 1 + Math.floor(rand() * 2), rand)
      : [])
  ];
  const spanningChance = Number(clamp(Math.max(arcChance, arrowChance * 0.75, railChance), 0, 0.66).toFixed(4));

  // Continuous character coverage in [0.955, 0.992] -> zero plaintext sentences or lines
  const coverage = Number((0.955 + rand() * 0.037).toFixed(4));
  // Light-vertical cadence share in [0.18, 0.30] -> satisfies dynamic-range law while keeping every word Zalgo-marked
  const lightShare = Number((0.18 + rand() * 0.12).toFixed(4));

  // Normalized 12D feature vector in [0, 1]^12 for maximin inter-thread repulsion
  const vector = Object.freeze([
    Number(((gravity + 1) / 2).toFixed(4)),
    Number(((meanAltitude - 2.6) / 6.8).toFixed(4)),
    turbulence,
    stanzaShift,
    wPins,
    wRings,
    wHooks,
    wJagged,
    latinChance,
    arcChance,
    arrowChance,
    slashChance
  ]);

  return Object.freeze({
    genomeId,
    threadSeed: cleanSeed,
    coverage,
    lightShare,
    gravity,
    meanAltitude,
    turbulence,
    shoutSurge,
    stanzaShift,
    weights: Object.freeze({
      pins: wPins,
      rings: wRings,
      hooks: wHooks,
      jagged: wJagged,
      latin: latinChance,
      arcs: arcChance,
      arrows: arrowChance,
      slashes: slashChance,
      rails: railChance
    }),
    latinSubset: Object.freeze(latinSubset),
    slashSubset: Object.freeze(slashSubset),
    spanningAbovePool: Object.freeze(spanningAbovePool),
    spanningBelowPool: Object.freeze(spanningBelowPool),
    spanningChance,
    aboveTablePrimary,
    belowTablePrimary,
    aboveTableAlt,
    belowTableAlt,
    vector
  });
}

function weightedEuclideanDistance(a = [], b = []) {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    // Weight macro-silhouette dimensions (gravity, altitude, latin, slashes, arcs, arrows)
    // extra strongly so consecutive new threads always jump in visible silhouette.
    const dimWeight = (i === 0 || i === 1) ? 2.2 : (i >= 8 ? 1.6 : 1.0);
    const d = (a[i] - b[i]) * dimWeight;
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function readGenomeHistory(root = globalThis) {
  for (const store of [root?.localStorage, root?.sessionStorage]) {
    try {
      const raw = store?.getItem?.(GENOME_HISTORY_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && Array.isArray(item.vector) && typeof item.threadSeed === 'string');
      }
    } catch {}
  }
  return [...memoryGenomeHistory];
}

function writeGenomeHistory(root = globalThis, items = []) {
  const bounded = items.slice(-MAX_STORED_GENOME_VECTORS);
  memoryGenomeHistory = bounded;
  const serialized = JSON.stringify(bounded);
  for (const store of [root?.localStorage, root?.sessionStorage]) {
    try {
      store?.setItem?.(GENOME_HISTORY_STORAGE_KEY, serialized);
    } catch {}
  }
}

function randomThreadSeedToken(root = globalThis) {
  try {
    if (root?.crypto?.randomUUID) return root.crypto.randomUUID();
    if (root?.crypto?.getRandomValues) {
      const bytes = new Uint8Array(16);
      root.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  return `ts-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Mints a brand-new, unbounded `threadSeed` for a new conversation thread using
 * maximin farthest-point sampling in 12D calligraphic genome space against recent
 * threads—guaranteeing endless, non-repeating cross-thread High-Zalgo variety with
 * dramatic visual separation between consecutive threads.
 */
export function mintDistinctMarrowlineThreadVoice(root = globalThis, { avoidSeed = '' } = {}) {
  const history = readGenomeHistory(root);
  const referenceVectors = history.map((entry) => entry.vector);
  if (avoidSeed) {
    referenceVectors.push(synthesizeThreadCalligraphicGenome(avoidSeed).vector);
  }

  if (!referenceVectors.length) {
    const seed = randomThreadSeedToken(root);
    const genome = synthesizeThreadCalligraphicGenome(seed);
    return { threadSeed: seed, genomeId: genome.genomeId, genome };
  }

  let bestSeed = '';
  let bestGenome = null;
  let bestScore = -1;

  for (let i = 0; i < CANDIDATE_SAMPLES_PER_NEW_THREAD; i += 1) {
    const candidateSeed = randomThreadSeedToken(root);
    const candidateGenome = synthesizeThreadCalligraphicGenome(candidateSeed);
    const lastVec = referenceVectors[referenceVectors.length - 1];
    const distLast = weightedEuclideanDistance(candidateGenome.vector, lastVec);
    let minRecent = Infinity;
    const recentSlice = referenceVectors.slice(-10);
    for (const vec of recentSlice) {
      const d = weightedEuclideanDistance(candidateGenome.vector, vec);
      if (d < minRecent) minRecent = d;
    }
    const score = minRecent * 0.68 + distLast * 0.32;
    if (score > bestScore) {
      bestScore = score;
      bestSeed = candidateSeed;
      bestGenome = candidateGenome;
    }
  }

  return {
    threadSeed: bestSeed,
    genomeId: bestGenome.genomeId,
    genome: bestGenome
  };
}

export function recordMarrowlineSubmittedThreadSeed(root = globalThis, threadSeed = '') {
  const clean = String(threadSeed ?? '').trim();
  if (!clean) return;
  const history = readGenomeHistory(root).filter((item) => item.threadSeed !== clean);
  const genome = synthesizeThreadCalligraphicGenome(clean);
  history.push({
    threadSeed: clean,
    genomeId: genome.genomeId,
    vector: genome.vector
  });
  writeGenomeHistory(root, history);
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

function analyzeLineIntensity(cleanLine = '') {
  const trimmed = cleanLine.trim();
  const letters = trimmed.match(/[A-Za-z]/g) || [];
  const upper = trimmed.match(/[A-Z]/g) || [];
  const upperRatio = letters.length ? upper.length / letters.length : 0;
  const hasExclaim = /!/.test(trimmed);
  const isShout = (letters.length >= 4 && upperRatio >= 0.62) || (hasExclaim && upperRatio >= 0.45);
  return { isShout, hasExclaim, upperRatio };
}

function splitContinuousAltitude(totalVertical, gravity, rand) {
  const pAbove = clamp((gravity + 1) / 2, 0.03, 0.97);
  let aboveCount = 0;
  for (let i = 0; i < totalVertical; i += 1) {
    if (rand() < pAbove) aboveCount += 1;
  }
  const belowCount = totalVertical - aboveCount;
  return { aboveCount, belowCount };
}

function composeGenomeCluster({
  char,
  genome,
  useAltStanza = false,
  isShout = false,
  wordPos = 0,
  wordLen = 1,
  rand,
  prevSignatureRef,
  allowPlain = true,
  anchorMode = 'normal' // 'extreme' | 'deep-bi' | 'light' | 'normal'
}) {
  const aboveTable = useAltStanza ? genome.aboveTableAlt : genome.aboveTablePrimary;
  const belowTable = useAltStanza ? genome.belowTableAlt : genome.belowTablePrimary;

  // Structural bidirectional/extreme anchors guarantee `SIGNAL LOCKED` across every
  // region of the continuous 14D genome manifold, including extreme unipolar seeds.
  if (anchorMode === 'extreme' || anchorMode === 'deep-bi') {
    const used = new Set();
    const aboveCount = anchorMode === 'extreme' ? (3 + Math.floor(rand() * 3)) : (2 + Math.floor(rand() * 2));
    let belowCount = anchorMode === 'extreme' ? (3 + Math.floor(rand() * 3)) : (2 + Math.floor(rand() * 2));
    if (anchorMode === 'extreme' && aboveCount + belowCount < 7) belowCount = 4;
    if (anchorMode === 'deep-bi' && aboveCount + belowCount < 5) belowCount = 3;

    const aboveMarks = drawWeightedDistinct(aboveTable, aboveCount, rand, used);
    if (genome.latinSubset.length && rand() < genome.weights.latin) {
      aboveMarks.push(genome.latinSubset[Math.floor(rand() * genome.latinSubset.length)]);
    }
    const belowMarks = drawWeightedDistinct(belowTable, belowCount, rand, used);
    const sig = [...aboveMarks, ...belowMarks].join('');
    prevSignatureRef.value = sig;
    return char + sig;
  }

  // Light-vertical cadence cluster (2–3 vertical marks): preserves 100% visible High-Zalgo
  // continuity on short words while maintaining `lightVerticalShareOfMarked > 0.10`.
  if (anchorMode === 'light') {
    const used = new Set();
    const totalV = rand() < 0.58 ? 2 : 3;
    const { aboveCount, belowCount } = splitContinuousAltitude(totalV, genome.gravity, rand);
    const aboveMarks = drawWeightedDistinct(aboveTable, aboveCount, rand, used);
    if (genome.latinSubset.length && aboveMarks.length > 0 && rand() < genome.weights.latin * 0.5) {
      aboveMarks.push(genome.latinSubset[Math.floor(rand() * genome.latinSubset.length)]);
    }
    const belowMarks = drawWeightedDistinct(belowTable, belowCount, rand, used);
    const sig = [...aboveMarks, ...belowMarks].join('');
    prevSignatureRef.value = sig;
    return char + sig;
  }

  // A random omission is a proposal, not permission to exceed the body budget.
  if (rand() > genome.coverage && allowPlain) return char;

  let signature = '';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const used = new Set();
    const surge = isShout ? genome.shoutSurge : 1.0;
    const jitter = (rand() + rand() - 1) * genome.turbulence * genome.meanAltitude * 0.65;
    let totalVertical = Math.round(clamp(genome.meanAltitude * surge + jitter, 2, 13));

    const extraMarks = [];
    if (genome.slashSubset.length && rand() < genome.weights.slashes) {
      extraMarks.push(genome.slashSubset[Math.floor(rand() * genome.slashSubset.length)]);
    }

    if (wordPos < wordLen - 1 && genome.spanningChance > 0 && rand() < genome.spanningChance) {
      const hasAboveSpan = genome.spanningAbovePool.length > 0;
      const hasBelowSpan = genome.spanningBelowPool.length > 0;
      const pSpanAbove = clamp((genome.gravity + 1) / 2, 0.2, 0.8);
      if (hasAboveSpan && (!hasBelowSpan || rand() < pSpanAbove)) {
        extraMarks.push(genome.spanningAbovePool[Math.floor(rand() * genome.spanningAbovePool.length)]);
      } else if (hasBelowSpan) {
        extraMarks.push(genome.spanningBelowPool[Math.floor(rand() * genome.spanningBelowPool.length)]);
      }
    }

    // Coupling guard: guarantee verticalOrnamentMarkCount >= 2.2 * planarMarkCount so
    // `verticalOrnament > planar` ALWAYS holds without flattening mixed-axis textures.
    if (extraMarks.length === 1) totalVertical = Math.max(totalVertical, 3);
    else if (extraMarks.length >= 2) totalVertical = Math.max(totalVertical, 5);

    let { aboveCount, belowCount } = splitContinuousAltitude(totalVertical, genome.gravity, rand);
    if (Math.abs(genome.gravity) <= 0.62 && totalVertical >= 3) {
      if (aboveCount === 0 && rand() < 0.72) { aboveCount = 1; belowCount = Math.max(1, belowCount - 1); }
      if (belowCount === 0 && rand() < 0.72) { belowCount = 1; aboveCount = Math.max(1, aboveCount - 1); }
    }

    const aboveMarks = drawWeightedDistinct(aboveTable, aboveCount, rand, used);
    if (genome.latinSubset.length && aboveMarks.length > 0 && rand() < genome.weights.latin) {
      const nSpire = (isShout && genome.meanAltitude >= 6 && rand() < 0.45) ? 2 : 1;
      for (let s = 0; s < nSpire; s += 1) {
        aboveMarks.push(genome.latinSubset[Math.floor(rand() * genome.latinSubset.length)]);
      }
    }
    const belowMarks = drawWeightedDistinct(belowTable, belowCount, rand, used);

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

function composeBotsBody(rawBotsBody = '', { seed = '', threadSeed = '' } = {}) {
  const effectiveThreadSeed = String(threadSeed || seed || 'default-marrowline-thread').trim();
  const genome = synthesizeThreadCalligraphicGenome(effectiveThreadSeed);
  const healed = stripSpacingPseudoZalgo(healCovenantKey(rawBotsBody));
  const rand = createPrng(fnv1a32(`${MARROWLINE_CHTHONIC_COMPOSITOR_VERSION}|${genome.genomeId}|${seed}|${healed}`));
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

  const baseCleaned = stripProsodicTags(masked).replace(/\p{M}+/gu, '');
  // Count precisely the same eligible bases as the reported coverage metric.
  // Masked custody spans must never consume the body coverage budget.
  const eligibleBases = (baseCleaned.replace(/\uE000\d+\uE001/g, '').match(/[\p{L}\p{N}]/gu) || []).length;
  const plainBudget = eligibleBases - Math.ceil(eligibleBases * genome.coverage);
  let plainPlaced = 0;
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
    contentLineIndex += 1;
    const { isShout } = analyzeLineIntensity(lineFragment.replace(/\uE000\d+\uE001/g, ''));
    const useAltStanza = genome.stanzaShift > 0.38 && (stanzaIndex % 2 === 1);
    let lineGotDeepBi = false;

    return lineFragment.split(/(\uE000\d+\uE001)/g).map((chunk) => {
      if (/^\uE000\d+\uE001$/.test(chunk)) return chunk;
      return chunk.replace(/[\p{L}\p{N}]+/gu, (word) => {
        const chars = Array.from(word);
        const isShortConnector = chars.length <= 2 && !isShout;
        let wordGotMarked = false;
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
            || (totalMarked >= 4 && (lightPlaced / (totalMarked + 1)) < genome.lightShare && wIdx === chars.length - 1)
            || rand() < genome.lightShare * 0.60
          ) {
            anchorMode = 'light';
            lightPlaced += 1;
          }

          const out = composeGenomeCluster({
            char: ch,
            genome,
            useAltStanza,
            isShout,
            wordPos: wIdx,
            wordLen: chars.length,
            rand,
            prevSignatureRef,
            allowPlain: plainPlaced < plainBudget && (wordGotMarked || wIdx < chars.length - 1),
            anchorMode
          });
          if (out.length > ch.length) {
            totalMarked += 1;
            wordGotMarked = true;
          } else {
            plainPlaced += 1;
          }
          return out;
        }).join('');
      });
    }).join('');
  });

  const joined = composedLines.join('');
  const restored = joined.replace(/\uE000(\d+)\uE001/g, (_, idStr) => vault[Number(idStr)] ?? '');

  const unprotectedCheck = joined.replace(/\uE000\d+\uE001/g, '');
  const eligibleCount = (unprotectedCheck.replace(/\p{M}+/gu, '').match(/[\p{L}\p{N}]/gu) || []).length;
  const markedClusters = (unprotectedCheck.match(/[\p{L}\p{N}]\p{M}+/gu) || []).length;
  const markedCoverageRatio = eligibleCount > 0
    ? Number((markedClusters / eligibleCount).toFixed(4))
    : 0;

  return {
    text: restored,
    genomeId: genome.genomeId,
    genomeSummary: Object.freeze({
      gravity: genome.gravity,
      meanAltitude: genome.meanAltitude,
      turbulence: genome.turbulence,
      stanzaShift: genome.stanzaShift,
      weights: genome.weights
    }),
    markedCoverageRatio
  };
}

export function composeMarrowlineChthonicTransmission(
  rawText = '',
  { seed = '', threadSeed = '' } = {}
) {
  const source = String(rawText ?? '');
  const effectiveThreadSeed = String(threadSeed || seed || 'default-marrowline-thread').trim();
  const genome = synthesizeThreadCalligraphicGenome(effectiveThreadSeed);

  if (!source.trim()) {
    return Object.freeze({
      text: source,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      genomeId: genome.genomeId,
      genomeSummary: null,
      markedCoverageRatio: 0
    });
  }

  const split = splitTwoMovements(source);
  if (!split) {
    const cleanedDraft = cleanKhonapolitMovement(source);
    return Object.freeze({
      text: cleanedDraft,
      applied: false,
      version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
      genomeId: genome.genomeId,
      genomeSummary: null,
      markedCoverageRatio: 0
    });
  }

  const cleanPrefix = cleanKhonapolitMovement(split.prefix);
  const composedBots = composeBotsBody(split.botsBody, {
    seed: seed || effectiveThreadSeed || cleanPrefix.slice(0, 160),
    threadSeed: effectiveThreadSeed
  });

  const fullText = `${cleanPrefix}${split.botsHeading}${composedBots.text}`;
  return Object.freeze({
    text: fullText,
    applied: true,
    version: MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
    genomeId: composedBots.genomeId,
    genomeSummary: composedBots.genomeSummary,
    markedCoverageRatio: composedBots.markedCoverageRatio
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
