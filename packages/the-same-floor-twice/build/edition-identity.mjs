/**
 * Non-recursive Source-to-Bundle Edition Identity helper (`TSFT-10`).
 * Computes a deterministic SHA-256 digest over all CSS + ESM sources crawled from `src/app/main.mjs`
 * (sorted strictly by normalized relative path) without ever hashing `dist/` or ZIP artifacts.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const EDITION_VERSION = 'v6.1.0';
export const EDITION_SCHEMA = 'wildfield.same-floor.edition-identity/v6';

/** Replace comments, strings, and template literals with spaces (1:1 index-preserving) before scanning relative ESM imports. */
function stripNonCodeSpans(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      out += ' ';
      i++;
      while (i < n) {
        if (src[i] === '\\' && i + 1 < n) { out += '  '; i += 2; continue; }
        if (src[i] === q) { out += ' '; i++; break; }
        out += src[i] === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      out += '  ';
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i++;
      }
      if (i + 1 < n) { out += '  '; i += 2; }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

export function crawlEntryModules(rootDir, entryRelPath = 'src/app/main.mjs') {
  const seen = new Set();
  const queue = [path.resolve(rootDir, entryRelPath)];
  while (queue.length) {
    const abs = path.resolve(queue.shift());
    const norm = path.relative(rootDir, abs).replace(/\\/g, '/');
    if (seen.has(norm)) continue;
    seen.add(norm);
    const src = fs.readFileSync(abs, 'utf8');
    const stripped = stripNonCodeSpans(src);
    const lineRe = /\b(?:from|import)\s+['"](\.[^'"]+)['"]/g;
    let m;
    while ((m = lineRe.exec(src))) {
      // At exact 1:1 offset, keyword `from` / `import` in code stays non-space in `stripped`
      if (stripped[m.index] === ' ' || stripped[m.index] === '\n') continue;
      queue.push(path.resolve(path.dirname(abs), m[1]));
    }
  }
  return Array.from(seen).sort();
}

export function computeBundleSourceDigest(
  rootDir,
  modulePathsSorted,
  cssFiles = ['src/styles/fonts-embedded.css', 'src/styles/exhibition.css'],
  licenseFiles = ['src/fonts/OFL-1.1.txt', 'THIRD_PARTY_LICENSES.md']
) {
  const h = crypto.createHash('sha256');
  const inputs = [];
  for (const relCss of cssFiles) {
    const abs = path.join(rootDir, relCss);
    if (!fs.existsSync(abs)) continue;
    const norm = relCss.replace(/\\/g, '/');
    const bytes = fs.readFileSync(abs);
    const fsha = crypto.createHash('sha256').update(bytes).digest('hex');
    h.update(`CSS:${norm}:${bytes.length}:${fsha}\n`);
    inputs.push({ path: norm, bytes: bytes.length, sha256: fsha });
  }
  for (const relLic of licenseFiles) {
    const abs = path.join(rootDir, relLic);
    if (!fs.existsSync(abs)) continue;
    const norm = relLic.replace(/\\/g, '/');
    const bytes = fs.readFileSync(abs);
    const fsha = crypto.createHash('sha256').update(bytes).digest('hex');
    h.update(`LIC:${norm}:${bytes.length}:${fsha}\n`);
    inputs.push({ path: norm, bytes: bytes.length, sha256: fsha });
  }
  for (const relJs of modulePathsSorted) {
    const norm = relJs.replace(/\\/g, '/');
    const abs = path.join(rootDir, norm);
    const bytes = fs.readFileSync(abs);
    const fsha = crypto.createHash('sha256').update(bytes).digest('hex');
    h.update(`ESM:${norm}:${bytes.length}:${fsha}\n`);
    inputs.push({ path: norm, bytes: bytes.length, sha256: fsha });
  }
  return {
    schema: EDITION_SCHEMA,
    edition: EDITION_VERSION,
    source_edition_sha256: h.digest('hex'),
    file_count: inputs.length,
    inputs
  };
}
