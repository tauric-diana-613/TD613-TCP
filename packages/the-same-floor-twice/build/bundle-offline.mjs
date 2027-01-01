#!/usr/bin/env node
/**
 * Zero-dependency offline HTML bundler for "The Same Floor Twice".
 *
 * Crawls the static ESM dependency graph from `src/app/main.mjs`, transforms each
 * module into a deterministic CommonJS-style factory inside a single IIFE
 * (zero network, zero CDN, zero CORS — opens directly via `file://` in any browser),
 * verifies every transformed module's syntax at build time, inlines `src/styles/exhibition.css`,
 * and writes `dist/The_Same_Floor_Twice.html`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { contractIdentity } from './contract-identity.mjs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { EDITION_VERSION, computeBundleSourceDigest } from './edition-identity.mjs';
import { safeLiteralReplace, serializeSafeInlineJson } from '../src/app/safe-dom.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const entryFile = path.join(rootDir, 'src', 'app', 'main.mjs');
const fontsCssFile = path.join(rootDir, 'src', 'styles', 'fonts-embedded.css');
const cssFile = path.join(rootDir, 'src', 'styles', 'exhibition.css');

const argv = process.argv.slice(2);
const getArg = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };
const mode = getArg('--mode') === 'hosted' ? 'hosted' : 'offline';
const outHtml = path.resolve(getArg('--out') || path.join(rootDir, 'dist', 'The_Same_Floor_Twice_v6.2.0.html'));
const companionHref = getArg('--companion-href') || (mode === 'hosted' ? '/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip' : null);
const companionSha256 = getArg('--companion-sha256') || null;
const companionBytes = getArg('--companion-bytes') ? Number(getArg('--companion-bytes')) : null;

function normId(absPath) {
  return path.relative(rootDir, absPath).replace(/\\/g, '/');
}

/**
 * Splits JS source into top-level code segments vs opaque spans (strings,
 * template literals, comments) so we only inspect/rewrite genuine depth-0
 * `import` / `export` statements.
 */
function findTopLevelStatements(src) {
  const statements = [];
  let i = 0, n = src.length, depth = 0;
  const isIdentStart = (c) => /[A-Za-z_$]/.test(c);
  const isIdent = (c) => /[A-Za-z0-9_$]/.test(c);

  function skipString(quote) {
    i++;
    while (i < n) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === quote) { i++; break; }
      i++;
    }
  }
  function skipTemplate() {
    i++; // opening `
    while (i < n) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') { i++; break; }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2;
        let td = 1;
        while (i < n && td > 0) {
          const ch = src[i];
          if (ch === "'" || ch === '"') skipString(ch);
          else if (ch === '`') skipTemplate();
          else if (ch === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; }
          else if (ch === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; }
          else {
            if (ch === '{') td++;
            else if (ch === '}') td--;
            i++;
          }
        }
        continue;
      }
      i++;
    }
  }
  const REGEX_PREV_WORDS = new Set(['return', 'case', 'throw', 'in', 'of', 'typeof', 'void', 'delete', 'new', 'else', 'do']);
  function skipCommentOrRegex(prevToken) {
    if (src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; return; }
    if (src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; return; }
    const isRegex = !prevToken || /^[=(:,;!&|?{}\[\]\n]$/.test(prevToken) || REGEX_PREV_WORDS.has(prevToken);
    if (isRegex) {
      let j = i + 1, inClass = false, closed = false;
      while (j < n && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') inClass = true;
        else if (src[j] === ']') inClass = false;
        else if (src[j] === '/' && !inClass) { j++; while (j < n && /[a-z]/i.test(src[j])) j++; closed = true; break; }
        j++;
      }
      if (closed) { i = j; return; }
    }
    i++;
  }

  let prevToken = '';
  let atLineStart = true;
  while (i < n) {
    const ch = src[i];
    if (ch === '\n') { atLineStart = true; i++; continue; }
    if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue; }
    if (ch === "'" || ch === '"') { skipString(ch); prevToken = 'STR'; atLineStart = false; continue; }
    if (ch === '`') { skipTemplate(); prevToken = 'TPL'; atLineStart = false; continue; }
    if (ch === '/') { skipCommentOrRegex(prevToken); prevToken = '/'; atLineStart = false; continue; }
    if (ch === '{') { depth++; prevToken = '{'; atLineStart = false; i++; continue; }
    if (ch === '}') { depth = Math.max(0, depth - 1); prevToken = '}'; atLineStart = false; i++; continue; }

    if (isIdentStart(ch)) {
      const start = i;
      let j = i;
      while (j < n && isIdent(src[j])) j++;
      const word = src.slice(start, j);
      if (depth === 0 && atLineStart && (word === 'import' || word === 'export')) {
        const afterWs = src.slice(j).match(/^\s*/)[0].length;
        const nextChar = src[j + afterWs];
        if (prevToken !== '.' && !(word === 'import' && (nextChar === '(' || nextChar === '.'))) {
          statements.push({ kind: word, start, kwEnd: j });
        }
      }
      i = j;
      prevToken = word;
      atLineStart = false;
      continue;
    }
    prevToken = ch;
    atLineStart = false;
    i++;
  }
  return statements;
}

/**
 * Scans forward from `pos` to find the end of an import/export clause ending
 * at `;` or end-of-line after `from "..."` or `}` at depth 0.
 */
function readStatementUntilFromOrSemi(src, pos) {
  let i = pos, n = src.length, depth = 0;
  while (i < n) {
    const ch = src[i];
    if (ch === "'" || ch === '"') {
      const q = ch; i++;
      while (i < n) { if (src[i] === '\\') i += 2; else if (src[i] === q) { i++; break; } else i++; }
      // If we just closed a module specifier string after `from` or bare `import "..."`
      const after = src.slice(i);
      const semi = after.match(/^[ \t]*;?/);
      return i + (semi ? semi[0].length : 0);
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        // Look ahead: is `from` following?
        const rest = src.slice(i + 1);
        if (!/^\s*from\b/.test(rest)) {
          const semi = rest.match(/^[ \t]*;?/);
          return i + 1 + (semi ? semi[0].length : 0);
        }
      }
    } else if (ch === ';' && depth === 0) {
      return i + 1;
    }
    i++;
  }
  return i;
}

function parseNamedList(inner) {
  return inner.split(',').map((s) => s.trim()).filter(Boolean).map((item) => {
    const m = item.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
    return m ? { orig: m[1], alias: m[2] } : { orig: item, alias: item };
  });
}

function transformModule(absPath) {
  const src = fs.readFileSync(absPath, 'utf8');
  const dir = path.dirname(absPath);
  const deps = [];
  const resolveSpec = (spec) => {
    if (!spec.startsWith('.')) throw new Error(`NON_RELATIVE_IMPORT:${spec} in ${normId(absPath)}`);
    const target = path.resolve(dir, spec);
    if (!fs.existsSync(target)) throw new Error(`MISSING_IMPORT:${spec} resolved to ${target}`);
    deps.push(target);
    return normId(target);
  };

  const stmts = findTopLevelStatements(src);
  const edits = []; // { start, end, text }
  const exportedBindings = []; // { exported, local }

  for (const st of stmts) {
    if (st.kind === 'import') {
      const end = readStatementUntilFromOrSemi(src, st.kwEnd);
      const raw = src.slice(st.start, end);
      // 1. import * as ns from '...'
      let m = raw.match(/^import\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s+['"]([^'"]+)['"]\s*;?$/);
      if (m) {
        const id = resolveSpec(m[2]);
        edits.push({ start: st.start, end, text: `const ${m[1]} = __require(${JSON.stringify(id)});` });
        continue;
      }
      // 2. import { a, b as c } from '...'
      m = raw.match(/^import\s+\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;?$/);
      if (m) {
        const id = resolveSpec(m[2]);
        const pairs = parseNamedList(m[1]).map(({ orig, alias }) => (orig === alias ? orig : `${orig}: ${alias}`));
        edits.push({ start: st.start, end, text: `const { ${pairs.join(', ')} } = __require(${JSON.stringify(id)});` });
        continue;
      }
      // 3. import def, { ... } from '...'
      m = raw.match(/^import\s+([A-Za-z_$][\w$]*)\s*,\s*\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;?$/);
      if (m) {
        const id = resolveSpec(m[3]);
        const pairs = parseNamedList(m[2]).map(({ orig, alias }) => (orig === alias ? orig : `${orig}: ${alias}`));
        edits.push({ start: st.start, end, text: `const __m_${st.start} = __require(${JSON.stringify(id)}); const ${m[1]} = __m_${st.start}.default; const { ${pairs.join(', ')} } = __m_${st.start};` });
        continue;
      }
      // 4. import def from '...'
      m = raw.match(/^import\s+([A-Za-z_$][\w$]*)\s+from\s+['"]([^'"]+)['"]\s*;?$/);
      if (m) {
        const id = resolveSpec(m[2]);
        edits.push({ start: st.start, end, text: `const ${m[1]} = __require(${JSON.stringify(id)}).default;` });
        continue;
      }
      // 5. import '...'
      m = raw.match(/^import\s+['"]([^'"]+)['"]\s*;?$/);
      if (m) {
        const id = resolveSpec(m[1]);
        edits.push({ start: st.start, end, text: `__require(${JSON.stringify(id)});` });
        continue;
      }
      throw new Error(`UNSUPPORTED_IMPORT in ${normId(absPath)}: ${raw.slice(0, 120)}`);
    } else {
      // export
      const tail = src.slice(st.start);
      // 1. export * as ns from '...'
      let m = tail.match(/^export\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s+['"]([^'"]+)['"]\s*;?/);
      if (m) {
        const id = resolveSpec(m[2]);
        edits.push({ start: st.start, end: st.start + m[0].length, text: `__exports.${m[1]} = __require(${JSON.stringify(id)});` });
        continue;
      }
      // 2. export * from '...'
      m = tail.match(/^export\s+\*\s+from\s+['"]([^'"]+)['"]\s*;?/);
      if (m) {
        const id = resolveSpec(m[1]);
        edits.push({ start: st.start, end: st.start + m[0].length, text: `Object.assign(__exports, __require(${JSON.stringify(id)}));` });
        continue;
      }
      // 3. export { ... } from '...'
      m = tail.match(/^export\s+\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;?/);
      if (m) {
        const id = resolveSpec(m[2]);
        const tmp = `__re_${st.start}`;
        const lines = [`const ${tmp} = __require(${JSON.stringify(id)});`];
        for (const { orig, alias } of parseNamedList(m[1])) lines.push(`__exports.${alias} = ${tmp}.${orig};`);
        edits.push({ start: st.start, end: st.start + m[0].length, text: lines.join(' ') });
        continue;
      }
      // 4. export { a, b as c };
      m = tail.match(/^export\s+\{([\s\S]*?)\}\s*;?/);
      if (m) {
        for (const { orig, alias } of parseNamedList(m[1])) exportedBindings.push({ exported: alias, local: orig });
        edits.push({ start: st.start, end: st.start + m[0].length, text: '' });
        continue;
      }
      // 5. export default ...
      m = tail.match(/^export\s+default\b/);
      if (m) {
        edits.push({ start: st.start, end: st.start + m[0].length, text: '__exports.default =' });
        continue;
      }
      // 6. export (async) function / class / const / let / var NAME
      m = tail.match(/^export\s+(?:(async\s+function\*?|function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*))/);
      if (m) {
        exportedBindings.push({ exported: m[2], local: m[2] });
        edits.push({ start: st.start, end: st.kwEnd + 1, text: '' });
        continue;
      }
      throw new Error(`UNSUPPORTED_EXPORT in ${normId(absPath)}: ${tail.slice(0, 120)}`);
    }
  }

  // Apply edits from end to start
  let out = src;
  for (let k = edits.length - 1; k >= 0; k--) {
    const e = edits[k];
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  }
  if (exportedBindings.length) {
    const epilogue = exportedBindings
      .map(({ exported, local }) => `__exports.${exported} = ${local};`)
      .join('\n');
    out += `\n${epilogue}\n`;
  }

  // Verify syntax immediately at build time!
  try {
    new Function('__exports', '__require', out);
  } catch (err) {
    throw new Error(`SYNTAX_ERROR in transformed ${normId(absPath)}: ${err.message}`);
  }

  return { id: normId(absPath), code: out, deps };
}

// Crawl graph from entryFile
const modules = new Map();
const queue = [entryFile];
while (queue.length) {
  const f = path.resolve(queue.shift());
  const id = normId(f);
  if (modules.has(id)) continue;
  const mod = transformModule(f);
  modules.set(id, mod);
  for (const d of mod.deps) if (!modules.has(normId(d))) queue.push(d);
}

const fontsCss = fs.existsSync(fontsCssFile) ? fs.readFileSync(fontsCssFile, 'utf8') + '\n' : '';
const css = fontsCss + fs.readFileSync(cssFile, 'utf8');
const modEntries = Array.from(modules.values()).sort((a, b) => a.id.localeCompare(b.id));
const sourceIdentity = computeBundleSourceDigest(rootDir, modEntries.map((m) => m.id));
const bundleBody = modEntries
  .map((m) => `  __define(${JSON.stringify(m.id)}, function(__exports, __require) {\n${m.code}\n  });`)
  .join('\n\n')
  .replace(/<\/script/gi, '<\\/script');

const editionMeta = {
  aix_contract: contractIdentity(rootDir),
  candidate_status:'CANDIDATE_UNPUBLISHED',
  human_review:'RESERVED',
  edition: EDITION_VERSION,
  distribution_mode: mode,
  source_edition_sha256: sourceIdentity.source_edition_sha256,
  modules_bundled: modEntries.length,
  companion: companionHref ? {
    filename: 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip',
    href: companionHref,
    mediaType: 'application/zip',
    bytes: Number.isFinite(companionBytes) ? companionBytes : null,
    sha256: companionSha256 || null
  } : null,
  empirical_credit: 0
};

const oflPath = path.join(rootDir, 'src', 'fonts', 'OFL-1.1.txt');
const thirdPartyPath = path.join(rootDir, 'THIRD_PARTY_LICENSES.md');
const embeddedLicenses = {
  schema: 'wildfield.same-floor.embedded-licenses/v1',
  ofl_1_1: fs.existsSync(oflPath) ? fs.readFileSync(oflPath, 'utf8') : '',
  third_party_notices: fs.existsSync(thirdPartyPath) ? fs.readFileSync(thirdPartyPath, 'utf8') : ''
};

const cspContent = mode === 'hosted'
  ? "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; worker-src blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none';"
  : "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; worker-src blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none';";
const preflightTag = mode === 'hosted'
  ? '\n<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>'
  : '';

const templateHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${cspContent}">${preflightTag}
<meta name="tsft-edition" content="${EDITION_VERSION}">
<meta name="tsft-source-sha256" content="${sourceIdentity.source_edition_sha256}">
<meta name="tsft-distribution-mode" content="${mode}">
<title>the same floor twice</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSLwnYyLIj4KICA8dGl0bGU+8J2MiyDigJQgVEQ2MTM8L3RpdGxlPgogIDxyZWN0IHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgcng9IjEwIiBmaWxsPSIjMTExNDFiIi8+CiAgPHBhdGggZmlsbD0iI2Y1ZTViYyIgZD0iTTEwIDEwaDQ0djdIMTB6TTEwIDIzaDQ0djdIMTB6TTEwIDM2aDE4djdIMTB6TTM2IDM2aDE4djdIMzZ6TTEwIDQ5aDl2N0gxMHpNMjcuNSA0OWg5djdoLTl6TTQ1IDQ5aDl2N2gtOXoiLz4KPC9zdmc+Cg==">
${mode === 'hosted' ? '<link rel="canonical" href="https://td613.com/the-same-floor-twice">' : ''}
<style>
__TSFT_INLINE_CSS__
</style>
</head>
<body>
<noscript>
  <div style="max-width:640px;margin:40px auto;padding:20px;font-family:Georgia,serif;border:1px solid #1a2538;">
    <h1>The Same Floor Twice</h1>
    <p>This standalone interactive exhibition computes exact Z[τ] cut-and-project Penrose floors and renders its seven rooms in JavaScript. Please open it in a browser with JavaScript enabled.</p>
  </div>
</noscript>
<div id="exhibitionRoot"></div>
<script>window.__TSFT_EDITION__ = __TSFT_EDITION_JSON__;</script>
<script>window.__TSFT_LICENSES__ = __TSFT_LICENSES_JSON__;</script>
<script>
(function() {
  "use strict";
  const __mods = Object.create(null);
  const __cache = Object.create(null);
  function __define(id, factory) { __mods[id] = factory; }
  function __require(id) {
    if (__cache[id]) return __cache[id].exports;
    const factory = __mods[id];
    if (!factory) throw new Error("OFFLINE_BUNDLE_MISSING_MODULE:" + id);
    const mod = { exports: {} };
    __cache[id] = mod;
    factory(mod.exports, __require);
    return mod.exports;
  }

__TSFT_BUNDLE_BODY__

  const main = __require("src/app/main.mjs");
  const mount = () => {
    const rootEl = document.getElementById("exhibitionRoot") || document.body;
    main.bootExhibition(rootEl);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
</script>
</body>
</html>
`;

// Exact literal insertion (immune to $$ / $& replacement patterns!)
let html = safeLiteralReplace(templateHtml, '__TSFT_INLINE_CSS__', css);
html = safeLiteralReplace(html, '__TSFT_EDITION_JSON__', serializeSafeInlineJson(editionMeta).replace(/<\/script/gi, '<\\/script'));
html = safeLiteralReplace(html, '__TSFT_LICENSES_JSON__', serializeSafeInlineJson(embeddedLicenses).replace(/<\/script/gi, '<\\/script'));
html = safeLiteralReplace(html, '__TSFT_BUNDLE_BODY__', bundleBody);

fs.mkdirSync(path.dirname(outHtml), { recursive: true });
fs.writeFileSync(outHtml, html, 'utf8');
const htmlBytes = Buffer.byteLength(html, 'utf8');
const sha = crypto.createHash('sha256').update(html, 'utf8').digest('hex');
const integrityPath = `${outHtml}.integrity.json`;
fs.writeFileSync(integrityPath, JSON.stringify({
  schema: 'wildfield.same-floor.bundle-integrity/v1',
  edition: EDITION_VERSION,
  distribution_mode: mode,
  output: path.basename(outHtml),
  source_edition_sha256: sourceIdentity.source_edition_sha256,
  html_sha256: sha,
  html_bytes: htmlBytes,
  empirical_credit: 0
}, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  bundler: 'the-same-floor-twice.offline-bundler/v6',
  edition: EDITION_VERSION,
  distribution_mode: mode,
  output: path.relative(rootDir, outHtml).replace(/\\/g, '/'),
  integrity_manifest: path.relative(rootDir, integrityPath).replace(/\\/g, '/'),
  source_edition_sha256: sourceIdentity.source_edition_sha256,
  modules_bundled: modEntries.length,
  html_bytes: htmlBytes,
  sha256: sha,
  external_network_dependencies: 0,
  empirical_credit: 0
}, null, 2));
