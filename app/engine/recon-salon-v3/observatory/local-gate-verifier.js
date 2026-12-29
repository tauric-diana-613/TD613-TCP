// TD613 · Recon Salon · Zero-Dependency PBKDF2-HMAC-SHA256 Front-Door Operator Gate Verifier
// Pure JavaScript + WebCrypto (with zero-dependency pure-JS SHA-256/HMAC/PBKDF2 fallback for
// restricted file:// WebViews). Never stores secrets in Web Storage and never echoes inputs.

export const LOCAL_GATE_VERIFIER_SCHEMA = 'td613.recon-salon.local-gate-verifier/v1';
export const LOCAL_GATE_DEFAULT_ITERATIONS = 210_000;
export const LOCAL_GATE_MIN_ITERATIONS = 100_000;

const WALLET_CREDENTIAL_PATTERNS = [
  /\b(?:mnemonic|mnemonic_phrase|seed_phrase|bip39|xprv|yprv|zprv|tprv|xpub|ypub|zpub|tpub|wif_key|wallet_key|private_key)\b/i,
  /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}\b/i,
  /\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/,
  /(?:^|[\s:=,'"`])(?:0x)?[0-9a-f]{64}(?:$|[\s,;'"`])/i,
  /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/i,
];

export function containsProhibitedWalletCredentialInput(value = '') {
  const s = String(value ?? '').trim();
  if (!s) return false;
  return WALLET_CREDENTIAL_PATTERNS.some((re) => re.test(s));
}

export function parseLocalGateSecretText(rawText = '') {
  const text = String(rawText ?? '').replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);
  const explicitKeyRe = /^(?:OPERATOR_GATE_SECRET|TD613_RECON_SALON_LOCAL_GATE_SECRET|TD613_RECON_SALON_ACCESS_SECRET|LOCAL_GATE_KEY|ACCESS_SECRET|GATE_KEY|GATE_SECRET|PASSPHRASE)\s*[:=]\s*(.+)$/i;
  const metadataNoiseRe = /^(?:#|\/\/|===|---|SHA-?256|FINGERPRINT|GENERATED|CREATED|TIMESTAMP|DATE|FILE|PATH|NOTE|WARNING|KEEP\s+STRICTLY)/i;

  // Pass 1: Explicit labeled secret assignment takes strict precedence over any header/metadata line.
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;
    const kv = line.match(explicitKeyRe);
    if (kv) {
      return kv[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  // Pass 2: Fall back to first non-empty, non-comment, non-metadata line.
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || metadataNoiseRe.test(line)) continue;
    return line.replace(/^["']|["']$/g, '');
  }
  return '';
}

export function constantTimeHexEqual(leftHex = '', rightHex = '') {
  const a = String(leftHex || '').toLowerCase();
  const b = String(rightHex || '').toLowerCase();
  if (a.length === 0 || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim().toLowerCase();
  if (!/^[0-9a-f]+$/.test(clean) || clean.length % 2 !== 0) {
    throw new Error('INVALID_HEX_ENCODING');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function utf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(String(str ?? ''));
  }
  const s = unescape(encodeURIComponent(String(str ?? '')));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) out[i] = s.charCodeAt(i);
  return out;
}

// Pure-JS FIPS 180-4 SHA-256 + RFC 2104 HMAC-SHA256 + RFC 2898 PBKDF2-HMAC-SHA256 fallback
// (used only when WebCrypto crypto.subtle is unavailable in a restricted file:// context).
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const SHA256_H = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

function sha256Pure(data) {
  const len = data.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(total);
  buf.set(data);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  const hiBits = Math.floor((len * 8) / 0x100000000);
  const loBits = (len * 8) >>> 0;
  dv.setUint32(total - 8, hiBits, false);
  dv.setUint32(total - 4, loBits, false);

  const h = new Uint32Array(SHA256_H);
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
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
      const t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) odv.setUint32(i * 4, h[i], false);
  return out;
}

function hmacSha256Pure(keyBytes, msgBytes) {
  const k = keyBytes.length > 64 ? sha256Pure(keyBytes) : keyBytes;
  const ipad = new Uint8Array(64 + msgBytes.length);
  const opad = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i += 1) {
    const kb = i < k.length ? k[i] : 0;
    ipad[i] = kb ^ 0x36;
    opad[i] = kb ^ 0x5c;
  }
  ipad.set(msgBytes, 64);
  opad.set(sha256Pure(ipad), 64);
  return sha256Pure(opad);
}

function pbkdf2Sha256Pure32(passwordBytes, saltBytes, iterations) {
  const blockInput = new Uint8Array(saltBytes.length + 4);
  blockInput.set(saltBytes, 0);
  blockInput[saltBytes.length + 3] = 1;
  let u = hmacSha256Pure(passwordBytes, blockInput);
  const out = new Uint8Array(u);
  for (let i = 1; i < iterations; i += 1) {
    u = hmacSha256Pure(passwordBytes, u);
    for (let j = 0; j < 32; j += 1) out[j] ^= u[j];
  }
  return out;
}

export async function derivePbkdf2Sha256Hex(secret, saltHex, iterations = LOCAL_GATE_DEFAULT_ITERATIONS) {
  const pwBytes = utf8Bytes(String(secret ?? ''));
  const saltBytes = hexToBytes(saltHex);
  const iters = Math.max(1, Math.floor(Number(iterations) || LOCAL_GATE_DEFAULT_ITERATIONS));

  if (globalThis.crypto?.subtle) {
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      pwBytes,
      { name: 'PBKDF2' },
      false,
      ['deriveBits'],
    );
    const derived = await globalThis.crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations: iters, hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    return bytesToHex(new Uint8Array(derived));
  }

  return bytesToHex(pbkdf2Sha256Pure32(pwBytes, saltBytes, iters));
}

export function isValidLocalGateVerifier(verifierObj) {
  if (!verifierObj || typeof verifierObj !== 'object') return false;
  if (verifierObj.schema !== LOCAL_GATE_VERIFIER_SCHEMA) return false;
  if (verifierObj.mode !== 'PBKDF2_VERIFIER_LOCKED') return false;
  if (verifierObj.algorithm !== 'PBKDF2-HMAC-SHA256') return false;
  if (!Number.isInteger(verifierObj.iterations) || verifierObj.iterations < LOCAL_GATE_MIN_ITERATIONS) return false;
  if (!/^[0-9a-f]{32,128}$/i.test(String(verifierObj.salt_hex || ''))) return false;
  if (!/^[0-9a-f]{64}$/i.test(String(verifierObj.verifier_hex || ''))) return false;
  return true;
}

export async function verifyLocalGateSecret(candidateRaw, verifierObj) {
  if (!isValidLocalGateVerifier(verifierObj)) {
    return {
      ok: false,
      code: 'LOCAL_GATE_VERIFIER_UNCONFIGURED',
      message: 'No valid salted PBKDF2-HMAC-SHA256 verifier is bound to this local archive.',
    };
  }
  const secret = parseLocalGateSecretText(candidateRaw);
  if (!secret || secret.length < 12) {
    return {
      ok: false,
      code: 'SECRET_TOO_SHORT_OR_EMPTY',
      message: 'Enter or drop your Recon Salon operator gate secret.',
    };
  }
  if (containsProhibitedWalletCredentialInput(secret)) {
    return {
      ok: false,
      code: 'WALLET_CREDENTIAL_PROHIBITED_AT_FRONT_DOOR',
      message: 'Wallet seed phrases and raw private keys are rejected at the front-door operator gate.',
    };
  }
  const derivedHex = await derivePbkdf2Sha256Hex(secret, verifierObj.salt_hex, verifierObj.iterations);
  const matched = constantTimeHexEqual(derivedHex, verifierObj.verifier_hex);
  if (!matched) {
    return {
      ok: false,
      code: 'LOCAL_GATE_SECRET_REJECTED',
      message: 'Operator gate secret did not match the bound PBKDF2-HMAC-SHA256 verifier.',
    };
  }
  return {
    ok: true,
    code: 'LOCAL_GATE_VERIFIED',
    fingerprint_prefix: String(verifierObj.key_fingerprint_sha256_prefix || '').slice(0, 12) || null,
  };
}

export function readEmbeddedLocalGateVerifier(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.getElementById !== 'function') return null;
  const el = doc.getElementById('td613-local-gate-verifier');
  if (!el || !el.textContent) return null;
  try {
    const parsed = JSON.parse(el.textContent.replace(/\\u003c/g, '<'));
    if (!parsed || typeof parsed !== 'object' || parsed.schema !== LOCAL_GATE_VERIFIER_SCHEMA) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createLocalGateRateLimiter({ maxAttempts = 5, windowMs = 60_000 } = {}) {
  const failures = [];
  return {
    check(nowMs = Date.now()) {
      while (failures.length > 0 && (nowMs - failures[0]) >= windowMs) {
        failures.shift();
      }
      if (failures.length >= maxAttempts) {
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (nowMs - failures[0])) / 1000));
        return { allowed: false, remaining: 0, retryAfterSec };
      }
      return { allowed: true, remaining: maxAttempts - failures.length, retryAfterSec: 0 };
    },
    recordFailure(nowMs = Date.now()) {
      failures.push(nowMs);
    },
    reset() {
      failures.length = 0;
    },
  };
}
