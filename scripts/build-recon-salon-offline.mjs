#!/usr/bin/env node
// Produce a standalone offline HTML bundle of the complete Recon Salon Observatory
// without altering any frozen 9d88e3c4 apparatus files or adding npm dependencies.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, posix } from 'node:path';

const SALON_DIR = 'app/wild-field/recon-salon';
const norm = (p) => p.replaceAll('\\', '/');
const readText = (p) => readFileSync(p, 'utf8');
const dataUri = (mime, buf) => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;

const imports = {};

function gatherModule(filePath) {
  const clean = norm(posix.normalize(filePath));
  const key = `recon-salon/${clean}`;
  if (Object.hasOwn(imports, key)) return key;
  imports[key] = '';
  const src = readText(clean);
  // Rewrite static ES module `from './...'` (covering both import and re-export) while leaving dynamic node:crypto fallbacks untouched.
  const rewritten = src.replace(/(\bfrom\s*)['"](\.[^'"]+\.js)['"]/g, (_, prefix, rel) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'`;
  });
  imports[key] = dataUri('text/javascript', rewritten);
  return key;
}

const labUiId = gatherModule('app/wild-field/reconstruction-lab/lab-ui.js');
const observatoryAppId = gatherModule(`${SALON_DIR}/observatory-app.js`);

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
    () => `<script type="importmap">${JSON.stringify({ imports })}</script>\n  <script type="module">\n    import "${labUiId}";\n    import "${observatoryAppId}";\n  </script>`,
  );

const outPath = process.argv[2] || 'Recon_Salon_Observatory.html';
const outDir = dirname(outPath);
if (outDir && outDir !== '.' && !existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
writeFileSync(outPath, indexHtml, 'utf8');
console.log(`Built standalone Recon Salon Observatory -> ${outPath} (${Object.keys(imports).length} ESM modules inlined)`);
