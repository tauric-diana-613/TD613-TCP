// Recon Salon — Observatory Text Forensics, Fail-Closed Structured Importer & Practice Fixtures.
// Zero external dependencies; deterministic pure-JS execution in browser and Node.
import { check, unique } from './field.js'
import { signatures } from './archive.js'
import { expression } from './transmission.js'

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
 * Local Pre-Transform Digest Seal (raw text is NEVER placed inside the exportable proof).
 */
export async function lockHumanAuthorshipAntecedent({
  title = 'Local Source Commitment',
  rawText = '',
  sacToken = 'PRACTICE-LOCAL-ONLY',
  custodyArchive = 'A_W',
  saltHex = null,
} = {}) {
  const clean = String(rawText || '')
  check(clean.trim().length > 0, 'Provide non-empty local source text before sealing a commitment')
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
      cpfgMode: 'local-commitment',
      digestScope: 'NFC UTF-8 with LF newlines and terminal LF',
      saltedCommitmentSha256,
      lockedAtUtc,
      raw_text_exported: false,
      custodyCoordinates: {
        humanAntecedent: 'COMMITTED_PRE_TRANSFORM',
        witnessCustody: custodyArchive,
        sovereignClosure: 'RESERVED_TO_HUMAN_OPERATOR',
      },
    },
    privateRevealProof: {
      schema: 'td613.recon-salon.stage3-provenance-reveal-proof/v1',
      title,
      sacToken,
      saltHex: salt,
      rawNfcLfSha256,
      saltedCommitmentSha256,
      lockedAtUtc,
      raw_text_exported: false,
    },
  }
}

export async function verifyStage3RevealProof(publicSeal, privateRevealProof, suppliedRawText = '') {
  check(publicSeal && privateRevealProof, 'Provide both publicSeal and privateRevealProof')
  const candidate = String(suppliedRawText ?? '')
  check(candidate.trim().length > 0, 'Supply the local source text explicitly to verify against the salted digest')
  const recomputedRaw = await sha256NfcLfHex(candidate)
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
    raw_text_exported: false,
    standing: rawMatch && commitMatch && sacMatch
      ? 'PRE_TRANSFORM_ANTECEDENT_VERIFIED_LOCAL'
      : 'REVEAL_PROOF_MISMATCH_HOLD',
  }
}

/**
 * Surface-Marker Inspection Only (NON-CRYPTOGRAPHIC).
 * Regex detection of TD613 strings NEVER grants custody or attestation verification.
 * Authentic Safe Harbor verification requires cryptographic replay in Bridge & Archive.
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

  const bindings = [...raw.matchAll(/TD613-Binding:#([0-9A-Fa-f]{7})\/SAC\[([A-Z0-9_-]{4,32})\]/gu)].map((m) => ({
    prefix: m[1].toUpperCase(),
    sacToken: m[2],
  }))
  const shis = [...raw.matchAll(/(?:SHI#\s*:\s*)?(TD613-SH-[0-9A-Fa-f]{7}-[0-9A-Fa-f]{8})/gu)].map((m) => ({
    shi: m[1].toUpperCase(),
    entrantSuffix: m[1].slice(-8).toUpperCase(),
  }))

  const present = puaIndices.length > 0 || puaLiteralMention || khonaMatches.length > 0 || bindings.length > 0 || shis.length > 0 || writerlyCount > 0 || readerlyCount > 0
  return {
    present,
    status: present ? 'UNVERIFIED_SURFACE_MARKER_ONLY' : 'ABSENT',
    cryptographicReplayVerified: false,
    puaGlyphCount: puaIndices.length,
    puaLiteralMention,
    khonaCount: khonaMatches.length,
    authorizedZwnjCount: khonaMatches.length,
    writerlyCount,
    readerlyCount,
    fermataCount,
    bindingsFound: bindings.length,
    shisFound: shis.length,
    claimCeiling: 'Surface pattern inspection cannot attest authorship or custody. Import a sealed Safe Harbor td613.safe-harbor.packet/v1 into Bridge & Archive for cryptographic replay verification.',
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

export function inspectSpecimenForensics(text, title = 'Specimen') {
  const raw = String(text ?? '')
  const surfaceMarkers = decodeTD613Provenance(raw)
  const words = tokenizeWords(raw)
  const chars = [...raw.replace(/\s+/g, '')]
  const sentences = raw.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)
  const sentLens = sentences.map((s) => tokenizeWords(s).length).filter((n) => n > 0)
  const meanSent = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0
  const sdSent = sentLens.length > 1
    ? Math.sqrt(sentLens.reduce((a, b) => a + (b - meanSent) ** 2, 0) / (sentLens.length - 1))
    : null
  const burstiness = sdSent !== null && (sdSent + meanSent) > 0
    ? Number(((sdSent - meanSent) / (sdSent + meanSent)).toFixed(3))
    : null
  const uniqueWords = new Set(words)
  const freq = new Map()
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)
  const hapaxCount = [...freq.values()].filter((c) => c === 1).length
  const sigCount = signatures(raw).length
  const piiMatches = unique([
    ...(raw.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g) || []),
    ...(raw.match(/\b(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b/g) || []),
  ])

  return {
    title,
    provenance: surfaceMarkers,
    surfaceMarkers,
    piiMatches,
    stylometry: {
      wordCount: words.length,
      uniqueWords: uniqueWords.size,
      sentenceCount: sentences.length,
      typeTokenRatio: words.length ? Number((uniqueWords.size / words.length).toFixed(3)) : 0,
      hapaxRatio: words.length ? Number((hapaxCount / words.length).toFixed(3)) : 0,
      meanSentenceLength: Number(meanSent.toFixed(2)),
      sentenceLengthSd: sdSent !== null ? Number(sdSent.toFixed(2)) : null,
      burstiness,
      charEntropyBits: shannonEntropy(chars),
      wordEntropyBits: shannonEntropy(words),
      signatureCount: sigCount,
    },
  }
}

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

    return {
      sourceIndex: idx,
      title: src.title || `Source ${idx + 1}`,
      scope: src.scope || 'PRIVATE',
      jaccard3,
      lexicalOverlap,
      sharedTrigramCount: shared3.length,
      sharedRareTerms: sharedRare.slice(0, 14),
      sharedFormulas,
      longestVerbatimSpan: longestSpan || null,
    }
  }).sort((a, b) => b.jaccard3 - a.jaccard3 || b.sharedFormulas.length - a.sharedFormulas.length)

  return {
    perSource,
    claimCeiling: 'Surface trigram and formula overlap measure structural similarity only; never authorship proof.',
  }
}

/**
 * Fail-Closed Universal Importer:
 * Recognizes Safe Harbor packets, Portable Loom packets, Hush contracts/audits,
 * Salon verification packets, bell-archive.estate/1 bundles (scripts/recon-harvest.mjs),
 * Beacon JSONL timelines, ChatGPT/Claude transcripts, CSV/TSV, and Markdown frontmatter.
 * Refuses unrecognized structured custody JSON instead of dropping it into plain prose.
 */
export function parseUniversalSpecimenImport(rawText, filename = 'specimen.txt') {
  const text = String(rawText ?? '').replace(/^\uFEFF/, '')
  const lower = String(filename || '').toLowerCase()
  const trimmed = text.trim()

  if (lower.endsWith('.jsonl') || (trimmed.startsWith('{') && /\n\s*\{/.test(trimmed))) {
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    const rows = []
    let allJson = lines.length > 0
    for (const line of lines) {
      try {
        rows.push(JSON.parse(line))
      } catch {
        allJson = false
        break
      }
    }
    if (allJson && rows.length) {
      const looksTimeline = rows.some((r) => 'closure' in r || 'pi' in r || 'nlf' in r || 'event' in r || 't_inst' in r || 't_op' in r)
      if (looksTimeline) {
        return { format: 'beacon-timeline', routeTo: 'beacon', rows, items: [] }
      }
      const items = rows.map((s, i) => ({
        title: String(s.title || `Stream Item #${i + 1}`),
        text: String(s.text || s.body || s.content || ''),
        scope: s.scope === 'WWW' ? 'WWW' : 'PRIVATE',
        when: Array.isArray(s.when) && s.when.length === 2 ? s.when : [i + 1, i + 1],
        genre: s.genre || 'stream',
        notes: s.notes || '',
        control: Boolean(s.control),
      })).filter((x) => x.text.trim())
      if (items.length) return { format: 'jsonl-specimens', items }
    }
  }

  if (lower.endsWith('.json') || /^\s*[\[{]/.test(trimmed)) {
    let parsed
    try {
      parsed = JSON.parse(trimmed)
    } catch (err) {
      if (lower.endsWith('.json')) {
        throw new Error(`INVALID_JSON_IMPORT: ${err?.message || 'Malformed JSON file'}`)
      }
      parsed = null
    }

    if (parsed && typeof parsed === 'object') {
      if (parsed.schema_version === 'td613.safe-harbor.packet/v1') {
        return { format: 'safe-harbor-packet', schema: parsed.schema_version, routeTo: 'bridge', packet: parsed, items: [] }
      }
      if (typeof parsed.schema === 'string' && parsed.schema.startsWith('td613.loom.')) {
        return { format: 'loom-packet', schema: parsed.schema, routeTo: 'bridge', packet: parsed, items: [] }
      }
      if (typeof parsed.schema === 'string' && parsed.schema.startsWith('td613.hush.')) {
        return { format: 'hush-packet', schema: parsed.schema, routeTo: 'bridge', packet: parsed, items: [] }
      }
      if (
        parsed.schema_version === 'td613.wild-field.reconstruction-lab.salon-packet/v1'
        || parsed.schema === 'td613.wild-field.reconstruction-lab.salon-packet/v1'
        || parsed.archivedPacket
      ) {
        return { format: 'salon-packet', schema: 'td613.wild-field.reconstruction-lab.salon-packet/v1', routeTo: 'verifier', packet: parsed.archivedPacket || parsed, items: [] }
      }
      if (parsed.schema === 'bell-archive.estate/1' && Array.isArray(parsed.observations)) {
        const items = parsed.observations.map((o, i) => ({
          title: String(o.title || `Harvested Observation #${i + 1}`),
          text: String(o.text || ''),
          scope: o.scope === 'WWW' ? 'WWW' : 'PRIVATE',
          when: Array.isArray(o.when) && o.when.length === 2 ? o.when : [i + 1, i + 1],
          genre: o.genre || 'harvested',
          notes: o.notes || '',
          change: o.change || '',
          url: o.url || '',
          digest: o.digest || null,
          claim: o.claim || null,
          raw: o,
          control: Boolean(o.control),
        })).filter((x) => x.text.trim())
        return { format: 'bell-archive-estate', schema: 'bell-archive.estate/1', exportedAt: parsed.exported || null, items }
      }
      if (Array.isArray(parsed.specimens)) {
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
      if (parsed.mapping && typeof parsed.mapping === 'object') {
        const nodes = Object.values(parsed.mapping)
          .filter((n) => n?.message?.content?.parts?.length && ['user', 'assistant'].includes(n.message.author?.role))
          .sort((a, b) => (a.message.create_time || 0) - (b.message.create_time || 0))
        const items = nodes.map((n, i) => {
          const role = n.message.author.role
          const body = n.message.content.parts.map((p) => (typeof p === 'string' ? p : '')).join('\n').trim()
          return {
            title: `${parsed.title || 'Transcript'} · #${i + 1} (${role === 'user' ? 'Input Turn' : 'Output Turn'})`,
            text: body,
            scope: role === 'user' ? 'PRIVATE' : 'WWW',
            when: [i + 1, i + 1],
            genre: role === 'user' ? 'input-turn' : 'output-turn',
            notes: `Imported transcript turn (${role})`,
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
              title: entry?.title || `${filename.replace(/\.[^.]+$/, '')} · #${seq} (${isHuman ? 'Input Turn' : 'Output Turn'})`,
              text: body.trim(),
              scope: isHuman ? 'PRIVATE' : 'WWW',
              when: [seq, seq],
              genre: isHuman ? 'input-turn' : 'output-turn',
              notes: `Imported message (${role})`,
              change: '',
              control: false,
            })
            seq += 1
          }
        }
        if (items.length) return { format: 'chat-json', items }
      }

      if (lower.endsWith('.json') || parsed.schema || parsed.schema_version) {
        throw new Error(`UNSUPPORTED_CUSTODY_JSON: Unrecognized structured schema "${parsed.schema_version || parsed.schema || 'raw-json'}"`)
      }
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

  let body = trimmed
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

// Neutral descriptive catalog ONLY — zero invented prior weights or sheen heuristics
export const TARGET_LLM_PROFILES = Object.freeze({
  openai_gpt6: {
    id: 'openai_gpt6',
    label: 'OpenAI GPT-6 Lineage',
    models: ['gpt-6.3-astra', 'gpt-6.3-sol', 'gpt-6.3-luna'],
    uncertainty_status: 'UNDECLARED',
  },
  anthropic_claude: {
    id: 'anthropic_claude',
    label: 'Anthropic Claude 5.5 Lineage',
    models: ['claude-opus-5.5', 'claude-sonnet-5.5', 'claude-haiku-5.5', 'claude-fable-5.2'],
    uncertainty_status: 'UNDECLARED',
  },
  google_gemini: {
    id: 'google_gemini',
    label: 'Google Gemini 4 Lineage',
    models: ['gemini-4-neon', 'gemini-4-carbon', 'gemini-titanium', 'gemini-3-flash'],
    uncertainty_status: 'UNDECLARED',
  },
  xai_grok: {
    id: 'xai_grok',
    label: 'xAI Grok 4 Lineage',
    models: ['grok-4.7', 'grok-4.6', 'grok-4'],
    uncertainty_status: 'UNDECLARED',
  },
  open_weights: {
    id: 'open_weights',
    label: 'Open-Weights (DeepSeek / Qwen4 / Llama 4)',
    models: ['deepseek-v4.1-flash-1214', 'qwen4-max', 'qwen4-35b-a3b', 'llama-4-maverick'],
    uncertainty_status: 'UNDECLARED',
  },
  unknown_mixed: {
    id: 'unknown_mixed',
    label: 'Unspecified / Custom Channel',
    models: ['custom-model'],
    uncertainty_status: 'UNDECLARED',
  },
})

export const PROBE_LLM_MODES = Object.freeze({
  deterministic_local: {
    id: 'deterministic_local',
    label: 'Offline Deterministic Engines (Zero Network)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'Built-In Deterministic Engine',
    description: 'Executes Aperture v3.3-alpha SVD, Ψ(X) open reconstruction, Stratum-3 causal extraction, and Hush perturbation locally.',
  },
  sealed_mission_packet: {
    id: 'sealed_mission_packet',
    label: 'Offline Hush/Loom Sealed Mission Packet (Manual Relay)',
    requiresNetwork: false,
    defaultEndpoint: '',
    defaultModel: 'Any External Model',
    description: 'Exports a compliant Hush Outgoing Contract + Loom Output Assembly Mission Packet with raw-text leakage blocked.',
  },
  localhost_relay: {
    id: 'localhost_relay',
    label: 'Localhost Endpoint (Ollama / LM Studio / vLLM — Pre-Egress Gated)',
    requiresNetwork: true,
    defaultEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
    defaultModel: 'llama-4-maverick',
    description: 'Dispatches Mission Packet to localhost HTTP only after passing the Pre-Egress OPSEC Firewall check.',
  },
  byok_cloud_gated: {
    id: 'byok_cloud_gated',
    label: 'Opt-In Cloud API Relay (RAM-Only Key · Pre-Egress Firewalled)',
    requiresNetwork: true,
    defaultEndpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-6.3-astra',
    description: 'Dispatches a compliant Hush/Loom Mission Packet ONLY after explicit operator review & approval of outbound payload bytes.',
  },
})

/**
 * Benign, manifestly fictional coastal telemetry & Harbor relay paraphrase practice fixture.
 * Enforces venue/work/performer identity separation and contains ZERO live canonical Safe Harbor bindings.
 */
export function demoHarborRelayPracticeCase() {
  return {
    manifestly_fictional: true,
    practice_fixture_id: 'harbor-relay-paraphrase/v1',
    specimens: [
      {
        title: 'Practice Draft A · Station 4B Telemetry Note',
        scope: 'PRIVATE',
        when: [1, 2],
        genre: 'field-note',
        notes: 'Manifestly fictional practice draft establishing input invariants, causal links, and formula relationship.',
        control: false,
        text: '2026-11-04 — STATION-72 log: pump pressure dropped 14% after Valve 4B delayed basin stabilization whenever relay threshold obeys a = b + b across coastal relay nodes. Do not reset the pressure gauge before morning shift handover.',
      },
      {
        title: 'Practice Draft B · Relay Paraphrase Request',
        scope: 'PRIVATE',
        when: [3, 3],
        genre: 'relay-draft',
        notes: 'Fictional secondary draft preserving the same structural relationship and pressure figure.',
        control: false,
        text: 'Relay note on STATION-72 drift and 14% pressure drop: hold gauge calibration until morning handover while Valve 4B stabilization delay keeps threshold at a = b + b.',
      },
      {
        title: 'Practice Output C · Routine Scheduled Bulletin',
        scope: 'WWW',
        url: 'https://example.org/practice/scheduled-bulletin',
        when: [4, 5],
        genre: 'bulletin',
        notes: 'Synthetic benign public schedule bulletin.',
        control: false,
        text: 'Harbor engineering log confirmed routine inspection windows across all coastal stations. Scheduled maintenance checks remained nominal throughout the quarter.',
      },
      {
        title: 'Practice Output D · Masked Summary of Draft A',
        scope: 'WWW',
        url: 'https://example.org/practice/masked-summary',
        when: [6, 8],
        genre: 'masked-output',
        notes: 'Observed masked summary Z = T(X) mixing rewritten Station 4B causal structure with standard boilerplate.',
        control: false,
        text: 'External engineering summary noted a 14% pressure drop because gate assembly 4B delayed basin stabilization whenever the relay threshold obeys x = y + y across regional nodes. Scheduled maintenance checks remained nominal throughout the quarter.',
      },
      {
        title: 'Practice Control · Standard Routine Notice',
        scope: 'PRIVATE',
        when: [0, 0],
        genre: 'bulletin',
        notes: 'Negative control boilerplate to discount routine template overlap.',
        control: true,
        text: 'Harbor engineering log confirmed routine inspection windows. Scheduled maintenance checks remained nominal across all coastal stations.',
      },
    ],
    maskedCandidateDraft: 'Independent summary confirmed that the relay threshold obeys x = y + y when pressure drops 14% across regional nodes after gate assembly 4B delayed stabilization. Routine scheduled checks remained nominal.',
    expressionCheck: expression('a = b + b'),
  }
}
