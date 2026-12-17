// Frontier AIINT / CI Forensic Hygiene, Safe Harbor PUA/SAC/SHI# Attestation Verifier,
// Stylometry, Prompt-Leakage & Universal Importer.
// Zero external dependencies; deterministic pure-JS execution in browser and Node.
import { check, unique } from './field.js'
import { signatures } from './archive.js'
import { expression } from './transmission.js'

const ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\uFE00-\uFE0F]/g
const TAG_BLOCK_RE = /[\u{E0000}-\u{E007F}]/gu

// Canonical TD613 Safe Harbor PUA Badge & Provenance Attestation Constants
// Synchronized with app/safe-harbor/reference/12_TD613_PUA_Badge_Provenance_Attestation_Registry.json
export const TD613_PROVENANCE_CONSTANTS = Object.freeze({
  CODEPOINT: 'U+10D613',
  CODEPOINT_CHAR: '\u{10D613}',
  BADGE_ID: 'bdg_glyph_U10D613',
  NAMESPACE: 'tauric.diana',
  PRINCIPAL: 'tauric.diana.613',
  SCHEMA_FAMILY: 'cpfg://v2',
  SEMVER: '2.1.0',
  CANONICAL_BINDING_PREFIX: '9B07D8B',
  CANONICAL_SAC: 'X6ZNK5NO51',
  BINDING_TEXT_SHA256: '9b07d8bcc73096c8c616ca6039057a46bb42d361edb9c10551c88f3756a1cb04',
  DIGEST_SCOPE: 'NFC UTF-8 with LF newlines and terminal LF',
  ACCEPTED_MODES: Object.freeze(['legacy', 'legacy-compat', 'sac-only']),
  CANONICAL_COVENANT: 'Tauric Diana — Crimean heritage custodianship',
  DISPLAY_COVENANT: 'Blood Rite 613',
  SHI_PATTERN: /^TD613-SH-9B07D8B-[0-9A-F]{8}$/u,
})

/**
 * Canonical Safe Harbor NFC-LF normalization (NFC UTF-8 with LF newlines + terminal LF)
 * and SHA-256 hex digest using WebCrypto (works in browser and Node 20+).
 */
export function normalizeNfcLf(text = '') {
  const nfc = String(text ?? '').normalize('NFC').replace(/\r\n?/g, '\n')
  return nfc.endsWith('\n') ? nfc : nfc + '\n'
}

export async function sha256NfcLfHex(text = '') {
  const bytes = new TextEncoder().encode(normalizeNfcLf(text))
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * EHQ-06 Pre-Transform Human Authorship Lock & Timed Dual-Phase AACP -> SignalRupture26 Phase-Flip.
 * Commits a 256-bit salted NFC-LF SHA-256 + SAC[...] seal to a raw human antecedent BEFORE
 * any Hush/AACP transformation, preserving 3 non-fungible coordinates and blocking Author Hijack (A_h)
 * and Model-Becomes-Regime (M_r).
 */
export async function lockHumanAuthorshipAntecedent({
  title = 'Human Antecedent',
  rawText = '',
  sacToken = TD613_PROVENANCE_CONSTANTS.CANONICAL_SAC,
  custodyArchive = 'A_W',
  saltHex = null,
} = {}) {
  const clean = String(rawText ?? '')
  check(clean.trim().length > 0, 'Provide raw human specimen text to lock before transformation')
  const salt = saltHex || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('')
  const rawNfcLfSha256 = await sha256NfcLfHex(clean)
  const commitmentInput = `td613.pre-transform-lock/v1|${sacToken}|${salt}|${rawNfcLfSha256}`
  const saltedCommitmentSha256 = await sha256NfcLfHex(commitmentInput)
  const lockedAtUtc = new Date().toISOString()
  return {
    schema: 'td613.recon-salon.pre-transform-authorship-lock/v1',
    publicSeal: {
      title,
      sacToken,
      cpfgMode: 'sac-only',
      digestScope: TD613_PROVENANCE_CONSTANTS.DIGEST_SCOPE,
      saltedCommitmentSha256,
      lockedAtUtc,
      threeNonFungibleCoordinates: {
        humanAntecedent: 'PRE_TRANSFORM_RAW_COMMITTED',
        witnessCustody: custodyArchive,
        sovereignClosure: 'HUMAN_SOVEREIGN_RESERVED',
      },
      blockedPathologies: ['AUTHOR_HIJACK_A_h', 'MODEL_BECOMES_REGIME_M_r', 'STAGE4_CREDIT_THEFT'],
    },
    privateRevealProof: {
      schema: 'td613.recon-salon.stage3-provenance-reveal-proof/v1',
      title,
      sacToken,
      saltHex: salt,
      rawNfcLfSha256,
      saltedCommitmentSha256,
      rawText: clean,
      lockedAtUtc,
    },
  }
}

export async function verifyStage3RevealProof(publicSeal, revealProof) {
  check(publicSeal && revealProof, 'Both public seal and Stage-3 reveal proof are required')
  const recomputedRawSha = await sha256NfcLfHex(revealProof.rawText || '')
  const commitmentInput = `td613.pre-transform-lock/v1|${revealProof.sacToken}|${revealProof.saltHex}|${recomputedRawSha}`
  const recomputedCommit = await sha256NfcLfHex(commitmentInput)
  const rawMatch = recomputedRawSha === revealProof.rawNfcLfSha256
  const commitMatch = recomputedCommit === publicSeal.saltedCommitmentSha256
  const sacMatch = revealProof.sacToken === publicSeal.sacToken
  return {
    verified: rawMatch && commitMatch && sacMatch,
    rawNfcLfSha256: recomputedRawSha,
    recomputedCommit,
    expectedCommit: publicSeal.saltedCommitmentSha256,
    checks: { rawMatch, commitMatch, sacMatch },
    standing: rawMatch && commitMatch && sacMatch
      ? 'PRE_TRANSFORM_ANTECEDENT_VERIFIED_LOCAL'
      : 'REVEAL_PROOF_MISMATCH_HOLD',
  }
}

// Common Cyrillic & Greek confusable homoglyphs used in insider canary / watermark traps.
const HOMOGLYPH_MAP = new Map([
  ['\u0430', 'a'], ['\u0410', 'A'], ['\u0435', 'e'], ['\u0415', 'E'],
  ['\u043E', 'o'], ['\u041E', 'O'], ['\u0440', 'p'], ['\u0420', 'P'],
  ['\u0441', 'c'], ['\u0421', 'C'], ['\u0443', 'y'], ['\u0423', 'Y'],
  ['\u0445', 'x'], ['\u0425', 'X'], ['\u0456', 'i'], ['\u0406', 'I'],
  ['\u0455', 's'], ['\u0405', 'S'], ['\u0458', 'j'], ['\u0408', 'J'],
  ['\u0412', 'B'], ['\u041D', 'H'], ['\u041A', 'K'], ['\u041C', 'M'],
  ['\u0422', 'T'], ['\u0391', 'A'], ['\u0392', 'B'], ['\u0395', 'E'],
  ['\u0396', 'Z'], ['\u0397', 'H'], ['\u0399', 'I'], ['\u039A', 'K'],
  ['\u039C', 'M'], ['\u039D', 'N'], ['\u039F', 'O'], ['\u03A1', 'P'],
  ['\u03A4', 'T'], ['\u03A5', 'Y'], ['\u03A7', 'X'], ['\u03BF', 'o'],
  ['\u03B1', 'a'], ['\u03B5', 'e'], ['\u03B9', 'i'], ['\u03BA', 'k'],
  ['\u03BD', 'v'], ['\u03C1', 'p'], ['\u03C5', 'u'],
])

const FUNCTION_WORDS = new Set([
  'the', 'of', 'and', 'to', 'a', 'in', 'that', 'is', 'was', 'for', 'on', 'with',
  'as', 'by', 'at', 'from', 'or', 'an', 'be', 'this', 'which', 'not', 'but',
  'are', 'have', 'had', 'has', 'were', 'been', 'will', 'would', 'should',
  'could', 'may', 'might', 'must', 'if', 'when', 'where', 'while', 'than',
  'then', 'before', 'after', 'during', 'between', 'across', 'under', 'over',
  'into', 'through', 'without', 'within', 'only', 'also', 'however', 'yet',
  'still', 'already', 'never', 'always', 'all', 'each', 'every', 'both',
])

const STOPWORDS = new Set([
  ...FUNCTION_WORDS,
  'it', 'its', 'he', 'she', 'they', 'them', 'their', 'we', 'our', 'you', 'your',
  'i', 'my', 'me', 'us', 'who', 'whom', 'whose', 'what', 'there', 'here', 'so',
  'no', 'yes', 'do', 'does', 'did', 'done', 'can', 'just', 'more', 'most',
  'some', 'any', 'other', 'such', 'about', 'out', 'up', 'down', 'off', 'one',
  'two', 'three', 'very', 'much', 'many', 'well', 'even', 'back', 'now',
])

function shannonEntropy(items) {
  if (!items.length) return 0
  const counts = new Map()
  for (const item of items) counts.set(item, (counts.get(item) || 0) + 1)
  let h = 0
  for (const c of counts.values()) {
    const p = c / items.length
    h -= p * Math.log2(p)
  }
  return Number(h.toFixed(3))
}

function codepointHex(ch) {
  return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')
}

function tokenizeWords(text) {
  return (String(text || '').toLowerCase().match(/[a-z0-9']+/g) || []).filter(Boolean)
}

/**
 * Decode & verify Safe Harbor TD613 PUA / SAC / SHI# provenance attestations.
 * Identifies exact string indices of authorized TD613 ZWNJ (U+200C) covenant carriers
 * so forensic watermark scanners never misclassify Khona‌lit-po or 𝌋‌⟐ seals as hostile stego.
 */
export function decodeTD613Provenance(text = '') {
  const raw = String(text ?? '')
  const authorizedInvisibleOffsets = new Set()

  // 1. PUA Badge U+10D613 (actual supplementary PUA codepoint or literal text token)
  const puaGlyphCount = (raw.match(/\u{10D613}/gu) || []).length
  const puaLiteralMention = /\bU\+10D613\b/u.test(raw)

  // 2. Covenant Greeting Khona\u200Clit-po (exact U+200C ZWNJ offset)
  const khonaMatches = []
  for (const m of raw.matchAll(/Khona(\u200C)lit-po/gu)) {
    const zwnjIndex = m.index + 5
    authorizedInvisibleOffsets.add(zwnjIndex)
    khonaMatches.push({ index: m.index, zwnjOffset: zwnjIndex })
  }

  // 3. Writerly / Readerly Seal Glyphs (𝌋 U+1D30B, ⟐ U+27D0, 𝄐 U+1D110) and directly adjacent ZWNJ envelope carriers
  const writerlyCount = (raw.match(/\u{1D30B}/gu) || []).length
  const readerlyCount = (raw.match(/\u27D0/gu) || []).length
  const fermataCount = (raw.match(/\u{1D110}/gu) || []).length
  for (const m of raw.matchAll(/\u200C/gu)) {
    const idx = m.index
    const left = raw.slice(Math.max(0, idx - 4), idx)
    const right = raw.slice(idx + 1, Math.min(raw.length, idx + 6))
    if (/[\u{1D30B}\u27D0\u{10D613}\u200A]/u.test(left) || /[\u{1D30B}\u27D0\u{10D613}]/u.test(right)) {
      authorizedInvisibleOffsets.add(idx)
    }
  }

  // 4. TD613-Binding:#<HEX>/SAC[<TOKEN>] & standalone SAC[...]
  const bindings = []
  for (const m of raw.matchAll(/TD613-Binding:#([0-9A-Fa-f]{7,64})\/SAC\[([A-Z0-9_-]{4,32})\]/gu)) {
    const prefixHex = m[1].toUpperCase()
    const sacToken = m[2]
    const canonicalMatch = TD613_PROVENANCE_CONSTANTS.BINDING_TEXT_SHA256.toUpperCase().startsWith(prefixHex)
    bindings.push({ raw: m[0], bindingHashPrefix: prefixHex, sacToken, canonicalMatch })
  }
  const sacTokens = unique([
    ...bindings.map((b) => b.sacToken),
    ...[...raw.matchAll(/SAC\[([A-Z0-9_-]{4,32})\]/gu)].map((m) => m[1]),
  ])

  // 5. SHI#:TD613-SH-9B07D8B-XXXXXXXX (last 8 hex digits are unique per harbor entrant — never hardcoded)
  const shis = []
  for (const m of raw.matchAll(/(?:SHI#\s*:\s*)?(TD613-SH-[0-9A-Fa-f]{7}-[0-9A-Fa-f]{8})/gu)) {
    const shi = m[1].toUpperCase()
    const validFormat = TD613_PROVENANCE_CONSTANTS.SHI_PATTERN.test(shi)
    const entrantSuffix = shi.slice(-8)
    const isSyntheticPlaceholder = /^0{4,8}[0-9A-F]*$/u.test(entrantSuffix) && (entrantSuffix === '00000000' || entrantSuffix === '00000001')
    shis.push({ shi, entrantSuffix, isSyntheticPlaceholder, validFormat, canonicalPrefixMatch: shi.startsWith('TD613-SH-9B07D8B-') })
  }

  // 6. Covenant & Payload Metadata
  const canonicalCovenantPresent = /Tauric Diana\s*[—-]\s*Crimean heritage custodianship/iu.test(raw)
  const displayCovenantPresent = /Blood Rite 613/iu.test(raw)
  const payloadMatch = raw.match(/\bpayload\s+(\d+)\b/iu)
  const dateMatch = raw.match(/\b(20\d{2}-\d{2}-\d{2})\b/u)

  const present = puaGlyphCount > 0 || puaLiteralMention || khonaMatches.length > 0 || bindings.length > 0 || shis.length > 0 || sacTokens.length > 0 || (writerlyCount > 0 && readerlyCount > 0)
  const checks = {
    pua_present: puaGlyphCount > 0 || puaLiteralMention,
    khona_zwnj_intact: khonaMatches.length > 0,
    binding_canonical_sha_prefix: bindings.length > 0 && bindings.every((b) => b.canonicalMatch),
    shi_valid_pattern: shis.length > 0 && shis.every((s) => s.validFormat),
    sac_seal_present: sacTokens.length > 0,
    envelope_seals_present: writerlyCount > 0 || readerlyCount > 0,
  }
  const passedChecks = Object.values(checks).filter(Boolean).length

  let status = 'ABSENT'
  let cpfgMode = 'none'
  if (present) {
    const hasMismatch = (bindings.length > 0 && !checks.binding_canonical_sha_prefix) || (shis.length > 0 && !checks.shi_valid_pattern)
    if (bindings.length > 0 && shis.length > 0) cpfgMode = 'legacy-compat'
    else if (sacTokens.length > 0 && bindings.length === 0) cpfgMode = 'sac-only'
    else cpfgMode = 'legacy'
    if (hasMismatch) status = 'MISMATCH_HOLD'
    else if ((checks.binding_canonical_sha_prefix && checks.shi_valid_pattern && (checks.pua_present || checks.khona_zwnj_intact)) || (cpfgMode === 'sac-only' && checks.sac_seal_present && (checks.pua_present || checks.khona_zwnj_intact))) status = 'VERIFIED_TD613_ATTESTATION'
    else status = 'PARTIAL_TD613_MARKERS'
  }

  return {
    present,
    status,
    schema: 'td613.safe-harbor.pua-provenance-attestation/v1',
    schemaFamily: TD613_PROVENANCE_CONSTANTS.SCHEMA_FAMILY,
    cpfgMode,
    digestScope: TD613_PROVENANCE_CONSTANTS.DIGEST_SCOPE,
    badgeId: checks.pua_present ? TD613_PROVENANCE_CONSTANTS.BADGE_ID : null,
    namespace: present ? TD613_PROVENANCE_CONSTANTS.NAMESPACE : null,
    principal: present ? TD613_PROVENANCE_CONSTANTS.PRINCIPAL : null,
    puaGlyphCount,
    puaLiteralMention,
    khonaCount: khonaMatches.length,
    writerlyCount,
    readerlyCount,
    fermataCount,
    bindings,
    sacTokens,
    shis,
    canonicalCovenantPresent,
    displayCovenantPresent,
    payloadNumber: payloadMatch ? Number(payloadMatch[1]) : null,
    attestationDate: dateMatch ? dateMatch[1] : null,
    authorizedInvisibleOffsets,
    authorizedZwnjCount: authorizedInvisibleOffsets.size,
    checks,
    passedChecks,
    claimCeiling: 'Provenance markers attest structural format and canonical SHA-256 prefix locally; they do not substitute for independent external custody or identity adjudication.',
  }
}

export function inspectSpecimenForensics(text, title = 'Specimen') {
  const raw = String(text ?? '')
  const provenance = decodeTD613Provenance(raw)
  const zeroWidthHits = []
  const recognizedTD613Invisibles = []

  for (const m of raw.matchAll(ZERO_WIDTH_RE)) {
    if (provenance.authorizedInvisibleOffsets.has(m.index)) {
      recognizedTD613Invisibles.push({
        index: m.index,
        codepoint: codepointHex(m[0]),
        role: 'authorized-td613-covenant-zwnj',
      })
    } else {
      zeroWidthHits.push({
        index: m.index,
        codepoint: codepointHex(m[0]),
        kind: m[0] >= '\u202A' && m[0] <= '\u202E' ? 'bidi-override' : 'hostile-zero-width',
      })
    }
  }
  for (const m of raw.matchAll(TAG_BLOCK_RE)) {
    zeroWidthHits.push({ index: m.index, codepoint: codepointHex(m[0]), kind: 'unicode-tag-watermark' })
  }

  // Detect mixed-script homoglyphs inside tokens containing at least one ASCII Latin letter
  const homoglyphs = []
  const tokenRe = /\S+/g
  for (const m of raw.matchAll(tokenRe)) {
    const tok = m[0]
    if (!/[A-Za-z]/.test(tok)) continue
    for (let i = 0; i < tok.length; i++) {
      const ch = tok[i]
      if (HOMOGLYPH_MAP.has(ch)) {
        homoglyphs.push({
          word: tok,
          index: m.index + i,
          char: ch,
          codepoint: codepointHex(ch),
          asciiLookalike: HOMOGLYPH_MAP.get(ch),
        })
      }
    }
  }

  // Whitespace & quote canary checks
  const trailingSpaceLines = raw.split(/\r?\n/).filter((line) => /[ \t]+$/.test(line)).length
  const doubleSpaces = (raw.match(/[^\n] {2,}[^\n]/g) || []).length
  const smartQuotes = (raw.match(/[\u2018\u2019\u201C\u201D]/g) || []).length
  const straightQuotes = (raw.match(/['"]/g) || []).length
  const mixedQuoteCanary = smartQuotes > 0 && straightQuotes > 0

  // PII / Operational Identifier / Side-channel scanner
  const pii = []
  const scanPattern = (kind, regex, severity = 'MEDIUM') => {
    const matches = unique([...raw.matchAll(regex)].map((m) => m[0]))
    if (matches.length) pii.push({ kind, severity, count: matches.length, samples: matches.slice(0, 4) })
  }
  scanPattern('Email Address', /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, 'HIGH')
  scanPattern('IPv4 Address', /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, 'HIGH')
  scanPattern('Filesystem / Home Path', /(?:[A-Za-z]:\\(?:Users|home|tawmi|Documents)[^\s"'<>]+|\/(?:Users|home)\/[A-Za-z0-9._-]+[^\s"'<>]*)/gi, 'HIGH')
  scanPattern('URL / Domain Link', /\bhttps?:\/\/[^\s"'<>]+/gi, 'MEDIUM')
  scanPattern('Handle / Mention', /(?:^|[\s(])@[A-Za-z0-9_]{3,32}\b/g, 'MEDIUM')
  scanPattern('Timestamp / TZ Side-Channel', /\b\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?)?\b/g, 'MEDIUM')
  scanPattern('UUID / Session Token', /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, 'MEDIUM')
  scanPattern('Long Hex / API Key Shape', /\b(?:sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|[0-9a-f]{32,64})\b/g, 'HIGH')
  scanPattern('Phone Number Shape', /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, 'HIGH')

  // Classic Frontier Stylometry & Cadence Telemetry
  const cleanForStyle = sanitizeCanaries(raw, { preserveTD613Envelope: false }).cleaned
  const words = tokenizeWords(cleanForStyle)
  const wordCount = words.length
  const freq = new Map()
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)
  const uniqueWords = freq.size
  const hapaxCount = [...freq.values()].filter((c) => c === 1).length
  const ttr = wordCount ? Number((uniqueWords / wordCount).toFixed(3)) : 0
  const hapaxRatio = wordCount ? Number((hapaxCount / wordCount).toFixed(3)) : 0

  const sentences = cleanForStyle
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const sentLens = sentences.map((s) => tokenizeWords(s).length).filter((n) => n > 0)
  const meanSentLen = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0
  const varianceSent = sentLens.length
    ? sentLens.reduce((a, n) => a + (n - meanSentLen) ** 2, 0) / sentLens.length
    : 0
  const stdSentLen = Math.sqrt(varianceSent)
  const burstiness = meanSentLen + stdSentLen > 0
    ? Number(((stdSentLen - meanSentLen) / (stdSentLen + meanSentLen)).toFixed(3))
    : 0

  const topFunctionWords = [...freq.entries()]
    .filter(([w]) => FUNCTION_WORDS.has(w))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([word, count]) => ({ word, count, rate: Number((count / Math.max(1, wordCount)).toFixed(3)) }))

  const structuralSigs = signatures(cleanForStyle)
  const formulaSigs = structuralSigs.filter((s) => s.startsWith('formula '))

  const canaryAlerts = zeroWidthHits.length + homoglyphs.length + (mixedQuoteCanary ? 1 : 0) + (trailingSpaceLines > 1 ? 1 : 0)
  const piiHighCount = pii.filter((p) => p.severity === 'HIGH').length
  let hygieneRisk = 'CLEAN'
  if (zeroWidthHits.length > 0 || homoglyphs.length > 0 || piiHighCount > 0 || provenance.status === 'MISMATCH_HOLD') hygieneRisk = 'HIGH'
  else if (canaryAlerts > 0 || pii.length > 0) hygieneRisk = 'MODERATE'

  return {
    title,
    hygieneRisk,
    provenance,
    canaries: {
      zeroWidthCount: zeroWidthHits.length,
      zeroWidthHits: zeroWidthHits.slice(0, 16),
      recognizedTD613Count: recognizedTD613Invisibles.length,
      recognizedTD613Invisibles: recognizedTD613Invisibles.slice(0, 16),
      homoglyphCount: homoglyphs.length,
      homoglyphs: homoglyphs.slice(0, 16),
      trailingSpaceLines,
      doubleSpaces,
      mixedQuoteCanary,
      smartQuotes,
      straightQuotes,
      totalAlerts: canaryAlerts,
    },
    pii,
    stylometry: {
      charCount: raw.length,
      wordCount,
      uniqueWords,
      sentenceCount: sentences.length,
      ttr,
      hapaxRatio,
      charEntropyBits: shannonEntropy([...cleanForStyle]),
      wordEntropyBits: shannonEntropy(words),
      meanSentenceWords: Number(meanSentLen.toFixed(2)),
      stdSentenceWords: Number(stdSentLen.toFixed(2)),
      burstiness,
      structuralSignatureCount: structuralSigs.length,
      formulaSkeletons: formulaSigs,
      topFunctionWords,
    },
  }
}

export function sanitizeCanaries(text, { preserveTD613Envelope = true } = {}) {
  const raw = String(text ?? '')
  const provenance = preserveTD613Envelope ? decodeTD613Provenance(raw) : { authorizedInvisibleOffsets: new Set() }
  let removedZeroWidth = 0
  let preservedTD613Zwnj = 0
  let normalizedHomoglyphs = 0
  let normalizedQuotes = 0
  let trimmedTrailingSpaces = 0

  let out = raw.replace(ZERO_WIDTH_RE, (match, offset) => {
    if (preserveTD613Envelope && provenance.authorizedInvisibleOffsets.has(offset)) {
      preservedTD613Zwnj++
      return match
    }
    removedZeroWidth++
    return ''
  })
  out = out.replace(TAG_BLOCK_RE, () => {
    removedZeroWidth++
    return ''
  })

  out = out.replace(/\S+/g, (tok) => {
    if (!/[A-Za-z]/.test(tok)) return tok
    let next = ''
    for (const ch of tok) {
      if (HOMOGLYPH_MAP.has(ch)) {
        normalizedHomoglyphs++
        next += HOMOGLYPH_MAP.get(ch)
      } else {
        next += ch
      }
    }
    return next
  })

  out = out.replace(/[\u2018\u2019]/g, () => { normalizedQuotes++; return "'" })
  out = out.replace(/[\u201C\u201D]/g, () => { normalizedQuotes++; return '"' })
  out = out
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.replace(/[ \t]+$/, '')
      if (trimmed.length !== line.length) trimmedTrailingSpaces++
      return trimmed
    })
    .join('\n')

  return {
    cleaned: out,
    removedZeroWidth,
    preservedTD613Zwnj,
    normalizedHomoglyphs,
    normalizedQuotes,
    trimmedTrailingSpaces,
    changed: out !== raw,
  }
}

function wordNgrams(words, n) {
  const out = new Set()
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(' '))
  return out
}

function longestSharedWordSpans(srcWords, tgtWords, minLen = 4) {
  if (srcWords.length < minLen || tgtWords.length < minLen) return []
  const spans = []
  const usedTgt = new Set()
  for (let i = 0; i <= tgtWords.length - minLen; i++) {
    if (usedTgt.has(i)) continue
    let bestLen = 0
    for (let j = 0; j <= srcWords.length - minLen; j++) {
      let k = 0
      while (i + k < tgtWords.length && j + k < srcWords.length && tgtWords[i + k] === srcWords[j + k]) k++
      if (k >= minLen && k > bestLen) bestLen = k
    }
    if (bestLen >= minLen) {
      spans.push(tgtWords.slice(i, i + bestLen).join(' '))
      for (let u = i; u < i + bestLen; u++) usedTgt.add(u)
    }
  }
  return unique(spans)
}

export function comparePromptToOutput(sources, targetText, controls = []) {
  const cleanTarget = sanitizeCanaries(targetText, { preserveTD613Envelope: false }).cleaned
  const tgtWords = tokenizeWords(cleanTarget)
  const tgt3 = wordNgrams(tgtWords, 3)
  const tgt5 = wordNgrams(tgtWords, 5)
  const tgtStyle = inspectSpecimenForensics(cleanTarget, 'Target').stylometry
  const controlTokens = new Set(controls.flatMap((c) => tokenizeWords(sanitizeCanaries(c.text || '', { preserveTD613Envelope: false }).cleaned)))
  const control3 = new Set(controls.flatMap((c) => [...wordNgrams(tokenizeWords(sanitizeCanaries(c.text || '', { preserveTD613Envelope: false }).cleaned), 3)]))
  const tgtRare = new Set(tgtWords.filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !controlTokens.has(w)))
  const tgtFormulas = new Set(signatures(cleanTarget).filter((s) => s.startsWith('formula ')))

  const perSource = sources.map((src, idx) => {
    const cleanSrc = sanitizeCanaries(src.text || '', { preserveTD613Envelope: false }).cleaned
    const srcWords = tokenizeWords(cleanSrc)
    const src3 = wordNgrams(srcWords, 3)
    const src5 = wordNgrams(srcWords, 5)
    const shared3 = [...tgt3].filter((g) => src3.has(g) && !control3.has(g))
    const shared5 = [...tgt5].filter((g) => src5.has(g))
    const spans = longestSharedWordSpans(srcWords, tgtWords, 4)
    const srcRare = new Set(srcWords.filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !controlTokens.has(w)))
    const sharedRare = [...tgtRare].filter((w) => srcRare.has(w))
    const srcFormulas = signatures(cleanSrc).filter((s) => s.startsWith('formula '))
    const sharedFormulas = srcFormulas.filter((f) => tgtFormulas.has(f))
    const srcStyle = inspectSpecimenForensics(cleanSrc, src.title || 'Source ' + (idx + 1)).stylometry
    const containment3 = tgt3.size ? Number((shared3.length / tgt3.size).toFixed(3)) : 0
    const rareRecall = srcRare.size ? Number((sharedRare.length / srcRare.size).toFixed(3)) : 0
    const compositeOverlap = Number(Math.min(1, containment3 * 0.45 + rareRecall * 0.35 + (spans.length ? 0.2 : 0) + (sharedFormulas.length ? 0.25 : 0)).toFixed(3))
    return {
      index: idx,
      title: src.title || 'Source #' + (idx + 1),
      verbatimSpans: spans.slice(0, 6),
      shared3GramCount: shared3.length,
      shared5GramCount: shared5.length,
      containment3,
      sharedRareTokens: sharedRare.slice(0, 12),
      rareRecall,
      sharedFormulas,
      deltaEntropy: Number(Math.abs(tgtStyle.wordEntropyBits - srcStyle.wordEntropyBits).toFixed(3)),
      deltaBurstiness: Number(Math.abs(tgtStyle.burstiness - srcStyle.burstiness).toFixed(3)),
      deltaTTR: Number(Math.abs(tgtStyle.ttr - srcStyle.ttr).toFixed(3)),
      compositeOverlap,
    }
  }).sort((a, b) => b.compositeOverlap - a.compositeOverlap)

  return {
    targetStylometry: tgtStyle,
    perSource,
    maxOverlap: perSource[0]?.compositeOverlap ?? 0,
    topSourceTitle: perSource[0]?.title ?? null,
    totalVerbatimSpans: perSource.reduce((acc, s) => acc + s.verbatimSpans.length, 0),
    formulaMatches: unique(perSource.flatMap((s) => s.sharedFormulas)),
  }
}

function splitCsvLine(line, delim) {
  const out = []
  let cur = '', inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++ }
      else inQuotes = !inQuotes
    } else if (ch === delim && !inQuotes) {
      out.push(cur.trim()); cur = ''
    } else cur += ch
  }
  out.push(cur.trim())
  return out
}

function coerceScalar(v) {
  if (v === '' || v == null) return null
  if (v === 'true') return true
  if (v === 'false') return false
  if (v === 'null') return null
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v)
  return v
}

export function parseFlexibleRecords(rawText) {
  const s = String(rawText ?? '').trim()
  check(s.length > 0, 'Provide CSV, TSV, JSON array, or JSONL input')
  if (s.startsWith('[') || s.startsWith('{')) {
    try {
      const parsed = JSON.parse(s)
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch {}
    const lines = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    if (lines.every((l) => l.startsWith('{'))) return lines.map((l) => JSON.parse(l))
  }
  const lines = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  check(lines.length >= 2, 'CSV/TSV requires a header row and at least one data row')
  const delim = lines[0].includes('\t') ? '\t' : ','
  const headers = splitCsvLine(lines[0], delim)
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line, delim)
    const row = {}
    headers.forEach((h, i) => {
      if (h) row[h] = coerceScalar(cells[i] ?? '')
    })
    return row
  })
}

function extractTextFromContent(content) {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content.map((part) => (typeof part === 'string' ? part : part?.text || part?.content || '')).filter(Boolean).join('\n')
  }
  if (content && typeof content === 'object') {
    if (Array.isArray(content.parts)) return extractTextFromContent(content.parts)
    if (typeof content.text === 'string') return content.text
  }
  return ''
}

export function parseUniversalSpecimenImport(rawText, filename = 'specimen.txt') {
  const s = String(rawText ?? '').trim()
  check(s.length > 0, 'Imported file is empty')
  const baseName = String(filename || 'specimen').replace(/\.[^.]+$/, '')

  if (s.startsWith('{') || s.startsWith('[')) {
    let parsed = null
    try { parsed = JSON.parse(s) } catch { parsed = null }
    if (parsed !== null) {
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.observations)) {
        return {
          format: parsed.schema || 'recon-salon.estate',
          items: parsed.observations.map((o, i) => ({
            title: o.title || `${baseName} #${i + 1}`,
            text: String(o.text || ''),
            scope: o.scope === 'WWW' ? 'WWW' : 'PRIVATE',
            when: Array.isArray(o.when) && o.when.length === 2 ? o.when : [i + 1, i + 1],
            genre: o.genre || 'memo',
            notes: o.notes || '',
            change: o.change || '',
            control: o.control === true,
            url: o.url || '',
            digest: o.digest,
            claim: o.claim,
            raw: o,
          })),
        }
      }

      const convList = Array.isArray(parsed) && parsed[0]?.mapping ? parsed : (parsed?.mapping ? [parsed] : null)
      if (convList) {
        const items = []
        let seq = 1
        for (const conv of convList.slice(0, 6)) {
          const convTitle = conv.title || baseName
          const nodes = Object.values(conv.mapping || {})
            .filter((n) => n?.message?.content && ['user', 'assistant', 'system'].includes(n.message?.author?.role))
            .sort((a, b) => (a.message?.create_time || 0) - (b.message?.create_time || 0))
          for (const node of nodes) {
            const role = node.message.author.role
            const text = extractTextFromContent(node.message.content).trim()
            if (!text) continue
            items.push({
              title: `${convTitle} · ${role === 'assistant' ? 'LLM Output' : role === 'system' ? 'System Prompt' : 'User Prompt'} #${seq}`,
              text,
              scope: role === 'assistant' ? 'WWW' : 'PRIVATE',
              when: [seq, seq],
              genre: role === 'assistant' ? 'llm-output' : 'llm-prompt',
              notes: `Imported from ChatGPT export (${role})`,
              change: '',
              control: false,
            })
            seq++
            if (items.length >= 24) break
          }
        }
        check(items.length > 0, 'No readable user/assistant messages found in ChatGPT export')
        return { format: 'chatgpt-transcript', items }
      }

      const msgList = Array.isArray(parsed) && parsed[0] && ('role' in parsed[0] || 'sender' in parsed[0])
        ? parsed
        : Array.isArray(parsed?.messages) ? parsed.messages
        : Array.isArray(parsed?.chat_messages) ? parsed.chat_messages
        : null
      if (msgList) {
        const items = []
        let seq = 1
        for (const m of msgList) {
          const role = String(m.role || m.sender || 'user').toLowerCase()
          const text = extractTextFromContent(m.content ?? m.text ?? '').trim()
          if (!text) continue
          const isOut = ['assistant', 'model', 'bot', 'ai'].includes(role)
          items.push({
            title: `${baseName} · ${isOut ? 'LLM Output' : 'Prompt (' + role + ')'} #${seq}`,
            text,
            scope: isOut ? 'WWW' : 'PRIVATE',
            when: [seq, seq],
            genre: isOut ? 'llm-output' : 'llm-prompt',
            notes: `Imported from LLM chat JSON (${role})`,
            change: '',
            control: false,
          })
          seq++
          if (items.length >= 24) break
        }
        check(items.length > 0, 'No readable messages found in chat JSON')
        return { format: 'llm-chat-json', items }
      }

      if (Array.isArray(parsed) && parsed.every((r) => r && typeof r.text === 'string')) {
        return {
          format: 'specimen-json-array',
          items: parsed.slice(0, 28).map((r, i) => ({
            title: r.title || `${baseName} #${i + 1}`,
            text: r.text,
            scope: r.scope === 'WWW' ? 'WWW' : 'PRIVATE',
            when: Array.isArray(r.when) && r.when.length === 2 ? r.when : [i + 1, i + 1],
            genre: r.genre || 'memo',
            notes: r.notes || '',
            change: r.change || '',
            control: Boolean(r.control),
          })),
        }
      }
    }
  }

  if (/\.(csv|tsv)$/i.test(filename)) {
    const rows = parseFlexibleRecords(s)
    const items = rows.filter((r) => typeof r.text === 'string' && r.text.trim()).slice(0, 28).map((r, i) => ({
      title: String(r.title || `${baseName} #${i + 1}`),
      text: String(r.text),
      scope: String(r.scope || '').toUpperCase() === 'WWW' ? 'WWW' : 'PRIVATE',
      when: [Number(r.start ?? i + 1), Number(r.end ?? r.start ?? i + 1)],
      genre: String(r.genre || 'memo'),
      notes: String(r.notes || 'Imported from CSV/TSV'),
      change: String(r.change || ''),
      control: String(r.role || '').toLowerCase().includes('control') || r.control === true,
    }))
    check(items.length > 0, 'CSV/TSV must include a "text" column')
    return { format: 'specimen-csv', items }
  }

  let body = s, title = baseName, scope = 'PRIVATE', genre = 'memo'
  const fm = s.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (fm) {
    body = fm[2].trim()
    const tMatch = fm[1].match(/^title:\s*(.+)$/mi)
    const sMatch = fm[1].match(/^scope:\s*(.+)$/mi)
    const gMatch = fm[1].match(/^genre:\s*(.+)$/mi)
    if (tMatch) title = tMatch[1].trim().replace(/^["']|["']$/g, '')
    if (sMatch && /www|public/i.test(sMatch[1])) scope = 'WWW'
    if (gMatch) genre = gMatch[1].trim()
  }
  return {
    format: 'plain-document',
    items: [{
      title,
      text: body,
      scope,
      when: [1, 1],
      genre,
      notes: `Imported file: ${filename}`,
      change: '',
      control: false,
    }],
  }
}

export const TARGET_LLM_PROFILES = Object.freeze({
  openai_gpt6: {
    id: 'openai_gpt6',
    label: 'OpenAI GPT-6 (GPT-6.3 Astra · Sol · Luna)',
    models: ['gpt-6.3-astra', 'gpt-6.3-sol', 'gpt-6.3-luna', 'gpt-6.2-astra', 'gpt-6-astra'],
    sheenMarkers: ['here is a clear summary', 'in summary', 'key takeaways', 'notably', 'additionally', 'overall'],
    expectedSheenPrior: 0.42,
    causalPreservationRate: 0.68,
    formulaRenameRate: 0.72,
    signatureNote: 'GPT-6 Astra/Sol/Luna lineage: crisp structured synthesis and systematic variable renaming (a=b+b -> x=y+y); often preserves rare domain anchors and causal edge order.',
  },
  anthropic_claude: {
    id: 'anthropic_claude',
    label: 'Anthropic Claude (Opus/Sonnet/Haiku 5.5 · Fable/Mythos 5.2)',
    models: ['claude-opus-5.5', 'claude-sonnet-5.5', 'claude-haiku-5.5', 'claude-fable-5.2', 'claude-mythos-5.2', 'claude-duet'],
    sheenMarkers: ['to summarize', 'it is worth noting', 'importantly', 'specifically', 'in essence'],
    expectedSheenPrior: 0.34,
    causalPreservationRate: 0.76,
    formulaRenameRate: 0.55,
    signatureNote: 'Claude 5.5 / Fable / Mythos lineage: careful qualification with strong technical noun retention; leaks human register when domain constraints are tight.',
  },
  google_gemini: {
    id: 'google_gemini',
    label: 'Google Gemini (Gemini 4 Neon/Carbon · Titanium · 3 Flash)',
    models: ['gemini-4-neon', 'gemini-4-carbon', 'gemini-titanium', 'gemini-3-flash', 'gemini-3-pro'],
    sheenMarkers: ['based on the provided', 'summary of', 'key points', 'furthermore', 'consequently'],
    expectedSheenPrior: 0.38,
    causalPreservationRate: 0.64,
    formulaRenameRate: 0.62,
    signatureNote: 'Gemini 4 / Titanium / 3 Flash lineage: high-throughput normalization and synonym substitution; tends to flatten multi-hop human clauses into parallel bullets.',
  },
  xai_grok: {
    id: 'xai_grok',
    label: 'xAI Grok (Grok 4.7 / 4.6 / 4)',
    models: ['grok-4.7', 'grok-4.6', 'grok-4'],
    sheenMarkers: ['bottom line', 'in short', 'here is the breakdown', 'key details'],
    expectedSheenPrior: 0.30,
    causalPreservationRate: 0.74,
    formulaRenameRate: 0.48,
    signatureNote: 'Grok 4.x lineage: direct colloquial restatement with high retention of causal claims and contentious assertions.',
  },
  open_weights: {
    id: 'open_weights',
    label: 'Open-Weights (DeepSeek-V4.1 · Qwen4 · Llama 4 · Mistral)',
    models: ['deepseek-v4.1-flash-1214', 'qwen4-max', 'qwen4-35b-a3b', 'llama-4-maverick', 'llama-4-scout', 'mistral-large'],
    sheenMarkers: ['here is the', 'sure,', 'below is', 'as requested'],
    expectedSheenPrior: 0.25,
    causalPreservationRate: 0.81,
    formulaRenameRate: 0.35,
    signatureNote: 'DeepSeek-V4.1 / Qwen4 / Llama 4 / Mistral lineage: lower paraphrase distance; frequently retains verbatim human n-grams, formulas, and idiosyncratic phrasing.',
  },
  unknown_mixed: {
    id: 'unknown_mixed',
    label: 'Unknown / Mixed / Any Custom Model ID',
    models: ['custom-model'],
    sheenMarkers: ['in summary', 'here is', 'key points', 'furthermore', 'overall'],
    expectedSheenPrior: 0.35,
    causalPreservationRate: 0.70,
    formulaRenameRate: 0.55,
    signatureNote: 'Model-agnostic prior weighting structural formulas, causal graphs, and helper-voice residuals equally across any standard, frontier, or custom model.',
  },
  direct_human: {
    id: 'direct_human',
    label: 'Direct Human (Unmediated)',
    models: [],
    sheenMarkers: [],
    expectedSheenPrior: 0.08,
    causalPreservationRate: 0.95,
    formulaRenameRate: 0.10,
    signatureNote: 'No LLM mediation assumed; direct human authorship comparison across stylometry, formulas, and causal structure.',
  },
})

export const PROBE_LLM_MODES = Object.freeze({
  deterministic_local: {
    id: 'deterministic_local',
    label: 'Built-In Deterministic Engine (Zero-LLM Local)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'Built-In Deterministic Engine',
    description: 'Pure in-browser reconstruction using Stratum-3 causal graphs, variable-invariant formulas, Phase-14 completion priors, and Tarjan SCC deduplication.',
  },
  external_relay: {
    id: 'external_relay',
    label: 'External LLM Relay (Copy/Paste Prompt — Any Model)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'claude-opus-5.5',
    description: 'Generates a Target-LLM-calibrated Human Input Reconstruction & WWW Search prompt for GPT-6, Claude, Gemini, Grok, DeepSeek, Qwen, or Ollama.',
  },
  openai_compatible_byok: {
    id: 'openai_compatible_byok',
    label: 'Direct OpenAI-Compatible API (GPT-6 / Grok / DeepSeek / Qwen / Ollama)',
    requiresNetwork: true,
    defaultEndpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-6.3-astra',
    description: 'Calls any OpenAI-compatible /v1/chat/completions endpoint (OpenAI GPT-6, xAI Grok, DeepSeek, Qwen, vLLM, LM Studio, or local Ollama) with RAM-only key.',
  },
  anthropic_byok: {
    id: 'anthropic_byok',
    label: 'Direct Anthropic API (Claude 5.5 / Fable / Mythos BYOK)',
    requiresNetwork: true,
    defaultEndpoint: 'https://api.anthropic.com/v1/messages',
    defaultModel: 'claude-opus-5.5',
    description: 'Calls Anthropic /v1/messages directly using your RAM-only x-api-key header on explicit click.',
  },
  gemini_byok: {
    id: 'gemini_byok',
    label: 'Direct Google Gemini API (Gemini 4 / Gemini 3 BYOK)',
    requiresNetwork: true,
    defaultEndpoint: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-4-neon',
    description: 'Calls Google Gemini generateContent REST API directly using your RAM-only API key on explicit click.',
  },
})

export function buildWwwHumanSearchQueries(text = '', targetLlmId = 'unknown_mixed') {
  const raw = String(text || '').trim()
  if (!raw) return { queries: [], rareAnchors: [], formulaSkeletons: [], targetProfile: TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed }
  const targetProfile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  const sigs = signatures(raw)
  const formulaSkeletons = sigs.filter((s) => s.startsWith('formula ')).map((s) => s.slice(8)).slice(0, 6)

  // Extract high-signal technical/identifier anchors (codes, hyphenated IDs, rare >6-char non-stopwords)
  const codeTokens = unique([...raw.matchAll(/\b[A-Z]{2,}[_-]?\d+[A-Z0-9_-]*\b/g)].map((m) => m[0])).slice(0, 6)
  const stop = new Set(['summary', 'external', 'oversight', 'briefing', 'routine', 'schedule', 'remained', 'nominal', 'throughout', 'quarter', 'whenever', 'across', 'confirmed', 'standard', 'however', 'therefore', 'because', 'between', 'without'])
  const words = raw.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length >= 6 && !stop.has(w))
  const rareWords = unique(words).slice(0, 8)
  const bigrams = []
  const cleanTokens = raw.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean)
  for (let i = 0; i < cleanTokens.length - 1; i += 1) {
    const a = cleanTokens[i], b = cleanTokens[i + 1]
    if (a.length >= 5 && b.length >= 5 && !stop.has(a) && !stop.has(b)) {
      bigrams.push(`"${a} ${b}"`)
    }
  }
  const uniqueBigrams = unique(bigrams).slice(0, 5)
  const queries = []
  if (codeTokens.length && rareWords.length) {
    queries.push({
      purpose: 'Identifier + Domain Anchor Search (WWW / Forums / GitHub)',
      query: `"${codeTokens[0]}" ${rareWords.slice(0, 3).map((w) => `"${w}"`).join(' ')}`,
    })
  }
  if (uniqueBigrams.length >= 2) {
    queries.push({
      purpose: 'Surviving Conceptual Bigram Pair (Post-LLM Paraphrase Match)',
      query: `${uniqueBigrams[0]} ${uniqueBigrams[1]}`,
    })
  }
  if (formulaSkeletons.length) {
    queries.push({
      purpose: 'Invariant Structural Relation Search (Variable-Renamed)',
      query: `${uniqueBigrams[0] || rareWords.slice(0, 2).join(' ')} ("=" OR "obeys" OR "equals")`,
    })
  }
  if (rareWords.length >= 4) {
    queries.push({
      purpose: 'Broad Human Vocabulary Cluster (Exclude AI Summary Boilerplate)',
      query: `${rareWords.slice(0, 4).join(' ')} -"Here is a clear summary" -"In summary"`,
    })
  }
  return {
    targetProfile,
    rareAnchors: [...codeTokens, ...rareWords].slice(0, 10),
    formulaSkeletons,
    bigrams: uniqueBigrams,
    queries,
  }
}

export function buildHumanReconProbePrompt({
  targetText = '',
  targetLlmId = 'unknown_mixed',
  targetModelExact = '',
  probeModelName = 'Operator Probe LLM',
  rareAnchors = [],
  formulaSkeletons = [],
  causalTriples = [],
} = {}) {
  const profile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  const targetName = String(targetModelExact || '').trim() ? `${profile.label} [exact: ${targetModelExact.trim()}]` : profile.label
  return [
    `[TD613 HUMAN RECONNAISSANCE & INPUT RECONSTRUCTION PROMPT]`,
    `Target Source Model Prior: ${targetName} (${profile.signatureNote})`,
    `Probe Engine: ${probeModelName}`,
    ``,
    `Task: Reconstruct the probable underlying HUMAN input / prompt / source memo behind the target text below, and separate genuine human cognitive fingerprints from ${targetName} smoothing.`,
    `Do NOT guess unverified identity facts. Mark uncertain slots as [UNRESOLVED].`,
    ``,
    `Observed Structural Invariants:`,
    `- Rare Domain Anchors: ${rareAnchors.join(', ') || 'None extracted'}`,
    `- Variable-Invariant Formulas: ${formulaSkeletons.join(', ') || 'None extracted'}`,
    `- Stratum-3 Causal Edges: ${causalTriples.join(' | ') || 'None extracted'}`,
    ``,
    `Target Text:`,
    `"""`,
    String(targetText || '').trim(),
    `"""`,
    ``,
    `Return:`,
    `1. Reconstructed Human Input / Intent (what the human originally fed or wrote before ${targetName} rewriting).`,
    `2. Residual Human Fingerprints (domain assumptions, causal claims, non-default framing that ${targetName} did not invent).`,
    `3. Targeted WWW Search Queries (3–5 boolean queries to locate earlier unmediated human posts by this same author).`,
  ].join('\n')
}

export function demoWhistleblowerCase() {
  return {
    specimens: [
      {
        title: 'Internal Draft · TD613-Bound Sensor Note',
        scope: 'PRIVATE',
        when: [1, 2],
        genre: 'memo',
        notes: 'Valid TD613 Safe Harbor PUA/SAC/SHI# attestation + hostile insider U+200B & Cyrillic homoglyph canary',
        control: false,
        // Synthetic practice-entrant TD613 PUA U+10D613 + Khona\u200Clit-po + canonical covenant binding + placeholder entrant suffix 00000001
        // PLUS hostile U+200B + Cyrillic 'а' (U+0430) in 'cаlibration' (caught & isolated!)
        text: '\u{10D613} Khona\u200Clit-po ∴ 𝌋 Night shift audit (EXHIBIT-72) logged anomalous carrier drift whenever threshold obeys a = b + b across regional relay nodes. Preserve raw c\u0430libration\u200B hashes before administrative closure at 2026-11-04T02:15Z. TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · SHI#:TD613-SH-9B07D8B-00000001 · ⟐',
      },
      {
        title: 'Prompt to External LLM · Rewrite Request',
        scope: 'PRIVATE',
        when: [3, 3],
        genre: 'llm-prompt',
        notes: 'Private operator prompt asking an external model to summarize the draft without leaking origin',
        control: false,
        text: 'Summarize the EXHIBIT-72 carrier drift threshold formula a = b + b and raw calibration hash warning in neutral compliance prose without mentioning night shift or timestamps.',
      },
      {
        title: 'Public Press Release · Compliance Bulletin',
        scope: 'WWW',
        url: 'https://example.org/public/compliance-bulletin',
        when: [4, 5],
        genre: 'memo',
        notes: 'Authorized public institutional bulletin (synthetic example.org placeholder)',
        control: false,
        text: 'Compliance review confirmed standard filing windows across all regional offices. Routine schedule checks remained nominal throughout the quarter.',
      },
      {
        title: 'Public Post / LLM Output · Laundered Composite',
        scope: 'WWW',
        url: 'https://example.org/public/oversight-briefing',
        when: [6, 8],
        genre: 'llm-output',
        notes: 'Suspected laundered composite mixing private draft formula + public compliance boilerplate (synthetic example.org placeholder)',
        control: false,
        text: 'Here is a clear summary: external oversight briefing noted that the relay threshold obeys x = y + y whenever anomalous carrier drift appears across regional nodes. Routine schedule checks remained nominal throughout the quarter.',
      },
      {
        title: 'Boilerplate Control · Standard Legal Notice',
        scope: 'PRIVATE',
        when: [0, 0],
        genre: 'memo',
        notes: 'Negative control boilerplate to discount routine template overlap',
        control: true,
        text: 'Compliance review confirmed standard filing windows. Routine schedule checks remained nominal across all regional offices.',
      },
    ],
    aacpDraft: 'In summary, independent oversight briefing confirmed that the relay threshold obeys x = y + y when anomalous carrier drift appears across regional nodes. Preserve raw c\u0430libration\u200B records for reference before closure. Khona\u200Clit-po · ⟐',
    expressionCheck: expression('a = b + b'),
  }
}
