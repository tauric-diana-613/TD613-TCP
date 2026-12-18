// TD613 · The House of Many Addresses — Native Isolated Cryptographic Profile Engine
// Uses Node.js OpenSSL-backed `node:crypto` primitives (secp256k1, ed25519, sha256,
// sha512, ripemd160, pbkdf2Sync, createHmac) plus exact Keccak-256 (0x01 padding),
// Base58Check, and Bech32 (BIP-173). Zero external npm dependencies.
//
// V2 Constitutional Scope: Qualified exclusively with synthetic test credentials and
// published BIP-39 / BIP-32 / BIP-44 / BIP-49 / BIP-84 / SLIP-0010 test vectors.
// External third-party recovery phrases and live signing/broadcasting are excluded.

import crypto from 'node:crypto';
import { BIP39_ENGLISH_WORDS, BIP39_ENGLISH_WORDLIST_SHA256 } from './bip39-english-wordlist.mjs';

export const PROFILE_CATALOGUE_VERSION = 'td613.hma.wallet-profiles/v1';

export const MNEMONIC_VALIDATION_STATUS = Object.freeze({
  VALID_CHECKSUM: 'VALID_CHECKSUM',
  EMPTY_INPUT: 'EMPTY_INPUT',
  INVALID_WORD_COUNT: 'INVALID_WORD_COUNT',
  UNKNOWN_WORD: 'UNKNOWN_WORD',
  INVALID_CHECKSUM: 'INVALID_CHECKSUM',
  UNSUPPORTED_STANDARD: 'UNSUPPORTED_STANDARD',
});

export const PLATFORM_SECURITY_POSTURE = Object.freeze({
  runtime: 'node-openssl-separate-process',
  memory_safe_application_language: true,
  best_effort_buffer_zeroization: true,
  ipc_transport_windows: 'OS_NAMED_PIPE',
  ipc_transport_posix: 'UNIX_DOMAIN_SOCKET_0600',
  loopback_tcp_port_opened: false,
  universal_physical_erasure_claimed: false,
  documented_residual_limitations: Object.freeze([
    'V8 garbage collector may retain transient copies of JavaScript strings prior to collection; callers pass UTF-8 Buffers wherever possible and zeroize Buffers immediately on lock/close.',
    'OS swap/pagefile, hibernation image, clipboard history, IME buffers, and kernel/administrator screen capture or memory inspection lie outside user-space software guarantees.',
    'Process core-dump suppression is OS-dependent (ulimit/prctl on Linux, WerFault policy on Windows) and cannot defend against a compromised kernel or equally privileged account.',
    'A compiled Rust binary (zeroize + mlock + PR_SET_DUMPABLE=0) is documented as a future hardening target once a Rust toolchain is admitted in CI.',
  ]),
});

const WORD_INDEX = new Map(BIP39_ENGLISH_WORDS.map((w, i) => [w, i]));
const VALID_WORD_COUNTS = new Set([12, 15, 18, 21, 24]);

// secp256k1 group order n
const SECP256K1_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
// PKCS#8 DER prefix for raw 32-byte Ed25519 private key (RFC 8410)
const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

export function zeroizeBuffer(buf) {
  if (Buffer.isBuffer(buf) || buf instanceof Uint8Array) {
    buf.fill(0);
  }
}

function bytesToBigInt(buf) {
  let acc = 0n;
  for (const b of buf) acc = (acc << 8n) | BigInt(b);
  return acc;
}

function bigIntTo32Bytes(n) {
  const out = Buffer.alloc(32);
  let cur = n;
  for (let i = 31; i >= 0; i -= 1) {
    out[i] = Number(cur & 0xffn);
    cur >>= 8n;
  }
  return out;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

// Pure-JS RIPEMD-160 fallback (ensures compatibility even when OpenSSL 3 legacy provider is absent)
const RMD_ZL = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8,
  3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12,
  1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2,
  4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13,
];
const RMD_ZR = [
  5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12,
  6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2,
  15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13,
  8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14,
  12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11,
];
const RMD_SL = [
  11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8,
  7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12,
  11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5,
  11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12,
  9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6,
];
const RMD_SR = [
  8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6,
  9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11,
  9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5,
  15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8,
  8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11,
];
const RMD_KL = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e];
const RMD_KR = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];
const rotl32 = (x, n) => ((x << n) | (x >>> (32 - n))) | 0;
const rmdF = (j, x, y, z) => {
  if (j < 16) return x ^ y ^ z;
  if (j < 32) return (x & y) | (~x & z);
  if (j < 48) return (x | ~y) ^ z;
  if (j < 64) return (x & z) | (y & ~z);
  return x ^ (y | ~z);
};

export function ripemd160Pure(inputBuf) {
  const bytes = Buffer.isBuffer(inputBuf) ? inputBuf : Buffer.from(inputBuf);
  const bitLen = BigInt(bytes.length) * 8n;
  const totalLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const blockBuf = Buffer.alloc(totalLen);
  bytes.copy(blockBuf, 0);
  blockBuf[bytes.length] = 0x80;
  blockBuf.writeUInt32LE(Number(bitLen & 0xffffffffn), totalLen - 8);
  blockBuf.writeUInt32LE(Number((bitLen >> 32n) & 0xffffffffn), totalLen - 4);

  let h0 = 0x67452301 | 0;
  let h1 = 0xefcdab89 | 0;
  let h2 = 0x98badcfe | 0;
  let h3 = 0x10325476 | 0;
  let h4 = 0xc3d2e1f0 | 0;
  const x = new Int32Array(16);

  for (let off = 0; off < blockBuf.length; off += 64) {
    for (let i = 0; i < 16; i += 1) x[i] = blockBuf.readInt32LE(off + i * 4);
    let al = h0, bl = h1, cl = h2, dl = h3, el = h4;
    let ar = h0, br = h1, cr = h2, dr = h3, er = h4;
    for (let j = 0; j < 80; j += 1) {
      const rnd = Math.floor(j / 16);
      const tl = (rotl32((al + rmdF(j, bl, cl, dl) + x[RMD_ZL[j]] + RMD_KL[rnd]) | 0, RMD_SL[j]) + el) | 0;
      al = el; el = dl; dl = rotl32(cl, 10); cl = bl; bl = tl;

      const tr = (rotl32((ar + rmdF(79 - j, br, cr, dr) + x[RMD_ZR[j]] + RMD_KR[rnd]) | 0, RMD_SR[j]) + er) | 0;
      ar = er; er = dr; dr = rotl32(cr, 10); cr = br; br = tr;
    }
    const t = (h1 + cl + dr) | 0;
    h1 = (h2 + dl + er) | 0;
    h2 = (h3 + el + ar) | 0;
    h3 = (h4 + al + br) | 0;
    h4 = (h0 + bl + cr) | 0;
    h0 = t;
  }
  const out = Buffer.alloc(20);
  out.writeInt32LE(h0, 0);
  out.writeInt32LE(h1, 4);
  out.writeInt32LE(h2, 8);
  out.writeInt32LE(h3, 12);
  out.writeInt32LE(h4, 16);
  zeroizeBuffer(blockBuf);
  x.fill(0);
  return out;
}

function hash160(buf) {
  const s = sha256(buf);
  try {
    return crypto.createHash('ripemd160').update(s).digest();
  } catch {
    return ripemd160Pure(s);
  } finally {
    zeroizeBuffer(s);
  }
}

// ---------------------------------------------------------------------------
// Exact Keccak-256 (original Keccak-f[1600], 0x01 padding for Ethereum/EIP-55)
// ---------------------------------------------------------------------------
const KECCAK_RC = [
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n,
  0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
  0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an,
  0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n,
  0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
  0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
];
const KECCAK_ROTC = [
  1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 2, 14,
  27, 41, 56, 8, 25, 43, 62, 18, 39, 61, 20, 44,
];
const KECCAK_PILN = [
  10, 7, 11, 17, 18, 3, 5, 16, 8, 21, 24, 4,
  15, 23, 19, 13, 12, 2, 20, 14, 22, 9, 6, 1,
];
const MASK64 = 0xFFFFFFFFFFFFFFFFn;

function rotl64(x, s) {
  const shift = BigInt(s);
  return ((x << shift) | (x >> (64n - shift))) & MASK64;
}

function keccakF1600(st) {
  const bc = new Array(5);
  for (let round = 0; round < 24; round += 1) {
    // Theta
    for (let i = 0; i < 5; i += 1) {
      bc[i] = st[i] ^ st[i + 5] ^ st[i + 10] ^ st[i + 15] ^ st[i + 20];
    }
    for (let i = 0; i < 5; i += 1) {
      const t = bc[(i + 4) % 5] ^ rotl64(bc[(i + 1) % 5], 1);
      for (let j = 0; j < 25; j += 5) st[j + i] = (st[j + i] ^ t) & MASK64;
    }
    // Rho & Pi
    let t = st[1];
    for (let i = 0; i < 24; i += 1) {
      const j = KECCAK_PILN[i];
      const next = st[j];
      st[j] = rotl64(t, KECCAK_ROTC[i]);
      t = next;
    }
    // Chi
    for (let j = 0; j < 25; j += 5) {
      for (let i = 0; i < 5; i += 1) bc[i] = st[j + i];
      for (let i = 0; i < 5; i += 1) {
        st[j + i] = (bc[i] ^ ((~bc[(i + 1) % 5] & MASK64) & bc[(i + 2) % 5])) & MASK64;
      }
    }
    // Iota
    st[0] = (st[0] ^ KECCAK_RC[round]) & MASK64;
  }
}

export function keccak256(input) {
  const msg = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const rate = 136; // 1088 bits for Keccak-256
  const st = new Array(25).fill(0n);
  let offset = 0;

  while (offset + rate <= msg.length) {
    for (let i = 0; i < rate / 8; i += 1) {
      let lane = 0n;
      for (let b = 0; b < 8; b += 1) {
        lane |= BigInt(msg[offset + i * 8 + b]) << BigInt(b * 8);
      }
      st[i] = (st[i] ^ lane) & MASK64;
    }
    keccakF1600(st);
    offset += rate;
  }

  const block = Buffer.alloc(rate, 0);
  msg.copy(block, 0, offset);
  block[msg.length - offset] ^= 0x01; // Original Keccak padding (NOT SHA3 0x06)
  block[rate - 1] ^= 0x80;
  for (let i = 0; i < rate / 8; i += 1) {
    let lane = 0n;
    for (let b = 0; b < 8; b += 1) {
      lane |= BigInt(block[i * 8 + b]) << BigInt(b * 8);
    }
    st[i] = (st[i] ^ lane) & MASK64;
  }
  keccakF1600(st);

  const out = Buffer.alloc(32);
  for (let i = 0; i < 4; i += 1) {
    let lane = st[i];
    for (let b = 0; b < 8; b += 1) {
      out[i * 8 + b] = Number((lane >> BigInt(b * 8)) & 0xffn);
    }
  }
  zeroizeBuffer(block);
  return out;
}

// ---------------------------------------------------------------------------
// Base58 / Base58Check / Bech32 (BIP-173) / EIP-55
// ---------------------------------------------------------------------------
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function base58Encode(buf) {
  const bytes = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros += 1;
  let num = bytesToBigInt(bytes);
  let encoded = '';
  while (num > 0n) {
    const rem = Number(num % 58n);
    encoded = BASE58_ALPHABET[rem] + encoded;
    num /= 58n;
  }
  return '1'.repeat(zeros) + encoded;
}

export function base58CheckEncode(versionBytes, payload) {
  const ver = Buffer.isBuffer(versionBytes) ? versionBytes : Buffer.from(versionBytes);
  const body = Buffer.concat([ver, Buffer.from(payload)]);
  const checksum = sha256(sha256(body)).subarray(0, 4);
  const full = Buffer.concat([body, checksum]);
  try {
    return base58Encode(full);
  } finally {
    zeroizeBuffer(body);
    zeroizeBuffer(full);
  }
}

const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

function bech32Polymod(values) {
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i += 1) {
      if ((top >>> i) & 1) chk ^= BECH32_GEN[i];
    }
  }
  return chk >>> 0;
}

function bech32HrpExpand(hrp) {
  const out = [];
  for (let i = 0; i < hrp.length; i += 1) out.push(hrp.charCodeAt(i) >>> 5);
  out.push(0);
  for (let i = 0; i < hrp.length; i += 1) out.push(hrp.charCodeAt(i) & 31);
  return out;
}

function convertBits(data, fromBits, toBits, pad = true) {
  let acc = 0;
  let bits = 0;
  const maxv = (1 << toBits) - 1;
  const ret = [];
  for (const value of data) {
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      ret.push((acc >>> bits) & maxv);
    }
  }
  if (pad && bits > 0) ret.push((acc << (toBits - bits)) & maxv);
  return ret;
}

export function bech32EncodeWitnessV0(hrp, witnessProgram) {
  const words = [0, ...convertBits(witnessProgram, 8, 5, true)];
  const polymod = bech32Polymod([...bech32HrpExpand(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ 1;
  const checksum = [];
  for (let i = 0; i < 6; i += 1) checksum.push((polymod >>> (5 * (5 - i))) & 31);
  return `${hrp}1${[...words, ...checksum].map((w) => BECH32_CHARSET[w]).join('')}`;
}

export function toEip55Address(rawAddress20) {
  const hexLower = Buffer.from(rawAddress20).toString('hex').toLowerCase();
  const hashHex = keccak256(Buffer.from(hexLower, 'ascii')).toString('hex');
  let out = '0x';
  for (let i = 0; i < 40; i += 1) {
    const c = hexLower[i];
    const nibble = parseInt(hashHex[i], 16);
    out += (c >= 'a' && c <= 'f' && nibble >= 8) ? c.toUpperCase() : c;
  }
  return out;
}

// ---------------------------------------------------------------------------
// BIP-39 Validation & Seed Derivation (Strict, Non-Echoing, No Auto-Repair)
// ---------------------------------------------------------------------------
export function validateMnemonicFormat(mnemonicInput, { standard = 'BIP39_EN', passphraseProvided = false } = {}) {
  if (standard !== 'BIP39_EN') {
    return Object.freeze({
      valid: false,
      status: MNEMONIC_VALIDATION_STATUS.UNSUPPORTED_STANDARD,
      standard,
      word_count: 0,
      passphrase_assumed_absent: !passphraseProvided,
      checksum_proves_intended_wallet: false,
    });
  }
  const raw = Buffer.isBuffer(mnemonicInput)
    ? mnemonicInput.toString('utf8')
    : String(mnemonicInput ?? '');
  const trimmed = raw.normalize('NFKD').trim();
  if (!trimmed) {
    return Object.freeze({
      valid: false,
      status: MNEMONIC_VALIDATION_STATUS.EMPTY_INPUT,
      standard,
      word_count: 0,
      passphrase_assumed_absent: !passphraseProvided,
      checksum_proves_intended_wallet: false,
    });
  }
  const words = trimmed.split(/\s+/);
  if (!VALID_WORD_COUNTS.has(words.length)) {
    return Object.freeze({
      valid: false,
      status: MNEMONIC_VALIDATION_STATUS.INVALID_WORD_COUNT,
      standard,
      word_count: words.length,
      passphrase_assumed_absent: !passphraseProvided,
      checksum_proves_intended_wallet: false,
    });
  }

  const indices = new Array(words.length);
  for (let i = 0; i < words.length; i += 1) {
    const idx = WORD_INDEX.get(words[i]);
    if (idx === undefined) {
      // Never echo the unknown word or suggest closest words.
      return Object.freeze({
        valid: false,
        status: MNEMONIC_VALIDATION_STATUS.UNKNOWN_WORD,
        standard,
        word_count: words.length,
        passphrase_assumed_absent: !passphraseProvided,
        checksum_proves_intended_wallet: false,
      });
    }
    indices[i] = idx;
  }

  // Reconstruct ENT + CS bits
  const totalBits = words.length * 11;
  const csBits = totalBits / 33;
  const entBits = totalBits - csBits;
  const entBytes = Buffer.alloc(entBits / 8);
  let bitPos = 0;
  let actualCs = 0;

  for (const idx of indices) {
    for (let b = 10; b >= 0; b -= 1) {
      const bit = (idx >>> b) & 1;
      if (bitPos < entBits) {
        if (bit) entBytes[bitPos >>> 3] |= (1 << (7 - (bitPos & 7)));
      } else {
        actualCs = (actualCs << 1) | bit;
      }
      bitPos += 1;
    }
  }

  const hash = sha256(entBytes);
  const expectedCs = hash[0] >>> (8 - csBits);
  zeroizeBuffer(entBytes);
  zeroizeBuffer(hash);

  if (actualCs !== expectedCs) {
    return Object.freeze({
      valid: false,
      status: MNEMONIC_VALIDATION_STATUS.INVALID_CHECKSUM,
      standard,
      word_count: words.length,
      passphrase_assumed_absent: !passphraseProvided,
      checksum_proves_intended_wallet: false,
    });
  }

  return Object.freeze({
    valid: true,
    status: MNEMONIC_VALIDATION_STATUS.VALID_CHECKSUM,
    standard,
    word_count: words.length,
    entropy_bits: entBits,
    passphrase_assumed_absent: !passphraseProvided,
    checksum_proves_intended_wallet: false,
  });
}

export function mnemonicToSeedBuffer(mnemonicInput, passphrase = '') {
  const normalizedMnemonic = (Buffer.isBuffer(mnemonicInput)
    ? mnemonicInput.toString('utf8')
    : String(mnemonicInput ?? '')
  ).normalize('NFKD').trim().split(/\s+/).join(' ');
  const normalizedPass = String(passphrase ?? '').normalize('NFKD');
  const salt = Buffer.from(`mnemonic${normalizedPass}`, 'utf8');
  const pw = Buffer.from(normalizedMnemonic, 'utf8');
  try {
    return crypto.pbkdf2Sync(pw, salt, 2048, 64, 'sha512');
  } finally {
    zeroizeBuffer(salt);
    zeroizeBuffer(pw);
  }
}

// ---------------------------------------------------------------------------
// BIP-32 (secp256k1) & SLIP-0010 (Ed25519)
// ---------------------------------------------------------------------------
function secp256k1PubKey(priv32, format = 'compressed') {
  const ecdh = crypto.createECDH('secp256k1');
  ecdh.setPrivateKey(priv32);
  return ecdh.getPublicKey(null, format);
}

export function bip32MasterFromSeed(seedBuf) {
  const I = crypto.createHmac('sha512', Buffer.from('Bitcoin seed', 'utf8')).update(seedBuf).digest();
  const key = Buffer.from(I.subarray(0, 32));
  const chainCode = Buffer.from(I.subarray(32, 64));
  zeroizeBuffer(I);
  const kInt = bytesToBigInt(key);
  if (kInt === 0n || kInt >= SECP256K1_N) {
    zeroizeBuffer(key);
    zeroizeBuffer(chainCode);
    throw new Error('BIP32_INVALID_MASTER_KEY');
  }
  return {
    key,
    chainCode,
    depth: 0,
    index: 0,
    parentFingerprint: Buffer.alloc(4, 0),
  };
}

export function bip32DeriveChild(parent, index, hardened = false) {
  const childIndex = (hardened ? (index + 0x80000000) : index) >>> 0;
  const idxBuf = Buffer.alloc(4);
  idxBuf.writeUInt32BE(childIndex, 0);

  let data;
  const parentPub = secp256k1PubKey(parent.key, 'compressed');
  if (hardened) {
    data = Buffer.concat([Buffer.from([0x00]), parent.key, idxBuf]);
  } else {
    data = Buffer.concat([parentPub, idxBuf]);
  }

  const I = crypto.createHmac('sha512', parent.chainCode).update(data).digest();
  zeroizeBuffer(data);

  const ilInt = bytesToBigInt(I.subarray(0, 32));
  const parentInt = bytesToBigInt(parent.key);
  const childInt = (ilInt + parentInt) % SECP256K1_N;
  const chainCode = Buffer.from(I.subarray(32, 64));
  zeroizeBuffer(I);

  if (ilInt >= SECP256K1_N || childInt === 0n) {
    zeroizeBuffer(chainCode);
    zeroizeBuffer(parentPub);
    throw new Error('BIP32_INVALID_CHILD_KEY');
  }

  const fp = hash160(parentPub).subarray(0, 4);
  zeroizeBuffer(parentPub);
  return {
    key: bigIntTo32Bytes(childInt),
    chainCode,
    depth: parent.depth + 1,
    index: childIndex,
    parentFingerprint: Buffer.from(fp),
  };
}

export function serializeBip32ExtendedKey(node, isPrivate = false) {
  // Used strictly for published BIP-32 test vector verification, never exposed over IPC.
  const version = Buffer.from(isPrivate ? [0x04, 0x88, 0xAD, 0xE4] : [0x04, 0x88, 0xB2, 0x1E]);
  const depth = Buffer.from([node.depth & 0xff]);
  const idx = Buffer.alloc(4);
  idx.writeUInt32BE(node.index >>> 0, 0);
  const keyData = isPrivate
    ? Buffer.concat([Buffer.from([0x00]), node.key])
    : secp256k1PubKey(node.key, 'compressed');
  const payload = Buffer.concat([depth, node.parentFingerprint, idx, node.chainCode, keyData]);
  try {
    return base58CheckEncode(version, payload);
  } finally {
    zeroizeBuffer(payload);
    if (isPrivate) zeroizeBuffer(keyData);
  }
}

export function slip0010MasterEd25519(seedBuf) {
  const I = crypto.createHmac('sha512', Buffer.from('ed25519 seed', 'utf8')).update(seedBuf).digest();
  const key = Buffer.from(I.subarray(0, 32));
  const chainCode = Buffer.from(I.subarray(32, 64));
  zeroizeBuffer(I);
  return { key, chainCode, depth: 0, index: 0 };
}

export function slip0010DeriveHardenedEd25519(parent, index) {
  const childIndex = (index + 0x80000000) >>> 0;
  const idxBuf = Buffer.alloc(4);
  idxBuf.writeUInt32BE(childIndex, 0);
  const data = Buffer.concat([Buffer.from([0x00]), parent.key, idxBuf]);
  const I = crypto.createHmac('sha512', parent.chainCode).update(data).digest();
  zeroizeBuffer(data);
  const key = Buffer.from(I.subarray(0, 32));
  const chainCode = Buffer.from(I.subarray(32, 64));
  zeroizeBuffer(I);
  return { key, chainCode, depth: parent.depth + 1, index: childIndex };
}

export function ed25519PublicKeyFromSeed32(seed32) {
  const pkcs8 = Buffer.concat([ED25519_PKCS8_PREFIX, seed32]);
  try {
    const privObj = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    const pubObj = crypto.createPublicKey(privObj);
    const spki = pubObj.export({ format: 'der', type: 'spki' });
    // Ed25519 SPKI DER is 44 bytes; last 32 bytes are raw public key
    return Buffer.from(spki.subarray(spki.length - 32));
  } finally {
    zeroizeBuffer(pkcs8);
  }
}

export function parseDerivationPath(pathStr) {
  const cleaned = String(pathStr || '').trim();
  if (!/^m(?:\/\d+'?)*$/.test(cleaned)) {
    throw new Error(`INVALID_DERIVATION_PATH:${cleaned}`);
  }
  const parts = cleaned.split('/').slice(1);
  return parts.map((seg) => {
    const hardened = seg.endsWith("'");
    const raw = hardened ? seg.slice(0, -1) : seg;
    const index = Number(raw);
    if (!Number.isSafeInteger(index) || index < 0 || index >= 0x80000000) {
      throw new Error(`INVALID_PATH_INDEX:${seg}`);
    }
    return { index, hardened };
  });
}

export function deriveBip32Path(seedBuf, pathStr) {
  const segments = parseDerivationPath(pathStr);
  let node = bip32MasterFromSeed(seedBuf);
  for (const seg of segments) {
    const next = bip32DeriveChild(node, seg.index, seg.hardened);
    zeroizeBuffer(node.key);
    zeroizeBuffer(node.chainCode);
    node = next;
  }
  return node;
}

export function deriveSlip0010Ed25519Path(seedBuf, pathStr) {
  const segments = parseDerivationPath(pathStr);
  for (const seg of segments) {
    if (!seg.hardened) {
      throw new Error('SLIP0010_ED25519_REQUIRES_HARDENED_SEGMENTS');
    }
  }
  let node = slip0010MasterEd25519(seedBuf);
  for (const seg of segments) {
    const next = slip0010DeriveHardenedEd25519(node, seg.index);
    zeroizeBuffer(node.key);
    zeroizeBuffer(node.chainCode);
    node = next;
  }
  return node;
}

// ---------------------------------------------------------------------------
// Address Encoders
// ---------------------------------------------------------------------------
export function encodeBtcP2pkh(compressedPub33) {
  return base58CheckEncode([0x00], hash160(compressedPub33));
}

export function encodeBtcP2shP2wpkh(compressedPub33) {
  const prog = hash160(compressedPub33);
  const redeemScript = Buffer.concat([Buffer.from([0x00, 0x14]), prog]);
  try {
    return base58CheckEncode([0x05], hash160(redeemScript));
  } finally {
    zeroizeBuffer(prog);
    zeroizeBuffer(redeemScript);
  }
}

export function encodeBtcBech32P2wpkh(compressedPub33) {
  const prog = hash160(compressedPub33);
  try {
    return bech32EncodeWitnessV0('bc', prog);
  } finally {
    zeroizeBuffer(prog);
  }
}

export function encodeEthereumEip55(uncompressedPub65) {
  // Drop leading 0x04 byte, hash 64-byte (X||Y) with Keccak-256, take last 20 bytes
  const digest = keccak256(uncompressedPub65.subarray(1));
  try {
    return toEip55Address(digest.subarray(12));
  } finally {
    zeroizeBuffer(digest);
  }
}

export function encodeSolanaBase58(ed25519Pub32) {
  return base58Encode(ed25519Pub32);
}

// ---------------------------------------------------------------------------
// Versioned Finite Wallet Profile Registry
// ---------------------------------------------------------------------------
export const WALLET_PROFILE_CATALOGUE = Object.freeze([
  Object.freeze({
    id: 'evm-bip44-standard',
    family: 'EVM',
    network: 'ethereum-mainnet-compatible',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/BIP44',
    path_template: "m/44'/60'/{account}'/{branch}/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'EIP55_KECCAK256',
    wallet_hints: Object.freeze(['MetaMask', 'Rabby', 'Coinbase Wallet', 'Trust Wallet (EVM)', 'Phantom (EVM)']),
    vector_anchor: 'BIP39 abandon*11+about -> m/44\'/60\'/0\'/0/0 = 0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
    ambiguity_note: 'Identical EVM address is valid across Ethereum, Arbitrum, Optimism, Base, Polygon, and other EVM chains; address equality does not identify chain.',
  }),
  Object.freeze({
    id: 'evm-ledger-live',
    family: 'EVM',
    network: 'ethereum-mainnet-compatible',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/BIP44-LEDGER-LIVE',
    path_template: "m/44'/60'/{index}'/0/0",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'EIP55_KECCAK256',
    wallet_hints: Object.freeze(['Ledger Live (ETH)']),
    vector_anchor: 'Index increments hardened account slot; index 0 coincides with evm-bip44-standard account 0 index 0.',
    ambiguity_note: 'Index 0 collides with evm-bip44-standard (0x9858...da94 for standard test vector), while index >= 1 diverges cleanly.',
  }),
  Object.freeze({
    id: 'evm-ledger-legacy',
    family: 'EVM',
    network: 'ethereum-mainnet-compatible',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/LEDGER-MEW-LEGACY',
    path_template: "m/44'/60'/0'/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'EIP55_KECCAK256',
    wallet_hints: Object.freeze(['Ledger Legacy', 'MyEtherWallet Legacy']),
    vector_anchor: 'Omits the external/change branch level (depth 4 instead of depth 5).',
    ambiguity_note: 'Common cause of missing-balance reports when importing a legacy phrase into a standard BIP-44 EVM wallet.',
  }),
  Object.freeze({
    id: 'btc-bip44-p2pkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/BIP44',
    path_template: "m/44'/0'/{account}'/{branch}/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0, 1]),
    address_encoding: 'BASE58CHECK_P2PKH_1',
    wallet_hints: Object.freeze(['Legacy Bitcoin Core', 'Electrum (BIP39 P2PKH)', 'Ledger Legacy BTC']),
    vector_anchor: 'BIP39 abandon*11+about -> m/44\'/0\'/0\'/0/0 = 1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA',
    ambiguity_note: 'UTXO model: external (branch=0) and change (branch=1) addresses belong to the same account; empty balance does not imply absent spend history.',
  }),
  Object.freeze({
    id: 'btc-bip49-p2sh-p2wpkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/BIP49',
    path_template: "m/49'/0'/{account}'/{branch}/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0, 1]),
    address_encoding: 'BASE58CHECK_P2SH_P2WPKH_3',
    wallet_hints: Object.freeze(['Trezor Nested SegWit', 'Ledger Nested SegWit']),
    vector_anchor: 'BIP39 abandon*11+about -> m/49\'/0\'/0\'/0/0 = 37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf',
    ambiguity_note: 'Address prefix 3... is shared with arbitrary P2SH multisig scripts; script type is only revealed on spend.',
  }),
  Object.freeze({
    id: 'btc-bip84-p2wpkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'secp256k1',
    derivation_standard: 'BIP32/BIP84',
    path_template: "m/84'/0'/{account}'/{branch}/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0, 1]),
    address_encoding: 'BECH32_P2WPKH_BC1Q',
    wallet_hints: Object.freeze(['Sparrow', 'BlueWallet', 'Ledger Native SegWit', 'Trezor Native SegWit']),
    vector_anchor: 'BIP84 official vector (abandon*11+about) -> m/84\'/0\'/0\'/0/0 = bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',
    ambiguity_note: 'Standard gap limit (20 unused external indices) misses strategically placed indices > 20 unless explicitly expanded.',
  }),
  Object.freeze({
    id: 'sol-slip0010-standard',
    family: 'SOL',
    network: 'solana-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'ed25519',
    derivation_standard: 'SLIP-0010-ED25519-HARDENED',
    path_template: "m/44'/501'/{index}'/0'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Phantom (Solana)', 'Solflare', 'Backpack']),
    vector_anchor: 'SLIP-0010 Ed25519 hardened-only derivation; non-hardened child derivation is mathematically undefined on Ed25519 under SLIP-0010.',
    ambiguity_note: 'Solana wallets disagree across m/44\'/501\'/i\'/0\' (Phantom/Solflare), m/44\'/501\'/i\' (Trust), and legacy m/44\'/501\'/0\'/0\'.',
  }),
  Object.freeze({
    id: 'sol-slip0010-trust',
    family: 'SOL',
    network: 'solana-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'ed25519',
    derivation_standard: 'SLIP-0010-ED25519-HARDENED',
    path_template: "m/44'/501'/{index}'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Trust Wallet (Solana)', 'Solana CLI deprecated']),
    vector_anchor: 'Depth-3 hardened SLIP-0010 Ed25519 path; distinct public key from depth-4 Phantom path for every index.',
    ambiguity_note: 'No overlap with sol-slip0010-standard even at index 0.',
  }),
  Object.freeze({
    id: 'sol-slip0010-change-index',
    family: 'SOL',
    network: 'solana-mainnet',
    mnemonic_convention: 'BIP39_EN',
    passphrase_rule: 'BIP39_OPTIONAL_NFKD_PASS',
    curve: 'ed25519',
    derivation_standard: 'SLIP-0010-ED25519-HARDENED',
    path_template: "m/44'/501'/{account}'/{index}'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Ledger Solana Legacy Variant']),
    vector_anchor: 'Collides with sol-slip0010-standard at account=0, index=0 and diverges for index >= 1.',
    ambiguity_note: 'Demonstrates profile-overlap deduplication with distinct path provenance.',
  }),
]);

const PROFILE_BY_ID = new Map(WALLET_PROFILE_CATALOGUE.map((p) => [p.id, p]));

export function getWalletProfile(profileId) {
  return PROFILE_BY_ID.get(profileId) || null;
}

export function expandProfilePath(profile, { account = 0, branch = 0, index = 0 }) {
  return profile.path_template
    .replaceAll('{account}', String(account))
    .replaceAll('{branch}', String(branch))
    .replaceAll('{index}', String(index));
}

export function derivePublicIdentifierForProfile(seedBuf, profileId, { account = 0, branch = 0, index = 0 } = {}) {
  const profile = getWalletProfile(profileId);
  if (!profile) throw new Error(`UNKNOWN_WALLET_PROFILE:${profileId}`);
  if (!profile.allowed_branches.includes(branch)) {
    throw new Error(`UNSUPPORTED_BRANCH_FOR_PROFILE:${profileId}:${branch}`);
  }
  const pathStr = expandProfilePath(profile, { account, branch, index });

  if (profile.curve === 'secp256k1') {
    const node = deriveBip32Path(seedBuf, pathStr);
    let pubCompressed;
    let pubUncompressed;
    try {
      let address;
      if (profile.address_encoding === 'EIP55_KECCAK256') {
        pubUncompressed = secp256k1PubKey(node.key, 'uncompressed');
        address = encodeEthereumEip55(pubUncompressed);
      } else if (profile.address_encoding === 'BASE58CHECK_P2PKH_1') {
        pubCompressed = secp256k1PubKey(node.key, 'compressed');
        address = encodeBtcP2pkh(pubCompressed);
      } else if (profile.address_encoding === 'BASE58CHECK_P2SH_P2WPKH_3') {
        pubCompressed = secp256k1PubKey(node.key, 'compressed');
        address = encodeBtcP2shP2wpkh(pubCompressed);
      } else if (profile.address_encoding === 'BECH32_P2WPKH_BC1Q') {
        pubCompressed = secp256k1PubKey(node.key, 'compressed');
        address = encodeBtcBech32P2wpkh(pubCompressed);
      } else {
        throw new Error(`UNSUPPORTED_ADDRESS_ENCODING:${profile.address_encoding}`);
      }
      return Object.freeze({
        profile_id: profile.id,
        family: profile.family,
        network: profile.network,
        curve: profile.curve,
        path: pathStr,
        account,
        branch,
        index,
        address,
        encoding: profile.address_encoding,
        provenance_class: 'DERIVATION_PROVENANCE_PRIVATE',
      });
    } finally {
      zeroizeBuffer(node.key);
      zeroizeBuffer(node.chainCode);
      zeroizeBuffer(pubCompressed);
      zeroizeBuffer(pubUncompressed);
    }
  }

  if (profile.curve === 'ed25519') {
    const node = deriveSlip0010Ed25519Path(seedBuf, pathStr);
    let pub32;
    try {
      pub32 = ed25519PublicKeyFromSeed32(node.key);
      const address = encodeSolanaBase58(pub32);
      return Object.freeze({
        profile_id: profile.id,
        family: profile.family,
        network: profile.network,
        curve: profile.curve,
        path: pathStr,
        account,
        branch,
        index,
        address,
        encoding: profile.address_encoding,
        provenance_class: 'DERIVATION_PROVENANCE_PRIVATE',
      });
    } finally {
      zeroizeBuffer(node.key);
      zeroizeBuffer(node.chainCode);
      zeroizeBuffer(pub32);
    }
  }

  throw new Error(`UNSUPPORTED_CURVE:${profile.curve}`);
}

/**
 * Bounded derivation with public-identifier deduplication preserving all provenance paths,
 * plus non-secret resumable coverage tracking (never claims all derivations exhausted).
 */
export function deriveBoundedCatalogueRange(seedBuf, {
  profileIds = ['evm-bip44-standard'],
  account = 0,
  branch = 0,
  startIndex = 0,
  count = 5,
  maxTotal = 64,
  passphraseAssumedAbsent = true,
} = {}) {
  if (!Array.isArray(profileIds) || profileIds.length === 0) {
    throw new Error('PROFILE_IDS_REQUIRED');
  }
  if (!Number.isSafeInteger(account) || account < 0 || account > 100) throw new Error('INVALID_ACCOUNT_BOUND');
  if (!Number.isSafeInteger(branch) || branch < 0 || branch > 1) throw new Error('INVALID_BRANCH_BOUND');
  if (!Number.isSafeInteger(startIndex) || startIndex < 0 || startIndex > 1_000_000) throw new Error('INVALID_START_INDEX');
  if (!Number.isSafeInteger(count) || count < 1 || count > maxTotal) throw new Error('INVALID_COUNT_BOUND');
  if (profileIds.length * count > maxTotal) {
    throw new Error(`DERIVATION_BUDGET_EXCEEDED:${profileIds.length * count}>${maxTotal}`);
  }

  const dedup = new Map();
  const coverageIntervals = [];

  for (const pid of profileIds) {
    const profile = getWalletProfile(pid);
    if (!profile) throw new Error(`UNKNOWN_WALLET_PROFILE:${pid}`);
    const effBranch = profile.allowed_branches.includes(branch) ? branch : profile.default_branch;
    coverageIntervals.push(Object.freeze({
      profile_id: pid,
      account,
      branch: effBranch,
      start_index: startIndex,
      end_index_inclusive: startIndex + count - 1,
      searched_count: count,
      unsearched_after_index: startIndex + count,
    }));

    for (let offset = 0; offset < count; offset += 1) {
      const idx = startIndex + offset;
      const derived = derivePublicIdentifierForProfile(seedBuf, pid, {
        account,
        branch: effBranch,
        index: idx,
      });
      const dedupKey = `${derived.family}:${derived.address}`;
      if (!dedup.has(dedupKey)) {
        dedup.set(dedupKey, {
          family: derived.family,
          network: derived.network,
          address: derived.address,
          encoding: derived.encoding,
          provenance_class: 'DERIVATION_PROVENANCE_PRIVATE',
          produced_by_paths: [],
        });
      }
      dedup.get(dedupKey).produced_by_paths.push(Object.freeze({
        profile_id: derived.profile_id,
        path: derived.path,
        account: derived.account,
        branch: derived.branch,
        index: derived.index,
      }));
    }
  }

  const identifiers = [...dedup.values()].map((entry) => Object.freeze({
    ...entry,
    produced_by_paths: Object.freeze(entry.produced_by_paths),
    multi_profile_collision: entry.produced_by_paths.length > 1,
  }));

  return Object.freeze({
    catalogue_version: PROFILE_CATALOGUE_VERSION,
    wordlist_sha256: BIP39_ENGLISH_WORDLIST_SHA256,
    passphrase_assumed_absent: Boolean(passphraseAssumedAbsent),
    all_derivations_exhausted: false,
    bounded_budget_total_requested: profileIds.length * count,
    unique_public_identifier_count: identifiers.length,
    identifiers: Object.freeze(identifiers),
    nonsecret_coverage_record: Object.freeze({
      schema: 'td613.hma.coverage-record/v1',
      intervals: Object.freeze(coverageIntervals),
      secret_state_serialized: false,
      resumable: true,
    }),
  });
}

/**
 * Self-verification against published BIP-39, BIP-32, BIP-44, BIP-49, BIP-84,
 * Keccak-256/EIP-55, and SLIP-0010 Ed25519 test vectors.
 */
export function verifyPublishedCryptoVectors() {
  const checks = [];
  const assertEq = (id, actual, expected) => {
    const pass = actual === expected;
    checks.push(Object.freeze({ id, pass, actual, expected }));
    if (!pass) throw new Error(`CRYPTO_VECTOR_FAILED:${id}:${actual}!=${expected}`);
  };

  // 1. Keccak-256 empty string (original Keccak-256, NOT SHA3-256)
  assertEq(
    'KECCAK256_EMPTY',
    keccak256(Buffer.alloc(0)).toString('hex'),
    'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470',
  );

  // 2. Official BIP-32 Test Vector 1 (seed = 000102030405060708090a0b0c0d0e0f)
  const v1Seed = Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex');
  const v1m = deriveBip32Path(v1Seed, 'm');
  assertEq(
    'BIP32_V1_M_XPUB',
    serializeBip32ExtendedKey(v1m, false),
    'xpub661MyMwAqRbcFtXgS5sYJABqqG9YLmC4Q1Rdap9gSE8NqtwybGhePY2gZ29ESFjqJoCu1Rupje8YtGqsefD265TMg7usUDFdp6W1EGMcet8',
  );
  const v1m0h1 = deriveBip32Path(v1Seed, "m/0'/1");
  assertEq(
    'BIP32_V1_M_0H_1_XPUB',
    serializeBip32ExtendedKey(v1m0h1, false),
    'xpub6ASuArnXKPbfEwhqN6e3mwBcDTgzisQN1wXN9BJcM47sSikHjJf3UFHKkNAWbWMiGj7Wf5uMash7SyYq527Hqck2AxYysAA7xmALppuCkwQ',
  );
  const v1Deep = deriveBip32Path(v1Seed, "m/0'/1/2'/2/1000000000");
  assertEq(
    'BIP32_V1_DEEP_XPUB',
    serializeBip32ExtendedKey(v1Deep, false),
    'xpub6H1LXWLaKsWFhvm6RVpEL9P4KfRZSW7abD2ttkWP3SSQvnyA8FSVqNTEcYFgJS2UaFcxupHiYkro49S8yGasTvXEYBVPamhGW6cFJodrTHy',
  );
  zeroizeBuffer(v1m.key); zeroizeBuffer(v1m0h1.key); zeroizeBuffer(v1Deep.key);

  // 3. Official BIP-39 / BIP-44 / BIP-49 / BIP-84 standard vector ("abandon ... about", empty pass)
  const testMnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  const vFormat = validateMnemonicFormat(testMnemonic);
  assertEq('BIP39_ABANDON_VALID', vFormat.status, MNEMONIC_VALIDATION_STATUS.VALID_CHECKSUM);
  const testSeed = mnemonicToSeedBuffer(testMnemonic, '');
  assertEq(
    'BIP39_ABANDON_SEED_EMPTY_PASS',
    testSeed.toString('hex'),
    '5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4',
  );

  // BIP-44 BTC, BIP-49 BTC, BIP-84 BTC, BIP-44 ETH
  assertEq('BTC_BIP44_0', derivePublicIdentifierForProfile(testSeed, 'btc-bip44-p2pkh', { account: 0, branch: 0, index: 0 }).address, '1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA');
  assertEq('BTC_BIP49_0', derivePublicIdentifierForProfile(testSeed, 'btc-bip49-p2sh-p2wpkh', { account: 0, branch: 0, index: 0 }).address, '37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf');
  assertEq('BTC_BIP84_0', derivePublicIdentifierForProfile(testSeed, 'btc-bip84-p2wpkh', { account: 0, branch: 0, index: 0 }).address, 'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu');
  assertEq('BTC_BIP84_1', derivePublicIdentifierForProfile(testSeed, 'btc-bip84-p2wpkh', { account: 0, branch: 0, index: 1 }).address, 'bc1qnjg0jd8228aq7egyzacy8cys3knf9xvrerkf9g');
  assertEq('EVM_BIP44_0', derivePublicIdentifierForProfile(testSeed, 'evm-bip44-standard', { account: 0, branch: 0, index: 0 }).address, '0x9858EfFD232B4033E47d90003D41EC34EcaEda94');
  assertEq('EVM_LEDGER_LIVE_0_COLLIDES_STD_0', derivePublicIdentifierForProfile(testSeed, 'evm-ledger-live', { index: 0 }).address, '0x9858EfFD232B4033E47d90003D41EC34EcaEda94');

  // 4. Official SLIP-0010 Ed25519 Test Vector 1 (seed = 000102030405060708090a0b0c0d0e0f)
  const s1Master = deriveSlip0010Ed25519Path(v1Seed, 'm');
  assertEq('SLIP0010_ED25519_V1_M_KEY', s1Master.key.toString('hex'), '2b4be7f19ee27bbf30c667b642d5f4aa69fd169872f8fc3059c08ebae2eb19e7');
  assertEq('SLIP0010_ED25519_V1_M_PUB', ed25519PublicKeyFromSeed32(s1Master.key).toString('hex'), 'a4b2856bfec510abab89753fac1ac0e1112364e7d250545963f135f2a33188ed');
  const s1Child0h = deriveSlip0010Ed25519Path(v1Seed, "m/0'");
  assertEq('SLIP0010_ED25519_V1_0H_KEY', s1Child0h.key.toString('hex'), '68e0fe46dfb67e368c75379acec591dad19df3cde26e63b93a8e704f1dade7a3');
  assertEq('SLIP0010_ED25519_V1_0H_PUB', ed25519PublicKeyFromSeed32(s1Child0h.key).toString('hex'), '8c8a13df77a28f3445213a0f432fde644acaa215fc72dcdf300d5efaa85d350c');
  zeroizeBuffer(s1Master.key); zeroizeBuffer(s1Child0h.key); zeroizeBuffer(testSeed); zeroizeBuffer(v1Seed);

  return Object.freeze({
    schema: 'td613.hma.crypto-vector-verification/v1',
    all_passed: checks.every((c) => c.pass),
    vector_count: checks.length,
    wordlist_sha256: BIP39_ENGLISH_WORDLIST_SHA256,
    checks: Object.freeze(checks),
  });
}
