// TD613 · Recon Salon · House of Many Addresses (V3 Operator Live Cryptographic Engine)
// Zero external npm dependencies — Node.js `node:crypto` + exact BigInt secp256k1 / Ed25519 PDA /
// Bech32m Taproot (BIP-86 / BIP-340 / BIP-341) / Bitcoin WIF / Solana ATA / EVM RLP + RFC-6979
// EIP-155 & EIP-1559 Transaction Signer / AES-256-GCM + scrypt Password-Protected Vault.
//
// Operates strictly inside local / operator-authenticated execution boundaries.

import crypto from 'node:crypto';
import { BIP39_ENGLISH_WORDS } from './bip39-english-wordlist.mjs';
import {
  WALLET_PROFILE_CATALOGUE,
  base58Encode,
  base58CheckEncode,
  bech32EncodeWitnessV0,
  deriveBip32Path,
  deriveSlip0010Ed25519Path,
  ed25519PublicKeyFromSeed32,
  encodeBtcBech32P2wpkh,
  encodeBtcP2pkh,
  encodeBtcP2shP2wpkh,
  encodeEthereumEip55,
  encodeSolanaBase58,
  keccak256,
  mnemonicToSeedBuffer,
  ripemd160Pure,
  toEip55Address,
  validateMnemonicFormat,
  zeroizeBuffer,
} from './crypto-profiles.mjs';

export const LIVE_OPERATOR_CRYPTO_VERSION = 'td613.hma.live-operator-crypto/v3';

export const CANONICAL_SOLANA_PROGRAMS = Object.freeze({
  TOKEN_PROGRAM: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  TOKEN_2022_PROGRAM: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
  ASSOCIATED_TOKEN_PROGRAM: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
});

export const CANONICAL_SOLANA_MINTS = Object.freeze({
  WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
});

// ---------------------------------------------------------------------------
// Base58 / Base58Check Decoding & Helpers
// ---------------------------------------------------------------------------
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE58_MAP = new Map([...BASE58_ALPHABET].map((c, i) => [c, BigInt(i)]));

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

function bytesToBigInt(buf) {
  let acc = 0n;
  for (const b of buf) acc = (acc << 8n) | BigInt(b);
  return acc;
}

function bigIntToBytes(n, len) {
  const out = Buffer.alloc(len);
  let cur = n;
  for (let i = len - 1; i >= 0; i -= 1) {
    out[i] = Number(cur & 0xffn);
    cur >>= 8n;
  }
  return out;
}

export function base58Decode(str) {
  const s = String(str || '').trim();
  if (!s) throw new Error('BASE58_EMPTY');
  let zeros = 0;
  while (zeros < s.length && s[zeros] === '1') zeros += 1;
  let acc = 0n;
  for (const ch of s) {
    const v = BASE58_MAP.get(ch);
    if (v === undefined) throw new Error('BASE58_INVALID_CHARACTER');
    acc = acc * 58n + v;
  }
  const body = [];
  while (acc > 0n) {
    body.push(Number(acc & 0xffn));
    acc >>= 8n;
  }
  body.reverse();
  return Buffer.concat([Buffer.alloc(zeros, 0), Buffer.from(body)]);
}

export function base58CheckDecode(str) {
  const raw = base58Decode(str);
  if (raw.length < 5) {
    zeroizeBuffer(raw);
    throw new Error('BASE58CHECK_TOO_SHORT');
  }
  const payload = raw.subarray(0, raw.length - 4);
  const expected = raw.subarray(raw.length - 4);
  const actual = sha256(sha256(payload)).subarray(0, 4);
  const ok = crypto.timingSafeEqual(expected, actual);
  const result = Buffer.from(payload);
  zeroizeBuffer(raw);
  if (!ok) {
    zeroizeBuffer(result);
    throw new Error('BASE58CHECK_INVALID_CHECKSUM');
  }
  return result;
}

// ---------------------------------------------------------------------------
// Exact secp256k1 Field & Curve Arithmetic (for BIP-86 Taproot + RFC-6979 ECDSA)
// ---------------------------------------------------------------------------
const SECP_P = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2Fn;
const SECP_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
const SECP_HALF_N = SECP_N >> 1n;
const SECP_GX = 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n;
const SECP_GY = 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n;

function mod(a, m) {
  const r = a % m;
  return r >= 0n ? r : r + m;
}

function modPow(base, exp, m) {
  let res = 1n;
  let b = mod(base, m);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = (res * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return res;
}

function modInv(a, m) {
  // Extended Euclidean Algorithm (fast & exact)
  let t = 0n;
  let newT = 1n;
  let r = m;
  let newR = mod(a, m);
  while (newR !== 0n) {
    const q = r / newR;
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r > 1n) throw new Error('MOD_INV_NOT_INVERTIBLE');
  return t < 0n ? t + m : t;
}

function secpPointAdd(p1, p2) {
  if (!p1) return p2;
  if (!p2) return p1;
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  if (x1 === x2) {
    if (mod(y1 + y2, SECP_P) === 0n) return null;
    const lam = mod(3n * x1 * x1 * modInv(2n * y1, SECP_P), SECP_P);
    const x3 = mod(lam * lam - 2n * x1, SECP_P);
    const y3 = mod(lam * (x1 - x3) - y1, SECP_P);
    return [x3, y3];
  }
  const lam = mod((y2 - y1) * modInv(x2 - x1, SECP_P), SECP_P);
  const x3 = mod(lam * lam - x1 - x2, SECP_P);
  const y3 = mod(lam * (x1 - x3) - y1, SECP_P);
  return [x3, y3];
}

function secpPointMul(scalar, point = [SECP_GX, SECP_GY]) {
  let k = mod(scalar, SECP_N);
  let res = null;
  let addend = point;
  while (k > 0n) {
    if (k & 1n) res = secpPointAdd(res, addend);
    addend = secpPointAdd(addend, addend);
    k >>= 1n;
  }
  return res;
}

function secpPubKeyFromPriv32(priv32, format = 'compressed') {
  const ecdh = crypto.createECDH('secp256k1');
  ecdh.setPrivateKey(priv32);
  return ecdh.getPublicKey(null, format);
}

// ---------------------------------------------------------------------------
// Bech32m (BIP-350) & BIP-86 / BIP-341 Taproot (bc1p...)
// ---------------------------------------------------------------------------
const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
const BECH32M_CONST = 0x2bc830a3;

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

function convertBitsStrict(data, fromBits, toBits, pad = false) {
  let acc = 0;
  let bits = 0;
  const maxv = (1 << toBits) - 1;
  const ret = [];
  for (const value of data) {
    if (value < 0 || (value >>> fromBits) !== 0) throw new Error('BECH32_INVALID_BIT_VALUE');
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      ret.push((acc >>> bits) & maxv);
    }
  }
  if (pad) {
    if (bits > 0) ret.push((acc << (toBits - bits)) & maxv);
  } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv) !== 0) {
    throw new Error('BECH32_NONZERO_PADDING');
  }
  return ret;
}

/**
 * Pure-JS arbitrary-length Bech32 & Bech32m decoder (BIP-173 / BIP-350 / BOLT-11 up to 2048 chars).
 */
export function bech32DecodeAny(rawStr, { maxLength = 2048 } = {}) {
  const s = String(rawStr || '').trim();
  if (!s || s.length < 8 || s.length > maxLength) throw new Error('BECH32_INVALID_LENGTH');
  const hasLower = /[a-z]/.test(s);
  const hasUpper = /[A-Z]/.test(s);
  if (hasLower && hasUpper) throw new Error('BECH32_MIXED_CASE');
  const lower = s.toLowerCase();
  const sep = lower.lastIndexOf('1');
  if (sep < 1 || sep + 7 > lower.length) throw new Error('BECH32_INVALID_SEPARATOR');
  const hrp = lower.slice(0, sep);
  for (let i = 0; i < hrp.length; i += 1) {
    const code = hrp.charCodeAt(i);
    if (code < 33 || code > 126) throw new Error('BECH32_INVALID_HRP_CHAR');
  }
  const dataPart = lower.slice(sep + 1);
  const data = [];
  for (let i = 0; i < dataPart.length; i += 1) {
    const idx = BECH32_CHARSET.indexOf(dataPart[i]);
    if (idx === -1) throw new Error('BECH32_INVALID_DATA_CHAR');
    data.push(idx);
  }
  const polymod = bech32Polymod([...bech32HrpExpand(hrp), ...data]);
  let encoding = null;
  if (polymod === 1) encoding = 'bech32';
  else if (polymod === BECH32M_CONST) encoding = 'bech32m';
  else throw new Error('BECH32_INVALID_CHECKSUM');
  return Object.freeze({
    hrp,
    words: Object.freeze(data.slice(0, -6)),
    encoding,
  });
}

function bech32EncodeRaw(hrp, words, encoding = 'bech32') {
  const constant = encoding === 'bech32m' ? BECH32M_CONST : 1;
  const polymod = bech32Polymod([...bech32HrpExpand(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ constant;
  const checksum = [];
  for (let i = 0; i < 6; i += 1) checksum.push((polymod >>> (5 * (5 - i))) & 31);
  return `${hrp}1${[...words, ...checksum].map((w) => BECH32_CHARSET[w]).join('')}`;
}

export function bech32mEncodeWitnessV1(hrp, witnessProgram32) {
  const words = [1, ...convertBits(witnessProgram32, 8, 5, true)];
  const polymod = bech32Polymod([...bech32HrpExpand(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ BECH32M_CONST;
  const checksum = [];
  for (let i = 0; i < 6; i += 1) checksum.push((polymod >>> (5 * (5 - i))) & 31);
  return `${hrp}1${[...words, ...checksum].map((w) => BECH32_CHARSET[w]).join('')}`;
}

function bip340TaggedHash(tag, msgBuf) {
  const tagHash = sha256(Buffer.from(tag, 'utf8'));
  return sha256(Buffer.concat([tagHash, tagHash, msgBuf]));
}

export function encodeBtcBech32mTaprootFromPriv32(priv32, hrp = 'bc') {
  const d0 = bytesToBigInt(priv32);
  if (d0 <= 0n || d0 >= SECP_N) throw new Error('INVALID_SECP256K1_PRIVATE_KEY');
  const P = secpPointMul(d0);
  // BIP-340: lift_x enforces even Y
  const P_even = (P[1] & 1n) === 0n ? P : [P[0], SECP_P - P[1]];
  const pxBuf = bigIntToBytes(P_even[0], 32);
  const tweakHash = bip340TaggedHash('TapTweak', pxBuf);
  const t = bytesToBigInt(tweakHash);
  if (t >= SECP_N) throw new Error('TAPROOT_INVALID_TWEAK');
  const Q = secpPointAdd(P_even, secpPointMul(t));
  if (!Q) throw new Error('TAPROOT_INFINITY_POINT');
  const qxBuf = bigIntToBytes(Q[0], 32);
  return bech32mEncodeWitnessV1(hrp, qxBuf);
}

// ---------------------------------------------------------------------------
// Bitcoin WIF (Wallet Import Format) Parser & Multi-Format Key Expansion
// ---------------------------------------------------------------------------
export function parseWifPrivateKey(wifStr) {
  const decoded = base58CheckDecode(wifStr);
  try {
    const version = decoded[0];
    if (version !== 0x80 && version !== 0xef) {
      throw new Error('WIF_UNSUPPORTED_VERSION_BYTE');
    }
    const testnet = version === 0xef;
    if (decoded.length === 33) {
      const key = Buffer.from(decoded.subarray(1, 33));
      const kInt = bytesToBigInt(key);
      if (kInt <= 0n || kInt >= SECP_N) {
        zeroizeBuffer(key);
        throw new Error('WIF_PRIVATE_KEY_OUT_OF_RANGE');
      }
      return { privateKey32: key, compressed: false, testnet };
    }
    if (decoded.length === 34 && decoded[33] === 0x01) {
      const key = Buffer.from(decoded.subarray(1, 33));
      const kInt = bytesToBigInt(key);
      if (kInt <= 0n || kInt >= SECP_N) {
        zeroizeBuffer(key);
        throw new Error('WIF_PRIVATE_KEY_OUT_OF_RANGE');
      }
      return { privateKey32: key, compressed: true, testnet };
    }
    throw new Error('WIF_INVALID_LENGTH_OR_COMPRESSION_FLAG');
  } finally {
    zeroizeBuffer(decoded);
  }
}

export function encodeWifPrivateKey(priv32, { compressed = true, testnet = false } = {}) {
  const ver = Buffer.from([testnet ? 0xef : 0x80]);
  const payload = compressed ? Buffer.concat([priv32, Buffer.from([0x01])]) : Buffer.from(priv32);
  try {
    return base58CheckEncode(ver, payload);
  } finally {
    zeroizeBuffer(payload);
  }
}

export function deriveAllPublicAddressesFromSecp256k1Key(priv32, { compressedPreferred = true, testnet = false } = {}) {
  const pubCompressed = secpPubKeyFromPriv32(priv32, 'compressed');
  const pubUncompressed = secpPubKeyFromPriv32(priv32, 'uncompressed');
  try {
    const p2pkhVer = testnet ? [0x6f] : [0x00];
    const p2shVer = testnet ? [0xc4] : [0x05];
    const bechHrp = testnet ? 'tb' : 'bc';

    const hash160Local = (b) => {
      const s = sha256(b);
      try {
        return crypto.createHash('ripemd160').update(s).digest();
      } catch {
        // Fallback via encodeBtcP2pkh on mainnet when ripemd160 OpenSSL legacy absent
        return base58CheckDecode(encodeBtcP2pkh(b)).subarray(1);
      } finally {
        zeroizeBuffer(s);
      }
    };

    const p2pkhCompressed = testnet
      ? base58CheckEncode(p2pkhVer, hash160Local(pubCompressed))
      : encodeBtcP2pkh(pubCompressed);
    const p2pkhUncompressed = testnet
      ? base58CheckEncode(p2pkhVer, hash160Local(pubUncompressed))
      : encodeBtcP2pkh(pubUncompressed);
    const p2shP2wpkh = testnet
      ? base58CheckEncode(p2shVer, hash160Local(Buffer.concat([Buffer.from([0x00, 0x14]), hash160Local(pubCompressed)])))
      : encodeBtcP2shP2wpkh(pubCompressed);
    const p2wpkh = testnet
      ? bech32EncodeWitnessV0(bechHrp, hash160Local(pubCompressed))
      : encodeBtcBech32P2wpkh(pubCompressed);
    const p2tr = encodeBtcBech32mTaprootFromPriv32(priv32, bechHrp);
    const evmEip55 = encodeEthereumEip55(pubUncompressed);

    return Object.freeze({
      compressed_preferred: Boolean(compressedPreferred),
      testnet: Boolean(testnet),
      btc_p2pkh_compressed: p2pkhCompressed,
      btc_p2pkh_uncompressed: p2pkhUncompressed,
      btc_p2sh_p2wpkh: p2shP2wpkh,
      btc_p2wpkh: p2wpkh,
      btc_p2tr_taproot: p2tr,
      evm_eip55: evmEip55,
    });
  } finally {
    zeroizeBuffer(pubCompressed);
    zeroizeBuffer(pubUncompressed);
  }
}

// ---------------------------------------------------------------------------
// Solana Associated Token Account (ATA) PDA Derivation (Exact Ed25519 Off-Curve Check)
// ---------------------------------------------------------------------------
const ED_P = (1n << 255n) - 19n;
const ED_D = mod(-121665n * modInv(121666n, ED_P), ED_P);
const ED_SQRT_M1 = modPow(2n, (ED_P - 1n) / 4n, ED_P);

export function isOnEd25519Curve(bytes32) {
  if (!bytes32 || bytes32.length !== 32) return false;
  // Little-endian y coordinate (clear sign bit 255)
  let y = 0n;
  for (let i = 31; i >= 0; i -= 1) {
    const b = i === 31 ? (bytes32[i] & 0x7f) : bytes32[i];
    y = (y << 8n) | BigInt(b);
  }
  if (y >= ED_P) return false;
  const y2 = mod(y * y, ED_P);
  const u = mod(y2 - 1n, ED_P);
  const v = mod(ED_D * y2 + 1n, ED_P);
  if (v === 0n) return false;
  // Compute x = u * v^3 * (u * v^7)^((p-5)/8) mod p (RFC 8032 §5.1.3)
  const v3 = mod(v * v * v, ED_P);
  const v7 = mod(v3 * v3 * v, ED_P);
  let x = mod(u * v3 * modPow(mod(u * v7, ED_P), (ED_P - 5n) / 8n, ED_P), ED_P);
  const vx2 = mod(v * x * x, ED_P);
  if (vx2 === u) return true;
  if (vx2 === mod(-u, ED_P)) {
    x = mod(x * ED_SQRT_M1, ED_P);
    return mod(v * x * x, ED_P) === u;
  }
  return false;
}

export function findSolanaProgramAddress(seeds, programIdBase58) {
  const progBytes = base58Decode(programIdBase58);
  if (progBytes.length !== 32) throw new Error('SOLANA_PROGRAM_ID_MUST_BE_32_BYTES');
  const marker = Buffer.from('ProgramDerivedAddress', 'utf8');
  for (let bump = 255; bump >= 0; bump -= 1) {
    const buf = Buffer.concat([...seeds, Buffer.from([bump]), progBytes, marker]);
    const hash = sha256(buf);
    if (!isOnEd25519Curve(hash)) {
      return Object.freeze({
        address: base58Encode(hash),
        bump,
      });
    }
  }
  throw new Error('SOLANA_PDA_NOT_FOUND');
}

export function deriveSolanaAtaAddress(
  ownerBase58,
  mintBase58 = CANONICAL_SOLANA_MINTS.WIF,
  tokenProgramBase58 = CANONICAL_SOLANA_PROGRAMS.TOKEN_PROGRAM,
) {
  const ownerBytes = base58Decode(ownerBase58);
  const tokenProgBytes = base58Decode(tokenProgramBase58);
  const mintBytes = base58Decode(mintBase58);
  if (ownerBytes.length !== 32 || tokenProgBytes.length !== 32 || mintBytes.length !== 32) {
    throw new Error('SOLANA_OWNER_PROGRAM_AND_MINT_MUST_BE_32_BYTES');
  }
  return findSolanaProgramAddress(
    [ownerBytes, tokenProgBytes, mintBytes],
    CANONICAL_SOLANA_PROGRAMS.ASSOCIATED_TOKEN_PROGRAM,
  );
}

// ---------------------------------------------------------------------------
// EIP-1014 Counterfactual CREATE2 Address Computation (RPB-18/RPB-35)
// ---------------------------------------------------------------------------
export function computeCreate2Address(deployerAddress, saltHex32, initCodeHashHex32) {
  const cleanDeployer = String(deployerAddress || '').trim().replace(/^0x/i, '');
  const cleanSalt = String(saltHex32 || '').trim().replace(/^0x/i, '');
  const cleanInitHash = String(initCodeHashHex32 || '').trim().replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]{40}$/.test(cleanDeployer)) throw new TypeError('CREATE2_INVALID_DEPLOYER_ADDRESS');
  if (!/^[0-9a-fA-F]{64}$/.test(cleanSalt)) throw new TypeError('CREATE2_INVALID_SALT_32BYTES');
  if (!/^[0-9a-fA-F]{64}$/.test(cleanInitHash)) throw new TypeError('CREATE2_INVALID_INIT_CODE_HASH_32BYTES');
  const preimage = Buffer.concat([
    Buffer.from([0xff]),
    Buffer.from(cleanDeployer, 'hex'),
    Buffer.from(cleanSalt, 'hex'),
    Buffer.from(cleanInitHash, 'hex'),
  ]);
  const digest = keccak256(preimage);
  return toEip55Address(digest.subarray(12, 32));
}

// ---------------------------------------------------------------------------
// Extended Puzzle Derivation Matrix (Mnemonic + WIF + Clue Passphrases + Taproot + Solana ATA)
// ---------------------------------------------------------------------------
export const EXTENDED_THOMA_PROFILES = Object.freeze([
  Object.freeze({
    id: 'evm-bip44-change',
    family: 'EVM',
    network: 'ethereum-compatible',
    curve: 'secp256k1',
    path_template: "m/44'/60'/{account}'/1/{index}",
    default_branch: 1,
    allowed_branches: Object.freeze([1]),
    address_encoding: 'EIP55_KECCAK256',
    wallet_hints: Object.freeze(['EVM BIP-44 Internal/Change Branch (branch=1)', 'Hidden/change EVM derivation sweep']),
  }),
  Object.freeze({
    id: 'evm-exodus-hardened-branch',
    family: 'EVM',
    network: 'ethereum-compatible',
    curve: 'secp256k1',
    path_template: "m/44'/60'/{account}'/0'/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'EIP55_KECCAK256',
    wallet_hints: Object.freeze(['EVM Hardened-Branch Alternate (m/44\'/60\'/0\'/0\'/i)', 'Non-standard hardened branch sweep']),
  }),
  Object.freeze({
    id: 'btc-bip84-change',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    path_template: "m/84'/0'/{account}'/1/{index}",
    default_branch: 1,
    allowed_branches: Object.freeze([1]),
    address_encoding: 'BECH32_P2WPKH_BC1Q',
    wallet_hints: Object.freeze(['BIP-84 Native SegWit Change Branch (bc1q..., branch=1)', 'UTXO change-heuristic audit']),
  }),
  Object.freeze({
    id: 'btc-bip86-p2tr',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    path_template: "m/86'/0'/{account}'/{branch}/{index}",
    default_branch: 0,
    allowed_branches: Object.freeze([0, 1]),
    address_encoding: 'BECH32M_P2TR_BC1P',
    wallet_hints: Object.freeze(['BIP-86 Taproot (bc1p...)', 'Sparrow Taproot', 'Leather / Xverse Taproot']),
  }),
  Object.freeze({
    id: 'btc-bip86-change',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    path_template: "m/86'/0'/{account}'/1/{index}",
    default_branch: 1,
    allowed_branches: Object.freeze([1]),
    address_encoding: 'BECH32M_P2TR_BC1P',
    wallet_hints: Object.freeze(['BIP-86 Taproot Change Branch (bc1p..., branch=1)', 'Taproot change-output sweep']),
  }),
  Object.freeze({
    id: 'sol-slip0010-coinbase',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    path_template: "m/44'/501'/{index}'/0'/0'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Coinbase Wallet (Solana BIP-44 depth-5)', 'Exodus / SLIP-0010 variant']),
  }),
  Object.freeze({
    id: 'sol-slip0010-phantom-depth5',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    path_template: "m/44'/501'/0'/0'/{index}'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Phantom / Solflare (depth-5 change sweep)', 'Solana CLI depth-5']),
  }),
  Object.freeze({
    id: 'sol-slip0010-sollet-legacy',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    path_template: "m/501'/{index}'/0'/0'",
    default_branch: 0,
    allowed_branches: Object.freeze([0]),
    address_encoding: 'BASE58_ED25519_PUBKEY',
    wallet_hints: Object.freeze(['Sollet Legacy', 'Deprecated Phantom SLIP-0010']),
  }),
]);

export const EXTENDED_V34_PROFILES = EXTENDED_THOMA_PROFILES;

export const EXTENDED_PROFILE_IDS = Object.freeze([
  ...WALLET_PROFILE_CATALOGUE.map((p) => p.id),
  ...EXTENDED_THOMA_PROFILES.map((p) => p.id),
]);

export function deriveFullPuzzleMatrix({
  mnemonic = null,
  wif = null,
  rawPrivateKeyHex = null,
  candidatePassphrases = [''],
  profileIds = EXTENDED_PROFILE_IDS,
  account = 0,
  branch = 0,
  startIndex = 0,
  count = 10,
  extraIndices = [37, 613],
  customPaths = [],
  solanaMints = [
    { symbol: 'WIF', mint: CANONICAL_SOLANA_MINTS.WIF },
    { symbol: 'USDC', mint: CANONICAL_SOLANA_MINTS.USDC },
  ],
  maxTotalDerivations = Infinity,
} = {}) {
  const dedup = new Map();
  const coverage = [];
  let totalDerivations = 0;

  const addEntry = ({ family, network, address, encoding, provenance }) => {
    const key = `${family}:${address}`;
    if (!dedup.has(key)) {
      dedup.set(key, {
        family,
        network,
        address,
        encoding,
        provenance_paths: [],
        solana_atas: [],
      });
    }
    const rec = dedup.get(key);
    rec.provenance_paths.push(Object.freeze(provenance));
    if (family === 'SOL' && rec.solana_atas.length === 0 && Array.isArray(solanaMints)) {
      for (const m of solanaMints) {
        try {
          const ataStd = deriveSolanaAtaAddress(address, m.mint, CANONICAL_SOLANA_PROGRAMS.TOKEN_PROGRAM);
          const ata2022 = deriveSolanaAtaAddress(address, m.mint, CANONICAL_SOLANA_PROGRAMS.TOKEN_2022_PROGRAM);
          rec.solana_atas.push(Object.freeze({
            symbol: m.symbol || 'CUSTOM',
            mint: m.mint,
            ata_spl: ataStd.address,
            ata_token2022: ata2022.address,
          }));
        } catch {
          // ignore malformed custom mint
        }
      }
    }
  };

  // 1. Standalone WIF or Raw Hex Private Key expansion
  if (wif && String(wif).trim()) {
    const parsed = parseWifPrivateKey(String(wif).trim());
    try {
      const addrs = deriveAllPublicAddressesFromSecp256k1Key(parsed.privateKey32, {
        compressedPreferred: parsed.compressed,
        testnet: parsed.testnet,
      });
      const net = parsed.testnet ? 'bitcoin-testnet' : 'bitcoin-mainnet';
      addEntry({ family: 'BTC', network: net, address: addrs.btc_p2pkh_compressed, encoding: 'WIF_P2PKH_COMPRESSED', provenance: { source: 'WIF', format: 'compressed_p2pkh', wif_was_compressed: parsed.compressed } });
      addEntry({ family: 'BTC', network: net, address: addrs.btc_p2pkh_uncompressed, encoding: 'WIF_P2PKH_UNCOMPRESSED', provenance: { source: 'WIF', format: 'uncompressed_p2pkh', wif_was_compressed: parsed.compressed } });
      addEntry({ family: 'BTC', network: net, address: addrs.btc_p2sh_p2wpkh, encoding: 'WIF_P2SH_P2WPKH', provenance: { source: 'WIF', format: 'p2sh_p2wpkh', wif_was_compressed: parsed.compressed } });
      addEntry({ family: 'BTC', network: net, address: addrs.btc_p2wpkh, encoding: 'WIF_BECH32_P2WPKH', provenance: { source: 'WIF', format: 'p2wpkh', wif_was_compressed: parsed.compressed } });
      addEntry({ family: 'BTC', network: net, address: addrs.btc_p2tr_taproot, encoding: 'WIF_BECH32M_P2TR', provenance: { source: 'WIF', format: 'p2tr_taproot', wif_was_compressed: parsed.compressed } });
      addEntry({ family: 'EVM', network: 'ethereum-compatible', address: addrs.evm_eip55, encoding: 'WIF_TO_EVM_EIP55', provenance: { source: 'WIF', format: 'secp256k1_evm', wif_was_compressed: parsed.compressed } });
      coverage.push(Object.freeze({ source: 'WIF', testnet: parsed.testnet, compressed_flag: parsed.compressed }));
    } finally {
      zeroizeBuffer(parsed.privateKey32);
    }
  }

  if (rawPrivateKeyHex && String(rawPrivateKeyHex).trim()) {
    const hex = String(rawPrivateKeyHex).trim().replace(/^0x/i, '');
    if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('RAW_PRIVATE_KEY_MUST_BE_32_BYTES_HEX');
    const scalar = BigInt(`0x${hex}`);
    if (scalar <= 0n || scalar >= SECP_N) throw new Error('RAW_PRIVATE_KEY_OUT_OF_RANGE');
    const keyBuf = Buffer.from(hex, 'hex');
    try {
      const addrs = deriveAllPublicAddressesFromSecp256k1Key(keyBuf);
      addEntry({ family: 'EVM', network: 'ethereum-compatible', address: addrs.evm_eip55, encoding: 'RAW_HEX_EVM_EIP55', provenance: { source: 'RAW_HEX', format: 'evm_eip55' } });
      addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2pkh_compressed, encoding: 'RAW_HEX_P2PKH_COMPRESSED', provenance: { source: 'RAW_HEX', format: 'compressed_p2pkh' } });
      addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2pkh_uncompressed, encoding: 'RAW_HEX_P2PKH_UNCOMPRESSED', provenance: { source: 'RAW_HEX', format: 'uncompressed_p2pkh' } });
      addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2sh_p2wpkh, encoding: 'RAW_HEX_P2SH_P2WPKH', provenance: { source: 'RAW_HEX', format: 'p2sh_p2wpkh' } });
      addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2wpkh, encoding: 'RAW_HEX_BECH32_P2WPKH', provenance: { source: 'RAW_HEX', format: 'p2wpkh' } });
      addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2tr_taproot, encoding: 'RAW_HEX_BECH32M_P2TR', provenance: { source: 'RAW_HEX', format: 'p2tr_taproot' } });
      coverage.push(Object.freeze({ source: 'RAW_HEX', derived_families: ['EVM', 'BTC'] }));
    } finally {
      zeroizeBuffer(keyBuf);
    }
  }

  // 2. Mnemonic multi-convention + candidate passphrase + high-gap matrix
  let truncatedByMaxTotal = false;
  if (mnemonic && String(mnemonic).trim()) {
    const validation = validateMnemonicFormat(mnemonic, { passphraseProvided: candidatePassphrases.some((p) => p !== '') });
    if (!validation.valid) {
      throw new Error(`MNEMONIC_VALIDATION_FAILED:${validation.status}`);
    }

    const indexSet = new Set();
    const safeCount = Number(count ?? 10);
    if (!Number.isSafeInteger(safeCount) || safeCount < 1) throw new Error('INVALID_COUNT');
    const safeStart = Number(startIndex ?? 0);
    if (!Number.isSafeInteger(safeStart) || safeStart < 0) throw new Error('INVALID_START_INDEX');
    for (let i = 0; i < safeCount; i += 1) indexSet.add(safeStart + i);
    for (const ex of (extraIndices || [])) {
      if (Number.isSafeInteger(ex) && ex >= 0 && ex < 0x80000000) indexSet.add(ex);
    }
    const indices = [...indexSet].sort((a, b) => a - b);

    const passList = (Array.isArray(candidatePassphrases) && candidatePassphrases.length > 0)
      ? [...new Set(candidatePassphrases.map((p) => String(p ?? '')))]
      : [''];

    for (let pIdx = 0; pIdx < passList.length; pIdx += 1) {
      const pass = passList[pIdx];
      const passLabel = pass === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${pIdx}`;
      const seedBuf = mnemonicToSeedBuffer(mnemonic, pass);
      try {
        for (const pid of profileIds) {
          const profile = WALLET_PROFILE_CATALOGUE.find((p) => p.id === pid)
            || EXTENDED_THOMA_PROFILES.find((p) => p.id === pid);
          if (!profile) continue;
          const effBranch = profile.allowed_branches.includes(branch) ? branch : profile.default_branch;

          let derivedForProfile = 0;
          let maxDerivedIdx = null;
          for (const idx of indices) {
            if (totalDerivations >= maxTotalDerivations) {
              truncatedByMaxTotal = true;
              break;
            }
            totalDerivations += 1;
            derivedForProfile += 1;
            maxDerivedIdx = idx;
            const pStr = profile.path_template
              .replaceAll('{account}', String(account))
              .replaceAll('{branch}', String(effBranch))
              .replaceAll('{index}', String(idx));

            if (profile.curve === 'secp256k1') {
              const node = deriveBip32Path(seedBuf, pStr);
              try {
                let address;
                if (profile.address_encoding === 'BECH32M_P2TR_BC1P') {
                  address = encodeBtcBech32mTaprootFromPriv32(node.key, 'bc');
                } else if (profile.address_encoding === 'EIP55_KECCAK256') {
                  const pub = secpPubKeyFromPriv32(node.key, 'uncompressed');
                  address = encodeEthereumEip55(pub);
                  zeroizeBuffer(pub);
                } else if (profile.address_encoding === 'BASE58CHECK_P2PKH_1') {
                  const pub = secpPubKeyFromPriv32(node.key, 'compressed');
                  address = encodeBtcP2pkh(pub);
                  zeroizeBuffer(pub);
                } else if (profile.address_encoding === 'BASE58CHECK_P2SH_P2WPKH_3') {
                  const pub = secpPubKeyFromPriv32(node.key, 'compressed');
                  address = encodeBtcP2shP2wpkh(pub);
                  zeroizeBuffer(pub);
                } else {
                  const pub = secpPubKeyFromPriv32(node.key, 'compressed');
                  address = encodeBtcBech32P2wpkh(pub);
                  zeroizeBuffer(pub);
                }
                addEntry({
                  family: profile.family,
                  network: profile.network,
                  address,
                  encoding: profile.address_encoding,
                  provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: pid, path: pStr, account, branch: effBranch, index: idx },
                });
              } finally {
                zeroizeBuffer(node.key);
                zeroizeBuffer(node.chainCode);
              }
            } else if (profile.curve === 'ed25519') {
              const node = deriveSlip0010Ed25519Path(seedBuf, pStr);
              try {
                const pub32 = ed25519PublicKeyFromSeed32(node.key);
                const address = encodeSolanaBase58(pub32);
                zeroizeBuffer(pub32);
                addEntry({
                  family: 'SOL',
                  network: 'solana-mainnet',
                  address,
                  encoding: 'BASE58_ED25519_PUBKEY',
                  provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: pid, path: pStr, account, branch: 0, index: idx },
                });
              } finally {
                zeroizeBuffer(node.key);
                zeroizeBuffer(node.chainCode);
              }
            }
          }
          if (derivedForProfile > 0) {
            coverage.push(Object.freeze({ profile_id: pid, passphrase_label: passLabel, indices_count: derivedForProfile, max_index: maxDerivedIdx }));
          }
        }

        // Custom operator-specified derivation paths (e.g. m or m/44'/60'/0'/0/613)
        for (const cp of (customPaths || [])) {
          const cleanPath = typeof cp === 'string' ? cp.trim() : '';
          if (!cleanPath || (cleanPath !== 'm' && !cleanPath.startsWith('m/'))) continue;
          if (totalDerivations >= maxTotalDerivations) break;
          totalDerivations += 1;
          const isSol = /^m\/(?:44'\/)?501'(?:\/|$)/.test(cleanPath);
          if (isSol) {
            const node = deriveSlip0010Ed25519Path(seedBuf, cleanPath);
            try {
              const pub32 = ed25519PublicKeyFromSeed32(node.key);
              addEntry({ family: 'SOL', network: 'solana-mainnet', address: encodeSolanaBase58(pub32), encoding: 'CUSTOM_ED25519', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
              zeroizeBuffer(pub32);
            } finally { zeroizeBuffer(node.key); zeroizeBuffer(node.chainCode); }
          } else {
            const node = deriveBip32Path(seedBuf, cleanPath);
            try {
              const addrs = deriveAllPublicAddressesFromSecp256k1Key(node.key);
              addEntry({ family: 'EVM', network: 'ethereum-compatible', address: addrs.evm_eip55, encoding: 'CUSTOM_EVM_EIP55', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
              addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2pkh_compressed, encoding: 'CUSTOM_BTC_P2PKH', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
              addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2sh_p2wpkh, encoding: 'CUSTOM_BTC_P2SH_P2WPKH', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
              addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2wpkh, encoding: 'CUSTOM_BTC_P2WPKH', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
              addEntry({ family: 'BTC', network: 'bitcoin-mainnet', address: addrs.btc_p2tr_taproot, encoding: 'CUSTOM_BTC_P2TR', provenance: { source: 'MNEMONIC', passphrase_label: passLabel, profile_id: 'custom-path', path: cleanPath } });
            } finally { zeroizeBuffer(node.key); zeroizeBuffer(node.chainCode); }
          }
        }
      } finally {
        zeroizeBuffer(seedBuf);
      }
    }
  }

  const identifiers = [...dedup.values()].map((item) => Object.freeze({
    ...item,
    provenance_paths: Object.freeze(item.provenance_paths),
    solana_atas: Object.freeze(item.solana_atas),
    multi_profile_collision: item.provenance_paths.length > 1,
  }));

  return Object.freeze({
    schema: 'td613.hma.puzzle-derivation-matrix/v3',
    unique_identifier_count: identifiers.length,
    multi_profile_collisions: identifiers.filter((x) => x.multi_profile_collision).length,
    total_derivations_executed: totalDerivations,
    truncated: truncatedByMaxTotal,
    identifiers: Object.freeze(identifiers),
    coverage: Object.freeze(coverage),
    private_keys_exported: false,
  });
}

// ---------------------------------------------------------------------------
// RFC-6979 Deterministic secp256k1 ECDSA Signer (Low-S EIP-2 + Exact yParity)
// ---------------------------------------------------------------------------
function rfc6979GenerateK(priv32, hash32) {
  let V = Buffer.alloc(32, 0x01);
  let K = Buffer.alloc(32, 0x00);
  const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
  // RFC 6979 section 2.3.4 bits2octets: reduce hash integer modulo curve order n
  const hReduced = bigIntToBytes(mod(bytesToBigInt(hash32), SECP_N), 32);

  K = hmac(K, Buffer.concat([V, Buffer.from([0x00]), priv32, hReduced]));
  V = hmac(K, V);
  K = hmac(K, Buffer.concat([V, Buffer.from([0x01]), priv32, hReduced]));
  V = hmac(K, V);

  for (let attempt = 0; attempt < 64; attempt += 1) {
    V = hmac(K, V);
    const k = bytesToBigInt(V);
    if (k >= 1n && k < SECP_N) {
      return { k, cleanup: () => { zeroizeBuffer(V); zeroizeBuffer(K); } };
    }
    K = hmac(K, Buffer.concat([V, Buffer.from([0x00])]));
    V = hmac(K, V);
  }
  zeroizeBuffer(V);
  zeroizeBuffer(K);
  throw new Error('RFC6979_NONCE_EXHAUSTED');
}

export function signSecp256k1DigestDeterministic(priv32, hash32) {
  const d = bytesToBigInt(priv32);
  if (d <= 0n || d >= SECP_N) throw new Error('INVALID_PRIVATE_KEY');
  const z = bytesToBigInt(hash32);
  const { k, cleanup } = rfc6979GenerateK(priv32, hash32);
  try {
    const R = secpPointMul(k);
    const r = mod(R[0], SECP_N);
    if (r === 0n) throw new Error('ECDSA_ZERO_R');
    let s = mod(modInv(k, SECP_N) * mod(z + r * d, SECP_N), SECP_N);
    if (s === 0n) throw new Error('ECDSA_ZERO_S');
    let yParity = Number(R[1] & 1n);
    if (R[0] >= SECP_N) yParity ^= 2; // practically unreachable (2^-128)
    // EIP-2 canonical low-S normalization
    if (s > SECP_HALF_N) {
      s = SECP_N - s;
      yParity ^= 1;
    }
    return Object.freeze({
      r: bigIntToBytes(r, 32),
      s: bigIntToBytes(s, 32),
      yParity,
      rHex: `0x${r.toString(16).padStart(64, '0')}`,
      sHex: `0x${s.toString(16).padStart(64, '0')}`,
    });
  } finally {
    cleanup();
  }
}

// ---------------------------------------------------------------------------
// EVM RLP Encoder + EIP-1559 (Type-2) & Legacy EIP-155 Transaction Signer
// ---------------------------------------------------------------------------
function intToMinimalBuffer(val) {
  const n = BigInt(val ?? 0n);
  if (n < 0n) throw new Error('RLP_NEGATIVE_INT_FORBIDDEN');
  if (n === 0n) return Buffer.alloc(0);
  let hex = n.toString(16);
  if (hex.length % 2 === 1) hex = `0${hex}`;
  return Buffer.from(hex, 'hex');
}

function hexToBuf(hexStr) {
  if (hexStr === undefined || hexStr === null) return Buffer.alloc(0);
  const trimmed = String(hexStr).trim();
  if (!trimmed || trimmed.toLowerCase() === '0x') return Buffer.alloc(0);
  const clean = trimmed.replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('INVALID_HEX_STRING');
  }
  return Buffer.from(clean.length % 2 === 1 ? `0${clean}` : clean, 'hex');
}

function strictHexToBuf(hexStr, expectedBytes = null) {
  if (hexStr === undefined || hexStr === null) {
    if (expectedBytes !== null && expectedBytes > 0) throw new Error(`INVALID_HEX_LENGTH_EXPECTED_${expectedBytes}_BYTES`);
    return Buffer.alloc(0);
  }
  const trimmed = String(hexStr).trim();
  if (!trimmed || trimmed.toLowerCase() === '0x') {
    if (expectedBytes !== null && expectedBytes > 0) throw new Error(`INVALID_HEX_LENGTH_EXPECTED_${expectedBytes}_BYTES`);
    return Buffer.alloc(0);
  }
  const clean = trimmed.replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('INVALID_HEX_STRING');
  }
  if (clean.length % 2 !== 0) {
    throw new Error('ODD_LENGTH_HEX_FORBIDDEN');
  }
  const buf = Buffer.from(clean, 'hex');
  if (expectedBytes !== null && buf.length !== expectedBytes) {
    throw new Error(`INVALID_HEX_LENGTH_EXPECTED_${expectedBytes}_BYTES`);
  }
  return buf;
}

function normalizeEvmAccessList(accessList) {
  if (!Array.isArray(accessList) || accessList.length === 0) return [];
  return accessList.map((entry) => {
    const rawAddr = Array.isArray(entry) ? entry[0] : entry?.address;
    const rawKeys = Array.isArray(entry) ? entry[1] : (entry?.storageKeys ?? entry?.storage_keys);
    const addrBuf = strictHexToBuf(rawAddr, 20);
    if (rawKeys !== undefined && rawKeys !== null && !Array.isArray(rawKeys)) {
      throw new Error('EVM_ACCESS_LIST_KEYS_MUST_BE_ARRAY');
    }
    const slotBufs = (rawKeys || []).map((k) => strictHexToBuf(k, 32));
    return [addrBuf, slotBufs];
  });
}

function encodeLength(len, offset) {
  if (len < 56) return Buffer.from([len + offset]);
  const lenBuf = intToMinimalBuffer(len);
  return Buffer.concat([Buffer.from([lenBuf.length + offset + 55]), lenBuf]);
}

export function rlpEncode(input) {
  if (Array.isArray(input)) {
    const encodedItems = Buffer.concat(input.map((item) => rlpEncode(item)));
    return Buffer.concat([encodeLength(encodedItems.length, 0xc0), encodedItems]);
  }
  if (typeof input === 'string') {
    throw new TypeError('RLP_STRING_FORBIDDEN_USE_BUFFER');
  }
  if (!Buffer.isBuffer(input) && !(input instanceof Uint8Array)) {
    throw new TypeError('RLP_ITEM_MUST_BE_BUFFER_OR_UINT8ARRAY');
  }
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (buf.length === 1 && buf[0] < 0x80) return buf;
  return Buffer.concat([encodeLength(buf.length, 0x80), buf]);
}

export function ecRecoverEvmAddress(digest32, rHex, sHex, yParity) {
  const r = BigInt(rHex);
  const s = BigInt(sHex);
  const z = bytesToBigInt(digest32);
  if (r <= 0n || r >= SECP_N || s <= 0n || s >= SECP_N) throw new Error('ECRECOVER_INVALID_RS');
  const x = r;
  const y2 = mod(modPow(x, 3n, SECP_P) + 7n, SECP_P);
  let y = modPow(y2, (SECP_P + 1n) / 4n, SECP_P);
  if (mod(y * y, SECP_P) !== y2) throw new Error('ECRECOVER_X_NOT_ON_CURVE');
  if (Number(y & 1n) !== (Number(yParity) & 1)) y = SECP_P - y;
  const R = [x, y];
  const rInv = modInv(r, SECP_N);
  const u1 = mod(-z * rInv, SECP_N);
  const u2 = mod(s * rInv, SECP_N);
  const Q = secpPointAdd(secpPointMul(u1), secpPointMul(u2, R));
  if (!Q) throw new Error('ECRECOVER_INFINITY');
  const uncomp = Buffer.concat([Buffer.from([0x04]), bigIntToBytes(Q[0], 32), bigIntToBytes(Q[1], 32)]);
  return encodeEthereumEip55(uncomp);
}

const UINT64_MAX = (1n << 64n) - 1n;
const UINT256_MAX = (1n << 256n) - 1n;
const ZERO_EVM_ADDRESS = '0x0000000000000000000000000000000000000000';

/**
 * Signs an EIP-7702 (Pectra) authorization tuple:
 *   digest = keccak256(0x05 || rlp([chain_id, delegate_address, nonce]))
 * Enforces chain_id=0 wildcard opt-in, uint64 nonce bound, strict 20-byte delegate,
 * canonical low-S (<= SECP_HALF_N), y_parity in {0, 1}, and ecRecover self-verification.
 */
export function signEip7702Authorization({
  privateKey32,
  chainId,
  delegateAddress,
  nonce = 0n,
  allowWildcardChainIdZero = false,
} = {}) {
  if (chainId === undefined || chainId === null || chainId === '') {
    throw new Error('EIP7702_CHAIN_ID_REQUIRED');
  }
  const cid = BigInt(chainId);
  if (cid < 0n || cid > UINT256_MAX) throw new Error('EIP7702_CHAIN_ID_OUT_OF_RANGE');
  if (cid === 0n && allowWildcardChainIdZero !== true) {
    throw new Error('EIP7702_WILDCARD_CHAIN_ID_ZERO_REQUIRES_EXPLICIT_ACK');
  }
  const authNonce = BigInt(nonce ?? 0n);
  if (authNonce < 0n || authNonce > UINT64_MAX) throw new Error('EIP7702_AUTH_NONCE_OUT_OF_RANGE');
  const delegateBuf = strictHexToBuf(delegateAddress, 20);
  const delegateEip55 = toEip55Address(delegateBuf);

  const pubUncomp = secpPubKeyFromPriv32(privateKey32, 'uncompressed');
  const authorityAddress = encodeEthereumEip55(pubUncomp);
  zeroizeBuffer(pubUncomp);

  const payload = Buffer.concat([
    Buffer.from([0x05]),
    rlpEncode([intToMinimalBuffer(cid), delegateBuf, intToMinimalBuffer(authNonce)]),
  ]);
  const digest = keccak256(payload);
  const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
  if (sig.yParity !== 0 && sig.yParity !== 1) throw new Error('EIP7702_INVALID_Y_PARITY');
  const rBig = bytesToBigInt(sig.r);
  const sBig = bytesToBigInt(sig.s);
  if (rBig <= 0n || rBig >= SECP_N || sBig <= 0n || sBig > SECP_HALF_N) {
    throw new Error('EIP7702_NON_CANONICAL_SIGNATURE');
  }
  const recovered = ecRecoverEvmAddress(digest, sig.rHex, sig.sHex, sig.yParity);
  if (recovered.toLowerCase() !== authorityAddress.toLowerCase()) {
    throw new Error('EIP7702_AUTH_SELF_VERIFY_FAILED');
  }

  return Object.freeze({
    magic: '0x05',
    authority: authorityAddress,
    chainId: cid.toString(),
    address: delegateEip55,
    nonce: authNonce.toString(),
    yParity: sig.yParity,
    r: sig.rHex,
    s: sig.sHex,
    digestHex: `0x${digest.toString('hex')}`,
    wildcardChainIdZero: cid === 0n,
    clearsDelegation: delegateEip55.toLowerCase() === ZERO_EVM_ADDRESS,
    ecdsaSelfVerified: true,
  });
}

function normalizeEip7702AuthorizationList(authorizationList, expectedChainId, { allowWildcardChainIdZero = false } = {}) {
  if (!Array.isArray(authorizationList) || authorizationList.length === 0) {
    throw new Error('EIP7702_AUTHORIZATION_LIST_REQUIRED');
  }
  const expectedCid = BigInt(expectedChainId);
  let wildcardChainIdZeroPresent = false;
  const normalizedMeta = [];
  const encodedTuples = authorizationList.map((raw) => {
    if (!raw || typeof raw !== 'object') throw new Error('INVALID_EIP7702_AUTHORIZATION_TUPLE');
    const cid = BigInt(raw.chainId ?? raw.chain_id);
    if (cid < 0n || cid > UINT256_MAX) throw new Error('EIP7702_CHAIN_ID_OUT_OF_RANGE');
    if (cid === 0n) {
      if (allowWildcardChainIdZero !== true) {
        throw new Error('EIP7702_WILDCARD_CHAIN_ID_ZERO_REQUIRES_EXPLICIT_OPT_IN');
      }
      wildcardChainIdZeroPresent = true;
    } else if (cid !== expectedCid) {
      throw new Error('EIP7702_AUTH_CHAIN_ID_MISMATCH');
    }
    const addrBuf = strictHexToBuf(raw.address ?? raw.delegateAddress ?? raw.delegate_address, 20);
    const aNonce = BigInt(raw.nonce);
    if (aNonce < 0n || aNonce > UINT64_MAX) throw new Error('EIP7702_AUTH_NONCE_OUT_OF_RANGE');
    const yParity = Number(raw.yParity ?? raw.y_parity);
    if (!Number.isInteger(yParity) || (yParity !== 0 && yParity !== 1)) {
      throw new Error('EIP7702_INVALID_Y_PARITY');
    }
    const rBuf = strictHexToBuf(raw.r, 32);
    const sBuf = strictHexToBuf(raw.s, 32);
    const rBig = bytesToBigInt(rBuf);
    const sBig = bytesToBigInt(sBuf);
    if (rBig <= 0n || rBig >= SECP_N || sBig <= 0n || sBig > SECP_HALF_N) {
      throw new Error('EIP7702_NON_CANONICAL_SIGNATURE');
    }
    const authDigest = keccak256(Buffer.concat([
      Buffer.from([0x05]),
      rlpEncode([intToMinimalBuffer(cid), addrBuf, intToMinimalBuffer(aNonce)]),
    ]));
    const recoveredAuthority = ecRecoverEvmAddress(
      authDigest,
      `0x${rBuf.toString('hex')}`,
      `0x${sBuf.toString('hex')}`,
      yParity,
    );
    const eip55Addr = toEip55Address(addrBuf);
    normalizedMeta.push(Object.freeze({
      authority: recoveredAuthority,
      chainId: cid.toString(),
      address: eip55Addr,
      nonce: aNonce.toString(),
      yParity,
      r: `0x${rBuf.toString('hex')}`,
      s: `0x${sBuf.toString('hex')}`,
    }));
    return [
      intToMinimalBuffer(cid),
      addrBuf,
      intToMinimalBuffer(aNonce),
      intToMinimalBuffer(yParity),
      intToMinimalBuffer(rBig),
      intToMinimalBuffer(sBig),
    ];
  });

  // Detect same-tx clear ordering trap: a non-zero delegation followed by zero-address clear on the same authority
  const seenNonZeroByAuth = new Set();
  let sameTxClearPrecedesCallWarning = false;
  for (const m of normalizedMeta) {
    const k = m.authority.toLowerCase();
    if (m.address.toLowerCase() === ZERO_EVM_ADDRESS) {
      if (seenNonZeroByAuth.has(k)) sameTxClearPrecedesCallWarning = true;
    } else {
      seenNonZeroByAuth.add(k);
    }
  }
  return { encodedTuples, normalizedMeta, sameTxClearPrecedesCallWarning, wildcardChainIdZeroPresent };
}

export function signEvmTransaction({
  privateKey32,
  type = 2, // 4 = EIP-7702 SetCode, 2 = EIP-1559 (recommended), 0 = Legacy EIP-155
  chainId = 1,
  nonce = 0,
  maxPriorityFeePerGas = 1_500_000_000n,
  maxFeePerGas = 30_000_000_000n,
  gasPrice = 20_000_000_000n,
  gasLimit = 100_000n,
  to = '',
  value = 0n,
  data = '0x',
  accessList = [],
  authorizationList = [],
  allowWildcardChainIdZero = false,
}) {
  const pubUncomp = secpPubKeyFromPriv32(privateKey32, 'uncompressed');
  const fromAddress = encodeEthereumEip55(pubUncomp);
  zeroizeBuffer(pubUncomp);

  if (type === null || type === '' || typeof type === 'boolean') {
    throw new Error('UNSUPPORTED_EVM_TX_TYPE');
  }
  const txType = Number(type);
  if (!Number.isInteger(txType) || (txType !== 0 && txType !== 2 && txType !== 4)) {
    throw new Error('UNSUPPORTED_EVM_TX_TYPE');
  }
  const cid = BigInt(chainId);
  if (cid <= 0n || cid > UINT256_MAX) {
    throw new Error('EVM_CHAIN_ID_MUST_BE_POSITIVE');
  }
  const cleanToStr = String(to ?? '').trim();
  const isDeployTarget = !cleanToStr || cleanToStr.toLowerCase() === '0x';
  if (txType === 4 && isDeployTarget) {
    throw new Error('EIP7702_TYPE04_CONTRACT_CREATION_FORBIDDEN');
  }
  const toBuf = isDeployTarget ? Buffer.alloc(0) : strictHexToBuf(cleanToStr, 20);
  const dataBuf = strictHexToBuf(data);
  if (txType === 0 && Array.isArray(accessList) && accessList.length > 0) {
    throw new Error('EVM_LEGACY_TX_DOES_NOT_SUPPORT_ACCESS_LIST');
  }
  const encodedAccessList = normalizeEvmAccessList(accessList);

  if (txType === 2 || txType === 4) {
    const maxFee = BigInt(maxFeePerGas);
    const maxPrio = BigInt(maxPriorityFeePerGas);
    if (maxFee < maxPrio) {
      throw new Error('EVM_MAX_FEE_BELOW_PRIORITY_FEE');
    }
  }

  if (txType === 4) {
    const {
      encodedTuples,
      normalizedMeta,
      sameTxClearPrecedesCallWarning,
      wildcardChainIdZeroPresent,
    } = normalizeEip7702AuthorizationList(authorizationList, cid, { allowWildcardChainIdZero });
    const unsignedFields = [
      intToMinimalBuffer(cid),
      intToMinimalBuffer(nonce),
      intToMinimalBuffer(maxPriorityFeePerGas),
      intToMinimalBuffer(maxFeePerGas),
      intToMinimalBuffer(gasLimit),
      toBuf,
      intToMinimalBuffer(value),
      dataBuf,
      encodedAccessList,
      encodedTuples,
    ];
    const signingPayload = Buffer.concat([Buffer.from([0x04]), rlpEncode(unsignedFields)]);
    const digest = keccak256(signingPayload);
    const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
    if (sig.yParity !== 0 && sig.yParity !== 1) throw new Error('EIP7702_INVALID_Y_PARITY');
    const signedFields = [
      ...unsignedFields,
      intToMinimalBuffer(sig.yParity),
      intToMinimalBuffer(bytesToBigInt(sig.r)),
      intToMinimalBuffer(bytesToBigInt(sig.s)),
    ];
    const rawTx = Buffer.concat([Buffer.from([0x04]), rlpEncode(signedFields)]);
    const txHash = `0x${keccak256(rawTx).toString('hex')}`;
    const selfSponsoredDoubleNonceApplied = normalizedMeta.some(
      (m) => m.authority.toLowerCase() === fromAddress.toLowerCase() && BigInt(m.nonce) === BigInt(nonce) + 1n,
    );
    return Object.freeze({
      type: 4,
      from: fromAddress,
      to: toEip55Address(toBuf),
      chainId: Number(cid),
      nonce: Number(nonce),
      valueWei: BigInt(value).toString(),
      gasLimit: BigInt(gasLimit).toString(),
      maxPriorityFeePerGasWei: BigInt(maxPriorityFeePerGas).toString(),
      maxFeePerGasWei: BigInt(maxFeePerGas).toString(),
      accessList: encodedAccessList.map(([addr, slots]) => ({
        address: toEip55Address(addr),
        storageKeys: slots.map((s) => `0x${s.toString('hex')}`),
      })),
      authorizationList: Object.freeze(normalizedMeta),
      sameTxClearPrecedesCallWarning,
      wildcardChainIdZeroPresent,
      selfSponsoredDoubleNonceApplied,
      yParity: sig.yParity,
      r: sig.rHex,
      s: sig.sHex,
      txHash,
      rawTransactionHex: `0x${rawTx.toString('hex')}`,
    });
  }

  if (txType === 2) {
    const unsignedFields = [
      intToMinimalBuffer(cid),
      intToMinimalBuffer(nonce),
      intToMinimalBuffer(maxPriorityFeePerGas),
      intToMinimalBuffer(maxFeePerGas),
      intToMinimalBuffer(gasLimit),
      toBuf,
      intToMinimalBuffer(value),
      dataBuf,
      encodedAccessList,
    ];
    const signingPayload = Buffer.concat([Buffer.from([0x02]), rlpEncode(unsignedFields)]);
    const digest = keccak256(signingPayload);
    const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
    if (sig.yParity !== 0 && sig.yParity !== 1) throw new Error('EVM_INVALID_Y_PARITY');
    const signedFields = [
      ...unsignedFields,
      intToMinimalBuffer(sig.yParity),
      intToMinimalBuffer(bytesToBigInt(sig.r)),
      intToMinimalBuffer(bytesToBigInt(sig.s)),
    ];
    const rawTx = Buffer.concat([Buffer.from([0x02]), rlpEncode(signedFields)]);
    const txHash = `0x${keccak256(rawTx).toString('hex')}`;
    return Object.freeze({
      type: 2,
      from: fromAddress,
      to: toBuf.length === 20 ? toEip55Address(toBuf) : null,
      chainId: Number(cid),
      nonce: Number(nonce),
      valueWei: BigInt(value).toString(),
      gasLimit: BigInt(gasLimit).toString(),
      maxPriorityFeePerGasWei: BigInt(maxPriorityFeePerGas).toString(),
      maxFeePerGasWei: BigInt(maxFeePerGas).toString(),
      accessList: encodedAccessList.map(([addr, slots]) => ({
        address: toEip55Address(addr),
        storageKeys: slots.map((s) => `0x${s.toString('hex')}`),
      })),
      yParity: sig.yParity,
      r: sig.rHex,
      s: sig.sHex,
      txHash,
      rawTransactionHex: `0x${rawTx.toString('hex')}`,
    });
  }

  // Legacy EIP-155 (type 0)
  if (!Number.isInteger(Number(chainId)) || Number(chainId) <= 0) {
    throw new Error('EVM_LEGACY_CHAIN_ID_REQUIRED');
  }
  const unsignedLegacy = [
    intToMinimalBuffer(nonce),
    intToMinimalBuffer(gasPrice),
    intToMinimalBuffer(gasLimit),
    toBuf,
    intToMinimalBuffer(value),
    dataBuf,
    intToMinimalBuffer(chainId),
    Buffer.alloc(0),
    Buffer.alloc(0),
  ];
  const digest = keccak256(rlpEncode(unsignedLegacy));
  const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
  const v = BigInt(chainId) * 2n + 35n + BigInt(sig.yParity);
  const signedLegacy = [
    intToMinimalBuffer(nonce),
    intToMinimalBuffer(gasPrice),
    intToMinimalBuffer(gasLimit),
    toBuf,
    intToMinimalBuffer(value),
    dataBuf,
    intToMinimalBuffer(v),
    intToMinimalBuffer(bytesToBigInt(sig.r)),
    intToMinimalBuffer(bytesToBigInt(sig.s)),
  ];
  const rawTx = rlpEncode(signedLegacy);
  const txHash = `0x${keccak256(rawTx).toString('hex')}`;
  return Object.freeze({
    type: 0,
    from: fromAddress,
    to: toBuf.length === 20 ? toEip55Address(toBuf) : null,
    chainId: Number(chainId),
    nonce: Number(nonce),
    valueWei: BigInt(value).toString(),
    gasLimit: BigInt(gasLimit).toString(),
    gasPriceWei: BigInt(gasPrice).toString(),
    v: v.toString(),
    yParity: sig.yParity,
    r: sig.rHex,
    s: sig.sHex,
    txHash,
    rawTransactionHex: `0x${rawTx.toString('hex')}`,
  });
}

export function signEvmPersonalMessage({ privateKey32, message }) {
  const msgBuf = Buffer.isBuffer(message) ? message : Buffer.from(String(message), 'utf8');
  const prefix = Buffer.from(`\x19Ethereum Signed Message:\n${msgBuf.length}`, 'utf8');
  const digest = keccak256(Buffer.concat([prefix, msgBuf]));
  const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
  const v = 27 + sig.yParity;
  const sigHex = `0x${sig.r.toString('hex')}${sig.s.toString('hex')}${v.toString(16).padStart(2, '0')}`;
  const pubUncomp = secpPubKeyFromPriv32(privateKey32, 'uncompressed');
  const signer = encodeEthereumEip55(pubUncomp);
  zeroizeBuffer(pubUncomp);
  return Object.freeze({ signer, signatureHex: sigHex, v, r: sig.rHex, s: sig.sHex });
}

/**
 * Canonical Flashbots / Titan / Beaverbuild v1 `X-Flashbots-Signature` builder:
 * Computes `bodyHashHex = "0x" + keccak256(utf8(exactBodyString))` (66 ASCII bytes)
 * and signs that 66-byte UTF-8 hex string via EIP-191 (`\x19Ethereum Signed Message:\n66`).
 */
export function signFlashbotsBundleHeader({ privateKey32, bodyString }) {
  if (typeof bodyString !== 'string' || bodyString.length === 0) {
    throw new Error('FLASHBOTS_BODY_STRING_REQUIRED');
  }
  const bodyHashHex = `0x${keccak256(Buffer.from(bodyString, 'utf8')).toString('hex')}`;
  const signed = signEvmPersonalMessage({ privateKey32, message: bodyHashHex });
  return Object.freeze({
    signer: signed.signer,
    bodyHashHex,
    signatureHex: signed.signatureHex,
    eip191MessageByteLength: 66,
    headerName: 'X-Flashbots-Signature',
    headerValue: `${signed.signer}:${signed.signatureHex}`,
  });
}

// ---------------------------------------------------------------------------
// EIP-712 Structured Typed-Data Signing (eth_signTypedData_v4 · RPB-B-10)
// ---------------------------------------------------------------------------
function eip712FindDeps(primaryType, types, found = new Set()) {
  if (found.has(primaryType) || !types[primaryType]) return found;
  found.add(primaryType);
  for (const field of types[primaryType]) {
    const baseType = String(field.type || '').replace(/\[[^\]]*\]$/, '');
    if (types[baseType]) eip712FindDeps(baseType, types, found);
  }
  return found;
}

export function eip712EncodeType(primaryType, types) {
  const deps = [...eip712FindDeps(primaryType, types)];
  const rest = deps.filter((t) => t !== primaryType).sort();
  return [primaryType, ...rest]
    .map((t) => `${t}(${(types[t] || []).map((f) => `${f.type} ${f.name}`).join(',')})`)
    .join('');
}

function eip712EncodeValue(type, value, types) {
  const arrMatch = String(type).match(/^(.+)\[(\d*)\]$/);
  if (arrMatch) {
    const innerType = arrMatch[1];
    const arr = Array.isArray(value) ? value : [];
    const encodedItems = arr.map((item) => eip712EncodeValue(innerType, item, types));
    return keccak256(Buffer.concat(encodedItems));
  }
  if (types[type]) {
    return eip712HashStruct(type, value || {}, types);
  }
  if (type === 'string') {
    return keccak256(Buffer.from(String(value ?? ''), 'utf8'));
  }
  if (type === 'bytes') {
    return keccak256(hexToBuf(value));
  }
  if (type === 'address') {
    return Buffer.from(padAddress32(value), 'hex');
  }
  if (type === 'bool') {
    return Buffer.from(padUint256(value ? 1n : 0n), 'hex');
  }
  const bytesN = String(type).match(/^bytes(\d+)$/);
  if (bytesN) {
    const n = Number(bytesN[1]);
    if (n < 1 || n > 32) throw new Error(`INVALID_EIP712_BYTES_SIZE:${type}`);
    const raw = hexToBuf(value);
    if (raw.length > n) throw new Error(`EIP712_BYTES_OVERFLOW:${type}`);
    const out = Buffer.alloc(32, 0);
    raw.copy(out, 0);
    return out;
  }
  const uintN = String(type).match(/^uint(\d*)$/);
  if (uintN) {
    const bits = uintN[1] ? Number(uintN[1]) : 256;
    const v = BigInt(value ?? 0);
    if (v < 0n || v >= (1n << BigInt(bits))) throw new Error(`EIP712_UINT_OUT_OF_RANGE:${type}`);
    return Buffer.from(padUint256(v), 'hex');
  }
  const intN = String(type).match(/^int(\d*)$/);
  if (intN) {
    const bits = intN[1] ? Number(intN[1]) : 256;
    let v = BigInt(value ?? 0);
    const min = -(1n << BigInt(bits - 1));
    const max = (1n << BigInt(bits - 1)) - 1n;
    if (v < min || v > max) throw new Error(`EIP712_INT_OUT_OF_RANGE:${type}`);
    if (v < 0n) v = (1n << 256n) + v;
    return Buffer.from(padUint256(v), 'hex');
  }
  throw new Error(`UNSUPPORTED_EIP712_TYPE:${type}`);
}

export function eip712HashStruct(primaryType, data, types) {
  const typeHash = keccak256(Buffer.from(eip712EncodeType(primaryType, types), 'utf8'));
  const fields = types[primaryType];
  if (!Array.isArray(fields)) throw new Error(`UNKNOWN_EIP712_TYPE:${primaryType}`);
  const parts = [typeHash];
  for (const f of fields) {
    parts.push(eip712EncodeValue(f.type, data?.[f.name], types));
  }
  return keccak256(Buffer.concat(parts));
}

export function signEvmTypedDataV4({ privateKey32, typedData }) {
  const td = typeof typedData === 'string' ? JSON.parse(typedData) : typedData;
  if (!td || typeof td !== 'object' || !td.types || !td.primaryType || !td.domain || !td.message) {
    throw new Error('INVALID_EIP712_TYPED_DATA');
  }
  const typesWithDomain = {
    EIP712Domain: td.types.EIP712Domain || [
      ...(td.domain.name !== undefined ? [{ name: 'name', type: 'string' }] : []),
      ...(td.domain.version !== undefined ? [{ name: 'version', type: 'string' }] : []),
      ...(td.domain.chainId !== undefined ? [{ name: 'chainId', type: 'uint256' }] : []),
      ...(td.domain.verifyingContract !== undefined ? [{ name: 'verifyingContract', type: 'address' }] : []),
      ...(td.domain.salt !== undefined ? [{ name: 'salt', type: 'bytes32' }] : []),
    ],
    ...td.types,
  };
  const domainSeparator = eip712HashStruct('EIP712Domain', td.domain, typesWithDomain);
  const structHash = eip712HashStruct(td.primaryType, td.message, typesWithDomain);
  const digest = keccak256(Buffer.concat([Buffer.from([0x19, 0x01]), domainSeparator, structHash]));
  const sig = signSecp256k1DigestDeterministic(privateKey32, digest);
  const v = 27 + sig.yParity;
  const sigHex = `0x${sig.r.toString('hex')}${sig.s.toString('hex')}${v.toString(16).padStart(2, '0')}`;
  const pubUncomp = secpPubKeyFromPriv32(privateKey32, 'uncompressed');
  const signer = encodeEthereumEip55(pubUncomp);
  zeroizeBuffer(pubUncomp);
  const recovered = ecRecoverEvmAddress(digest, sig.rHex, sig.sHex, sig.yParity);
  return Object.freeze({
    schema: 'td613.hma.eip712-signature/v1',
    primaryType: td.primaryType,
    domainSeparatorHex: `0x${domainSeparator.toString('hex')}`,
    structHashHex: `0x${structHash.toString('hex')}`,
    digestHex: `0x${digest.toString('hex')}`,
    signer,
    ecRecoverVerified: recovered.toLowerCase() === signer.toLowerCase(),
    signatureHex: sigHex,
    v,
    r: sig.rHex,
    s: sig.sHex,
  });
}

// ---------------------------------------------------------------------------
// Bitcoin BIP-174 PSBT v0 Inspector & BIP-143 SegWit / BIP-341 Taproot Signer (RPB-B-13)
// ---------------------------------------------------------------------------
function readCompactSize(buf, offset) {
  if (offset >= buf.length) throw new Error('PSBT_TRUNCATED_VARINT');
  const first = buf[offset];
  if (first < 0xfd) return { value: first, next: offset + 1 };
  if (first === 0xfd) {
    if (offset + 3 > buf.length) throw new Error('PSBT_TRUNCATED_VARINT');
    return { value: buf.readUInt16LE(offset + 1), next: offset + 3 };
  }
  if (first === 0xfe) {
    if (offset + 5 > buf.length) throw new Error('PSBT_TRUNCATED_VARINT');
    return { value: buf.readUInt32LE(offset + 1), next: offset + 5 };
  }
  if (offset + 9 > buf.length) throw new Error('PSBT_TRUNCATED_VARINT');
  const lo = BigInt(buf.readUInt32LE(offset + 1));
  const hi = BigInt(buf.readUInt32LE(offset + 5));
  return { value: Number((hi << 32n) | lo), next: offset + 9 };
}

function readPsbtKeyValueMap(buf, startOffset) {
  let off = startOffset;
  const entries = [];
  while (off < buf.length) {
    const kLen = readCompactSize(buf, off);
    off = kLen.next;
    if (kLen.value === 0) break;
    if (off + kLen.value > buf.length) throw new Error('PSBT_TRUNCATED_KEY');
    const key = buf.subarray(off, off + kLen.value);
    off += kLen.value;
    const vLen = readCompactSize(buf, off);
    off = vLen.next;
    if (off + vLen.value > buf.length) throw new Error('PSBT_TRUNCATED_VALUE');
    const val = buf.subarray(off, off + vLen.value);
    off += vLen.value;
    entries.push({ keyType: key[0], keyHex: key.toString('hex'), valLen: val.length, val });
  }
  return { entries, nextOffset: off };
}

function parseUnsignedBtcTxCounts(txBuf) {
  if (!txBuf || txBuf.length < 10) return { version: null, inputCount: 0, outputCount: 0, locktime: null };
  const version = txBuf.readInt32LE(0);
  let off = 4;
  const inCnt = readCompactSize(txBuf, off);
  off = inCnt.next;
  for (let i = 0; i < inCnt.value; i += 1) {
    off += 36; // txid(32) + vout(4)
    const sLen = readCompactSize(txBuf, off);
    off = sLen.next + sLen.value + 4; // scriptSig + sequence(4)
  }
  const outCnt = readCompactSize(txBuf, off);
  off = outCnt.next;
  let totalOutSats = 0n;
  for (let i = 0; i < outCnt.value; i += 1) {
    const lo = BigInt(txBuf.readUInt32LE(off));
    const hi = BigInt(txBuf.readUInt32LE(off + 4));
    totalOutSats += (hi << 32n) | lo;
    off += 8;
    const spkLen = readCompactSize(txBuf, off);
    off = spkLen.next + spkLen.value;
  }
  const locktime = off + 4 <= txBuf.length ? txBuf.readUInt32LE(off) : null;
  return { version, inputCount: inCnt.value, outputCount: outCnt.value, totalOutSats: totalOutSats.toString(), locktime };
}

export function parsePsbtBase64(psbtBase64) {
  const clean = String(psbtBase64 || '').trim();
  if (!clean || !/^[A-Za-z0-9+/=]+$/.test(clean)) throw new Error('INVALID_PSBT_BASE64');
  const buf = Buffer.from(clean, 'base64');
  if (buf.length < 6 || buf.subarray(0, 5).toString('hex') !== '70736274ff') {
    throw new Error('INVALID_PSBT_MAGIC_BYTES');
  }
  const globalMap = readPsbtKeyValueMap(buf, 5);
  const unsignedTxEntry = globalMap.entries.find((e) => e.keyType === 0x00 && e.keyHex === '00');
  const txMeta = unsignedTxEntry ? parseUnsignedBtcTxCounts(unsignedTxEntry.val) : { version: null, inputCount: 0, outputCount: 0, totalOutSats: '0', locktime: null };
  let off = globalMap.nextOffset;
  const inputs = [];
  for (let i = 0; i < txMeta.inputCount && off < buf.length; i += 1) {
    const m = readPsbtKeyValueMap(buf, off);
    off = m.nextOffset;
    inputs.push({
      index: i,
      key_count: m.entries.length,
      has_witness_utxo: m.entries.some((e) => e.keyType === 0x01),
      has_non_witness_utxo: m.entries.some((e) => e.keyType === 0x00),
      partial_sig_count: m.entries.filter((e) => e.keyType === 0x02).length,
      has_bip32_derivation: m.entries.some((e) => e.keyType === 0x06),
    });
  }
  const outputs = [];
  for (let i = 0; i < txMeta.outputCount && off < buf.length; i += 1) {
    const m = readPsbtKeyValueMap(buf, off);
    off = m.nextOffset;
    outputs.push({
      index: i,
      key_count: m.entries.length,
      has_bip32_derivation: m.entries.some((e) => e.keyType === 0x02),
    });
  }
  return Object.freeze({
    schema: 'td613.hma.btc-psbt-inspection/v1',
    magic_verified: true,
    psbt_bytes: buf.length,
    psbt_sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    global_key_count: globalMap.entries.length,
    has_unsigned_tx: Boolean(unsignedTxEntry),
    tx_version: txMeta.version,
    input_count: txMeta.inputCount,
    output_count: txMeta.outputCount,
    total_output_sats: txMeta.totalOutSats,
    locktime: txMeta.locktime,
    inputs: Object.freeze(inputs),
    outputs: Object.freeze(outputs),
  });
}

function sha256d(buf) {
  return crypto.createHash('sha256').update(crypto.createHash('sha256').update(buf).digest()).digest();
}

function uint32LEBuf(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(Number(n) >>> 0, 0);
  return b;
}

function uint64LEBuf(val) {
  const bn = BigInt(val ?? 0n);
  if (bn < 0n || bn >= (1n << 64n)) throw new Error('UINT64_OUT_OF_RANGE');
  const b = Buffer.alloc(8);
  b.writeUInt32LE(Number(bn & 0xffffffffn), 0);
  b.writeUInt32LE(Number((bn >> 32n) & 0xffffffffn), 4);
  return b;
}

function derEncodeInt(buf32) {
  let i = 0;
  while (i < buf32.length - 1 && buf32[i] === 0) i += 1;
  let slice = buf32.subarray(i);
  if (slice[0] & 0x80) slice = Buffer.concat([Buffer.from([0x00]), slice]);
  return Buffer.concat([Buffer.from([0x02, slice.length]), slice]);
}

export function computeBip143SegwitSighash({
  version = 2,
  prevouts = [],
  sequences = [],
  outpointTxidHex,
  outpointVout = 0,
  scriptCodeHex,
  valueSats = 0n,
  sequence = 0xfffffffd,
  outputs = [],
  locktime = 0,
  sighashType = 1,
}) {
  const prevBuf = Buffer.concat(
    prevouts.map((p) => Buffer.concat([Buffer.from(hexToBuf(p.txidHex)).reverse(), uint32LEBuf(p.vout ?? 0)])),
  );
  const seqBuf = Buffer.concat(sequences.map((s) => uint32LEBuf(s)));
  const outBuf = Buffer.concat(
    outputs.map((o) => {
      const spk = hexToBuf(o.scriptPubKeyHex);
      return Buffer.concat([uint64LEBuf(o.valueSats), Buffer.from([spk.length]), spk]);
    }),
  );
  const hashPrevouts = sha256d(prevBuf);
  const hashSequence = sha256d(seqBuf);
  const hashOutputs = sha256d(outBuf);
  const outpoint = Buffer.concat([Buffer.from(hexToBuf(outpointTxidHex)).reverse(), uint32LEBuf(outpointVout)]);
  const sc = hexToBuf(scriptCodeHex);
  const preimage = Buffer.concat([
    uint32LEBuf(version),
    hashPrevouts,
    hashSequence,
    outpoint,
    Buffer.from([sc.length]),
    sc,
    uint64LEBuf(valueSats),
    uint32LEBuf(sequence),
    hashOutputs,
    uint32LEBuf(locktime),
    uint32LEBuf(sighashType),
  ]);
  const sighash = sha256d(preimage);
  return Object.freeze({
    schema: 'td613.hma.btc-bip143-sighash/v1',
    sighashHex: sighash.toString('hex'),
    sighashBytes: sighash,
    hashPrevoutsHex: hashPrevouts.toString('hex'),
    hashOutputsHex: hashOutputs.toString('hex'),
  });
}

export function computeBip341TaprootSighash({
  version = 2,
  locktime = 0,
  hashType = 0x00,
  prevouts = [],
  amounts = [],
  scriptPubKeys = [],
  sequences = [],
  outputs = [],
  inputIndex = 0,
}) {
  const tagHash = crypto.createHash('sha256').update(Buffer.from('TapSighash', 'utf8')).digest();
  const sha = (b) => crypto.createHash('sha256').update(b).digest();
  const hashPrevouts = sha(Buffer.concat(prevouts.map((p) => Buffer.concat([Buffer.from(hexToBuf(p.txidHex)).reverse(), uint32LEBuf(p.vout ?? 0)]))));
  const hashAmounts = sha(Buffer.concat(amounts.map((a) => uint64LEBuf(a))));
  const hashScriptPubKeys = sha(Buffer.concat(scriptPubKeys.map((s) => { const b = hexToBuf(s); return Buffer.concat([Buffer.from([b.length]), b]); })));
  const hashSequences = sha(Buffer.concat(sequences.map((s) => uint32LEBuf(s))));
  const hashOutputs = sha(Buffer.concat(outputs.map((o) => { const b = hexToBuf(o.scriptPubKeyHex); return Buffer.concat([uint64LEBuf(o.valueSats), Buffer.from([b.length]), b]); })));
  const sigMsg = Buffer.concat([
    Buffer.from([0x00, hashType & 0xff]),
    uint32LEBuf(version),
    uint32LEBuf(locktime),
    hashPrevouts,
    hashAmounts,
    hashScriptPubKeys,
    hashSequences,
    hashOutputs,
    Buffer.from([0x00]), // spend_type = key-path spend, no annex
    uint32LEBuf(inputIndex),
  ]);
  const sighash = crypto.createHash('sha256').update(Buffer.concat([tagHash, tagHash, sigMsg])).digest();
  return Object.freeze({
    schema: 'td613.hma.btc-bip341-taproot-sighash/v1',
    sighashHex: sighash.toString('hex'),
    sighashBytes: sighash,
    hashType,
    inputIndex,
  });
}

function bigIntSqrtModP(a) {
  // SECP_P % 4 === 3, so sqrt(a) = a^((p+1)/4) mod p
  const exp = (SECP_P + 1n) >> 2n;
  let base = ((a % SECP_P) + SECP_P) % SECP_P;
  let res = 1n;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = (res * base) % SECP_P;
    base = (base * base) % SECP_P;
    e >>= 1n;
  }
  return (res * res) % SECP_P === ((a % SECP_P) + SECP_P) % SECP_P ? res : null;
}

function bip340LiftX(x) {
  if (x < 0n || x >= SECP_P) return null;
  const c = (x * x % SECP_P * x % SECP_P + 7n) % SECP_P;
  const y = bigIntSqrtModP(c);
  if (y === null) return null;
  return (y & 1n) === 0n ? [x, y] : [x, SECP_P - y];
}

/**
 * Exact BIP-340 Schnorr verification over secp256k1 (64-byte signature, 32-byte x-only pubkey, 32-byte msg).
 */
export function verifyBip340SchnorrSignature({ xOnlyPubKey32, message32, signature64 }) {
  try {
    const pkBuf = Buffer.isBuffer(xOnlyPubKey32) ? xOnlyPubKey32 : strictHexToBuf(xOnlyPubKey32, 32);
    const msgBuf = Buffer.isBuffer(message32) ? message32 : strictHexToBuf(message32, 32);
    const sigBuf = Buffer.isBuffer(signature64) ? signature64 : strictHexToBuf(signature64, 64);
    if (pkBuf.length !== 32 || msgBuf.length !== 32 || sigBuf.length !== 64) return false;
    const P = bip340LiftX(bytesToBigInt(pkBuf));
    if (!P) return false;
    const r = bytesToBigInt(sigBuf.subarray(0, 32));
    const s = bytesToBigInt(sigBuf.subarray(32, 64));
    if (r >= SECP_P || s >= SECP_N) return false;
    const e = bytesToBigInt(bip340TaggedHash('BIP0340/challenge', Buffer.concat([sigBuf.subarray(0, 32), pkBuf, msgBuf]))) % SECP_N;
    const sG = secpPointMul(s);
    const eP = secpPointMul(e, P);
    const negEP = eP ? [eP[0], SECP_P - eP[1]] : null;
    const R = negEP ? secpPointAdd(sG, negEP) : sG;
    if (!R) return false;
    if ((R[1] & 1n) !== 0n) return false;
    return R[0] === r;
  } catch {
    return false;
  }
}

/**
 * Exact BIP-340 Schnorr signing over secp256k1 for Bitcoin Taproot (BIP-341) key-path spends.
 * Produces 64-byte signature (SIGHASH_DEFAULT = 0x00) or 65-byte witness [sig64 || hashType].
 */
export function signBip340SchnorrDigest({
  privateKey32,
  message32,
  auxRand32 = null,
  applyTaprootKeyPathTweak = true,
  sighashType = 0x00,
}) {
  const msgBuf = Buffer.isBuffer(message32) ? message32 : strictHexToBuf(message32, 32);
  if (msgBuf.length !== 32) throw new Error('BIP340_MESSAGE_MUST_BE_32_BYTES');
  // Hedged CSPRNG aux_rand by default (BIP-340 fault/side-channel defense); explicit 32-byte auxRand32 remains supported for deterministic vectors.
  const auxBuf = auxRand32 === null || auxRand32 === undefined
    ? crypto.randomBytes(32)
    : (Buffer.isBuffer(auxRand32) ? auxRand32 : strictHexToBuf(auxRand32, 32));
  if (auxBuf.length !== 32) throw new Error('BIP340_AUX_RAND_MUST_BE_32_BYTES');
  const d0 = bytesToBigInt(privateKey32);
  if (d0 <= 0n || d0 >= SECP_N) throw new Error('INVALID_SECP256K1_PRIVATE_KEY');

  let P0 = secpPointMul(d0);
  if (!P0) throw new Error('INVALID_SECP256K1_PUBLIC_KEY');
  let d = (P0[1] & 1n) === 0n ? d0 : (SECP_N - d0);
  let P = (P0[1] & 1n) === 0n ? P0 : [P0[0], SECP_P - P0[1]];

  if (applyTaprootKeyPathTweak) {
    const pxBuf = bigIntToBytes(P[0], 32);
    const tweak = bytesToBigInt(bip340TaggedHash('TapTweak', pxBuf));
    if (tweak >= SECP_N) throw new Error('TAPROOT_INVALID_TWEAK');
    const dTweaked = (d + tweak) % SECP_N;
    if (dTweaked === 0n) throw new Error('TAPROOT_ZERO_TWEAKED_KEY');
    const Q = secpPointMul(dTweaked);
    if (!Q) throw new Error('TAPROOT_INFINITY_POINT');
    d = (Q[1] & 1n) === 0n ? dTweaked : (SECP_N - dTweaked);
    P = (Q[1] & 1n) === 0n ? Q : [Q[0], SECP_P - Q[1]];
  }

  const dBytes = bigIntToBytes(d, 32);
  const pubXBytes = bigIntToBytes(P[0], 32);
  const auxHash = bip340TaggedHash('BIP0340/aux', auxBuf);
  const tXor = Buffer.alloc(32);
  for (let i = 0; i < 32; i += 1) tXor[i] = dBytes[i] ^ auxHash[i];
  const rand = bip340TaggedHash('BIP0340/nonce', Buffer.concat([tXor, pubXBytes, msgBuf]));
  const k0 = bytesToBigInt(rand) % SECP_N;
  if (k0 === 0n) throw new Error('BIP340_NONCE_ZERO');
  const R = secpPointMul(k0);
  if (!R) throw new Error('BIP340_NONCE_INFINITY');
  const k = (R[1] & 1n) === 0n ? k0 : (SECP_N - k0);
  const rXBytes = bigIntToBytes(R[0], 32);
  const e = bytesToBigInt(bip340TaggedHash('BIP0340/challenge', Buffer.concat([rXBytes, pubXBytes, msgBuf]))) % SECP_N;
  const s = (k + e * d) % SECP_N;
  const sig64 = Buffer.concat([rXBytes, bigIntToBytes(s, 32)]);
  zeroizeBuffer(dBytes);
  zeroizeBuffer(tXor);

  const hashTypeByte = Number(sighashType) & 0xff;
  const witnessSig = hashTypeByte === 0x00
    ? sig64
    : Buffer.concat([sig64, Buffer.from([hashTypeByte])]);
  const selfVerified = verifyBip340SchnorrSignature({
    xOnlyPubKey32: pubXBytes,
    message32: msgBuf,
    signature64: sig64,
  });
  if (!selfVerified) throw new Error('BIP340_SELF_VERIFY_FAILED');

  return Object.freeze({
    schema: 'td613.hma.btc-taproot-schnorr-signature/v1',
    signatureScheme: 'BIP340_SCHNORR',
    sighashHex: msgBuf.toString('hex'),
    sighashType: hashTypeByte,
    taprootKeyPathTweaked: Boolean(applyTaprootKeyPathTweak),
    xOnlyPubKeyHex: pubXBytes.toString('hex'),
    schnorrSignature64Hex: sig64.toString('hex'),
    taprootWitnessSignatureHex: witnessSig.toString('hex'),
    witnessStackHex: Object.freeze([witnessSig.toString('hex')]),
    schnorrSelfVerified: selfVerified,
  });
}

export function signBtcSegwitDigest({ privateKey32, sighash32, sighashType = 1 }) {
  const hashBuf = Buffer.isBuffer(sighash32) ? sighash32 : hexToBuf(sighash32);
  if (hashBuf.length !== 32) throw new Error('BTC_SIGHASH_MUST_BE_32_BYTES');
  const sig = signSecp256k1DigestDeterministic(privateKey32, hashBuf);
  const derR = derEncodeInt(sig.r);
  const derS = derEncodeInt(sig.s);
  const derSeq = Buffer.concat([Buffer.from([0x30, derR.length + derS.length]), derR, derS]);
  const sigWithHashType = Buffer.concat([derSeq, Buffer.from([sighashType & 0xff])]);
  const pubComp = secpPubKeyFromPriv32(privateKey32, 'compressed');
  const pubHex = pubComp.toString('hex');
  zeroizeBuffer(pubComp);
  const recovered = ecRecoverEvmAddress(hashBuf, sig.rHex, sig.sHex, sig.yParity);
  const pubUncomp = secpPubKeyFromPriv32(privateKey32, 'uncompressed');
  const expectedEvm = encodeEthereumEip55(pubUncomp);
  zeroizeBuffer(pubUncomp);
  return Object.freeze({
    schema: 'td613.hma.btc-segwit-witness-signature/v1',
    sighashHex: hashBuf.toString('hex'),
    sighashType,
    derSignatureWithHashTypeHex: sigWithHashType.toString('hex'),
    compressedPubKeyHex: pubHex,
    witnessStackHex: Object.freeze([sigWithHashType.toString('hex'), pubHex]),
    lowSCanonical: true,
    ecdsaSelfVerified: recovered.toLowerCase() === expectedEvm.toLowerCase(),
  });
}

const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

export function signSolanaMessageBytes({ seed32, messageBytes }) {
  const pkcs8 = Buffer.concat([ED25519_PKCS8_PREFIX, seed32]);
  const msg = Buffer.isBuffer(messageBytes) ? messageBytes : Buffer.from(messageBytes);
  try {
    const privObj = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    const pubObj = crypto.createPublicKey(privObj);
    const sig = crypto.sign(null, msg, privObj);
    const verified = crypto.verify(null, msg, pubObj, sig);
    const pubRaw = ed25519PublicKeyFromSeed32(seed32);
    const signerBase58 = encodeSolanaBase58(pubRaw);
    zeroizeBuffer(pubRaw);
    return Object.freeze({
      signer: signerBase58,
      signatureBase58: base58Encode(sig),
      signatureHex: `0x${sig.toString('hex')}`,
      verified,
    });
  } finally {
    zeroizeBuffer(pkcs8);
  }
}

// ---------------------------------------------------------------------------
// ERC-20 ABI Calldata Encoder & Revert Decoder
// ---------------------------------------------------------------------------
function padAddress32(addrHex) {
  const clean = String(addrHex || '').trim().replace(/^0x/i, '').toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(clean)) throw new Error('INVALID_EVM_ADDRESS');
  return clean.padStart(64, '0');
}

function padUint256(val) {
  const n = BigInt(val ?? 0n);
  if (n < 0n || n >= (1n << 256n)) throw new Error('UINT256_OUT_OF_RANGE');
  return n.toString(16).padStart(64, '0');
}

export function encodeErc20Calldata(fnName, args = {}) {
  switch (fnName) {
    case 'approve':
      return `0x095ea7b3${padAddress32(args.spender)}${padUint256(args.amount)}`;
    case 'transfer':
      return `0xa9059cbb${padAddress32(args.to)}${padUint256(args.amount)}`;
    case 'transferFrom':
      return `0x23b872dd${padAddress32(args.from)}${padAddress32(args.to)}${padUint256(args.amount)}`;
    case 'balanceOf':
      return `0x70a08231${padAddress32(args.owner)}`;
    case 'allowance':
      return `0xdd62ed3e${padAddress32(args.owner)}${padAddress32(args.spender)}`;
    case 'name':
      return '0x06fdde03';
    case 'symbol':
      return '0x95d89b41';
    case 'decimals':
      return '0x313ce567';
    case 'totalSupply':
      return '0x18160ddd';
    default:
      throw new Error(`UNSUPPORTED_ERC20_FN:${fnName}`);
  }
}

export const CANONICAL_PERMIT2_ADDRESS = '0x000000000022D473030F116dDEE9F6B43aC78BA3';

function padUintBits(val, bits) {
  const n = BigInt(val ?? 0n);
  if (n < 0n || n >= (1n << BigInt(bits))) throw new Error(`UINT${bits}_OUT_OF_RANGE`);
  return n.toString(16).padStart(64, '0');
}

export function encodePermit2Calldata(fnName, args = {}) {
  switch (fnName) {
    case 'allowance':
      // allowance(address owner, address token, address spender) -> 0x927da105
      return `0x927da105${padAddress32(args.owner)}${padAddress32(args.token)}${padAddress32(args.spender)}`;
    case 'approve':
      // approve(address token, address spender, uint160 amount, uint48 expiration) -> 0x87517c45
      return `0x87517c45${padAddress32(args.token)}${padAddress32(args.spender)}${padUintBits(args.amount, 160)}${padUintBits(args.expiration, 48)}`;
    case 'lockdown': {
      // lockdown((address token, address spender)[]) -> 0xcc53287f
      const pairs = Array.isArray(args.approvals) ? args.approvals : [];
      const offset = padUint256(32);
      const count = padUint256(pairs.length);
      const body = pairs.map((p) => `${padAddress32(p.token)}${padAddress32(p.spender)}`).join('');
      return `0xcc53287f${offset}${count}${body}`;
    }
    case 'invalidateUnorderedNonces':
      // invalidateUnorderedNonces(uint256 wordPos, uint256 mask) -> 0x3ff9dcb1
      return `0x3ff9dcb1${padUint256(args.wordPos ?? args.word_pos)}${padUint256(args.mask)}`;
    case 'invalidateNonces':
      // invalidateNonces(address token, address spender, uint48 newNonce) -> 0x65d9723c
      return `0x65d9723c${padAddress32(args.token)}${padAddress32(args.spender)}${padUintBits(args.newNonce ?? args.new_nonce, 48)}`;
    default:
      throw new Error(`UNSUPPORTED_PERMIT2_FN:${fnName}`);
  }
}

export function decodePermit2AllowanceResult(hexResult, nowUnixSec = null) {
  const raw = String(hexResult || '').trim();
  if (!/^0x[0-9a-fA-F]+$/.test(raw)) {
    return Object.freeze({ valid: false, error: 'PERMIT2_ALLOWANCE_MALFORMED_HEX', amount: null, expiration: null, nonce: null, expired: null, active_nonzero: false });
  }
  const body = raw.slice(2);
  if (body.length % 2 !== 0 || body.length < 192) {
    return Object.freeze({ valid: false, error: 'PERMIT2_ALLOWANCE_TRUNCATED_WORDS', amount: null, expiration: null, nonce: null, expired: null, active_nonzero: false });
  }
  const amount = BigInt(`0x${body.slice(0, 64)}`);
  const expiration = BigInt(`0x${body.slice(64, 128)}`);
  const nonce = BigInt(`0x${body.slice(128, 192)}`);
  if (amount >= (1n << 160n) || expiration >= (1n << 48n) || nonce >= (1n << 48n)) {
    return Object.freeze({ valid: false, error: 'PERMIT2_ALLOWANCE_BITWIDTH_OVERFLOW', amount: null, expiration: null, nonce: null, expired: null, active_nonzero: false });
  }
  const refSec = nowUnixSec !== null && nowUnixSec !== undefined ? BigInt(Math.floor(Number(nowUnixSec))) : BigInt(Math.floor(Date.now() / 1000));
  const expired = expiration <= refSec;
  return Object.freeze({
    valid: true,
    error: null,
    amount: amount.toString(),
    expiration: expiration.toString(),
    nonce: nonce.toString(),
    expired,
    active_nonzero: amount > 0n && !expired,
  });
}

export function decodeEvmRevertData(hexStr) {
  const clean = String(hexStr || '').replace(/^0x/i, '').toLowerCase();
  if (!clean) return { kind: 'EMPTY_REVERT', message: 'Reverted with empty data' };
  if (!/^[0-9a-f]+$/.test(clean)) {
    return { kind: 'CUSTOM_ERROR', selector: `0x${clean.slice(0, 8)}`, rawHex: `0x${clean}`, malformedHex: true };
  }
  if (clean.startsWith('08c379a0') && clean.length >= 136) {
    // Error(string)
    const offsetBig = BigInt(`0x${clean.slice(8, 72)}`);
    const lenCharIdx = Number(offsetBig <= 0x10000n ? offsetBig * 2n + 8n : 72n);
    if (lenCharIdx + 64 <= clean.length) {
      const lenHex = clean.slice(lenCharIdx, lenCharIdx + 64);
      const byteLenBig = BigInt(`0x${lenHex}`);
      const dataStart = lenCharIdx + 64;
      const maxLen = BigInt(Math.floor(Math.max(0, clean.length - dataStart) / 2));
      const byteLen = Number(byteLenBig > maxLen ? maxLen : byteLenBig);
      const strHex = clean.slice(dataStart, dataStart + byteLen * 2);
      return { kind: 'ERROR_STRING', message: Buffer.from(strHex, 'hex').toString('utf8') };
    }
  }
  if (clean.startsWith('4e487b71') && clean.length >= 72) {
    const codeBig = BigInt(`0x${clean.slice(8, 72)}`);
    const code = codeBig <= 0xffffffffn ? Number(codeBig) : null;
    const panicMap = {
      0x01: 'ASSERTION_FAILED',
      0x11: 'ARITHMETIC_OVERFLOW_OR_UNDERFLOW',
      0x12: 'DIVISION_BY_ZERO',
      0x32: 'ARRAY_OUT_OF_BOUNDS',
    };
    return {
      kind: 'PANIC_UINT256',
      code: code !== null ? code : codeBig.toString(),
      message: code !== null ? (panicMap[code] || `PANIC_0x${code.toString(16)}`) : `PANIC_0x${codeBig.toString(16)}`,
    };
  }
  return { kind: 'CUSTOM_ERROR', selector: `0x${clean.slice(0, 8)}`, rawHex: `0x${clean}` };
}

// ---------------------------------------------------------------------------
// Password-Protected Local Vault Document (.td613vault — scrypt + AES-256-GCM)
// ---------------------------------------------------------------------------
export const VAULT_SCHEMA = 'td613.hma.encrypted-vault/v1';

export function encryptLocalVaultDocument(secretObject, password) {
  const pw = String(password ?? '');
  if (pw.length < 8) throw new Error('VAULT_PASSWORD_MIN_8_CHARS');
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(pw, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const plaintext = Buffer.from(JSON.stringify(secretObject), 'utf8');
  try {
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(VAULT_SCHEMA, 'utf8'));
    const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Object.freeze({
      schema: VAULT_SCHEMA,
      kdf: Object.freeze({ alg: 'scrypt', N: 32768, r: 8, p: 1, salt_b64: salt.toString('base64') }),
      cipher: Object.freeze({ alg: 'aes-256-gcm', iv_b64: iv.toString('base64'), tag_b64: tag.toString('base64') }),
      ciphertext_b64: ct.toString('base64'),
      created_at_utc: new Date().toISOString(),
    });
  } finally {
    zeroizeBuffer(key);
    zeroizeBuffer(plaintext);
  }
}

export function decryptLocalVaultDocument(vaultEnvelope, password) {
  if (!vaultEnvelope || vaultEnvelope.schema !== VAULT_SCHEMA) {
    throw new Error('VAULT_INVALID_SCHEMA');
  }
  if (vaultEnvelope.kdf?.alg !== 'scrypt') {
    throw new Error('VAULT_INVALID_KDF_ALGORITHM');
  }
  if (vaultEnvelope.cipher?.alg !== 'aes-256-gcm') {
    throw new Error('VAULT_INVALID_CIPHER_ALGORITHM');
  }
  const kdfN = Number(vaultEnvelope.kdf?.N ?? 32768);
  const kdfR = Number(vaultEnvelope.kdf?.r ?? 8);
  const kdfP = Number(vaultEnvelope.kdf?.p ?? 1);
  if (
    !Number.isInteger(kdfN) || kdfN < 1024 || kdfN > 131072 || (kdfN & (kdfN - 1)) !== 0
    || !Number.isInteger(kdfR) || kdfR < 1 || kdfR > 16
    || !Number.isInteger(kdfP) || kdfP < 1 || kdfP > 8
  ) {
    throw new Error('VAULT_INVALID_KDF_PARAMS');
  }
  const estimatedMemBytes = 128 * kdfR * (kdfN + kdfP + 4);
  if (estimatedMemBytes > 128 * 1024 * 1024) {
    throw new Error('VAULT_KDF_PARAMS_EXCEED_LIMIT');
  }
  const salt = Buffer.from(vaultEnvelope.kdf?.salt_b64 || '', 'base64');
  const iv = Buffer.from(vaultEnvelope.cipher?.iv_b64 || '', 'base64');
  const tag = Buffer.from(vaultEnvelope.cipher?.tag_b64 || '', 'base64');
  if (salt.length < 8 || iv.length !== 12 || tag.length !== 16) {
    throw new Error('VAULT_INVALID_CIPHER_PARAMETERS');
  }
  const ct = Buffer.from(vaultEnvelope.ciphertext_b64 || '', 'base64');
  let key;
  let pt;
  try {
    const reqMaxmem = Math.max(64 * 1024 * 1024, estimatedMemBytes + 1024 * 1024);
    try {
      key = crypto.scryptSync(
        String(password ?? ''),
        salt,
        32,
        { N: kdfN, r: kdfR, p: kdfP, maxmem: reqMaxmem },
      );
    } catch {
      throw new Error('VAULT_KDF_DERIVATION_FAILED');
    }
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from(VAULT_SCHEMA, 'utf8'));
    decipher.setAuthTag(tag);
    pt = Buffer.concat([decipher.update(ct), decipher.final()]);
    return JSON.parse(pt.toString('utf8'));
  } catch (err) {
    if (err?.message === 'VAULT_KDF_DERIVATION_FAILED') throw err;
    throw new Error('VAULT_DECRYPTION_FAILED_WRONG_PASSWORD_OR_CORRUPT');
  } finally {
    zeroizeBuffer(key);
    zeroizeBuffer(pt);
  }
}

// ---------------------------------------------------------------------------
// RPB-B-0.I / XV / XVI / II / III — 4WM BIP-39 4-Char Prefix Recovery,
// Zero-Echo Ingress Classification, SLIP-0044 / Wallet Interop Matrix,
// Multi-Address & Multi-Private-Key Differential Distinguishability,
// EIP-712 Risk Inspector, BTC P2WPKH & Solana SystemProgram Wire Builders
// ---------------------------------------------------------------------------

export const SLIP0044_COIN_REGISTRY = Object.freeze([
  Object.freeze({ coin_type: 0, hardened: "0'", symbol: 'BTC', name: 'Bitcoin', curve: 'secp256k1', standard: 'BIP-32/44/49/84/86' }),
  Object.freeze({ coin_type: 2, hardened: "2'", symbol: 'LTC', name: 'Litecoin', curve: 'secp256k1', standard: 'BIP-32/44/84' }),
  Object.freeze({ coin_type: 3, hardened: "3'", symbol: 'DOGE', name: 'Dogecoin', curve: 'secp256k1', standard: 'BIP-32/44' }),
  Object.freeze({ coin_type: 60, hardened: "60'", symbol: 'ETH', name: 'Ethereum / EVM L1+L2', curve: 'secp256k1', standard: 'BIP-32/44' }),
  Object.freeze({ coin_type: 118, hardened: "118'", symbol: 'ATOM', name: 'Cosmos Hub', curve: 'secp256k1', standard: 'BIP-32/44' }),
  Object.freeze({ coin_type: 144, hardened: "144'", symbol: 'XRP', name: 'XRP Ledger', curve: 'secp256k1/ed25519', standard: 'BIP-32/44' }),
  Object.freeze({ coin_type: 195, hardened: "195'", symbol: 'TRX', name: 'TRON', curve: 'secp256k1', standard: 'BIP-32/44' }),
  Object.freeze({ coin_type: 354, hardened: "354'", symbol: 'DOT', name: 'Polkadot', curve: 'sr25519/ed25519', standard: 'SLIP-0010/Substrate' }),
  Object.freeze({ coin_type: 397, hardened: "397'", symbol: 'NEAR', name: 'NEAR Protocol', curve: 'ed25519', standard: 'SLIP-0010' }),
  Object.freeze({ coin_type: 501, hardened: "501'", symbol: 'SOL', name: 'Solana', curve: 'ed25519', standard: 'SLIP-0010' }),
  Object.freeze({ coin_type: 637, hardened: "637'", symbol: 'APT', name: 'Aptos', curve: 'ed25519', standard: 'SLIP-0010' }),
  Object.freeze({ coin_type: 784, hardened: "784'", symbol: 'SUI', name: 'Sui', curve: 'ed25519', standard: 'SLIP-0010' }),
]);

export const WALLET_PLATFORM_INTEROP_MATRIX = Object.freeze([
  Object.freeze({
    platform: 'MetaMask',
    entrant_alias: 'Metamax',
    evm_profiles: Object.freeze(['evm-bip44-standard']),
    btc_profiles: Object.freeze([]),
    sol_profiles: Object.freeze([]),
    key_divergence_note: 'Standard BIP-44 m/44\'/60\'/0\'/0/i; coincides with Zerion/Coinbase/Phantom(EVM) and Ledger Live at i=0, diverges from Ledger Live at i>=1.',
  }),
  Object.freeze({
    platform: 'Zerion',
    entrant_alias: 'Zerion',
    evm_profiles: Object.freeze(['evm-bip44-standard']),
    btc_profiles: Object.freeze([]),
    sol_profiles: Object.freeze(['sol-slip0010-standard']),
    key_divergence_note: 'Matches MetaMask on EVM m/44\'/60\'/0\'/0/i and Phantom on Solana m/44\'/501\'/i\'/0\'.',
  }),
  Object.freeze({
    platform: 'Coinbase Wallet',
    entrant_alias: 'Coinbase',
    evm_profiles: Object.freeze(['evm-bip44-standard']),
    btc_profiles: Object.freeze(['btc-bip84-p2wpkh', 'btc-bip49-p2sh-p2wpkh', 'btc-bip44-p2pkh']),
    sol_profiles: Object.freeze(['sol-slip0010-coinbase']),
    key_divergence_note: 'Solana uses depth-5 SLIP-0010 m/44\'/501\'/i\'/0\'/0\', which produces DIFFERENT addresses & private keys from Phantom (depth-4 m/44\'/501\'/i\'/0\') even at index 0.',
  }),
  Object.freeze({
    platform: 'Phantom',
    entrant_alias: 'Phantom',
    evm_profiles: Object.freeze(['evm-bip44-standard']),
    btc_profiles: Object.freeze(['btc-bip84-p2wpkh', 'btc-bip86-p2tr']),
    sol_profiles: Object.freeze(['sol-slip0010-standard', 'sol-slip0010-phantom-depth5']),
    key_divergence_note: 'Solana primary m/44\'/501\'/i\'/0\' + depth-5 change m/44\'/501\'/0\'/0\'/i\'; distinct from Coinbase depth-5 and Trust depth-3.',
  }),
  Object.freeze({
    platform: 'Exodus',
    entrant_alias: 'Exodus',
    evm_profiles: Object.freeze(['evm-bip44-standard', 'evm-exodus-hardened-branch']),
    btc_profiles: Object.freeze(['btc-bip84-p2wpkh', 'btc-bip44-p2pkh', 'btc-bip86-p2tr']),
    sol_profiles: Object.freeze(['sol-slip0010-coinbase', 'sol-slip0010-standard']),
    key_divergence_note: 'Multi-chain desktop/mobile wallet supporting BIP-44/84/86, SLIP-0010 Solana variants, and hardened-branch EVM sweep checks.',
  }),
  Object.freeze({
    platform: 'Ledger Live / Legacy',
    entrant_alias: 'Ledger',
    evm_profiles: Object.freeze(['evm-ledger-live', 'evm-ledger-legacy']),
    btc_profiles: Object.freeze(['btc-bip84-p2wpkh', 'btc-bip49-p2sh-p2wpkh', 'btc-bip44-p2pkh', 'btc-bip86-p2tr']),
    sol_profiles: Object.freeze(['sol-slip0010-change-index', 'sol-slip0010-standard']),
    key_divergence_note: 'Ledger Live increments hardened account m/44\'/60\'/i\'/0/0 (colliding with MetaMask at i=0 only); Ledger Legacy omits branch depth.',
  }),
  Object.freeze({
    platform: 'Trust Wallet / Solflare / Sollet / Trezor / Sparrow / Rabby',
    entrant_alias: 'Other Standard Wallets',
    evm_profiles: Object.freeze(['evm-bip44-standard', 'evm-bip44-change']),
    btc_profiles: Object.freeze(['btc-bip84-p2wpkh', 'btc-bip84-change', 'btc-bip86-p2tr', 'btc-bip86-change', 'btc-bip49-p2sh-p2wpkh']),
    sol_profiles: Object.freeze(['sol-slip0010-trust', 'sol-slip0010-standard', 'sol-slip0010-sollet-legacy']),
    key_divergence_note: 'Covers Trust depth-3 m/44\'/501\'/i\', Sollet legacy m/501\'/i\'/0\'/0\', and BIP-84/86 change branches (branch=1).',
  }),
]);

// 4WM (Four-Wallet-Matrix) canonical cross-platform differential profile bundle:
// MetaMask/Zerion x Coinbase Wallet x Phantom x Exodus across EVM + BTC + SOL
export const FOUR_WALLET_MATRIX_PROFILE_BUNDLE = Object.freeze([
  'evm-bip44-standard',
  'evm-bip44-change',
  'evm-ledger-live',
  'evm-exodus-hardened-branch',
  'btc-bip84-p2wpkh',
  'btc-bip86-p2tr',
  'btc-bip49-p2sh-p2wpkh',
  'btc-bip44-p2pkh',
  'sol-slip0010-standard',
  'sol-slip0010-coinbase',
  'sol-slip0010-phantom-depth5',
  'sol-slip0010-trust',
  'sol-slip0010-sollet-legacy',
]);

const BIP39_PREFIX4_MAP = new Map();
for (const word of BIP39_ENGLISH_WORDS) {
  const key = word.slice(0, 4);
  if (!BIP39_PREFIX4_MAP.has(key)) BIP39_PREFIX4_MAP.set(key, []);
  BIP39_PREFIX4_MAP.get(key).push(word);
}

const SLIP0039_DISTINCTIVE_WORDS = new Set([
  'academic', 'acne', 'acrobat', 'activity', 'adad', 'adjustable', 'admiral', 'admit',
  'airline', 'album', 'alcohol', 'aldo', 'alex', 'algebra', 'alibi', 'alimony',
  'almanac', 'almighty', 'aloha', 'alphabet', 'already', 'alright', 'alto', 'alumni',
  'amnesty', 'amount', 'amuse', 'anaconda', 'anatomy', 'anchor', 'android', 'anecdote',
  'arcade', 'archery', 'archive', 'arena', 'argue', 'armada', 'armor', 'armpit',
  'beaver', 'beehive', 'befriend', 'began', 'begin', 'behalf', 'behave', 'behold',
  'biscuit', 'bishop', 'bison', 'blackout', 'blanket', 'blazer', 'bleach', 'blimp',
]);

/**
 * 4WM Technique (BIP-39 4-Character Unique Prefix Decoder):
 * Every one of the 2,048 English BIP-39 words is uniquely determined by its first 4 characters.
 * Expands compact 4-char steel-plate / truncated mnemonics fail-closed (rejecting ambiguous <4-char
 * or unknown tokens without echoing raw secret words in error diagnostics).
 */
export function expandBip39FourCharPrefixes(rawInput) {
  const cleaned = String(rawInput || '')
    .replace(/^\uFEFF/, '')
    .normalize('NFKD')
    .trim()
    .toLowerCase();
  const tokens = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const validCounts = new Set([12, 15, 18, 21, 24]);
  if (!validCounts.has(tokens.length)) {
    return Object.freeze({
      ok: false,
      error_code: 'INVALID_WORD_COUNT',
      token_count: tokens.length,
      expanded_mnemonic: null,
      checksum_status: 'INVALID_WORD_COUNT',
      used_prefix_expansion: false,
    });
  }
  const expanded = [];
  let expandedCount = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (BIP39_ENGLISH_WORDS.includes(tok)) {
      expanded.push(tok);
      continue;
    }
    if (tok.length === 4 && BIP39_PREFIX4_MAP.has(tok)) {
      const matches = BIP39_PREFIX4_MAP.get(tok);
      if (matches.length === 1) {
        expanded.push(matches[0]);
        expandedCount += 1;
        continue;
      }
      return Object.freeze({
        ok: false,
        error_code: 'AMBIGUOUS_PREFIX_TOKEN',
        failed_position_1based: i + 1,
        token_count: tokens.length,
        expanded_mnemonic: null,
        checksum_status: 'UNKNOWN_WORD',
        used_prefix_expansion: false,
      });
    }
    if (tok.length < 4) {
      const prefixMatches = BIP39_ENGLISH_WORDS.filter((w) => w.startsWith(tok));
      if (prefixMatches.length === 1) {
        expanded.push(prefixMatches[0]);
        expandedCount += 1;
        continue;
      }
      return Object.freeze({
        ok: false,
        error_code: prefixMatches.length > 1 ? 'AMBIGUOUS_SHORT_PREFIX' : 'UNKNOWN_BIP39_PREFIX',
        failed_position_1based: i + 1,
        token_count: tokens.length,
        expanded_mnemonic: null,
        checksum_status: 'UNKNOWN_WORD',
        used_prefix_expansion: false,
      });
    }
    return Object.freeze({
      ok: false,
      error_code: 'UNKNOWN_BIP39_WORD_OR_PREFIX',
      failed_position_1based: i + 1,
      token_count: tokens.length,
      expanded_mnemonic: null,
      checksum_status: 'UNKNOWN_WORD',
      used_prefix_expansion: false,
    });
  }
  const phrase = expanded.join(' ');
  const fmt = validateMnemonicFormat(phrase);
  return Object.freeze({
    ok: fmt.valid,
    error_code: fmt.valid ? null : fmt.status,
    token_count: tokens.length,
    expanded_word_count: expandedCount,
    used_prefix_expansion: expandedCount > 0,
    checksum_status: fmt.status,
    expanded_mnemonic: fmt.valid ? phrase : null,
  });
}

/**
 * Strips UTF-8 BOM, blank lines, and `#`-prefixed instruction comment lines so operators
 * can paste clean values directly into staged `.txt` files with or without comments.
 */
export function stripCommentLinesForIngress(rawInput) {
  const raw = String(rawInput || '');
  const hadUtf8Bom = raw.startsWith('\uFEFF');
  const strippedBom = raw.replace(/^\uFEFF/, '');
  const lines = strippedBom.split(/\r?\n/);
  const activeLines = [];
  let commentLineCount = 0;
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith('#')) {
      commentLineCount += 1;
      continue;
    }
    activeLines.push(t);
  }
  return Object.freeze({
    had_utf8_bom: hadUtf8Bom,
    comment_lines_stripped: commentLineCount,
    active_line_count: activeLines.length,
    first_active_line: activeLines[0] || '',
    joined_active_text: activeLines.join(' ').trim(),
  });
}

function secpRecoverCompressedPubKey(digest32, rBig, sBig, recId) {
  if (rBig <= 0n || rBig >= SECP_N || sBig <= 0n || sBig >= SECP_N) return null;
  if (!Number.isInteger(recId) || recId < 0 || recId > 3) return null;
  const x = rBig + (recId >= 2 ? SECP_N : 0n);
  if (x >= SECP_P) return null;
  const ySq = mod(modPow(x, 3n, SECP_P) + 7n, SECP_P);
  const yCand = modPow(ySq, (SECP_P + 1n) >> 2n, SECP_P);
  if (mod(yCand * yCand, SECP_P) !== ySq) return null;
  const yParity = BigInt(recId & 1);
  const y = (yCand & 1n) === yParity ? yCand : SECP_P - yCand;
  const R = [x, y];
  const z = bytesToBigInt(digest32);
  const rInv = modInv(rBig, SECP_N);
  const sR = secpPointMul(sBig, R);
  const negZ = mod(SECP_N - mod(z, SECP_N), SECP_N);
  const negZG = secpPointMul(negZ);
  const Q = secpPointMul(rInv, secpPointAdd(sR, negZG));
  if (!Q) return null;
  const prefix = (Q[1] & 1n) === 0n ? 0x02 : 0x03;
  return Buffer.concat([Buffer.from([prefix]), bigIntToBytes(Q[0], 32)]);
}

/**
 * Pure-JS Bitcoin Destination Address Decoder & Validator (RPB-B-0.XXIV & XXVII):
 * Supports mainnet & testnet/regtest P2PKH, P2SH, P2WPKH, P2WSH, P2TR, plus optional BIP-21 URI.
 */
export function decodeAndValidateBtcAddress(rawInput) {
  const cleaned = stripCommentLinesForIngress(rawInput);
  const line = cleaned.first_active_line;
  if (!line) {
    return Object.freeze({
      schema: 'td613.hma.btc-address-decode/v1',
      valid: false,
      address: null,
      network: null,
      script_type: null,
      witness_version: null,
      script_pubkey_hex: null,
      dust_limit_sats: null,
      bip21_query: null,
      plain_english_summary: 'No Bitcoin address found in input.',
      error_code: 'EMPTY_BTC_ADDRESS',
    });
  }

  let addr = line;
  let bip21Query = null;
  if (/^bitcoin:/i.test(addr)) {
    const rest = addr.slice(8);
    const qIdx = rest.indexOf('?');
    if (qIdx !== -1) {
      addr = rest.slice(0, qIdx).trim();
      const params = {};
      for (const pair of rest.slice(qIdx + 1).split('&')) {
        const [k, v] = pair.split('=');
        if (k) params[decodeURIComponent(k)] = v !== undefined ? decodeURIComponent(v) : '';
      }
      bip21Query = Object.freeze(params);
    } else {
      addr = rest.trim();
    }
  }

  // 1. SegWit Bech32 / Bech32m (bc1 / tb1 / bcrt1)
  if (/^(?:bc|tb|bcrt)1/i.test(addr)) {
    try {
      const dec = bech32DecodeAny(addr, { maxLength: 90 });
      const network = dec.hrp === 'bc' ? 'bitcoin_mainnet' : (dec.hrp === 'tb' ? 'bitcoin_testnet' : 'bitcoin_regtest');
      if (dec.words.length < 1) throw new Error('BECH32_MISSING_WITNESS_VERSION');
      const ver = dec.words[0];
      if (ver > 16) throw new Error('BECH32_INVALID_WITNESS_VERSION');
      if (ver === 0 && dec.encoding !== 'bech32') throw new Error('WITNESS_V0_REQUIRES_BECH32');
      if (ver >= 1 && dec.encoding !== 'bech32m') throw new Error('WITNESS_V1_PLUS_REQUIRES_BECH32M');
      const prog = Buffer.from(convertBitsStrict(dec.words.slice(1), 5, 8, false));
      if (prog.length < 2 || prog.length > 40) throw new Error('INVALID_WITNESS_PROGRAM_LENGTH');
      if (ver === 0 && prog.length !== 20 && prog.length !== 32) throw new Error('WITNESS_V0_MUST_BE_20_OR_32_BYTES');
      if (ver === 1 && prog.length !== 32) throw new Error('TAPROOT_V1_MUST_BE_32_BYTES');

      const opVer = ver === 0 ? 0x00 : (0x50 + ver);
      const spkHex = `${opVer.toString(16).padStart(2, '0')}${prog.length.toString(16).padStart(2, '0')}${prog.toString('hex')}`;
      const scriptType = ver === 0
        ? (prog.length === 20 ? 'P2WPKH' : 'P2WSH')
        : (ver === 1 ? 'P2TR' : `WITNESS_V${ver}`);
      const dust = scriptType === 'P2WPKH' ? 294 : 330;
      const netLabel = network === 'bitcoin_mainnet' ? 'Bitcoin Mainnet' : (network === 'bitcoin_testnet' ? 'Bitcoin Testnet' : 'Bitcoin Regtest');
      return Object.freeze({
        schema: 'td613.hma.btc-address-decode/v1',
        valid: true,
        address: addr.toLowerCase(),
        network,
        script_type: scriptType,
        witness_version: ver,
        encoding: dec.encoding,
        script_pubkey_hex: spkHex,
        dust_limit_sats: dust,
        bip21_query: bip21Query,
        plain_english_summary: `Valid ${netLabel} ${scriptType} destination address (checksum verified; dust floor ${dust} sats).`,
        error_code: null,
      });
    } catch (err) {
      return Object.freeze({
        schema: 'td613.hma.btc-address-decode/v1',
        valid: false,
        address: addr,
        network: null,
        script_type: null,
        witness_version: null,
        script_pubkey_hex: null,
        dust_limit_sats: null,
        bip21_query: bip21Query,
        plain_english_summary: `Invalid SegWit Bitcoin address (${err?.message || 'CHECKSUM_OR_FORMAT_ERROR'}).`,
        error_code: String(err?.message || 'INVALID_SEGWIT_BTC_ADDRESS'),
      });
    }
  }

  // 2. Legacy Base58Check (P2PKH / P2SH)
  if (/^[13mn2][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(addr)) {
    try {
      const payload = base58CheckDecode(addr);
      if (payload.length !== 21) throw new Error('BASE58_BTC_ADDRESS_MUST_BE_21_BYTES');
      const ver = payload[0];
      const h20 = payload.subarray(1).toString('hex');
      let network = null;
      let scriptType = null;
      let spkHex = null;
      let dust = 546;
      if (ver === 0x00) {
        network = 'bitcoin_mainnet';
        scriptType = 'P2PKH';
        spkHex = `76a914${h20}88ac`;
        dust = 546;
      } else if (ver === 0x05) {
        network = 'bitcoin_mainnet';
        scriptType = 'P2SH';
        spkHex = `a914${h20}87`;
        dust = 540;
      } else if (ver === 0x6f) {
        network = 'bitcoin_testnet';
        scriptType = 'P2PKH';
        spkHex = `76a914${h20}88ac`;
        dust = 546;
      } else if (ver === 0xc4) {
        network = 'bitcoin_testnet';
        scriptType = 'P2SH';
        spkHex = `a914${h20}87`;
        dust = 540;
      } else {
        throw new Error(`UNSUPPORTED_BTC_ADDRESS_VERSION_0x${ver.toString(16)}`);
      }
      const netLabel = network === 'bitcoin_mainnet' ? 'Bitcoin Mainnet' : 'Bitcoin Testnet';
      return Object.freeze({
        schema: 'td613.hma.btc-address-decode/v1',
        valid: true,
        address: addr,
        network,
        script_type: scriptType,
        witness_version: null,
        encoding: 'base58check',
        script_pubkey_hex: spkHex,
        dust_limit_sats: dust,
        bip21_query: bip21Query,
        plain_english_summary: `Valid ${netLabel} ${scriptType} destination address (Base58Check verified; dust floor ${dust} sats).`,
        error_code: null,
      });
    } catch (err) {
      return Object.freeze({
        schema: 'td613.hma.btc-address-decode/v1',
        valid: false,
        address: addr,
        network: null,
        script_type: null,
        witness_version: null,
        script_pubkey_hex: null,
        dust_limit_sats: null,
        bip21_query: bip21Query,
        plain_english_summary: `Invalid Base58Check Bitcoin address (${err?.message || 'INVALID_CHECKSUM'}).`,
        error_code: String(err?.message || 'INVALID_BASE58_BTC_ADDRESS'),
      });
    }
  }

  return Object.freeze({
    schema: 'td613.hma.btc-address-decode/v1',
    valid: false,
    address: addr,
    network: null,
    script_type: null,
    witness_version: null,
    script_pubkey_hex: null,
    dust_limit_sats: null,
    bip21_query: bip21Query,
    plain_english_summary: 'Input is not a recognized Bitcoin address (expected bc1q/bc1p/1/3 mainnet or tb1q/tb1p/m/n/2 testnet).',
    error_code: 'UNRECOGNIZED_BTC_ADDRESS_FORMAT',
  });
}

function words5ToBigInt(words) {
  let acc = 0n;
  for (const w of words) acc = (acc << 5n) | BigInt(w & 31);
  return acc;
}

function bigIntToWords5(val, minWords = 1) {
  let v = BigInt(val);
  const out = [];
  while (v > 0n) {
    out.push(Number(v & 31n));
    v >>= 5n;
  }
  while (out.length < minWords) out.push(0);
  out.reverse();
  return out;
}

/**
 * Pure-JS Lightning BOLT-11 Invoice Decoder, Expiry Auditor & Exact secp256k1 Signature Verifier
 * (RPB-B-0.XXIV & XXVII):
 * Decodes amount (msat/sat), payment_hash, description, expiry, min_final_cltv_expiry_delta,
 * payee pubkey, embedded on-chain fallback address (`f` tag), and cryptographically recovers &
 * verifies the 65-byte secp256k1 signature over SHA256(hrp_ascii || data_bytes).
 */
export function decodeAndVerifyBolt11Invoice(rawInput, { nowUnixSec = Math.floor(Date.now() / 1000) } = {}) {
  const cleaned = stripCommentLinesForIngress(rawInput);
  let inv = cleaned.first_active_line;
  if (/^lightning:/i.test(inv)) inv = inv.slice(10).trim();

  if (!inv || !/^ln(?:bcrt|bc|tbs|tb)/i.test(inv)) {
    return Object.freeze({
      schema: 'td613.hma.bolt11-decode/v1',
      valid: false,
      error_code: 'NOT_A_BOLT11_INVOICE',
      plain_english_summary: 'Input does not start with a Lightning BOLT-11 prefix (lnbc, lntb, lntbs, or lnbcrt).',
      settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
    });
  }

  let dec;
  try {
    dec = bech32DecodeAny(inv, { maxLength: 2048 });
  } catch (err) {
    return Object.freeze({
      schema: 'td613.hma.bolt11-decode/v1',
      valid: false,
      error_code: String(err?.message || 'BOLT11_BECH32_DECODE_FAILED'),
      plain_english_summary: `Lightning invoice checksum/encoding invalid (${err?.message || 'BECH32_ERROR'}).`,
      settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
    });
  }

  if (dec.encoding !== 'bech32') {
    return Object.freeze({
      schema: 'td613.hma.bolt11-decode/v1',
      valid: false,
      error_code: 'BOLT11_REQUIRES_BECH32_NOT_BECH32M',
      plain_english_summary: 'Lightning BOLT-11 invoices must use Bech32 (not Bech32m).',
      settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
    });
  }

  const hrpMatch = dec.hrp.match(/^ln(bcrt|tbs|bc|tb)(?:(\d+)([munp])?)?$/);
  if (!hrpMatch) {
    return Object.freeze({
      schema: 'td613.hma.bolt11-decode/v1',
      valid: false,
      error_code: 'BOLT11_INVALID_HRP_FORMAT',
      plain_english_summary: 'Lightning invoice prefix/amount format is invalid.',
      settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
    });
  }

  const netCode = hrpMatch[1];
  const network = netCode === 'bc'
    ? 'bitcoin_mainnet'
    : (netCode === 'tb' ? 'bitcoin_testnet' : (netCode === 'tbs' ? 'bitcoin_signet' : 'bitcoin_regtest'));
  const amtDigits = hrpMatch[2] || null;
  const amtMult = hrpMatch[3] || null;
  let amountMsat = null;
  let amountSat = null;
  let hasSubSatMsat = false;

  if (amtDigits !== null) {
    const base = BigInt(amtDigits);
    if (amtMult === null) amountMsat = base * 100_000_000_000n;
    else if (amtMult === 'm') amountMsat = base * 100_000_000n;
    else if (amtMult === 'u') amountMsat = base * 100_000n;
    else if (amtMult === 'n') amountMsat = base * 100n;
    else if (amtMult === 'p') {
      if (base % 10n !== 0n) {
        return Object.freeze({
          schema: 'td613.hma.bolt11-decode/v1',
          valid: false,
          error_code: 'BOLT11_SUB_MILLISAT_AMOUNT_FORBIDDEN',
          plain_english_summary: 'BOLT-11 forbids sub-millisatoshi amounts (last digit of pico-BTC must be 0).',
          settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
        });
      }
      amountMsat = base / 10n;
    }
    amountSat = amountMsat / 1000n;
    hasSubSatMsat = (amountMsat % 1000n) !== 0n;
  }

  if (dec.words.length < 7 + 104) {
    return Object.freeze({
      schema: 'td613.hma.bolt11-decode/v1',
      valid: false,
      error_code: 'BOLT11_DATA_TOO_SHORT',
      plain_english_summary: 'Lightning invoice is truncated (missing timestamp or 65-byte signature).',
      settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
    });
  }

  const dataWords = dec.words.slice(0, dec.words.length - 104);
  const sigWords = dec.words.slice(dec.words.length - 104);
  const timestamp = Number(words5ToBigInt(dataWords.slice(0, 7)));

  let paymentHashHex = null;
  let paymentSecretHex = null;
  let description = null;
  let descriptionHashHex = null;
  let expirySeconds = 3600;
  let minFinalCltvExpiryDelta = 18;
  let explicitPayeePubKeyHex = null;
  let fallbackOnChainAddress = null;
  const unknownTags = [];

  let pos = 7;
  while (pos + 3 <= dataWords.length) {
    const tagCode = dataWords[pos];
    const tagChar = BECH32_CHARSET[tagCode];
    const fieldLen = (dataWords[pos + 1] << 5) | dataWords[pos + 2];
    pos += 3;
    if (pos + fieldLen > dataWords.length) {
      return Object.freeze({
        schema: 'td613.hma.bolt11-decode/v1',
        valid: false,
        error_code: 'BOLT11_TRUNCATED_TAGGED_FIELD',
        plain_english_summary: 'Lightning invoice contains a truncated tagged field.',
        settlement_lane: 'LANE_C_EXPIRED_OR_INVALID',
      });
    }
    const fWords = dataWords.slice(pos, pos + fieldLen);
    pos += fieldLen;

    if (tagChar === 'p' && fieldLen === 52) {
      paymentHashHex = Buffer.from(convertBits(fWords, 5, 8, false)).subarray(0, 32).toString('hex');
    } else if (tagChar === 's' && fieldLen === 52) {
      paymentSecretHex = Buffer.from(convertBits(fWords, 5, 8, false)).subarray(0, 32).toString('hex');
    } else if (tagChar === 'd') {
      description = Buffer.from(convertBits(fWords, 5, 8, false)).toString('utf8');
    } else if (tagChar === 'h' && fieldLen === 52) {
      descriptionHashHex = Buffer.from(convertBits(fWords, 5, 8, false)).subarray(0, 32).toString('hex');
    } else if (tagChar === 'x') {
      expirySeconds = Number(words5ToBigInt(fWords));
    } else if (tagChar === 'c') {
      minFinalCltvExpiryDelta = Number(words5ToBigInt(fWords));
    } else if (tagChar === 'n' && fieldLen === 53) {
      explicitPayeePubKeyHex = Buffer.from(convertBits(fWords, 5, 8, false)).subarray(0, 33).toString('hex');
    } else if (tagChar === 'f' && fieldLen >= 2) {
      const fVer = fWords[0];
      const fBytes = Buffer.from(convertBits(fWords.slice(1), 5, 8, false));
      const isMain = network === 'bitcoin_mainnet';
      const addrHrp = isMain ? 'bc' : (network === 'bitcoin_regtest' ? 'bcrt' : 'tb');
      try {
        if (fVer === 17 && fBytes.length === 20) {
          fallbackOnChainAddress = base58CheckEncode(Buffer.from([isMain ? 0x00 : 0x6f]), fBytes);
        } else if (fVer === 18 && fBytes.length === 20) {
          fallbackOnChainAddress = base58CheckEncode(Buffer.from([isMain ? 0x05 : 0xc4]), fBytes);
        } else if (fVer === 0 && (fBytes.length === 20 || fBytes.length === 32)) {
          fallbackOnChainAddress = bech32EncodeRaw(addrHrp, [0, ...convertBits(fBytes, 8, 5, true)], 'bech32');
        } else if (fVer === 1 && fBytes.length === 32) {
          fallbackOnChainAddress = bech32EncodeRaw(addrHrp, [1, ...convertBits(fBytes, 8, 5, true)], 'bech32m');
        }
      } catch {
        // leave fallback null if malformed
      }
    } else {
      unknownTags.push(tagChar);
    }
  }

  // Exact secp256k1 recoverable signature check over SHA256(hrp_bytes || data_bytes_padded_to_8)
  const sigBytes = Buffer.from(convertBits(sigWords, 5, 8, false));
  const dataBytes = Buffer.from(convertBits(dataWords, 5, 8, true));
  const signingPreimage = Buffer.concat([Buffer.from(dec.hrp, 'ascii'), dataBytes]);
  const digest = sha256(signingPreimage);
  let recoveredPubKeyHex = null;
  let signatureValid = false;
  if (sigBytes.length === 65) {
    const rBig = bytesToBigInt(sigBytes.subarray(0, 32));
    const sBig = bytesToBigInt(sigBytes.subarray(32, 64));
    const recId = sigBytes[64];
    const recBuf = secpRecoverCompressedPubKey(digest, rBig, sBig, recId);
    if (recBuf) {
      recoveredPubKeyHex = recBuf.toString('hex');
      signatureValid = explicitPayeePubKeyHex
        ? recoveredPubKeyHex.toLowerCase() === explicitPayeePubKeyHex.toLowerCase()
        : true;
    }
  }

  const expiresAtUnix = timestamp + expirySeconds;
  const secondsRemaining = expiresAtUnix - Number(nowUnixSec);
  const expired = secondsRemaining <= 0;
  const fallbackDecoded = fallbackOnChainAddress ? decodeAndValidateBtcAddress(fallbackOnChainAddress) : null;
  const valid = Boolean(signatureValid && paymentHashHex);

  const settlementLane = !valid || expired
    ? 'LANE_C_EXPIRED_OR_INVALID'
    : (fallbackDecoded?.valid ? 'LANE_B_ONCHAIN_FALLBACK' : 'LANE_A_LIGHTNING_NODE_ADAPTER');

  const amtText = amountSat !== null
    ? `${amountSat.toString()} sats${hasSubSatMsat ? ` (${amountMsat.toString()} msat)` : ''}`
    : 'operator-specified amount (zero-amount invoice)';
  const plainSummary = !valid
    ? 'Lightning BOLT-11 invoice failed cryptographic signature or payment-hash validation — DO NOT PAY.'
    : expired
      ? `Valid signature, but this Lightning invoice EXPIRED ${Math.abs(secondsRemaining)}s ago — request a fresh invoice from Emergence HQ before paying.`
      : fallbackDecoded?.valid
        ? `Valid unexpired ${network} Lightning invoice for ${amtText}. Includes an embedded on-chain Bitcoin fallback address (${fallbackDecoded.address}) that THOMA can settle directly on-chain, OR pay off-chain via a Lightning wallet/node.`
        : `Valid unexpired ${network} Lightning invoice for ${amtText}. Off-chain Layer-2 invoice (no on-chain fallback address embedded): pay via a configured Lightning node adapter or Lightning wallet — cannot be paid by a plain Layer-1 Bitcoin UTXO broadcast.`;

  return Object.freeze({
    schema: 'td613.hma.bolt11-decode/v1',
    valid,
    invoice_normalized: inv.toLowerCase(),
    network,
    amount_specified: amountMsat !== null,
    amount_msat: amountMsat !== null ? amountMsat.toString() : null,
    amount_sat: amountSat !== null ? amountSat.toString() : null,
    has_sub_sat_msat: hasSubSatMsat,
    timestamp_unix: timestamp,
    expiry_seconds: expirySeconds,
    expires_at_unix: expiresAtUnix,
    seconds_remaining: secondsRemaining,
    expired,
    payment_hash_hex: paymentHashHex,
    payment_secret_hex: paymentSecretHex,
    description,
    description_hash_hex: descriptionHashHex,
    min_final_cltv_expiry_delta: minFinalCltvExpiryDelta,
    payee_pubkey_hex: explicitPayeePubKeyHex || recoveredPubKeyHex,
    recovered_pubkey_hex: recoveredPubKeyHex,
    signature_valid: signatureValid,
    fallback_onchain_address: fallbackDecoded?.valid ? fallbackDecoded.address : null,
    fallback_onchain_decode: fallbackDecoded,
    settlement_lane: settlementLane,
    unknown_tags: Object.freeze(unknownTags),
    plain_english_summary: plainSummary,
    error_code: valid ? (expired ? 'BOLT11_EXPIRED' : null) : 'BOLT11_INVALID_SIGNATURE_OR_HASH',
  });
}

/**
 * Deterministic BOLT-11 Invoice Encoder & Signer (for offline self-tests & synthetic fixtures):
 * Produces a 100% spec-compliant, secp256k1-signed BOLT-11 invoice string.
 */
export function encodeAndSignSyntheticBolt11Invoice({
  hrp = 'lntb250u',
  timestamp = Math.floor(Date.now() / 1000),
  paymentHashHex = '11'.repeat(32),
  description = 'TD613 Synthetic BOLT-11 Assay',
  expirySeconds = 3600,
  fallbackAddress = null,
  privateKey32,
} = {}) {
  const privBuf = Buffer.isBuffer(privateKey32) ? Buffer.from(privateKey32) : hexToBuf(privateKey32);
  if (privBuf.length !== 32) throw new Error('BOLT11_SIGN_KEY_MUST_BE_32_BYTES');
  const tagIdx = (ch) => BECH32_CHARSET.indexOf(ch);
  const pushTag = (arr, ch, fieldWords) => {
    arr.push(tagIdx(ch), (fieldWords.length >> 5) & 31, fieldWords.length & 31, ...fieldWords);
  };

  try {
    const dataWords = [...bigIntToWords5(BigInt(timestamp), 7)];
    pushTag(dataWords, 'p', convertBits(hexToBuf(paymentHashHex), 8, 5, true));
    if (description) {
      pushTag(dataWords, 'd', convertBits(Buffer.from(String(description), 'utf8'), 8, 5, true));
    }
    if (expirySeconds !== undefined && expirySeconds !== null) {
      pushTag(dataWords, 'x', bigIntToWords5(BigInt(expirySeconds), 1));
    }
    if (fallbackAddress) {
      const decFb = decodeAndValidateBtcAddress(fallbackAddress);
      if (!decFb.valid) throw new Error('INVALID_FALLBACK_BTC_ADDRESS');
      if (decFb.script_type === 'P2WPKH' || decFb.script_type === 'P2WSH' || decFb.script_type === 'P2TR') {
        const decB = bech32DecodeAny(decFb.address);
        pushTag(dataWords, 'f', [...decB.words]);
      } else {
        const rawB58 = base58CheckDecode(decFb.address);
        const fVer = (decFb.script_type === 'P2PKH') ? 17 : 18;
        pushTag(dataWords, 'f', [fVer, ...convertBits(rawB58.subarray(1), 8, 5, true)]);
      }
    }
    const pubComp = secpPubKeyFromPriv32(privBuf, 'compressed');
    pushTag(dataWords, 'n', convertBits(pubComp, 8, 5, true));
    zeroizeBuffer(pubComp);

    const dataBytes = Buffer.from(convertBits(dataWords, 5, 8, true));
    const digest = sha256(Buffer.concat([Buffer.from(hrp.toLowerCase(), 'ascii'), dataBytes]));
    const sig = signSecp256k1DigestDeterministic(privBuf, digest);
    const sig65 = Buffer.concat([sig.r, sig.s, Buffer.from([sig.yParity])]);
    const sigWords = convertBits(sig65, 8, 5, true);
    return bech32EncodeRaw(hrp.toLowerCase(), [...dataWords, ...sigWords], 'bech32');
  } finally {
    zeroizeBuffer(privBuf);
  }
}

/**
 * Zero-Echo Secret & Trial-Hint Ingress Classifier (RPB-B-0.I, XVI & XXIV):
 * Strips UTF-8 BOM & optional `#` comment lines, applies Unicode NFKD normalization,
 * classifies payload format (Bitcoin destination address, Lightning BOLT-11 invoice,
 * BIP-39, BIP-39 4-char prefix, Bitcoin WIF, 64-hex raw scalar, or SLIP-0039)
 * WITHOUT EVER returning raw secret text in the receipt.
 */
export function classifySecretIngressPayload(rawInput) {
  const pre = stripCommentLinesForIngress(rawInput);
  const hadUtf8Bom = pre.had_utf8_bom;
  const nfkd = pre.joined_active_text.normalize('NFKD');
  const trimmed = nfkd.trim();
  const hadExtraLines = pre.active_line_count > 1;
  const singleLine = pre.first_active_line.normalize('NFKD').trim();

  if (!singleLine) {
    return Object.freeze({
      schema: 'td613.hma.secret-ingress-classification/v1',
      kind: 'EMPTY_INPUT',
      admissible: false,
      had_utf8_bom: hadUtf8Bom,
      comment_lines_stripped: pre.comment_lines_stripped,
      had_extra_lines: hadExtraLines,
      zero_echo_guaranteed: true,
    });
  }

  // Lightning BOLT-11 invoice (non-secret payment request)
  if (/^(?:lightning:)?ln(?:bcrt|tbs|bc|tb)/i.test(singleLine)) {
    const ln = decodeAndVerifyBolt11Invoice(singleLine);
    return Object.freeze({
      schema: 'td613.hma.secret-ingress-classification/v1',
      kind: 'LIGHTNING_BOLT11_INVOICE',
      admissible: Boolean(ln.valid),
      is_secret: false,
      network: ln.network || null,
      amount_sat: ln.amount_sat ?? null,
      expired: Boolean(ln.expired),
      has_onchain_fallback: Boolean(ln.fallback_onchain_address),
      settlement_lane: ln.settlement_lane,
      had_utf8_bom: hadUtf8Bom,
      comment_lines_stripped: pre.comment_lines_stripped,
      had_extra_lines: hadExtraLines,
      zero_echo_guaranteed: true,
    });
  }

  // Bitcoin destination address (non-secret public receive address)
  if (/^(?:bitcoin:)?(?:(?:bc|tb|bcrt)1[0-9a-zA-Z]{11,87}|[13mn2][1-9A-HJ-NP-Za-km-z]{25,34})(?:\?.*)?$/i.test(singleLine)) {
    const btc = decodeAndValidateBtcAddress(singleLine);
    if (btc.valid) {
      return Object.freeze({
        schema: 'td613.hma.secret-ingress-classification/v1',
        kind: 'BTC_DESTINATION_ADDRESS',
        admissible: true,
        is_secret: false,
        network: btc.network,
        script_type: btc.script_type,
        dust_limit_sats: btc.dust_limit_sats,
        had_utf8_bom: hadUtf8Bom,
        comment_lines_stripped: pre.comment_lines_stripped,
        had_extra_lines: hadExtraLines,
        zero_echo_guaranteed: true,
      });
    }
  }

  // Raw 64-hex 32-byte private key
  const cleanHex = singleLine.replace(/^0x/i, '');
  if (/^[0-9a-fA-F]{64}$/.test(cleanHex)) {
    const val = BigInt(`0x${cleanHex}`);
    const validSecpScalar = val > 0n && val < 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
    return Object.freeze({
      schema: 'td613.hma.secret-ingress-classification/v1',
      kind: 'RAW_HEX_32B',
      admissible: validSecpScalar,
      valid_secp256k1_scalar: validSecpScalar,
      had_utf8_bom: hadUtf8Bom,
      comment_lines_stripped: pre.comment_lines_stripped,
      had_extra_lines: hadExtraLines,
      zero_echo_guaranteed: true,
    });
  }

  // Bitcoin WIF (Base58Check 5/K/L/9/c)
  if (/^[5KL9c][1-9A-HJ-NP-Za-km-z]{50,51}$/.test(singleLine)) {
    try {
      const parsed = parseWifPrivateKey(singleLine);
      zeroizeBuffer(parsed.privateKey32);
      const kind = parsed.testnet
        ? 'BITCOIN_WIF_TESTNET'
        : (parsed.compressed ? 'BITCOIN_WIF_COMPRESSED' : 'BITCOIN_WIF_UNCOMPRESSED');
      return Object.freeze({
        schema: 'td613.hma.secret-ingress-classification/v1',
        kind,
        admissible: true,
        compressed: parsed.compressed,
        testnet: parsed.testnet,
        had_utf8_bom: hadUtf8Bom,
        comment_lines_stripped: pre.comment_lines_stripped,
        had_extra_lines: hadExtraLines,
        note: 'Decoded as Bitcoin WIF scalar (NOT a 12-word BIP-39 mnemonic).',
        zero_echo_guaranteed: true,
      });
    } catch {
      return Object.freeze({
        schema: 'td613.hma.secret-ingress-classification/v1',
        kind: 'MALFORMED_WIF_CHECKSUM',
        admissible: false,
        had_utf8_bom: hadUtf8Bom,
        comment_lines_stripped: pre.comment_lines_stripped,
        had_extra_lines: hadExtraLines,
        zero_echo_guaranteed: true,
      });
    }
  }

  // Word-list phrase checks (BIP-39 exact, BIP-39 4-char prefix, SLIP-0039 Shamir)
  const phraseCandidate = trimmed.toLowerCase();
  const words = phraseCandidate.split(/\s+/).filter(Boolean);
  if (words.length === 20 || words.length === 33) {
    const slipHits = words.filter((w) => SLIP0039_DISTINCTIVE_WORDS.has(w)).length;
    if (slipHits >= 2 || words.some((w) => !BIP39_ENGLISH_WORDS.includes(w))) {
      return Object.freeze({
        schema: 'td613.hma.secret-ingress-classification/v1',
        kind: 'SLIP0039_SHAMIR_UNSUPPORTED',
        admissible: false,
        word_count: words.length,
        had_utf8_bom: hadUtf8Bom,
        comment_lines_stripped: pre.comment_lines_stripped,
        had_extra_lines: hadExtraLines,
        note: '20- or 33-word phrase matches SLIP-0039 Shamir Backup length; requires SLIP-0039 threshold share recombination rather than BIP-39 PBKDF2.',
        zero_echo_guaranteed: true,
      });
    }
  }

  const exactFmt = validateMnemonicFormat(phraseCandidate);
  if (exactFmt.valid) {
    return Object.freeze({
      schema: 'td613.hma.secret-ingress-classification/v1',
      kind: 'MNEMONIC_BIP39',
      admissible: true,
      word_count: words.length,
      checksum_status: exactFmt.status,
      had_utf8_bom: hadUtf8Bom,
      comment_lines_stripped: pre.comment_lines_stripped,
      had_extra_lines: hadExtraLines,
      zero_echo_guaranteed: true,
    });
  }

  const prefixRes = expandBip39FourCharPrefixes(phraseCandidate);
  if (prefixRes.ok && prefixRes.used_prefix_expansion) {
    return Object.freeze({
      schema: 'td613.hma.secret-ingress-classification/v1',
      kind: 'MNEMONIC_BIP39_4CHAR_PREFIX',
      admissible: true,
      word_count: words.length,
      expanded_word_count: prefixRes.expanded_word_count,
      checksum_status: prefixRes.checksum_status,
      had_utf8_bom: hadUtf8Bom,
      comment_lines_stripped: pre.comment_lines_stripped,
      had_extra_lines: hadExtraLines,
      note: '4WM compact BIP-39 4-character unique prefix sequence verified and deterministically expandable.',
      zero_echo_guaranteed: true,
    });
  }

  return Object.freeze({
    schema: 'td613.hma.secret-ingress-classification/v1',
    kind: 'UNRECOGNIZED_OR_INVALID_SECRET',
    admissible: false,
    word_count: words.length,
    checksum_status: exactFmt.status,
    prefix_error_code: prefixRes.error_code,
    had_utf8_bom: hadUtf8Bom,
    comment_lines_stripped: pre.comment_lines_stripped,
    had_extra_lines: hadExtraLines,
    zero_echo_guaranteed: true,
  });
}

function hash160Exact(buf) {
  const s = sha256(buf);
  try {
    return crypto.createHash('ripemd160').update(s).digest();
  } catch {
    return ripemd160Pure(s);
  } finally {
    zeroizeBuffer(s);
  }
}

/**
 * Multi-Address & Multi-Private-Key Differential Distinguishability Analyzer (RPB-B-0.XV):
 * Computes exact pairwise address collisions/divergences AND domain-separated non-invertible
 * private-key equivalence fingerprints (SHA256("TD613::KEY_EQ::" || curve || priv32))
 * proving distinct private keys per non-colliding derivation path from one mnemonic
 * with ZERO raw private key material exposed.
 */
export function analyzeDerivationDifferentialDistinguishability({
  mnemonic,
  passphrase = '',
  account = 0,
  indices = [0, 1],
  profileIds = FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
} = {}) {
  const cleanIndices = [...new Set((Array.isArray(indices) ? indices : [0, 1]).map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b);
  const allCatalog = [...WALLET_PROFILE_CATALOGUE, ...EXTENDED_THOMA_PROFILES];
  const byId = new Map(allCatalog.map((p) => [p.id, p]));
  const selected = (Array.isArray(profileIds) ? profileIds : FOUR_WALLET_MATRIX_PROFILE_BUNDLE)
    .map((id) => byId.get(id))
    .filter(Boolean);

  const seedBuf = mnemonicToSeedBuffer(mnemonic, passphrase);
  const derivedRecords = [];
  const addrBuckets = new Map();
  const keyBuckets = new Map();

  try {
    for (const prof of selected) {
      const br = prof.default_branch ?? 0;
      for (const idx of cleanIndices) {
        const pathStr = prof.path_template
          .replaceAll('{account}', String(account))
          .replaceAll('{branch}', String(br))
          .replaceAll('{index}', String(idx));
        let address = null;
        let keyEqFp = null;
        if (prof.curve === 'secp256k1') {
          const node = deriveBip32Path(seedBuf, pathStr);
          try {
            keyEqFp = sha256(Buffer.concat([Buffer.from('TD613::KEY_EQ::secp256k1::', 'utf8'), node.key])).toString('hex').slice(0, 32);
            if (prof.address_encoding === 'EIP55_KECCAK256') {
              const pubU = secpPubKeyFromPriv32(node.key, 'uncompressed');
              address = encodeEthereumEip55(pubU);
              zeroizeBuffer(pubU);
            } else if (prof.address_encoding === 'BASE58CHECK_P2PKH_1') {
              const pubC = secpPubKeyFromPriv32(node.key, 'compressed');
              address = encodeBtcP2pkh(pubC);
              zeroizeBuffer(pubC);
            } else if (prof.address_encoding === 'BASE58CHECK_P2SH_P2WPKH_3') {
              const pubC = secpPubKeyFromPriv32(node.key, 'compressed');
              address = encodeBtcP2shP2wpkh(pubC);
              zeroizeBuffer(pubC);
            } else if (prof.address_encoding === 'BECH32_P2WPKH_BC1Q') {
              const pubC = secpPubKeyFromPriv32(node.key, 'compressed');
              address = encodeBtcBech32P2wpkh(pubC);
              zeroizeBuffer(pubC);
            } else if (prof.address_encoding === 'BECH32M_P2TR_BC1P') {
              address = encodeBtcBech32mTaprootFromPriv32(node.key, 'bc');
            }
          } finally {
            zeroizeBuffer(node.key);
            zeroizeBuffer(node.chainCode);
          }
        } else if (prof.curve === 'ed25519') {
          const node = deriveSlip0010Ed25519Path(seedBuf, pathStr);
          let pub32;
          try {
            keyEqFp = sha256(Buffer.concat([Buffer.from('TD613::KEY_EQ::ed25519::', 'utf8'), node.key])).toString('hex').slice(0, 32);
            pub32 = ed25519PublicKeyFromSeed32(node.key);
            address = encodeSolanaBase58(pub32);
          } finally {
            zeroizeBuffer(node.key);
            zeroizeBuffer(node.chainCode);
            zeroizeBuffer(pub32);
          }
        }
        if (!address || !keyEqFp) continue;
        const rec = Object.freeze({
          profile_id: prof.id,
          family: prof.family,
          curve: prof.curve,
          path: pathStr,
          index: idx,
          address,
          private_key_equivalence_fingerprint: keyEqFp,
          wallet_hints: prof.wallet_hints,
        });
        derivedRecords.push(rec);
        const aKey = `${prof.family}:${address}`;
        if (!addrBuckets.has(aKey)) addrBuckets.set(aKey, []);
        addrBuckets.get(aKey).push(rec);
        if (!keyBuckets.has(keyEqFp)) keyBuckets.set(keyEqFp, []);
        keyBuckets.get(keyEqFp).push(rec);
      }
    }
  } finally {
    zeroizeBuffer(seedBuf);
  }

  const addressCollisionClasses = [...addrBuckets.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([, list]) => Object.freeze({
      family: list[0].family,
      address: list[0].address,
      colliding_profiles: Object.freeze(list.map((r) => ({ profile_id: r.profile_id, path: r.path, index: r.index }))),
      same_private_key: new Set(list.map((r) => r.private_key_equivalence_fingerprint)).size === 1,
    }));

  const privateKeyCollisionClasses = [...keyBuckets.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([fp, list]) => Object.freeze({
      private_key_equivalence_fingerprint: fp,
      curve: list[0].curve,
      paths: Object.freeze(list.map((r) => ({ profile_id: r.profile_id, path: r.path, address: r.address }))),
      distinct_address_encodings: new Set(list.map((r) => r.address)).size,
    }));

  const byFamily = {};
  for (const fam of ['EVM', 'BTC', 'SOL']) {
    const famRecs = derivedRecords.filter((r) => r.family === fam);
    byFamily[fam] = Object.freeze({
      total_derivations: famRecs.length,
      distinct_addresses: new Set(famRecs.map((r) => r.address)).size,
      distinct_private_keys: new Set(famRecs.map((r) => r.private_key_equivalence_fingerprint)).size,
    });
  }

  return Object.freeze({
    schema: 'td613.hma.derivation-differential-distinguishability/v1',
    profile_count: selected.length,
    indices_evaluated: Object.freeze(cleanIndices),
    total_derivations: derivedRecords.length,
    distinct_addresses: addrBuckets.size,
    distinct_private_keys: keyBuckets.size,
    by_family: Object.freeze(byFamily),
    address_collision_classes: Object.freeze(addressCollisionClasses),
    private_key_collision_classes: Object.freeze(privateKeyCollisionClasses),
    records: Object.freeze(derivedRecords),
    wallet_platform_interop: WALLET_PLATFORM_INTEROP_MATRIX,
    zero_private_key_material_returned: true,
    claim_ceiling: 'Key-equivalence fingerprints are non-invertible domain-separated SHA-256 digests proving distinctness or identity across derivations without exposing private scalars.',
  });
}

/**
 * EIP-712 / EIP-2612 Permit / Permit2 Structural Risk Inspector (RPB-B-0.III):
 */
export function inspectEip712TypedDataRisk(typedData, { nowUnixSec = Math.floor(Date.now() / 1000) } = {}) {
  const domain = typedData?.domain || {};
  const primaryType = String(typedData?.primaryType || '');
  const message = typedData?.message || {};
  const flags = [];
  let pattern = 'GENERIC_EIP712';

  if (primaryType === 'Permit' && (message.spender !== undefined || message.allowed !== undefined)) {
    pattern = 'EIP2612_PERMIT';
  } else if (/^Permit(Single|Batch|TransferFrom|WitnessTransferFrom)$/.test(primaryType)) {
    pattern = `PERMIT2_${primaryType.toUpperCase()}`;
  } else if (primaryType === 'OrderComponents') {
    pattern = 'SEAPORT_ORDER';
  }

  if (domain.chainId === undefined || domain.chainId === null || domain.chainId === '') {
    flags.push('MISSING_DOMAIN_CHAIN_ID_CROSS_CHAIN_REPLAY_RISK');
  }
  if (!domain.verifyingContract || !/^0x[0-9a-fA-F]{40}$/.test(String(domain.verifyingContract))) {
    flags.push('MISSING_OR_INVALID_VERIFYING_CONTRACT');
  }

  const MAX_UINT256 = (1n << 256n) - 1n;
  const MAX_UINT160 = (1n << 160n) - 1n;
  const candidateAmounts = [message.value, message.amount, message.details?.amount, message.permitted?.amount].filter((v) => v !== undefined && v !== null);
  for (const rawAmt of candidateAmounts) {
    try {
      const n = BigInt(rawAmt);
      if (n === MAX_UINT256 || n === MAX_UINT160) {
        flags.push('UNLIMITED_MAX_ALLOWANCE_PERMIT');
      }
    } catch {}
  }

  const candidateDeadlines = [message.deadline, message.sigDeadline, message.expiry, message.details?.expiration].filter((v) => v !== undefined && v !== null);
  for (const rawDl of candidateDeadlines) {
    try {
      const dl = BigInt(rawDl);
      if (dl < BigInt(nowUnixSec)) {
        flags.push('DEADLINE_ALREADY_EXPIRED');
      } else if (dl > BigInt(nowUnixSec) + BigInt(365 * 24 * 3600 * 5)) {
        flags.push('LONG_OR_UNBOUNDED_DEADLINE_OVER_5Y');
      }
    } catch {}
  }

  return Object.freeze({
    schema: 'td613.hma.eip712-risk-audit/v1',
    primary_type: primaryType || null,
    classified_pattern: pattern,
    domain_chain_id: domain.chainId ?? null,
    domain_verifying_contract: domain.verifyingContract ?? null,
    risk_flags: Object.freeze([...new Set(flags)]),
    high_risk: flags.some((f) => f === 'MISSING_DOMAIN_CHAIN_ID_CROSS_CHAIN_REPLAY_RISK' || f === 'UNLIMITED_MAX_ALLOWANCE_PERMIT'),
  });
}

function encodeVarInt(n) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 0) throw new RangeError('INVALID_VARINT');
  if (num < 0xfd) return Buffer.from([num]);
  if (num <= 0xffff) {
    const b = Buffer.alloc(3);
    b[0] = 0xfd;
    b.writeUInt16LE(num, 1);
    return b;
  }
  const b = Buffer.alloc(5);
  b[0] = 0xfe;
  b.writeUInt32LE(num, 1);
  return b;
}

/**
 * Pure-JS Exact Bitcoin BIP-141 / BIP-143 SegWit v0 P2WPKH Transaction Builder & Signer (RPB-B-0.II):
 * Constructs canonical SegWit raw transaction hex with RFC-6979 low-S DER witnesses,
 * witness-stripped txid, full wtxid, and virtual-byte (vbytes) weight accounting.
 */
export function buildAndSignBtcP2wpkhTransaction({
  version = 2,
  inputs = [],
  outputs = [],
  locktime = 0,
  sighashType = 1,
  privateKeyByInputIndex = [],
} = {}) {
  if (!Array.isArray(inputs) || inputs.length === 0) throw new Error('BTC_TX_REQUIRES_AT_LEAST_ONE_INPUT');
  if (!Array.isArray(outputs) || outputs.length === 0) throw new Error('BTC_TX_REQUIRES_AT_LEAST_ONE_OUTPUT');
  if (!Array.isArray(privateKeyByInputIndex) || privateKeyByInputIndex.length !== inputs.length) {
    throw new Error('BTC_TX_PRIVATE_KEY_COUNT_MISMATCH');
  }

  const prevouts = inputs.map((inp) => ({ txidHex: inp.txidHex, vout: Number(inp.vout ?? 0) }));
  const sequences = inputs.map((inp) => Number(inp.sequence ?? 0xfffffffd));
  const normOutputs = outputs.map((o) => ({
    valueSats: BigInt(o.valueSats),
    scriptPubKeyHex: String(o.scriptPubKeyHex || '').replace(/^0x/i, '').toLowerCase(),
  }));

  let totalIn = 0n;
  for (const inp of inputs) totalIn += BigInt(inp.valueSats);
  let totalOut = 0n;
  for (const o of normOutputs) {
    if (o.valueSats < 0n) throw new RangeError('BTC_NEGATIVE_OUTPUT_VALUE');
    totalOut += o.valueSats;
  }
  if (totalOut > totalIn) throw new RangeError('BTC_OUTPUTS_EXCEED_INPUTS');
  const feeSats = totalIn - totalOut;

  const inputParts = [];
  const witnessParts = [];
  const witnessSummaries = [];

  for (let i = 0; i < inputs.length; i += 1) {
    const inp = inputs[i];
    const privRaw = privateKeyByInputIndex[i];
    const privBuf = Buffer.isBuffer(privRaw) ? Buffer.from(privRaw) : hexToBuf(privRaw);
    if (privBuf.length !== 32) throw new Error(`BTC_INPUT_${i}_INVALID_PRIVKEY_LEN`);
    let pubComp;
    let pkh20;
    try {
      pubComp = secpPubKeyFromPriv32(privBuf, 'compressed');
      pkh20 = hash160Exact(pubComp);
      // BIP-143 P2WPKH scriptCode: OP_DUP OP_HASH160 PUSH20 <pubkeyhash> OP_EQUALVERIFY OP_CHECKSIG
      const scriptCodeHex = `76a914${pkh20.toString('hex')}88ac`;
      const sighash = computeBip143SegwitSighash({
        version,
        prevouts,
        sequences,
        outpointTxidHex: inp.txidHex,
        outpointVout: Number(inp.vout ?? 0),
        scriptCodeHex,
        valueSats: BigInt(inp.valueSats),
        sequence: Number(inp.sequence ?? 0xfffffffd),
        outputs: normOutputs,
        locktime,
        sighashType,
      });
      const signed = signBtcSegwitDigest({ privateKey32: privBuf, sighash32: sighash.sighashBytes, sighashType });
      if (!signed.ecdsaSelfVerified) throw new Error(`BTC_INPUT_${i}_SELF_VERIFY_FAILED`);

      const sigBuf = hexToBuf(signed.derSignatureWithHashTypeHex);
      inputParts.push(Buffer.concat([
        Buffer.from(hexToBuf(inp.txidHex)).reverse(),
        uint32LEBuf(Number(inp.vout ?? 0)),
        Buffer.from([0x00]), // empty scriptSig for native P2WPKH
        uint32LEBuf(Number(inp.sequence ?? 0xfffffffd)),
      ]));
      witnessParts.push(Buffer.concat([
        Buffer.from([0x02]), // 2 witness stack items
        encodeVarInt(sigBuf.length),
        sigBuf,
        encodeVarInt(pubComp.length),
        pubComp,
      ]));
      witnessSummaries.push(Object.freeze({
        input_index: i,
        sighash_hex: sighash.sighashHex,
        compressed_pubkey_hex: signed.compressedPubKeyHex,
        low_s_canonical: signed.lowSCanonical,
        self_verified: signed.ecdsaSelfVerified,
      }));
    } finally {
      zeroizeBuffer(privBuf);
      zeroizeBuffer(pubComp);
      zeroizeBuffer(pkh20);
    }
  }

  const outputParts = normOutputs.map((o) => {
    const spk = hexToBuf(o.scriptPubKeyHex);
    return Buffer.concat([uint64LEBuf(o.valueSats), encodeVarInt(spk.length), spk]);
  });

  const baseTx = Buffer.concat([
    uint32LEBuf(version),
    encodeVarInt(inputs.length),
    ...inputParts,
    encodeVarInt(normOutputs.length),
    ...outputParts,
    uint32LEBuf(locktime),
  ]);
  const fullSegwitTx = Buffer.concat([
    uint32LEBuf(version),
    Buffer.from([0x00, 0x01]), // BIP-141 segwit marker & flag
    encodeVarInt(inputs.length),
    ...inputParts,
    encodeVarInt(normOutputs.length),
    ...outputParts,
    ...witnessParts,
    uint32LEBuf(locktime),
  ]);

  const txid = Buffer.from(sha256d(baseTx)).reverse().toString('hex');
  const wtxid = Buffer.from(sha256d(fullSegwitTx)).reverse().toString('hex');
  const weight = (baseTx.length * 3) + fullSegwitTx.length;
  const vbytes = Math.ceil(weight / 4);

  return Object.freeze({
    schema: 'td613.hma.btc-signed-p2wpkh-tx/v1',
    version,
    locktime,
    rbf_signaled: sequences.some((s) => s < 0xfffffffe),
    txid,
    wtxid,
    raw_tx_hex: fullSegwitTx.toString('hex'),
    base_bytes: baseTx.length,
    total_bytes: fullSegwitTx.length,
    weight,
    vbytes,
    total_input_sats: totalIn.toString(),
    total_output_sats: totalOut.toString(),
    fee_sats: feeSats.toString(),
    fee_rate_sat_per_vb: Number((Number(feeSats) / Math.max(1, vbytes)).toFixed(2)),
    witnesses: Object.freeze(witnessSummaries),
  });
}

function encodeSolanaCompactU16(n) {
  let rem = Number(n);
  if (!Number.isInteger(rem) || rem < 0 || rem > 65535) throw new RangeError('SOL_COMPACT_U16_OUT_OF_RANGE');
  const bytes = [];
  while (true) {
    let elem = rem & 0x7f;
    rem >>= 7;
    if (rem === 0) {
      bytes.push(elem);
      break;
    }
    bytes.push(elem | 0x80);
  }
  return Buffer.from(bytes);
}

/**
 * Pure-JS Exact Solana SystemProgram Transfer Legacy Wire Builder & Ed25519 Signer (RPB-B-0.II):
 * Produces a broadcast-ready `signed_transaction_base64` compatible with Solana JSON-RPC
 * `simulateTransaction` and `sendTransaction` (`encoding: "base64"`).
 */
export function buildAndSignSolanaSystemTransfer({
  fromSeed32,
  toAddressBase58,
  lamports,
  recentBlockhashBase58,
} = {}) {
  const seedBuf = Buffer.isBuffer(fromSeed32) ? Buffer.from(fromSeed32) : hexToBuf(fromSeed32);
  if (seedBuf.length !== 32) throw new Error('SOL_SEED_MUST_BE_32_BYTES');
  const amount = BigInt(lamports ?? 0n);
  if (amount <= 0n) throw new RangeError('SOL_TRANSFER_LAMPORTS_MUST_BE_POSITIVE');

  const toPub = base58Decode(String(toAddressBase58 || '').trim());
  if (toPub.length !== 32) throw new Error('INVALID_SOLANA_DESTINATION_PUBKEY');
  const bhBytes = base58Decode(String(recentBlockhashBase58 || '').trim());
  if (bhBytes.length !== 32) throw new Error('INVALID_SOLANA_RECENT_BLOCKHASH');
  const sysProgPub = Buffer.alloc(32, 0); // System Program = 11111111111111111111111111111111

  let fromPub;
  try {
    fromPub = ed25519PublicKeyFromSeed32(seedBuf);
    const sameSelfTransfer = fromPub.equals(toPub);
    // Account keys: [from (writable signer), to (writable), systemProgram (readonly)] or [from, systemProgram] if self
    const accountKeys = sameSelfTransfer ? [fromPub, sysProgPub] : [fromPub, toPub, sysProgPub];
    const header = Buffer.from([1, 0, 1]); // numRequiredSignatures=1, numReadonlySigned=0, numReadonlyUnsigned=1
    // SystemInstruction::Transfer = u32 LE(2) + u64 LE(lamports) = 12 bytes
    const ixData = Buffer.concat([uint32LEBuf(2), uint64LEBuf(amount)]);
    const ixAccounts = sameSelfTransfer ? Buffer.from([0, 0]) : Buffer.from([0, 1]);
    const progIdIdx = sameSelfTransfer ? 1 : 2;
    const compiledIx = Buffer.concat([
      Buffer.from([progIdIdx]),
      encodeSolanaCompactU16(ixAccounts.length),
      ixAccounts,
      encodeSolanaCompactU16(ixData.length),
      ixData,
    ]);
    const messageBytes = Buffer.concat([
      header,
      encodeSolanaCompactU16(accountKeys.length),
      ...accountKeys,
      bhBytes,
      encodeSolanaCompactU16(1), // 1 instruction
      compiledIx,
    ]);
    const sigRes = signSolanaMessageBytes({ seed32: seedBuf, messageBytes });
    if (!sigRes.verified) throw new Error('SOL_TRANSFER_ED25519_VERIFY_FAILED');
    const sigBytes = hexToBuf(sigRes.signatureHex);
    const fullTxBytes = Buffer.concat([
      encodeSolanaCompactU16(1), // 1 signature
      sigBytes,
      messageBytes,
    ]);
    return Object.freeze({
      schema: 'td613.hma.solana-signed-system-transfer/v1',
      from: sigRes.signer,
      to: String(toAddressBase58).trim(),
      lamports: amount.toString(),
      recent_blockhash: String(recentBlockhashBase58).trim(),
      signature_base58: sigRes.signatureBase58,
      message_hex: `0x${messageBytes.toString('hex')}`,
      signed_transaction_base64: fullTxBytes.toString('base64'),
      byte_length: fullTxBytes.length,
      ed25519_self_verified: sigRes.verified,
    });
  } finally {
    zeroizeBuffer(seedBuf);
    zeroizeBuffer(fromPub);
  }
}

// ---------------------------------------------------------------------------
// Published Cryptographic Vector Self-Test (BIP-86 Taproot, WIF, Solana ATA, EVM Tx, Vault)
// ---------------------------------------------------------------------------
export function verifyLiveOperatorCryptoVectors() {
  const checks = [];
  const assertEq = (id, actual, expected) => {
    const pass = actual === expected;
    checks.push(Object.freeze({ id, pass, actual, expected }));
    if (!pass) throw new Error(`LIVE_CRYPTO_VECTOR_FAILED:${id}:${actual}!=${expected}`);
  };

  // 1. Official BIP-86 Taproot Test Vector ("abandon ... about", empty pass, m/86'/0'/0'/0/0)
  const testSeed = mnemonicToSeedBuffer('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about', '');
  const tapNode = deriveBip32Path(testSeed, "m/86'/0'/0'/0/0");
  assertEq(
    'BIP86_TAPROOT_ABANDON_0',
    encodeBtcBech32mTaprootFromPriv32(tapNode.key, 'bc'),
    'bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr',
  );
  zeroizeBuffer(tapNode.key);
  zeroizeBuffer(tapNode.chainCode);

  // 2. Official Bitcoin WIF Vector (private key = 0x0000...0001)
  const keyOne = Buffer.alloc(32, 0);
  keyOne[31] = 1;
  const wifCompressed = encodeWifPrivateKey(keyOne, { compressed: true, testnet: false });
  const wifUncompressed = encodeWifPrivateKey(keyOne, { compressed: false, testnet: false });
  assertEq('BTC_WIF_KEY1_COMPRESSED', wifCompressed, 'KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn');
  assertEq('BTC_WIF_KEY1_UNCOMPRESSED', wifUncompressed, '5HpHagT65TZzG1PH3CSu63k8DbpvD8s5ip4nEB3kEsreAnchuDf');
  const parsedComp = parseWifPrivateKey(wifCompressed);
  assertEq('BTC_WIF_PARSE_ROUNDTRIP', parsedComp.privateKey32.equals(keyOne) && parsedComp.compressed === true, true);
  const key1Addrs = deriveAllPublicAddressesFromSecp256k1Key(parsedComp.privateKey32);
  assertEq('BTC_KEY1_P2PKH_COMPRESSED', key1Addrs.btc_p2pkh_compressed, '1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH');
  assertEq('BTC_KEY1_P2PKH_UNCOMPRESSED', key1Addrs.btc_p2pkh_uncompressed, '1EHNa6Q4Jz2uvNExL497mE43ikXhwF6kZm');
  assertEq('BTC_KEY1_P2WPKH', key1Addrs.btc_p2wpkh, 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4');
  const key1TestnetAddrs = deriveAllPublicAddressesFromSecp256k1Key(parsedComp.privateKey32, { testnet: true });
  assertEq('BTC_KEY1_TESTNET_P2WPKH', key1TestnetAddrs.btc_p2wpkh, 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx');
  assertEq('EVM_KEY1_EIP55', key1Addrs.evm_eip55, '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf');
  zeroizeBuffer(parsedComp.privateKey32);

  // 3. Solana ATA PDA Vector (known owner + USDC mint + $WIF mint + Ed25519 on-curve positive control)
  const solNode = deriveSlip0010Ed25519Path(testSeed, "m/44'/501'/0'/0'");
  const solPub32 = ed25519PublicKeyFromSeed32(solNode.key);
  assertEq('SOL_ED25519_REAL_PUBKEY_IS_ON_CURVE', isOnEd25519Curve(solPub32), true);
  const solOwner = encodeSolanaBase58(solPub32);
  const wifAta = deriveSolanaAtaAddress(solOwner, CANONICAL_SOLANA_MINTS.WIF);
  assertEq('SOL_ATA_WIF_VALID_OFFCURVE', isOnEd25519Curve(base58Decode(wifAta.address)), false);
  assertEq('SOL_ATA_WIF_NONEMPTY', wifAta.address.length >= 32 && wifAta.bump <= 255, true);
  const knownAta = deriveSolanaAtaAddress('vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg', CANONICAL_SOLANA_MINTS.USDC);
  assertEq('SOL_ATA_KNOWN_USDC_PDA', knownAta.address, '9jrTvdU2Am3UmgSAX8EKS9wwrSufkWRbZzEukDogqpQg');
  assertEq('SOL_ATA_KNOWN_OFFCURVE', isOnEd25519Curve(base58Decode(knownAta.address)), false);

  // Extended V3.4 Solana variants: Coinbase (depth-5) vs Phantom/Solflare standard vs Sollet legacy
  const solCbNode = deriveSlip0010Ed25519Path(testSeed, "m/44'/501'/0'/0'/0'");
  const solCbPub = ed25519PublicKeyFromSeed32(solCbNode.key);
  const solCbAddr = encodeSolanaBase58(solCbPub);
  const solLegNode = deriveSlip0010Ed25519Path(testSeed, "m/501'/0'/0'/0'");
  const solLegPub = ed25519PublicKeyFromSeed32(solLegNode.key);
  const solLegAddr = encodeSolanaBase58(solLegPub);
  assertEq('SOL_COINBASE_VS_PHANTOM_DISTINCT', solCbAddr !== solOwner && solLegAddr !== solOwner && solCbAddr !== solLegAddr, true);
  zeroizeBuffer(solCbNode.key);
  zeroizeBuffer(solCbNode.chainCode);
  zeroizeBuffer(solCbPub);
  zeroizeBuffer(solLegNode.key);
  zeroizeBuffer(solLegNode.chainCode);
  zeroizeBuffer(solLegPub);

  // 4. EVM EIP-1559 & Legacy EIP-155 Signing + ECDSA Recovery Self-Proof + ERC-20 ABI Calldata
  const approveData = encodeErc20Calldata('approve', {
    spender: '0x000000000000000000000000000000000000dead',
    amount: 0n,
  });
  assertEq('ERC20_APPROVE_ZERO_SELECTOR', approveData.startsWith('0x095ea7b3') && approveData.length === 138, true);
  const signedEip1559 = signEvmTransaction({
    privateKey32: keyOne,
    type: 2,
    chainId: 1,
    nonce: 0,
    maxPriorityFeePerGas: 1_000_000_000n,
    maxFeePerGas: 20_000_000_000n,
    gasLimit: 65_000n,
    to: '0x000000000000000000000000000000000000dead',
    value: 0n,
    data: approveData,
  });
  assertEq('EVM_EIP1559_PREFIX_02', signedEip1559.rawTransactionHex.startsWith('0x02') && signedEip1559.from === '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf', true);
  const msgSig = signEvmPersonalMessage({ privateKey32: keyOne, message: 'TD613-EVM-RECOVERY-CHECK' });
  const msgDigest = keccak256(Buffer.from(`\x19Ethereum Signed Message:\n${'TD613-EVM-RECOVERY-CHECK'.length}TD613-EVM-RECOVERY-CHECK`, 'utf8'));
  assertEq('EVM_ECRECOVER_EXACT_SIGNER', ecRecoverEvmAddress(msgDigest, msgSig.r, msgSig.s, msgSig.v - 27), '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf');
  const signedLegacy = signEvmTransaction({
    privateKey32: keyOne,
    type: 0,
    chainId: 1,
    nonce: 0,
    gasPrice: 20_000_000_000n,
    gasLimit: 21_000n,
    to: '0x000000000000000000000000000000000000dead',
    value: 1_000_000_000_000_000n,
  });
  assertEq('EVM_LEGACY_V_EIP155', signedLegacy.v === '37' || signedLegacy.v === '38', true);

  // 5. Solana Ed25519 signing self-verification
  const solSig = signSolanaMessageBytes({ seed32: solNode.key, messageBytes: Buffer.from('td613-synth-tx', 'utf8') });
  assertEq('SOL_ED25519_SIGN_VERIFY', solSig.verified, true);

  // 6. AES-256-GCM + scrypt Encrypted Local Vault roundtrip & wrong-password refusal
  const vault = encryptLocalVaultDocument({ note: 'synthetic-vault-test', words: 'abandon about' }, 'OperatorPass!613');
  const dec = decryptLocalVaultDocument(vault, 'OperatorPass!613');
  assertEq('VAULT_ROUNDTRIP', dec.note === 'synthetic-vault-test', true);
  let wrongPassThrew = false;
  try { decryptLocalVaultDocument(vault, 'WrongPassword99'); } catch { wrongPassThrew = true; }
  assertEq('VAULT_WRONG_PASSWORD_REJECTED', wrongPassThrew, true);

  // 7. V4.1 Extended Profile Coverage (17 profiles) & Official EIP-1014 CREATE2 Vector
  const c2InitHash = `0x${keccak256(Buffer.from([0x00])).toString('hex')}`;
  const c2Addr = computeCreate2Address(
    '0x0000000000000000000000000000000000000000',
    '0x0000000000000000000000000000000000000000000000000000000000000000',
    c2InitHash,
  );
  assertEq('EIP1014_CREATE2_OFFICIAL_VECTOR', c2Addr, '0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38');
  const v41Matrix = deriveFullPuzzleMatrix({
    mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
    profileIds: ['evm-bip44-standard', 'evm-bip44-change', 'evm-exodus-hardened-branch', 'btc-bip84-p2wpkh', 'btc-bip84-change', 'btc-bip86-p2tr', 'btc-bip86-change'],
    count: 1,
    extraIndices: [],
  });
  const byProf = new Map();
  for (const rec of v41Matrix.identifiers) {
    for (const p of rec.provenance_paths) byProf.set(p.profile_id, rec.address);
  }
  assertEq(
    'V41_NEW_CHANGE_AND_HARDENED_PROFILES_DISTINCT',
    byProf.get('evm-bip44-change') !== byProf.get('evm-bip44-standard')
      && byProf.get('evm-exodus-hardened-branch') !== byProf.get('evm-bip44-standard')
      && byProf.get('btc-bip84-change') !== byProf.get('btc-bip84-p2wpkh')
      && byProf.get('btc-bip86-change') !== byProf.get('btc-bip86-p2tr'),
    true,
  );

  zeroizeBuffer(testSeed);
  zeroizeBuffer(solNode.key);
  zeroizeBuffer(solNode.chainCode);
  zeroizeBuffer(solPub32);
  zeroizeBuffer(keyOne);

  return Object.freeze({
    schema: 'td613.hma.live-operator-crypto-vectors/v3',
    all_passed: checks.every((c) => c.pass),
    vector_count: checks.length,
    checks: Object.freeze(checks),
  });
}
