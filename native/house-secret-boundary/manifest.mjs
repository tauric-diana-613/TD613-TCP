// TD613 · The House of Many Addresses — Verifiable Release Manifest Builder & Verifier
// Establishes byte identity of the native secret boundary artifacts relative to a
// declared trust source (repository-committed release-manifest.json with Ed25519 signature
// or explicit operator trust anchor). Never substitutes byte identity for OS trust.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOUNDARY_VERSION } from './daemon.mjs';
import { BIP39_ENGLISH_WORDLIST_SHA256 } from './bip39-english-wordlist.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const MANIFEST_SCHEMA = 'td613.hma.native-boundary-manifest/v1';

export const BOUNDARY_ARTIFACT_FILES = Object.freeze([
  'airgap-signing-envelope.mjs',
  'bip39-english-wordlist.mjs',
  'crypto-profiles.mjs',
  'daemon.mjs',
  'launcher.mjs',
  'live-chain-analyzer.mjs',
  'live-operator-crypto.mjs',
  'local-host-template.py',
  'manifest.mjs',
  'operator-localhost-bridge.mjs',
]);

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function canonicalManifestPayload(manifestObj) {
  const copy = {
    schema: manifestObj.schema,
    boundary_version: manifestObj.boundary_version,
    wordlist_sha256: manifestObj.wordlist_sha256,
    trust_source: manifestObj.trust_source,
    node_engine_requirement: manifestObj.node_engine_requirement,
    external_npm_dependencies: manifestObj.external_npm_dependencies,
    files: manifestObj.files,
  };
  return JSON.stringify(copy);
}

export function buildReleaseManifest({
  boundaryDir = __dirname,
  trustSource = 'TD613-TCP repository committed manifest (verify git commit SHA before private operator execution)',
  signingPrivateKeyPem = null,
} = {}) {
  const files = BOUNDARY_ARTIFACT_FILES.map((rel) => {
    const abs = path.join(boundaryDir, rel);
    const stat = fs.statSync(abs);
    return Object.freeze({
      file: rel,
      bytes: stat.size,
      sha256: sha256File(abs),
    });
  });

  const base = {
    schema: MANIFEST_SCHEMA,
    boundary_version: BOUNDARY_VERSION,
    wordlist_sha256: BIP39_ENGLISH_WORDLIST_SHA256,
    trust_source: trustSource,
    node_engine_requirement: '>=20.0.0 (OpenSSL secp256k1 + ed25519 + sha256/512/ripemd160)',
    external_npm_dependencies: [],
    files,
  };

  const payloadStr = canonicalManifestPayload(base);
  const manifestDigest = crypto.createHash('sha256').update(payloadStr, 'utf8').digest('hex');

  let signatureBlock = {
    algorithm: 'SHA256_COMMIT_BOUND_MANIFEST',
    detached_ed25519_signature_b64: null,
    public_key_spki_pem: null,
    note: 'Byte identity holds relative to the committed TD613-TCP git commit SHA or an operator-supplied Ed25519 key.',
  };

  if (signingPrivateKeyPem) {
    const privKey = crypto.createPrivateKey(signingPrivateKeyPem);
    const pubKey = crypto.createPublicKey(privKey);
    const sig = crypto.sign(null, Buffer.from(payloadStr, 'utf8'), privKey);
    signatureBlock = {
      algorithm: 'Ed25519',
      detached_ed25519_signature_b64: sig.toString('base64'),
      public_key_spki_pem: pubKey.export({ type: 'spki', format: 'pem' }).toString(),
      note: 'Ed25519 signature verified over canonical manifest payload; trust anchors on operator public key.',
    };
  }

  return Object.freeze({
    ...base,
    manifest_sha256: manifestDigest,
    attestation: Object.freeze(signatureBlock),
  });
}

export function verifyReleaseManifest({
  boundaryDir = __dirname,
  manifestPath = path.join(boundaryDir, 'release-manifest.json'),
  trustedPublicKeyPem = null,
} = {}) {
  if (!fs.existsSync(manifestPath)) {
    return Object.freeze({
      verified: false,
      status: 'MANIFEST_MISSING',
      mismatches: Object.freeze(['release-manifest.json']),
    });
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return Object.freeze({
      verified: false,
      status: 'MANIFEST_MALFORMED',
      mismatches: Object.freeze(['release-manifest.json']),
    });
  }

  if (manifest.schema !== MANIFEST_SCHEMA) {
    return Object.freeze({
      verified: false,
      status: 'MANIFEST_SCHEMA_MISMATCH',
      mismatches: Object.freeze(['schema']),
    });
  }

  const payloadStr = canonicalManifestPayload(manifest);
  const expectedDigest = crypto.createHash('sha256').update(payloadStr, 'utf8').digest('hex');
  if (expectedDigest !== manifest.manifest_sha256) {
    return Object.freeze({
      verified: false,
      status: 'MANIFEST_SELF_DIGEST_MISMATCH',
      mismatches: Object.freeze(['manifest_sha256']),
    });
  }

  if (trustedPublicKeyPem) {
    const sigB64 = manifest?.attestation?.detached_ed25519_signature_b64;
    if (typeof sigB64 !== 'string' || !sigB64) {
      return Object.freeze({
        verified: false,
        status: 'MANIFEST_SIGNATURE_MISSING',
        mismatches: Object.freeze(['attestation.detached_ed25519_signature_b64']),
      });
    }
    const pubKey = crypto.createPublicKey(trustedPublicKeyPem);
    const sigOk = crypto.verify(null, Buffer.from(payloadStr, 'utf8'), pubKey, Buffer.from(sigB64, 'base64'));
    if (!sigOk) {
      return Object.freeze({
        verified: false,
        status: 'MANIFEST_SIGNATURE_INVALID',
        mismatches: Object.freeze(['attestation.signature']),
      });
    }
  }

  const mismatches = [];
  if (!Array.isArray(manifest.external_npm_dependencies) || manifest.external_npm_dependencies.length !== 0) {
    mismatches.push('external_npm_dependencies_forbidden');
  }
  if (manifest.wordlist_sha256 !== BIP39_ENGLISH_WORDLIST_SHA256) {
    mismatches.push('wordlist_sha256_mismatch');
  }
  if (manifest.boundary_version !== BOUNDARY_VERSION) {
    mismatches.push('boundary_version_mismatch');
  }
  const declaredFiles = Array.isArray(manifest.files) ? manifest.files : [];
  if (declaredFiles.length !== BOUNDARY_ARTIFACT_FILES.length) {
    mismatches.push('file_count_mismatch');
  }

  const seenFiles = new Set();
  for (const entry of declaredFiles) {
    const fileRel = String(entry?.file || '');
    if (!BOUNDARY_ARTIFACT_FILES.includes(fileRel)) {
      mismatches.push(`undeclared_or_unsafe_file:${fileRel}`);
      continue;
    }
    if (seenFiles.has(fileRel)) {
      mismatches.push(`duplicate_file:${fileRel}`);
      continue;
    }
    seenFiles.add(fileRel);
    const abs = path.join(boundaryDir, fileRel);
    let st;
    try {
      st = fs.lstatSync(abs);
    } catch {
      mismatches.push(`missing:${fileRel}`);
      continue;
    }
    if (!st.isFile() || st.isSymbolicLink()) {
      mismatches.push(`unsafe_or_non_file:${fileRel}`);
      continue;
    }
    const actualSha = sha256File(abs);
    const actualBytes = st.size;
    if (actualSha !== entry.sha256 || actualBytes !== entry.bytes) {
      mismatches.push(`digest_mismatch:${fileRel}`);
    }
  }
  for (const expectedRel of BOUNDARY_ARTIFACT_FILES) {
    if (!seenFiles.has(expectedRel)) {
      mismatches.push(`omitted_file:${expectedRel}`);
    }
  }

  if (mismatches.length > 0) {
    return Object.freeze({
      verified: false,
      status: 'ARTIFACT_DIGEST_MISMATCH',
      mismatches: Object.freeze(mismatches),
    });
  }

  return Object.freeze({
    verified: true,
    status: 'MANIFEST_AND_ARTIFACTS_VERIFIED',
    manifest_sha256: manifest.manifest_sha256,
    trust_source: manifest.trust_source,
    verified_file_count: declaredFiles.length,
    mismatches: Object.freeze([]),
  });
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]).toLowerCase() === fs.realpathSync(fileURLToPath(import.meta.url)).toLowerCase();
  } catch {
    return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
  }
})();
if (isMain) {
  const mode = process.argv[2] || '--verify';
  const manifestPath = path.join(__dirname, 'release-manifest.json');
  if (mode === '--write') {
    const manifest = buildReleaseManifest({ boundaryDir: __dirname });
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    console.log(`Wrote verified native boundary manifest -> ${manifestPath} (${manifest.files.length} files, sha256=${manifest.manifest_sha256})`);
  } else {
    const res = verifyReleaseManifest({ boundaryDir: __dirname, manifestPath });
    console.log(JSON.stringify(res, null, 2));
    if (!res.verified) process.exit(1);
  }
}
