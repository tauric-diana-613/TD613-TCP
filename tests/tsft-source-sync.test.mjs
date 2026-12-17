import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('unpacked TSFT source-of-truth builds byte-for-byte identical publication artifacts', () => {
  const out = execFileSync(process.execPath, [path.join(repoRoot, 'scripts', 'check-tsft-sync.mjs')], {
    cwd: repoRoot,
    encoding: 'utf8'
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.status, 'PASS');
  assert.equal(parsed.edition, 'v6.1.0');
});
