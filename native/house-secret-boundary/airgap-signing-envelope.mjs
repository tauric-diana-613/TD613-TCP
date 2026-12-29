/**
 * @fileoverview TD613 Chamber IX · Air-Gapped Amnesic QR (`UR 2.0`) / One-Way Serial
 * Enclave Signing Protocol (`SWR-29` · closes `PA-07` / Vulnerability #3 `Q45` sub-V8 OS gap).
 *
 * Strictly separates:
 *   1. Online host (`buildUnsignedOrderBAirgapEnvelope`): constructs deterministic,
 *      domain-separated, human-auditable Unsigned Order-B Payload Frames (`EIP-7702`
 *      Type-0x04 tuples, EVM rescue bundles, Bitcoin `BIP-174/370 PSBT`, Lightning)
 *      with ZERO private keys ever touching the online process heap.
 *   2. Offline air-gapped enclave (`signAirgapOrderBEnvelopeOffline`): verifies Cistern
 *      route transcript + `expected_pubkey_hex`, signs via BIP-340 Schnorr / domain-separated
 *      enclave digest inside air-gapped RAM, zeroizes secret buffer on exit (`Verified Exit`),
 *      and emits ONLY the signed return frame via chunked QR/serial.
 *   3. Explicitly declares `universal_physical_erasure_claimed: false` and names the
 *      `Node.js` V8 GC heap-copy custody boundary beneath `Buffer.fill(0)` (`Q45`).
 */

import crypto from 'node:crypto';
import { signBip340SchnorrDigest, verifyBip340SchnorrSignature } from './live-operator-crypto.mjs';

export const AIRGAP_SIGNING_ENVELOPE_SCHEMA = 'td613.airgap.order-b-signing-envelope/v1';

export const SUPPORTED_AIRGAP_PAYLOAD_KINDS = Object.freeze([
  'EIP7702_TYPE_0X04_AUTHORIZATION',
  'EVM_RESCUE_BUNDLE',
  'BTC_BIP174_370_PSBT',
  'LIGHTNING_CHANNEL_COMMITMENT',
]);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function canonicalStringify(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => (item === undefined ? 'null' : canonicalStringify(item))).join(',')}]`;
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function chunkIntoUr20QrFrames(serialized, chunkChars = 160) {
  const total = Math.max(1, Math.ceil(serialized.length / chunkChars));
  const frames = [];
  for (let i = 0; i < total; i += 1) {
    const body = serialized.slice(i * chunkChars, (i + 1) * chunkChars);
    frames.push(`ur:td613-orderb/${i + 1}-${total}/${body}`);
  }
  return frames;
}

export function reassembleUr20QrFrames(frames = []) {
  if (!Array.isArray(frames) || frames.length === 0) {
    throw new TypeError('UR 2.0 QR frames must be a non-empty array');
  }
  const seen = new Map();
  let declaredTotal = null;
  for (const frame of frames) {
    const m = /^ur:td613-orderb\/(\d+)-(\d+)\/(.*)$/s.exec(String(frame));
    if (!m) throw new Error('MALFORMED_UR20_QR_FRAME');
    const idx = Number(m[1]);
    const tot = Number(m[2]);
    if (!Number.isInteger(tot) || tot < 1 || !Number.isInteger(idx) || idx < 1 || idx > tot) {
      throw new Error('INVALID_UR20_FRAME_INDEX');
    }
    if (declaredTotal === null) declaredTotal = tot;
    if (tot !== declaredTotal) throw new Error('INCONSISTENT_UR20_FRAME_COUNT');
    if (seen.has(idx) && seen.get(idx) !== m[3]) {
      throw new Error('CONFLICTING_DUPLICATE_UR20_FRAME');
    }
    seen.set(idx, m[3]);
  }
  if (declaredTotal === null || seen.size !== declaredTotal) {
    throw new Error('INCOMPLETE_UR20_FRAME_SEQUENCE');
  }
  const parts = [];
  for (let i = 1; i <= declaredTotal; i += 1) {
    if (!seen.has(i)) throw new Error('INCOMPLETE_UR20_FRAME_SEQUENCE');
    parts.push(seen.get(i));
  }
  return parts.join('');
}

/**
 * Step 1 (Online Host — ZERO private keys ever present in process heap):
 * Builds a deterministic Unsigned Order-B Payload Frame + UR 2.0 QR frames + one-way serial JSON-CBOR frame.
 */
export function buildUnsignedOrderBAirgapEnvelope({
  payloadKind = 'EIP7702_TYPE_0X04_AUTHORIZATION',
  chainId = 'eip155:1',
  expectedPubkeyHex,
  cisternRouteTranscriptDigest,
  maxBlock = 0,
  deadline = 0,
  payload = {},
  chunkChars = 160,
} = {}) {
  if (!SUPPORTED_AIRGAP_PAYLOAD_KINDS.includes(payloadKind)) {
    throw new TypeError(`Unsupported payloadKind: ${payloadKind}`);
  }
  if (!expectedPubkeyHex || !/^[0-9a-fA-F]{64}$/.test(expectedPubkeyHex)) {
    throw new TypeError('expectedPubkeyHex must be a 32-byte x-only hex public key (64 hex chars)');
  }
  if (!cisternRouteTranscriptDigest || !/^[0-9a-fA-F]{64}$/.test(cisternRouteTranscriptDigest)) {
    throw new TypeError('cisternRouteTranscriptDigest must be a 64-hex SHA-256/Keccak256 digest');
  }
  if (Number(maxBlock) <= 0 && Number(deadline) <= 0) {
    throw new TypeError('Either maxBlock or deadline CAS freshness bound is required');
  }

  const unsignedCore = {
    schema: AIRGAP_SIGNING_ENVELOPE_SCHEMA,
    stage: 'UNSIGNED_ORDER_B_ENVELOPE',
    payload_kind: payloadKind,
    chain_id: String(chainId),
    expected_pubkey_hex: expectedPubkeyHex.toLowerCase(),
    cistern_route_transcript_digest: cisternRouteTranscriptDigest.toLowerCase(),
    max_block: Number(maxBlock),
    deadline: Number(deadline),
    payload,
  };
  const canonicalPayload = canonicalStringify(unsignedCore);
  const preimageDigestHex = sha256Hex(`TD613:AIRGAP:ORDER_B:v1:${canonicalPayload}`);

  const envelope = {
    ...unsignedCore,
    preimage_digest_hex: preimageDigestHex,
    online_heap_private_key_bytes: 0,
    signing_authority: false,
    broadcast_authority: false,
    universal_physical_erasure_claimed: false,
    custody_boundary_disclosure: 'Online Node.js V8 GC heap may retain transient JS string copies beneath Buffer.fill(0); private keys are therefore strictly segregated to an offline amnesic hardware/Tails enclave.',
  };

  const wireSerialized = canonicalStringify(envelope);
  const ur20QrFrames = chunkIntoUr20QrFrames(wireSerialized, chunkChars);
  const serialJsonCborFrameHex = Buffer.from(wireSerialized, 'utf8').toString('hex');

  return deepFreeze({
    envelope,
    ur20_qr_frames: ur20QrFrames,
    serial_oneway_frame_hex: serialJsonCborFrameHex,
    preimage_digest_hex: preimageDigestHex,
  });
}

/**
 * Step 2 (Offline Air-Gapped Amnesic Enclave):
 * Ingests chunked UR 2.0 QR frames (or serial hex), verifies preimage integrity + Cistern transcript +
 * expected_pubkey_hex, signs with BIP-340 Schnorr inside isolated RAM, explicitly zeroizes the
 * secret key buffer on exit (`Verified Exit`), and emits ONLY the signed return envelope.
 */
export function signAirgapOrderBEnvelopeOffline({
  ur20QrFrames = null,
  serialOnewayFrameHex = null,
  expectedCisternRouteTranscriptDigest,
  privateKeyBytes32 = null,
  privateKeyHex = null,
  operatorPhysicalConfirm = false,
  currentBlock = null,
  currentTimestamp = null,
  requireFreshnessWitness = false,
  chunkChars = 160,
} = {}) {
  if (operatorPhysicalConfirm !== true) {
    return deepFreeze({
      schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
      admitted: false,
      disposition: 'HOLD_AIRGAP_PHYSICAL_OPERATOR_CONFIRMATION_REQUIRED',
      universal_physical_erasure_claimed: false,
    });
  }
  if (!expectedCisternRouteTranscriptDigest || !/^[0-9a-fA-F]{64}$/.test(String(expectedCisternRouteTranscriptDigest))) {
    return deepFreeze({
      schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
      admitted: false,
      disposition: 'REJECT_MISSING_EXPECTED_CISTERN_TRANSCRIPT_DIGEST',
      universal_physical_erasure_claimed: false,
    });
  }
  const rawJson = Array.isArray(ur20QrFrames)
    ? reassembleUr20QrFrames(ur20QrFrames)
    : Buffer.from(String(serialOnewayFrameHex || ''), 'hex').toString('utf8');
  const parsed = JSON.parse(rawJson);

  const { preimage_digest_hex: claimedDigest, online_heap_private_key_bytes: _oh, signing_authority: _sa, broadcast_authority: _ba, universal_physical_erasure_claimed: _upe, custody_boundary_disclosure: _cbd, ...core } = parsed;
  const recomputedDigest = sha256Hex(`TD613:AIRGAP:ORDER_B:v1:${canonicalStringify(core)}`);
  if (recomputedDigest !== claimedDigest) {
    return deepFreeze({
      schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
      admitted: false,
      disposition: 'REJECT_PREIMAGE_DIGEST_TAMPERED',
      universal_physical_erasure_claimed: false,
    });
  }
  if (parsed.cistern_route_transcript_digest !== String(expectedCisternRouteTranscriptDigest).toLowerCase()) {
    return deepFreeze({
      schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
      admitted: false,
      disposition: 'REJECT_CISTERN_TRANSCRIPT_MISMATCH',
      universal_physical_erasure_claimed: false,
    });
  }
  if (Number(parsed.max_block) > 0) {
    if (currentBlock !== null && currentBlock !== undefined) {
      if (!Number.isFinite(Number(currentBlock)) || Number(currentBlock) <= 0) {
        return deepFreeze({
          schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
          admitted: false,
          disposition: 'HOLD_AIRGAP_CURRENT_BLOCK_WITNESS_REQUIRED',
          universal_physical_erasure_claimed: false,
        });
      }
      if (Number(currentBlock) > Number(parsed.max_block)) {
        return deepFreeze({
          schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
          admitted: false,
          disposition: 'REJECT_AIRGAP_CAS_MAX_BLOCK_EXPIRED',
          current_block: Number(currentBlock),
          max_block: Number(parsed.max_block),
          universal_physical_erasure_claimed: false,
        });
      }
    } else if (requireFreshnessWitness) {
      return deepFreeze({
        schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
        admitted: false,
        disposition: 'HOLD_AIRGAP_CURRENT_BLOCK_WITNESS_REQUIRED',
        universal_physical_erasure_claimed: false,
      });
    }
  }
  if (Number(parsed.deadline) > 0) {
    if (currentTimestamp !== null && currentTimestamp !== undefined) {
      if (!Number.isFinite(Number(currentTimestamp)) || Number(currentTimestamp) <= 0) {
        return deepFreeze({
          schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
          admitted: false,
          disposition: 'HOLD_AIRGAP_CURRENT_TIMESTAMP_WITNESS_REQUIRED',
          universal_physical_erasure_claimed: false,
        });
      }
      if (Number(currentTimestamp) > Number(parsed.deadline)) {
        return deepFreeze({
          schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
          admitted: false,
          disposition: 'REJECT_AIRGAP_CAS_DEADLINE_EXPIRED',
          current_timestamp: Number(currentTimestamp),
          deadline: Number(parsed.deadline),
          universal_physical_erasure_claimed: false,
        });
      }
    } else if (requireFreshnessWitness) {
      return deepFreeze({
        schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
        admitted: false,
        disposition: 'HOLD_AIRGAP_CURRENT_TIMESTAMP_WITNESS_REQUIRED',
        universal_physical_erasure_claimed: false,
      });
    }
  }

  // ADJ-13: Prefer mutable Uint8Array/Buffer `privateKeyBytes32` (zeroized directly in finally)
  // over un-zeroizable V8 String `privateKeyHex` (retained only as deprecated compatibility fallback).
  const keyInputMode = (privateKeyBytes32 instanceof Uint8Array || Buffer.isBuffer(privateKeyBytes32))
    ? 'MUTABLE_BUFFER_PRIMARY'
    : 'DEPRECATED_HEX_STRING_FALLBACK';
  const keyBuf = keyInputMode === 'MUTABLE_BUFFER_PRIMARY'
    ? Buffer.from(privateKeyBytes32.buffer, privateKeyBytes32.byteOffset, privateKeyBytes32.byteLength)
    : Buffer.from(String(privateKeyHex || ''), 'hex');
  const msgBuf = Buffer.from(recomputedDigest, 'hex');
  let signed;
  let verifiedExitZeroized = false;
  try {
    if (keyBuf.length !== 32) throw new TypeError('Private key must be 32 bytes (privateKeyBytes32 Uint8Array/Buffer or 64-hex fallback)');
    signed = signBip340SchnorrDigest({
      privateKey32: keyBuf,
      message32: msgBuf,
      applyTaprootKeyPathTweak: false,
    });
    if (signed.xOnlyPubKeyHex.toLowerCase() !== parsed.expected_pubkey_hex.toLowerCase()) {
      return deepFreeze({
        schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
        admitted: false,
        disposition: 'REJECT_EXPECTED_PUBKEY_HEX_MISMATCH',
        observed_pubkey_hex: signed.xOnlyPubKeyHex,
        expected_pubkey_hex: parsed.expected_pubkey_hex,
        universal_physical_erasure_claimed: false,
      });
    }
  } finally {
    keyBuf.fill(0);
    if (privateKeyBytes32 instanceof Uint8Array || Buffer.isBuffer(privateKeyBytes32)) {
      privateKeyBytes32.fill(0);
    }
    verifiedExitZeroized = keyBuf.every((b) => b === 0)
      && (!(privateKeyBytes32 instanceof Uint8Array) || privateKeyBytes32.every((b) => b === 0));
  }

  const signedReturn = {
    schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:signed-return`,
    stage: 'SIGNED_ORDER_B_RETURN_ENVELOPE',
    payload_kind: parsed.payload_kind,
    chain_id: parsed.chain_id,
    preimage_digest_hex: recomputedDigest,
    cistern_route_transcript_digest: parsed.cistern_route_transcript_digest,
    signer_pubkey_x_only_hex: signed.xOnlyPubKeyHex,
    bip340_signature_hex: signed.schnorrSignature64Hex,
    key_input_mode: keyInputMode,
    enclave_verified_exit_zeroized: verifiedExitZeroized,
    universal_physical_erasure_claimed: false,
    v8_gc_heap_boundary_disclosed: 'Node.js V8 GC heap copies beneath Buffer.fill(0) cannot guarantee physical DRAM zeroization without dedicated hardware/amnesic OS reboot.',
    broadcast_authority: false,
  };
  const serializedReturn = canonicalStringify(signedReturn);

  return deepFreeze({
    admitted: true,
    disposition: 'AIRGAP_SIGNED_RETURN_READY',
    signed_return: signedReturn,
    return_ur20_qr_frames: chunkIntoUr20QrFrames(serializedReturn, chunkChars),
    universal_physical_erasure_claimed: false,
  });
}

/**
 * Step 3 (Online Host Verification — still ZERO private keys on online OS):
 */
export function verifySignedAirgapOrderBReturn({
  unsignedEnvelope,
  returnUr20QrFrames,
} = {}) {
  const raw = reassembleUr20QrFrames(returnUr20QrFrames);
  const ret = JSON.parse(raw);
  const digestMatches = ret.preimage_digest_hex === unsignedEnvelope.preimage_digest_hex;
  const pubkeyMatches = ret.signer_pubkey_x_only_hex.toLowerCase() === unsignedEnvelope.expected_pubkey_hex.toLowerCase();
  const cisternMatches = ret.cistern_route_transcript_digest === unsignedEnvelope.cistern_route_transcript_digest;
  const sigValid = verifyBip340SchnorrSignature({
    xOnlyPubKey32: Buffer.from(ret.signer_pubkey_x_only_hex, 'hex'),
    message32: Buffer.from(ret.preimage_digest_hex, 'hex'),
    signature64: Buffer.from(ret.bip340_signature_hex, 'hex'),
  });
  const ok = Boolean(digestMatches && pubkeyMatches && cisternMatches && sigValid);

  return deepFreeze({
    schema: `${AIRGAP_SIGNING_ENVELOPE_SCHEMA}:online-verification`,
    verified: ok,
    disposition: ok ? 'SIGNED_ORDER_B_ENVELOPE_VERIFIED_AWAITING_OPERATOR_BROADCAST' : 'REJECT_SIGNED_RETURN_VERIFICATION_FAILED',
    digest_matches: digestMatches,
    pubkey_matches: pubkeyMatches,
    cistern_transcript_matches: cisternMatches,
    bip340_signature_valid: sigValid,
    online_heap_private_key_bytes: 0,
    universal_physical_erasure_claimed: false,
    broadcast_authority: false,
    human_closure_required: true,
  });
}
