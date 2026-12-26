import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';

import {
  DEFAULT_SOURCE_DATE_EPOCH,
  buildDeterministicZip,
  dosDateTimeFromEpoch,
} from '../scripts/build-thoma-v41-return-package.mjs';

test('RPB-B-26: buildDeterministicZip produces bit-identical SHA-256 across shuffled entry order & UTC SOURCE_DATE_EPOCH', () => {
  const e1 = [
    { name: 'z_last.json', data: Buffer.from('{"k":1}\n', 'utf8') },
    { name: 'a_first.txt', data: Buffer.from('td613 deterministic\n', 'utf8') },
    { name: 'sub\\nested.md', data: Buffer.from('# Nested\n', 'utf8') },
  ];
  const e2 = [
    { name: 'sub/nested.md', data: Buffer.from('# Nested\n', 'utf8') },
    { name: 'z_last.json', data: Buffer.from('{"k":1}\n', 'utf8') },
    { name: 'a_first.txt', data: Buffer.from('td613 deterministic\n', 'utf8') },
  ];

  const b1 = buildDeterministicZip(e1, { sourceDateEpoch: DEFAULT_SOURCE_DATE_EPOCH });
  const b2 = buildDeterministicZip(e2, { sourceDateEpoch: DEFAULT_SOURCE_DATE_EPOCH });
  assert.ok(b1.equals(b2), 'Shuffled entries with normalized slash paths must produce bit-identical ZIP bytes');

  const h1 = crypto.createHash('sha256').update(b1).digest('hex');
  const h2 = crypto.createHash('sha256').update(b2).digest('hex');
  assert.equal(h1, h2);

  // Changing SOURCE_DATE_EPOCH updates UTC DOS date/time deterministically
  const dtDefault = dosDateTimeFromEpoch(DEFAULT_SOURCE_DATE_EPOCH);
  const dtLater = dosDateTimeFromEpoch(DEFAULT_SOURCE_DATE_EPOCH + 86400);
  assert.notEqual(dtDefault.dosDate, dtLater.dosDate);
  const b3 = buildDeterministicZip(e1, { sourceDateEpoch: DEFAULT_SOURCE_DATE_EPOCH + 86400 });
  assert.equal(b1.equals(b3), false);
});
