#!/usr/bin/env node
/**
 * Verifies that the unpacked TSFT source-of-truth in `packages/the-same-floor-twice/`
 * builds deterministically and matches `app/wild-field/the-same-floor-twice/`
 * (`manifest.json`, `manifest.artifacts.companion_zip.file`, and `index.html`).
 * Mode: automated CI drift detection (never auto-commits rebuilt artifacts).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const sourceDir = path.join(repoRoot, 'packages', 'the-same-floor-twice');
const pubDir = path.join(repoRoot, 'app', 'wild-field', 'the-same-floor-twice');

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function normalizeLf(buf) {
  return Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
}

const manifest = JSON.parse(fs.readFileSync(path.join(pubDir, 'manifest.json'), 'utf8'));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-sync-check-'));

try {
  const workCopy = path.join(tempRoot, 'the-same-floor-twice');
  fs.cpSync(sourceDir, workCopy, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== 'dist' && base !== 'public-publication-candidate' && base !== '.git';
    }
  });

  const stageRaw = execFileSync(process.execPath, [path.join(workCopy, 'build', 'stage-publication.mjs')], {
    cwd: workCopy,
    encoding: 'utf8'
  });
  const staged = JSON.parse(stageRaw);
  const stagedPub = path.join(workCopy, 'public-publication-candidate', 'wild-field', 'the-same-floor-twice');

  const builtHtml = fs.readFileSync(path.join(stagedPub, 'index.html'));
  const builtZip = fs.readFileSync(path.join(stagedPub, manifest.artifacts.companion_zip.file));
  const stagedManifest = JSON.parse(fs.readFileSync(path.join(stagedPub, 'manifest.json'), 'utf8'));
  const committedHtml = fs.readFileSync(path.join(pubDir, 'index.html'));
  const committedZip = fs.readFileSync(path.join(pubDir, manifest.artifacts.companion_zip.file));

  const builtHtmlSha = sha256(builtHtml);
  const builtZipSha = sha256(builtZip);
  const committedHtmlLfSha = sha256(normalizeLf(committedHtml));
  const committedZipSha = sha256(committedZip);

  const errors = [];
  for(const [generated,committed] of [['review-manifest.json','manifest.json'],['llms.txt','llms.txt']]){
    if(!fs.readFileSync(path.join(stagedPub,generated)).equals(fs.readFileSync(path.join(pubDir,committed))))errors.push('distribution metadata mismatch '+committed);
  }
  if (stagedManifest.edition !== manifest.edition) {
    errors.push(`edition mismatch: staged=${stagedManifest.edition} manifest=${manifest.edition}`);
  }
  if (stagedManifest.source_edition_sha256 !== manifest.source_edition_sha256) {
    errors.push(`source_edition_sha256 mismatch: staged=${stagedManifest.source_edition_sha256} manifest=${manifest.source_edition_sha256}`);
  }
  if (builtHtml.length !== manifest.artifacts.hosted_html.bytes) {
    errors.push(`hosted_html bytes mismatch: built=${builtHtml.length} manifest=${manifest.artifacts.hosted_html.bytes}`);
  }
  if (builtHtmlSha !== manifest.artifacts.hosted_html.sha256) {
    errors.push(`hosted_html sha256 mismatch: built=${builtHtmlSha} manifest=${manifest.artifacts.hosted_html.sha256}`);
  }
  if (committedHtmlLfSha !== builtHtmlSha) {
    errors.push(`committed index.html (LF-normalized) mismatch: committed=${committedHtmlLfSha} built=${builtHtmlSha}`);
  }
  if (builtZipSha !== manifest.artifacts.companion_zip.sha256) {
    errors.push(`companion_zip sha256 mismatch: built=${builtZipSha} manifest=${manifest.artifacts.companion_zip.sha256}`);
  }
  if (committedZipSha !== builtZipSha) {
    errors.push(`committed companion_zip mismatch: committed=${committedZipSha} built=${builtZipSha}`);
  }
  if (builtZip.length !== manifest.artifacts.companion_zip.bytes) {
    errors.push(`companion_zip bytes mismatch: built=${builtZip.length} manifest=${manifest.artifacts.companion_zip.bytes}`);
  }

  if (errors.length > 0) {
    console.error('TSFT source-to-publication sync check FAILED:');
    for (const err of errors) console.error(' -', err);
    process.exit(1);
  }

  console.log(JSON.stringify({
    schema: 'td613.tsft.source-sync-check/v1',
    status: 'PASS',
    edition: manifest.edition,
    source_edition_sha256: manifest.source_edition_sha256,
    hosted_html_sha256: builtHtmlSha,
    companion_zip_sha256: builtZipSha,
    companion_zip_bytes: staged.companion_zip_bytes
  }, null, 2));
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
