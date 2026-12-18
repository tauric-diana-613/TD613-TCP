// Runtime Archival Identity Verification for Frozen 9d88e3c4 Materials & Provenance (R07.2).
// Explicitly separates retrieval, runtime hash computation availability, digest comparison,
// and suppression of unverified / mismatched payloads and download handles.

export const FROZEN_V21_SOURCE_COMMIT = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';

export const FROZEN_V21_PARTICIPANT_MATERIAL_DIGESTS = Object.freeze({
  'SALON_PARTICIPANT_SOP_V2_1.md': Object.freeze({
    repoPath: 'app/wild-field/recon-salon/materials/SALON_PARTICIPANT_SOP_V2_1.md',
    bytes: 8236,
    sha256: '6847ffd78ae85bc4599a54191fc580a4b00a7b028e116562ad732caeef78e3c0',
  }),
  'EVIDENCE_CAPSULE_V2_1.md': Object.freeze({
    repoPath: 'app/wild-field/recon-salon/materials/EVIDENCE_CAPSULE_V2_1.md',
    bytes: 20474,
    sha256: '0c911c2571c4f8b97b6f8e4ce1b1083dd66ec78ed63ad6d2290d9ce5613ec2d7',
  }),
  'ADR_REGISTER_V2_1.md': Object.freeze({
    repoPath: 'app/wild-field/recon-salon/materials/ADR_REGISTER_V2_1.md',
    bytes: 9837,
    sha256: '95daca9ef858f8b611a8d47380110ddfa32cad26c57b0560190a11c89e928cdf',
  }),
  'RECONCILED_DEFECT_REGISTER_V2_1.json': Object.freeze({
    repoPath: 'app/wild-field/recon-salon/materials/RECONCILED_DEFECT_REGISTER_V2_1.json',
    bytes: 13152,
    sha256: '3167f59519363f2304c4419ae57070b70180c985ec95679eb8787a9f15d90a47',
  }),
});

export const FROZEN_V21_APPARATUS_DIGESTS = Object.freeze({
  'app/engine/reconstruction-lab/finite-worlds.js': Object.freeze({
    bytes: 31560,
    sha256: 'b1b15caea661f66b17c728ed7a4a6262368195a38ea9f54a52b6062f2610e313',
  }),
  'app/engine/reconstruction-lab/forensic-statistics.js': Object.freeze({
    bytes: 19897,
    sha256: 'a591217a6c6355404e5aa2ed32f35edeba43b40b4974e6d2461da27e1f2838a9',
  }),
  'app/engine/reconstruction-lab/hush-perturbation-bench.js': Object.freeze({
    bytes: 49642,
    sha256: 'f3808b68824772d9f0c2c978baa2effafe9126a649a2c57e27daa5f254237375',
  }),
  'app/engine/reconstruction-lab/index.js': Object.freeze({
    bytes: 696,
    sha256: '943000eebdc11c5150c7d02c56126aa5bbf6004f3915afed2b5010dc99e411cc',
  }),
  'app/engine/reconstruction-lab/information-geometry.js': Object.freeze({
    bytes: 17907,
    sha256: '3322f15b5da92ad570ec6acae8301941d72bcb20cd250651483de4d262b60444',
  }),
  'app/engine/reconstruction-lab/inquiry-reserve.js': Object.freeze({
    bytes: 20033,
    sha256: '13151e6b83f8205974e3f47084ddd4334f687941cf5a3da6ec6352e08b299c1c',
  }),
  'app/engine/reconstruction-lab/intelligence-and-hypotheses.js': Object.freeze({
    bytes: 34831,
    sha256: '311f6f81e6e34031d7a5f99dd26487bbf872101b166d8ebbf4125e65e2d48791',
  }),
  'app/engine/reconstruction-lab/open-candidate-reconstructor.js': Object.freeze({
    bytes: 54957,
    sha256: 'c12a21a1e75a69e4b7309f58c3b94ff79faea7c20fd58f88ad05c2ecc1863666',
  }),
  'app/engine/reconstruction-lab/philology-dag.js': Object.freeze({
    bytes: 20344,
    sha256: 'bb1706acb4e88867dac68b970818a6c90fc71a381b98cfae0f8f5114aaef0642',
  }),
  'app/engine/reconstruction-lab/philology-raw-relational.js': Object.freeze({
    bytes: 23147,
    sha256: 'b9d9474394991ba21936ae641b173c8f2207648fd8640f863249ba8b34467a63',
  }),
  'app/engine/reconstruction-lab/qualification-suite-v21.js': Object.freeze({
    bytes: 32507,
    sha256: '9e04f99cf58991c8a03db51da2aa8c90dcfbfeeaa31f8cea8ab488439062c673',
  }),
  'app/engine/reconstruction-lab/qualification-suite.js': Object.freeze({
    bytes: 35591,
    sha256: '0eb5243135f412a7df6ef274383ccffebf7c27a21aa29ec6caae306517fcbd42',
  }),
  'app/engine/reconstruction-lab/reconstruction-engine.js': Object.freeze({
    bytes: 69273,
    sha256: '3be4b4d826227529247fcffe2049f73fc25cd5f8fd1443351a3edbe1dfc1f0c4',
  }),
  'app/engine/reconstruction-lab/salon-packets.js': Object.freeze({
    bytes: 44858,
    sha256: 'ae199499db9034153e87f3b404582e7a5b12533b3eb1974f5cf4ccc5132d99f0',
  }),
  'app/engine/reconstruction-lab/types-and-custody.js': Object.freeze({
    bytes: 45907,
    sha256: '77a9c530c9c750a52065c4a32887ea8b46bf8d71b7ace0ef55f2f078e28e7ed6',
  }),
  'app/wild-field/reconstruction-lab/lab-ui.js': Object.freeze({
    bytes: 28249,
    sha256: 'b3dd350be34c5e0be8e5c7c5cdf85f7df811e9eb6638aff854f129162d69f292',
  }),
});

export const VERIFICATION_STATES = Object.freeze({
  VERIFIED_FROZEN_BYTE_IDENTITY: 'VERIFIED_FROZEN_BYTE_IDENTITY',
  HELD_VERIFICATION_UNAVAILABLE: 'HELD_VERIFICATION_UNAVAILABLE',
  DIGEST_MISMATCH_HELD: 'DIGEST_MISMATCH_HELD',
  RETRIEVAL_UNAVAILABLE: 'RETRIEVAL_UNAVAILABLE',
});

async function defaultRuntimeDigestHex(bytes) {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto?.subtle?.digest) {
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return null;
}

/**
 * Verifies retrieved or embedded frozen material bytes against the pinned V2.1 9d88e3c4 digest
 * (and optional embedded declared digest). Missing verification capability returns
 * HELD_VERIFICATION_UNAVAILABLE (byteIdentityVerified=false, downloadPermitted=false).
 * Digest/byte mismatches return DIGEST_MISMATCH_HELD and suppress rendering + downloads.
 */
export async function verifyFrozenMaterialBytes({
  name,
  bytes,
  source = 'UNKNOWN',
  embeddedDeclaredSha256 = null,
  digestFn = defaultRuntimeDigestHex,
} = {}) {
  const pinned = FROZEN_V21_PARTICIPANT_MATERIAL_DIGESTS[name] || null;
  if (!pinned) {
    return {
      schema: 'td613.recon-salon.material-verification/v1',
      name: String(name || ''),
      source,
      retrieved: Boolean(bytes),
      verificationStatus: VERIFICATION_STATES.RETRIEVAL_UNAVAILABLE,
      byteIdentityVerified: false,
      digestComputed: false,
      digestMatched: false,
      downloadPermitted: false,
      renderSuppressed: true,
      bytes: bytes ? bytes.length : 0,
      expectedFrozenSha256: null,
      computedSha256: null,
      suppressedReason: 'UNRECOGNIZED_MATERIAL_KEY',
    };
  }

  if (!bytes || !(bytes instanceof Uint8Array)) {
    return {
      schema: 'td613.recon-salon.material-verification/v1',
      name,
      source,
      retrieved: false,
      verificationStatus: VERIFICATION_STATES.RETRIEVAL_UNAVAILABLE,
      byteIdentityVerified: false,
      digestComputed: false,
      digestMatched: false,
      downloadPermitted: false,
      renderSuppressed: true,
      bytes: 0,
      expectedFrozenSha256: pinned.sha256,
      computedSha256: null,
      suppressedReason: 'BYTES_UNAVAILABLE',
    };
  }

  let computedSha = null;
  if (typeof digestFn === 'function') {
    try {
      computedSha = await digestFn(bytes);
    } catch {
      computedSha = null;
    }
  }

  if (!computedSha || typeof computedSha !== 'string' || !/^[0-9a-f]{64}$/i.test(computedSha)) {
    return {
      schema: 'td613.recon-salon.material-verification/v1',
      name,
      source,
      retrieved: true,
      verificationStatus: VERIFICATION_STATES.HELD_VERIFICATION_UNAVAILABLE,
      byteIdentityVerified: false,
      digestComputed: false,
      digestMatched: false,
      downloadPermitted: false,
      renderSuppressed: true,
      bytes: bytes.length,
      expectedFrozenSha256: pinned.sha256,
      computedSha256: null,
      suppressedReason: 'RUNTIME_SHA256_CAPABILITY_UNAVAILABLE',
    };
  }

  const normComputed = computedSha.toLowerCase();
  const pinnedMatch = normComputed === pinned.sha256 && bytes.length === pinned.bytes;
  const embeddedMatch = embeddedDeclaredSha256 ? normComputed === String(embeddedDeclaredSha256).toLowerCase() : true;
  const digestMatched = pinnedMatch && embeddedMatch;

  if (!digestMatched) {
    return {
      schema: 'td613.recon-salon.material-verification/v1',
      name,
      source,
      retrieved: true,
      verificationStatus: VERIFICATION_STATES.DIGEST_MISMATCH_HELD,
      byteIdentityVerified: false,
      digestComputed: true,
      digestMatched: false,
      downloadPermitted: false,
      renderSuppressed: true,
      bytes: bytes.length,
      expectedFrozenSha256: pinned.sha256,
      computedSha256: normComputed,
      suppressedReason: pinnedMatch ? 'EMBEDDED_HEADER_DIGEST_MISMATCH' : 'FROZEN_V21_DIGEST_OR_LENGTH_MISMATCH',
    };
  }

  return {
    schema: 'td613.recon-salon.material-verification/v1',
    name,
    source,
    retrieved: true,
    verificationStatus: VERIFICATION_STATES.VERIFIED_FROZEN_BYTE_IDENTITY,
    byteIdentityVerified: true,
    digestComputed: true,
    digestMatched: true,
    downloadPermitted: true,
    renderSuppressed: false,
    bytes: bytes.length,
    expectedFrozenSha256: pinned.sha256,
    computedSha256: normComputed,
    suppressedReason: null,
  };
}

/**
 * Verifies preview-provenance.json bytes at runtime (optional exact container digest
 * plus strict verification that every one of the 20 pinned 9d88e3c4 frozen apparatus and
 * participant material records matches pinned commit digests and counts).
 */
export async function verifyProvenanceArchiveBytes({
  bytes = null,
  parsedJson = null,
  source = 'UNKNOWN',
  expectedProvenanceSha256 = null,
  digestFn = defaultRuntimeDigestHex,
} = {}) {
  if (!bytes || !(bytes instanceof Uint8Array)) {
    return {
      schema: 'td613.recon-salon.provenance-verification/v1',
      source,
      retrieved: false,
      verificationStatus: VERIFICATION_STATES.RETRIEVAL_UNAVAILABLE,
      verified: false,
      digestComputed: false,
      renderSuppressed: true,
      computedSha256: null,
      expectedSha256: expectedProvenanceSha256,
      frozenRecordCountVerified: 0,
      mismatchedRecords: [],
      suppressedReason: 'PROVENANCE_BYTES_UNAVAILABLE',
    };
  }

  let computedSha = null;
  if (typeof digestFn === 'function') {
    try {
      computedSha = await digestFn(bytes);
    } catch {
      computedSha = null;
    }
  }

  if (!computedSha || typeof computedSha !== 'string' || !/^[0-9a-f]{64}$/i.test(computedSha)) {
    return {
      schema: 'td613.recon-salon.provenance-verification/v1',
      source,
      retrieved: true,
      verificationStatus: VERIFICATION_STATES.HELD_VERIFICATION_UNAVAILABLE,
      verified: false,
      digestComputed: false,
      renderSuppressed: true,
      computedSha256: null,
      expectedSha256: expectedProvenanceSha256,
      frozenRecordCountVerified: 0,
      mismatchedRecords: [],
      suppressedReason: 'RUNTIME_SHA256_CAPABILITY_UNAVAILABLE',
    };
  }

  const normComputed = computedSha.toLowerCase();
  if (expectedProvenanceSha256 && normComputed !== String(expectedProvenanceSha256).toLowerCase()) {
    return {
      schema: 'td613.recon-salon.provenance-verification/v1',
      source,
      retrieved: true,
      verificationStatus: VERIFICATION_STATES.DIGEST_MISMATCH_HELD,
      verified: false,
      digestComputed: true,
      renderSuppressed: true,
      computedSha256: normComputed,
      expectedSha256: String(expectedProvenanceSha256).toLowerCase(),
      frozenRecordCountVerified: 0,
      mismatchedRecords: ['preview-provenance.json'],
      suppressedReason: 'PROVENANCE_CONTAINER_DIGEST_MISMATCH',
    };
  }

  let prov = parsedJson;
  if (!prov) {
    try {
      prov = JSON.parse(new TextDecoder('utf-8').decode(bytes));
    } catch {
      return {
        schema: 'td613.recon-salon.provenance-verification/v1',
        source,
        retrieved: true,
        verificationStatus: VERIFICATION_STATES.DIGEST_MISMATCH_HELD,
        verified: false,
        digestComputed: true,
        renderSuppressed: true,
        computedSha256: normComputed,
        expectedSha256: expectedProvenanceSha256,
        frozenRecordCountVerified: 0,
        mismatchedRecords: ['preview-provenance.json'],
        suppressedReason: 'MALFORMED_PROVENANCE_JSON',
      };
    }
  }

  const byRepoPath = new Map((prov?.files || []).map((f) => [f.repo_path, f]));
  const mismatchedRecords = [];
  let verifiedCount = 0;

  if (prov?.frozen_source_commit !== FROZEN_V21_SOURCE_COMMIT) {
    mismatchedRecords.push('frozen_source_commit');
  }
  if (Number(prov?.counts?.frozen_files) !== 20) {
    mismatchedRecords.push('counts.frozen_files');
  }

  for (const [repoPath, expected] of Object.entries(FROZEN_V21_APPARATUS_DIGESTS)) {
    const rec = byRepoPath.get(repoPath);
    if (!rec || rec.sha256 !== expected.sha256 || Number(rec.bytes) !== expected.bytes) {
      mismatchedRecords.push(repoPath);
    } else {
      verifiedCount += 1;
    }
  }
  for (const expected of Object.values(FROZEN_V21_PARTICIPANT_MATERIAL_DIGESTS)) {
    const rec = byRepoPath.get(expected.repoPath);
    if (!rec || rec.sha256 !== expected.sha256 || Number(rec.bytes) !== expected.bytes) {
      mismatchedRecords.push(expected.repoPath);
    } else {
      verifiedCount += 1;
    }
  }

  const verified = mismatchedRecords.length === 0 && verifiedCount === 20;
  return {
    schema: 'td613.recon-salon.provenance-verification/v1',
    source,
    retrieved: true,
    verificationStatus: verified
      ? VERIFICATION_STATES.VERIFIED_FROZEN_BYTE_IDENTITY
      : VERIFICATION_STATES.DIGEST_MISMATCH_HELD,
    verified,
    digestComputed: true,
    renderSuppressed: !verified,
    computedSha256: normComputed,
    expectedSha256: expectedProvenanceSha256,
    frozenRecordCountVerified: verifiedCount,
    mismatchedRecords,
    suppressedReason: verified ? null : 'FROZEN_PROVENANCE_RECORD_MISMATCH',
  };
}
