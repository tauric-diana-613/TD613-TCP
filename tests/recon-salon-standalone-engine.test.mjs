import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const shimUrl = pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'node-crypto-shim.js')).href;
const bufUrl = pathToFileURL(path.join(root, 'app', 'wild-field', 'recon-salon', 'standalone', 'buffer-shim.js')).href;
const { default: shim } = await import(shimUrl);

test('standalone crypto shim matches real node:crypto byte-for-byte', () => {
  for (const len of [0, 1, 55, 56, 64, 111, 112, 128, 300]) {
    const data = nodeCrypto.randomBytes(len);
    for (const h of ['sha256', 'sha512']) {
      assert.equal(shim.createHash(h).update(data).digest('hex'), nodeCrypto.createHash(h).update(data).digest('hex'), `${h}/${len}`);
      const key = nodeCrypto.randomBytes(len % 150);
      assert.equal(shim.createHmac(h, key).update(data).digest('hex'), nodeCrypto.createHmac(h, key).update(data).digest('hex'), `hmac-${h}/${len}`);
    }
  }
  assert.equal(
    shim.pbkdf2Sync('mnemonic words', 'mnemonicTD613', 2048, 64, 'sha512').toString('hex'),
    nodeCrypto.pbkdf2Sync('mnemonic words', 'mnemonicTD613', 2048, 64, 'sha512').toString('hex'),
  );
  const salt = nodeCrypto.randomBytes(16);
  assert.equal(
    shim.scryptSync('pw-test', salt, 32, { N: 32768, r: 8, p: 1 }).toString('hex'),
    nodeCrypto.scryptSync('pw-test', salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex'),
  );
  for (let i = 0; i < 4; i += 1) {
    const priv = nodeCrypto.randomBytes(32);
    const a = shim.createECDH('secp256k1'); a.setPrivateKey(priv);
    const b = nodeCrypto.createECDH('secp256k1'); b.setPrivateKey(priv);
    assert.equal(a.getPublicKey(null, 'compressed').toString('hex'), b.getPublicKey(null, 'compressed').toString('hex'));
    assert.equal(a.getPublicKey(null, 'uncompressed').toString('hex'), b.getPublicKey(null, 'uncompressed').toString('hex'));
  }
  const pre = Buffer.from('302e020100300506032b657004220420', 'hex');
  for (let i = 0; i < 3; i += 1) {
    const seed = nodeCrypto.randomBytes(32);
    const der = Buffer.concat([pre, seed]);
    const msg = nodeCrypto.randomBytes(40);
    const sp = shim.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
    const np = nodeCrypto.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
    assert.equal(shim.createPublicKey(sp).export({ type: 'spki', format: 'der' }).toString('hex'), nodeCrypto.createPublicKey(np).export({ type: 'spki', format: 'der' }).toString('hex'));
    const sig = shim.sign(null, msg, sp);
    assert.equal(sig.toString('hex'), nodeCrypto.sign(null, msg, np).toString('hex'));
    assert.equal(shim.verify(null, msg, shim.createPublicKey(sp), sig), true);
    assert.equal(shim.verify(null, Buffer.from('x'), shim.createPublicKey(sp), sig), false);
  }
  const key = nodeCrypto.randomBytes(32); const iv = nodeCrypto.randomBytes(12); const pt = nodeCrypto.randomBytes(75);
  const sc = shim.createCipheriv('aes-256-gcm', key, iv); sc.setAAD(Buffer.from('aad'));
  const sct = Buffer.concat([sc.update(pt), sc.final()]); const stag = sc.getAuthTag();
  const nc = nodeCrypto.createCipheriv('aes-256-gcm', key, iv); nc.setAAD(Buffer.from('aad'));
  const nct = Buffer.concat([nc.update(pt), nc.final()]);
  assert.equal(sct.toString('hex'), nct.toString('hex'));
  assert.equal(stag.toString('hex'), nc.getAuthTag().toString('hex'));
  const sd = shim.createDecipheriv('aes-256-gcm', key, iv); sd.setAAD(Buffer.from('aad')); sd.setAuthTag(nc.getAuthTag());
  assert.equal(Buffer.concat([sd.update(nct), sd.final()]).toString('hex'), pt.toString('hex'));
  const bad = shim.createDecipheriv('aes-256-gcm', key, iv); bad.setAAD(Buffer.from('aad')); bad.setAuthTag(Buffer.alloc(16));
  bad.update(nct);
  assert.throws(() => bad.final());
});

test('House of Many Addresses engine passes all published vectors with NO Buffer and NO node:crypto (browser conditions)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td613-standalone-'));
  try {
    for (const f of ['crypto-profiles.mjs', 'live-operator-crypto.mjs', 'bip39-english-wordlist.mjs']) {
      const src = fs.readFileSync(path.join(root, 'native', 'house-secret-boundary', f), 'utf8').replace("from 'node:crypto'", `from '${shimUrl}'`);
      fs.writeFileSync(path.join(dir, f), src);
    }
    const runner = path.join(dir, 'run.mjs');
    fs.writeFileSync(runner, `
      delete globalThis.Buffer;
      if (typeof globalThis.Buffer !== 'undefined') throw new Error('Buffer still present');
      await import('${bufUrl}');
      const a = await import('./crypto-profiles.mjs');
      const b = await import('./live-operator-crypto.mjs');
      const r1 = a.verifyPublishedCryptoVectors();
      const r2 = b.verifyLiveOperatorCryptoVectors();
      console.log(JSON.stringify({ r1: r1.all_passed, n1: r1.vector_count, r2: r2.all_passed, n2: r2.vector_count }));
    `);
    const res = spawnSync(process.execPath, [runner], { encoding: 'utf8', timeout: 240000 });
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout.trim().split('\n').pop());
    assert.deepEqual(out, { r1: true, n1: 16, r2: true, n2: 20 });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
