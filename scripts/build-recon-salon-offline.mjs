#!/usr/bin/env node
// Produce a genuinely self-contained standalone offline HTML bundle of the complete
// Recon Salon Observatory (135+ ESM modules, OFL fonts, verified frozen participant
// materials, and preview-provenance.json) with zero external file dependencies
// and zero mutations to frozen 9d88e3c4 apparatus files.
import crypto from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, posix } from 'node:path';
import {
  RECON_SALON_PRESENTATION_VERSION,
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';

const SALON_DIR = 'app/wild-field/recon-salon';
const FROZEN_DOCS_DIR = 'docs/research/wild-field/reconstruction-lab';
const MATERIAL_NAMES = [
  'SALON_PARTICIPANT_SOP_V2_1.md',
  'EVIDENCE_CAPSULE_V2_1.md',
  'ADR_REGISTER_V2_1.md',
  'RECONCILED_DEFECT_REGISTER_V2_1.json',
];

const norm = (p) => p.replaceAll('\\', '/');
const readText = (p) => readFileSync(p, 'utf8');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const dataUri = (mime, buf) => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;

const LOCAL_HOST_PY_PATH = 'native/house-secret-boundary/local-host-template.py';
const NODE_CRYPTO_SHIM_PATH = `${SALON_DIR}/standalone/node-crypto-shim.js`;
const imports = {};
let nodeCryptoShimKey = null;

const localAcctSeg = (process.env.USERPROFILE || process.env.HOME || '')
  .split(/[\\/]/)
  .filter(Boolean)
  .pop() || process.env.USERNAME || process.env.USER || '';
const localAcctPathRe = (localAcctSeg && localAcctSeg.length >= 2 && localAcctSeg.toLowerCase() !== 'tawmi')
  ? new RegExp(`((?:Users|home)[\\\\/])${localAcctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi')
  : null;

function scrubLocalIdentity(text) {
  if (!localAcctPathRe) return text;
  return text.replace(localAcctPathRe, '$1tawmi');
}

function gatherModule(filePath) {
  const clean = norm(posix.normalize(filePath));
  const key = `recon-salon/${clean}`;
  if (Object.hasOwn(imports, key)) return key;
  imports[key] = '';
  let src = scrubLocalIdentity(readText(clean));
  if (!nodeCryptoShimKey && clean !== NODE_CRYPTO_SHIM_PATH) {
    nodeCryptoShimKey = gatherModule(NODE_CRYPTO_SHIM_PATH);
  }
  // Rewrite static ES module imports/re-exports (`.js` & `.mjs`), side-effect imports, dynamic imports, and `node:crypto`.
  src = src.replace(/(\bfrom\s*)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s*\(\s*)['"]node:crypto['"](\s*\))/g, (_, prefix, suffix) => `${prefix}'${nodeCryptoShimKey}'${suffix}`);
  src = src.replace(/(\bfrom\s*)['"](\.[^'"]+\.(?:js|mjs))['"]/g, (_, prefix, rel) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'`;
  });
  src = src.replace(/(\bimport\s+)['"](\.[^'"]+\.(?:js|mjs))['"]/g, (_, prefix, rel) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'`;
  });
  src = src.replace(/(\bimport\s*\(\s*)['"](\.[^'"]+\.(?:js|mjs))['"](\s*\))/g, (_, prefix, rel, suffix) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'${suffix}`;
  });
  imports[key] = dataUri('text/javascript', src);
  return key;
}

const labUiId = gatherModule('app/wild-field/reconstruction-lab/lab-ui.js');
const observatoryAppId = gatherModule(`${SALON_DIR}/observatory-app.js`);

// Verify and embed exact frozen V2.1 participant materials & preview-provenance.json
const embeddedMaterials = {};
for (const name of MATERIAL_NAMES) {
  const matBuf = readFileSync(posix.join(SALON_DIR, 'materials', name));
  const docBuf = readFileSync(posix.join(FROZEN_DOCS_DIR, name));
  if (!matBuf.equals(docBuf)) {
    throw new Error(`Frozen V2.1 material byte mismatch for ${name}; refusing to build offline archive.`);
  }
  embeddedMaterials[name] = {
    bytes: matBuf.length,
    sha256: sha256Buf(matBuf),
    base64: matBuf.toString('base64'),
  };
}

const provBuf = readFileSync(posix.join(SALON_DIR, 'preview-provenance.json'));
const embeddedArchive = {
  schema: 'td613.recon-salon.embedded-archive/v1',
  thoma_release_version: THOMA_RELEASE_VERSION,
  presentation_layer_version: RECON_SALON_PRESENTATION_VERSION,
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  self_contained: true,
  materials: embeddedMaterials,
  previewProvenance: JSON.parse(provBuf.toString('utf8')),
  previewProvenanceBase64: provBuf.toString('base64'),
  previewProvenanceSha256: sha256Buf(provBuf),
};
const safeEmbeddedJson = scrubLocalIdentity(JSON.stringify(embeddedArchive)).replace(/</g, '\\u003c');

const fontsCss = scrubLocalIdentity(readText(`${SALON_DIR}/fonts.css`)).replace(
  /url\('([^']+)'\)/g,
  (_, rel) => `url(${dataUri('font/woff2', readFileSync(posix.join(SALON_DIR, norm(rel))))})`,
).replace(/<\/style/gi, '<\\/style');
const observatoryCss = scrubLocalIdentity(readText(`${SALON_DIR}/observatory.css`))
  .replace(/@import\s+['"]\.\/fonts\.css['"];?\r?\n?/g, '')
  .replace(/<\/style/gi, '<\\/style');
const oflLicense = scrubLocalIdentity(readText(`${SALON_DIR}/fonts/OFL-1.1.txt`)).replaceAll('--', '—');
const preflightJs = scrubLocalIdentity(readText('app/site-epoch-preflight.js')).replace(/<\/script/gi, '<\\/script');
const safeImportMapJson = scrubLocalIdentity(JSON.stringify({ imports })).replace(/</g, '\\u003c');

let indexHtml = scrubLocalIdentity(readText(`${SALON_DIR}/index.html`))
  .replace(/<link rel="stylesheet" href="\.\/fonts\.css">\r?\n?/g, '')
  .replace(/<link rel="stylesheet" href="\.\/observatory\.css">\r?\n?/g, '')
  .replace(
    ' src="/site-epoch-preflight.js?v=20260927-v1"></script>',
    () => `>${preflightJs}</script>`,
  )
  .replace(
    '</head>',
    () => `<style>\n${fontsCss}\n${observatoryCss}\n</style>\n<!--\n${oflLicense}\n-->\n</head>`,
  )
  .replace(
    /<script type="module" src="\.\.\/reconstruction-lab\/lab-ui\.js"><\/script>\s*<script type="module" src="\.\/observatory-app\.js"><\/script>/,
    () => `<script id="td613-embedded-archive" type="application/json">${safeEmbeddedJson}</script>\n  <script type="importmap">${safeImportMapJson}</script>\n  <script type="module">\n    import "${labUiId}";\n    import "${observatoryAppId}";\n  </script>`,
  );

// Embed base64-encoded companion Python local host template cleanly before the single </body> tag.
const pyHostBuf = readFileSync(LOCAL_HOST_PY_PATH);
if (pyHostBuf.toString('utf8').toLowerCase().includes('</script>')) {
  throw new Error('local-host-template.py must not contain </script>.');
}
const pyB64 = pyHostBuf.toString('base64');
const localServerTag = `\n  <script id="td613-local-server" type="text/plain" data-encoding="base64">${pyB64}</script>\n`;
const bodyCloseIdx = indexHtml.toLowerCase().lastIndexOf('</body>');
if (bodyCloseIdx === -1) {
  throw new Error('Offline build template is missing closing </body> tag.');
}
indexHtml = `${indexHtml.slice(0, bodyCloseIdx)}${localServerTag}${indexHtml.slice(bodyCloseIdx)}`;

// Post-build structural & hygiene self-assertions
const bodyCloseCount = (indexHtml.match(/<\/body>/gi) || []).length;
const htmlCloseCount = (indexHtml.match(/<\/html>/gi) || []).length;
if (bodyCloseCount !== 1 || htmlCloseCount !== 1) {
  throw new Error(`Invalid offline HTML structure: </body>=${bodyCloseCount}, </html>=${htmlCloseCount}`);
}
const embeddedMatch = indexHtml.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
if (!embeddedMatch || !Buffer.from(embeddedMatch[1], 'base64').equals(pyHostBuf)) {
  throw new Error('Embedded Python local host base64 verification failed.');
}
if (!indexHtml.includes(`content="${RECON_SALON_PRESENTATION_VERSION}"`)) {
  throw new Error(`index.html presentation meta version drift: expected ${RECON_SALON_PRESENTATION_VERSION}. Run npm run sync:thoma-version.`);
}
const pyHostText = pyHostBuf.toString('utf8');
if (!pyHostText.includes(`THOMA_RELEASE_VERSION = "${THOMA_RELEASE_VERSION}"`) || !pyHostText.includes(`DEFAULT_STANDALONE_HTML = "${THOMA_STANDALONE_DEFAULT_FILENAME}"`)) {
  throw new Error(`local-host-template.py version drift: expected ${THOMA_RELEASE_VERSION} / ${THOMA_STANDALONE_DEFAULT_FILENAME}. Run npm run sync:thoma-version.`);
}
if (localAcctPathRe) {
  for (const [modKey, uri] of Object.entries(imports)) {
    const raw = Buffer.from(uri.replace(/^data:text\/javascript;base64,/, ''), 'base64').toString('utf8');
    if (localAcctPathRe.test(raw)) {
      throw new Error(`Local OS account path leak detected in bundled module: ${modKey}`);
    }
  }
  if (localAcctPathRe.test(indexHtml)) {
    throw new Error('Local OS account path leak detected in bundled standalone HTML');
  }
}

const outPath = process.argv[2] || THOMA_STANDALONE_DEFAULT_FILENAME;
const outDir = dirname(outPath);
if (outDir && outDir !== '.' && !existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
writeFileSync(outPath, indexHtml, 'utf8');
console.log(`Built standalone Recon Salon Observatory (${THOMA_RELEASE_VERSION}) -> ${outPath} (${Object.keys(imports).length} ESM modules + ${MATERIAL_NAMES.length} verified materials + provenance + base64 Python host)`);
