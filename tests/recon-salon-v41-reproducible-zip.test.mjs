import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  DEFAULT_SOURCE_DATE_EPOCH,
  REQUIRED_CROSS_OS_WITNESS_FILES,
  ZIP_MEMBER_FLOORS,
  buildDeterministicZip,
  dosDateTimeFromEpoch,
  validateReturnPackageZipFloors,
} from '../scripts/build-thoma-v41-return-package.mjs';

function listZipCentralDirectoryMembers(buf) {
  const names = [];
  let eocdOff = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOff = i;
      break;
    }
  }
  assert.ok(eocdOff >= 0, 'ZIP EOCD signature must exist');
  const cdCount = buf.readUInt16LE(eocdOff + 10);
  let off = buf.readUInt32LE(eocdOff + 16);
  for (let i = 0; i < cdCount; i += 1) {
    assert.equal(buf.readUInt32LE(off), 0x02014b50);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    names.push(buf.subarray(off + 46, off + 46 + nameLen).toString('utf8'));
    off += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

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

test('RPB-37 / RPB-B-27: return-package builder fails closed on dropped cross-OS witnesses, dropped external comparator, or ZIP member-floor regression', () => {
  assert.equal(REQUIRED_CROSS_OS_WITNESS_FILES.length, 8);
  assert.equal(ZIP_MEMBER_FLOORS['TD613_THOMA_V4.1_Qualification_Evidence.zip'], 24);
  assert.equal(ZIP_MEMBER_FLOORS['TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip'], 9);
  assert.equal(ZIP_MEMBER_FLOORS['TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip'], 13);

  // Positive control: meeting or exceeding member floors passes
  assert.equal(
    validateReturnPackageZipFloors({
      'TD613_THOMA_V4.1_Qualification_Evidence.zip': { member_count: 26 },
      'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': { member_count: 9 },
      'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': { member_count: 13 },
    }),
    true,
  );

  // Negative controls: shrinking Qualification (18 < 24) or Empirical (8 < 9) or Adversarial (12 < 13) throws fail-closed
  assert.throws(() => validateReturnPackageZipFloors({
    'TD613_THOMA_V4.1_Qualification_Evidence.zip': { member_count: 18 },
    'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': { member_count: 9 },
    'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': { member_count: 13 },
  }), /RETURN_PACKAGE_ZIP_MEMBER_FLOOR_VIOLATION:TD613_THOMA_V4\.1_Qualification_Evidence\.zip/);

  assert.throws(() => validateReturnPackageZipFloors({
    'TD613_THOMA_V4.1_Qualification_Evidence.zip': { member_count: 24 },
    'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': { member_count: 8 },
    'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': { member_count: 13 },
  }), /RETURN_PACKAGE_ZIP_MEMBER_FLOOR_VIOLATION:TD613_THOMA_V4\.1_Empirical_Distinction_Evidence\.zip/);

  assert.throws(() => validateReturnPackageZipFloors({
    'TD613_THOMA_V4.1_Qualification_Evidence.zip': { member_count: 24 },
    'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': { member_count: 9 },
    'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': { member_count: 12 },
  }), /RETURN_PACKAGE_ZIP_MEMBER_FLOOR_VIOLATION:TD613_THOMA_V4\.1_Adversarial_Qualification_Evidence\.zip/);

  // Explicit --allow-partial-os-witnesses opt-in lowers ONLY Qualification floor by 8 while keeping Empirical >= 9
  assert.equal(
    validateReturnPackageZipFloors({
      'TD613_THOMA_V4.1_Qualification_Evidence.zip': { member_count: 18 },
      'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip': { member_count: 9 },
      'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip': { member_count: 13 },
    }, { allowPartialOsWitnesses: true }),
    true,
  );

  // Source-contract check: EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json is required (loadEntry), never optional
  const builderSrc = fs.readFileSync(path.join(process.cwd(), 'scripts', 'build-thoma-v41-return-package.mjs'), 'utf8');
  assert.match(builderSrc, /loadEntry\('EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1\.json'/);
  assert.doesNotMatch(builderSrc, /loadOptionalEntry\('EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1\.json'/);
  for (const wFile of REQUIRED_CROSS_OS_WITNESS_FILES) {
    assert.ok(builderSrc.includes(`loadCrossOsWitness('${wFile}'`), `Expected fail-closed loadCrossOsWitness for ${wFile}`);
  }

  // If the local clean-room return directory is materialized on this host, verify live ZIP member floors & required files directly
  const returnDir = 'C:\\tawmi\\clean-room\\thoma-v4.1-return';
  const qualZip = path.join(returnDir, 'TD613_THOMA_V4.1_Qualification_Evidence.zip');
  const empZip = path.join(returnDir, 'TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip');
  const advZip = path.join(returnDir, 'TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip');
  if (fs.existsSync(qualZip) && fs.existsSync(empZip) && fs.existsSync(advZip)) {
    const qMembers = listZipCentralDirectoryMembers(fs.readFileSync(qualZip));
    const eMembers = listZipCentralDirectoryMembers(fs.readFileSync(empZip));
    const aMembers = listZipCentralDirectoryMembers(fs.readFileSync(advZip));
    assert.ok(qMembers.length >= 24, `Qualification ZIP expected >= 24 members, got ${qMembers.length}`);
    assert.ok(eMembers.length >= 9, `Empirical Distinction ZIP expected >= 9 members, got ${eMembers.length}`);
    assert.ok(aMembers.length >= 13, `Adversarial ZIP expected >= 13 members, got ${aMembers.length}`);
    assert.ok(eMembers.includes('EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json'), 'Empirical Distinction ZIP must include EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json');
    for (const wFile of REQUIRED_CROSS_OS_WITNESS_FILES) {
      assert.ok(qMembers.includes(wFile), `Qualification ZIP must include ${wFile}`);
    }
  }
});
