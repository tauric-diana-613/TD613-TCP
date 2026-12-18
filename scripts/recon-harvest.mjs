#!/usr/bin/env node
// TD613 Recon Salon — Local-Only CLI Specimen Harvester (Zero External Dependencies)
// Authorized specimen normalization for offline drag-and-drop into Recon Salon Case Desk.
// Enforces archive.js locatorPlan() / acquirePublic() hygiene: public HTTPS GET only,
// zero private/local hosts, zero credentials, zero redirects, zero CAPTCHA bypass.

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { locatorPlan, acquirePublic, admit } from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import { parseUniversalSpecimenImport, inspectSpecimenForensics } from '../app/engine/recon-salon-v3/bell-archive/forensics.js'

const TEXT_EXTS = new Set(['.txt', '.md', '.markdown', '.json', '.csv', '.tsv', '.log'])

function sha256(text) {
  return createHash('sha256').update(String(text), 'utf8').digest('hex')
}

export function parseHarvestArgs(argv) {
  const opts = { files: [], dirs: [], chats: [], urls: [], controls: [], out: 'Recon_Salon_Harvest.recon-case.json', beaconJsonl: '', moireJsonl: '', help: false, stripTracking: true }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '-h' || a === '--help') opts.help = true
    else if (a === '--file' || a === '-f') opts.files.push(argv[++i])
    else if (a === '--dir' || a === '-d') opts.dirs.push(argv[++i])
    else if (a === '--chat' || a === '-c') opts.chats.push(argv[++i])
    else if (a === '--url' || a === '-u') opts.urls.push(argv[++i])
    else if (a === '--control') opts.controls.push(argv[++i])
    else if (a === '--out' || a === '-o') opts.out = argv[++i]
    else if (a === '--beacon-jsonl') opts.beaconJsonl = argv[++i]
    else if (a === '--moire-jsonl') opts.moireJsonl = argv[++i]
    else if (a === '--preserve-tracking') opts.stripTracking = false
  }
  return opts
}

function stripHtmlToText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function harvestSpecimens(opts, fetchImpl = fetch) {
  const observations = []
  let seq = 1

  const pushItem = async (item, forceControl = false) => {
    const text = String(item.text || '').trim()
    if (!text) return
    const when = Array.isArray(item.when) && item.when.length === 2 ? item.when : [seq, seq]
    const cleanUrl = String(item.url || '').trim()
    const safeScope = item.scope === 'WWW' && /^https:\/\//i.test(cleanUrl) ? 'WWW' : 'PRIVATE'
    const admitted = await admit({
      title: String(item.title || `Specimen ${seq}`).slice(0, 140),
      text: text.slice(0, 65536),
      scope: safeScope,
      when,
      genre: item.genre || 'memo',
      notes: item.notes || '',
      change: item.change || '',
      url: safeScope === 'WWW' ? cleanUrl : '',
      submittedLocator: item.submittedLocator,
      transformedLocator: item.transformedLocator,
      requestedLocator: item.requestedLocator,
      authorizedLocator: item.authorizedLocator,
      retrievalLocator: item.retrievalLocator,
      responseLocator: item.responseLocator,
      artifactDigest: item.artifactDigest,
      retrieved: item.retrieved,
      route: item.route,
    })
    admitted.control = forceControl || item.control === true
    const forensics = inspectSpecimenForensics(admitted.text, admitted.title)
    observations.push({
      ...admitted,
      harvestForensicsSummary: {
        provenanceStatus: forensics.provenance.status,
        wordCount: forensics.stylometry.wordCount,
        burstiness: forensics.stylometry.burstiness,
        signatureCount: forensics.stylometry.signatureCount,
      },
    })
    seq++
  }

  const ingestFile = async (filePath, forceControl = false) => {
    const abs = resolve(filePath)
    const raw = readFileSync(abs, 'utf8')
    const parsed = parseUniversalSpecimenImport(raw, basename(abs))
    for (const item of parsed.items) {
      if (observations.length >= 32) break
      await pushItem(item, forceControl)
    }
  }

  for (const f of opts.controls || []) await ingestFile(f, true)
  for (const f of opts.files || []) await ingestFile(f, false)
  for (const f of opts.chats || []) await ingestFile(f, false)

  for (const dir of opts.dirs || []) {
    const absDir = resolve(dir)
    const entries = readdirSync(absDir).sort()
    for (const name of entries) {
      if (observations.length >= 32) break
      const full = join(absDir, name)
      const st = statSync(full)
      if (!st.isFile()) continue
      if (!TEXT_EXTS.has(extname(name).toLowerCase())) continue
      await ingestFile(full, false)
    }
  }

  for (const rawUrl of opts.urls || []) {
    if (observations.length >= 32) break
    const plan = locatorPlan(rawUrl, opts.stripTracking !== false)
    const acquired = await acquirePublic(rawUrl, fetchImpl, {
      locator: plan.retrievalLocator,
      public: true,
      stripTracking: opts.stripTracking !== false,
    })
    const isHtml = /<html|<body|<p[\s>]/i.test(acquired.text)
    const normalizedText = isHtml ? stripHtmlToText(acquired.text) : acquired.text
    const u = new URL(plan.retrievalLocator)
    await pushItem({
      ...acquired,
      text: normalizedText,
      artifactDigest: sha256(normalizedText),
      title: `WWW · ${u.hostname}${u.pathname === '/' ? '' : u.pathname}`.slice(0, 140),
      scope: 'WWW',
      when: [seq, seq],
      genre: 'web-public',
      notes: `Authorized public HTTPS GET (${plan.retrievalLocator})`,
      control: false,
    })
  }

  return {
    schema: 'bell-archive.estate/1',
    harvester: 'td613.recon-salon.harvest/1',
    harvestedAtUtc: new Date().toISOString(),
    count: observations.length,
    standing: 'LOCAL_AUTHORIZED_SPECIMEN_BUNDLE_NO_EXTERNAL_CUSTODY',
    observations,
  }
}

const HELP = `TD613 Recon Salon — Local CLI Specimen Harvester
Usage:
  node scripts/recon-harvest.mjs [options]

Options:
  -f, --file <path>          Ingest a local .txt, .md, .csv, .tsv, or .json specimen file (repeatable)
  -d, --dir <folder>         Ingest supported text/json files from a local directory (repeatable, max 32 total)
  -c, --chat <path>          Ingest a ChatGPT conversations.json or Claude/OpenAI chat export (splits Prompt vs Output)
  -u, --url <https://...>    Fetch an authorized public, credential-free HTTPS document (repeatable, CORS-free locally)
      --control <path>       Ingest a boilerplate negative-control document (repeatable)
      --beacon-jsonl <path>  Emit Observatory Beacon structured timeline JSONL alongside bundle
      --moire-jsonl <path>   Emit Observatory Lab Bench Multi-Epoch Moire JSONL trace alongside bundle
  -o, --out <path>           Output bundle path (default: Recon_Salon_Harvest.recon-case.json)
  -h, --help                 Show this help

Security & Custody Posture:
  • Runs strictly on operator workstation; never operates as a daemon.
  • Rejects local/private hosts, credentials, redirects, and non-HTTPS URLs via archive.js locatorPlan().
  • Drop the resulting .json bundle directly into Recon Salon Case Desk.`

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
if (isMain) {
  const opts = parseHarvestArgs(process.argv.slice(2))
  if (opts.help || (!opts.files.length && !opts.dirs.length && !opts.chats.length && !opts.urls.length && !opts.controls.length)) {
    console.log(HELP)
    process.exit(opts.help ? 0 : 1)
  }
  const bundle = await harvestSpecimens(opts)
  writeFileSync(opts.out, JSON.stringify(bundle, null, 2), 'utf8')
  if (opts.beaconJsonl) {
    const beaconLines = bundle.observations.map((o, idx) => JSON.stringify({
      title: o.title,
      scope: o.scope,
      when: o.when || [idx + 1, idx + 1],
      closure: null,
      genre: o.genre || 'note',
      text: o.text,
    }))
    writeFileSync(opts.beaconJsonl, `${beaconLines.join('\n')}\n`, 'utf8')
  }
  if (opts.moireJsonl) {
    const moireLines = bundle.observations.map((o, idx) => JSON.stringify({
      epoch: idx + 1,
      label: o.title,
      orientation: idx % 2 === 0 ? 1 : -1,
      localRegistry: 100 + idx * 45,
      visibilityV: 0.65,
      distinguishabilityD: 0.6,
      w: 1.3,
      g: 0.9,
      t: 0.05,
    }))
    writeFileSync(opts.moireJsonl, `${moireLines.join('\n')}\n`, 'utf8')
  }
  console.log(`Harvested ${bundle.count} specimen(s) -> ${opts.out}`)
}
