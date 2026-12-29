// TD613 · Recon Salon · Standalone offline engine — pure-JS `node:crypto` subset.
// Lets the exact same House of Many Addresses modules run inside the standalone HTML file with
// zero network and zero native code. Covers: sha256, sha512, HMAC, PBKDF2, scrypt, secp256k1 ECDH
// public keys, Ed25519 (seed → pub / sign / verify), AES-256-GCM, randomBytes, timingSafeEqual.
// ripemd160 is intentionally absent: callers already fall back to their own pure implementation.
// Correctness is checked byte-for-byte against real node:crypto in tests/recon-salon-standalone-engine.test.mjs.

import { BufferShim } from './buffer-shim.js';

const Buf = globalThis.Buffer || BufferShim;
const toU8 = (x, enc = 'utf8') => {
  if (typeof x === 'string') return Uint8Array.from(Buf.from(x, enc));
  if (x instanceof Uint8Array) return Uint8Array.from(x);
  if (ArrayBuffer.isView(x)) return Uint8Array.from(new Uint8Array(x.buffer, x.byteOffset, x.byteLength));
  if (x instanceof ArrayBuffer) return Uint8Array.from(new Uint8Array(x));
  return Uint8Array.from(Buf.from(x));
};
const out = (u8) => Buf.from(u8);

// ---- constants derived exactly from primes (FIPS 180-4 definition) ----
function firstPrimes(n) {
  const ps = [];
  for (let c = 2; ps.length < n; c += 1) if (ps.every((p) => c % p)) ps.push(c);
  return ps;
}
function isqrt(n) {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2) + 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}
function icbrt(n) {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 3) + 1);
  for (;;) {
    const y = (2n * x + n / (x * x)) / 3n;
    if (y >= x) return x;
    x = y;
  }
}
const M32 = 0xffffffffn;
const M64 = (1n << 64n) - 1n;
const P80 = firstPrimes(80).map(BigInt);
const K256 = Uint32Array.from(P80.slice(0, 64).map((p) => Number(icbrt(p << 96n) & M32)));
const H256 = Uint32Array.from(P80.slice(0, 8).map((p) => Number(isqrt(p << 64n) & M32)));
const K512 = P80.map((p) => icbrt(p << 192n) & M64);
const H512 = P80.slice(0, 8).map((p) => isqrt(p << 128n) & M64);

function padMessage(data, block, lenBytes) {
  const len = data.length;
  const total = Math.ceil((len + 1 + lenBytes) / block) * block;
  const buf = new Uint8Array(total);
  buf.set(data);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  const bits = BigInt(len) * 8n;
  dv.setUint32(total - 8, Number(bits >> 32n), false);
  dv.setUint32(total - 4, Number(bits & M32), false);
  return buf;
}

function sha256Bytes(data) {
  const buf = padMessage(data, 64, 8);
  const dv = new DataView(buf.buffer);
  const h = Uint32Array.from(H256);
  const w = new Uint32Array(64);
  for (let off = 0; off < buf.length; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const a = w[i - 15];
      const b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  const o = new Uint8Array(32);
  const odv = new DataView(o.buffer);
  for (let i = 0; i < 8; i += 1) odv.setUint32(i * 4, h[i], false);
  return o;
}

const rotr64 = (x, n) => ((x >> n) | (x << (64n - n))) & M64;
function sha512Bytes(data) {
  const buf = padMessage(data, 128, 16);
  const dv = new DataView(buf.buffer);
  const h = [...H512];
  const w = new Array(80);
  for (let off = 0; off < buf.length; off += 128) {
    for (let i = 0; i < 16; i += 1) w[i] = dv.getBigUint64(off + i * 8, false);
    for (let i = 16; i < 80; i += 1) {
      const s0 = rotr64(w[i - 15], 1n) ^ rotr64(w[i - 15], 8n) ^ (w[i - 15] >> 7n);
      const s1 = rotr64(w[i - 2], 19n) ^ rotr64(w[i - 2], 61n) ^ (w[i - 2] >> 6n);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) & M64;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 80; i += 1) {
      const S1 = rotr64(e, 14n) ^ rotr64(e, 18n) ^ rotr64(e, 41n);
      const ch = (e & f) ^ (~e & M64 & g);
      const t1 = (hh + S1 + ch + K512[i] + w[i]) & M64;
      const S0 = rotr64(a, 28n) ^ rotr64(a, 34n) ^ rotr64(a, 39n);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) & M64;
      hh = g; g = f; f = e; e = (d + t1) & M64; d = c; c = b; b = a; a = (t1 + t2) & M64;
    }
    const v = [a, b, c, d, e, f, g, hh];
    for (let i = 0; i < 8; i += 1) h[i] = (h[i] + v[i]) & M64;
  }
  const o = new Uint8Array(64);
  const odv = new DataView(o.buffer);
  for (let i = 0; i < 8; i += 1) odv.setBigUint64(i * 8, h[i], false);
  return o;
}

const HASHES = { sha256: { fn: sha256Bytes, block: 64 }, sha512: { fn: sha512Bytes, block: 128 } };
const cat = (...parts) => {
  const o = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) { o.set(p, off); off += p.length; }
  return o;
};

function hmacBytes(name, key, msg) {
  const { fn, block } = HASHES[name];
  let k = key.length > block ? fn(key) : key;
  const kp = new Uint8Array(block);
  kp.set(k);
  const ipad = kp.map((b) => b ^ 0x36);
  const opad = kp.map((b) => b ^ 0x5c);
  return fn(cat(opad, fn(cat(ipad, msg))));
}

function pbkdf2Bytes(name, pw, salt, iterations, dkLen) {
  const hLen = HASHES[name].fn(new Uint8Array(0)).length;
  const blocks = Math.ceil(dkLen / hLen);
  const dk = new Uint8Array(blocks * hLen);
  for (let i = 1; i <= blocks; i += 1) {
    const idx = new Uint8Array(4);
    new DataView(idx.buffer).setUint32(0, i, false);
    let u = hmacBytes(name, pw, cat(salt, idx));
    const t = Uint8Array.from(u);
    for (let j = 1; j < iterations; j += 1) {
      u = hmacBytes(name, pw, u);
      for (let k = 0; k < t.length; k += 1) t[k] ^= u[k];
    }
    dk.set(t, (i - 1) * hLen);
  }
  return dk.subarray(0, dkLen);
}

// ---- scrypt (RFC 7914) ----
const rotl = (v, n) => (v << n) | (v >>> (32 - n));
function salsa8(b) {
  const x = Int32Array.from(b);
  for (let i = 0; i < 8; i += 2) {
    x[4] ^= rotl((x[0] + x[12]) | 0, 7); x[8] ^= rotl((x[4] + x[0]) | 0, 9);
    x[12] ^= rotl((x[8] + x[4]) | 0, 13); x[0] ^= rotl((x[12] + x[8]) | 0, 18);
    x[9] ^= rotl((x[5] + x[1]) | 0, 7); x[13] ^= rotl((x[9] + x[5]) | 0, 9);
    x[1] ^= rotl((x[13] + x[9]) | 0, 13); x[5] ^= rotl((x[1] + x[13]) | 0, 18);
    x[14] ^= rotl((x[10] + x[6]) | 0, 7); x[2] ^= rotl((x[14] + x[10]) | 0, 9);
    x[6] ^= rotl((x[2] + x[14]) | 0, 13); x[10] ^= rotl((x[6] + x[2]) | 0, 18);
    x[3] ^= rotl((x[15] + x[11]) | 0, 7); x[7] ^= rotl((x[3] + x[15]) | 0, 9);
    x[11] ^= rotl((x[7] + x[3]) | 0, 13); x[15] ^= rotl((x[11] + x[7]) | 0, 18);
    x[1] ^= rotl((x[0] + x[3]) | 0, 7); x[2] ^= rotl((x[1] + x[0]) | 0, 9);
    x[3] ^= rotl((x[2] + x[1]) | 0, 13); x[0] ^= rotl((x[3] + x[2]) | 0, 18);
    x[6] ^= rotl((x[5] + x[4]) | 0, 7); x[7] ^= rotl((x[6] + x[5]) | 0, 9);
    x[4] ^= rotl((x[7] + x[6]) | 0, 13); x[5] ^= rotl((x[4] + x[7]) | 0, 18);
    x[11] ^= rotl((x[10] + x[9]) | 0, 7); x[8] ^= rotl((x[11] + x[10]) | 0, 9);
    x[9] ^= rotl((x[8] + x[11]) | 0, 13); x[10] ^= rotl((x[9] + x[8]) | 0, 18);
    x[12] ^= rotl((x[15] + x[14]) | 0, 7); x[13] ^= rotl((x[12] + x[15]) | 0, 9);
    x[14] ^= rotl((x[13] + x[12]) | 0, 13); x[15] ^= rotl((x[14] + x[13]) | 0, 18);
  }
  for (let i = 0; i < 16; i += 1) b[i] = (b[i] + x[i]) | 0;
}
function blockMix(B, r) {
  const X = B.slice((2 * r - 1) * 16, 2 * r * 16);
  const Y = new Int32Array(B.length);
  for (let i = 0; i < 2 * r; i += 1) {
    for (let j = 0; j < 16; j += 1) X[j] ^= B[i * 16 + j];
    salsa8(X);
    Y.set(X, ((i & 1) ? (r + (i >> 1)) : (i >> 1)) * 16);
  }
  B.set(Y);
}
function scryptBytes(pw, salt, dkLen, N, r, p) {
  const B = pbkdf2Bytes('sha256', pw, salt, 1, p * 128 * r);
  const words = 32 * r;
  for (let pi = 0; pi < p; pi += 1) {
    const chunk = B.subarray(pi * 128 * r, (pi + 1) * 128 * r);
    const dv = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    const x = new Int32Array(words);
    for (let i = 0; i < words; i += 1) x[i] = dv.getInt32(i * 4, true);
    const V = new Int32Array(words * N);
    for (let i = 0; i < N; i += 1) { V.set(x, i * words); blockMix(x, r); }
    for (let i = 0; i < N; i += 1) {
      const j = (x[(2 * r - 1) * 16] >>> 0) & (N - 1);
      for (let k = 0; k < words; k += 1) x[k] ^= V[j * words + k];
      blockMix(x, r);
    }
    for (let i = 0; i < words; i += 1) dv.setInt32(i * 4, x[i], true);
  }
  return pbkdf2Bytes('sha256', pw, B, 1, dkLen);
}

// ---- secp256k1 public keys (Jacobian) ----
const SP = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2Fn;
const SN = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
const GX = 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n;
const GY = 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n;
const md = (a, m = SP) => { const r = a % m; return r >= 0n ? r : r + m; };
function inv(a, m = SP) {
  let [t, nt, r, nr] = [0n, 1n, m, md(a, m)];
  while (nr) { const q = r / nr; [t, nt] = [nt, t - q * nt]; [r, nr] = [nr, r - q * nr]; }
  return t < 0n ? t + m : t;
}
function jdbl([X, Y, Z]) {
  if (Y === 0n || Z === 0n) return [0n, 1n, 0n];
  const A = md(X * X); const B = md(Y * Y); const C = md(B * B);
  const D = md(2n * (md((X + B) * (X + B)) - A - C)); const E = 3n * A; const F = md(E * E);
  const X3 = md(F - 2n * D);
  return [X3, md(E * (D - X3) - 8n * C), md(2n * Y * Z)];
}
function jadd(p1, p2) {
  if (p1[2] === 0n) return p2;
  if (p2[2] === 0n) return p1;
  const [X1, Y1, Z1] = p1; const [X2, Y2, Z2] = p2;
  const Z1Z1 = md(Z1 * Z1); const Z2Z2 = md(Z2 * Z2);
  const U1 = md(X1 * Z2Z2); const U2 = md(X2 * Z1Z1);
  const S1 = md(Y1 * Z2 * Z2Z2); const S2 = md(Y2 * Z1 * Z1Z1);
  const H = md(U2 - U1); const R = md(S2 - S1);
  if (H === 0n) return R === 0n ? jdbl(p1) : [0n, 1n, 0n];
  const H2 = md(H * H); const H3 = md(H * H2); const V = md(U1 * H2);
  const X3 = md(R * R - H3 - 2n * V);
  return [X3, md(R * (V - X3) - S1 * H3), md(H * Z1 * Z2)];
}
function secpMulBase(k) {
  let res = [0n, 1n, 0n]; let add = [GX, GY, 1n];
  for (let s = md(k, SN); s > 0n; s >>= 1n) { if (s & 1n) res = jadd(res, add); add = jdbl(add); }
  const zi = inv(res[2]);
  const zi2 = md(zi * zi);
  return [md(res[0] * zi2), md(res[1] * zi2 * zi)];
}
const bytesToBig = (u8) => u8.reduce((a, b) => (a << 8n) | BigInt(b), 0n);
const bigToBytes = (n, len) => { const o = new Uint8Array(len); let c = n; for (let i = len - 1; i >= 0; i -= 1) { o[i] = Number(c & 255n); c >>= 8n; } return o; };

function createECDH(curve) {
  if (curve !== 'secp256k1') throw new Error('ECDH_CURVE_UNSUPPORTED');
  let priv = null;
  return {
    setPrivateKey(k) {
      const u = toU8(k);
      const s = bytesToBig(u);
      if (u.length !== 32 || s <= 0n || s >= SN) throw new Error('ERR_CRYPTO_INVALID_KEYTYPE');
      priv = Uint8Array.from(u);
    },
    getPublicKey(_enc, format = 'uncompressed') {
      if (!priv) throw new Error('ERR_CRYPTO_INVALID_STATE');
      const [x, y] = secpMulBase(bytesToBig(priv));
      if (format === 'compressed') return out(cat(Uint8Array.of(y & 1n ? 3 : 2), bigToBytes(x, 32)));
      return out(cat(Uint8Array.of(4), bigToBytes(x, 32), bigToBytes(y, 32)));
    },
  };
}

// ---- Ed25519 ----
const EP = (1n << 255n) - 19n;
const EL = (1n << 252n) + 27742317777372353535851937790883648493n;
const ED = md(-121665n * inv(121666n, EP), EP);
const emod = (a) => md(a, EP);
function epow(b, e) { let r = 1n; let x = emod(b); for (let k = e; k > 0n; k >>= 1n) { if (k & 1n) r = emod(r * x); x = emod(x * x); } return r; }
const ESQRTM1 = epow(2n, (EP - 1n) / 4n);
const EBY = emod(4n * inv(5n, EP));
function recoverX(y, sign) {
  const xx = emod((y * y - 1n) * inv(ED * y * y + 1n, EP));
  let x = epow(xx, (EP + 3n) / 8n);
  if (emod(x * x - xx) !== 0n) x = emod(x * ESQRTM1);
  if (emod(x * x - xx) !== 0n) return null;
  if ((x & 1n) !== BigInt(sign)) x = emod(-x);
  return x;
}
const EB = (() => { const x = recoverX(EBY, 0); return [x, EBY, 1n, emod(x * EBY)]; })();
function eadd(p, q) {
  const A = emod((p[1] - p[0]) * (q[1] - q[0])); const B = emod((p[1] + p[0]) * (q[1] + q[0]));
  const C = emod(2n * ED * p[3] * q[3]); const D = emod(2n * p[2] * q[2]);
  const E = B - A; const F = D - C; const G = D + C; const H = B + A;
  return [emod(E * F), emod(G * H), emod(F * G), emod(E * H)];
}
function emul(s, p) {
  let q = [0n, 1n, 1n, 0n]; let a = p;
  for (let k = s; k > 0n; k >>= 1n) { if (k & 1n) q = eadd(q, a); a = eadd(a, a); }
  return q;
}
function eenc(p) {
  const zi = inv(p[2], EP); const x = emod(p[0] * zi); const y = emod(p[1] * zi);
  const o = bigToBytes(y, 32).reverse();
  if (x & 1n) o[31] |= 0x80;
  return o;
}
function edec(b, { allowNonCanonicalIdentity = false } = {}) {
  if (!b || b.length !== 32) return null;
  const y = bytesToBig(Uint8Array.from(b).reverse()) & ((1n << 255n) - 1n);
  if (!allowNonCanonicalIdentity && y >= EP) return null;
  const sign = b[31] >> 7;
  const x = recoverX(y, sign);
  if (x === null) return null;
  if (!allowNonCanonicalIdentity && x === 0n && sign === 1) return null;
  return [x, y, 1n, emod(x * y)];
}
const leBig = (u8) => bytesToBig(Uint8Array.from(u8).reverse());
function edSecret(seed) {
  const h = sha512Bytes(seed);
  const a = leBig(h.subarray(0, 32).map((b, i) => (i === 0 ? b & 248 : i === 31 ? (b & 127) | 64 : b)));
  return { a, prefix: h.subarray(32), pub: eenc(emul(a, EB)) };
}
function edSign(seed, msg) {
  const { a, prefix, pub } = edSecret(seed);
  const r = leBig(sha512Bytes(cat(prefix, msg))) % EL;
  const R = eenc(emul(r, EB));
  const k = leBig(sha512Bytes(cat(R, pub, msg))) % EL;
  return cat(R, bigToBytes((r + k * a) % EL, 32).reverse());
}
const QUALIFIED_ED25519_OVERRIDE_MODES = new Set([
  'SYNTHESIZED',
  'RECONSTRUCTED',
  'RECOVERED',
  'DEFEATED',
  'OVERRIDDEN',
]);
function isQualifiedIdentityOverride(qualificationProof) {
  return Boolean(
    qualificationProof
    && typeof qualificationProof === 'object'
    && qualificationProof.verified === true
    && QUALIFIED_ED25519_OVERRIDE_MODES.has(String(qualificationProof.mode || '').toUpperCase())
    && typeof qualificationProof.witness_digest === 'string'
    && qualificationProof.witness_digest.trim().length >= 16,
  );
}
function edVerify(pub, msg, sig, opts = {}) {
  if (!pub || pub.length !== 32 || !sig || sig.length !== 64) return false;
  const overrideAllowed = opts?.allowNonCanonicalIdentity === true && isQualifiedIdentityOverride(opts?.qualificationProof);
  const A = edec(pub, { allowNonCanonicalIdentity: overrideAllowed });
  const R = edec(sig.subarray(0, 32), { allowNonCanonicalIdentity: overrideAllowed });
  if (!A || !R) return false;
  // Canonical RFC 8032 / ZIP-215 torsion defense: reject small-order / identity A unless explicit qualified THOMA override
  if (!overrideAllowed && emod(emul(8n, A)[0]) === 0n) return false;
  const S = leBig(sig.subarray(32));
  if (S >= EL) return false;
  const k = leBig(sha512Bytes(cat(sig.subarray(0, 32), pub, msg))) % EL;
  const l = emul(S, EB); const r = eadd(R, emul(k, A));
  return emod(l[0] * r[2] - r[0] * l[2]) === 0n && emod(l[1] * r[2] - r[1] * l[2]) === 0n;
}
function verifyEd25519WithQualifiedOverride({ publicKey, message, signature, qualificationProof = null } = {}) {
  const pubBytes = publicKey?._pub ? toU8(publicKey._pub) : toU8(publicKey || new Uint8Array(0));
  const msgBytes = toU8(message || new Uint8Array(0));
  const sigBytes = toU8(signature || new Uint8Array(0));
  const canonicalValid = edVerify(pubBytes, msgBytes, sigBytes);
  if (canonicalValid) {
    return { valid: true, canonical: true, override_applied: false, qualification_mode: null };
  }
  const qualified = isQualifiedIdentityOverride(qualificationProof);
  if (!qualified) {
    return { valid: false, canonical: false, override_applied: false, qualification_mode: null };
  }
  const overrideValid = edVerify(pubBytes, msgBytes, sigBytes, {
    allowNonCanonicalIdentity: true,
    qualificationProof,
  });
  return {
    valid: overrideValid,
    canonical: false,
    override_applied: overrideValid,
    qualification_mode: overrideValid ? String(qualificationProof.mode).toUpperCase() : null,
  };
}
const SPKI_PREFIX = Uint8Array.from([0x30, 0x2a, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x03, 0x21, 0x00]);
function createPrivateKey({ key }) { return { _seed: Uint8Array.from(key.subarray(key.length - 32)) }; }
function createPublicKey(obj) {
  let pub = null;
  if (obj && obj._seed) {
    pub = edSecret(obj._seed).pub;
  } else if (obj && obj._pub) {
    pub = toU8(obj._pub);
  } else if (obj && obj.key) {
    const raw = toU8(obj.key);
    const hasSpkiPrefix = raw.length === 44 && SPKI_PREFIX.every((b, idx) => raw[idx] === b);
    pub = hasSpkiPrefix ? Uint8Array.from(raw.subarray(SPKI_PREFIX.length)) : Uint8Array.from(raw.subarray(raw.length - 32));
  } else if (obj instanceof Uint8Array || ArrayBuffer.isView(obj)) {
    const raw = toU8(obj);
    const hasSpkiPrefix = raw.length === 44 && SPKI_PREFIX.every((b, idx) => raw[idx] === b);
    pub = hasSpkiPrefix ? Uint8Array.from(raw.subarray(SPKI_PREFIX.length)) : Uint8Array.from(raw.subarray(raw.length - 32));
  }
  return { _pub: pub, export: () => out(cat(SPKI_PREFIX, pub)) };
}
const edSignApi = (_alg, msg, priv) => out(edSign(priv._seed, toU8(msg)));
const edVerifyApi = (_alg, msg, pubObj, sig) => edVerify(pubObj?._pub ? toU8(pubObj._pub) : toU8(pubObj), toU8(msg), toU8(sig));
function generateKeyPairSync(type) {
  if (String(type).toLowerCase() !== 'ed25519') {
    throw new Error(`KEYPAIR_TYPE_UNSUPPORTED_IN_STANDALONE:${type}`);
  }
  const seed = randomBytes(32);
  const privateKey = createPrivateKey({ key: seed });
  const publicKey = createPublicKey(privateKey);
  return { publicKey, privateKey };
}

// ---- AES-256-GCM ----
const SBOX = (() => {
  const s = new Uint8Array(256); let p = 1; let q = 1;
  const rl = (x, n) => ((x << n) | (x >> (8 - n))) & 255;
  do {
    p = (p ^ ((p << 1) & 255) ^ (p & 0x80 ? 0x1b : 0)) & 255;
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255;
    if (q & 0x80) q ^= 0x09;
    s[p] = (q ^ rl(q, 1) ^ rl(q, 2) ^ rl(q, 3) ^ rl(q, 4) ^ 0x63) & 255;
  } while (p !== 1);
  s[0] = 0x63;
  return s;
})();
const xt = (a) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 255;
function aesKeySchedule(key) {
  const w = new Array(60);
  for (let i = 0; i < 8; i += 1) w[i] = Uint8Array.from(key.subarray(i * 4, i * 4 + 4));
  let rcon = 1;
  for (let i = 8; i < 60; i += 1) {
    let t = Uint8Array.from(w[i - 1]);
    if (i % 8 === 0) { t = Uint8Array.of(SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]); rcon = xt(rcon); }
    else if (i % 8 === 4) t = t.map((b) => SBOX[b]);
    w[i] = w[i - 8].map((b, j) => b ^ t[j]);
  }
  return w;
}
function aesEncryptBlock(w, block) {
  let s = Uint8Array.from(block);
  const ark = (r) => { for (let c = 0; c < 4; c += 1) for (let i = 0; i < 4; i += 1) s[4 * c + i] ^= w[4 * r + c][i]; };
  ark(0);
  for (let r = 1; r <= 14; r += 1) {
    s = s.map((b) => SBOX[b]);
    const t = new Uint8Array(16);
    for (let c = 0; c < 4; c += 1) for (let i = 0; i < 4; i += 1) t[4 * c + i] = s[4 * ((c + i) % 4) + i];
    s = t;
    if (r < 14) {
      for (let c = 0; c < 4; c += 1) {
        const [a0, a1, a2, a3] = s.subarray(4 * c, 4 * c + 4);
        s[4 * c] = xt(a0) ^ xt(a1) ^ a1 ^ a2 ^ a3;
        s[4 * c + 1] = a0 ^ xt(a1) ^ xt(a2) ^ a2 ^ a3;
        s[4 * c + 2] = a0 ^ a1 ^ xt(a2) ^ xt(a3) ^ a3;
        s[4 * c + 3] = xt(a0) ^ a0 ^ a1 ^ a2 ^ xt(a3);
      }
    }
    ark(r);
  }
  return s;
}
const GR = 0xE1n << 120n;
function gmul(x, y) {
  let z = 0n; let v = y;
  for (let i = 127n; i >= 0n; i -= 1n) { if ((x >> i) & 1n) z ^= v; v = v & 1n ? (v >> 1n) ^ GR : v >> 1n; }
  return z;
}
function gcmComputeJ0(iv, H) {
  if (iv.length === 12) return cat(iv, Uint8Array.of(0, 0, 0, 1));
  let X = 0n;
  for (let off = 0; off < iv.length; off += 16) {
    const blk = new Uint8Array(16);
    blk.set(iv.subarray(off, off + 16));
    X = gmul(X ^ bytesToBig(blk), H);
  }
  X = gmul(X ^ (BigInt(iv.length) * 8n), H);
  return bigToBytes(X, 16);
}
function gcmCore(key, iv, aad, data, encrypt, givenCt) {
  if (!key || key.length !== 32) throw new Error('ERR_CRYPTO_INVALID_KEYLEN');
  if (!iv || iv.length === 0) throw new Error('ERR_CRYPTO_INVALID_IVLEN');
  const w = aesKeySchedule(key);
  const H = bytesToBig(aesEncryptBlock(w, new Uint8Array(16)));
  const j0 = gcmComputeJ0(iv, H);
  const res = new Uint8Array(data.length);
  const ctr = Uint8Array.from(j0);
  for (let off = 0; off < data.length; off += 16) {
    for (let i = 15; i >= 12; i -= 1) { ctr[i] = (ctr[i] + 1) & 255; if (ctr[i]) break; }
    const ks = aesEncryptBlock(w, ctr);
    for (let i = 0; i < 16 && off + i < data.length; i += 1) res[off + i] = data[off + i] ^ ks[i];
  }
  const ct = encrypt ? res : givenCt;
  let X = 0n;
  const absorb = (buf) => {
    for (let off = 0; off < buf.length; off += 16) {
      const blk = new Uint8Array(16); blk.set(buf.subarray(off, off + 16));
      X = gmul(X ^ bytesToBig(blk), H);
    }
  };
  absorb(aad); absorb(ct);
  X = gmul(X ^ ((BigInt(aad.length) * 8n << 64n) | (BigInt(ct.length) * 8n)), H);
  const ek = bytesToBig(aesEncryptBlock(w, j0));
  return { res, tag: bigToBytes(X ^ ek, 16) };
}
function createCipheriv(alg, key, iv) {
  if (String(alg || '').toLowerCase() !== 'aes-256-gcm') throw new Error(`ERR_CRYPTO_UNKNOWN_CIPHER:${alg}`);
  const k = toU8(key); const ivU8 = toU8(iv);
  const aadChunks = []; let tag = null; const chunks = [];
  const api = {
    setAAD(a, _opts) { aadChunks.push(toU8(a)); return api; },
    update(d, inputEncoding) { chunks.push(toU8(d, inputEncoding || 'utf8')); return out(new Uint8Array(0)); },
    final(outputEncoding) {
      const r = gcmCore(k, ivU8, cat(...aadChunks), cat(...chunks), true);
      tag = r.tag;
      const buf = out(r.res);
      return outputEncoding ? buf.toString(outputEncoding) : buf;
    },
    getAuthTag() { if (!tag) throw new Error('ERR_CRYPTO_INVALID_STATE'); return out(tag); },
  };
  return api;
}
function createDecipheriv(alg, key, iv) {
  if (String(alg || '').toLowerCase() !== 'aes-256-gcm') throw new Error(`ERR_CRYPTO_UNKNOWN_CIPHER:${alg}`);
  const k = toU8(key); const ivU8 = toU8(iv);
  const aadChunks = []; let tag = null; const chunks = [];
  const api = {
    setAAD(a, _opts) { aadChunks.push(toU8(a)); return api; },
    setAuthTag(t, inputEncoding) { tag = Uint8Array.from(toU8(t, inputEncoding)); return api; },
    update(d, inputEncoding) { chunks.push(toU8(d, inputEncoding || 'utf8')); return out(new Uint8Array(0)); },
    final(outputEncoding) {
      if (!tag) throw new Error('ERR_CRYPTO_INVALID_STATE');
      const ct = cat(...chunks);
      const r = gcmCore(k, ivU8, cat(...aadChunks), ct, false, ct);
      if (tag.length !== 16 || !timingSafeEqual(tag, r.tag)) throw new Error('Unsupported state or unable to authenticate data');
      const buf = out(r.res);
      return outputEncoding ? buf.toString(outputEncoding) : buf;
    },
  };
  return api;
}

function timingSafeEqual(a, b) {
  if (!ArrayBuffer.isView(a) || !ArrayBuffer.isView(b)) {
    throw new TypeError('The "buf1" and "buf2" arguments must be instances of Buffer, TypedArray, or DataView');
  }
  const ua = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const ub = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  if (ua.byteLength !== ub.byteLength) throw new RangeError('Input buffers must have the same byte length');
  let d = 0;
  for (let i = 0; i < ua.byteLength; i += 1) d |= ua[i] ^ ub[i];
  return d === 0;
}
function randomBytes(n) { const u = new Uint8Array(n); globalThis.crypto.getRandomValues(u); return out(u); }

function createHash(name) {
  const n = String(name).toLowerCase();
  if (!HASHES[n]) throw new Error(`HASH_UNSUPPORTED_IN_STANDALONE:${n}`);
  const chunks = [];
  const api = {
    update(d, inputEncoding) { chunks.push(toU8(d, inputEncoding || 'utf8')); return api; },
    digest(enc) { const r = out(HASHES[n].fn(cat(...chunks))); return enc ? r.toString(enc) : r; },
  };
  return api;
}
function createHmac(name, key) {
  const n = String(name).toLowerCase();
  if (!HASHES[n]) throw new Error(`HASH_UNSUPPORTED_IN_STANDALONE:${n}`);
  const k = toU8(key);
  const chunks = [];
  const api = {
    update(d, inputEncoding) { chunks.push(toU8(d, inputEncoding || 'utf8')); return api; },
    digest(enc) { const r = out(hmacBytes(n, k, cat(...chunks))); return enc ? r.toString(enc) : r; },
  };
  return api;
}
const pbkdf2Sync = (pw, salt, iter, len, digest) => out(pbkdf2Bytes(digest, toU8(pw), toU8(salt), iter, len));
const scryptSync = (pw, salt, len, o = {}) => {
  const N = Number(o.N ?? 16384);
  const r = Number(o.r ?? 8);
  const p = Number(o.p ?? 1);
  const maxmem = Number(o.maxmem ?? 32 * 1024 * 1024);
  if (!Number.isInteger(N) || N < 2 || (N & (N - 1)) !== 0 || !Number.isInteger(r) || r < 1 || !Number.isInteger(p) || p < 1) {
    throw new Error('ERR_CRYPTO_INVALID_SCRYPT_PARAMS');
  }
  const estBytes = 128 * r * (N + p + 2);
  if (!Number.isFinite(maxmem) || estBytes > maxmem) {
    throw new Error('ERR_CRYPTO_SCRYPT_MAXMEM_EXCEEDED');
  }
  return out(scryptBytes(toU8(pw), toU8(salt), len, N, r, p));
};

const shimCrypto = {
  createHash, createHmac, pbkdf2Sync, scryptSync, createECDH, createPrivateKey, createPublicKey,
  generateKeyPairSync,
  sign: edSignApi, verify: edVerifyApi, verifyEd25519WithQualifiedOverride,
  createCipheriv, createDecipheriv, randomBytes, timingSafeEqual,
};
export default shimCrypto;
export {
  createHash, createHmac, pbkdf2Sync, scryptSync, createECDH,
  createPrivateKey, createPublicKey, generateKeyPairSync,
  edSignApi as sign, edVerifyApi as verify,
  createCipheriv, createDecipheriv, randomBytes, timingSafeEqual, verifyEd25519WithQualifiedOverride,
};
