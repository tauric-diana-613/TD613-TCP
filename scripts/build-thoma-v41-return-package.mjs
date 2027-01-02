#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Canonical Section VIII Return Package Builder & Verifier
 *
 * Deterministically builds the 3 canonical V4.1 evidence ZIPs, injects their exact SHA-256
 * digests into TD613_THOMA_V4.1_Baseline_Qualification.md, writes TD613_THOMA_V4.1_SHA256SUMS.txt,
 * verifies 100% SHA-256 correspondence + CRC32 + LEAK_COUNT=0 across all files & ZIP members,
 * and syncs all 11 file deliverables to BOTH:
 *   - C:\tawmi\clean-room\thoma-v4.1-return\
 *   - ~/Downloads/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs', 'research', 'wild-field', 'house-of-many-addresses');
const RETURN_DIR = 'C:\\tawmi\\clean-room\\thoma-v4.1-return';
const DOWNLOADS_DIR = path.join(os.homedir(), 'Downloads');
const DEFAULT_PARENT_SCRATCH_DIR = path.join(os.homedir(), '.gemini', 'antigravity', 'brain', '4d5f56d1-95b2-4010-9fbd-535ae97cd135', 'scratch');

function parseCliArgs(argv) {
  const out = {
    evidenceDir: path.join(DEFAULT_PARENT_SCRATCH_DIR, 'v41-evidence'),
    rpb0Dir: DEFAULT_PARENT_SCRATCH_DIR,
    allowPartialOsWitnesses: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--evidence-dir' && argv[i + 1]) {
      out.evidenceDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--rpb0-dir' && argv[i + 1]) {
      out.rpb0Dir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--allow-partial-os-witnesses') {
      out.allowPartialOsWitnesses = true;
    }
  }
  return out;
}

export const REQUIRED_CROSS_OS_WITNESS_FILES = Object.freeze([
  'NATIVE_LINUX_HOST_WITNESS_V4_1.json',
  'NATIVE_LINUX_HOST_WITNESS_PY310_V4_1.json',
  'NATIVE_LINUX_HOST_WITNESS_PY312_V4_1.json',
  'NATIVE_MACOS_HOST_WITNESS_V4_1.json',
  'NATIVE_MACOS_HOST_WITNESS_PY310_V4_1.json',
  'NATIVE_MACOS_HOST_WITNESS_PY312_V4_1.json',
  'PLAYWRIGHT_OS_HOST_SMOKE_LINUX.json',
  'PLAYWRIGHT_OS_HOST_SMOKE_MACOS.json',
]);

export const ZIP_MEMBER_FLOORS = Object.freeze({
  'TD613_THOMA_V4.1_Qualification_Evidence.zip': 24,
  'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': 9,
  'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': 13,
});

export function validateReturnPackageZipFloors(zipMeta, { allowPartialOsWitnesses = false } = {}) {
  if (!zipMeta || typeof zipMeta !== 'object') {
    throw new Error('RETURN_PACKAGE_ZIP_META_MISSING');
  }
  for (const [zipName, floor] of Object.entries(ZIP_MEMBER_FLOORS)) {
    const meta = zipMeta[zipName];
    if (!meta || typeof meta.member_count !== 'number') {
      throw new Error(`RETURN_PACKAGE_ZIP_MISSING:${zipName}`);
    }
    const effectiveFloor = (allowPartialOsWitnesses && zipName === 'TD613_THOMA_V4.1_Qualification_Evidence.zip')
      ? Math.max(1, floor - REQUIRED_CROSS_OS_WITNESS_FILES.length)
      : floor;
    if (meta.member_count < effectiveFloor) {
      throw new Error(`RETURN_PACKAGE_ZIP_MEMBER_FLOOR_VIOLATION:${zipName}:got=${meta.member_count}:min=${effectiveFloor}`);
    }
  }
  return true;
}

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export const DEFAULT_SOURCE_DATE_EPOCH = 1797724800; // 2026-12-20T00:00:00Z

export function dosDateTimeFromEpoch(epochSeconds = DEFAULT_SOURCE_DATE_EPOCH) {
  const sec = Number.isFinite(Number(epochSeconds)) ? Math.floor(Number(epochSeconds)) : DEFAULT_SOURCE_DATE_EPOCH;
  const clamped = Math.max(315532800, sec); // DOS epoch floor: 1980-01-01T00:00:00Z
  const d = new Date(clamped * 1000);
  const year = Math.max(1980, Math.min(2107, d.getUTCFullYear()));
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const hours = d.getUTCHours();
  const minutes = d.getUTCMinutes();
  const twoSec = Math.floor(d.getUTCSeconds() / 2);
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  const dosTime = (hours << 11) | (minutes << 5) | twoSec;
  return { dosDate, dosTime, epochSeconds: clamped, isoUtc: d.toISOString() };
}

export function buildDeterministicZip(entries, { sourceDateEpoch = process.env.SOURCE_DATE_EPOCH ?? DEFAULT_SOURCE_DATE_EPOCH } = {}) {
  const { dosTime, dosDate } = dosDateTimeFromEpoch(sourceDateEpoch);
  const sortedEntries = [...entries]
    .map((e) => ({ name: String(e.name).replace(/\\/g, '/'), data: Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data) }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of sortedEntries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const comp = zlib.deflateRawSync(data, { level: 6 });

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(dosTime, 12);
    central.writeUInt16LE(dosDate, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(comp.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, comp);
    centralParts.push(central);
    offset += local.length + comp.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, centralDir, eocd]);
}

function verifyZipAndScan(buf, leakRe) {
  let eocdPos = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocdPos = i; break; }
  }
  if (eocdPos < 0) throw new Error('ZIP_EOCD_MISSING');
  const count = buf.readUInt16LE(eocdPos + 10);
  let pos = buf.readUInt32LE(eocdPos + 16);
  let leaks = 0;
  const members = [];
  for (let i = 0; i < count; i += 1) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('ZIP_BAD_CENTRAL_SIG');
    const method = buf.readUInt16LE(pos + 10);
    const expCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;
    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const start = localOffset + 30 + lNameLen + lExtraLen;
    const compSlice = buf.subarray(start, start + compSize);
    const data = method === 0 ? Buffer.from(compSlice) : zlib.inflateRawSync(compSlice);
    if (data.length !== uncompSize) throw new Error(`ZIP_SIZE_MISMATCH:${name}`);
    if (crc32(data) !== expCrc) throw new Error(`ZIP_CRC_MISMATCH:${name}`);
    if (leakRe && !name.endsWith('.png')) {
      const txt = data.toString('utf8');
      if (leakRe.test(txt)) leaks += 1;
    }
    members.push({ name, bytes: data.length, sha256: sha256Buf(data) });
  }
  return { count, leaks, members };
}

function getLeakPattern() {
  const seg = (process.env.USERPROFILE || process.env.HOME || '').split(/[\\/]/).filter(Boolean).pop() || '';
  if (!seg || seg.toLowerCase() === 'tawmi') return null;
  return new RegExp(seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

function scrubBytesIfText(zipName, rawBuf, leakRe) {
  if (!leakRe || zipName.endsWith('.png')) return rawBuf;
  const txt = rawBuf.toString('utf8');
  if (!leakRe.test(txt)) return rawBuf;
  return Buffer.from(txt.replace(new RegExp(leakRe.source, 'gi'), 'tawmi'), 'utf8');
}

function loadEntry(zipName, diskPath, leakRe) {
  if (!fs.existsSync(diskPath)) throw new Error(`MISSING_EVIDENCE_FILE:${diskPath}`);
  return { name: zipName, data: scrubBytesIfText(zipName, fs.readFileSync(diskPath), leakRe) };
}

function loadOptionalEntry(zipName, diskPath, leakRe) {
  if (!fs.existsSync(diskPath)) return null;
  return { name: zipName, data: scrubBytesIfText(zipName, fs.readFileSync(diskPath), leakRe) };
}

function main() {
  const cli = parseCliArgs(process.argv);
  const EVIDENCE_DIR = cli.evidenceDir;
  const RPB0_DIR = cli.rpb0Dir;
  fs.mkdirSync(RETURN_DIR, { recursive: true });
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
  const leakRe = getLeakPattern();

  const htmlFile = 'Recon_Salon_Standalone_Local_V4.1.html';
  const htmlPath = path.join(RETURN_DIR, htmlFile);
  if (!fs.existsSync(htmlPath)) throw new Error(`MISSING_STANDALONE_HTML:${htmlPath}`);

  // 0. Pre-ZIP idempotent sync of exact standalone HTML byte count & SHA-256 into Handguide & Unified Kernel docs
  const htmlBufForDoc = fs.readFileSync(htmlPath);
  const htmlShaForDoc = sha256Buf(htmlBufForDoc);
  const htmlBytesFormatted = Number(htmlBufForDoc.length).toLocaleString('en-US');
  const htmlShortSha = htmlShaForDoc.slice(0, 8);

  const handguidePath = path.join(DOCS_DIR, "TD613 December Entrant Challenge No. 4's Handguide to Success.md");
  if (fs.existsSync(handguidePath)) {
    let hg = fs.readFileSync(handguidePath, 'utf8');
    hg = hg
      .replace(/(\*\*Exact Delivered Artifact Size:\*\*\s*`)[^`]+(`\s*bytes)/g, `$1${htmlBytesFormatted}$2`)
      .replace(/(\*\*Exact Delivered Artifact SHA-256:\*\*\s*`)[0-9a-f]{64}(`)/g, `$1${htmlShaForDoc}$2`)
      .replace(/(Self-contained offline\/localhost THOMA V4\.1 application \(`)[^`]+(`\s*bytes)/g, `$1${htmlBytesFormatted}$2`)
      .replace(/(`Recon_Salon_Standalone_Local_V4\.1\.html`\s*\(`)[0-9a-f]{8}(\.\.\.`\))/g, `$1${htmlShortSha}$2`);
    fs.writeFileSync(handguidePath, hg, 'utf8');
  }

  const kernelDocPath = path.join(DOCS_DIR, 'TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md');
  if (fs.existsSync(kernelDocPath)) {
    let kd = fs.readFileSync(kernelDocPath, 'utf8');
    kd = kd.replace(
      /(Recon_Salon_Standalone_Local_V4\.1\.html`\s*\(`)[^`]+(`\s*bytes,\s*SHA-256\s*`)[0-9a-f]{64}(`\))/g,
      `$1${htmlBytesFormatted}$2${htmlShaForDoc}$3`,
    );
    fs.writeFileSync(kernelDocPath, kd, 'utf8');
  }

  // 1. Build the 3 canonical evidence ZIPs (RPB-37 / RPB-B-27 fail-closed witness & comparator enforcement)
  const loadCrossOsWitness = cli.allowPartialOsWitnesses ? loadOptionalEntry : loadEntry;
  const qualEntries = [
    loadEntry('THOMA_V4.1_QUALIFICATION_MANIFEST.json', path.join(EVIDENCE_DIR, 'THOMA_V4.1_QUALIFICATION_MANIFEST.json'), leakRe),
    loadEntry('NATIVE_WINDOWS_HOST_WITNESS_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_WINDOWS_HOST_WITNESS_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_LINUX_HOST_WITNESS_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_LINUX_HOST_WITNESS_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_LINUX_HOST_WITNESS_PY310_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_LINUX_HOST_WITNESS_PY310_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_LINUX_HOST_WITNESS_PY312_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_LINUX_HOST_WITNESS_PY312_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_MACOS_HOST_WITNESS_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_MACOS_HOST_WITNESS_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_MACOS_HOST_WITNESS_PY310_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_MACOS_HOST_WITNESS_PY310_V4_1.json'), leakRe),
    loadCrossOsWitness('NATIVE_MACOS_HOST_WITNESS_PY312_V4_1.json', path.join(EVIDENCE_DIR, 'NATIVE_MACOS_HOST_WITNESS_PY312_V4_1.json'), leakRe),
    loadOptionalEntry('PLAYWRIGHT_OS_HOST_SMOKE_WINDOWS.json', path.join(EVIDENCE_DIR, 'PLAYWRIGHT_OS_HOST_SMOKE_WINDOWS.json'), leakRe),
    loadEntry('OS_HOST_PLAYWRIGHT_SMOKE_WIN11.json', path.join(EVIDENCE_DIR, 'OS_HOST_PLAYWRIGHT_SMOKE_WIN11.json'), leakRe),
    loadCrossOsWitness('PLAYWRIGHT_OS_HOST_SMOKE_LINUX.json', path.join(EVIDENCE_DIR, 'PLAYWRIGHT_OS_HOST_SMOKE_LINUX.json'), leakRe),
    loadCrossOsWitness('PLAYWRIGHT_OS_HOST_SMOKE_MACOS.json', path.join(EVIDENCE_DIR, 'PLAYWRIGHT_OS_HOST_SMOKE_MACOS.json'), leakRe),
    loadEntry('RPB36_ARXIV_PREPRINT_RECEIPT_V4_1.json', path.join(EVIDENCE_DIR, 'RPB36_ARXIV_PREPRINT_RECEIPT_V4_1.json'), leakRe),
    loadOptionalEntry('TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json', path.join(DOCS_DIR, 'TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json'), leakRe),
    loadOptionalEntry('TD613_THOMA_V4.1_RPB_B9_THROUGH_B26_SEDGWICKIAN_CHARTER.md', path.join(DOCS_DIR, 'TD613_THOMA_V4.1_RPB_B9_THROUGH_B26_SEDGWICKIAN_CHARTER.md'), leakRe),
    loadOptionalEntry('TD613_THOMA_V4.1_RPB_B0_EMERGENCE_HQ_TRIAL_FLIGHT_HANDOFF.md', path.join(DOCS_DIR, 'TD613_THOMA_V4.1_RPB_B0_EMERGENCE_HQ_TRIAL_FLIGHT_HANDOFF.md'), leakRe),
    loadEntry('BROWSER_QA_V4_1_RECEIPT.json', path.join(EVIDENCE_DIR, 'BROWSER_QA_V4_1_RECEIPT.json'), leakRe),
    loadEntry('REPLAY_STABILITY_RPB16_V4_1.json', path.join(EVIDENCE_DIR, 'REPLAY_STABILITY_RPB16_V4_1.json'), leakRe),
    loadEntry('screenshots/desktop_room1.png', path.join(EVIDENCE_DIR, 'screenshots', 'desktop_room1.png'), leakRe),
    loadEntry('screenshots/desktop_room5_zeta.png', path.join(EVIDENCE_DIR, 'screenshots', 'desktop_room5_zeta.png'), leakRe),
    loadEntry('screenshots/mobile_room5.png', path.join(EVIDENCE_DIR, 'screenshots', 'mobile_room5.png'), leakRe),
    loadEntry('rpb0/post_rpb0_specs_sha256.json', path.join(RPB0_DIR, 'post_rpb0_specs_sha256.json'), leakRe),
    loadEntry('rpb0/pre_v41_rollback_baseline.json', path.join(RPB0_DIR, 'pre_v41_rollback_baseline.json'), leakRe),
    loadEntry('receipts/QUALIFICATION_RECEIPT_HMA_V2.json', path.join(DOCS_DIR, 'QUALIFICATION_RECEIPT_HMA_V2.json'), leakRe),
    loadEntry('receipts/QUALIFICATION_RECEIPT_V3.json', path.join(ROOT, 'docs', 'research', 'wild-field', 'recon-salon-v3', 'QUALIFICATION_RECEIPT_V3.json'), leakRe),
    loadOptionalEntry('archive/TD613_HMA_V33_Qualification_Dossier.md', path.join(DOCS_DIR, 'archive', 'TD613_HMA_V33_Qualification_Dossier.md'), leakRe),
    loadEntry('TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md', path.join(DOCS_DIR, 'TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md'), leakRe),
  ].filter(Boolean);

  const empEntries = [
    loadEntry('PREREGISTRATION_CHARTER_V4_1.json', path.join(EVIDENCE_DIR, 'PREREGISTRATION_CHARTER_V4_1.json'), leakRe),
    loadEntry('BLIND_RECONSTRUCTION_TRIALS_N40.json', path.join(EVIDENCE_DIR, 'BLIND_RECONSTRUCTION_TRIALS_N40.json'), leakRe),
    loadEntry('GENERATIONAL_ATTRIBUTION_V4_1.json', path.join(EVIDENCE_DIR, 'GENERATIONAL_ATTRIBUTION_V4_1.json'), leakRe),
    loadEntry('COMPARATIVE_BENCHMARK_V4_1.json', path.join(EVIDENCE_DIR, 'COMPARATIVE_BENCHMARK_V4_1.json'), leakRe),
    loadEntry('EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json', path.join(EVIDENCE_DIR, 'EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json'), leakRe),
    loadOptionalEntry('NOVEL_CRYPTANALYTIC_PROPOSITIONS_V4_1.json', path.join(EVIDENCE_DIR, 'NOVEL_CRYPTANALYTIC_PROPOSITIONS_V4_1.json'), leakRe),
    loadOptionalEntry('TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md', path.join(DOCS_DIR, 'TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md'), leakRe),
    loadEntry('EMPIRICAL_DISTINCTION_NOVELTY_REGISTER_V4_1.json', path.join(EVIDENCE_DIR, 'EMPIRICAL_DISTINCTION_NOVELTY_REGISTER_V4_1.json'), leakRe),
    loadEntry('THOMA_V4.1_QUALIFICATION_MANIFEST.json', path.join(EVIDENCE_DIR, 'THOMA_V4.1_QUALIFICATION_MANIFEST.json'), leakRe),
  ].filter(Boolean);

  const advEntries = [
    loadEntry('PROOF_CERTIFICATES_V4_1.json', path.join(EVIDENCE_DIR, 'PROOF_CERTIFICATES_V4_1.json'), leakRe),
    loadEntry('ADVERSARIAL_INTEGRITY_RPB30_V4_1.json', path.join(EVIDENCE_DIR, 'ADVERSARIAL_INTEGRITY_RPB30_V4_1.json'), leakRe),
    loadEntry('EPISTEMIC_COUNTERMODELS_V4_1.json', path.join(EVIDENCE_DIR, 'EPISTEMIC_COUNTERMODELS_V4_1.json'), leakRe),
    loadEntry('PROTECTIVE_DUALITY_RPB33_V4_1.json', path.join(EVIDENCE_DIR, 'PROTECTIVE_DUALITY_RPB33_V4_1.json'), leakRe),
    loadEntry('MUTATION_TESTING_ORACLE_V4_1.json', path.join(EVIDENCE_DIR, 'MUTATION_TESTING_ORACLE_V4_1.json'), leakRe),
    loadEntry('FORMAL_METHODS_RPB34_V4_1.json', path.join(EVIDENCE_DIR, 'FORMAL_METHODS_RPB34_V4_1.json'), leakRe),
    loadEntry('ZETA_FADT_25_CONTROLS_V4_1.json', path.join(EVIDENCE_DIR, 'ZETA_FADT_25_CONTROLS_V4_1.json'), leakRe),
    loadOptionalEntry('ZETA_BO_UNIVERSAL_THEOREM_V4_1.json', path.join(EVIDENCE_DIR, 'ZETA_BO_UNIVERSAL_THEOREM_V4_1.json'), leakRe),
    loadOptionalEntry('NOVEL_CRYPTANALYTIC_PROPOSITIONS_V4_1.json', path.join(EVIDENCE_DIR, 'NOVEL_CRYPTANALYTIC_PROPOSITIONS_V4_1.json'), leakRe),
    loadOptionalEntry('Td613RescueDelegateV1.solc-receipt.json', path.join(DOCS_DIR, 'contracts', 'Td613RescueDelegateV1.solc-receipt.json'), leakRe),
    loadOptionalEntry('TD613_ZETA_BO_UNIVERSAL_THEOREM_AND_COUNTEREXAMPLE_PROOF.md', path.join(ROOT, 'docs', 'research', 'zeta-fadt', 'TD613_ZETA_BO_UNIVERSAL_THEOREM_AND_COUNTEREXAMPLE_PROOF.md'), leakRe),
    loadEntry('REPLAY_STABILITY_RPB16_V4_1.json', path.join(EVIDENCE_DIR, 'REPLAY_STABILITY_RPB16_V4_1.json'), leakRe),
    loadEntry('THOMA_V4.1_QUALIFICATION_MANIFEST.json', path.join(EVIDENCE_DIR, 'THOMA_V4.1_QUALIFICATION_MANIFEST.json'), leakRe),
  ].filter(Boolean);

  const zipSpecs = [
    ['TD613_THOMA_V4.1_Qualification_Evidence.zip', qualEntries],
    ['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip', empEntries],
    ['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip', advEntries],
  ];

  const sourceDateEpoch = Number.isFinite(Number(process.env.SOURCE_DATE_EPOCH))
    ? Math.floor(Number(process.env.SOURCE_DATE_EPOCH))
    : DEFAULT_SOURCE_DATE_EPOCH;
  const zipMeta = {};
  let totalZipLeaks = 0;
  for (const [zName, entries] of zipSpecs) {
    const zBuf = buildDeterministicZip(entries, { sourceDateEpoch });
    const zBufSecond = buildDeterministicZip([...entries].reverse(), { sourceDateEpoch });
    if (!zBuf.equals(zBufSecond) || sha256Buf(zBuf) !== sha256Buf(zBufSecond)) {
      throw new Error(`ZIP_NON_DETERMINISTIC_DUAL_BUILD_MISMATCH:${zName}`);
    }
    const v = verifyZipAndScan(zBuf, leakRe);
    totalZipLeaks += v.leaks;
    const zPath = path.join(RETURN_DIR, zName);
    fs.writeFileSync(zPath, zBuf);
    zipMeta[zName] = {
      bytes: zBuf.length,
      sha256: sha256Buf(zBuf),
      member_count: v.count,
      leaks: v.leaks,
      dual_build_bit_identical: true,
      source_date_epoch: sourceDateEpoch,
    };
  }
  if (totalZipLeaks > 0) throw new Error(`ZIP_IDENTITY_LEAK_DETECTED:${totalZipLeaks}`);
  validateReturnPackageZipFloors(zipMeta, { allowPartialOsWitnesses: cli.allowPartialOsWitnesses });

  // 2. Idempotently patch exact HTML + ZIP + Manifest + Charter SHA-256 & byte counts into TD613_THOMA_V4.1_Baseline_Qualification.md
  const baselineDocPath = path.join(DOCS_DIR, 'TD613_THOMA_V4.1_Baseline_Qualification.md');
  let baselineText = fs.readFileSync(baselineDocPath, 'utf8');
  const manifestPath = path.join(EVIDENCE_DIR, 'THOMA_V4.1_QUALIFICATION_MANIFEST.json');
  const charterPath = path.join(EVIDENCE_DIR, 'PREREGISTRATION_CHARTER_V4_1.json');
  const manifestBuf = fs.existsSync(manifestPath) ? scrubBytesIfText('manifest.json', fs.readFileSync(manifestPath), leakRe) : null;
  const charterBuf = fs.existsSync(charterPath) ? scrubBytesIfText('charter.json', fs.readFileSync(charterPath), leakRe) : null;

  baselineText = baselineText
    .replaceAll('__QUAL_ZIP_SHA256__', zipMeta['TD613_THOMA_V4.1_Qualification_Evidence.zip'].sha256)
    .replaceAll('__QUAL_ZIP_BYTES__', String(zipMeta['TD613_THOMA_V4.1_Qualification_Evidence.zip'].bytes))
    .replaceAll('__EMP_ZIP_SHA256__', zipMeta['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip'].sha256)
    .replaceAll('__EMP_ZIP_BYTES__', String(zipMeta['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip'].bytes))
    .replaceAll('__ADV_ZIP_SHA256__', zipMeta['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip'].sha256)
    .replaceAll('__ADV_ZIP_BYTES__', String(zipMeta['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip'].bytes));

  const patchRow = (text, labelRe, bytesVal, shaVal) => text.replace(
    new RegExp(`(\\|\\s*${labelRe}\\s*\\|\\s*\`)([^\\\`]+)(\`\\s*\\|\\s*\`)([0-9a-f]{64}|__[A-Z0-9_]+__)(\`\\s*\\|)`, 'g'),
    `$1${Number(bytesVal).toLocaleString('en-US')}$3${shaVal}$5`,
  );
  baselineText = patchRow(baselineText, '`Recon_Salon_Standalone_Local_V4\\.1\\.html`', htmlBufForDoc.length, htmlShaForDoc);
  baselineText = patchRow(baselineText, '`TD613_THOMA_V4\\.1_Qualification_Evidence\\.zip`', zipMeta['TD613_THOMA_V4.1_Qualification_Evidence.zip'].bytes, zipMeta['TD613_THOMA_V4.1_Qualification_Evidence.zip'].sha256);
  baselineText = patchRow(baselineText, '`TD613_THOMA_V4\\.1_Empirical_Distinction_Evidence\\.zip`', zipMeta['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip'].bytes, zipMeta['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip'].sha256);
  baselineText = patchRow(baselineText, '`TD613_THOMA_V4\\.1_Adversarial_Qualification_Evidence\\.zip`', zipMeta['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip'].bytes, zipMeta['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip'].sha256);
  if (manifestBuf) {
    baselineText = patchRow(baselineText, '`THOMA_V4\\.1_QUALIFICATION_MANIFEST\\.json`(?: \\(in archives\\))?', manifestBuf.length, sha256Buf(manifestBuf));
  }
  if (charterBuf) {
    baselineText = patchRow(baselineText, '`PREREGISTRATION_CHARTER_V4_1\\.json`(?: \\(in archives\\))?', charterBuf.length, sha256Buf(charterBuf));
  }
  if (/__(?:QUAL|EMP|ADV)_ZIP_/.test(baselineText)) {
    throw new Error('UNREPLACED_ZIP_PLACEHOLDER_IN_BASELINE_QUALIFICATION');
  }
  fs.writeFileSync(baselineDocPath, baselineText, 'utf8');

  // 3. Copy the 6 canonical Section VIII Markdown deliverables from workspace docs -> RETURN_DIR
  const mdDeliverables = [
    "TD613 December Entrant Challenge No. 4's Handguide to Success.md",
    'TD613_THOMA_V4.1_Baseline_Qualification.md',
    'TD613_THOMA_V4.1_Cryptanalytic_Research_Advancement_and_Discovery_Qualification.md',
    'TD613_THOMA_V4.1_Empirical_Distinction_Register.md',
    'TD613_THOMA_V4.1_Adversarial_Qualification_Register.md',
    'TD613_THOMA_V4.1_Defensive_Assurance_Transfer_Specification.md',
  ];
  for (const md of mdDeliverables) {
    const src = path.join(DOCS_DIR, md);
    if (!fs.existsSync(src)) throw new Error(`MISSING_MD_DELIVERABLE:${src}`);
    fs.copyFileSync(src, path.join(RETURN_DIR, md));
  }

  // 4. Generate TD613_THOMA_V4.1_SHA256SUMS.txt covering all 10 other return files
  const tenReturnFiles = [
    htmlFile,
    mdDeliverables[0],
    mdDeliverables[1],
    'TD613_THOMA_V4.1_Qualification_Evidence.zip',
    mdDeliverables[2],
    mdDeliverables[3],
    'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip',
    mdDeliverables[4],
    'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip',
    mdDeliverables[5],
  ];

  const sumLines = [];
  const manifestRecords = [];
  let leakCount = 0;
  for (const fname of tenReturnFiles) {
    const abs = path.join(RETURN_DIR, fname);
    const buf = fs.readFileSync(abs);
    if (leakRe && !fname.endsWith('.zip') && leakRe.test(buf.toString('utf8'))) {
      leakCount += 1;
      throw new Error(`LOCAL_OS_LEAK_DETECTED_IN_RETURN_FILE:${fname}`);
    }
    const digest = sha256Buf(buf);
    sumLines.push(`${digest}  ${fname}`);
    manifestRecords.push({ file: fname, bytes: buf.length, sha256: digest });
  }
  const sumsFile = 'TD613_THOMA_V4.1_SHA256SUMS.txt';
  const sumsText = `${sumLines.join('\n')}\n`;
  fs.writeFileSync(path.join(RETURN_DIR, sumsFile), sumsText, 'utf8');
  fs.writeFileSync(path.join(DOCS_DIR, sumsFile), sumsText, 'utf8');

  // 5. Sync all 11 return files to ~/Downloads/ and verify byte-exact match
  const allEleven = [...tenReturnFiles, sumsFile];
  for (const fname of allEleven) {
    const src = path.join(RETURN_DIR, fname);
    const dst = path.join(DOWNLOADS_DIR, fname);
    fs.copyFileSync(src, dst);
    const sHash = sha256Buf(fs.readFileSync(src));
    const dHash = sha256Buf(fs.readFileSync(dst));
    if (sHash !== dHash) throw new Error(`DOWNLOADS_SYNC_HASH_MISMATCH:${fname}`);
  }

  const sumsBuf = Buffer.from(sumsText, 'utf8');
  console.log(JSON.stringify({
    ok: true,
    return_dir: RETURN_DIR,
    downloads_synced: true,
    file_count: allEleven.length,
    leak_count: leakCount + totalZipLeaks,
    allow_partial_os_witnesses: cli.allowPartialOsWitnesses,
    zip_meta: zipMeta,
    sha256sums_bytes: sumsBuf.length,
    sha256sums_sha256: sha256Buf(sumsBuf),
    files: manifestRecords,
  }, null, 2));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).toLowerCase().endsWith('build-thoma-v41-return-package.mjs');
if (isMain) {
  main();
}
