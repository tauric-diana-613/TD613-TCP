#!/usr/bin/env node
/**
 * Edition Continuity Verification Profile (`TSFT-11`).
 *
 * Extends Sovereign Capabilities (`verify/verify_capabilities.mjs`) with *The Same Floor Twice*
 * edition checks: fresh offline HTML digest, CSP & zero external URLs, bundled OFL-1.1 notices,
 * living typography + register jewel, and zero OS-username path leakage.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { computeBundleSourceDigest, crawlEntryModules } from '../build/edition-identity.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const results = {
  schema: 'wildfield.same-floor.verify-edition/v2',
  profile: 'EDITION_CONTINUITY_AND_CAPABILITIES',
  steps: [],
  empirical_credit: 0
};

// 1. Run all Sovereign Computational Capabilities first (requiring full TSFT shell & HTML compiler checks)
const capJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'verify_capabilities.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(capJson.overall, 'PASS');
assert.equal(capJson.html_compiler_checks, 'PASS', 'verify_edition.mjs requires full TSFT HTML compiler verification');
results.steps.push({ name: 'sovereign_capabilities_profile', pass: true, substeps: capJson.steps.length });

// 1b. Full OPERAHOUSE shell-free descendant verification (including shell-withholding and broken-op negative controls)
const opFullJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'verify_operahouse.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(opFullJson.overall, 'PASS');
results.steps.push({ name: 'operahouse_full_isolation_and_optical_acceptance', pass: true, substeps: opFullJson.steps.length });

// 1c. Edition-specific V6.2 regression checks (3D couture, Dancer Aether, async shader compile, 48 MiB cache, Room III Armoire & mobile reset)
const regJson = JSON.parse(execFileSync(process.execPath, [path.join(rootDir, 'verify', 'test_v62_regressions.mjs')], { cwd: rootDir, encoding: 'utf8' }));
assert.equal(regJson.overall, 'PASS');
results.steps.push({ name: 'v62_edition_regressions', pass: true });

// 2. Verify fresh offline bundle, integrity sidecar, CSP & zero external URLs
const htmlPath = path.join(rootDir, 'dist', 'The_Same_Floor_Twice_v6.2.0.html');
const integrityPath = `${htmlPath}.integrity.json`;
const htmlBytes = fs.readFileSync(htmlPath);
const html = htmlBytes.toString('utf8');
const liveDigest = computeBundleSourceDigest(rootDir, crawlEntryModules(rootDir)).source_edition_sha256;
const metaShaMatch = html.match(/<meta\s+name="tsft-source-sha256"\s+content="([0-9a-f]{64})"/i);
assert.ok(metaShaMatch && metaShaMatch[1] === liveDigest, `Bundle tsft-source-sha256 mismatch: bundle=${metaShaMatch?.[1]} live=${liveDigest}`);
assert.ok(fs.existsSync(integrityPath), 'Missing .integrity.json manifest next to offline HTML');
const intJson = JSON.parse(fs.readFileSync(integrityPath, 'utf8'));
const htmlSha = crypto.createHash('sha256').update(htmlBytes).digest('hex');
assert.equal(intJson.source_edition_sha256, liveDigest, 'Integrity manifest source digest mismatch');
assert.equal(intJson.html_sha256, htmlSha, 'Integrity manifest HTML byte SHA-256 mismatch');
assert.equal(intJson.html_bytes, htmlBytes.length, 'Integrity manifest HTML byte length mismatch');

assert.ok(/<meta\s+http-equiv="Content-Security-Policy"/i.test(html), 'Missing CSP meta tag in offline bundle');
assert.ok(!/<script[^>]+src=/i.test(html), 'External <script src=...> forbidden');
assert.ok(!/<link[^>]+href=["']https?:/i.test(html), 'External stylesheet forbidden');
assert.ok(!/@import\s+url\(/i.test(html), 'External CSS @import forbidden');
assert.ok(!/https?:\/\/fonts\.(googleapis|gstatic)\.com/i.test(html), 'External Google Fonts URL forbidden');

results.steps.push({
  name: 'offline_bundle_freshness_integrity_and_csp',
  pass: true,
  bytes: htmlBytes.length,
  source_edition_sha256: liveDigest,
  sha256: htmlSha
});

// 3. Offline OFL-1.1 fonts, embedded license notice inside standalone HTML (TSFT-14.1), living typography + register jewel
const oflPath = path.join(rootDir, 'src', 'fonts', 'OFL-1.1.txt');
const thirdPartyPath = path.join(rootDir, 'THIRD_PARTY_LICENSES.md');
assert.ok(fs.existsSync(oflPath), 'Missing src/fonts/OFL-1.1.txt');
assert.ok(fs.existsSync(thirdPartyPath), 'Missing THIRD_PARTY_LICENSES.md');
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(oflPath)).digest('hex'), 'a76abf002c49097d146e86740a3105a5d00450b1592e820a1109a8c5680cd697');

const licMatch = html.match(/window\.__TSFT_LICENSES__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
assert.ok(licMatch, 'Missing embedded window.__TSFT_LICENSES__ in standalone HTML');
const licObj = JSON.parse(licMatch[1]);
assert.equal(
  crypto.createHash('sha256').update(licObj.ofl_1_1, 'utf8').digest('hex'),
  'a76abf002c49097d146e86740a3105a5d00450b1592e820a1109a8c5680cd697',
  'Standalone HTML embedded OFL-1.1 text must match verbatim OFL-1.1.txt SHA-256'
);
assert.ok(licObj.third_party_notices && licObj.third_party_notices.includes('SIL Open Font License'), 'Missing third-party notices inside standalone HTML');

const cssText = fs.readFileSync(path.join(rootDir, 'src', 'styles', 'exhibition.css'), 'utf8');
const woff2Count = (html.match(/data:font\/woff2;base64,/g) || []).length;
assert.ok(woff2Count >= 7, `Expected >= 7 offline WOFF2 faces, found ${woff2Count}`);
assert.ok(html.includes('createRegisterJewel') && html.includes('Take Instrument ↓') && html.includes('createExhibitionGuide'), 'Missing living register jewel, exhibition guide, or Take Instrument threshold');
assert.ok(!/border-radius\s*:\s*999px/i.test(cssText), 'Generic 999px pill radius forbidden in edition stylesheet');
results.steps.push({ name: 'edition_typography_register_jewel_and_ofl', pass: true, embedded_woff2_faces: woff2Count });

// 4. OS-username path hygiene check across source & bundled HTML (never emit raw OS user folder name!)
const rawUser = os.userInfo().username;
if (rawUser && rawUser.length >= 3) {
  const reUser = new RegExp(`[/\\\\]Users[/\\\\]${rawUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
  assert.equal(reUser.test(html), false, 'Bundled HTML leaked raw OS user directory path');
}
results.steps.push({ name: 'path_hygiene_check', pass: true });

results.overall = 'PASS';
console.log(JSON.stringify(results, null, 2));
