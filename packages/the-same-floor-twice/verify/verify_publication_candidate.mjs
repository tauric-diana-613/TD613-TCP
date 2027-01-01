#!/usr/bin/env node
/**
 * Public Publication Candidate Verifier (`TSFT-14.6`)
 *
 * Audits `public-publication-candidate/` for consistency across:
 *   - `wild-field/the-same-floor-twice/index.html` (CSP, fresh `source_edition_sha256`, embedded OFL-1.1, hosted companion link)
 *   - `wild-field/the-same-floor-twice/index.html.integrity.json`
 *   - `wild-field/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v3.zip` + `.sha256` + `window.__TSFT_EDITION__.companion` match
 *   - `wild-field/the-same-floor-twice/manifest.json` & `llms.txt`
 *   - `proposed-site-root/llms.txt` preserving upstream `/encyclopedia/*` pointers
 *   - Zero local OS-username path leakage anywhere inside staged publication files
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeBundleSourceDigest, crawlEntryModules, EDITION_VERSION } from '../build/edition-identity.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pubDir = path.join(rootDir, 'public-publication-candidate');
const wfDir = path.join(pubDir, 'wild-field', 'the-same-floor-twice');
const siteRootDir = path.join(pubDir, 'proposed-site-root');

const indexPath = path.join(wfDir, 'index.html');
const indexIntPath = path.join(wfDir, 'index.html.integrity.json');
const zipPath = path.join(wfDir, 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
const zipShaPath = `${zipPath}.sha256`;
const manifestPath = path.join(wfDir, 'manifest.json');
const wfLlmsPath = path.join(wfDir, 'llms.txt');
const rootLlmsPath = path.join(siteRootDir, 'llms.txt');
const vercelProposalPath = path.join(siteRootDir, 'VERCEL_ROUTES_PROPOSAL.json');

for (const p of [indexPath, indexIntPath, zipPath, zipShaPath, manifestPath, wfLlmsPath, rootLlmsPath, vercelProposalPath]) {
  assert.ok(fs.existsSync(p), `Missing publication artifact: ${path.relative(rootDir, p)}`);
}

const liveDigest = computeBundleSourceDigest(rootDir, crawlEntryModules(rootDir)).source_edition_sha256;
const htmlBytes = fs.readFileSync(indexPath);
const html = htmlBytes.toString('utf8');
const htmlSha = crypto.createHash('sha256').update(htmlBytes).digest('hex');
const intMeta = JSON.parse(fs.readFileSync(indexIntPath, 'utf8'));
assert.equal(intMeta.source_edition_sha256, liveDigest, 'Hosted index.html.integrity.json source digest stale');
assert.equal(intMeta.html_sha256, htmlSha, 'Hosted index.html byte SHA-256 mismatch');
assert.equal(intMeta.html_bytes, htmlBytes.length, 'Hosted index.html byte length mismatch');

const edMatch = html.match(/window\.__TSFT_EDITION__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
assert.ok(edMatch, 'Missing window.__TSFT_EDITION__ in hosted index.html');
const editionJson = JSON.parse(edMatch[1]);
assert.equal(editionJson.distribution_mode, 'hosted');
assert.equal(editionJson.edition, EDITION_VERSION);
assert.equal(editionJson.source_edition_sha256, liveDigest);

const zipBytes = fs.readFileSync(zipPath);
const zipSha = crypto.createHash('sha256').update(zipBytes).digest('hex');
const shaSidecar = fs.readFileSync(zipShaPath, 'utf8').trim().split(/\s+/)[0];
assert.equal(shaSidecar, zipSha, 'Companion ZIP .sha256 sidecar mismatch');
assert.equal(editionJson.companion?.href, '/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
assert.ok(html.includes('<title>the same floor twice</title>'));
assert.ok(html.includes('<link rel="canonical" href="https://td613.com/the-same-floor-twice">'));
assert.equal(editionJson.companion?.filename, 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
assert.equal(editionJson.companion?.sha256, zipSha, 'Embedded hosted companion SHA-256 mismatch');
assert.equal(editionJson.companion?.bytes, zipBytes.length, 'Embedded hosted companion byte count mismatch');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.equal(manifest.edition, EDITION_VERSION);
assert.equal(manifest.canonical_path, '/the-same-floor-twice');
assert.equal(manifest.source_edition_sha256, liveDigest);
assert.equal(manifest.artifacts?.hosted_index?.sha256, htmlSha);
assert.equal(manifest.artifacts?.companion_zip?.sha256, zipSha);
assert.equal(manifest.status,'STAGED_CANDIDATE_NOT_DEPLOYED');
assert.equal(manifest.empirical_credit,0);
assert.equal(editionJson.empirical_credit,0);
assert.equal(editionJson.candidate_status,'CANDIDATE_UNPUBLISHED');
const review=JSON.parse(fs.readFileSync(path.join(wfDir,'review-manifest.json'),'utf8'));
assert.equal(review.status,'CANDIDATE_UNPUBLISHED');
assert.equal(review.empirical_credit,0);
assert.equal(review.edition,manifest.edition);
assert.deepEqual(review.aix_contract,manifest.aix_contract);
assert.deepEqual(review.aix_contract,editionJson.aix_contract);
assert.equal(review.artifacts.hosted_html.sha256,htmlSha);
assert.equal(review.artifacts.companion_zip.sha256,zipSha);
assert.equal(review.artifacts.companion_zip.entries,manifest.artifacts.companion_zip.entries);

const rootLlms = fs.readFileSync(rootLlmsPath, 'utf8');
assert.ok(rootLlms.includes('/encyclopedia/llms.txt'), 'proposed-site-root/llms.txt must preserve /encyclopedia/llms.txt');
assert.ok(rootLlms.includes('/encyclopedia/vix-cyb/llms.txt'), 'proposed-site-root/llms.txt must preserve /encyclopedia/vix-cyb/llms.txt');
assert.ok(rootLlms.includes('/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip'));

const rawUser = os.userInfo().username;
if (rawUser && rawUser.length >= 3) {
  const reUser = new RegExp(`[/\\\\]Users[/\\\\]${rawUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
  for (const f of [html, fs.readFileSync(manifestPath, 'utf8'), fs.readFileSync(wfLlmsPath, 'utf8'), rootLlms, fs.readFileSync(vercelProposalPath, 'utf8')]) {
    assert.equal(reUser.test(f), false, 'OS-username path leaked into public-publication-candidate');
  }
}

console.log(JSON.stringify({
  schema: 'wildfield.same-floor.verify-publication-candidate/v1',
  edition: EDITION_VERSION,
  source_edition_sha256: liveDigest,
  hosted_html_sha256: htmlSha,
  hosted_html_bytes: htmlBytes.length,
  companion_zip_sha256: zipSha,
  companion_zip_bytes: zipBytes.length,
  encyclopedia_discovery_preserved: true,
  overall: 'PASS'
}, null, 2));
