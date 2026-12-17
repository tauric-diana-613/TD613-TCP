// Recon Salon — Safe Harbor Provenance Attestation, Pre-Transform Custody Lock,
// Frontier LLM Targeting Profiles, WWW Open-Web Query Synthesis, Prompt-Overlap
// & Universal Transcript/Document Importer.
// Zero external dependencies; deterministic pure-JS execution in browser and Node.
import { check, unique } from './field.js'
import { signatures } from './archive.js'
import { expression } from './transmission.js'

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

export function normalizeNfcLf(text = '') {
  const nfc = String(text ?? '').normalize('NFC').replace(/\r\n?/g, '\n')
  return nfc.endsWith('\n') ? nfc : `${nfc}\n`
}

export async function sha256NfcLfHex(text = '') {
  const bytes = new TextEncoder().encode(normalizeNfcLf(text))
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Pre-Transform Human Authorship Lock & Stage-3 Provenance Reveal Proof.
 * Commits a 256-bit salted NFC-LF SHA-256 + SAC[...] seal to a raw human antecedent BEFORE
 * any Hush/perturbation transformation, preserving Human Antecedent, Witness Custody A_W,
 * and Sovereign Closure as non-fungible coordinates.
 */
export async function lockHumanAuthorshipAntecedent({
  title = 'Human Antecedent',
  rawText = '',
  sacToken = TD613_PROVENANCE_CONSTANTS.CANONICAL_SAC,
  custodyArchive = 'A_W',
  saltHex = null,
} = {}) {
  const clean = String(rawText || '')
  check(clean.trim().length > 0, 'Provide non-empty human antecedent text before locking')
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
      custodyCoordinates: {
        humanAntecedent: 'COMMITTED_PRE_TRANSFORM',
        witnessCustody: custodyArchive,
        sovereignClosure: 'RESERVED_TO_HUMAN_OPERATOR',
      },
      protectedAgainst: ['Author Hijack (A_h)', 'Model-Becomes-Regime (M_r)', 'Stage-4 Credit Theft'],
    },
    privateRevealProof: {
      schema: 'td613.recon-salon.stage3-provenance-reveal-proof/v1',
      title,
      sacToken,
      saltHex: salt,
      rawNfcLfSha256,
      saltedCommitmentSha256,
      lockedAtUtc,
      rawText: clean,
    },
  }
}

export async function verifyStage3RevealProof(publicSeal, privateRevealProof) {
  check(publicSeal && privateRevealProof, 'Provide both publicSeal and privateRevealProof')
  const recomputedRaw = await sha256NfcLfHex(privateRevealProof.rawText ?? privateRevealProof.rawAntecedentText ?? '')
  const recomputedCommit = await sha256NfcLfHex(
    `td613.pre-transform-lock/v1|${privateRevealProof.sacToken}|${privateRevealProof.saltHex}|${recomputedRaw}`,
  )
  const rawMatch = recomputedRaw === privateRevealProof.rawNfcLfSha256
  const commitMatch = recomputedCommit === publicSeal.saltedCommitmentSha256
  const sacMatch = privateRevealProof.sacToken === publicSeal.sacToken
  return {
    verified: rawMatch && commitMatch && sacMatch,
    rawMatch,
    commitMatch,
    sacMatch,
    rawNfcLfSha256: recomputedRaw,
    saltedCommitmentSha256: recomputedCommit,
    standing: rawMatch && commitMatch && sacMatch
      ? 'PRE_TRANSFORM_ANTECEDENT_VERIFIED_LOCAL'
      : 'REVEAL_PROOF_MISMATCH_HOLD',
  }
}

/**
 * Decodes and verifies TD613 Safe Harbor PUA Badge & Binding Provenance Attestations.
 * Accepts arbitrary per-entrant 8-hex SHI# suffixes under canonical TD613-SH-9B07D8B-.
 */
export function decodeTD613Provenance(text = '') {
  const raw = String(text ?? '')
  const puaIndices = []
  for (let i = 0; i < raw.length; ) {
    const cp = raw.codePointAt(i)
    const step = cp > 0xffff ? 2 : 1
    if (cp === 0x10d613) puaIndices.push(i)
    i += step
  }
  const puaLiteralMention = /\bU\+10D613\b/u.test(raw)

  const khonaMatches = []
  for (const m of raw.matchAll(/Khona\u200Clit-po/gu)) {
    khonaMatches.push({ index: m.index, zwnjIndex: m.index + 5 })
  }

  const writerlyCount = (raw.match(/\u{1D30B}/gu) || []).length
  const readerlyCount = (raw.match(/\u27D0/gu) || []).length
  const fermataCount = (raw.match(/\u{1D110}/gu) || []).length

  const bindings = []
  for (const m of raw.matchAll(/TD613-Binding:#([0-9A-Fa-f]{7})\/SAC\[([A-Z0-9_-]{4,32})\]/gu)) {
    const prefix = m[1].toUpperCase()
    const sacToken = m[2]
    bindings.push({
      raw: m[0],
      prefix,
      sacToken,
      canonicalMatch: prefix === TD613_PROVENANCE_CONSTANTS.CANONICAL_BINDING_PREFIX,
    })
  }
  const sacTokens = unique([
    ...bindings.map((b) => b.sacToken),
    ...[...raw.matchAll(/SAC\[([A-Z0-9_-]{4,32})\]/gu)].map((m) => m[1]),
  ])

  // SHI#:TD613-SH-9B07D8B-XXXXXXXX (last 8 hex digits are unique per harbor entrant)
  const shis = []
  for (const m of raw.matchAll(/(?:SHI#\s*:\s*)?(TD613-SH-[0-9A-Fa-f]{7}-[0-9A-Fa-f]{8})/gu)) {
    const shi = m[1].toUpperCase()
    const validFormat = TD613_PROVENANCE_CONSTANTS.SHI_PATTERN.test(shi)
    const entrantSuffix = shi.slice(-8)
    const isSyntheticPlaceholder = entrantSuffix === '00000000' || entrantSuffix === '00000001'
    shis.push({ shi, entrantSuffix, isSyntheticPlaceholder, validFormat, canonicalPrefixMatch: shi.startsWith('TD613-SH-9B07D8B-') })
  }

  const canonicalCovenantPresent = /Tauric Diana\s*[—-]\s*Crimean heritage custodianship/iu.test(raw)
  const displayCovenantPresent = /Blood Rite 613/iu.test(raw)
  const payloadMatch = raw.match(/\bpayload\s+(\d+)\b/iu)
  const dateMatch = raw.match(/\b(20\d{2}-\d{2}-\d{2})\b/u)

  const checks = {
    pua_present: puaIndices.length > 0 || puaLiteralMention,
    khona_zwnj_intact: khonaMatches.length > 0,
    binding_canonical_sha_prefix: bindings.length > 0 && bindings.every((b) => b.canonicalMatch),
    shi_valid_pattern: shis.length > 0 && shis.every((s) => s.validFormat),
    sac_seal_present: sacTokens.length > 0,
    envelope_seals_present: writerlyCount > 0 || readerlyCount > 0,
  }
  const passedChecks = Object.values(checks).filter(Boolean).length
  const present = passedChecks > 0 || canonicalCovenantPresent || displayCovenantPresent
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
    schemaFamily: TD613_PROVENANCE_CONSTANTS.SCHEMA_FAMILY,
    cpfgMode,
    digestScope: TD613_PROVENANCE_CONSTANTS.DIGEST_SCOPE,
    badgeId: puaIndices.length > 0 ? TD613_PROVENANCE_CONSTANTS.BADGE_ID : null,
    puaGlyphCount: puaIndices.length,
    puaLiteralMention,
    khonaCount: khonaMatches.length,
    authorizedZwnjCount: khonaMatches.length,
    writerlyCount,
    readerlyCount,
    fermataCount,
    bindings,
    sacTokens,
    shis,
    canonicalCovenantPresent,
    displayCovenantPresent,
    payloadNumber: payloadMatch ? Number(payloadMatch[1]) : null,
    declaredDate: dateMatch ? dateMatch[1] : null,
    checks,
    claimCeiling: 'Provenance markers attest structural format and canonical SHA-256 prefix locally; they do not substitute for independent external custody or identity adjudication.',
  }
}

function tokenizeWords(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

function shannonEntropy(items) {
  if (!items.length) return 0
  const counts = new Map()
  for (const x of items) counts.set(x, (counts.get(x) || 0) + 1)
  let H = 0
  const n = items.length
  for (const c of counts.values()) {
    const p = c / n
    H -= p * Math.log2(p)
  }
  return Number(H.toFixed(3))
}

function wordNgrams(tokens, n) {
  const out = new Set()
  for (let i = 0; i + n <= tokens.length; i += 1) {
    out.add(tokens.slice(i, i + n).join(' '))
  }
  return out
}

/**
 * Clean philological & provenance profile for any specimen (zero watermark/redactor scanning).
 */
export function inspectSpecimenForensics(text, title = 'Specimen') {
  const raw = String(text ?? '')
  const provenance = decodeTD613Provenance(raw)
  const words = tokenizeWords(raw)
  const chars = [...raw.replace(/\s+/g, '')]
  const sentences = raw.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)
  const sentLens = sentences.map((s) => tokenizeWords(s).length).filter((n) => n > 0)
  const meanSent = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0
  const sdSent = sentLens.length > 1
    ? Math.sqrt(sentLens.reduce((a, b) => a + (b - meanSent) ** 2, 0) / sentLens.length)
    : 0
  const burstiness = (sdSent + meanSent) > 0
    ? Number(((sdSent - meanSent) / (sdSent + meanSent)).toFixed(3))
    : 0
  const uniqueWords = new Set(words)
  const freq = new Map()
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)
  const hapaxCount = [...freq.values()].filter((c) => c === 1).length
  const sigCount = signatures(raw).length

  return {
    title,
    provenance,
    stylometry: {
      wordCount: words.length,
      uniqueWords: uniqueWords.size,
      sentenceCount: sentences.length,
      typeTokenRatio: words.length ? Number((uniqueWords.size / words.length).toFixed(3)) : 0,
      hapaxRatio: words.length ? Number((hapaxCount / words.length).toFixed(3)) : 0,
      meanSentenceLength: Number(meanSent.toFixed(2)),
      sentenceLengthSd: Number(sdSent.toFixed(2)),
      burstiness,
      charEntropyBits: shannonEntropy(chars),
      wordEntropyBits: shannonEntropy(words),
      signatureCount: sigCount,
    },
  }
}

/**
 * Prompt-to-Output & Cross-Document Structural Leakage Comparison.
 * Measures exact n-gram overlap, longest verbatim run, rare-token overlap,
 * and variable-invariant formula leakage (a = b + b <-> x = y + y).
 */
export function comparePromptToOutput(sourceDocs, targetText, controls = []) {
  check(Array.isArray(sourceDocs) && sourceDocs.length > 0, 'Need at least one source document or prompt')
  check(typeof targetText === 'string' && targetText.trim().length > 0, 'Need non-empty output text to compare')
  const cleanTarget = String(targetText)
  const tTokens = tokenizeWords(cleanTarget)
  const tSet = new Set(tTokens)
  const t3 = wordNgrams(tTokens, 3)
  const tSigs = new Set(signatures(cleanTarget))

  const controlTokens = new Set(controls.flatMap((c) => tokenizeWords(c.text || '')))
  const control3 = new Set(controls.flatMap((c) => [...wordNgrams(tokenizeWords(c.text || ''), 3)]))

  const perSource = sourceDocs.map((src, idx) => {
    const sTokens = tokenizeWords(src.text || '')
    const sSet = new Set(sTokens)
    const s3 = wordNgrams(sTokens, 3)
    const sSigs = new Set(signatures(src.text || ''))

    const shared3 = [...s3].filter((g) => t3.has(g) && !control3.has(g))
    const sharedRare = [...sSet].filter((w) => w.length >= 6 && tSet.has(w) && !controlTokens.has(w))
    const sharedFormulas = [...sSigs].filter((s) => s.startsWith('formula ') && tSigs.has(s))

    let longestSpan = ''
    for (let i = 0; i < sTokens.length; i += 1) {
      for (let j = 0; j < tTokens.length; j += 1) {
        let k = 0
        while (i + k < sTokens.length && j + k < tTokens.length && sTokens[i + k] === tTokens[j + k]) k += 1
        if (k >= 4) {
          const phrase = sTokens.slice(i, i + k).join(' ')
          if (phrase.length > longestSpan.length) longestSpan = phrase
        }
      }
    }

    const jaccard3 = s3.size + t3.size - shared3.length > 0
      ? Number((shared3.length / (s3.size + t3.size - shared3.length)).toFixed(4))
      : 0
    const lexicalOverlap = sSet.size > 0
      ? Number(([...sSet].filter((w) => tSet.has(w) && !controlTokens.has(w)).length / sSet.size).toFixed(3))
      : 0
    const riskScore = Math.min(1, Number((
      jaccard3 * 2.2
      + (sharedFormulas.length ? 0.35 : 0)
      + (longestSpan ? Math.min(0.35, longestSpan.split(' ').length * 0.04) : 0)
      + Math.min(0.25, sharedRare.length * 0.03)
    ).toFixed(3)))

    return {
      sourceIndex: idx,
      title: src.title || `Source ${idx + 1}`,
      scope: src.scope || 'PRIVATE',
      riskScore,
      jaccard3,
      lexicalOverlap,
      sharedTrigramCount: shared3.length,
      sharedRareTerms: sharedRare.slice(0, 14),
      sharedFormulas,
      longestVerbatimSpan: longestSpan || null,
    }
  }).sort((a, b) => b.riskScore - a.riskScore)

  const maxRisk = perSource[0]?.riskScore ?? 0
  return {
    maxRisk,
    verdict: maxRisk >= 0.45 ? 'HIGH_PROMPT_OR_SOURCE_LEAK' : maxRisk >= 0.2 ? 'MODERATE_RESIDUAL_OVERLAP' : 'LOW_SURFACE_OVERLAP',
    perSource,
  }
}

/**
 * Universal Specimen & Transcript Importer:
 * Accepts Recon Salon case JSON, ChatGPT conversations.json, Claude/OpenAI message arrays,
 * CSV/TSV tables, Markdown with YAML frontmatter, or raw plain text.
 */
export function parseUniversalSpecimenImport(rawText, filename = 'specimen.txt') {
  const text = String(rawText ?? '').replace(/^\uFEFF/, '')
  const lower = String(filename || '').toLowerCase()

  if (lower.endsWith('.json') || /^\s*[\[{]/.test(text)) {
    try {
      const parsed = JSON.parse(text)
      if (parsed && Array.isArray(parsed.specimens)) {
        return {
          format: 'recon-case-bundle',
          items: parsed.specimens.map((s, i) => ({
            title: String(s.title || `Specimen ${i + 1}`),
            text: String(s.text || ''),
            scope: s.scope === 'WWW' ? 'WWW' : 'PRIVATE',
            when: Array.isArray(s.when) && s.when.length === 2 ? s.when : [i + 1, i + 1],
            genre: s.genre || 'brief',
            notes: s.notes || '',
            change: s.change || '',
            url: s.url || '',
            control: Boolean(s.control),
          })).filter((x) => x.text.trim()),
        }
      }
      if (parsed && parsed.mapping && typeof parsed.mapping === 'object') {
        const nodes = Object.values(parsed.mapping)
          .filter((n) => n?.message?.content?.parts?.length && ['user', 'assistant'].includes(n.message.author?.role))
          .sort((a, b) => (a.message.create_time || 0) - (b.message.create_time || 0))
        const items = nodes.map((n, i) => {
          const role = n.message.author.role
          const body = n.message.content.parts.map((p) => (typeof p === 'string' ? p : '')).join('\n').trim()
          return {
            title: `${parsed.title || 'Chat'} · #${i + 1} (${role === 'user' ? 'Human Prompt' : 'LLM Output'})`,
            text: body,
            scope: role === 'user' ? 'PRIVATE' : 'WWW',
            when: [i + 1, i + 1],
            genre: role === 'user' ? 'llm-prompt' : 'llm-output',
            notes: `Imported from ChatGPT transcript (${role})`,
            change: '',
            control: false,
          }
        }).filter((x) => x.text)
        if (items.length) return { format: 'chatgpt-transcript', items }
      }
      const msgArray = Array.isArray(parsed)
        ? parsed
        : (Array.isArray(parsed?.chat_messages) ? parsed.chat_messages : (Array.isArray(parsed?.messages) ? parsed.messages : null))
      if (msgArray && msgArray.length) {
        const items = []
        let seq = 1
        for (const entry of msgArray) {
          if (entry && entry.mapping && typeof entry.mapping === 'object') {
            const sub = parseUniversalSpecimenImport(JSON.stringify(entry), filename)
            for (const it of sub.items) { items.push({ ...it, when: [seq, seq] }); seq += 1 }
            continue
          }
          const role = entry?.role || entry?.sender || 'source'
          const body = typeof entry?.text === 'string'
            ? entry.text
            : (typeof entry?.content === 'string'
              ? entry.content
              : (Array.isArray(entry?.content) ? entry.content.map((c) => c?.text || '').join('\n') : ''))
          if (body && body.trim()) {
            const isHuman = /^(user|human|operator)$/i.test(role)
            items.push({
              title: entry?.title || `${filename.replace(/\.[^.]+$/, '')} · #${seq} (${isHuman ? 'Human Prompt' : 'LLM Output'})`,
              text: body.trim(),
              scope: isHuman ? 'PRIVATE' : 'WWW',
              when: [seq, seq],
              genre: isHuman ? 'llm-prompt' : 'llm-output',
              notes: `Imported chat message (${role})`,
              change: '',
              control: false,
            })
            seq += 1
          }
        }
        if (items.length) return { format: 'chat-json', items }
      }
    } catch {
      // Fall through to structured/plain-text handling
    }
  }

  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const sep = lower.endsWith('.tsv') ? '\t' : ','
    const lines = text.split(/\r?\n/).filter((l) => l.trim())
    if (lines.length >= 2) {
      const headers = lines[0].split(sep).map((s) => s.trim().toLowerCase().replace(/^"|"$/g, ''))
      const textCol = headers.findIndex((x) => ['text', 'body', 'content', 'message', 'excerpt'].includes(x))
      if (textCol >= 0) {
        const titleCol = headers.findIndex((x) => ['title', 'name', 'id', 'label'].includes(x))
        const scopeCol = headers.findIndex((x) => ['scope', 'visibility', 'kind'].includes(x))
        const items = lines.slice(1).map((line, i) => {
          const cols = line.split(sep).map((s) => s.trim().replace(/^"|"$/g, ''))
          const body = cols[textCol] || ''
          return {
            title: (titleCol >= 0 && cols[titleCol]) || `${filename} #${i + 1}`,
            text: body,
            scope: scopeCol >= 0 && /www|pub/i.test(cols[scopeCol] || '') ? 'WWW' : 'PRIVATE',
            when: [i + 1, i + 1],
            genre: 'record',
            notes: `Imported from ${filename}`,
            change: '',
            control: false,
          }
        }).filter((x) => x.text)
        if (items.length) return { format: 'tabular', items }
      }
    }
  }

  let body = text.trim()
  let title = filename.replace(/\.[^.]+$/, '') || 'Imported Specimen'
  let scope = 'PRIVATE'
  let genre = 'brief'
  const fm = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (fm) {
    const meta = fm[1]
    body = fm[2].trim()
    const tMatch = meta.match(/^title\s*:\s*(.+)$/im)
    const sMatch = meta.match(/^scope\s*:\s*(.+)$/im)
    const gMatch = meta.match(/^genre\s*:\s*(.+)$/im)
    if (tMatch) title = tMatch[1].trim().replace(/^["']|["']$/g, '')
    if (sMatch && /www|pub/i.test(sMatch[1])) scope = 'WWW'
    if (gMatch) genre = gMatch[1].trim().replace(/^["']|["']$/g, '')
  }

  return {
    format: 'text',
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

/**
 * Parse flexible JSONL, JSON array, or CSV rows for Observer / Rupture tables.
 */
export function parseFlexibleRecords(text) {
  const clean = String(text || '').trim()
  if (!clean) return []
  if (clean.startsWith('[')) {
    const parsed = JSON.parse(clean)
    check(Array.isArray(parsed), 'Expected JSON array of records')
    return parsed
  }
  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines[0].startsWith('{')) {
    return lines.map((l) => JSON.parse(l))
  }
  const sep = lines[0].includes('\t') ? '\t' : ','
  const headers = lines[0].split(sep).map((x) => x.trim())
  return lines.slice(1).map((line) => {
    const vals = line.split(sep).map((x) => x.trim())
    const row = {}
    headers.forEach((k, idx) => {
      const v = vals[idx]
      if (v === undefined || v === '') return
      if (v === 'true' || v === 'false') row[k] = v === 'true'
      else if (v === 'null') row[k] = null
      else if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(v)) row[k] = Number(v)
      else row[k] = v
    })
    return row
  })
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
    signatureNote: 'No LLM mediation assumed; direct human authorship comparison across 24D sight-setting, formulas, and causal structure.',
  },
})

export const PROBE_LLM_MODES = Object.freeze({
  deterministic_local: {
    id: 'deterministic_local',
    label: 'Built-In Deterministic TD613 Engines (Local Zero-Network)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'Built-In Deterministic Engine',
    description: 'Pure in-browser Sight-Setting (R^24), Open-Candidate Property Reconstruction Psi(X), Stratum-3 causal graphs, variable-invariant formulas, and Tarjan SCC deduplication.',
  },
  external_relay: {
    id: 'external_relay',
    label: 'External AI Relay (Copy/Paste Prompt — Any Frontier LLM)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'claude-opus-5.5',
    description: 'Generates a Sight-Setting + Psi(X) calibrated Human Input Reconstruction & WWW Search prompt for GPT-6, Claude 5.5/Fable, Gemini 4, Grok 4, DeepSeek, Qwen4, or Ollama.',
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

const GENERAL_ENGLISH_STOPWORDS = new Set([
  'about', 'above', 'across', 'after', 'again', 'against', 'almost', 'alone', 'along', 'already',
  'also', 'although', 'always', 'among', 'another', 'around', 'asked', 'asking', 'because', 'become',
  'becomes', 'been', 'before', 'began', 'behind', 'being', 'below', 'beside', 'besides', 'between',
  'beyond', 'both', 'brief', 'briefing', 'bring', 'called', 'cannot', 'certain', 'clear', 'clearly',
  'come', 'comes', 'confirmed', 'consider', 'could', 'course', 'current', 'currently', 'despite', 'detail',
  'details', 'different', 'does', 'doing', 'done', 'down', 'during', 'each', 'early', 'either', 'else',
  'enough', 'entire', 'especially', 'even', 'ever', 'every', 'everyone', 'everything', 'example', 'external',
  'fact', 'feel', 'few', 'find', 'first', 'following', 'form', 'former', 'found', 'from', 'full',
  'further', 'furthermore', 'general', 'generally', 'given', 'gives', 'going', 'good', 'great', 'group',
  'have', 'having', 'here', 'hers', 'herself', 'high', 'himself', 'however', 'important', 'importantly',
  'include', 'included', 'includes', 'including', 'indeed', 'instead', 'into', 'issue', 'items', 'itself',
  'just', 'keep', 'kept', 'kind', 'knew', 'know', 'known', 'large', 'largely', 'last', 'later', 'least',
  'less', 'like', 'likely', 'line', 'little', 'long', 'look', 'made', 'mainly', 'make', 'makes', 'making',
  'many', 'matter', 'maybe', 'mean', 'means', 'might', 'more', 'moreover', 'most', 'mostly', 'much', 'must',
  'myself', 'near', 'nearly', 'need', 'needed', 'needs', 'neither', 'never', 'next', 'nominal', 'none',
  'notably', 'note', 'noted', 'nothing', 'number', 'often', 'once', 'only', 'onto', 'open', 'order', 'other',
  'others', 'otherwise', 'ought', 'ours', 'ourselves', 'over', 'overall', 'oversight', 'part', 'particular',
  'particularly', 'past', 'people', 'perhaps', 'place', 'point', 'points', 'possible', 'present', 'probably',
  'problem', 'provide', 'provided', 'provides', 'public', 'quarter', 'quite', 'rather', 'really', 'recent',
  'recently', 'regarding', 'related', 'remain', 'remained', 'remains', 'report', 'reported', 'result',
  'results', 'right', 'routine', 'said', 'same', 'schedule', 'second', 'section', 'seem', 'seemed', 'seems',
  'seen', 'several', 'shall', 'should', 'show', 'showed', 'shown', 'shows', 'since', 'small', 'some',
  'someone', 'something', 'sometimes', 'somewhat', 'soon', 'specifically', 'standard', 'state', 'stated',
  'still', 'such', 'summary', 'summarize', 'sure', 'system', 'take', 'taken', 'takes', 'tell', 'than',
  'that', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'thereby', 'therefore', 'these', 'they',
  'thing', 'things', 'think', 'third', 'this', 'those', 'though', 'three', 'through', 'throughout', 'thus',
  'time', 'times', 'today', 'together', 'told', 'took', 'toward', 'towards', 'true', 'turn', 'under',
  'until', 'upon', 'used', 'using', 'usually', 'various', 'very', 'want', 'well', 'went', 'were', 'what',
  'whatever', 'when', 'whenever', 'where', 'whereas', 'whereby', 'whether', 'which', 'while', 'whilst',
  'whoever', 'whole', 'whom', 'whose', 'will', 'with', 'within', 'without', 'word', 'words', 'work', 'works',
  'world', 'worth', 'would', 'year', 'years', 'your', 'yours', 'yourself', 'additionally', 'according',
  'consequently', 'essentially', 'essence', 'based', 'breakdown', 'bottom', 'takeaways', 'checks',
])

export function buildOperatorSearchLinks(query) {
  const q = String(query || '').trim()
  if (!q) return []
  const enc = encodeURIComponent(q)
  return [
    { engine: 'DuckDuckGo', url: `https://duckduckgo.com/?q=${enc}` },
    { engine: 'Google', url: `https://www.google.com/search?q=${enc}` },
    { engine: 'GitHub', url: `https://github.com/search?type=code&q=${enc}` },
    { engine: 'arXiv', url: `https://arxiv.org/search/?query=${enc}&searchtype=all` },
  ]
}

export function buildWwwHumanSearchQueries(text = '', targetLlmId = 'unknown_mixed', opts = {}) {
  const raw = String(text || '').trim()
  const targetProfile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  if (!raw) return { queries: [], rareAnchors: [], formulaSkeletons: [], bigrams: [], targetProfile }

  const controlTexts = Array.isArray(opts.controlTexts) ? opts.controlTexts : []
  const causalRelations = Array.isArray(opts.causalRelations) ? opts.causalRelations : []
  const psiCoords = Array.isArray(opts.psiCoords) ? opts.psiCoords : []
  const ruptureAnchors = Array.isArray(opts.ruptureAnchors) ? opts.ruptureAnchors : []

  const ctrlWordSet = new Set(controlTexts.flatMap((c) => tokenizeWords(c)))
  const ctrlBigrams = new Set()
  for (const c of controlTexts) {
    const ct = tokenizeWords(c)
    for (let i = 0; i < ct.length - 1; i += 1) ctrlBigrams.add(`${ct[i]} ${ct[i + 1]}`)
  }
  const ctrlSigs = new Set(controlTexts.flatMap((c) => signatures(c)))

  const sigs = signatures(raw).filter((s) => !ctrlSigs.has(s))
  const formulaSkeletons = sigs.filter((s) => s.startsWith('formula ')).map((s) => s.slice(8)).slice(0, 6)

  const codeTokens = unique([
    ...[...raw.matchAll(/\b[A-Z]{2,}[_-]?\d+[A-Z0-9_-]*\b/g)].map((m) => m[0]),
    ...[...raw.matchAll(/\b(?:valve|gate|pump|unit|pier|node|annex|sector|basin|exhibit|docket)\s+[A-Z0-9]{1,5}\b/gi)].map((m) => m[0].trim()),
  ]).filter((tok) => !ctrlWordSet.has(tok.toLowerCase())).slice(0, 6)

  const cleanTokens = tokenizeWords(raw)
  const rareWords = unique(
    cleanTokens.filter((w) => w.length >= 5 && !GENERAL_ENGLISH_STOPWORDS.has(w) && !ctrlWordSet.has(w) && !/^\d+$/.test(w)),
  ).slice(0, 10)

  const bigrams = []
  for (let i = 0; i < cleanTokens.length - 1; i += 1) {
    const a = cleanTokens[i], b = cleanTokens[i + 1]
    const pair = `${a} ${b}`
    if (
      a.length >= 4 && b.length >= 4 &&
      !GENERAL_ENGLISH_STOPWORDS.has(a) && !GENERAL_ENGLISH_STOPWORDS.has(b) &&
      !ctrlBigrams.has(pair) && !(ctrlWordSet.has(a) && ctrlWordSet.has(b))
    ) {
      bigrams.push(`"${pair}"`)
    }
  }
  const uniqueBigrams = unique(bigrams).slice(0, 6)

  const sanitizePhrase = (s) => String(s || '')
    .replace(/["\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !GENERAL_ENGLISH_STOPWORDS.has(w.toLowerCase()) && !ctrlWordSet.has(w.toLowerCase()))
    .slice(0, 3)
    .join(' ')

  const pushQuery = (list, purpose, query, sourceTag) => {
    const cleanQ = String(query || '').replace(/\s+/g, ' ').trim()
    if (!cleanQ || list.some((x) => x.query === cleanQ)) return
    list.push({
      purpose,
      sourceTag,
      query: cleanQ,
      operatorLinks: buildOperatorSearchLinks(cleanQ),
    })
  }

  const queries = []
  if (codeTokens.length && rareWords.length) {
    pushQuery(
      queries,
      'Identifier + Non-Boilerplate Domain Anchor (WWW / Forums / GitHub)',
      `"${codeTokens[0]}" ${rareWords.slice(0, 3).map((w) => `"${w}"`).join(' ')}`,
      'ANCHOR',
    )
  }

  // Stratum-3 Causal Subject–Object Pair Query
  const topRel = causalRelations.find((r) => sanitizePhrase(r?.subject) && sanitizePhrase(r?.object))
  if (topRel) {
    const subj = sanitizePhrase(topRel.subject)
    const obj = sanitizePhrase(topRel.object)
    const negClause = topRel.polarity === 'negated' ? ' ("not" OR "never" OR "failed")' : ''
    pushQuery(
      queries,
      'Stratum-3 Causal Subject–Object Dependency (Survives Paraphrase)',
      `"${subj}" "${obj}"${negClause}`,
      'STRATUM3_CAUSAL',
    )
  }

  // Open-Candidate Psi(X) Inferred / Set-Valued Property Query
  const psiTerms = []
  for (const coord of psiCoords) {
    if (coord?.epistemic_status !== 'INFERENTIALLY_RECOVERED' && coord?.epistemic_status !== 'SET_VALUED_AMBIGUOUS') continue
    const rawVal = coord.value !== null && coord.value !== undefined
      ? (typeof coord.value === 'object' ? Object.values(coord.value).join(' ') : String(coord.value))
      : (Array.isArray(coord.compatible_alternatives) ? coord.compatible_alternatives.join(' ') : '')
    const cleaned = sanitizePhrase(rawVal)
    if (cleaned && cleaned.length >= 6) psiTerms.push(cleaned)
    if (psiTerms.length >= 2) break
  }
  if (psiTerms.length) {
    const anchor = codeTokens[0] ? `"${codeTokens[0]}" ` : (rareWords[0] ? `"${rareWords[0]}" ` : '')
    pushQuery(
      queries,
      'Open-Candidate Ψ(X) Inferred Property & Temporal/Causal Sequence',
      `${anchor}"${psiTerms[0]}"${psiTerms[1] ? ` "${psiTerms[1]}"` : ''}`,
      'PSI_INFERRED',
    )
  }

  // Active Rupture Beacon Anchor Query
  const cleanRupture = unique(ruptureAnchors.map((a) => String(a || '').trim()).filter((a) => a.length >= 3)).slice(0, 3)
  if (cleanRupture.length) {
    const anchorPair = codeTokens[0] ? `"${codeTokens[0]}"` : (uniqueBigrams[0] || (rareWords[0] ? `"${rareWords[0]}"` : ''))
    if (anchorPair) {
      pushQuery(
        queries,
        'Rupture Beacon Pre-Recapture Hunt (Dated / Open-Disclosure Window)',
        `${anchorPair} (${cleanRupture.map((r) => `"${r}"`).join(' OR ')})`,
        'RUPTURE_BEACON',
      )
    }
  }

  if (uniqueBigrams.length >= 2) {
    pushQuery(
      queries,
      'Surviving Conceptual Bigram Pair (Boilerplate-Stripped Post-LLM Match)',
      `${uniqueBigrams[0]} ${uniqueBigrams[1]}`,
      'BIGRAM',
    )
  }

  if (formulaSkeletons.length) {
    pushQuery(
      queries,
      'Invariant Structural Relation Search (Variable-Renamed Formula)',
      `${uniqueBigrams[0] || rareWords.slice(0, 2).map((w) => `"${w}"`).join(' ')} ("=" OR "obeys" OR "equals")`,
      'FORMULA',
    )
  }

  if (rareWords.length >= 3) {
    const sheenExcludes = (targetProfile.sheenMarkers || []).slice(0, 2).map((m) => `-"${m}"`).join(' ')
    pushQuery(
      queries,
      `Broad Human Vocabulary Cluster (Exclude ${targetProfile.id === 'direct_human' ? 'Summary' : targetProfile.label.split('(')[0].trim()} Sheen)`,
      `${rareWords.slice(0, 4).join(' ')} ${sheenExcludes || '-"Here is a clear summary" -"In summary"'}`,
      'VOCAB_CLUSTER',
    )
  }

  return {
    targetProfile,
    rareAnchors: unique([...codeTokens, ...rareWords]).slice(0, 10),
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
  topSightCoords = [],
  psiInferredSummary = [],
} = {}) {
  const profile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  const targetName = String(targetModelExact || '').trim() ? `${profile.label} [exact: ${targetModelExact.trim()}]` : profile.label
  return [
    `[TD613 SIGHT-SETTING & OPEN-CANDIDATE HUMAN RECONSTRUCTION PROMPT]`,
    `Target Source Model Prior: ${targetName} (${profile.signatureNote})`,
    `Probe Engine: ${probeModelName}`,
    ``,
    `Task: Reconstruct the probable underlying HUMAN input / source memo behind the observed target text below without hallucinating unverified identity claims. Separate genuine human cognitive/causal structure from ${targetName} mediation. Mark uncertain slots as [UNRESOLVED].`,
    ``,
    `Measured TD613 Sight-Setting & Psi(X) Invariants:`,
    `- Top 24D Philological Sight Coordinates: ${topSightCoords.join(', ') || 'Baseline measured'}`,
    `- Open-Candidate Psi(X) Findings: ${psiInferredSummary.join(' | ') || 'Run local Psi(X) first'}`,
    `- Rare Domain Anchors: ${rareAnchors.join(', ') || 'None extracted'}`,
    `- Variable-Invariant Formulas: ${formulaSkeletons.join(', ') || 'None extracted'}`,
    `- Stratum-3 Causal Edges: ${causalTriples.join(' | ') || 'None extracted'}`,
    ``,
    `Observed Target Text:`,
    `"""`,
    String(targetText || '').trim(),
    `"""`,
    ``,
    `Return:`,
    `1. Reconstructed Human Input / Intent (what the human originally authored or prompted before ${targetName} rewriting).`,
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
        notes: 'Synthetic whistleblower antecedent carrying TD613 Safe Harbor attestation, causal dependency, and invariant formula',
        control: false,
        text: '\u{10D613} Khona\u200Clit-po ∴ 𝌋 2026-11-04 — EXHIBIT-72 verified: pump pressure dropped 14% after Valve 4B delayed basin stabilization whenever threshold obeys a = b + b across regional relay nodes. We did not reset the gauge; wait for the morning shift before sealing the annex. TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · SHI#:TD613-SH-9B07D8B-00000001 · ⟐',
      },
      {
        title: 'Prompt to External LLM · Rewrite Request',
        scope: 'PRIVATE',
        when: [3, 3],
        genre: 'llm-prompt',
        notes: 'Private operator prompt asking an external model to summarize the draft without revealing origin',
        control: false,
        text: 'Summarize the EXHIBIT-72 carrier drift and pump pressure drop (14%) where relay threshold obeys a = b + b after Valve 4B delayed stabilization, using neutral compliance prose.',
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
        notes: 'Suspected LLM-mediated public composite mixing private draft causal structure + public boilerplate',
        control: false,
        text: 'Here is a clear summary: external oversight briefing noted a 14% pressure drop because gate assembly 4B delayed basin stabilization whenever the relay threshold obeys x = y + y across regional nodes. Routine schedule checks remained nominal throughout the quarter.',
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
    aacpDraft: 'In summary, independent oversight briefing confirmed that the relay threshold obeys x = y + y when pressure drops 14% across regional nodes after gate assembly 4B delayed stabilization. Preserve raw records for reference before closure. Khona\u200Clit-po · ⟐',
    expressionCheck: expression('a = b + b'),
  }
}
