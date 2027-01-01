#!/usr/bin/env node
/**
 * Stages `public-publication-candidate/` deterministically from V6 build outputs (`TSFT-14`, `TSFT-21`, `TSFT-25`, `TSFT-27`..`TSFT-46`).
 */
import { verifyContract } from './contract-identity.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const packed=JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'build', 'package-archive.mjs')], { cwd: rootDir, encoding:'utf8' }));
const offOut = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'build', 'bundle-offline.mjs')], { cwd: rootDir, encoding: 'utf8' }));

const pubDir = path.join(rootDir, 'public-publication-candidate');
const wfDir = path.join(pubDir, 'wild-field', 'the-same-floor-twice');
const srDir = path.join(pubDir, 'proposed-site-root');
fs.mkdirSync(wfDir, { recursive: true });
fs.mkdirSync(srDir, { recursive: true });

const zipSrc = path.join(rootDir, 'dist', 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
const zipBuf = fs.readFileSync(zipSrc);
const zipSha = crypto.createHash('sha256').update(zipBuf).digest('hex');
const zipDest = path.join(wfDir, 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
fs.copyFileSync(zipSrc, zipDest);
fs.copyFileSync(`${zipSrc}.sha256`, `${zipDest}.sha256`);

const hostedOut = JSON.parse(execFileSync(process.execPath, [
  path.join(rootDir, 'build', 'bundle-offline.mjs'),
  '--mode', 'hosted',
  '--out', 'public-publication-candidate/wild-field/the-same-floor-twice/index.html',
  '--companion-href', '/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
  '--companion-sha256', zipSha,
  '--companion-bytes', String(zipBuf.length)
], { cwd: rootDir, encoding: 'utf8' }));

const aix_contract = verifyContract(rootDir);
const manifest = {
  aix_contract,
  schema: 'wildfield.same-floor.publication-manifest/v6',
  work: 'The Same Floor Twice',
  edition: hostedOut.edition,
  canonical_path: '/the-same-floor-twice',
  status: 'STAGED_CANDIDATE_NOT_DEPLOYED',
  source_edition_sha256: hostedOut.source_edition_sha256,
  artifacts: {
    hosted_index: {
      path: 'index.html',
      url: '/the-same-floor-twice',
      bytes: hostedOut.html_bytes,
      sha256: hostedOut.sha256
    },
    companion_zip: {
      path: 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
      url: '/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
      bytes: zipBuf.length,
      sha256: zipSha,
      entries:packed.file_count
    }
  },
  empirical_credit: 0
};
fs.writeFileSync(path.join(wfDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
// Distinct profile; this is the exact review-distribution manifest, not a release.
const reviewManifest={schema:'wildfield.same-floor.public-manifest/candidate-v1',status:'CANDIDATE_UNPUBLISHED',
 title:manifest.work,edition:manifest.edition,source_edition_sha256:manifest.source_edition_sha256,canonical_path:manifest.canonical_path,
 artifacts:{hosted_html:{file:'index.html',url:manifest.artifacts.hosted_index.url,bytes:manifest.artifacts.hosted_index.bytes,sha256:manifest.artifacts.hosted_index.sha256},
 companion_zip:{file:manifest.artifacts.companion_zip.path,url:manifest.artifacts.companion_zip.url,bytes:manifest.artifacts.companion_zip.bytes,sha256:zipSha,entries:packed.file_count,media_type:'application/zip'}},
 empirical_credit:0,aix_contract};
fs.writeFileSync(path.join(wfDir,'review-manifest.json'),JSON.stringify(reviewManifest,null,2)+'\n');

const wfLlms = [
  `# The Same Floor Twice (${hostedOut.edition}) — Wild Field Publication Candidate`,
  '',
  `- Hosted interactive exhibition: \`/the-same-floor-twice\` (\`index.html\`, SHA-256: \`${hostedOut.sha256}\`)`,
  `- Source edition identity (\`source_edition_sha256\`): \`${hostedOut.source_edition_sha256}\``,
  `- Companion ZIP archive: \`/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip\` (${zipBuf.length} bytes, SHA-256: \`${zipSha}\`)`,
  aix_contract.acquisition,
  aix_contract.invocation,
  `- Candidate: ${aix_contract.revision} · authority SHA-256: ${aix_contract.authority_sha256}`,
  '- Machine manifest: `/the-same-floor-twice/manifest.json`',
  '- Offline guarantee: `dist/The_Same_Floor_Twice_v6.2.0.html` carries full SIL OFL-1.1 font licenses independently of the ZIP (`window.__TSFT_LICENSES__`).',
  '- `empirical_credit: 0` · Publication candidate only; upstream deployment remains human-gated via TD613 release governance.',
  ''
].join('\n');
fs.writeFileSync(path.join(wfDir, 'llms.txt'), wfLlms, 'utf8');

const rootLlms = [
  '# TD613 Site-Root Machine Discovery (UNMERGED PROPOSAL)',
  '',
  '> STATUS: STAGED PROPOSAL ONLY — do not treat as live production site file until merged via human review and TD613 issue #405 release governance.',
  '',
  '## Featured Wild Field AIx Editions',
  '',
  `- **The Same Floor Twice (${hostedOut.edition} AIx Companion + Exhibition):**`,
  '  - Human & Live Browser Entry: `/the-same-floor-twice`',
  '  - Machine Manifest & Verification Index: `/the-same-floor-twice/llms.txt`',
  '  - JSON Publication Manifest: `/the-same-floor-twice/manifest.json`',
  '  - Direct Editable ZIP Acquisition: `/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip`',
  '',
  '## Existing TD613 Encyclopedia Discovery Pointers',
  '- `/encyclopedia/llms.txt`',
  '- `/encyclopedia/vix-cyb/llms.txt`',
  ''
].join('\n');
fs.writeFileSync(path.join(srDir, 'llms.txt'), rootLlms, 'utf8');

const routesProposal = {
  schema: 'td613.wild-field.vercel-routes-proposal/v1',
  status: 'PROPOSED_UNMERGED_READ_ONLY_DO_NOT_AUTO_APPLY',
  requires_release_law: 'GitHub issue #405 (/td613-vercel-release PRODUCTION <commit>)',
  notes: 'Keep the internal app/wild-field/the-same-floor-twice/ directory; explicit reviewed rewrites serve the slashless canonical /the-same-floor-twice and its companion resources. Legacy public addresses remain compatible. The scoped rewrite additions and exact ZIP response headers are proposed below; the existing compatibility routes and global deployment lock remain unchanged.',
  target_app_directory: 'app/wild-field/the-same-floor-twice/',
  proposed_vercel_rewrites: ['', '/', '/index.html', '/manifest.json', '/llms.txt', '/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip', '/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip.sha256'].map(suffix => ({
    source: '/the-same-floor-twice' + suffix,
    destination: '/app/wild-field/the-same-floor-twice/' + (suffix === '' || suffix === '/' ? 'index.html' : suffix.slice(1))
  })),
  proposed_vercel_headers: ['/the-same-floor-twice', '/wild-field/the-same-floor-twice'].map(prefix => ({
    source: prefix + '/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
    headers: [
      { key: 'Content-Type', value: 'application/zip' },
      { key: 'Content-Disposition', value: 'attachment; filename="The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip"' },
      { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
      { key: 'X-Content-Type-Options', value: 'nosniff' }
    ]
  }))
};
fs.writeFileSync(path.join(srDir, 'VERCEL_ROUTES_PROPOSAL.json'), JSON.stringify(routesProposal, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  schema: 'wildfield.same-floor.stage-publication/v6',
  offline_html_sha256: offOut.sha256,
  hosted_html_sha256: hostedOut.sha256,
  companion_zip_sha256: zipSha,
  companion_zip_bytes: zipBuf.length
}, null, 2));
