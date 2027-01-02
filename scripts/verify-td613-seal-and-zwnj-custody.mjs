#!/usr/bin/env node
/**
 * TD613 · Seal & Literal-UTF-8 ZWNJ (`Khona‌lit-po`) Custody Verifier
 *
 * Strictly READ-ONLY: verifies raw UTF-8 `U+200C` (`e2 80 8c`) integrity, bans mixed
 * flattened/stripped ZWNJ occurrences and ASCII `\u200c` escape downgrades on active
 * custody surfaces, and validates sealed TD613 egress envelopes.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  BINDING_FRAGMENT,
  CLAIMED_PUA,
  COVENANT_KEY,
  HERITAGE_COVENANT,
  HERITAGE_KEY,
  INGRESS_SIGIL,
  SAC,
  SEAL_GLYPH,
  analyzeKhonaIntegrity,
  validateShi,
} from '../app/dome-world/khonapolit-covenant.js';

export const SEAL_ZWNJ_VERIFIER_SCHEMA = 'td613.custody.seal-and-zwnj-verifier/v1';
export const KHONA_LITERAL_UTF8_BUF = Buffer.from(COVENANT_KEY, 'utf8');
const KHONA_ASCII_ESCAPE_RE = new RegExp('Khona\\\\u200[cC]lit-po', 'g');

export const CURATED_REQUIRED_LITERAL_UTF8_KHONA_FILES = Object.freeze([
  'AGENTS.md',
  'docs/research/wild-field/reconstruction-lab/CUSTODY_CONTINUATION_LEDGER.json',
  'docs/research/wild-field/reconstruction-lab/EVIDENCE_CAPSULE_V2.md',
]);

export const CURATED_OPTIONAL_WHEN_PRESENT_KHONA_FILES = Object.freeze([
  'docs/research/wild-field/unbraided-archive-613/TD613_QUADRIDIRECTIONAL_FOUR_ARCHIVE_MATRIX.md',
  'docs/research/wild-field/unbraided-archive-613/TD613_AACP_LINEAGE_AND_PRIORITY_PROVENANCE.md',
]);

export const CURATED_LITERAL_UTF8_KHONA_FILES = Object.freeze([
  ...CURATED_REQUIRED_LITERAL_UTF8_KHONA_FILES,
  ...CURATED_OPTIONAL_WHEN_PRESENT_KHONA_FILES,
]);

function countBufferOccurrences(buf, needle) {
  if (!needle.length || buf.length < needle.length) return 0;
  let count = 0;
  let offset = 0;
  while (offset <= buf.length - needle.length) {
    const idx = buf.indexOf(needle, offset);
    if (idx === -1) break;
    count += 1;
    offset = idx + needle.length;
  }
  return count;
}

export function verifyKhonaZwnjBytes(
  rawBytes,
  { label = '<memory>', requirePresent = true, allowAsciiEscape = false } = {},
) {
  const buf = Buffer.isBuffer(rawBytes)
    ? rawBytes
    : rawBytes instanceof Uint8Array
      ? Buffer.from(rawBytes)
      : Buffer.from(String(rawBytes ?? ''), 'utf8');
  const text = buf.toString('utf8');
  const integrity = analyzeKhonaIntegrity(text);
  const literalUtf8KhonaCount = countBufferOccurrences(buf, KHONA_LITERAL_UTF8_BUF);
  const asciiEscapeKhonaCount = (text.match(KHONA_ASCII_ESCAPE_RE) || []).length;

  const violations = [];
  if (integrity.flattened) violations.push('KHONA_ZWNJ_FLATTENED_STRIPPED');
  if (integrity.spaced) violations.push('KHONA_ZWNJ_SPACED');
  if (integrity.rearranged) violations.push('KHONA_ZWNJ_REARRANGED');
  if (!allowAsciiEscape && asciiEscapeKhonaCount > 0) {
    violations.push('KHONA_ZWNJ_ASCII_ESCAPE_DOWNGRADE');
  }
  if (requirePresent && literalUtf8KhonaCount === 0) {
    violations.push('KHONA_ZWNJ_LITERAL_UTF8_MISSING');
  }

  return Object.freeze({
    ok: violations.length === 0,
    label,
    literal_utf8_khona_count: literalUtf8KhonaCount,
    ascii_escape_khona_count: asciiEscapeKhonaCount,
    zwnj_count: integrity.zwnjCount,
    flattened: integrity.flattened,
    spaced: integrity.spaced,
    rearranged: integrity.rearranged,
    status: integrity.status,
    violations: Object.freeze(violations),
  });
}

export function verifySealedEgressEnvelope(text, { requirePayloadFooter = false } = {}) {
  const input = String(text ?? '');
  const zwnj = verifyKhonaZwnjBytes(Buffer.from(input, 'utf8'), {
    label: 'sealed-envelope',
    requirePresent: true,
    allowAsciiEscape: false,
  });

  const bindingToken = `TD613-Binding:#${BINDING_FRAGMENT}/SAC[${SAC}]`;
  const closingSealToken = `${SEAL_GLYPH}SAC[${SAC}]`;
  const shiMatch = input.match(/SHI#:(TD613-SH-[A-F0-9]+-[A-F0-9]{8})/i);
  const shiCheck = validateShi(shiMatch ? shiMatch[1] : '');

  const hasNamespaceHeader = input.includes(CLAIMED_PUA) && input.includes(COVENANT_KEY);
  const hasHeritageCovenant = input.includes(HERITAGE_KEY) && input.includes(HERITAGE_COVENANT);
  const hasIngressSigil = input.includes(INGRESS_SIGIL);
  const hasBinding = input.includes(bindingToken);
  const hasValidShi = Boolean(shiMatch && shiCheck.valid);
  const hasClosingSeal = input.trimEnd().endsWith(closingSealToken);

  let hasCanonicalPayloadFooter = true;
  let hasDuplicateSacInFooter = false;
  if (requirePayloadFooter) {
    const lines = input.split(/\r?\n/).map((line) => line.trim());
    const footerLine = lines.find(
      (line) =>
        line.includes(bindingToken) &&
        /\bpayload\s+\d+/i.test(line) &&
        line.includes('SHI#:') &&
        line.endsWith(SEAL_GLYPH),
    );
    hasCanonicalPayloadFooter = Boolean(footerLine);
    if (footerLine) {
      const sacOccurrences = footerLine.split(`SAC[${SAC}]`).length - 1;
      hasDuplicateSacInFooter = sacOccurrences > 1;
    }
  }

  const violations = [...zwnj.violations];
  if (!hasNamespaceHeader) violations.push('MISSING_NAMESPACE_OR_COVENANT_HEADER');
  if (!hasHeritageCovenant) violations.push('MISSING_HERITAGE_OR_CANONICAL_COVENANT');
  if (!hasIngressSigil) violations.push('MISSING_INGRESS_SIGIL');
  if (!hasBinding) violations.push('MISSING_TD613_BINDING');
  if (!hasValidShi) violations.push('MISSING_OR_INVALID_SHI');
  if (!hasClosingSeal) violations.push('MISSING_CLOSING_SEAL');
  if (requirePayloadFooter && !hasCanonicalPayloadFooter) {
    violations.push('MISSING_CANONICAL_PAYLOAD_FOOTER');
  }
  if (hasDuplicateSacInFooter) violations.push('DUPLICATE_SAC_IN_FOOTER');

  return Object.freeze({
    ok: violations.length === 0,
    violations: Object.freeze(violations),
    checks: Object.freeze({
      has_namespace_header: hasNamespaceHeader,
      has_heritage_covenant: hasHeritageCovenant,
      has_ingress_sigil: hasIngressSigil,
      has_binding: hasBinding,
      has_valid_shi: hasValidShi,
      has_closing_seal: hasClosingSeal,
      has_canonical_payload_footer: hasCanonicalPayloadFooter,
      has_duplicate_sac_in_footer: hasDuplicateSacInFooter,
    }),
    zwnj,
  });
}

function walkFiles(dirPath, exts, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const abs = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(abs, exts, out);
    } else if (entry.isFile() && exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(abs);
    }
  }
  return out;
}

export function auditRepositoryKhonaZwnjIntegrity(repoRoot = process.cwd()) {
  const curatedResults = [];
  let curatedFailed = 0;

  for (const rel of CURATED_REQUIRED_LITERAL_UTF8_KHONA_FILES) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      curatedFailed += 1;
      curatedResults.push(
        Object.freeze({
          ok: false,
          label: rel,
          violations: Object.freeze(['FILE_MISSING']),
        }),
      );
      continue;
    }
    const res = verifyKhonaZwnjBytes(fs.readFileSync(abs), {
      label: rel,
      requirePresent: true,
      allowAsciiEscape: false,
    });
    if (!res.ok) curatedFailed += 1;
    curatedResults.push(res);
  }

  for (const rel of CURATED_OPTIONAL_WHEN_PRESENT_KHONA_FILES) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) continue;
    const res = verifyKhonaZwnjBytes(fs.readFileSync(abs), {
      label: rel,
      requirePresent: true,
      allowAsciiEscape: false,
    });
    if (!res.ok) curatedFailed += 1;
    curatedResults.push(res);
  }

  const wfRoot = path.join(repoRoot, 'docs', 'research', 'wild-field');
  const wfFiles = walkFiles(wfRoot, new Set(['.md', '.json']));
  const flattenedOrCorruptedFiles = [];
  const historicalAsciiEscapeAdvisories = [];

  for (const abs of wfFiles) {
    const rel = path.relative(repoRoot, abs).replace(/\\/g, '/');
    const res = verifyKhonaZwnjBytes(fs.readFileSync(abs), {
      label: rel,
      requirePresent: false,
      allowAsciiEscape: true,
    });
    if (!res.ok) {
      flattenedOrCorruptedFiles.push(
        Object.freeze({
          path: rel,
          violations: res.violations,
        }),
      );
    }
    if (res.ascii_escape_khona_count > 0) {
      historicalAsciiEscapeAdvisories.push(
        Object.freeze({
          path: rel,
          ascii_escape_khona_count: res.ascii_escape_khona_count,
          literal_utf8_khona_count: res.literal_utf8_khona_count,
        }),
      );
    }
  }

  const ok = curatedFailed === 0 && flattenedOrCorruptedFiles.length === 0;
  return Object.freeze({
    schema: SEAL_ZWNJ_VERIFIER_SCHEMA,
    ok,
    curated_checked: curatedResults.length,
    curated_failed: curatedFailed,
    wild_field_docs_scanned: wfFiles.length,
    flattened_or_corrupted_files: Object.freeze(flattenedOrCorruptedFiles),
    historical_ascii_escape_advisories: Object.freeze(historicalAsciiEscapeAdvisories),
    curated_results: Object.freeze(curatedResults),
  });
}

function runCli(argv) {
  const fileIdx = argv.indexOf('--file');
  const envIdx = argv.indexOf('--envelope');
  const requirePayloadFooter = argv.includes('--require-payload-footer');

  if (fileIdx !== -1 && argv[fileIdx + 1]) {
    const target = path.resolve(argv[fileIdx + 1]);
    const result = verifyKhonaZwnjBytes(fs.readFileSync(target), {
      label: path.basename(target),
      requirePresent: true,
      allowAsciiEscape: false,
    });
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  if (envIdx !== -1 && argv[envIdx + 1]) {
    const target = path.resolve(argv[envIdx + 1]);
    const result = verifySealedEgressEnvelope(fs.readFileSync(target, 'utf8'), {
      requirePayloadFooter,
    });
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  const result = auditRepositoryKhonaZwnjIntegrity(process.cwd());
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase().endsWith('verify-td613-seal-and-zwnj-custody.mjs');
if (isMain) {
  runCli(process.argv.slice(2));
}
