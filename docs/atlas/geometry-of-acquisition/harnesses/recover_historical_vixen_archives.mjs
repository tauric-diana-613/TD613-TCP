#!/usr/bin/env node
/**
 * Cross-Platform Historical Vixen Archive Recovery & Refusal Verifier (REENTRY-03)
 *
 * Preserves historical ZIP archives byte-for-byte unchanged while normalizing
 * Windows-style backslash member separators during extraction, refusing path
 * traversal, absolute/drive paths, symlinks, CRC/size corruption, and exact or
 * case-insensitive path collisions, and verifying original PROVENANCE_MANIFEST.json
 * entries in a clean environment.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

export const PINNED_HISTORICAL_VIXEN_ARCHIVES = Object.freeze({
  estuary_almanac: Object.freeze({
    id: 'estuary_almanac',
    filename: 'Estuary_Almanac_Independent_Realization_Kit.zip',
    rel_path: 'historical/vixen-origin/Estuary_Almanac_Independent_Realization_Kit.zip',
    bytes: 21573,
    sha256: '8b8a86ff79bb0443d2de629d7048e57fe821466bf5ef4adca4c397b9e9e90a5a',
    expected_total_members: 9,
    expected_manifest_payloads: 8
  }),
  comparative_couture_studio: Object.freeze({
    id: 'comparative_couture_studio',
    filename: 'Vixen_Comparative_Couture_Studio_Kit.zip',
    rel_path: 'historical/vixen-origin/Vixen_Comparative_Couture_Studio_Kit.zip',
    bytes: 9946986,
    sha256: 'a584480fa80dee78361fdc7ffcf2471f1766ab16af94fa029b284dd2df3bffe8',
    expected_total_members: 44,
    expected_manifest_payloads: 40
  })
});

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32Buffer(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256File(fp) {
  return sha256Buffer(fs.readFileSync(fp));
}

function fail(code, detail) {
  const err = new Error(`${code}: ${detail}`);
  err.code = code;
  return err;
}

export function normalizeAndValidateMemberPath(rawName) {
  if (typeof rawName !== 'string' || rawName.length === 0) {
    throw fail('EMPTY_MEMBER_PATH_REFUSED', 'Archive contains an empty member filename.');
  }
  if (rawName.includes('\0')) {
    throw fail('NUL_BYTE_REFUSED', 'Archive member path contains NUL byte.');
  }
  if (
    rawName.startsWith('/') ||
    rawName.startsWith('\\') ||
    /^[A-Za-z]:/.test(rawName)
  ) {
    throw fail('ABSOLUTE_OR_DRIVE_PATH_REFUSED', `Refusing absolute or drive-rooted member path: ${rawName}`);
  }

  const hadBackslash = rawName.includes('\\');
  const isDirectory = rawName.endsWith('/') || rawName.endsWith('\\');
  const trimmed = rawName.replace(/[\\/]+$/, '');
  if (trimmed.length === 0) {
    throw fail('ABSOLUTE_OR_DRIVE_PATH_REFUSED', `Refusing root-only member path: ${rawName}`);
  }

  const segments = trimmed.split(/[\\/]+/);
  for (const seg of segments) {
    if (seg === '' || seg === '.' || seg === '..') {
      throw fail('PATH_TRAVERSAL_REFUSED', `Refusing traversal or dot segment in member path: ${rawName}`);
    }
    if (seg.includes(':')) {
      throw fail('ABSOLUTE_OR_DRIVE_PATH_REFUSED', `Refusing colon/drive segment in member path: ${rawName}`);
    }
  }

  return {
    rawName,
    normalizedPosix: segments.join('/') + (isDirectory ? '/' : ''),
    normalizedPath: segments.join('/'),
    segments,
    isDirectory,
    hadBackslash
  };
}

export function parseZipStrict(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 22) {
    throw fail('INVALID_ZIP_BUFFER', 'Buffer is too small to contain a valid ZIP EOCD record.');
  }
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw fail('INVALID_ZIP_EOCD', 'End of Central Directory signature (0x06054b50) not found.');
  }

  const cdCount = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  if (cdOffset + cdCount * 46 > eocdOffset) {
    throw fail('CORRUPT_CENTRAL_DIRECTORY', 'Central Directory extends beyond EOCD boundary.');
  }

  const entries = [];
  let p = cdOffset;
  for (let k = 0; k < cdCount; k++) {
    if (p + 46 > eocdOffset || buffer.readUInt32LE(p) !== 0x02014b50) {
      throw fail('CORRUPT_CENTRAL_DIRECTORY_HEADER', `Invalid CD header at index ${k}.`);
    }
    const versionMadeBy = buffer.readUInt16LE(p + 4);
    const flags = buffer.readUInt16LE(p + 8);
    const method = buffer.readUInt16LE(p + 10);
    const crc32 = buffer.readUInt32LE(p + 16);
    const compSize = buffer.readUInt32LE(p + 20);
    const uncompSize = buffer.readUInt32LE(p + 24);
    const nameLen = buffer.readUInt16LE(p + 28);
    const extraLen = buffer.readUInt16LE(p + 30);
    const commentLen = buffer.readUInt16LE(p + 32);
    const externalAttr = buffer.readUInt32LE(p + 38);
    const localOff = buffer.readUInt32LE(p + 42);

    const rawName = buffer.subarray(p + 46, p + 46 + nameLen).toString('utf8');
    p += 46 + nameLen + extraLen + commentLen;

    if ((flags & 0x0001) !== 0) {
      throw fail('ENCRYPTED_MEMBER_REFUSED', `Encrypted member refused: ${rawName}`);
    }
    const creatorOs = versionMadeBy >> 8;
    const unixMode = (externalAttr >>> 16) & 0o170000;
    if ((creatorOs === 3 || unixMode === 0o120000) && unixMode === 0o120000) {
      throw fail('SYMLINK_MEMBER_REFUSED', `Symbolic link member refused: ${rawName}`);
    }
    if (method !== 0 && method !== 8) {
      throw fail('UNSUPPORTED_COMPRESSION_METHOD', `Unsupported ZIP method ${method} for ${rawName}`);
    }
    if (localOff + 30 > cdOffset || buffer.readUInt32LE(localOff) !== 0x04034b50) {
      throw fail('CORRUPT_LOCAL_FILE_HEADER', `Invalid local header for ${rawName}`);
    }
    const lhNameLen = buffer.readUInt16LE(localOff + 26);
    const lhExtraLen = buffer.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lhNameLen + lhExtraLen;
    if (dataStart + compSize > cdOffset) {
      throw fail('TRUNCATED_MEMBER_DATA', `Compressed member payload truncated: ${rawName}`);
    }
    const compressed = buffer.subarray(dataStart, dataStart + compSize);
    const data = method === 0 ? Buffer.from(compressed) : zlib.inflateRawSync(compressed);
    if (data.length !== uncompSize) {
      throw fail('SIZE_MISMATCH_REFUSED', `Uncompressed byte length mismatch for ${rawName}: expected ${uncompSize}, got ${data.length}`);
    }
    const actualCrc = crc32Buffer(data);
    if (actualCrc !== crc32) {
      throw fail('CRC32_MISMATCH_REFUSED', `CRC-32 mismatch for ${rawName}: expected 0x${crc32.toString(16)}, got 0x${actualCrc.toString(16)}`);
    }

    entries.push({
      rawName,
      versionMadeBy,
      method,
      crc32,
      compSize,
      uncompSize,
      externalAttr,
      data
    });
  }
  return entries;
}

function findFilesNamed(rootDir, filename) {
  const found = [];
  for (const ent of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, ent.name);
    if (ent.isDirectory()) found.push(...findFilesNamed(full, filename));
    else if (ent.name === filename) found.push(full);
  }
  return found.sort();
}

export function recoverHistoricalArchive({
  zipPath,
  destDir,
  expectedZipBytes = null,
  expectedZipSha256 = null,
  expectedManifestPayloads = null
}) {
  const absZip = path.resolve(zipPath);
  const absDest = path.resolve(destDir);
  const zipBytes = fs.readFileSync(absZip);
  if (expectedZipBytes !== null) {
    assert.equal(zipBytes.length, expectedZipBytes, `ZIP byte size mismatch for ${path.basename(absZip)}`);
  }
  const shaBefore = sha256Buffer(zipBytes);
  if (expectedZipSha256 !== null) {
    assert.equal(shaBefore, expectedZipSha256, `ZIP SHA-256 mismatch for ${path.basename(absZip)}`);
  }

  const parsed = parseZipStrict(zipBytes);
  const seenExact = new Map();
  const seenLower = new Map();
  const filePaths = new Set();
  const dirPrefixes = new Set();
  const normalizedEntries = [];
  let backslashMembersNormalized = 0;

  for (const entry of parsed) {
    const norm = normalizeAndValidateMemberPath(entry.rawName);
    if (norm.hadBackslash) backslashMembersNormalized++;

    const exactKey = `${norm.isDirectory ? 'D' : 'F'}:${norm.normalizedPath}`;
    if (!norm.isDirectory && seenExact.has(norm.normalizedPath)) {
      throw fail('PATH_COLLISION_REFUSED', `Duplicate normalized path collision: ${norm.normalizedPath}`);
    }
    if (seenExact.has(exactKey)) {
      throw fail('PATH_COLLISION_REFUSED', `Duplicate entry collision: ${norm.normalizedPath}`);
    }
    seenExact.set(exactKey, entry.rawName);
    if (!norm.isDirectory) {
      seenExact.set(norm.normalizedPath, entry.rawName);
    }

    const lowerPath = norm.normalizedPath.toLowerCase();
    const prevLower = seenLower.get(lowerPath);
    if (prevLower && prevLower !== norm.normalizedPath) {
      throw fail('CASE_INSENSITIVE_COLLISION_REFUSED', `Case-insensitive collision between "${prevLower}" and "${norm.normalizedPath}"`);
    }
    if (!norm.isDirectory && seenLower.has(`F:${lowerPath}`)) {
      throw fail('CASE_INSENSITIVE_COLLISION_REFUSED', `Case-insensitive file collision on "${norm.normalizedPath}"`);
    }
    seenLower.set(lowerPath, norm.normalizedPath);
    if (!norm.isDirectory) seenLower.set(`F:${lowerPath}`, norm.normalizedPath);

    if (norm.isDirectory) {
      if (filePaths.has(norm.normalizedPath)) {
        throw fail('FILE_DIR_COLLISION_REFUSED', `Directory collides with existing file: ${norm.normalizedPath}`);
      }
      dirPrefixes.add(norm.normalizedPath);
    } else {
      if (dirPrefixes.has(norm.normalizedPath)) {
        throw fail('FILE_DIR_COLLISION_REFUSED', `File collides with existing directory prefix: ${norm.normalizedPath}`);
      }
      for (let i = 1; i < norm.segments.length; i++) {
        const prefix = norm.segments.slice(0, i).join('/');
        if (filePaths.has(prefix)) {
          throw fail('FILE_DIR_COLLISION_REFUSED', `Parent path "${prefix}" is already a regular file.`);
        }
        dirPrefixes.add(prefix);
      }
      filePaths.add(norm.normalizedPath);
    }

    normalizedEntries.push({ entry, norm });
  }

  fs.mkdirSync(absDest, { recursive: true });
  const destBoundary = absDest.endsWith(path.sep) ? absDest : absDest + path.sep;
  let extractedFiles = 0;
  let extractedDirs = 0;

  for (const { entry, norm } of normalizedEntries) {
    const targetPath = path.resolve(absDest, ...norm.segments);
    if (targetPath !== absDest && !targetPath.startsWith(destBoundary)) {
      throw fail('DESTINATION_ESCAPE_REFUSED', `Resolved extraction path escaped target root: ${norm.normalizedPath}`);
    }
    if (norm.isDirectory) {
      fs.mkdirSync(targetPath, { recursive: true });
      extractedDirs++;
    } else {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(targetPath, entry.data);
      extractedFiles++;
    }
  }

  const manifests = findFilesNamed(absDest, 'PROVENANCE_MANIFEST.json');
  assert.equal(manifests.length, 1, `Expected 1 PROVENANCE_MANIFEST.json inside ${path.basename(absZip)}, found ${manifests.length}`);
  const manifestPath = manifests[0];
  const manifestRoot = path.dirname(manifestPath);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const entries = manifest.files || manifest.payloads || [];
  assert.ok(Array.isArray(entries) && entries.length > 0, 'PROVENANCE_MANIFEST.json must list files.');
  if (expectedManifestPayloads !== null) {
    assert.equal(entries.length, expectedManifestPayloads, `Expected ${expectedManifestPayloads} manifested payloads, got ${entries.length}`);
  }

  for (const item of entries) {
    assert.equal(item.path.includes('\\'), false, `Manifest path must be POSIX: ${item.path}`);
    const fp = path.join(manifestRoot, ...item.path.split('/'));
    assert.ok(fs.existsSync(fp), `Missing manifested payload after extraction: ${item.path}`);
    assert.equal(fs.statSync(fp).size, item.bytes, `Byte mismatch on extracted payload: ${item.path}`);
    assert.equal(sha256File(fp), item.sha256, `SHA-256 mismatch on extracted payload: ${item.path}`);
  }

  const shaAfter = sha256File(absZip);
  assert.equal(shaAfter, shaBefore, 'Source ZIP must remain byte-for-byte untouched after extraction.');

  return {
    filename: path.basename(absZip),
    zip_bytes: zipBytes.length,
    zip_sha256: shaAfter,
    source_zip_untouched: true,
    total_members: parsed.length,
    backslash_members_normalized: backslashMembersNormalized,
    extracted_dirs: extractedDirs,
    extracted_files: extractedFiles,
    manifest_schema: manifest.schema,
    kit_id: manifest.kit_id || manifest.kit_name || null,
    manifest_payloads_verified: entries.length,
    normalized_posix_paths_only: true
  };
}

export function buildSyntheticZip(specs) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const spec of specs) {
    const nameBuf = Buffer.from(spec.name, 'utf8');
    const dataBuf = Buffer.isBuffer(spec.data) ? spec.data : Buffer.from(spec.data || '', 'utf8');
    const compBuf = zlib.deflateRawSync(dataBuf);
    const crc = (spec.corruptCrc ? (crc32Buffer(dataBuf) ^ 0x1) : crc32Buffer(dataBuf)) >>> 0;
    const versionMadeBy = spec.versionMadeBy ?? 0x0314; // Unix by default
    const externalAttr = spec.externalAttr ?? (spec.name.endsWith('/') || spec.name.endsWith('\\') ? (0o040755 << 16) >>> 0 : (0o100644 << 16) >>> 0);

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compBuf.length, 18);
    lh.writeUInt32LE(dataBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    localParts.push(lh, nameBuf, compBuf);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(versionMadeBy, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(8, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(compBuf.length, 20);
    cd.writeUInt32LE(dataBuf.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(externalAttr, 38);
    cd.writeUInt32LE(offset, 42);
    cdParts.push(cd, nameBuf);

    offset += lh.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(specs.length, 8);
  eocd.writeUInt16LE(specs.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

export function runHostileArchiveRefusalTests() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-hostile-zip-'));
  const cases = [
    { id: 'PATH_TRAVERSAL_REFUSED', expectedCode: 'PATH_TRAVERSAL_REFUSED', entries: [{ name: '..\\escape.txt', data: 'bad' }] },
    { id: 'ABSOLUTE_POSIX_REFUSED', expectedCode: 'ABSOLUTE_OR_DRIVE_PATH_REFUSED', entries: [{ name: '/etc/passwd', data: 'bad' }] },
    { id: 'DRIVE_ROOT_REFUSED', expectedCode: 'ABSOLUTE_OR_DRIVE_PATH_REFUSED', entries: [{ name: 'Z:\\HostileDrive\\evil.txt', data: 'bad' }] },
    { id: 'NORMALIZED_COLLISION_REFUSED', expectedCode: 'PATH_COLLISION_REFUSED', entries: [{ name: 'dir\\file.txt', data: 'one' }, { name: 'dir/file.txt', data: 'two' }] },
    { id: 'CASE_COLLISION_REFUSED', expectedCode: 'CASE_INSENSITIVE_COLLISION_REFUSED', entries: [{ name: 'Dir\\File.txt', data: 'one' }, { name: 'dir/file.txt', data: 'two' }] },
    { id: 'SYMLINK_MEMBER_REFUSED', expectedCode: 'SYMLINK_MEMBER_REFUSED', entries: [{ name: 'kit\\link.txt', data: '/etc/shadow', externalAttr: (0o120777 << 16) >>> 0 }] },
    { id: 'CRC32_MISMATCH_REFUSED', expectedCode: 'CRC32_MISMATCH_REFUSED', entries: [{ name: 'kit\\corrupt.txt', data: 'tampered', corruptCrc: true }] }
  ];

  const results = [];
  try {
    for (const c of cases) {
      const zipPath = path.join(tmpRoot, `${c.id}.zip`);
      const destDir = path.join(tmpRoot, `out_${c.id}`);
      fs.writeFileSync(zipPath, buildSyntheticZip(c.entries));
      let caught = null;
      try {
        recoverHistoricalArchive({ zipPath, destDir });
      } catch (err) {
        caught = err;
      }
      assert.ok(caught, `Hostile case ${c.id} must fail closed`);
      assert.equal(caught.code, c.expectedCode, `Expected ${c.expectedCode} for ${c.id}, got ${caught.code}: ${caught.message}`);
      results.push({ case_id: c.id, refused_with_code: caught.code, pass: true });
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
  return results;
}

export function runHistoricalVixenArchiveRecoverySuite(accessionRoot) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-vixen-archive-recovery-'));
  try {
    const estMeta = PINNED_HISTORICAL_VIXEN_ARCHIVES.estuary_almanac;
    const estResult = recoverHistoricalArchive({
      zipPath: path.join(accessionRoot, ...estMeta.rel_path.split('/')),
      destDir: path.join(tmpRoot, 'estuary'),
      expectedZipBytes: estMeta.bytes,
      expectedZipSha256: estMeta.sha256,
      expectedManifestPayloads: estMeta.expected_manifest_payloads
    });
    assert.equal(estResult.total_members, estMeta.expected_total_members);
    assert.equal(estResult.backslash_members_normalized, estMeta.expected_total_members);

    const couMeta = PINNED_HISTORICAL_VIXEN_ARCHIVES.comparative_couture_studio;
    const couResult = recoverHistoricalArchive({
      zipPath: path.join(accessionRoot, ...couMeta.rel_path.split('/')),
      destDir: path.join(tmpRoot, 'couture'),
      expectedZipBytes: couMeta.bytes,
      expectedZipSha256: couMeta.sha256,
      expectedManifestPayloads: couMeta.expected_manifest_payloads
    });
    assert.equal(couResult.total_members, couMeta.expected_total_members);
    assert.equal(couResult.backslash_members_normalized, couMeta.expected_total_members);

    const hostileResults = runHostileArchiveRefusalTests();
    return {
      schema: 'td613.atlas.geometry-of-acquisition.historical-archive-recovery-receipt/v1',
      executed_at: new Date().toISOString(),
      platform: process.platform,
      node_version: process.version,
      extraction_environment: 'FRESH_OS_TEMP_DIRECTORY_OUTSIDE_REPO',
      source_archives_mutated: 0,
      estuary_almanac: estResult,
      comparative_couture_studio: couResult,
      hostile_refusal_tests_passed: hostileResults.length,
      hostile_refusal_cases: hostileResults,
      overall_pass: true
    };
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  if (args[0] === '--extract') {
    assert.ok(args[1] && args[2], 'Usage: --extract <zipPath> <destDir>');
    const res = recoverHistoricalArchive({ zipPath: args[1], destDir: args[2] });
    console.log(JSON.stringify(res, null, 2));
  } else {
    const receipt = runHistoricalVixenArchiveRecoverySuite(ROOT);
    if (args.includes('--write-receipt')) {
      const outPath = path.join(ROOT, 'receipts', 'HISTORICAL_ARCHIVE_RECOVERY_RECEIPT.json');
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n', 'utf8');
    }
    console.log(JSON.stringify(receipt, null, 2));
  }
}
