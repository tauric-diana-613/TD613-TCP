#!/usr/bin/env node
/**
 * TD613 Wild Field · Recon Salon · THOMA Automated Version Propagator & Drift Gate
 *
 * Single Source of Truth: app/engine/recon-salon-v3/thoma-version.js
 *
 * Usage:
 *   node scripts/sync-thoma-version.mjs                 # Propagate current version across stack + regenerate manifests/receipts
 *   node scripts/sync-thoma-version.mjs --set 4.1       # Bump THOMA version to V4.1 and propagate across entire stack
 *   node scripts/sync-thoma-version.mjs --check         # Fail-closed read-only verification of zero version drift across stack
 *   node scripts/sync-thoma-version.mjs --skip-qualify  # Sync static surfaces + native manifest without re-running full receipt suites
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const skipQualify = args.includes('--skip-qualify');
const setIdx = args.indexOf('--set');
const requestedSet = setIdx !== -1 ? args[setIdx + 1] : null;

if (setIdx !== -1) {
  if (!requestedSet || !/^\d+\.\d+$/.test(requestedSet)) {
    console.error('THOMA_VERSION_INVALID_SET: expected --set <major>.<minor> (e.g. --set 4.0 or --set 4.1)');
    process.exit(1);
  }
  if (checkOnly) {
    console.error('THOMA_VERSION_CONFLICT: --set and --check are mutually exclusive');
    process.exit(1);
  }
}

const versionFilePath = path.join(root, 'app', 'engine', 'recon-salon-v3', 'thoma-version.js');

if (requestedSet) {
  const [majStr, minStr] = requestedSet.split('.');
  let src = fs.readFileSync(versionFilePath, 'utf8');
  src = src
    .replace(/export const THOMA_VERSION_MAJOR = \d+;/, `export const THOMA_VERSION_MAJOR = ${Number(majStr)};`)
    .replace(/export const THOMA_VERSION_MINOR = \d+;/, `export const THOMA_VERSION_MINOR = ${Number(minStr)};`);
  fs.writeFileSync(versionFilePath, src, 'utf8');
}

const ver = await import(`${pathToFileURL(versionFilePath).href}?t=${Date.now()}`);
const {
  THOMA_RELEASE_VERSION,
  THOMA_VERSION_SLUG,
  RECON_SALON_PRESENTATION_VERSION,
  THOMA_STANDALONE_ENGINE_SCHEMA,
  THOMA_STANDALONE_DEFAULT_FILENAME,
  THOMA_BOUNDARY_VERSION,
  THOMA_OPERATOR_SESSION_MODE,
  THOMA_HANDGUIDE_FILENAME,
  THOMA_KERNEL_QUALIFICATION_FILENAME,
} = ver;

const drifts = [];
const updatedFiles = [];

function syncTextFile(relPath, transformFn, checkPredicates = []) {
  const absPath = path.join(root, relPath);
  if (!fs.existsSync(absPath)) {
    drifts.push(`${relPath}: MISSING_FILE`);
    return;
  }
  const before = fs.readFileSync(absPath, 'utf8');
  const after = transformFn(before);
  if (checkOnly) {
    if (before !== after) {
      drifts.push(`${relPath}: VERSION_DRIFT_DETECTED`);
    }
    for (const [label, ok] of checkPredicates.map(([lbl, fn]) => [lbl, fn(before)])) {
      if (!ok) drifts.push(`${relPath}: ${label}`);
    }
  } else {
    if (before !== after) {
      fs.writeFileSync(absPath, after, 'utf8');
      updatedFiles.push(relPath);
    }
    for (const [label, ok] of checkPredicates.map(([lbl, fn]) => [lbl, fn(after)])) {
      if (!ok) drifts.push(`${relPath}: ${label}`);
    }
  }
}

function syncVersionedDocFilename(dirRel, pattern, targetFilename) {
  const dirAbs = path.join(root, dirRel);
  if (!fs.existsSync(dirAbs)) {
    drifts.push(`${dirRel}: MISSING_DIR`);
    return;
  }
  const targetAbs = path.join(dirAbs, targetFilename);
  const matches = fs.readdirSync(dirAbs).filter((f) => pattern.test(f));
  if (!fs.existsSync(targetAbs)) {
    if (checkOnly) {
      drifts.push(`${dirRel}/${targetFilename}: MISSING_ACTIVE_VERSIONED_DOC (found: ${matches.join(', ') || 'none'})`);
      return;
    }
    if (matches.length === 1) {
      fs.renameSync(path.join(dirAbs, matches[0]), targetAbs);
      updatedFiles.push(`${dirRel}/${matches[0]} -> ${dirRel}/${targetFilename}`);
    }
  }
}

// 1. HTML & CSS Presentation surfaces
syncTextFile(
  'app/wild-field/recon-salon/index.html',
  (txt) => {
    let out = txt.replace(
      /(<meta\s+name="td613-recon-salon-presentation"\s+content=")[^"]+(")/,
      `$1${RECON_SALON_PRESENTATION_VERSION}$2`,
    );
    if (/<meta\s+name="td613-thoma-release"\s+content="/.test(out)) {
      out = out.replace(
        /(<meta\s+name="td613-thoma-release"\s+content=")[^"]+(")/,
        `$1${THOMA_RELEASE_VERSION}$2`,
      );
    } else {
      out = out.replace(
        /(<meta\s+name="td613-recon-salon-presentation"\s+content="[^"]+">)/,
        `$1\n  <meta name="td613-thoma-release" content="${THOMA_RELEASE_VERSION}">`,
      );
    }
    return out;
  },
  [
    ['EXPECTED_PRESENTATION_META', (t) => t.includes(`content="${RECON_SALON_PRESENTATION_VERSION}"`)],
    ['EXPECTED_THOMA_RELEASE_META', (t) => t.includes(`content="${THOMA_RELEASE_VERSION}"`)],
  ],
);

syncTextFile(
  'app/wild-field/recon-salon/observatory.css',
  (txt) => txt.replace(
    /\/\* Unified Live Operator Cryptographic Workbench \([^)]*\) \*\//,
    `/* Unified Live Operator Cryptographic Workbench (THOMA ${THOMA_RELEASE_VERSION}) */`,
  ),
  [['EXPECTED_CSS_WORKBENCH_HEADER', (t) => t.includes(`(THOMA ${THOMA_RELEASE_VERSION})`)]],
);

// 2. Native Isolated Secret Boundary (zero external imports preserved; synced via tagged markers)
syncTextFile(
  'native/house-secret-boundary/daemon.mjs',
  (txt) => txt
    .replace(
      /export const BOUNDARY_VERSION = '[^']+';\s*\/\/\s*@thoma-sync:BOUNDARY_VERSION/,
      `export const BOUNDARY_VERSION = '${THOMA_BOUNDARY_VERSION}'; // @thoma-sync:BOUNDARY_VERSION`,
    )
    .replace(
      /export const OPERATOR_LIVE_SESSION_MODE = '[^']+';\s*\/\/\s*@thoma-sync:OPERATOR_LIVE_SESSION_MODE/,
      `export const OPERATOR_LIVE_SESSION_MODE = '${THOMA_OPERATOR_SESSION_MODE}'; // @thoma-sync:OPERATOR_LIVE_SESSION_MODE`,
    ),
  [
    ['EXPECTED_DAEMON_BOUNDARY_VERSION', (t) => t.includes(`BOUNDARY_VERSION = '${THOMA_BOUNDARY_VERSION}'`)],
    ['EXPECTED_DAEMON_SESSION_MODE', (t) => t.includes(`OPERATOR_LIVE_SESSION_MODE = '${THOMA_OPERATOR_SESSION_MODE}'`)],
  ],
);

syncTextFile(
  'native/house-secret-boundary/operator-localhost-bridge.mjs',
  (txt) => txt
    .replace(
      /export const LOCAL_BRIDGE_SCHEMA_REVISION = '[^']+';\s*\/\/\s*@thoma-sync:VERSION_SLUG/,
      `export const LOCAL_BRIDGE_SCHEMA_REVISION = '${THOMA_VERSION_SLUG}'; // @thoma-sync:VERSION_SLUG`,
    )
    .replace(
      /export const LOCAL_BRIDGE_THOMA_RELEASE = '[^']+';\s*\/\/\s*@thoma-sync:RELEASE_VERSION/,
      `export const LOCAL_BRIDGE_THOMA_RELEASE = '${THOMA_RELEASE_VERSION}'; // @thoma-sync:RELEASE_VERSION`,
    ),
  [
    ['EXPECTED_BRIDGE_SCHEMA_REVISION', (t) => t.includes(`LOCAL_BRIDGE_SCHEMA_REVISION = '${THOMA_VERSION_SLUG}'`)],
    ['EXPECTED_BRIDGE_THOMA_RELEASE', (t) => t.includes(`LOCAL_BRIDGE_THOMA_RELEASE = '${THOMA_RELEASE_VERSION}'`)],
  ],
);

syncTextFile(
  'native/house-secret-boundary/local-host-template.py',
  (txt) => txt
    .replace(
      /TD613 Recon Salon — Companion Localhost Cryptographic Host \(V\d+\.\d+\)/,
      `TD613 Recon Salon — Companion Localhost Cryptographic Host (${THOMA_RELEASE_VERSION})`,
    )
    .replace(
      /Serves (?:TD613_)?(?:THOMA_V[\d.]+_Standalone|Recon_Salon_Standalone_(?:Local_)?V[\d.]+(?:_Reconciled)?)\.html on 127\.0\.0\.1/,
      `Serves ${THOMA_STANDALONE_DEFAULT_FILENAME} on 127.0.0.1`,
    )
    .replace(
      /THOMA_RELEASE_VERSION = "[^"]+"\s*#\s*@thoma-sync:RELEASE_VERSION/,
      `THOMA_RELEASE_VERSION = "${THOMA_RELEASE_VERSION}"  # @thoma-sync:RELEASE_VERSION`,
    )
    .replace(
      /DEFAULT_STANDALONE_HTML = "[^"]+"\s*#\s*@thoma-sync:STANDALONE_DEFAULT_FILENAME/,
      `DEFAULT_STANDALONE_HTML = "${THOMA_STANDALONE_DEFAULT_FILENAME}"  # @thoma-sync:STANDALONE_DEFAULT_FILENAME`,
    ),
  [
    ['EXPECTED_PY_RELEASE_VERSION', (t) => t.includes(`THOMA_RELEASE_VERSION = "${THOMA_RELEASE_VERSION}"`)],
    ['EXPECTED_PY_DEFAULT_HTML', (t) => t.includes(`DEFAULT_STANDALONE_HTML = "${THOMA_STANDALONE_DEFAULT_FILENAME}"`)],
  ],
);

// 3. Verify browser JS consumers import single-source authority rather than hardcoding stale standalone filenames/schemas
syncTextFile(
  'app/wild-field/recon-salon/standalone/standalone-engine.js',
  (txt) => txt,
  [
    ['IMPORTS_THOMA_STANDALONE_ENGINE_SCHEMA', (t) => t.includes('THOMA_STANDALONE_ENGINE_SCHEMA')],
    ['NO_HARDCODED_STANDALONE_SCHEMA', (t) => !/'td613\.hma\.standalone-engine\/v\d+\.\d+'/.test(t)],
  ],
);
syncTextFile(
  'app/wild-field/recon-salon/live-operator-workbench.js',
  (txt) => txt,
  [
    ['IMPORTS_THOMA_RELEASE_AND_FILENAME', (t) => t.includes('THOMA_RELEASE_VERSION') && t.includes('THOMA_STANDALONE_DEFAULT_FILENAME')],
    ['NO_HARDCODED_STALE_HTML_FILENAME', (t) => !/(?:TD613_)?(?:THOMA_V\d+\.\d+_Standalone|Recon_Salon_Standalone_(?:Local_)?V\d+(?:\.\d+)?(?:_Reconciled)?)\.html/.test(t)],
  ],
);
syncTextFile(
  'app/wild-field/recon-salon/observatory-app.js',
  (txt) => txt,
  [['IMPORTS_THOMA_RELEASE_VERSION', (t) => t.includes('THOMA_RELEASE_VERSION')]],
);

// 4. Verify recon-ir.js re-exports match thoma-version.js exactly
const reconIr = await import(`${pathToFileURL(path.join(root, 'app', 'engine', 'recon-salon-v3', 'recon-ir.js')).href}?t=${Date.now()}`);
if (
  reconIr.THOMA_RELEASE_VERSION !== THOMA_RELEASE_VERSION
  || reconIr.RECON_SALON_PRESENTATION_VERSION !== RECON_SALON_PRESENTATION_VERSION
  || reconIr.THOMA_STANDALONE_DEFAULT_FILENAME !== THOMA_STANDALONE_DEFAULT_FILENAME
  || reconIr.THOMA_STANDALONE_ENGINE_SCHEMA !== THOMA_STANDALONE_ENGINE_SCHEMA
) {
  drifts.push('app/engine/recon-salon-v3/recon-ir.js: REEXPORT_MISMATCH');
}

// 5. Native release-manifest.json regeneration & verification (fresh subprocess avoids ESM cache staleness after --set)
const manifestPath = path.join(root, 'native', 'house-secret-boundary', 'release-manifest.json');
if (!checkOnly) {
  execFileSync(
    process.execPath,
    [
      '-e',
      `import fs from 'node:fs'; import { buildReleaseManifest } from './native/house-secret-boundary/manifest.mjs'; const m = buildReleaseManifest(); fs.writeFileSync('./native/house-secret-boundary/release-manifest.json', JSON.stringify(m, null, 2) + '\\n', 'utf8');`,
    ],
    { cwd: root, stdio: 'pipe' },
  );
  updatedFiles.push('native/house-secret-boundary/release-manifest.json');
}
const manifestVerifyRaw = execFileSync(
  process.execPath,
  [
    '-e',
    `import fs from 'node:fs'; import { verifyReleaseManifest } from './native/house-secret-boundary/manifest.mjs'; const v = verifyReleaseManifest(); const m = JSON.parse(fs.readFileSync('./native/house-secret-boundary/release-manifest.json', 'utf8')); console.log(JSON.stringify({ verified: v.verified, mismatches: v.mismatches, manifest_sha256: v.manifest_sha256, boundary_version: m.boundary_version }));`,
  ],
  { cwd: root, encoding: 'utf8' },
).trim();
const manifestVer = JSON.parse(manifestVerifyRaw);
if (!manifestVer.verified || manifestVer.boundary_version !== THOMA_BOUNDARY_VERSION) {
  drifts.push(`native/house-secret-boundary/release-manifest.json: MANIFEST_DRIFT (verified=${manifestVer.verified}, boundary_version=${manifestVer.boundary_version}, expected=${THOMA_BOUNDARY_VERSION}, mismatches=${JSON.stringify(manifestVer.mismatches || [])})`);
}

// 6. Active documentation filename & cross-link synchronization
const hmaDocsRel = 'docs/research/wild-field/house-of-many-addresses';
syncVersionedDocFilename(
  hmaDocsRel,
  /^(?:CHALLENGE_4_HANDGUIDE_V\d+_\d+|(?:TD613_)?THOMA_V[\d.]+_TD613_December_Entrant_Challenge_4_Hand?guide_to_Success|TD613 December Entrant Challenge No\. 4's Handguide to Success)\.md$/,
  THOMA_HANDGUIDE_FILENAME,
);
syncVersionedDocFilename(
  hmaDocsRel,
  /^(?:THOMA_V\d+_\d+_UNIFIED_MATHEMATICAL_AND_RESEARCH_KERNEL_QUALIFICATION|(?:TD613_)?THOMA_V[\d.]+_Unified_Mathematical_and_Research_Kernel_Qualification)\.md$/,
  THOMA_KERNEL_QUALIFICATION_FILENAME,
);

const syncDocLinksAndTokens = (txt) => txt
  .split(/\r?\n/)
  .map((line) => {
    if (/^\*\*Supersedes\b/.test(line.trim())) return line;
    return line
      .replace(/(?:CHALLENGE_4_HANDGUIDE_V[4-9]\d*_\d+|Challenge_4_Handguide_V[4-9]\d*_Reconciled|(?:TD613_)?THOMA_V[\d.]+_TD613_December_Entrant_Challenge_4_Hand?guide_to_Success)\.md/g, THOMA_HANDGUIDE_FILENAME)
      .replace(/(?:THOMA_V[4-9]\d*_\d+_UNIFIED_MATHEMATICAL_AND_RESEARCH_KERNEL_QUALIFICATION|(?:TD613_)?THOMA_V[\d.]+_Unified_Mathematical_and_Research_Kernel_Qualification)\.md/g, THOMA_KERNEL_QUALIFICATION_FILENAME)
      .replace(/(?:TD613_)?(?:THOMA_V[\d.]+_Standalone|Recon_Salon_Standalone_(?:Local_)?V[4-9][\d.]*(?:_Reconciled)?)\.html/g, THOMA_STANDALONE_DEFAULT_FILENAME)
      .replace(/recon-salon-observatory\/v\d+\.\d+/g, RECON_SALON_PRESENTATION_VERSION)
      .replace(/OPERATOR_LIVE_V[4-9](?:\.\d+|\d*)/g, THOMA_OPERATOR_SESSION_MODE)
      .replace(/(\*\*Active THOMA Baseline:\*\*\s*`)V\d+\.\d+(`)/g, `$1${THOMA_RELEASE_VERSION}$2`)
      .replace(/(\bTHOMA )V\d+\.\d+( Reconciled Operator Guide| — Unified Mathematical| Unified| Reconciled Reference| presentation)/g, `$1${THOMA_RELEASE_VERSION}$2`)
      .replace(/(\(THOMA )V\d+\.\d+(\))/g, `$1${THOMA_RELEASE_VERSION}$2`)
      .replace(/(\*\*THOMA )V\d+\.\d+(\*\*)/g, `$1${THOMA_RELEASE_VERSION}$2`);
  })
  .join('\n');

for (const docRel of [
  `${hmaDocsRel}/${THOMA_HANDGUIDE_FILENAME}`,
  `${hmaDocsRel}/${THOMA_KERNEL_QUALIFICATION_FILENAME}`,
  `${hmaDocsRel}/OPERATOR_LOCAL_CALCULATOR_GUIDE_V3.md`,
  `${hmaDocsRel}/OPERATOR_LAUNCH_AND_CUSTODY_GUIDE.md`,
  `${hmaDocsRel}/OPERATOR_LOCAL_APPROVAL_CHAIN_V3.md`,
  `${hmaDocsRel}/V1_V2_COMMISSION_RECONCILIATION.md`,
  'docs/research/wild-field/recon-salon-v3/RECON_SALON_OPERATOR_GUIDE.md',
  'docs/research/wild-field/recon-salon-v3/REPRODUCIBILITY_CAPSULE_V3.md',
]) {
  syncTextFile(docRel, syncDocLinksAndTokens, [
    ['NO_STALE_STANDALONE_FILENAME', (t) => !/(?:TD613_)?THOMA_V[\d.]+_Standalone\.html|Recon_Salon_Standalone_V4\d_Reconciled\.html/.test(t) || t.includes(THOMA_STANDALONE_DEFAULT_FILENAME)],
    ['NO_STALE_PRESENTATION_TAG', (t) => !t.includes('recon-salon-observatory/v') || t.includes(RECON_SALON_PRESENTATION_VERSION)],
  ]);
}

// 7. Regenerate or verify qualification receipts & preview-provenance.json
if (!checkOnly && !skipQualify) {
  execFileSync('node', ['scripts/run-recon-salon-v3-qualification.mjs', '--seed', '6132026', '--write-receipt'], {
    cwd: root,
    stdio: 'inherit',
  });
  execFileSync('node', ['scripts/run-house-of-many-addresses-qualification.mjs', '--write-receipt'], {
    cwd: root,
    stdio: 'inherit',
  });
}

const provPath = path.join(root, 'app', 'wild-field', 'recon-salon', 'preview-provenance.json');
const provManifestPath = path.join(root, 'docs', 'research', 'wild-field', 'recon-salon-v3', 'PROVENANCE_MANIFEST_V3.json');
const v3ReceiptPath = path.join(root, 'docs', 'research', 'wild-field', 'recon-salon-v3', 'QUALIFICATION_RECEIPT_V3.json');
const hmaReceiptPath = path.join(root, 'docs', 'research', 'wild-field', 'house-of-many-addresses', 'QUALIFICATION_RECEIPT_HMA_V2.json');

if (!skipQualify) {
  for (const [label, absPath] of [
    ['preview-provenance.json', provPath],
    ['PROVENANCE_MANIFEST_V3.json', provManifestPath],
    ['QUALIFICATION_RECEIPT_V3.json', v3ReceiptPath],
    ['QUALIFICATION_RECEIPT_HMA_V2.json', hmaReceiptPath],
  ]) {
    if (!fs.existsSync(absPath)) {
      drifts.push(`${label}: MISSING_RECEIPT`);
      continue;
    }
    const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    if (parsed.thoma_release_version !== THOMA_RELEASE_VERSION) {
      drifts.push(`${label}: thoma_release_version=${parsed.thoma_release_version} != ${THOMA_RELEASE_VERSION}`);
    }
    if (parsed.presentation_layer_version !== RECON_SALON_PRESENTATION_VERSION) {
      drifts.push(`${label}: presentation_layer_version=${parsed.presentation_layer_version} != ${RECON_SALON_PRESENTATION_VERSION}`);
    }
    if (label === 'preview-provenance.json') {
      const hasVersionMod = (parsed.files || []).some((f) => f.repo_path === 'app/engine/recon-salon-v3/thoma-version.js');
      if (!hasVersionMod) drifts.push('preview-provenance.json: MISSING_THOMA_VERSION_JS_ENTRY');
      const badPres = (parsed.files || []).filter(
        (f) => f.classification === 'PRESENTATION_OVERLAY_ONLY' && f.presentation_version !== RECON_SALON_PRESENTATION_VERSION,
      );
      if (badPres.length > 0) {
        drifts.push(`preview-provenance.json: ${badPres.length} presentation entries drifted from ${RECON_SALON_PRESENTATION_VERSION}`);
      }
    }
  }
}

if (drifts.length > 0) {
  console.error(`THOMA_VERSION_SYNC_${checkOnly ? 'CHECK_FAILED' : 'INCOMPLETE'} (${THOMA_RELEASE_VERSION}):`);
  for (const d of drifts) console.error(`  - ${d}`);
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  mode: checkOnly ? 'CHECK' : 'SYNC',
  thoma_release_version: THOMA_RELEASE_VERSION,
  presentation_layer_version: RECON_SALON_PRESENTATION_VERSION,
  standalone_default_filename: THOMA_STANDALONE_DEFAULT_FILENAME,
  boundary_version: THOMA_BOUNDARY_VERSION,
  operator_session_mode: THOMA_OPERATOR_SESSION_MODE,
  handguide_filename: THOMA_HANDGUIDE_FILENAME,
  kernel_qualification_filename: THOMA_KERNEL_QUALIFICATION_FILENAME,
  manifest_sha256: manifestVer.manifest_sha256,
  updated_files: updatedFiles,
}, null, 2));
