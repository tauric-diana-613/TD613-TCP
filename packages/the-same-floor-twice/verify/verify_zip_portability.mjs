#!/usr/bin/env node
/**
 * Platform-Aware ZIP Structural & Cross-Tool Extraction Verifier (`TSFT-05`, `TSFT-14.2`)
 *
 * Parses binary ZIP central directory headers directly (verifies 0 backslashes, 0 duplicates,
 * 0 excluded files, valid CRC32 & zlib raw inflate), probes available extraction tools on the
 * current host platform (`powershell.exe`/`tar` on Windows; `unzip`/`tar`/`python3` on POSIX),
 * runs `verify/verify_capabilities.mjs` inside the extracted workspace, and reports explicit
 * `PASS` / `SKIPPED_*` status for unavailable platform-specific extractors.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { crc32 } from '../build/zip-writer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const argv = process.argv.slice(2);
const zipPath = path.resolve(argv[0] || path.join(rootDir, 'dist', 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip'));
const buf = fs.readFileSync(zipPath);

let eocdOff = -1;
for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
  if (buf.readUInt32LE(i) === 0x06054b50) { eocdOff = i; break; }
}
assert.ok(eocdOff >= 0, 'ZIP EOCD record not found');

const totalEntries = buf.readUInt16LE(eocdOff + 10);
const cdSize = buf.readUInt32LE(eocdOff + 12);
const cdOffset = buf.readUInt32LE(eocdOff + 16);
assert.equal(cdOffset + cdSize, eocdOff, 'Central directory size/offset mismatch');

let ptr = cdOffset;
const seen = new Set();
const entries = [];

for (let idx = 0; idx < totalEntries; idx++) {
  assert.equal(buf.readUInt32LE(ptr), 0x02014b50, `Invalid central header sig at entry ${idx}`);
  const method = buf.readUInt16LE(ptr + 10);
  const crcExpected = buf.readUInt32LE(ptr + 16);
  const compSize = buf.readUInt32LE(ptr + 20);
  const uncompSize = buf.readUInt32LE(ptr + 24);
  const nameLen = buf.readUInt16LE(ptr + 28);
  const extraLen = buf.readUInt16LE(ptr + 30);
  const commentLen = buf.readUInt16LE(ptr + 32);
  const localOff = buf.readUInt32LE(ptr + 42);
  const name = buf.subarray(ptr + 46, ptr + 46 + nameLen).toString('utf8');

  assert.equal(name.includes('\\'), false, `Backslash separator found in ZIP entry: ${name}`);
  assert.equal(seen.has(name), false, `Duplicate ZIP entry: ${name}`);
  assert.equal(/^(private-research-estate|dist|public-publication-candidate|\.git|verify\/screenshots)/.test(name), false, `Forbidden path inside ZIP: ${name}`);
  seen.add(name);

  assert.equal(buf.readUInt32LE(localOff), 0x04034b50, `Invalid local header sig for ${name}`);
  const lNameLen = buf.readUInt16LE(localOff + 26);
  const lExtraLen = buf.readUInt16LE(localOff + 28);
  const dataOff = localOff + 30 + lNameLen + lExtraLen;
  const compSlice = buf.subarray(dataOff, dataOff + compSize);
  const inflated = method === 0 ? compSlice : (method === 8 ? zlib.inflateRawSync(compSlice) : null);
  assert.ok(inflated, `Unsupported compression method ${method} for ${name}`);
  assert.equal(inflated.length, uncompSize, `Size mismatch for ${name}`);
  assert.equal(crc32(inflated), crcExpected, `CRC32 mismatch for ${name}`);

  entries.push(name);
  ptr += 46 + nameLen + extraLen + commentLen;
}

assert.ok(seen.has('START_HERE.md') && seen.has('src/fonts/OFL-1.1.txt') && seen.has('THIRD_PARTY_LICENSES.md'));

function hasCommand(cmd, probeArgs = ['--version']) {
  const res = spawnSync(cmd, probeArgs, { stdio: 'ignore' });
  return res.error === undefined && res.status === 0;
}

function assertExtractedTree(dir) {
  assert.ok(fs.existsSync(path.join(dir, 'START_HERE.md')), 'Missing START_HERE.md after extract');
  assert.ok(fs.existsSync(path.join(dir, 'CALLABLE_CONTRACTS.md')), 'Missing CALLABLE_CONTRACTS.md after extract');
  assert.ok(fs.existsSync(path.join(dir, 'src', 'fonts', 'OFL-1.1.txt')), 'Missing OFL-1.1.txt after extract');
}

const extractionChecks = {};
const verifiedExtractDirs = [];
const tmpRoots = [];

try {
  // 1. Windows PowerShell Expand-Archive
  if (process.platform === 'win32') {
    const tmpPs = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-zip-ps-'));
    tmpRoots.push(tmpPs);
    execFileSync('powershell.exe', [
      '-NoProfile', '-Command',
      `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${tmpPs.replace(/'/g, "''")}' -Force`
    ], { stdio: 'pipe' });
    assertExtractedTree(tmpPs);
    verifiedExtractDirs.push(tmpPs);
    extractionChecks.powershell_expand_archive = { status: 'PASS', platform: process.platform };
  } else {
    extractionChecks.powershell_expand_archive = {
      status: 'SKIPPED_PLATFORM_UNAVAILABLE',
      reason: `Host platform ${process.platform} does not provide Windows PowerShell Expand-Archive`
    };
  }

  // 2. POSIX `unzip` (available natively on most Linux/macOS environments)
  if (hasCommand('unzip', ['-v'])) {
    const tmpUnzip = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-zip-unzip-'));
    tmpRoots.push(tmpUnzip);
    execFileSync('unzip', ['-q', zipPath, '-d', tmpUnzip], { stdio: 'pipe' });
    assertExtractedTree(tmpUnzip);
    verifiedExtractDirs.push(tmpUnzip);
    extractionChecks.posix_unzip = { status: 'PASS', platform: process.platform };
  } else {
    extractionChecks.posix_unzip = {
      status: 'SKIPPED_TOOL_NOT_INSTALLED',
      reason: 'unzip binary not installed on host PATH'
    };
  }

  // 3. `tar -xf` (bsdtar on Windows 10/11 & macOS, GNU/bsd tar on Linux if libarchive-capable)
  const tmpTar = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-zip-tar-'));
  tmpRoots.push(tmpTar);
  const tarTry = spawnSync('tar', ['-xf', zipPath, '-C', tmpTar], { encoding: 'utf8' });
  if (tarTry.status === 0 && fs.existsSync(path.join(tmpTar, 'START_HERE.md'))) {
    assertExtractedTree(tmpTar);
    verifiedExtractDirs.push(tmpTar);
    extractionChecks.tar_extract = { status: 'PASS', platform: process.platform };
  } else if (process.platform !== 'win32') {
    extractionChecks.tar_extract = {
      status: 'SKIPPED_TOOL_FORMAT_UNSUPPORTED',
      reason: 'Host tar does not support ZIP archive extraction natively'
    };
  } else {
    throw new Error(`Windows bsdtar extraction failed: ${tarTry.stderr || tarTry.status}`);
  }

  // 4. Python3 stdlib zipfile fallback if POSIX host lacks `unzip`
  const pyCmd = hasCommand('python3', ['--version']) ? 'python3' : (hasCommand('python', ['--version']) ? 'python' : null);
  if (pyCmd) {
    const tmpPy = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-zip-py-'));
    tmpRoots.push(tmpPy);
    execFileSync(pyCmd, ['-c', 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zipPath, tmpPy], { stdio: 'pipe' });
    assertExtractedTree(tmpPy);
    verifiedExtractDirs.push(tmpPy);
    extractionChecks.python_zipfile = { status: 'PASS', binary: pyCmd };
  } else {
    extractionChecks.python_zipfile = { status: 'SKIPPED_TOOL_NOT_INSTALLED', reason: 'python3/python unavailable' };
  }

  assert.ok(verifiedExtractDirs.length >= 1, 'At least one host extractor must unpack the ZIP archive cleanly');
  const testDir = verifiedExtractDirs[0];
  const capOut = execFileSync(process.execPath, [path.join(testDir, 'verify', 'verify_capabilities.mjs')], {
    cwd: testDir,
    encoding: 'utf8'
  });
  assert.equal(JSON.parse(capOut).overall, 'PASS');
} finally {
  for (const dir of tmpRoots) fs.rmSync(dir, { recursive: true, force: true });
}

console.log(JSON.stringify({
  schema: 'wildfield.same-floor.zip-portability/v6',
  host_platform: process.platform,
  zip: path.basename(zipPath),
  bytes: buf.length,
  entries_verified: entries.length,
  backslashes_found: 0,
  duplicates_found: 0,
  crc_and_zlib_ok: true,
  extractors: extractionChecks,
  extracted_verify_capabilities_pass: true,
  overall: 'PASS'
}, null, 2));
