#!/usr/bin/env node
/**
 * Security, Sanitization & Literal Fidelity Suite (`TSFT-03`, `TSFT-04`)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { compileFromInput } from '../src/app/aix-ingestor.mjs';
import { normalizeExhibitionSpec, MAX_SPEC_JSON_BYTES } from '../src/app/exhibition-spec.mjs';
import { safeLiteralReplace, serializeSafeInlineJson, sanitizeSvgMarkup, escapeHtml } from '../src/app/safe-dom.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const results = { schema: 'wildfield.same-floor.security-and-aix-test/v2', checks: [], empirical_credit: 0 };
const check = (name, fn) => {
  const detail = fn();
  results.checks.push({ name, pass: true, detail });
};

// 1. TSFT-03 Literal dollar-pattern & inline JSON safety
check('tsft_03_literal_replacement_and_inline_json_fidelity', () => {
  const dangerous = `Header $$ & $& $' $\` </script><script>alert(1)</script> "quotes" Ω τ`;
  const template = '<div id="root"></div><script>window.X = __SLOT__;</script>';
  const injected = safeLiteralReplace(template, '__SLOT__', serializeSafeInlineJson({ title: dangerous }));
  assert.ok(injected.includes(dangerous) === false, 'Raw </script> must be escaped as \\u003c/script');
  assert.ok(!injected.includes('</script><script>alert(1)'), 'Closing script injection must not appear literally');
  assert.ok(!injected.includes(template.slice(0, 10) + dangerous), 'Replacement pattern must stay inside JSON');

  const mdTitle = String.raw`Quantum $$x^2 + y^2$$ & $& Cost $' Model — τ`;
  const mdSpec = `# ${mdTitle}\n\nVerify literal math delimiters $$a+b$$, replacement tokens $&, $1, unicode 𝌋‌⟐, and 'quotes'.`;
  const compiled = compileFromInput(mdSpec);
  assert.equal(compiled.spec.title, mdTitle, 'Compiled title must retain exact literal $$ and $&');
  assert.ok(compiled.spec.sourceDraft.plainText.includes('$$a+b$$') && compiled.spec.sourceDraft.plainText.includes('$&'));

  const skipHtmlCompiler = process.env.TSFT_SKIP_HTML_COMPILER === '1' || process.argv.includes('--skip-html-bundle');
  if (!skipHtmlCompiler) {
    // CLI build/render-spec.mjs round-trip into temp HTML and parse embedded __PREBAKED_SPEC__
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsft-sec-'));
    try {
      const mdPath = path.join(tmpDir, 'literal-hazard.md');
      const outPath = path.join(tmpDir, 'Rendered_Literal.html');
      fs.writeFileSync(mdPath, mdSpec, 'utf8');
      execFileSync(process.execPath, [path.join(rootDir, 'build', 'render-spec.mjs'), mdPath, '--out', outPath], {
        cwd: rootDir,
        stdio: 'pipe'
      });
      const outHtml = fs.readFileSync(outPath, 'utf8');
      const m = outHtml.match(/window\.__PREBAKED_SPEC__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      assert.ok(m, 'Missing embedded window.__PREBAKED_SPEC__ JSON block');
      const parsedSpec = JSON.parse(m[1]);
      assert.equal(parsedSpec.title, mdTitle, 'CLI render-spec corrupted literal $$ or $& in embedded JSON!');
      assert.ok(parsedSpec.sourceDraft.plainText.includes('$$a+b$$'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
  return { title_roundtrip: mdTitle, html_compiler_checked: !skipHtmlCompiler };
});

// 2. TSFT-04 XSS sanitization & prototype-pollution / schema bounds guards
check('tsft_04_xss_svg_sanitization_and_prototype_guards', () => {
  // SVG sanitization
  const dirtySvg = '<svg onload="alert(1)"><script>evil()</script><foreignObject><div>hi</div></foreignObject><a xlink:href="javascript:alert(2)"><rect onmouseenter="steal()" width="10" height="10"/></a></svg>';
  const cleanSvg = sanitizeSvgMarkup(dirtySvg);
  assert.equal(/<script/i.test(cleanSvg), false);
  assert.equal(/<foreignObject/i.test(cleanSvg), false);
  assert.equal(/onload=/i.test(cleanSvg), false);
  assert.equal(/onmouseenter=/i.test(cleanSvg), false);
  assert.equal(/javascript:/i.test(cleanSvg), false);

  // HTML escaping
  const escaped = escapeHtml('<img src=x onerror="alert(1)">');
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);

  // HTML copy draft with embedded script & onerror payload must keep literal custody hash without copying script body as executable or corrupting structure
  const maliciousHtml = '<html><head><title>Safe &lt;Title&gt;</title><style>.a{color:red}</style><script>window.__xss=1</script></head><body><h1>Hero Headline</h1><img src=x onerror="alert(9)"><p>Body prose with $$ and $&.</p></body></html>';
  const compiledHtml = compileFromInput(maliciousHtml);
  assert.equal(compiledHtml.detectedFormat, 'RENDERED_HTML_COPY_DRAFT');
  assert.equal(compiledHtml.spec.sourceDraft.sourceCustody.extraction_boundary, 'STATIC_REGEX_TEXT_EXTRACTION_NOT_HTML_SANDBOX');
  assert.equal(compiledHtml.spec.sourceDraft.plainText.includes('window.__xss'), false, 'Script body must be stripped from plainText');

  // Prototype-pollution JSON must throw explicitly
  const protoJson = '{"__proto__":{"polluted":true},"title":"Safe"}';
  assert.throws(() => compileFromInput(protoJson), /FORBIDDEN_SPEC_KEY:__proto__/);
  assert.throws(() => normalizeExhibitionSpec(JSON.parse('{"floor":{"constructor":{"prototype":{"x":1}}}}')), /FORBIDDEN_SPEC_KEY:constructor/);

  // Oversized payload > 512 KB must throw explicitly
  const huge = 'A'.repeat(MAX_SPEC_JSON_BYTES + 32);
  assert.throws(() => compileFromInput(huge), /INGEST_INPUT_TOO_LARGE/);

  // Invalid optic/register/room should normalize safely without executing arbitrary values
  const weirdSpec = normalizeExhibitionSpec({
    register: 'INVALID_REG',
    floor: { underlightOptic: 'BAD_OPTIC', initialSigmaActual: [999, -999] },
    rooms: [{ id: 'featured', title: '<script>x</script>Fine', subtitle: 'Sub' }]
  });
  assert.equal(weirdSpec.register, 'WILD_RAVE');
  assert.equal(weirdSpec.floor.underlightOptic, 'GRADIENT_CAUSTIC');
  assert.ok(Math.hypot(weirdSpec.floor.initialSigmaActual[0], weirdSpec.floor.initialSigmaActual[1]) <= 1.48);

  return { prototype_guard: 'PASS', oversize_guard: 'PASS', svg_sanitized: true };
});

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
