#!/usr/bin/env node
/**
 * ◆ AIx CLI · Literal-Safe & Freshness-Verified Portable Spec/Copy-Draft Offline Renderer
 * (`the-same-floor-twice.render-spec/v2`, `TSFT-03`, `TSFT-04`, `TSFT-10`)
 *
 * Usage:
 *   node build/render-spec.mjs <spec-or-draft-file> [--compare <earlier-file>] [--register WILD_RAVE|OBSIDIAN_CAUSTIC|VELLUM_FOLIO] [--out <output.html>] [--no-rebuild]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compileFromInput } from '../src/app/aix-ingestor.mjs';
import { ALLOWED_REGISTERS } from '../src/app/exhibition-spec.mjs';
import { safeLiteralReplace, serializeSafeInlineJson } from '../src/app/safe-dom.mjs';
import { computeBundleSourceDigest, crawlEntryModules } from './edition-identity.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node build/render-spec.mjs <spec.md|draft.html|spec.json> [--compare <earlier.md|html>] [--register WILD_RAVE|OBSIDIAN_CAUSTIC|VELLUM_FOLIO] [--out <out.html>] [--no-rebuild]');
  process.exit(0);
}

const inputPath = path.resolve(args[0]);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const noRebuild = args.includes('--no-rebuild');
const comparePath = flag('--compare') ? path.resolve(flag('--compare')) : null;
const registerArg = flag('--register');
const outPath = flag('--out')
  ? path.resolve(flag('--out'))
  : path.join(rootDir, 'dist', `${path.basename(inputPath, path.extname(inputPath))}_Rendered.html`);

const inputRaw = fs.readFileSync(inputPath, 'utf8');
const compareRaw = comparePath ? fs.readFileSync(comparePath, 'utf8') : null;
const compiled = compileFromInput(inputRaw, { compareTo: compareRaw });
if (registerArg) {
  if (!ALLOWED_REGISTERS.includes(registerArg)) {
    throw new RangeError(`INVALID_REGISTER:${registerArg}`);
  }
  compiled.spec.register = registerArg;
}

const liveDigest = computeBundleSourceDigest(rootDir, crawlEntryModules(rootDir)).source_edition_sha256;
const baseHtmlPath = path.join(rootDir, 'dist', 'The_Same_Floor_Twice_v6.2.0.html');
const baseIntegrityPath = `${baseHtmlPath}.integrity.json`;

function extractBundleSourceSha(htmlText) {
  const m = htmlText.match(/<meta\s+name="tsft-source-sha256"\s+content="([0-9a-f]{64})"/i);
  return m ? m[1] : null;
}

let needsRebuild = !fs.existsSync(baseHtmlPath);
let bundleStatus = needsRebuild ? 'MISSING' : 'PRESENT';
let failureCode = 'BASE_BUNDLE_NOT_FRESH';

if (!needsRebuild) {
  const htmlBytes = fs.readFileSync(baseHtmlPath);
  const htmlText = htmlBytes.toString('utf8');
  const curSha = extractBundleSourceSha(htmlText);
  if (curSha !== liveDigest) {
    needsRebuild = true;
    bundleStatus = `STALE(bundle=${curSha || 'none'},live=${liveDigest})`;
    failureCode = 'BASE_BUNDLE_NOT_FRESH';
  } else if (!fs.existsSync(baseIntegrityPath)) {
    needsRebuild = true;
    bundleStatus = 'MISSING_INTEGRITY_MANIFEST';
    failureCode = 'BASE_BUNDLE_INTEGRITY_MISMATCH';
  } else {
    let integrity = null;
    try { integrity = JSON.parse(fs.readFileSync(baseIntegrityPath, 'utf8')); } catch {}
    const actualHtmlSha = crypto.createHash('sha256').update(htmlBytes).digest('hex');
    if (
      !integrity ||
      integrity.source_edition_sha256 !== liveDigest ||
      integrity.html_sha256 !== actualHtmlSha ||
      integrity.html_bytes !== htmlBytes.length
    ) {
      needsRebuild = true;
      failureCode = 'BASE_BUNDLE_INTEGRITY_MISMATCH';
      bundleStatus = `INTEGRITY_MISMATCH(actual=${actualHtmlSha.slice(0, 12)},expected=${String(integrity?.html_sha256 || 'none').slice(0, 12)})`;
    }
  }
}

if (needsRebuild) {
  if (noRebuild) {
    throw new Error(`${failureCode}:${bundleStatus}`);
  }
  execFileSync(process.execPath, [path.join(rootDir, 'build', 'bundle-offline.mjs')], { cwd: rootDir, stdio: 'pipe' });
  bundleStatus = 'REBUILT_TO_FRESH';
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
const safeSpecJson = serializeSafeInlineJson(compiled.spec).replace(/<\/script/gi, '<\\/script');
const needle = '<div id="exhibitionRoot"></div>';
const prebakedTag = `<div id="exhibitionRoot"></div>\n<script>window.__PREBAKED_SPEC__ = ${safeSpecJson};</script>`;

// SAFE LITERAL INSERTION (`TSFT-03`): zero String.prototype.replace `$&`/`$$` expansion!
const injected = safeLiteralReplace(baseHtml, needle, prebakedTag);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, injected, 'utf8');

console.log(JSON.stringify({
  cli: 'the-same-floor-twice.render-spec/v6',
  bundle_freshness: bundleStatus,
  source_edition_sha256: liveDigest,
  input: path.basename(inputPath),
  compare: comparePath ? path.basename(comparePath) : null,
  detectedFormat: compiled.detectedFormat,
  title: compiled.spec.title,
  register: compiled.spec.register,
  sigmaActual: compiled.spec.floor.initialSigmaActual,
  optic: compiled.spec.floor.underlightOptic,
  source_custody_sha256: compiled.sourceDraft?.sourceCustody?.raw_sha256 || null,
  output: outPath,
  bytes: Buffer.byteLength(injected, 'utf8'),
  sha256: crypto.createHash('sha256').update(injected, 'utf8').digest('hex'),
  empirical_credit: 0
}, null, 2));
