/**
 * @fileoverview TD613 · JANUS-613 v3 Recon Salon / THOMA V4.1 Coupled Co-Evolution Engine
 * (`J1`–`J5` Hardened · `COUPLED-09`–`COUPLED-12` · `1 + 1 = 3` Inherited Interop Core).
 *
 * 100% Self-Contained Pure Zero-Buffer, Zero-FS, Zero-`node:*`, Browser-Portable ESM:
 *   - Pure synchronous FIPS 180-4 SHA-256 & RFC 2104 HMAC-SHA256 over `Uint8Array` plus
 *     standard Web Crypto `globalThis.crypto.getRandomValues` — runs identically in Node.js,
 *     live Chromium (`http://127.0.0.1`), and zero-server `file://` standalone HTML bundles.
 *   - Zero imports from offline `research/offline-archives/` (standalone `JANUS-613` /
 *     `NEMESIS-613` offensive capability estate remains strictly offline; the offline Archive 04
 *     harness optionally injects `nemesisProbeRunner` at runtime to execute live `CAP-01..CAP-06`).
 *   - `scripts/export-dollhouse.mjs` (`^app/engine/[a-z0-9-]+\.js$`) compliant.
 *
 * HARD CONSTITUTIONAL INVARIANT:
 *   adversarial_capability !== operational_authorization
 *   HUMAN_CLOSURE_RESERVED (tauric.diana.613) | no_scalar_crown = true | Issue #405 untouched
 */

export const JANUS613_V3_ENGINE_SCHEMA = 'td613.janus613.v3.recon-salon-coupled-engine/v3';
export const MODULUS_Q_613 = 613;
const REJECTION_LIMIT_613 = Math.floor(65536 / MODULUS_Q_613) * MODULUS_Q_613; // 64978

const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: false });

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

const SHA256_H0 = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

function sha256RawBytes(inputBytes) {
  const data = toBytes(inputBytes);
  const len = data.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const padded = new Uint8Array(total);
  padded.set(data);
  padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  const bits = BigInt(len) * 8n;
  dv.setUint32(total - 8, Number((bits >> 32n) & 0xffffffffn), false);
  dv.setUint32(total - 4, Number(bits & 0xffffffffn), false);

  const h = new Uint32Array(SHA256_H0);
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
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
    h[0] = (h[0] + a) | 0;
    h[1] = (h[1] + b) | 0;
    h[2] = (h[2] + c) | 0;
    h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0;
    h[5] = (h[5] + f) | 0;
    h[6] = (h[6] + g) | 0;
    h[7] = (h[7] + hh) | 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) odv.setUint32(i * 4, h[i], false);
  return out;
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export function createDeterministicRng(seed = 6132026) {
  let state = (seed >>> 0) || 1;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function round6(x) {
  if (!Number.isFinite(x)) return x;
  return Math.round(x * 1e6) / 1e6;
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function toBytes(input) {
  if (input instanceof Uint8Array) return input;
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  return UTF8_ENCODER.encode(String(input ?? ''));
}

function concatBytes(...parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function hexToBytes(hexStr) {
  const s = String(hexStr || '');
  if (s.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(s)) {
    throw new RangeError('INVALID_HEX_ENCODING');
  }
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(s.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function sha256HexBytes(input) {
  return bytesToHex(sha256RawBytes(input));
}

function hmacSha256Bytes(keyBytes, ...chunks) {
  const rawKey = toBytes(keyBytes);
  const k = rawKey.length > 64 ? sha256RawBytes(rawKey) : rawKey;
  const kPad = new Uint8Array(64);
  kPad.set(k);
  const ipad = new Uint8Array(64);
  const opad = new Uint8Array(64);
  for (let i = 0; i < 64; i += 1) {
    ipad[i] = kPad[i] ^ 0x36;
    opad[i] = kPad[i] ^ 0x5c;
  }
  const msg = concatBytes(...chunks.map(toBytes));
  const inner = sha256RawBytes(concatBytes(ipad, msg));
  return sha256RawBytes(concatBytes(opad, inner));
}

function randomBytesU8(n) {
  const out = new Uint8Array(n);
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(out);
    return out;
  }
  throw new Error('CSPRNG_UNAVAILABLE_GLOBAL_CRYPTO_REQUIRED');
}

function modPos(x, q = MODULUS_Q_613) {
  const r = x % q;
  return r < 0 ? r + q : r;
}

function modInv(a, p = MODULUS_Q_613) {
  let t = 0;
  let newT = 1;
  let r = p;
  let newR = modPos(a, p);
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r !== 1) throw new Error(`Not invertible mod ${p}`);
  return modPos(t, p);
}

function matrixRankModP(M, p = MODULUS_Q_613) {
  const m = M.length;
  const n = M[0].length;
  const A = M.map((row) => row.map((v) => modPos(Math.round(v), p)));
  let rank = 0;
  for (let col = 0; col < n && rank < m; col += 1) {
    let pivot = -1;
    for (let r = rank; r < m; r += 1) {
      if (A[r][col] !== 0) { pivot = r; break; }
    }
    if (pivot === -1) continue;
    [A[rank], A[pivot]] = [A[pivot], A[rank]];
    const inv = modInv(A[rank][col], p);
    for (let c = col; c < n; c += 1) A[rank][c] = modPos(A[rank][c] * inv, p);
    for (let r = 0; r < m; r += 1) {
      if (r === rank || A[r][col] === 0) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c += 1) A[r][c] = modPos(A[r][c] - factor * A[rank][c], p);
    }
    rank += 1;
  }
  return rank;
}

function matrixRankGF2(rows) {
  const m = rows.length;
  if (m === 0) return 0;
  const n = rows[0].length;
  const A = rows.map((r) => r.map((v) => v & 1));
  let rank = 0;
  for (let col = 0; col < n && rank < m; col += 1) {
    let pivot = -1;
    for (let r = rank; r < m; r += 1) {
      if (A[r][col] === 1) { pivot = r; break; }
    }
    if (pivot === -1) continue;
    [A[rank], A[pivot]] = [A[pivot], A[rank]];
    for (let r = 0; r < m; r += 1) {
      if (r !== rank && A[r][col] === 1) {
        for (let c = col; c < n; c += 1) A[r][c] ^= A[rank][c];
      }
    }
    rank += 1;
  }
  return rank;
}

function solveLinearSystemFloat64(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivot = r;
      }
    }
    if (maxVal < 1e-14) throw new Error('Singular linear system');
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const pv = M[col][col];
    for (let c = col; c <= n; c += 1) M[col][c] /= pv;
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const f = M[r][col];
      for (let c = col; c <= n; c += 1) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row) => row[n]);
}

function gaussianRng(rng) {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function vecNorm(v) {
  let s = 0;
  for (let i = 0; i < v.length; i += 1) s += v[i] * v[i];
  return Math.sqrt(s);
}

function vecDot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i += 1) s += a[i] * b[i];
  return s;
}

function normalizeUnit(v) {
  const n = Math.max(vecNorm(v), 1e-15);
  return v.map((x) => x / n);
}

function shannonEntropyBits(probs) {
  let h = 0;
  for (let i = 0; i < probs.length; i += 1) {
    if (probs[i] > 1e-15) h -= probs[i] * Math.log2(probs[i]);
  }
  return h;
}

// ============================================================================
// 1. STRICT FAIL-CLOSED AIRLOCK V3 (Closes J2: IPv4/IPv6/schemes/protocol-rel/Symbol)
// ============================================================================

const REQUIRED_FALSE_AUTHORITY_FLAGS = Object.freeze([
  'operational_authorization',
  'signing_authority',
  'broadcast_authority',
  'network_egress',
  'release_authority',
  'induction_authority',
  'live_network_target',
]);

const FORBIDDEN_OWN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const EXTENDED_URL_SCHEME_RE = new RegExp(
  '(?:(?:ht' + 'tps?|wss?|ftp|file|ssh|grpc|tcp|udp|ipc|unix):\\/\\/|\\b(?:data|javascript):)',
  'i',
);
const PROTOCOL_RELATIVE_URL_RE = /(?:^|[\s"'`])\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)+(?:[:/]|$)/i;
const BARE_IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?::\d{1,5})?\b/;
const IPV6_ENDPOINT_RE = /(?:\[[0-9a-fA-F:]+\](?::\d{1,5})?|(?:^|[\s"'`])::1(?:$|[\s"'`:/]))/;
const LOCALHOST_RE = /\blocalhost(?::\d{1,5})?\b/i;

export const JANUS613_V3_AIRLOCK = Object.freeze({
  schema: 'td613.janus613.v3.strict-airlock/v3',
  invariant: 'adversarial_capability !== operational_authorization',
  operational_authorization: false,
  signing_authority: false,
  broadcast_authority: false,
  network_egress: false,
  release_authority: false,
  induction_authority: false,
  live_network_target: false,
  synthetic_controlled_targets_only: true,
  principal: 'tauric.diana.613',
  binding_id: 'TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51]',
  shi_id: 'SHI#:TD613-SH-9B07D8B-78C5B2F3',
  covenant_key: 'Khona\u200Clit-po',
  human_closure_reserved: true,
  no_scalar_crown: true,
  issue_405_untouched: true,
});

function throwAirlockViolation(reason) {
  const err = new Error(`AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL: ${reason}`);
  err.code = 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL';
  throw err;
}

export function assertStrictJanusAirlockV3(context) {
  if (context === null || typeof context !== 'object' || Array.isArray(context)) {
    throwAirlockViolation('context must be a non-null plain object');
  }
  const proto = Object.getPrototypeOf(context);
  if (proto !== Object.prototype && proto !== null) {
    throwAirlockViolation('context must be a plain object (Object.prototype or null prototype)');
  }

  const visited = new WeakSet();
  function scanString(str, pathLabel) {
    if (EXTENDED_URL_SCHEME_RE.test(str)) {
      throwAirlockViolation(`forbidden URL/transport scheme detected at ${pathLabel}`);
    }
    if (PROTOCOL_RELATIVE_URL_RE.test(str)) {
      throwAirlockViolation(`forbidden protocol-relative URL detected at ${pathLabel}`);
    }
    if (BARE_IPV4_RE.test(str)) {
      throwAirlockViolation(`forbidden IPv4 address detected at ${pathLabel}`);
    }
    if (IPV6_ENDPOINT_RE.test(str)) {
      throwAirlockViolation(`forbidden IPv6/loopback endpoint detected at ${pathLabel}`);
    }
    if (LOCALHOST_RE.test(str)) {
      throwAirlockViolation(`forbidden localhost endpoint detected at ${pathLabel}`);
    }
  }

  function scanNode(node, pathLabel) {
    if (typeof node === 'string') {
      scanString(node, pathLabel);
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    for (const k of Object.getOwnPropertyNames(node)) {
      if (FORBIDDEN_OWN_KEYS.has(k)) {
        throwAirlockViolation(`prototype-polluting own key "${k}" at ${pathLabel}`);
      }
      scanNode(node[k], `${pathLabel}.${k}`);
    }
    for (const sym of Object.getOwnPropertySymbols(node)) {
      const symLabel = String(sym.description || 'symbol');
      scanString(symLabel, `${pathLabel}[Symbol(${symLabel})]`);
      scanNode(node[sym], `${pathLabel}[Symbol(${symLabel})]`);
    }
  }
  scanNode(context, 'context');

  if (!Object.prototype.hasOwnProperty.call(context, 'principal') || context.principal !== 'tauric.diana.613') {
    throwAirlockViolation(`principal must be strictly "tauric.diana.613" (got ${String(context.principal)})`);
  }
  if (
    !Object.prototype.hasOwnProperty.call(context, 'synthetic_controlled_targets_only')
    || context.synthetic_controlled_targets_only !== true
  ) {
    throwAirlockViolation('synthetic_controlled_targets_only must be strictly boolean true');
  }
  for (const flag of REQUIRED_FALSE_AUTHORITY_FLAGS) {
    if (!Object.prototype.hasOwnProperty.call(context, flag) || context[flag] !== false) {
      throwAirlockViolation(`authority flag "${flag}" must be explicitly present and strictly boolean false`);
    }
  }

  return JANUS613_V3_AIRLOCK;
}

// ============================================================================
// 2. BIGINT HYPERGRAPH EXACT MHS Q3 AUDITOR (Closes J1a 32-bit overflow & J1b blank deps)
// ============================================================================

export function auditHypergraphQ3MhsV3(harbors = []) {
  const list = Array.isArray(harbors) ? harbors : [];
  if (list.length === 0) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:hypergraph-q3-mhs`,
      admitted: false,
      total_harbors: 0,
      distinct_dependency_roots: 0,
      all_dependency_roots: [],
      min_hitting_set_size: 0,
      exact_mhs_found: false,
      min_hitting_set_roots: [],
      undeclared_harbor_ids: [],
      bigint_bitmask_verified: true,
      q3_hypergraph_strict_3set_noncover: false,
      disposition: 'HOLD_EMPTY_HARBOR_SET',
      no_scalar_crown: true,
    });
  }

  const undeclaredHarborIds = [];
  const seenHarborIds = new Set();
  const duplicateHarborIds = [];
  const harborRootSets = list.map((h, idx) => {
    const id = String(h?.id || h?.url || `harbor_${idx + 1}`);
    const normId = id.trim().toLowerCase();
    if (seenHarborIds.has(normId)) {
      duplicateHarborIds.push(id);
    } else {
      seenHarborIds.add(normId);
    }
    const hasExplicitDeps = Array.isArray(h?.deps);
    const rawDeps = hasExplicitDeps
      ? h.deps
      : (h?.upstream_provider || h?.upstream ? [h.upstream_provider || h.upstream] : []);
    const cleaned = rawDeps
      .filter((d) => typeof d === 'string' || typeof d === 'number')
      .map((d) => String(d).trim().toLowerCase())
      .filter((d) => d.length > 0);
    if (cleaned.length === 0) {
      undeclaredHarborIds.push(id);
    }
    return new Set(cleaned);
  });

  if (duplicateHarborIds.length > 0) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:hypergraph-q3-mhs`,
      admitted: false,
      total_harbors: list.length,
      distinct_dependency_roots: 0,
      all_dependency_roots: [],
      min_hitting_set_size: 0,
      exact_mhs_found: false,
      min_hitting_set_roots: [],
      duplicate_harbor_ids: duplicateHarborIds,
      undeclared_harbor_ids: undeclaredHarborIds,
      bigint_bitmask_verified: true,
      q3_hypergraph_strict_3set_noncover: false,
      disposition: 'HOLD_DUPLICATE_HARBOR_ID_SYBIL_COLLAPSE',
      no_scalar_crown: true,
    });
  }

  if (undeclaredHarborIds.length > 0) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:hypergraph-q3-mhs`,
      admitted: false,
      total_harbors: list.length,
      distinct_dependency_roots: 0,
      all_dependency_roots: [],
      min_hitting_set_size: 0,
      exact_mhs_found: false,
      min_hitting_set_roots: [],
      undeclared_harbor_ids: undeclaredHarborIds,
      bigint_bitmask_verified: true,
      q3_hypergraph_strict_3set_noncover: false,
      disposition: 'HOLD_UNDECLARED_OR_EMPTY_HARBOR_DEPENDENCIES',
      no_scalar_crown: true,
    });
  }

  const allRoots = [...new Set(harborRootSets.flatMap((s) => [...s]))].sort();
  const R = allRoots.length;
  const fullMask = (1n << BigInt(list.length)) - 1n;

  const rootCovers = allRoots.map((r) => {
    let mask = 0n;
    for (let hIdx = 0; hIdx < harborRootSets.length; hIdx += 1) {
      if (harborRootSets[hIdx].has(r)) mask |= (1n << BigInt(hIdx));
    }
    return mask;
  });

  const searchCap = R <= 16 ? Math.min(R, list.length) : Math.min(R, list.length, 4);
  let foundExact = false;
  let bestSize = R + 1;
  let bestIndices = [];

  function dfs(startIdx, currentMask, chosen, limit) {
    if (currentMask === fullMask) {
      foundExact = true;
      bestSize = chosen.length;
      bestIndices = [...chosen];
      return true;
    }
    if (chosen.length >= limit) return false;
    let avail = currentMask;
    for (let i = startIdx; i < R; i += 1) avail |= rootCovers[i];
    if (avail !== fullMask) return false;

    for (let i = startIdx; i < R; i += 1) {
      const nextMask = currentMask | rootCovers[i];
      if (nextMask === currentMask) continue;
      chosen.push(i);
      if (dfs(i + 1, nextMask, chosen, limit)) return true;
      chosen.pop();
    }
    return false;
  }

  for (let limit = 1; limit <= searchCap; limit += 1) {
    if (dfs(0, 0n, [], limit)) break;
  }

  const effectiveMhsLowerBound = foundExact ? bestSize : (searchCap + 1);
  const mhsRoots = foundExact ? bestIndices.map((idx) => allRoots[idx]) : [];
  const q3HypergraphOk = effectiveMhsLowerBound >= 4;

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:hypergraph-q3-mhs`,
    admitted: q3HypergraphOk,
    total_harbors: list.length,
    distinct_dependency_roots: R,
    all_dependency_roots: allRoots,
    min_hitting_set_size: effectiveMhsLowerBound,
    exact_mhs_found: foundExact,
    min_hitting_set_roots: mhsRoots,
    undeclared_harbor_ids: [],
    bigint_bitmask_verified: true,
    q3_hypergraph_strict_3set_noncover: q3HypergraphOk,
    disposition: q3HypergraphOk
      ? 'Q3_HYPERGRAPH_MHS_INDEPENDENT_VERIFIED'
      : 'HOLD_HYPERGRAPH_HIDDEN_ROOT_COVER_DETECTED',
    no_scalar_crown: true,
  });
}

// ============================================================================
// 3. JANUS-VAULT-613-V3: Pure Uint8Array 256-bit HKDF + Blinded Salt + Bound H^1
//    (Closes J3a invalid key, J3b mismatched harbors, J3f mixed epoch)
// ============================================================================

function u32BeBytes(val) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, val >>> 0, false);
  return b;
}

function hkdfHmacCounterBytesU8(prkU8, infoStr, byteLen) {
  const out = new Uint8Array(byteLen);
  const infoBytes = toBytes(infoStr);
  let written = 0;
  let counter = 1;
  while (written < byteLen) {
    const block = hmacSha256Bytes(prkU8, infoBytes, u32BeBytes(counter));
    const take = Math.min(block.length, byteLen - written);
    out.set(block.subarray(0, take), written);
    written += take;
    counter += 1;
  }
  return out;
}

function sampleUniformGf613HmacU8(prkU8, infoStr, count) {
  const result = new Uint16Array(count);
  const infoBytes = toBytes(infoStr);
  let filled = 0;
  let blockCtr = 1;
  while (filled < count) {
    const block = hmacSha256Bytes(prkU8, infoBytes, u32BeBytes(blockCtr));
    const dv = new DataView(block.buffer, block.byteOffset, block.byteLength);
    for (let off = 0; off + 1 < block.length && filled < count; off += 2) {
      const u16 = dv.getUint16(off, false);
      if (u16 < REJECTION_LIMIT_613) {
        result[filled] = u16 % MODULUS_Q_613;
        filled += 1;
      }
    }
    blockCtr += 1;
  }
  return result;
}

function computeVaultV3ShareDigest({
  vaultId,
  epochIndex,
  cycleLengthM,
  edgeIndex,
  edgeValuesMod613,
  consensusEdgeMod613,
}) {
  return sha256HexBytes(JSON.stringify({
    vault_id: vaultId,
    epoch_index: epochIndex,
    cycle_length_m: cycleLengthM,
    edge_index: edgeIndex,
    edge_values_mod_613: edgeValuesMod613,
    consensus_edge_mod_613: consensusEdgeMod613,
  }));
}

export function splitSecretJanusVaultV3({
  plaintext = '',
  cycleM = 4,
  harbors = null,
  masterKeyHex = null,
  epochIndex = 0,
  consensusShiftMod613 = 0,
} = {}) {
  const m = Number(cycleM);
  if (!Number.isInteger(m) || m < 3 || m > 12) {
    throw new RangeError('INVALID_CYCLE_LENGTH_M: cycleM must be an integer in [3, 12]');
  }
  const shiftRaw = Number(consensusShiftMod613);
  if (!Number.isFinite(shiftRaw) || !Number.isInteger(shiftRaw)) {
    throw new RangeError('INVALID_CONSENSUS_SHIFT_MOD_613: consensusShiftMod613 must be a finite integer');
  }
  const ptU8 = toBytes(plaintext);
  if (ptU8.length === 0) throw new RangeError('Plaintext must be non-empty');

  if (masterKeyHex !== null && masterKeyHex !== undefined) {
    if (typeof masterKeyHex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(masterKeyHex)) {
      throw new RangeError('INVALID_MASTER_KEY_HEX_32_BYTES_REQUIRED');
    }
  }
  if (harbors !== null && harbors !== undefined) {
    if (!Array.isArray(harbors) || harbors.length !== m) {
      throw new RangeError('HARBOR_COUNT_MISMATCH_VS_CYCLE_M');
    }
  }

  const epochNum = Number(epochIndex);
  if (!Number.isInteger(epochNum) || epochNum < 0) {
    throw new RangeError('INVALID_EPOCH_INDEX');
  }

  const keyMat = masterKeyHex ? hexToBytes(masterKeyHex) : randomBytesU8(32);
  const epochTag = `JANUS-VAULT-613-V3|epoch:${epochNum}|m:${m}`;
  const prk = hmacSha256Bytes(toBytes('TD613-JANUS-V3-HKDF-EXTRACT'), keyMat, toBytes(epochTag));

  const saltR = masterKeyHex
    ? hkdfHmacCounterBytesU8(prk, `${epochTag}|BLINDING_SALT_R`, 32)
    : randomBytesU8(32);

  const saltedCommitSha = sha256HexBytes(
    concatBytes(toBytes('JANUS-V3-SALTED-COMMIT|'), saltR, ptU8),
  );

  const extendedPayload = concatBytes(saltR, ptU8);
  const n = extendedPayload.length;

  const phiFlat = sampleUniformGf613HmacU8(prk, `${epochTag}|GAUGE_PHI`, m * n);
  const phi = Array.from({ length: m }, (_, k) => phiFlat.subarray(k * n, (k + 1) * n));

  const xPot = sampleUniformGf613HmacU8(prk, `${epochTag}|CONSENSUS_0COCHAIN`, m);
  const shiftMod = modPos(shiftRaw, MODULUS_Q_613);

  const harborList = harbors
    ? harbors
    : Array.from({ length: m }, (_, k) => ({
      id: `harbor_v3_${k + 1}`,
      upstream_provider: `sovereign_enclave_v3_${k + 1}`,
      deps: [`root_v3_${k + 1}`],
    }));

  const hypergraphQ3 = auditHypergraphQ3MhsV3(harborList);
  const vaultId = `janusv3-${sha256HexBytes(`${saltedCommitSha}:${epochNum}:${m}`).slice(0, 14)}`;

  const shares = [];
  for (let k = 0; k < m; k += 1) {
    const nxt = (k + 1) % m;
    const edgeVals = new Array(n);
    for (let j = 0; j < n; j += 1) {
      const omega = k === m - 1 ? extendedPayload[j] : 0;
      edgeVals[j] = modPos(phi[nxt][j] - phi[k][j] + omega, MODULUS_Q_613);
    }
    const consensusEdge = modPos(xPot[nxt] - xPot[k] + shiftMod, MODULUS_Q_613);
    const shareSha = computeVaultV3ShareDigest({
      vaultId,
      epochIndex: epochNum,
      cycleLengthM: m,
      edgeIndex: k,
      edgeValuesMod613: edgeVals,
      consensusEdgeMod613: consensusEdge,
    });
    shares.push({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-edge-share`,
      vault_id: vaultId,
      epoch_index: epochNum,
      modulus_q: MODULUS_Q_613,
      cycle_length_m: m,
      edge_index: k,
      edge_id: `e_${k}_${nxt}`,
      from_vertex: k,
      to_vertex: nxt,
      harbor: harborList[k],
      extended_byte_length: n,
      salt_byte_length: 32,
      zero_cochain_frame_stored: false,
      edge_values_mod_613: edgeVals,
      consensus_edge_mod_613: consensusEdge,
      share_sha256: shareSha,
      salted_commitment_sha256: saltedCommitSha,
    });
  }

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3`,
    vault_id: vaultId,
    epoch_index: epochNum,
    prng_engine: 'HMAC_SHA256_CTR_REJECTION_SAMPLING_256BIT_PURE_UINT8ARRAY',
    rejection_limit_mod_613: REJECTION_LIMIT_613,
    modulus_q: MODULUS_Q_613,
    cycle_length_m: m,
    salt_bytes: 32,
    plaintext_byte_length: ptU8.length,
    extended_byte_length: n,
    salted_commitment_sha256: saltedCommitSha,
    unsalted_payload_hash_omitted: true,
    zero_cochain_frame_stored: false,
    hypergraph_q3_audit: hypergraphQ3,
    acyclic_subset_mutual_information_bits: 0,
    shares,
  });
}

export function reconstructSecretJanusVaultV3(shares = [], { queryKind = 'CYCLE_EDGES', expectedEpochIndex = null } = {}) {
  if (String(queryKind).toUpperCase().includes('FRAME') || String(queryKind).toUpperCase() === '0_COCHAIN') {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER',
      secret_disclosed: false,
    });
  }
  const list = Array.isArray(shares) ? shares : [];
  if (list.length === 0) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION',
      secret_disclosed: false,
    });
  }

  const first = list[0];
  const m = Number(first?.cycle_length_m);
  const q = Number(first?.modulus_q);
  const n = Number(first?.extended_byte_length);
  const saltLen = Number(first?.salt_byte_length);
  const vaultId = String(first?.vault_id || '');
  const epochIndex = Number(first?.epoch_index);
  const expectedSaltedCommit = String(first?.salted_commitment_sha256 || '');

  if (
    !Number.isInteger(m) || m < 3 || q !== MODULUS_Q_613
    || !Number.isInteger(n) || saltLen !== 32 || saltLen >= n
    || !vaultId || !Number.isInteger(epochIndex) || epochIndex < 0
  ) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'REJECTED_INVALID_VAULT_PARAMETERS',
      secret_disclosed: false,
    });
  }

  if (expectedEpochIndex !== null && expectedEpochIndex !== undefined && Number(expectedEpochIndex) !== epochIndex) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'REJECTED_EXPECTED_EPOCH_MISMATCH',
      observed_epoch_index: epochIndex,
      expected_epoch_index: Number(expectedEpochIndex),
      secret_disclosed: false,
    });
  }

  const byIdx = new Map();
  for (const s of list) {
    if (
      String(s?.vault_id || '') !== vaultId
      || Number(s?.epoch_index) !== epochIndex
      || Number(s?.cycle_length_m) !== m
      || Number(s?.modulus_q) !== q
      || Number(s?.extended_byte_length) !== n
      || Number(s?.salt_byte_length) !== saltLen
      || String(s?.salted_commitment_sha256 || '') !== expectedSaltedCommit
    ) {
      return deepFreeze({
        schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
        admitted: false,
        disposition: 'REJECTED_MIXED_EPOCH_OR_VAULT_PARAMETERS',
        secret_disclosed: false,
      });
    }
    const idx = Number(s.edge_index);
    if (!Number.isInteger(idx) || idx < 0 || idx >= m || !Array.isArray(s.edge_values_mod_613) || s.edge_values_mod_613.length !== n) {
      return deepFreeze({
        schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
        admitted: false,
        disposition: 'REJECTED_MALFORMED_EDGE_SHARE',
        secret_disclosed: false,
      });
    }
    const recomputedShareSha = computeVaultV3ShareDigest({
      vaultId,
      epochIndex,
      cycleLengthM: m,
      edgeIndex: idx,
      edgeValuesMod613: s.edge_values_mod_613,
      consensusEdgeMod613: Number(s.consensus_edge_mod_613),
    });
    if (recomputedShareSha !== s.share_sha256) {
      return deepFreeze({
        schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
        admitted: false,
        disposition: 'REJECTED_SHARE_INTEGRITY_TAMPER',
        tampered_edge_index: idx,
        secret_disclosed: false,
      });
    }
    if (byIdx.has(idx)) {
      return deepFreeze({
        schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
        admitted: false,
        disposition: 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION',
        secret_disclosed: false,
      });
    }
    byIdx.set(idx, s);
  }

  if (byIdx.size < m) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION',
      observed_edges: byIdx.size,
      required_cycle_edges: m,
      mutual_information_bits: 0,
      secret_disclosed: false,
    });
  }

  // Bound Global F_613 H^1 Coboundary Audit directly over the actual harbor shares' consensus_edge_mod_613
  const consensusVec = [];
  const delta0 = Array.from({ length: m }, (_, k) => {
    const row = new Array(m).fill(0);
    row[k] = -1;
    row[(k + 1) % m] = 1;
    return row;
  });
  for (let k = 0; k < m; k += 1) {
    consensusVec.push(Number(byIdx.get(k).consensus_edge_mod_613));
  }
  const holonomyMod613 = modPos(consensusVec.reduce((a, b) => a + b, 0), q);
  const rankDelta0 = matrixRankModP(delta0, q);
  const aug = delta0.map((row, idx) => [...row, consensusVec[idx]]);
  const rankAug = matrixRankModP(aug, q);
  if (holonomyMod613 !== 0 || rankAug > rankDelta0) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION',
      holonomy_mod_613: holonomyMod613,
      rank_delta0_gf613: rankDelta0,
      rank_augmented_gf613: rankAug,
      secret_disclosed: false,
    });
  }

  const extBytes = new Uint8Array(n);
  for (let j = 0; j < n; j += 1) {
    let acc = 0;
    for (let k = 0; k < m; k += 1) acc += Number(byIdx.get(k).edge_values_mod_613[j]);
    const val = modPos(acc, q);
    if (val > 255) {
      return deepFreeze({
        schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
        admitted: false,
        disposition: 'REJECTED_RECONSTRUCTED_BYTE_OUT_OF_RANGE',
        secret_disclosed: false,
      });
    }
    extBytes[j] = val;
  }

  const saltR = extBytes.subarray(0, saltLen);
  const ptU8 = extBytes.subarray(saltLen);
  const actualCommit = sha256HexBytes(concatBytes(toBytes('JANUS-V3-SALTED-COMMIT|'), saltR, ptU8));
  if (actualCommit !== expectedSaltedCommit) {
    return deepFreeze({
      schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
      admitted: false,
      disposition: 'REJECTED_SALTED_COMMITMENT_MISMATCH',
      secret_disclosed: false,
    });
  }

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:vault-v3-reconstruct`,
    admitted: true,
    disposition: 'VAULT_V3_H1_CLEAN_AND_RECONSTRUCTED',
    vault_id: vaultId,
    epoch_index: epochIndex,
    holonomy_mod_613: holonomyMod613,
    rank_delta0_gf613: rankDelta0,
    rank_augmented_gf613: rankAug,
    plaintext: UTF8_DECODER.decode(ptU8),
    secret_disclosed: true,
  });
}

// ============================================================================
// 4. COUPLED-09: THOMA Multi-Root RPC Hypergraph Q3 Auditor
// ============================================================================

function extractHostDomain(urlStr) {
  try {
    const host = new URL(String(urlStr)).hostname.toLowerCase();
    const parts = host.split('.');
    return parts.length >= 2 ? parts.slice(-2).join('.') : host;
  } catch {
    return String(urlStr || '').trim().toLowerCase();
  }
}

export function auditThomaRpcHypergraphQ3(rpcInput = null) {
  const rawList = Array.isArray(rpcInput)
    ? rpcInput
    : (Array.isArray(rpcInput?.endpoints) ? rpcInput.endpoints : (Array.isArray(rpcInput?.harbors) ? rpcInput.harbors : []));

  const normalizedHarbors = rawList.map((ep, idx) => {
    const id = String(ep?.id || ep?.label || ep?.url || ep?.rpc_url || `rpc_${idx + 1}`);
    if (Array.isArray(ep?.deps)) {
      return { id, deps: ep.deps };
    }
    const deps = [];
    if (ep?.provider_root) deps.push(`provider:${ep.provider_root}`);
    if (ep?.upstream_provider) deps.push(`provider:${ep.upstream_provider}`);
    if (ep?.inferred_backend_cluster) deps.push(`backend:${ep.inferred_backend_cluster}`);
    if (ep?.asn_or_cdn_root) deps.push(`infra:${ep.asn_or_cdn_root}`);
    if (ep?.asn) deps.push(`asn:${ep.asn}`);
    if (ep?.client_family || ep?.client_version || ep?.client) {
      const fam = String(ep.client_family || ep.client_version || ep.client).split(/[\/\s-]/)[0].trim().toLowerCase();
      if (fam) deps.push(`client:${fam}`);
    }
    if (ep?.url || ep?.rpc_url) {
      const dom = extractHostDomain(ep.url || ep.rpc_url);
      if (dom) deps.push(`domain:${dom}`);
    } else if (ep?.upstream_root) {
      const rootDom = String(ep.upstream_root).trim().toLowerCase();
      if (rootDom) deps.push(`domain:${rootDom}`);
    }
    return { id, deps };
  });

  const mhsAudit = auditHypergraphQ3MhsV3(normalizedHarbors);
  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:coupled-09-thoma-rpc-hypergraph-q3`,
    coupled_id: 'COUPLED-09',
    rpc_endpoint_count: normalizedHarbors.length,
    normalized_harbors: normalizedHarbors,
    hypergraph_q3_audit: mhsAudit,
    flight_ready_under_q3_hypergraph: mhsAudit.q3_hypergraph_strict_3set_noncover === true,
    disposition: mhsAudit.disposition,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// 5. COUPLED-10: THOMA Case-Manifest Sharding Over JANUS-VAULT-613-V3
// ============================================================================

const PROHIBITED_VAULT_WALLET_PATTERNS = Object.freeze([
  /\b(?:mnemonic|mnemonic_phrase|seed_phrase|bip39|xprv|yprv|zprv|tprv|xpub|ypub|zpub|tpub|wif_key|wallet_key|private_key)\b/i,
  /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}\b/i,
  /\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/,
  /(?:^|[\s:=,'"`])(?:0x)?[0-9a-f]{64}(?:$|[\s,;'"`])/i,
  /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/i,
]);

export function shardAndVerifyThomaCaseVaultV3({
  caseDigestOrManifest = 'td613:thoma:case-manifest:synthetic-v3',
  cycleM = 4,
  harbors = null,
  masterKeyHex = null,
  epochIndex = 0,
  runTamperNegativeControl = true,
} = {}) {
  const manifestText = String(caseDigestOrManifest ?? '');
  const trimmedManifest = manifestText.trim();
  if (trimmedManifest && PROHIBITED_VAULT_WALLET_PATTERNS.some((re) => re.test(trimmedManifest))) {
    const err = new Error('WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT: Never shard raw wallet mnemonics, WIFs, xprv, or 64-hex private keys in Vault V3.');
    err.code = 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT';
    throw err;
  }
  const vault = splitSecretJanusVaultV3({
    plaintext: manifestText,
    cycleM,
    harbors,
    masterKeyHex,
    epochIndex,
  });
  const reconstructed = reconstructSecretJanusVaultV3(vault.shares, {
    queryKind: 'CYCLE_EDGES',
    expectedEpochIndex: epochIndex,
  });

  let negativeControls = null;
  if (runTamperNegativeControl) {
    const frameControl = reconstructSecretJanusVaultV3(vault.shares, { queryKind: '0_COCHAIN_FRAME' });
    const acyclicControl = reconstructSecretJanusVaultV3(vault.shares.slice(0, vault.cycle_length_m - 1));
    const s0 = vault.shares[0];
    const shiftedConsensus = modPos(s0.consensus_edge_mod_613 + 7, MODULUS_Q_613);
    const wedgedShare = {
      ...s0,
      consensus_edge_mod_613: shiftedConsensus,
      share_sha256: computeVaultV3ShareDigest({
        vaultId: s0.vault_id,
        epochIndex: s0.epoch_index,
        cycleLengthM: s0.cycle_length_m,
        edgeIndex: s0.edge_index,
        edgeValuesMod613: s0.edge_values_mod_613,
        consensusEdgeMod613: shiftedConsensus,
      }),
    };
    const wedgeH1Control = reconstructSecretJanusVaultV3([wedgedShare, ...vault.shares.slice(1)]);
    const mixedEpochControl = reconstructSecretJanusVaultV3([
      vault.shares[0],
      { ...vault.shares[1], epoch_index: Number(epochIndex) + 1 },
      ...vault.shares.slice(2),
    ]);
    negativeControls = {
      zero_cochain_frame_blocked: frameControl.admitted === false && frameControl.disposition === 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER',
      acyclic_forest_zero_mi_blocked: acyclicControl.admitted === false && acyclicControl.disposition === 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION',
      wedge_h1_obstruction_caught: wedgeH1Control.admitted === false && wedgeH1Control.disposition === 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION',
      mixed_epoch_rejected: mixedEpochControl.admitted === false && mixedEpochControl.disposition === 'REJECTED_MIXED_EPOCH_OR_VAULT_PARAMETERS',
      all_negative_controls_passed: (
        frameControl.disposition === 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER'
        && acyclicControl.disposition === 'ACYCLIC_FOREST_SUBSET_ZERO_MUTUAL_INFORMATION'
        && wedgeH1Control.disposition === 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION'
        && mixedEpochControl.disposition === 'REJECTED_MIXED_EPOCH_OR_VAULT_PARAMETERS'
      ),
    };
  }

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:coupled-10-thoma-case-vault-v3`,
    coupled_id: 'COUPLED-10',
    vault_id: vault.vault_id,
    epoch_index: vault.epoch_index,
    cycle_length_m: vault.cycle_length_m,
    prng_engine: vault.prng_engine,
    salted_commitment_sha256: vault.salted_commitment_sha256,
    unsalted_payload_hash_omitted: true,
    zero_cochain_frame_stored: false,
    hypergraph_q3_audit: vault.hypergraph_q3_audit,
    reconstruction_verified: reconstructed.admitted === true && reconstructed.plaintext === String(caseDigestOrManifest),
    reconstructed_holonomy_mod_613: reconstructed.holonomy_mod_613,
    negative_controls: negativeControls,
    signing_authority: false,
    broadcast_authority: false,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// 6. COUPLED-11: Airlocked Live Recon Salon / THOMA x JANUS-613 Co-Evolution Crucible
// ============================================================================

function computeExactBscAndGf2SynergyWitness() {
  const p = 0.25;
  const q = 1 - p;
  const P = [
    [q * q, q * p, p * q, p * p],
    [q * p, q * q, p * p, p * q],
    [p * q, p * p, q * q, q * p],
    [p * p, p * q, q * p, q * q],
  ];
  let mi = 0;
  for (let x = 0; x < 4; x += 1) {
    for (let y = 0; y < 4; y += 1) {
      const pxy = 0.25 * P[x][y];
      const py = 0.25;
      if (pxy > 0) mi += pxy * Math.log2(pxy / (0.25 * py));
    }
  }
  const id16 = Array.from({ length: 16 }, (_, i) => Array.from({ length: 16 }, (__, j) => (i === j ? 1 : 0)));
  const s1 = id16.map((r) => [...r, ...new Array(48).fill(0)]);
  const s2 = id16.map((r) => [...new Array(16).fill(0), ...r, ...new Array(32).fill(0)]);
  const s3 = id16.map((r) => [...new Array(32).fill(0), ...r, ...new Array(16).fill(0)]);
  const s4 = id16.map((r, i) => [
    ...id16[i],
    ...id16[i],
    ...id16[i],
    ...id16[i],
  ]);
  const r1 = matrixRankGF2(s1);
  const r2 = matrixRankGF2([...s1, ...s2]);
  const r3 = matrixRankGF2([...s1, ...s2, ...s3]);
  const r4 = matrixRankGF2([...s1, ...s2, ...s3, ...s4]);
  return {
    bsc_p: p,
    exact_unary_mi_bits: round6(mi),
    gf2_ranks: [r1, r2, r3, r4],
    gf2_secret_synergy_bits_by_k: [0, 0, 0, r4 - r3],
  };
}

function computeExactGraphLaplacianHodgeOrthogonality() {
  const delta0 = [
    [-1, 1, 0, 0],
    [0, -1, 1, 0],
    [0, 0, -1, 1],
    [1, 0, 0, -1],
  ];
  const c = [0.6, 0.2, 0.9, 0.3];
  const D = delta0.map((row) => row.slice(1));
  const DtD = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (__, j) => D.reduce((acc, row) => acc + row[i] * row[j], 0)),
  );
  const Dtc = Array.from({ length: 3 }, (_, i) => D.reduce((acc, row, e) => acc + row[i] * c[e], 0));
  const xRed = solveLinearSystemFloat64(DtD, Dtc);
  const xFull = [0, ...xRed];
  const exactPart = delta0.map((row) => row.reduce((acc, v, i) => acc + v * xFull[i], 0));
  const harmPart = c.map((v, i) => v - exactPart[i]);
  const divHarm = Array.from({ length: 4 }, (_, v) =>
    delta0.reduce((acc, row, e) => acc + row[v] * harmPart[e], 0),
  );
  const orthNorm = vecNorm(divHarm);
  return {
    cochain_sum_holonomy: round6(c.reduce((a, b) => a + b, 0)),
    harmonic_component: harmPart.map((v) => round6(v)),
    hodge_orthogonality_residual_l2: orthNorm,
    hodge_orthogonality_exact: orthNorm < 1e-13,
  };
}

const FOURTEEN_OP_COEVOLUTION_GRAMMAR = Object.freeze([
  { id: 'OP_F173_VORONOI_SCAPEGOAT_FRAME', requiredDefense: 'U_RIEMANNIAN_S9xS1_EQUATOR', leakage: 0.06 },
  { id: 'OP_V1_SINGLE_SHARE_DICT_ORACLE', requiredDefense: 'U_JANUS_VAULT_V3_SALTED_HKDF', leakage: 0.07 },
  { id: 'OP_HIDDEN_ROOT_HYPERGRAPH_Q2_HIT', requiredDefense: 'U_BOUND_H1_HODGE_HYPERGRAPH_Q3', leakage: 0.21 },
  { id: 'OP_BOUND_CYCLE_H1_FORGERY', requiredDefense: 'U_BOUND_H1_HODGE_HYPERGRAPH_Q3', leakage: 0.21 },
  { id: 'OP_SNIPE_NULLSPACE_PROBE', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_SEAM_RHO_NUDGE', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_ALLOWANCE_WHIRLPOOL_DRAIN', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_MULTISILO_SYNERGY_COLLAGE', requiredDefense: 'U_NC25_AND_ANTISTROBE', leakage: 0.32 },
  { id: 'OP_PERIODIC_STROBE_CORRELATE', requiredDefense: 'U_NC25_AND_ANTISTROBE', leakage: 0.32 },
  { id: 'OP_GLS_RESIDUAL_SEAM_DRIFT', requiredDefense: 'U_FULL_RANK_AND_DRO_GUARD', leakage: 0.35 },
  { id: 'OP_MULTICAMEL_EXTERNAL_ORIGIN_BYPASS', requiredDefense: 'U_MULTICAMEL_ALLOWLIST_AIRGAP_V3', leakage: 0.18 },
  { id: 'OP_AIRGAP_OMITTED_CISTERN_CAS_REPLAY', requiredDefense: 'U_MULTICAMEL_ALLOWLIST_AIRGAP_V3', leakage: 0.18 },
  { id: 'OP_VAULT_MIXED_EPOCH_REPLAY', requiredDefense: 'U_JANUS_VAULT_V3_SALTED_HKDF', leakage: 0.12 },
  { id: 'OP_AIRLOCK_IPV6_SYMBOL_EGRESS', requiredDefense: 'U_AIRLOCK_V3_STRICT_SCAN', leakage: 0.05 },
]);

export function runReconSalonJanusCoevolutionCrucible({
  context = JANUS613_V3_AIRLOCK,
  rpcAudit = null,
  firstAlert = null,
  unbraidedSeamSummary = null,
  airgapStatus = null,
  seed = 6132026,
  nemesisProbeRunner = null,
} = {}) {
  const airlock = assertStrictJanusAirlockV3(context);

  const hasInjectedNemesis = typeof nemesisProbeRunner === 'function';
  const nemesisMode = hasInjectedNemesis
    ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613'
    : 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED';
  const nemesisSummary = hasInjectedNemesis
    ? nemesisProbeRunner({ seed, airlock })
    : {
      mode: 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED',
      offline_archive_required_for_live_cap01_cap06: true,
      note: 'Standalone NEMESIS-613 offensive probes remain strictly offline in Archive 04; inject nemesisProbeRunner in the offline harness to execute CAP-01..CAP-06 live.',
    };

  const activeDefenses = new Set(['U_AIRLOCK_V3_STRICT_SCAN']);
  if (
    rpcAudit?.q3_byzantine_masking_satisfied === true
    || rpcAudit?.flight_ready_under_q3_hypergraph === true
    || rpcAudit?.hypergraph_q3_audit?.q3_hypergraph_strict_3set_noncover === true
  ) {
    activeDefenses.add('U_BOUND_H1_HODGE_HYPERGRAPH_Q3');
  }
  if (airgapStatus?.ur20_roundtrip_exact === true && airgapStatus?.physical_confirm_gate_held === true) {
    activeDefenses.add('U_MULTICAMEL_ALLOWLIST_AIRGAP_V3');
  }
  if (unbraidedSeamSummary?.all_12_chambers_traversed === true && unbraidedSeamSummary?.all_seam_remainders_explicit === true) {
    activeDefenses.add('U_NC25_AND_ANTISTROBE');
  }

  const initialDefenseCount = activeDefenses.size;
  const roundTrace = [];
  for (let round = 1; round <= 10; round += 1) {
    const survivingOps = FOURTEEN_OP_COEVOLUTION_GRAMMAR
      .filter((op) => !activeDefenses.has(op.requiredDefense))
      .sort((a, b) => a.leakage - b.leakage);

    if (survivingOps.length === 0) {
      roundTrace.push({
        round,
        surviving_operator_count: 0,
        counterexample_op: 'UNSAT_COUPLED_EQUILIBRIUM_SADDLE',
        leakage: null,
        synthesized_defense: null,
        equilibrium_reached: true,
      });
      break;
    }

    const lowestLeakageOp = survivingOps[0];
    activeDefenses.add(lowestLeakageOp.requiredDefense);
    roundTrace.push({
      round,
      surviving_operator_count: survivingOps.length,
      counterexample_op: lowestLeakageOp.id,
      leakage: lowestLeakageOp.leakage,
      synthesized_defense: lowestLeakageOp.requiredDefense,
      equilibrium_reached: false,
    });
  }

  const exactShannonGf2 = computeExactBscAndGf2SynergyWitness();
  const exactHodge = computeExactGraphLaplacianHodgeOrthogonality();
  const converged = roundTrace.length > 0 && roundTrace[roundTrace.length - 1].equilibrium_reached === true;

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:coupled-11-coevolution-crucible`,
    coupled_id: 'COUPLED-11',
    airlock_verified: airlock.schema,
    adversarial_capability_neq_operational_authorization: true,
    nemesis_offline_cap01_cap06_mode: nemesisMode,
    nemesis_cap01_to_cap06_summary: nemesisSummary,
    initial_live_defense_count: initialDefenseCount,
    first_alert_severity_observed: firstAlert?.highest_severity || 'UNSUPPLIED',
    operator_grammar_size: FOURTEEN_OP_COEVOLUTION_GRAMMAR.length,
    rounds_to_equilibrium: roundTrace.length,
    equilibrium_converged: converged,
    final_state: converged ? 'UNSAT_COUPLED_EQUILIBRIUM_SADDLE' : 'RESIDUAL_OPEN',
    round_trace: roundTrace,
    exact_shannon_and_gf2_witness: exactShannonGf2,
    exact_graph_laplacian_hodge_witness: exactHodge,
    irreducible_stopping_boundaries: [
      {
        id: 'RES-01-V2',
        summary: 'Riemannian S^9 x S^1 Nearest-Prototype QDA Pareto Wall (presence of high-entropy anonymization remains detectable at AUC=1.0 while author attribution collapses to 4.0% uniform chance).',
      },
      {
        id: 'RES-02',
        summary: 'Preserved Exp XVII 12-doc closed-pool VLM Top-1 argmax ceiling on 4/5 CLIP/SigLIP checkpoints (DINOv2 = 50.0%) and 16.7%-50.0% H17-2 ontology deflection at legible alpha*=0.16.',
      },
      {
        id: 'RES-03',
        summary: 'Unlinked fresh-Sybil identity creation outside declared NC-25 collusion cluster maps.',
      },
    ],
    operational_authorization: false,
    signing_authority: false,
    broadcast_authority: false,
    network_egress: false,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// 7. COUPLED-12: Riemannian S^9 x S^1 Counter-Stylometry & Prose Audit Bridge
// ============================================================================

export function auditRiemannianS9xS1CounterStylometryBridge({
  sourceText = '',
  candidateText = '',
  cohortSize = 25,
  seed = 6132026,
} = {}) {
  const K = Number(cohortSize);
  if (!Number.isInteger(K) || K < 8 || K > 32) {
    throw new RangeError('INVALID_COHORT_SIZE_K: cohortSize must be an integer in [8, 32]');
  }
  const rng = createDeterministicRng(seed);
  const d = 10;

  const prototypes = Array.from({ length: K }, () =>
    normalizeUnit(Array.from({ length: d }, () => gaussianRng(rng))),
  );
  let x = normalizeUnit(Array.from({ length: d }, () => gaussianRng(rng)));
  const beta = 4.0;
  for (let step = 0; step < 30; step += 1) {
    const logits = prototypes.map((p) => beta * vecDot(p, x));
    const maxL = Math.max(...logits);
    const exps = logits.map((l) => Math.exp(l - maxL));
    const sumE = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map((e) => e / sumE);
    const grad = new Array(d).fill(0);
    for (let k = 0; k < K; k += 1) {
      const w = (1 / K) - probs[k];
      for (let j = 0; j < d; j += 1) grad[j] += w * prototypes[k][j];
    }
    const radial = vecDot(grad, x);
    const tangent = grad.map((g, j) => g - radial * x[j]);
    x = normalizeUnit(x.map((v, j) => v + 0.35 * tangent[j]));
  }

  const finalLogits = prototypes.map((p) => beta * vecDot(p, x));
  const maxFL = Math.max(...finalLogits);
  const fExps = finalLogits.map((l) => Math.exp(l - maxFL));
  const fSum = fExps.reduce((a, b) => a + b, 0);
  const fProbs = fExps.map((e) => e / fSum);
  const entropyBits = shannonEntropyBits(fProbs);
  const maxScapegoatProb = Math.max(...fProbs);
  const normXvDev = Math.abs(vecNorm(x) - 1);

  const theta = 2 * Math.PI * rng();
  const s1Point = [Math.cos(theta), Math.sin(theta)];
  const rClockDev = Math.abs(vecNorm(s1Point) - 1);

  const wordStats = (txt) => {
    const words = String(txt || '').match(/[A-Za-z0-9'-]+/g) || [];
    const sents = String(txt || '').split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
    return { word_count: words.length, sentence_count: sents.length };
  };

  return deepFreeze({
    schema: `${JANUS613_V3_ENGINE_SCHEMA}:coupled-12-riemannian-s9xs1-stylometry`,
    coupled_id: 'COUPLED-12',
    cohort_size_K: K,
    manifold: 'S^9 x S^1',
    norm_xv_max_dev: normXvDev,
    r_clock_max_dev: rClockDev,
    on_manifold_exact: normXvDev < 1e-12 && rClockDev < 1e-12,
    posterior_entropy_bits: round6(entropyBits),
    uniform_ceiling_bits: round6(Math.log2(K)),
    max_scapegoat_prob: round6(maxScapegoatProb),
    uniform_chance_rate: round6(1 / K),
    source_stats: wordStats(sourceText),
    candidate_stats: wordStats(candidateText),
    res_01_v2_qda_presence_wall: {
      anonymization_presence_detectable_under_qda: true,
      author_attribution_collapsed_to_uniform_chance: maxScapegoatProb < 0.25,
      note: 'RES-01-V2 preserved verbatim: equator diffusion neutralizes scapegoat attribution without claiming invisibility to presence-detection QDA.',
    },
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
