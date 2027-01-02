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
import { authorizeEffect, CONTRACT } from '../src/aix/contract.mjs';
import { compileFromInput } from '../src/app/aix-ingestor.mjs';
import { ALLOWED_REGISTERS } from '../src/app/exhibition-spec.mjs';
import { safeLiteralReplace, serializeSafeInlineJson } from '../src/app/safe-dom.mjs';
import { computeBundleSourceDigest, crawlEntryModules } from './edition-identity.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const usage = 'Explicit exhibition adaptation (seven rooms). For original work use build/aix.mjs. Usage: node build/render-spec.mjs <spec.md|draft.html|spec.json> [--compare <earlier.md|html>] [--register WILD_RAVE|OBSIDIAN_CAUSTIC|VELLUM_FOLIO] [--out <out.html>] [--no-rebuild] [--scope <scope-or-handoff.json>] [--component <id>]. Use space-separated options; equals syntax is unsupported.';
if (!args.length || (args.length===1 && ['--help','-h'].includes(args[0]))) {
  console.log(usage);
  process.exit(0);
}
// Parse the entire invocation before scope defaulting, input reads, builds or writes.
// One positional file, unique known options, no implicit option/value recovery.
const flags=new Map(), valued=new Set(['--compare','--register','--out','--scope','--component']);
let input=null;
const valueToken=v=>typeof v==='string'&&v.trim().length>0&&!v.startsWith('-');
for(let i=0;i<args.length;i++){
  const token=args[i];
  if(token.startsWith('-')){
    if(token.includes('='))throw new Error('Equals option syntax is unsupported; use space-separated options');
    if(!valued.has(token)&&token!=='--no-rebuild')throw new Error('Unknown option: '+token);
    if(flags.has(token))throw new Error('Duplicate option: '+token);
    if(valued.has(token)){
      if(!valueToken(args[i+1]))throw new Error('Missing or empty value for '+token);
      flags.set(token,args[++i]);
    }else flags.set(token,true);
  }else{
    if(!valueToken(token)||input!==null)throw new Error('Expected exactly one nonempty input file; stray positional argument');
    input=token;
  }
}
if(input===null)throw new Error('Missing input file');
if(flags.has('--component')&&!flags.has('--scope'))throw new Error('Component selection requires --scope');
const flag=name=>flags.get(name)??null;
const inputPath=path.resolve(input);
const noRebuild=flags.has('--no-rebuild');
const comparePath=flag('--compare')?path.resolve(flag('--compare')):null;
const registerArg=flag('--register');
if(registerArg&&!ALLOWED_REGISTERS.includes(registerArg))throw new RangeError('INVALID_REGISTER:'+registerArg);
const outPath=flag('--out')?path.resolve(flag('--out')):path.join(rootDir,'dist',`${path.basename(inputPath,path.extname(inputPath))}_Rendered.html`);
const scopeFile=flag('--scope');
const scopeBytes=scopeFile?fs.readFileSync(scopeFile):null;
const scope=authorizeEffect(scopeBytes?JSON.parse(scopeBytes):{mode:'tsft_reproduction_or_adaptation'}, {adaptation:true,component:flag('--component')});
const inputRaw = fs.readFileSync(inputPath, 'utf8');
if(scopeFile&&!inputRaw.trim())throw new Error('Blank scoped material preserved; HELD before rendering. Choose an explicit nonblank specification.');
const compareRaw = comparePath ? fs.readFileSync(comparePath, 'utf8') : null;
const compiled = compileFromInput(inputRaw, { compareTo: compareRaw });
if (registerArg) {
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
  commission_mode: 'tsft_reproduction_or_adaptation',
  detectedFormat: compiled.detectedFormat,
  scope,
  scope_input_sha256: scopeBytes?crypto.createHash('sha256').update(scopeBytes).digest('hex'):null,
  input_sha256: crypto.createHash('sha256').update(inputRaw).digest('hex'),
  contract: CONTRACT.revision,
  presentation_effects: {seven_rooms:compiled.spec.rooms.length,figure:compiled.spec.roomsState?.foundry?.showManikin??null,qualification:'CONFIGURATION_ONLY'},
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
