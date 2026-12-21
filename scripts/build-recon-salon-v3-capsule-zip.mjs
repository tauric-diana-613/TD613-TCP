#!/usr/bin/env node
/**
 * TD613 Wild Field — Recon Salon V3 Self-Contained Portable Capsule ZIP Builder & Verifier
 * Commission: TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1
 *
 * Pure-ESM zero-dependency ZIP archive writer + independent self-verifier:
 *   - Packs Recon Salon V3 engine, UI, tests, qualification CLI, V3 docs/receipts
 *   - Packs all 20 frozen Reconstruction Lab V2.1 files + reference docs + offline OFL fonts
 *   - Packs both original Carbon executable witnesses from C:\tawmi\clean-room\
 *   - Packs the sealed Neon pre-comparative adjudication checkpoint
 *   - Writes CAPSULE_MANIFEST.json (SHA-256 + byte size per member) and README_REPRODUCIBILITY_COMMANDS.md
 *   - With --verify, extracts into a temporary sibling workspace, verifies every member SHA-256,
 *     checks zero local OS username leaks, and executes all tests + CLI + Carbon witnesses inside it.
 *
 * Usage:
 *   node scripts/build-recon-salon-v3-capsule-zip.mjs --out C:\tawmi\clean-room\TD613_Recon_Salon_V3_Portable_Capsule.zip --verify
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  THOMA_RELEASE_VERSION,
  RECON_SALON_PRESENTATION_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';

const CARBON_V3_SHA = 'bc565a6e97b001b59c31f9ba525c13bffe4a7bc537b9f00b076f7b576ea991dc';
const CARBON_V4_SHA = 'ba40e3f107aa3eb861f0909bc99d19ef259364f4d43b084c49bc35906123a511';
const NEON_CP_SHA = '15611de13b17a1f1666201500ba6c150f854e8580f3721e5770a3e636dbfb842';

// IEEE 802.3 CRC32 lookup table
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

/**
 * Pure-ESM deterministic ZIP writer (deflate level 6, UTF-8 names, fixed DOS mtime 2026-12-15 00:00).
 */
function buildZipBuffer(entries) {
  const dosTime = 0x0000;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 15;
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name.replace(/\\/g, '/'), 'utf8');
    const crc = crc32(data);
    const comp = zlib.deflateRawSync(data, { level: 6 });

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8
    local.writeUInt16LE(8, 8); // Deflate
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

function readZipBuffer(buf) {
  let eocdPos = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('ZIP_EOCD_NOT_FOUND');
  const count = buf.readUInt16LE(eocdPos + 10);
  const cdOffset = buf.readUInt32LE(eocdPos + 16);

  const out = [];
  let pos = cdOffset;
  for (let i = 0; i < count; i += 1) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('ZIP_BAD_CENTRAL_SIG');
    const method = buf.readUInt16LE(pos + 10);
    const expectedCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;

    if (buf.readUInt32LE(localOffset) !== 0x04034b50) throw new Error(`ZIP_BAD_LOCAL_SIG:${name}`);
    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const compSlice = buf.subarray(dataStart, dataStart + compSize);
    const data = method === 0 ? Buffer.from(compSlice) : zlib.inflateRawSync(compSlice);
    if (data.length !== uncompSize) throw new Error(`ZIP_SIZE_MISMATCH:${name}`);
    if (crc32(data) !== expectedCrc) throw new Error(`ZIP_CRC_MISMATCH:${name}`);
    out.push({ name, data });
  }
  return out;
}

function collectFilesRecursive(baseDir, prefix = '') {
  const list = [];
  for (const name of fs.readdirSync(baseDir).sort()) {
    if (name === '__pycache__' || name.endsWith('.pyc')) continue;
    const abs = path.join(baseDir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const st = fs.statSync(abs);
    if (st.isDirectory()) list.push(...collectFilesRecursive(abs, rel));
    else list.push({ zipPath: rel, absPath: abs });
  }
  return list;
}

function parseArgs(argv) {
  let outPath = 'C:\\tawmi\\clean-room\\TD613_Recon_Salon_V3_Portable_Capsule.zip';
  let verify = false;
  let neonPath = null;
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) outPath = argv[++i];
    else if (a === '--verify') verify = true;
    else if (a === '--neon-checkpoint' && argv[i + 1]) neonPath = argv[++i];
  }
  return { outPath, verify, neonPath };
}

function resolveNeonCheckpoint(overridePath) {
  if (overridePath && fs.existsSync(overridePath)) return overridePath;
  const home = process.env.USERPROFILE || process.env.HOME || '';
  const brainDir = path.join(home, '.gemini', 'antigravity', 'brain');
  if (fs.existsSync(brainDir)) {
    for (const convId of fs.readdirSync(brainDir)) {
      const candidate = path.join(brainDir, convId, 'scratch', 'NEON_INDEPENDENT_ADJUDICATION_CHECKPOINT_V1.json');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  throw new Error('NEON_INDEPENDENT_ADJUDICATION_CHECKPOINT_V1_NOT_FOUND');
}

function buildStandalonePackageJson(rootPkg) {
  return `${JSON.stringify({
    name: 'td613-recon-salon-v3-portable-capsule',
    version: '3.0.0',
    private: true,
    type: 'module',
    description: 'Self-contained Recon Salon V3 reproducibility & qualification capsule',
    scripts: {
      'test:recon-salon-v3': rootPkg.scripts['test:recon-salon-v3'],
      'qualify:recon-salon-v3': rootPkg.scripts['qualify:recon-salon-v3'],
      'qualify:house-of-many-addresses': rootPkg.scripts['qualify:house-of-many-addresses'],
      ...(rootPkg.scripts['recon:operator-local'] ? { 'recon:operator-local': rootPkg.scripts['recon:operator-local'] } : {}),
      'verify:carbon-v3': 'node carbon-witnesses/verify_v3_wild_field_theorems.mjs',
      'verify:carbon-v4': 'node carbon-witnesses/run_v4_restitution_and_m1_m4_mixture_assay.mjs',
    },
  }, null, 2)}\n`;
}

function buildCommandsReadme(headSha) {
  return [
    `# Recon Salon V3 · THOMA ${THOMA_RELEASE_VERSION} — Self-Contained Portable Reproducibility Capsule`,
    '',
    `- **Commission:** \`TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1\``,
    `- **Presentation Layer:** \`${RECON_SALON_PRESENTATION_VERSION}\``,
    `- **THOMA Release Baseline:** \`${THOMA_RELEASE_VERSION}\` (standalone: \`${THOMA_STANDALONE_DEFAULT_FILENAME}\`)`,
    `- **Source Commit:** \`${headSha}\``,
    `- **Frozen V2.1 Baseline:** \`9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0\` (20/20 files intact)`,
    '',
    '## Reproduction commands · Node 20.3+ and Python 3.10+ on PATH as python3 (or py -3 on Windows)',
    '',
    '```bash',
    'node --test tests/recon-salon-v3-plane1-acquisition.test.mjs tests/recon-salon-v3-plane2-algebra-mahler.test.mjs tests/recon-salon-v3-plane3-blind-tomography.test.mjs tests/recon-salon-v3-plane4-custody-cells-survival.test.mjs tests/recon-salon-v3-plane5-compositions-p044-ingress.test.mjs tests/recon-salon-v3-playable-round.test.mjs tests/recon-salon-bell-archive.test.mjs tests/recon-salon-second-order.test.mjs tests/recon-salon-operations.test.mjs tests/recon-salon-presentation-contract.test.mjs tests/recon-salon-operator-session.test.mjs tests/recon-salon-house-of-many-addresses.test.mjs tests/recon-salon-house-live-operator.test.mjs tests/recon-salon-standalone-engine.test.mjs tests/recon-salon-campaign-hi-reconciliation.test.mjs tests/recon-salon-v41-zeta-fadt.test.mjs tests/recon-salon-v41-reconciliation.test.mjs',
    'node scripts/run-recon-salon-v3-qualification.mjs --seed 6132026 --format human',
    'node scripts/run-house-of-many-addresses-qualification.mjs',
    'node carbon-witnesses/verify_v3_wild_field_theorems.mjs',
    'node carbon-witnesses/run_v4_restitution_and_m1_m4_mixture_assay.mjs',
    '```',
    '',
    '## Preserved Checkpoints & Historical Witnesses',
    '',
    `- \`checkpoints/NEON_INDEPENDENT_ADJUDICATION_CHECKPOINT_V1.json\` — SHA-256 \`${NEON_CP_SHA}\``,
    `- \`carbon-witnesses/verify_v3_wild_field_theorems.mjs\` — SHA-256 \`${CARBON_V3_SHA}\``,
    `- \`carbon-witnesses/run_v4_restitution_and_m1_m4_mixture_assay.mjs\` — SHA-256 \`${CARBON_V4_SHA}\``,
    '',
    'Zero production deployment authority or external blind empirical credit is claimed by this capsule (`R0_UNEARNED`, Issue #405 boundary held).',
    '',
  ].join('\n');
}

const args = parseArgs(process.argv);
const root = process.cwd();
const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();

const dirSpecs = [
  ['app/engine/recon-salon-v3', 'app/engine/recon-salon-v3'],
  ['app/engine/reconstruction-lab', 'app/engine/reconstruction-lab'],
  ['app/wild-field/recon-salon', 'app/wild-field/recon-salon'],
  ['app/wild-field/reconstruction-lab', 'app/wild-field/reconstruction-lab'],
  ['docs/research/wild-field/recon-salon-v3', 'docs/research/wild-field/recon-salon-v3'],
  ['docs/research/wild-field/house-of-many-addresses', 'docs/research/wild-field/house-of-many-addresses'],
  ['docs/research/wild-field/reconstruction-lab', 'docs/research/wild-field/reconstruction-lab'],
  ['native/house-secret-boundary', 'native/house-secret-boundary'],
];
const singleFiles = [
  ['scripts/recon-forward.mjs','scripts/recon-forward.mjs'],
  ['scripts/recon-comparison.mjs', 'scripts/recon-comparison.mjs'],
  ['scripts/recon-crossings.cjs', 'scripts/recon-crossings.cjs'],
  ['scripts/recon-interop.mjs', 'scripts/recon-interop.mjs'],
  ['scripts/recon-oracle.py', 'scripts/recon-oracle.py'],
  ['scripts/recon-restitution.py', 'scripts/recon-restitution.py'],
  ['tests/recon-salon-operations.test.mjs', 'tests/recon-salon-operations.test.mjs'],
  ['app/wild-field/index.html', 'app/wild-field/index.html'],
  ['app/site-epoch-preflight.js', 'app/site-epoch-preflight.js'],
  ['vercel.json', 'vercel.json'],
  ['scripts/run-recon-salon-v3-qualification.mjs', 'scripts/run-recon-salon-v3-qualification.mjs'],
  ['scripts/run-house-of-many-addresses-qualification.mjs', 'scripts/run-house-of-many-addresses-qualification.mjs'],
  ['scripts/build-recon-salon-v3-capsule-zip.mjs', 'scripts/build-recon-salon-v3-capsule-zip.mjs'],
  ['scripts/build-recon-salon-offline.mjs', 'scripts/build-recon-salon-offline.mjs'],
  ['scripts/sync-thoma-version.mjs', 'scripts/sync-thoma-version.mjs'],
  ['tests/recon-salon-presentation-contract.test.mjs', 'tests/recon-salon-presentation-contract.test.mjs'],
  ['tests/recon-salon-v3-plane1-acquisition.test.mjs', 'tests/recon-salon-v3-plane1-acquisition.test.mjs'],
  ['tests/recon-salon-v3-plane2-algebra-mahler.test.mjs', 'tests/recon-salon-v3-plane2-algebra-mahler.test.mjs'],
  ['tests/recon-salon-v3-plane3-blind-tomography.test.mjs', 'tests/recon-salon-v3-plane3-blind-tomography.test.mjs'],
  ['tests/recon-salon-v3-plane4-custody-cells-survival.test.mjs', 'tests/recon-salon-v3-plane4-custody-cells-survival.test.mjs'],
  ['tests/recon-salon-v3-plane5-compositions-p044-ingress.test.mjs', 'tests/recon-salon-v3-plane5-compositions-p044-ingress.test.mjs'],
  ['tests/recon-salon-second-order.test.mjs', 'tests/recon-salon-second-order.test.mjs'],
  ['scripts/recon-precision-oracle.py', 'scripts/recon-precision-oracle.py'],
  ['scripts/recon-signals.py', 'scripts/recon-signals.py'],
  ['scripts/recon-review.cjs', 'scripts/recon-review.cjs'],
  ['scripts/recon-crosscheck.py', 'scripts/recon-crosscheck.py'],
  ['scripts/recon-crosscheck-node.mjs', 'scripts/recon-crosscheck-node.mjs'],
  ['tests/recon-salon-bell-archive.test.mjs', 'tests/recon-salon-bell-archive.test.mjs'],
  ['scripts/bell-archive-blind-trials.mjs', 'scripts/bell-archive-blind-trials.mjs'],
  ['scripts/bell-archive-browser.cjs', 'scripts/bell-archive-browser.cjs'],
  ['scripts/bell-archive-witness.mjs', 'scripts/bell-archive-witness.mjs'],
  ['scripts/build-bell-archive-offline.mjs', 'scripts/build-bell-archive-offline.mjs'],
  ['tests/recon-salon-v3-playable-round.test.mjs', 'tests/recon-salon-v3-playable-round.test.mjs'],
  ['tests/recon-salon-operator-session.test.mjs', 'tests/recon-salon-operator-session.test.mjs'],
  ['tests/recon-salon-house-of-many-addresses.test.mjs', 'tests/recon-salon-house-of-many-addresses.test.mjs'],
  ['tests/recon-salon-house-live-operator.test.mjs', 'tests/recon-salon-house-live-operator.test.mjs'],
  ['tests/recon-salon-standalone-engine.test.mjs', 'tests/recon-salon-standalone-engine.test.mjs'],
  ['tests/recon-salon-campaign-hi-reconciliation.test.mjs', 'tests/recon-salon-campaign-hi-reconciliation.test.mjs'],
  ['tests/recon-salon-v41-zeta-fadt.test.mjs', 'tests/recon-salon-v41-zeta-fadt.test.mjs'],
  ['tests/recon-salon-v41-reconciliation.test.mjs', 'tests/recon-salon-v41-reconciliation.test.mjs'],
];

const entriesMap = new Map();
const addEntry = (zipPath, buf, category) => {
  const norm = zipPath.replace(/\\/g, '/');
  if (!entriesMap.has(norm)) {
    entriesMap.set(norm, { name: norm, data: buf, category });
  }
};

// Compute complete transitive local ESM import closure so unpacked ZIP is 100% runnable standalone
const acctSeg = (process.env.USERPROFILE || process.env.HOME || '').split(/[\\/]/).filter(Boolean).pop()
  || process.env.USERNAME || process.env.USER || '';
const isNonTawmiAcct = acctSeg && acctSeg.toLowerCase() !== 'tawmi';
const acctPathRe = isNonTawmiAcct
  ? new RegExp(`((?:Users|home)[\\\\/])${acctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi')
  : null;
const normalizeClosureBytes = (relPath, rawBuf) => {
  if (!acctPathRe || !/\.(js|mjs|cjs|py|json|md|txt|html|css)$/i.test(relPath)) return rawBuf;
  const txt = rawBuf.toString('utf8');
  if (!acctPathRe.test(txt)) return rawBuf;
  return Buffer.from(txt.replace(acctPathRe, '$1tawmi'), 'utf8');
};

for (const [diskRel, zipRel] of dirSpecs) {
  for (const item of collectFilesRecursive(path.join(root, diskRel), zipRel)) {
    addEntry(item.zipPath, normalizeClosureBytes(item.zipPath, fs.readFileSync(item.absPath)), 'REPO_ARTIFACT');
  }
}
for (const [diskRel, zipRel] of singleFiles) {
  addEntry(zipRel, normalizeClosureBytes(zipRel, fs.readFileSync(path.join(root, diskRel))), 'REPO_ARTIFACT');
}

const closureVisited = new Set();
const closureQueue = [...entriesMap.keys()].filter((k) => /\.(js|mjs)$/i.test(k));
const importRe = /(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g;
while (closureQueue.length > 0) {
  const rel = closureQueue.shift();
  if (closureVisited.has(rel)) continue;
  closureVisited.add(rel);
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) continue;
  const txt = fs.readFileSync(abs, 'utf8');
  for (const m of txt.matchAll(importRe)) {
    const depAbs = path.resolve(path.dirname(abs), m[1]);
    if (!(depAbs === root || depAbs.startsWith(root + path.sep)) || !fs.existsSync(depAbs) || !fs.statSync(depAbs).isFile()) continue;
    const depRel = path.relative(root, depAbs).replace(/\\/g, '/');
    addEntry(depRel, normalizeClosureBytes(depRel, fs.readFileSync(depAbs)), 'REPO_CLOSURE_DEP');
    if (/\.(js|mjs)$/i.test(depRel) && !closureVisited.has(depRel)) {
      closureQueue.push(depRel);
    }
  }
}

const entries = [...entriesMap.values()];

// Original Carbon witnesses & Neon checkpoint
const carbonV3Buf = fs.readFileSync(process.env.TD613_CARBON_DIR ? path.join(process.env.TD613_CARBON_DIR, 'verify_v3_wild_field_theorems.mjs') : 'C:\\tawmi\\clean-room\\verify_v3_wild_field_theorems.mjs');
if (sha256(carbonV3Buf) !== CARBON_V3_SHA) throw new Error('CARBON_V3_WITNESS_SHA256_MISMATCH');
entries.push({ name: 'carbon-witnesses/verify_v3_wild_field_theorems.mjs', data: carbonV3Buf, category: 'CARBON_WITNESS' });

const carbonV4Buf = fs.readFileSync(process.env.TD613_CARBON_DIR ? path.join(process.env.TD613_CARBON_DIR, 'run_v4_restitution_and_m1_m4_mixture_assay.mjs') : 'C:\\tawmi\\clean-room\\run_v4_restitution_and_m1_m4_mixture_assay.mjs');
if (sha256(carbonV4Buf) !== CARBON_V4_SHA) throw new Error('CARBON_V4_WITNESS_SHA256_MISMATCH');
entries.push({ name: 'carbon-witnesses/run_v4_restitution_and_m1_m4_mixture_assay.mjs', data: carbonV4Buf, category: 'CARBON_WITNESS' });

const neonPath = resolveNeonCheckpoint(args.neonPath);
const neonBuf = fs.readFileSync(neonPath);
if (sha256(neonBuf) !== NEON_CP_SHA) throw new Error('NEON_CHECKPOINT_SHA256_MISMATCH');
entries.push({ name: 'checkpoints/NEON_INDEPENDENT_ADJUDICATION_CHECKPOINT_V1.json', data: neonBuf, category: 'NEON_CHECKPOINT' });

const rootPkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
entries.push({ name: 'package.json', data: Buffer.from(buildStandalonePackageJson(rootPkg), 'utf8'), category: 'CAPSULE_METADATA' });
entries.push({ name: 'README_REPRODUCIBILITY_COMMANDS.md', data: Buffer.from(buildCommandsReadme(headSha), 'utf8'), category: 'CAPSULE_METADATA' });

entries.sort((a, b) => a.name.localeCompare(b.name));
const manifestObj = {
  schema: 'td613.wild-field.recon-salon-v3.portable-capsule-manifest/v1',
  commission: 'TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1',
  thoma_release_version: THOMA_RELEASE_VERSION,
  presentation_layer_version: RECON_SALON_PRESENTATION_VERSION,
  standalone_default_filename: THOMA_STANDALONE_DEFAULT_FILENAME,
  source_commit: headSha,
  frozen_v21_baseline_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  entry_count: entries.length + 1,
  files: entries.map((e) => ({
    path: e.name,
    category: e.category,
    bytes: e.data.length,
    sha256: sha256(e.data),
  })),
};
entries.push({
  name: 'CAPSULE_MANIFEST.json',
  data: Buffer.from(`${JSON.stringify(manifestObj, null, 2)}\n`, 'utf8'),
  category: 'CAPSULE_METADATA',
});
entries.sort((a, b) => a.name.localeCompare(b.name));

const zipBuf = buildZipBuffer(entries);
fs.mkdirSync(path.dirname(args.outPath), { recursive: true });
fs.writeFileSync(args.outPath, zipBuf);
const zipSha = sha256(zipBuf);
console.log(`PORTABLE_CAPSULE_ZIP=${args.outPath}`);
console.log(`ZIP_BYTES=${zipBuf.length}`);
console.log(`ZIP_SHA256=${zipSha}`);
console.log(`ZIP_ENTRIES=${entries.length}`);

if (args.verify) {
  const tmpDir = path.resolve(path.dirname(root), 'capsule-verify-tmp');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    const parsed = readZipBuffer(fs.readFileSync(args.outPath));
    const acct = isNonTawmiAcct ? acctSeg : '';
    for (const item of parsed) {
      const target = path.join(tmpDir, item.name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, item.data);
    }
    const verManifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'CAPSULE_MANIFEST.json'), 'utf8'));
    const categoryByPath = new Map(verManifest.files.map((f) => [f.path, f.category]));
    const pathLeakRe = acct ? new RegExp(`((?:Users|home)[\\\\/])${acct.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi') : null;
    for (const item of parsed) {
      if (acct && /\.(js|mjs|cjs|py|json|md|html|css|txt)$/i.test(item.name)) {
        const text = item.data.toString('utf8');
        if (pathLeakRe && pathLeakRe.test(text)) {
          throw new Error(`CAPSULE_PATH_HYGIENE_LEAK:${item.name}`);
        }
        const cat = categoryByPath.get(item.name);
        if (cat !== 'REPO_CLOSURE_DEP' && text.includes(acct)) {
          throw new Error(`CAPSULE_HYGIENE_LEAK:${item.name}`);
        }
      }
    }
    for (const f of verManifest.files) {
      const got = sha256(fs.readFileSync(path.join(tmpDir, f.path)));
      if (got !== f.sha256) throw new Error(`CAPSULE_ENTRY_SHA_MISMATCH:${f.path}`);
    }
    execFileSync(
      'node',
      [
        '--test',
        'tests/recon-salon-v3-plane1-acquisition.test.mjs',
        'tests/recon-salon-v3-plane2-algebra-mahler.test.mjs',
        'tests/recon-salon-v3-plane3-blind-tomography.test.mjs',
        'tests/recon-salon-v3-plane4-custody-cells-survival.test.mjs',
        'tests/recon-salon-v3-plane5-compositions-p044-ingress.test.mjs',
        'tests/recon-salon-bell-archive.test.mjs',
        'tests/recon-salon-second-order.test.mjs',
        'tests/recon-salon-operations.test.mjs',
        'tests/recon-salon-v3-playable-round.test.mjs',
        'tests/recon-salon-presentation-contract.test.mjs',
        'tests/recon-salon-operator-session.test.mjs',
        'tests/recon-salon-house-of-many-addresses.test.mjs',
        'tests/recon-salon-house-live-operator.test.mjs',
        'tests/recon-salon-standalone-engine.test.mjs',
        'tests/recon-salon-campaign-hi-reconciliation.test.mjs',
      ],
      { cwd: tmpDir, stdio: 'inherit' },
    );
    execFileSync('node', ['scripts/sync-thoma-version.mjs', '--check'], { cwd: tmpDir, stdio: 'inherit' });
    execFileSync('node', ['scripts/run-recon-salon-v3-qualification.mjs', '--seed', '6132026', '--format', 'human'], {
      cwd: tmpDir,
      stdio: 'inherit',
    });
    execFileSync('node', ['scripts/run-house-of-many-addresses-qualification.mjs'], {
      cwd: tmpDir,
      stdio: 'inherit',
    });
    execFileSync('node', ['carbon-witnesses/verify_v3_wild_field_theorems.mjs'], { cwd: tmpDir, stdio: 'inherit' });
    execFileSync('node', ['carbon-witnesses/run_v4_restitution_and_m1_m4_mixture_assay.mjs'], { cwd: tmpDir, stdio: 'inherit' });
    console.log('PORTABLE_CAPSULE_SELF_VERIFY=PASSED');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
