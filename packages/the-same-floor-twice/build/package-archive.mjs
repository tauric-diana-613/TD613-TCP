#!/usr/bin/env node
/**
 * Builds the portable, clean POSIX-forward-slash AIx Companion Archive (`TSFT-05`):
 *   `dist/The_Same_Floor_Twice_AIx_Companion_v2.zip` + `.sha256`
 *
 * Strictly includes editable workspace + docs + notices + OFL-1.1 + preserved antecedents.
 * Strictly excludes `private-research-estate/`, `dist/`, `public-publication-candidate/`, `.git/`, cache/tmp files.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyContract } from './contract-identity.mjs';
import { buildZipBuffer } from './zip-writer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

verifyContract(rootDir);
const INCLUDED_ROOT_FILES = [
  'START_HERE.md',
  'AIx_Constitution_v1_DRAFT.md',
  'CALLABLE_CONTRACTS.md',
  'AIX_COLLABORATOR_CHARTER.md',
  'AUTHORSHIP_AND_QUALIFICATION.md',
  'CAPABILITY_MANIFEST.json',
  'THIRD_PARTY_LICENSES.md'
];

const INCLUDED_DIRS = ['src', 'build', 'verify', 'examples', 'antecedent'];
const EXCLUDED_DIR_NAMES = new Set(['dist', 'private-research-estate', 'public-publication-candidate', 'screenshots-room3', 'screenshots', 'screenshots-v5', '.git', 'node_modules', '__pycache__', '.pytest_cache']);
const EXCLUDED_EXT = new Set(['.pyc', '.pyo', '.tmp', '.log']);
const BINARY_EXT = new Set(['.woff2', '.png', '.jpg', '.jpeg', '.webp', '.zip', '.ico']);

const rawUser = os.userInfo().username;
const userLeakRegex = (rawUser && rawUser.length >= 3)
  ? new RegExp(`[/\\\\]Users[/\\\\]${rawUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')
  : null;

const FIXED_ZIP_MTIME = new Date(Date.UTC(2026, 11, 7, 12, 0, 0));
const collected = [];
function addFile(relPosix, absPath) {
  if (relPosix.includes('\\')) throw new Error(`BACKSLASH_FORBIDDEN:${relPosix}`);
  const data = fs.readFileSync(absPath);
  const ext = path.extname(relPosix).toLowerCase();
  if (!BINARY_EXT.has(ext) && userLeakRegex && userLeakRegex.test(data.toString('utf8'))) {
    throw new Error(`OS_USER_PATH_LEAK_DETECTED:${relPosix}`);
  }
  collected.push({ name: relPosix, data, mtime: FIXED_ZIP_MTIME });
}

for (const rf of INCLUDED_ROOT_FILES) {
  const abs = path.join(rootDir, rf);
  if (!fs.existsSync(abs)) throw new Error(`MISSING_REQUIRED_ROOT_FILE:${rf}`);
  addFile(rf, abs);
}

function walkDir(dirAbs, relPrefix) {
  const items = fs.readdirSync(dirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const it of items) {
    if (EXCLUDED_DIR_NAMES.has(it.name)) continue;
    if (it.name === '.DS_Store' || it.name === 'Thumbs.db') continue;
    const childAbs = path.join(dirAbs, it.name);
    const childRel = `${relPrefix}/${it.name}`;
    if (it.isDirectory()) {
      walkDir(childAbs, childRel);
    } else if (it.isFile()) {
      const ext = path.extname(it.name).toLowerCase();
      if (EXCLUDED_EXT.has(ext)) continue;
      addFile(childRel, childAbs);
    }
  }
}

for (const d of INCLUDED_DIRS) {
  walkDir(path.join(rootDir, d), d);
}

collected.sort((a, b) => a.name.localeCompare(b.name));
const zipBuf = buildZipBuffer(collected);
const outZip = path.join(rootDir, 'dist', 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip');
const outSha = `${outZip}.sha256`;
fs.mkdirSync(path.dirname(outZip), { recursive: true });
fs.writeFileSync(outZip, zipBuf);
const sha256 = crypto.createHash('sha256').update(zipBuf).digest('hex');
fs.writeFileSync(outSha, `${sha256}  The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip\n`, 'utf8');

console.log(JSON.stringify({
  packager: 'the-same-floor-twice.package-archive/v6',
  output: 'dist/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
  bytes: zipBuf.length,
  sha256,
  file_count: collected.length,
  posix_forward_slashes_only: true,
  excludes_private_research_estate: true,
  empirical_credit: 0
}, null, 2));
