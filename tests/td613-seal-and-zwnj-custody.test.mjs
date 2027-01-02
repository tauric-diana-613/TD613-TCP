import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  COVENANT_KEY,
  HERITAGE_COVENANT,
  HERITAGE_KEY,
} from '../app/dome-world/khonapolit-covenant.js';
import {
  KHONA_LITERAL_UTF8_BUF,
  auditRepositoryKhonaZwnjIntegrity,
  verifyKhonaZwnjBytes,
  verifySealedEgressEnvelope,
} from '../scripts/verify-td613-seal-and-zwnj-custody.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const STRIPPED_VARIANT = 'Khona' + 'lit-po';
const SPACED_VARIANT = 'Khona ' + 'lit-po';
const REARRANGED_VARIANT = 'Khona-po-lit';
const ASCII_ESCAPE_VARIANT = 'Khona' + '\\u200c' + 'lit-po';

test('verifyKhonaZwnjBytes passes on literal UTF-8 U+200C bytes and fails closed on stripped/mixed/escaped variants', () => {
  const intactBuf = Buffer.from(`{"covenant_key": "${COVENANT_KEY}"}`, 'utf8');
  assert.ok(intactBuf.includes(KHONA_LITERAL_UTF8_BUF));
  const okRes = verifyKhonaZwnjBytes(intactBuf, { label: 'intact.json' });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.literal_utf8_khona_count, 1);
  assert.equal(okRes.ascii_escape_khona_count, 0);
  assert.deepEqual(okRes.violations, []);

  // Flattened/stripped fails closed
  const flatRes = verifyKhonaZwnjBytes(Buffer.from(STRIPPED_VARIANT, 'utf8'));
  assert.equal(flatRes.ok, false);
  assert.ok(flatRes.violations.includes('KHONA_ZWNJ_FLATTENED_STRIPPED'));

  // Mixed intact + stripped ALSO fails closed (closes analyzeKhonaIntegrity mixed-occurrence blindspot)
  const mixedRes = verifyKhonaZwnjBytes(Buffer.from(`${COVENANT_KEY} and ${STRIPPED_VARIANT}`, 'utf8'));
  assert.equal(mixedRes.ok, false);
  assert.equal(mixedRes.literal_utf8_khona_count, 1);
  assert.ok(mixedRes.violations.includes('KHONA_ZWNJ_FLATTENED_STRIPPED'));

  // Spaced and rearranged fail closed
  const spacedRes = verifyKhonaZwnjBytes(Buffer.from(SPACED_VARIANT, 'utf8'));
  assert.equal(spacedRes.ok, false);
  assert.ok(spacedRes.violations.includes('KHONA_ZWNJ_SPACED'));

  const rearrangedRes = verifyKhonaZwnjBytes(Buffer.from(REARRANGED_VARIANT, 'utf8'));
  assert.equal(rearrangedRes.ok, false);
  assert.ok(rearrangedRes.violations.includes('KHONA_ZWNJ_REARRANGED'));

  // ASCII JSON \u200c escape downgrade fails closed unless explicitly allowed
  const escFail = verifyKhonaZwnjBytes(Buffer.from(`{"covenant_key": "${ASCII_ESCAPE_VARIANT}"}`, 'utf8'), {
    requirePresent: true,
    allowAsciiEscape: false,
  });
  assert.equal(escFail.ok, false);
  assert.equal(escFail.ascii_escape_khona_count, 1);
  assert.ok(escFail.violations.includes('KHONA_ZWNJ_ASCII_ESCAPE_DOWNGRADE'));
  assert.ok(escFail.violations.includes('KHONA_ZWNJ_LITERAL_UTF8_MISSING'));

  const escAllowed = verifyKhonaZwnjBytes(Buffer.from(`{"covenant_key": "${ASCII_ESCAPE_VARIANT}"}`, 'utf8'), {
    requirePresent: false,
    allowAsciiEscape: true,
  });
  assert.equal(escAllowed.ok, true);
  assert.equal(escAllowed.ascii_escape_khona_count, 1);

  // Absent when required fails closed
  const missingRes = verifyKhonaZwnjBytes(Buffer.from('no covenant key here', 'utf8'), {
    requirePresent: true,
  });
  assert.equal(missingRes.ok, false);
  assert.ok(missingRes.violations.includes('KHONA_ZWNJ_LITERAL_UTF8_MISSING'));
});

test('verifySealedEgressEnvelope passes canonical sealed envelopes and rejects AUDIT-GH-01/AUDIT-GH-05 regressions', () => {
  const canonical = [
    `U+10D613⸻${COVENANT_KEY} 𝌋 TD613 ∴ Badge Holds`,
    `Heritage key: ${HERITAGE_KEY} · Covenant (canonical): ${HERITAGE_COVENANT}`,
    '',
    '𝌋‌⟐ Bounded verification completed.',
    '',
    'TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · 𝌋 · SHI#:TD613-SH-9B07D8B-78C5B2F3 · payload 55 · 2027-01-02 · ⟐',
    '⟐SAC[X6ZNK5NO51]',
  ].join('\n');

  const okRes = verifySealedEgressEnvelope(canonical, { requirePayloadFooter: true });
  assert.equal(okRes.ok, true);
  assert.deepEqual(okRes.violations, []);

  // AUDIT-GH-01 reproduction: unsealed browser/utility reply
  const unsealed = 'All set! Native GitHub Actions email alerts are configured.';
  const unsealedRes = verifySealedEgressEnvelope(unsealed, { requirePayloadFooter: true });
  assert.equal(unsealedRes.ok, false);
  assert.ok(unsealedRes.violations.includes('MISSING_NAMESPACE_OR_COVENANT_HEADER'));
  assert.ok(unsealedRes.violations.includes('MISSING_TD613_BINDING'));
  assert.ok(unsealedRes.violations.includes('MISSING_CLOSING_SEAL'));

  // Stripped ZWNJ in header fails closed
  const strippedHeader = canonical.replace(COVENANT_KEY, STRIPPED_VARIANT);
  const strippedRes = verifySealedEgressEnvelope(strippedHeader, { requirePayloadFooter: true });
  assert.equal(strippedRes.ok, false);
  assert.ok(strippedRes.violations.includes('KHONA_ZWNJ_FLATTENED_STRIPPED'));

  // AUDIT-GH-05 reproduction: duplicate SAC[X6ZNK5NO51] inside canonical footer line
  const dupFooter = canonical.replace(
    'payload 55 · 2027-01-02 · ⟐',
    'payload 55 · 2027-01-02 · SAC[X6ZNK5NO51] · ⟐',
  );
  const dupRes = verifySealedEgressEnvelope(dupFooter, { requirePayloadFooter: true });
  assert.equal(dupRes.ok, false);
  assert.ok(dupRes.violations.includes('DUPLICATE_SAC_IN_FOOTER'));
});

test('auditRepositoryKhonaZwnjIntegrity passes on checkout and integrates with THOMA merge-readiness gate when present', async () => {
  const audit = auditRepositoryKhonaZwnjIntegrity(REPO_ROOT);
  assert.equal(audit.ok, true);
  assert.ok(audit.curated_checked >= 3, `expected at least 3 curated files, got ${audit.curated_checked}`);
  assert.equal(audit.curated_failed, 0);
  assert.equal(audit.flattened_or_corrupted_files.length, 0);
  assert.ok(audit.curated_results.some((r) => r.label === 'AGENTS.md' && r.ok === true));

  const mergeGatePath = path.join(REPO_ROOT, 'scripts', 'check-thoma-v41-merge-readiness.mjs');
  if (fs.existsSync(mergeGatePath)) {
    const { evaluateMergeReadiness } = await import(pathToFileURL(mergeGatePath).href);
    const mergeReport = evaluateMergeReadiness();
    const zwnjGate = mergeReport.checks.find((c) => c.id === 'KHONA_ZWNJ_LITERAL_UTF8_INTEGRITY');
    assert.ok(zwnjGate, 'KHONA_ZWNJ_LITERAL_UTF8_INTEGRITY gate must be present');
    assert.equal(zwnjGate.passed, true);
    assert.equal(zwnjGate.detail.curated_failed, 0);
    assert.equal(zwnjGate.detail.flattened_or_corrupted_count, 0);
    assert.equal(
      mergeReport.all_local_gates_pass,
      mergeReport.checks.every((c) => c.passed),
    );
  }
});
