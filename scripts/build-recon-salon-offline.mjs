#!/usr/bin/env node
// Produce a genuinely self-contained standalone offline HTML bundle of the complete
// Recon Salon Observatory (135+ ESM modules, OFL fonts, verified frozen participant
// materials, and preview-provenance.json) with zero external file dependencies
// and zero mutations to frozen 9d88e3c4 apparatus files.
import crypto from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, posix } from 'node:path';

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

const imports = {};

function gatherModule(filePath) {
  const clean = norm(posix.normalize(filePath));
  const key = `recon-salon/${clean}`;
  if (Object.hasOwn(imports, key)) return key;
  imports[key] = '';
  const src = readText(clean);
  // Rewrite static + dynamic relative ES module specifiers (.js/.mjs); route node:crypto to the pure-JS standalone shim.
  const shimKey = () => gatherModule('app/wild-field/recon-salon/standalone/node-crypto-shim.js');
  const rel2key = (rel) => gatherModule(posix.join(posix.dirname(clean), rel));
  let rewritten = src
    .replace(/(\bfrom\s*)['"](\.[^'"]+\.m?js)['"]/g, (_, p, rel) => `${p}'${rel2key(rel)}'`)
    .replace(/(\bimport\s*\(\s*)['"](\.[^'"]+\.m?js)['"]/g, (_, p, rel) => `${p}'${rel2key(rel)}'`)
    .replace(/(\bimport\s+)['"](\.[^'"]+\.m?js)['"]/g, (_, p, rel) => `${p}'${rel2key(rel)}'`);
  if (!clean.endsWith('node-crypto-shim.js')) {
    rewritten = rewritten.replace(/from\s+['"]node:crypto['"]/g, () => `from '${shimKey()}'`);
  }
  imports[key] = dataUri('text/javascript', rewritten);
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
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  self_contained: true,
  materials: embeddedMaterials,
  previewProvenance: JSON.parse(provBuf.toString('utf8')),
  previewProvenanceBase64: provBuf.toString('base64'),
  previewProvenanceSha256: sha256Buf(provBuf),
};
const safeEmbeddedJson = JSON.stringify(embeddedArchive).replace(/</g, '\\u003c');

const fontsCss = readText(`${SALON_DIR}/fonts.css`).replace(
  /url\('([^']+)'\)/g,
  (_, rel) => `url(${dataUri('font/woff2', readFileSync(posix.join(SALON_DIR, norm(rel))))})`,
);
const observatoryCss = readText(`${SALON_DIR}/observatory.css`).replace(/@import\s+['"]\.\/fonts\.css['"];?\r?\n?/g, '');
const oflLicense = readText(`${SALON_DIR}/fonts/OFL-1.1.txt`).replaceAll('--', '—');
const preflightJs = readText('app/site-epoch-preflight.js');

const indexHtml = readText(`${SALON_DIR}/index.html`)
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
    () => `<script id="td613-embedded-archive" type="application/json">${safeEmbeddedJson}</script>\n  <script type="importmap">${JSON.stringify({ imports })}</script>\n  <script type="module">\n    import "${labUiId}";\n    import "${observatoryAppId}";\n  </script>`,
  );

const outPath = process.argv[2] || 'Recon_Salon_Observatory.html';
const outDir = dirname(outPath);
if (outDir && outDir !== '.' && !existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
writeFileSync(outPath, indexHtml, 'utf8');
console.log(`Built standalone Recon Salon Observatory -> ${outPath} (${Object.keys(imports).length} ESM modules + ${MATERIAL_NAMES.length} verified materials + provenance inlined)`);
