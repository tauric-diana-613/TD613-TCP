/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Module 8: Reciprocal Reconstruction Salon & Portable Collaborative Packets
 *
 * V2.1 Restitution (DEF-04, DEF-05, DEF-06, DEF-10):
 *  - Exact 7-state lifecycle:
 *      DRAFT -> COMMITTED -> ADMITTED -> RECONSTRUCTION_COMMITTED -> REVEALED -> SCORED -> ARCHIVED
 *    plus explicit terminal INVALIDATED and WITHDRAWN states.
 *  - Separates developmental demonstrations (`DEMO_SYNTHETIC_WALKTHROUGH`) permanently
 *    from externally authored blind challenges (`FRESH_COLLABORATOR`).
 *  - Preserves BOTH `custodianOpeningSecret` AND `parametersOpeningSecret` inside a
 *    custodian-local confidential vault envelope (fixing DEF-05) separated from portable
 *    observation packets (`extractPortableObservationPacket`).
 *  - Supports two-phase multi-operator submissions (`commitSalonSubmissionDigest` ->
 *    `discloseSalonSubmission`) so peer submissions stay concealed until all digests lock.
 *  - Supports pure-WebCrypto ECDSA P-256 authenticated participant signatures and explicit
 *    external witness anchors; internal hashes/states alone NEVER establish external
 *    chronology or participant identity.
 *  - Enforces fail-closed structural & lifecycle integrity on `importSalonPacketJson`,
 *    `transitionSalonTerminal`, and `auditSalonBlindEligibility` (fixing DEF-04), plus
 *    full asynchronous cryptographic verification via `verifySalonPacketIntegrity()`.
 */

import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECONSTRUCTION_TARGETS,
  WESTERN_HORIZON_CONSTITUTION,
  TRUST_BOUNDARY_ASSESSMENT,
  canonicalizeLabJson,
  createSaltedCommitment,
  verifySaltedCommitment,
  signCanonicalPayload,
  verifyCanonicalSignature,
  deepFreeze,
  sha256Hex,
} from './types-and-custody.js';

export const SALON_PACKET_SCHEMA = `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.salon-packet/v1`;

export const SALON_LIFECYCLE_STATES = Object.freeze({
  DRAFT: 'DRAFT',
  COMMITTED: 'COMMITTED',
  ADMITTED: 'ADMITTED',
  RECONSTRUCTION_COMMITTED: 'RECONSTRUCTION_COMMITTED',
  REVEALED: 'REVEALED',
  SCORED: 'SCORED',
  ARCHIVED: 'ARCHIVED',
  INVALIDATED: 'INVALIDATED',
  WITHDRAWN: 'WITHDRAWN',
});

export const EXPERIMENTAL_ESTATES = Object.freeze({
  PUBLIC_DEV_FIXTURE: 'PUBLIC_DEV_FIXTURE',
  DEMO_SYNTHETIC_WALKTHROUGH: 'DEMO_SYNTHETIC_WALKTHROUGH',
  CALIBRATION: 'CALIBRATION',
  SEALED_QUALIFICATION: 'SEALED_QUALIFICATION',
  FRESH_COLLABORATOR: 'FRESH_COLLABORATOR',
  DEV_INHERITANCE_POST_REVEAL: 'DEV_INHERITANCE_POST_REVEAL',
});

const ALLOWED_TRANSITIONS = Object.freeze({
  DRAFT: ['COMMITTED', 'WITHDRAWN', 'INVALIDATED'],
  COMMITTED: ['ADMITTED', 'WITHDRAWN', 'INVALIDATED'],
  ADMITTED: ['RECONSTRUCTION_COMMITTED', 'WITHDRAWN', 'INVALIDATED'],
  RECONSTRUCTION_COMMITTED: ['RECONSTRUCTION_COMMITTED', 'REVEALED', 'INVALIDATED'],
  REVEALED: ['SCORED', 'INVALIDATED'],
  SCORED: ['ARCHIVED', 'INVALIDATED'],
  ARCHIVED: [],
  INVALIDATED: [],
  WITHDRAWN: [],
});

const NON_BLIND_INITIAL_ESTATES = new Set([
  EXPERIMENTAL_ESTATES.PUBLIC_DEV_FIXTURE,
  EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
  EXPERIMENTAL_ESTATES.CALIBRATION,
]);

function assertTransition(current, next) {
  const allowed = ALLOWED_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new Error(`ILLEGAL_SALON_STATE_TRANSITION: ${current} -> ${next}`);
  }
}

/**
 * Synchronous structural, lifecycle, and anti-forgery verification (DEF-04).
 * Rejects forged ARCHIVED packets, incomplete/reordered/duplicated histories,
 * missing commitments/openings/scores, and inconsistent post-reveal locks.
 */
export function validateSalonPacketStructure(packet, { requireArchived = false } = {}) {
  const errors = [];
  if (!packet || typeof packet !== 'object' || Array.isArray(packet)) {
    return deepFreeze({ valid: false, errors: ['SALON_PACKET_OBJECT_REQUIRED'] });
  }
  if (packet.schema !== SALON_PACKET_SCHEMA) {
    errors.push(`UNSUPPORTED_SALON_PACKET_SCHEMA:${packet.schema}`);
  }
  if (!packet.challenge_id || typeof packet.challenge_id !== 'string') {
    errors.push('SALON_CHALLENGE_ID_REQUIRED');
  }
  if (!Object.values(SALON_LIFECYCLE_STATES).includes(packet.state)) {
    errors.push(`INVALID_SALON_STATE:${packet.state}`);
  }
  if (!Object.values(EXPERIMENTAL_ESTATES).includes(packet.initial_estate)) {
    errors.push(`INVALID_INITIAL_ESTATE:${packet.initial_estate}`);
  }
  if (!Object.values(EXPERIMENTAL_ESTATES).includes(packet.current_estate)) {
    errors.push(`INVALID_CURRENT_ESTATE:${packet.current_estate}`);
  }
  if (requireArchived && packet.state !== SALON_LIFECYCLE_STATES.ARCHIVED) {
    errors.push(`REQUIRED_ARCHIVED_STATE_MISSING:got=${packet.state}`);
  }

  // Verify monotonic history & legal transition chain
  const history = Array.isArray(packet.history) ? packet.history : null;
  if (!history || history.length === 0) {
    errors.push('EMPTY_OR_MISSING_LIFECYCLE_HISTORY');
  } else {
    if (history[0]?.state !== SALON_LIFECYCLE_STATES.DRAFT) {
      errors.push(`HISTORY_MUST_START_IN_DRAFT:got=${history[0]?.state}`);
    }
    const seenSeq = new Set();
    let prevState = null;
    for (let i = 0; i < history.length; i += 1) {
      const row = history[i];
      if (!row || typeof row !== 'object') {
        errors.push(`MALFORMED_HISTORY_ENTRY:index=${i}`);
        break;
      }
      if (row.seq !== i + 1 || seenSeq.has(row.seq)) {
        errors.push(`NON_MONOTONIC_OR_DUPLICATE_HISTORY_SEQ:index=${i},seq=${row.seq}`);
      }
      seenSeq.add(row.seq);
      if (!row.timestamp_utc || typeof row.timestamp_utc !== 'string') {
        errors.push(`MISSING_HISTORY_TIMESTAMP:seq=${i + 1}`);
      }
      if (!Object.values(SALON_LIFECYCLE_STATES).includes(row.state)) {
        errors.push(`INVALID_HISTORY_STATE:seq=${i + 1},state=${row.state}`);
      } else if (prevState !== null) {
        const allowed = ALLOWED_TRANSITIONS[prevState] || [];
        if (!allowed.includes(row.state)) {
          errors.push(`ILLEGAL_HISTORY_TRANSITION:seq=${i + 1},${prevState}->${row.state}`);
        }
      }
      prevState = row.state;
    }
    if (history[history.length - 1]?.state !== packet.state) {
      errors.push(`HISTORY_HEAD_STATE_MISMATCH:history=${history[history.length - 1]?.state},packet=${packet.state}`);
    }
  }

  const stateRank = {
    DRAFT: 0,
    COMMITTED: 1,
    ADMITTED: 2,
    RECONSTRUCTION_COMMITTED: 3,
    REVEALED: 4,
    SCORED: 5,
    ARCHIVED: 6,
  };
  const rank = stateRank[packet.state] ?? -1;

  // Stage-specific invariants
  if (rank >= 1) {
    if (!packet.commitments?.ground_truth?.digest || (packet.commitments?.ground_truth?.salt_bits ?? 0) < 128) {
      errors.push('MISSING_OR_WEAK_GROUND_TRUTH_COMMITMENT');
    }
    if (!packet.commitments?.parameters?.digest || (packet.commitments?.parameters?.salt_bits ?? 0) < 128) {
      errors.push('MISSING_OR_WEAK_PARAMETERS_COMMITMENT');
    }
  }
  if (rank >= 2) {
    if (!packet.admitted_packet || typeof packet.admitted_packet !== 'object') {
      errors.push('MISSING_ADMITTED_PACKET');
    }
    if (!packet.commitments?.admitted_observation_digest || typeof packet.commitments.admitted_observation_digest !== 'string') {
      errors.push('MISSING_ADMITTED_OBSERVATION_DIGEST');
    }
  }
  if (rank >= 3) {
    const subs = Array.isArray(packet.commitments?.reconstructions) ? packet.commitments.reconstructions : [];
    const pendingDigests = Array.isArray(packet.commitments?.submission_digests) ? packet.commitments.submission_digests : [];
    if (subs.length === 0 && pendingDigests.length === 0) {
      errors.push('ZERO_RECONSTRUCTION_SUBMISSIONS_IN_COMMITTED_STATE');
    }
    const seenIds = new Set();
    for (const s of subs) {
      if (!s?.collaborator_id) errors.push('SUBMISSION_MISSING_COLLABORATOR_ID');
      else if (seenIds.has(s.collaborator_id)) errors.push(`DUPLICATE_COLLABORATOR_SUBMISSION:${s.collaborator_id}`);
      else seenIds.add(s.collaborator_id);
      if (!s?.commitment?.digest || (s?.commitment?.salt_bits ?? 0) < 128) {
        errors.push(`SUBMISSION_MISSING_OR_WEAK_COMMITMENT:${s?.collaborator_id}`);
      }
      if (!s?.committed_receipt || typeof s.committed_receipt !== 'object') {
        errors.push(`SUBMISSION_MISSING_COMMITTED_RECEIPT:${s?.collaborator_id}`);
      }
    }
  }
  if (rank >= 4) {
    const subs = Array.isArray(packet.commitments?.reconstructions) ? packet.commitments.reconstructions : [];
    if (subs.length === 0) {
      errors.push('REVEALED_OR_LATER_REQUIRES_DISCLOSED_RECONSTRUCTIONS');
    }
    if (packet.blind_evidence_exhausted !== true) {
      errors.push('POST_REVELATION_REQUIRES_BLIND_EVIDENCE_EXHAUSTED_TRUE');
    }
    if (packet.current_estate !== EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL) {
      errors.push(`POST_REVELATION_REQUIRES_DEV_INHERITANCE_ESTATE:got=${packet.current_estate}`);
    }
    if (!packet.revealed_ground_truth || packet.revealed_ground_truth?.verification?.valid !== true) {
      errors.push('MISSING_OR_UNVERIFIED_REVEALED_GROUND_TRUTH');
    } else if (packet.revealed_ground_truth.verification.expected_digest !== packet.commitments?.ground_truth?.digest) {
      errors.push('REVEALED_GROUND_TRUTH_DIGEST_MISMATCH');
    }
  }
  if (rank >= 5) {
    const subs = Array.isArray(packet.commitments?.reconstructions) ? packet.commitments.reconstructions : [];
    const scores = Array.isArray(packet.scoring_records) ? packet.scoring_records : [];
    if (scores.length === 0 || scores.length !== subs.length) {
      errors.push(`SCORING_COVERAGE_MISMATCH:submissions=${subs.length},scores=${scores.length}`);
    }
    if (packet.comparability_guard?.aggregate_participant_ranking_prohibited !== true) {
      errors.push('MISSING_NON_RANKING_COMPARABILITY_GUARD');
    }
  }
  if (rank === 6) {
    // Full 7-state progression required for ARCHIVED
    const requiredStates = ['DRAFT', 'COMMITTED', 'ADMITTED', 'RECONSTRUCTION_COMMITTED', 'REVEALED', 'SCORED', 'ARCHIVED'];
    const present = new Set((history || []).map((h) => h.state));
    for (const req of requiredStates) {
      if (!present.has(req)) errors.push(`ARCHIVED_MISSING_REQUIRED_STAGE:${req}`);
    }
  }

  // Demo estate can never claim blind eligibility
  if (NON_BLIND_INITIAL_ESTATES.has(packet.initial_estate) && packet.blind_evidence_exhausted !== true) {
    errors.push(`NON_BLIND_INITIAL_ESTATE_MUST_BE_EXHAUSTED:${packet.initial_estate}`);
  }

  // Confidential custodian opening material must NEVER be embedded inside a portable packet
  if (packet.custodianOpeningSecret || packet.parametersOpeningSecret || packet.custodianLocalVaultEnvelope || packet.private_key_jwk) {
    errors.push('CONFIDENTIAL_CUSTODIAN_SECRET_LEAKED_INTO_PORTABLE_PACKET');
  }

  return deepFreeze({
    valid: errors.length === 0,
    error_count: errors.length,
    errors,
  });
}

/**
 * Create a portable DRAFT Salon challenge packet.
 * Non-blind estates (PUBLIC_DEV_FIXTURE, DEMO_SYNTHETIC_WALKTHROUGH, CALIBRATION)
 * are permanently marked `blind_evidence_exhausted: true` and `is_demonstration_only`.
 */
export function createSalonChallengeDraft({
  challengeId,
  estate = EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR,
  authorCollaborator,
  custodianCollaborator = null,
  targetProperty,
  lawfulMaterialLicense = 'EXPLICITLY_AUTHORIZED_COLLABORATOR_ARTIFACT',
  methodologyNotes = '',
  preregisteredThresholds = {},
  externalWitnessAnchor = null,
  clock = () => new Date().toISOString(),
}) {
  if (!challengeId || typeof challengeId !== 'string') throw new Error('SALON_CHALLENGE_ID_REQUIRED');
  if (!authorCollaborator || typeof authorCollaborator !== 'string') throw new Error('AUTHOR_COLLABORATOR_REQUIRED');
  if (!RECONSTRUCTION_TARGETS.includes(targetProperty)) throw new Error(`INVALID_TARGET_PROPERTY: ${targetProperty}`);
  if (!Object.values(EXPERIMENTAL_ESTATES).includes(estate) || estate === EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL) {
    throw new Error(`INVALID_INITIAL_ESTATE: ${estate}`);
  }
  const isDemoOrDev = NON_BLIND_INITIAL_ESTATES.has(estate);
  return deepFreeze({
    schema: SALON_PACKET_SCHEMA,
    challenge_id: challengeId,
    state: SALON_LIFECYCLE_STATES.DRAFT,
    initial_estate: estate,
    current_estate: estate,
    is_demonstration_only: estate === EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
    blind_evidence_exhausted: isDemoOrDev,
    roles: {
      author: authorCollaborator,
      custodian: custodianCollaborator || authorCollaborator,
      aperture_controller: null,
      reconstruction_operators: [],
      evaluator: null,
    },
    lawful_material_license: lawfulMaterialLicense,
    target_property: targetProperty,
    methodology_notes: methodologyNotes,
    preregistered_thresholds: preregisteredThresholds,
    external_witness_anchor: externalWitnessAnchor,
    commitments: {
      ground_truth: null,
      parameters: null,
      admitted_observation_digest: null,
      submission_digests: [],
      reconstructions: [],
      authenticated_signatures: [],
    },
    admitted_packet: null,
    revealed_ground_truth: null,
    revealed_parameters: null,
    scoring_records: [],
    terminal_reason: null,
    trust_boundary_notice: TRUST_BOUNDARY_ASSESSMENT.internal_hash_non_equivalence_law,
    western_horizon_lock: WESTERN_HORIZON_CONSTITUTION,
    history: [
      { seq: 1, state: SALON_LIFECYCLE_STATES.DRAFT, timestamp_utc: clock(), note: 'Draft challenge initialized.' },
    ],
  });
}

/**
 * DRAFT -> COMMITTED: Custodian commits salted ground truth AND salted parameters.
 * Returns { packet, custodianOpeningSecret, parametersOpeningSecret, custodianLocalVaultEnvelope } —
 * ALL opening secrets remain strictly local with the authorized Custodian (fixing DEF-05!).
 */
export async function commitSalonChallenge(draftPacket, {
  groundTruthPayload,
  experimentalParameters = {},
  permittedEvidenceManifest = [],
  evaluationMethodology = 'multidimensional-preregistered',
  saltHex = null,
  parametersSaltHex = null,
  custodianPrivateKeyJwk = null,
  externalWitnessAnchor = null,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(draftPacket.state, SALON_LIFECYCLE_STATES.COMMITTED);
  const gtPayloadEnvelope = {
    challenge_id: draftPacket.challenge_id,
    target_property: draftPacket.target_property,
    ground_truth: groundTruthPayload,
  };
  const gt = await createSaltedCommitment({
    domain: 'TD613:SALON:GROUND_TRUTH:V1',
    payload: gtPayloadEnvelope,
    saltHex,
  });
  const paramsPayloadEnvelope = {
    challenge_id: draftPacket.challenge_id,
    experimental_parameters: experimentalParameters,
    permitted_evidence_manifest: permittedEvidenceManifest,
    evaluation_methodology: evaluationMethodology,
    preregistered_thresholds: draftPacket.preregistered_thresholds,
  };
  const params = await createSaltedCommitment({
    domain: 'TD613:SALON:PARAMS:V1',
    payload: paramsPayloadEnvelope,
    saltHex: parametersSaltHex,
  });

  const signatures = [...(draftPacket.commitments?.authenticated_signatures || [])];
  if (custodianPrivateKeyJwk) {
    const sig = await signCanonicalPayload({
      privateKeyJwk: custodianPrivateKeyJwk,
      participantId: draftPacket.roles.custodian,
      domain: 'TD613:SALON:CUSTODIAN_COMMIT:V1',
      payload: {
        challenge_id: draftPacket.challenge_id,
        ground_truth_digest: gt.publicCommitment.digest,
        parameters_digest: params.publicCommitment.digest,
        external_witness_anchor: externalWitnessAnchor ?? draftPacket.external_witness_anchor ?? null,
      },
    });
    signatures.push(sig);
  }

  const next = deepFreeze({
    ...draftPacket,
    state: SALON_LIFECYCLE_STATES.COMMITTED,
    external_witness_anchor: externalWitnessAnchor ?? draftPacket.external_witness_anchor ?? null,
    commitments: {
      ...draftPacket.commitments,
      ground_truth: gt.publicCommitment,
      parameters: params.publicCommitment,
      authenticated_signatures: signatures,
    },
    history: [
      ...draftPacket.history,
      {
        seq: draftPacket.history.length + 1,
        state: SALON_LIFECYCLE_STATES.COMMITTED,
        timestamp_utc: clock(),
        note: `Salted ground truth (${gt.publicCommitment.digest.slice(0, 12)}...) and parameters (${params.publicCommitment.digest.slice(0, 12)}...) committed.`,
      },
    ],
  });

  const custodianLocalVaultEnvelope = deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.custodian-local-vault/v1`,
    confidentiality_warning: 'KEEP_STRICTLY_LOCAL_WITH_CUSTODIAN_UNTIL_DESIGNATED_REVELATION',
    challenge_id: draftPacket.challenge_id,
    custodian: draftPacket.roles.custodian,
    ground_truth_payload: groundTruthPayload,
    ground_truth_opening_secret: gt.openingSecret,
    parameters_payload: paramsPayloadEnvelope,
    parameters_opening_secret: params.openingSecret,
  });

  return {
    packet: next,
    custodianOpeningSecret: gt.openingSecret,
    parametersOpeningSecret: params.openingSecret,
    custodianLocalVaultEnvelope,
  };
}

/**
 * COMMITTED -> ADMITTED: Aperture controller releases sanitized observation Z & authorized side info B.
 */
export async function admitSalonObservation(committedPacket, {
  apertureController,
  observationZ,
  authorizedSideInfoB = null,
  aperturePrivateKeyJwk = null,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(committedPacket.state, SALON_LIFECYCLE_STATES.ADMITTED);
  const admitted = {
    observation_Z: observationZ,
    authorized_side_info_B: authorizedSideInfoB,
  };
  const admittedDigest = await sha256Hex(admitted);
  const signatures = [...(committedPacket.commitments?.authenticated_signatures || [])];
  if (aperturePrivateKeyJwk) {
    signatures.push(await signCanonicalPayload({
      privateKeyJwk: aperturePrivateKeyJwk,
      participantId: apertureController,
      domain: 'TD613:SALON:ADMIT_OBSERVATION:V1',
      payload: {
        challenge_id: committedPacket.challenge_id,
        admitted_observation_digest: admittedDigest,
      },
    }));
  }
  return deepFreeze({
    ...committedPacket,
    state: SALON_LIFECYCLE_STATES.ADMITTED,
    roles: {
      ...committedPacket.roles,
      aperture_controller: apertureController,
    },
    commitments: {
      ...committedPacket.commitments,
      admitted_observation_digest: admittedDigest,
      authenticated_signatures: signatures,
    },
    admitted_packet: admitted,
    history: [
      ...committedPacket.history,
      {
        seq: committedPacket.history.length + 1,
        state: SALON_LIFECYCLE_STATES.ADMITTED,
        timestamp_utc: clock(),
        note: `Observation packet admitted (sha256=${admittedDigest.slice(0, 12)}...).`,
      },
    ],
  });
}

/**
 * Extract ONLY the portable observation packet for distribution to an isolated
 * operator process or external collaborator — guarantees zero custodian secrets.
 */
export function extractPortableObservationPacket(packet) {
  if (!packet?.admitted_packet) {
    throw new Error('PORTABLE_OBSERVATION_REQUIRES_ADMITTED_PACKET');
  }
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.portable-salon-observation/v1`,
    challenge_id: packet.challenge_id,
    initial_estate: packet.initial_estate,
    is_demonstration_only: Boolean(packet.is_demonstration_only),
    target_property: packet.target_property,
    ground_truth_commitment: packet.commitments.ground_truth,
    parameters_commitment: packet.commitments.parameters,
    admitted_observation_digest: packet.commitments.admitted_observation_digest,
    admitted_packet: packet.admitted_packet,
  });
}

/**
 * Phase 1 of Two-Phase Multi-Operator Blind Submission:
 * Operator commits ONLY a salted digest of their candidate receipt so peer operators
 * cannot inspect one another's reconstructions before locking their own commitments.
 */
export async function commitSalonSubmissionDigest(packet, {
  collaboratorId,
  methodologyDescriptor,
  apparatusRevision,
  candidateReceipt,
  saltHex = null,
  operatorPrivateKeyJwk = null,
  clock = () => new Date().toISOString(),
}) {
  if (packet.state !== SALON_LIFECYCLE_STATES.ADMITTED && packet.state !== SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED) {
    throw new Error(`CANNOT_COMMIT_RECONSTRUCTION_IN_STATE: ${packet.state}`);
  }
  if (packet.blind_evidence_exhausted && packet.initial_estate !== EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH) {
    throw new Error('BLIND_EVIDENCE_EXHAUSTED: cannot submit blind reconstruction after revelation');
  }
  const existingDigests = packet.commitments?.submission_digests || [];
  if (existingDigests.some((d) => d.collaborator_id === collaboratorId)) {
    throw new Error(`DUPLICATE_SUBMISSION_DIGEST_FOR_COLLABORATOR: ${collaboratorId}`);
  }
  const submissionPayload = {
    challenge_id: packet.challenge_id,
    collaborator_id: collaboratorId,
    methodology_descriptor: methodologyDescriptor,
    apparatus_revision: apparatusRevision,
    candidate_receipt: candidateReceipt,
  };
  const candCommit = await createSaltedCommitment({
    domain: 'TD613:SALON:SUBMISSION:V1',
    payload: submissionPayload,
    saltHex,
  });
  const signatures = [...(packet.commitments?.authenticated_signatures || [])];
  if (operatorPrivateKeyJwk) {
    signatures.push(await signCanonicalPayload({
      privateKeyJwk: operatorPrivateKeyJwk,
      participantId: collaboratorId,
      domain: 'TD613:SALON:SUBMISSION_DIGEST:V1',
      payload: {
        challenge_id: packet.challenge_id,
        collaborator_id: collaboratorId,
        submission_digest: candCommit.publicCommitment.digest,
      },
    }));
  }
  const digestEntry = {
    collaborator_id: collaboratorId,
    methodology_descriptor: methodologyDescriptor,
    apparatus_revision: apparatusRevision,
    target_property: candidateReceipt?.target_property || packet.target_property,
    commitment: candCommit.publicCommitment,
    committed_at_utc: clock(),
    disclosed: false,
  };
  const next = deepFreeze({
    ...packet,
    state: SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED,
    roles: {
      ...packet.roles,
      reconstruction_operators: [...new Set([...packet.roles.reconstruction_operators, collaboratorId])],
    },
    commitments: {
      ...packet.commitments,
      submission_digests: [...existingDigests, digestEntry],
      authenticated_signatures: signatures,
    },
    history: [
      ...packet.history,
      {
        seq: packet.history.length + 1,
        state: SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED,
        timestamp_utc: clock(),
        note: `Collaborator ${collaboratorId} sealed submission digest (${candCommit.publicCommitment.digest.slice(0, 12)}...).`,
      },
    ],
  });
  return { packet: next, submissionOpeningSecret: candCommit.openingSecret };
}

/**
 * Phase 2 of Two-Phase Multi-Operator Blind Submission:
 * Operator discloses their candidateReceipt + saltHex; verified against the previously
 * locked submission digest prior to Custodian ground-truth revelation.
 */
export async function discloseSalonSubmission(packet, {
  collaboratorId,
  candidateReceipt,
  saltHex,
  clock = () => new Date().toISOString(),
}) {
  if (packet.state !== SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED) {
    throw new Error(`CANNOT_DISCLOSE_SUBMISSION_IN_STATE: ${packet.state}`);
  }
  const digestEntry = (packet.commitments?.submission_digests || []).find((d) => d.collaborator_id === collaboratorId);
  if (!digestEntry) {
    throw new Error(`NO_SEALED_SUBMISSION_DIGEST_FOR_COLLABORATOR: ${collaboratorId}`);
  }
  if ((packet.commitments?.reconstructions || []).some((r) => r.collaborator_id === collaboratorId)) {
    throw new Error(`DUPLICATE_DISCLOSURE_FOR_COLLABORATOR: ${collaboratorId}`);
  }
  const verify = await verifySaltedCommitment(
    digestEntry.commitment,
    {
      challenge_id: packet.challenge_id,
      collaborator_id: collaboratorId,
      methodology_descriptor: digestEntry.methodology_descriptor,
      apparatus_revision: digestEntry.apparatus_revision,
      candidate_receipt: candidateReceipt,
    },
    saltHex,
  );
  if (!verify.valid) {
    throw new Error(`SALON_SUBMISSION_OPENING_FAILED: ${verify.reason}`);
  }
  const entry = {
    collaborator_id: collaboratorId,
    methodology_descriptor: digestEntry.methodology_descriptor,
    apparatus_revision: digestEntry.apparatus_revision,
    target_property: candidateReceipt?.target_property || packet.target_property,
    commitment: digestEntry.commitment,
    disclosure_verification: verify,
    committed_receipt: candidateReceipt,
    submitted_at_utc: clock(),
  };
  const updatedDigests = (packet.commitments?.submission_digests || []).map((d) =>
    d.collaborator_id === collaboratorId ? { ...d, disclosed: true } : d,
  );
  return deepFreeze({
    ...packet,
    commitments: {
      ...packet.commitments,
      submission_digests: updatedDigests,
      reconstructions: [...(packet.commitments?.reconstructions || []), entry],
    },
    history: [
      ...packet.history,
      {
        seq: packet.history.length + 1,
        state: SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED,
        timestamp_utc: clock(),
        note: `Collaborator ${collaboratorId} disclosed verified reconstruction matching sealed digest.`,
      },
    ],
  });
}

/**
 * Single-step convenience submission (preserved for backward compatibility and
 * single-operator walkthroughs; prevents duplicate collaborator submissions and
 * verifies receipt_sha256 if present).
 */
export async function commitSalonReconstruction(packet, {
  collaboratorId,
  methodologyDescriptor,
  apparatusRevision,
  candidateReceipt,
  operatorPrivateKeyJwk = null,
  clock = () => new Date().toISOString(),
}) {
  if (packet.state !== SALON_LIFECYCLE_STATES.ADMITTED && packet.state !== SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED) {
    throw new Error(`CANNOT_COMMIT_RECONSTRUCTION_IN_STATE: ${packet.state}`);
  }
  if (packet.blind_evidence_exhausted && packet.initial_estate !== EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH) {
    throw new Error('BLIND_EVIDENCE_EXHAUSTED: cannot submit blind reconstruction after revelation');
  }
  if ((packet.commitments?.reconstructions || []).some((r) => r.collaborator_id === collaboratorId)) {
    throw new Error(`DUPLICATE_COLLABORATOR_SUBMISSION: ${collaboratorId}`);
  }
  if (candidateReceipt && typeof candidateReceipt.receipt_sha256 === 'string') {
    const { receipt_sha256: expected, ...body } = candidateReceipt;
    const recomputed = await sha256Hex(body);
    if (recomputed !== expected) {
      throw new Error(`CANDIDATE_RECEIPT_SHA256_MISMATCH: expected=${expected}, got=${recomputed}`);
    }
  }
  const candCommit = await createSaltedCommitment({
    domain: 'TD613:SALON:SUBMISSION:V1',
    payload: {
      challenge_id: packet.challenge_id,
      collaborator_id: collaboratorId,
      methodology_descriptor: methodologyDescriptor,
      apparatus_revision: apparatusRevision,
      candidate_receipt: candidateReceipt,
    },
  });
  const signatures = [...(packet.commitments?.authenticated_signatures || [])];
  if (operatorPrivateKeyJwk) {
    signatures.push(await signCanonicalPayload({
      privateKeyJwk: operatorPrivateKeyJwk,
      participantId: collaboratorId,
      domain: 'TD613:SALON:SUBMISSION_DIGEST:V1',
      payload: {
        challenge_id: packet.challenge_id,
        collaborator_id: collaboratorId,
        submission_digest: candCommit.publicCommitment.digest,
      },
    }));
  }
  const entry = {
    collaborator_id: collaboratorId,
    methodology_descriptor: methodologyDescriptor,
    apparatus_revision: apparatusRevision,
    target_property: candidateReceipt?.target_property || packet.target_property,
    commitment: candCommit.publicCommitment,
    committed_receipt: candidateReceipt,
    submitted_at_utc: clock(),
  };
  return deepFreeze({
    ...packet,
    state: SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED,
    roles: {
      ...packet.roles,
      reconstruction_operators: [...new Set([...packet.roles.reconstruction_operators, collaboratorId])],
    },
    commitments: {
      ...packet.commitments,
      reconstructions: [...(packet.commitments?.reconstructions || []), entry],
      authenticated_signatures: signatures,
    },
    history: [
      ...packet.history,
      {
        seq: packet.history.length + 1,
        state: SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED,
        timestamp_utc: clock(),
        note: `Collaborator ${collaboratorId} committed reconstruction (${methodologyDescriptor}).`,
      },
    ],
  });
}

/**
 * RECONSTRUCTION_COMMITTED -> REVEALED:
 * Custodian opens salted ground-truth commitment (and optionally parameters commitment).
 * Refuses revelation if any two-phase submission digest remains undisclosed.
 * Permanently sets `blind_evidence_exhausted = true` and `current_estate = DEV_INHERITANCE_POST_REVEAL`.
 */
export async function revealSalonGroundTruth(packet, {
  groundTruthPayload,
  saltHex,
  parametersPayload = null,
  parametersSaltHex = null,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(packet.state, SALON_LIFECYCLE_STATES.REVEALED);
  const undisclosed = (packet.commitments?.submission_digests || []).filter((d) => !d.disclosed);
  if (undisclosed.length > 0) {
    throw new Error(`CANNOT_REVEAL_WITH_UNDISCLOSED_SUBMISSIONS: ${undisclosed.map((d) => d.collaborator_id).join(',')}`);
  }
  if ((packet.commitments?.reconstructions || []).length === 0) {
    throw new Error('CANNOT_REVEAL_WITHOUT_AT_LEAST_ONE_DISCLOSED_SUBMISSION');
  }
  const verify = await verifySaltedCommitment(
    packet.commitments.ground_truth,
    {
      challenge_id: packet.challenge_id,
      target_property: packet.target_property,
      ground_truth: groundTruthPayload,
    },
    saltHex,
  );
  if (!verify.valid) {
    throw new Error(`SALON_GROUND_TRUTH_OPENING_FAILED: ${verify.reason}`);
  }

  let revealedParameters = packet.revealed_parameters ?? null;
  if (parametersPayload && parametersSaltHex) {
    const paramVerify = await verifySaltedCommitment(
      packet.commitments.parameters,
      parametersPayload,
      parametersSaltHex,
    );
    if (!paramVerify.valid) {
      throw new Error(`SALON_PARAMETERS_OPENING_FAILED: ${paramVerify.reason}`);
    }
    revealedParameters = {
      parameters: parametersPayload,
      verification: paramVerify,
      revealed_at_utc: clock(),
    };
  }

  return deepFreeze({
    ...packet,
    state: SALON_LIFECYCLE_STATES.REVEALED,
    current_estate: EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL,
    blind_evidence_exhausted: true,
    revealed_ground_truth: {
      ground_truth: groundTruthPayload,
      verification: verify,
      revealed_at_utc: clock(),
    },
    revealed_parameters: revealedParameters,
    history: [
      ...packet.history,
      {
        seq: packet.history.length + 1,
        state: SALON_LIFECYCLE_STATES.REVEALED,
        timestamp_utc: clock(),
        note: 'Salted ground truth verified & revealed. Challenge permanently reclassified DEV_INHERITANCE_POST_REVEAL.',
      },
    ],
  });
}

/**
 * Independently verify and attach revealed experimental parameters commitment opening (DEF-05).
 */
export async function revealSalonParameters(packet, {
  parametersPayload,
  parametersSaltHex,
  clock = () => new Date().toISOString(),
}) {
  if (![SALON_LIFECYCLE_STATES.REVEALED, SALON_LIFECYCLE_STATES.SCORED].includes(packet.state)) {
    throw new Error(`CANNOT_REVEAL_PARAMETERS_IN_STATE: ${packet.state}`);
  }
  const verify = await verifySaltedCommitment(
    packet.commitments?.parameters,
    parametersPayload,
    parametersSaltHex,
  );
  if (!verify.valid) {
    throw new Error(`SALON_PARAMETERS_OPENING_FAILED: ${verify.reason}`);
  }
  return deepFreeze({
    ...packet,
    revealed_parameters: {
      parameters: parametersPayload,
      verification: verify,
      revealed_at_utc: clock(),
    },
  });
}

/**
 * REVEALED -> SCORED: Independent evaluator scores all committed collaborator submissions
 * while refusing cross-target single-number leaderboard ranking.
 */
export function scoreSalonChallenge(revealedPacket, {
  evaluatorId,
  scorerFn,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(revealedPacket.state, SALON_LIFECYCLE_STATES.SCORED);
  const gt = revealedPacket.revealed_ground_truth.ground_truth;
  const scores = revealedPacket.commitments.reconstructions.map((sub) => ({
    collaborator_id: sub.collaborator_id,
    methodology_descriptor: sub.methodology_descriptor,
    apparatus_revision: sub.apparatus_revision,
    target_property: sub.target_property,
    evaluation: scorerFn({
      groundTruth: gt,
      targetProperty: revealedPacket.target_property,
      submission: sub,
      admittedPacket: revealedPacket.admitted_packet,
    }),
  }));

  const distinctTargets = [...new Set(scores.map((s) => s.target_property))];
  return deepFreeze({
    ...revealedPacket,
    state: SALON_LIFECYCLE_STATES.SCORED,
    roles: {
      ...revealedPacket.roles,
      evaluator: evaluatorId,
    },
    scoring_records: scores,
    comparability_guard: {
      distinct_targets_addressed: distinctTargets,
      aggregate_participant_ranking_prohibited: true,
      methodological_differences_preserved: scores.map((s) => ({
        collaborator_id: s.collaborator_id,
        methodology: s.methodology_descriptor,
      })),
    },
    history: [
      ...revealedPacket.history,
      {
        seq: revealedPacket.history.length + 1,
        state: SALON_LIFECYCLE_STATES.SCORED,
        timestamp_utc: clock(),
        note: `Scored ${scores.length} collaborator submission(s) without aggregate leaderboard ranking.`,
      },
    ],
  });
}

/**
 * SCORED -> ARCHIVED, or explicit terminal INVALIDATED / WITHDRAWN.
 * Enforces structural and lifecycle integrity BEFORE sealing ARCHIVED (DEF-04).
 */
export function transitionSalonTerminal(packet, targetState, reason, clock = () => new Date().toISOString()) {
  assertTransition(packet.state, targetState);
  const candidate = {
    ...packet,
    state: targetState,
    blind_evidence_exhausted: targetState === SALON_LIFECYCLE_STATES.ARCHIVED ? packet.blind_evidence_exhausted : true,
    terminal_reason: reason || targetState,
    history: [
      ...packet.history,
      {
        seq: packet.history.length + 1,
        state: targetState,
        timestamp_utc: clock(),
        note: reason || `Transitioned to ${targetState}.`,
      },
    ],
  };
  if (targetState === SALON_LIFECYCLE_STATES.ARCHIVED) {
    const check = validateSalonPacketStructure(candidate, { requireArchived: true });
    if (!check.valid) {
      throw new Error(`SALON_ARCHIVE_INTEGRITY_FAILED: ${check.errors.join('; ')}`);
    }
  }
  return deepFreeze(candidate);
}

/**
 * Full asynchronous cryptographic + structural + signature integrity audit (DEF-04 / Section III).
 */
export async function verifySalonPacketIntegrity(packet, {
  groundTruthSaltHex = null,
  parametersSaltHex = null,
  requireArchived = false,
  trustedPublicKeys = null, // optional Record<participantId, publicKeyJwk>
} = {}) {
  const struct = validateSalonPacketStructure(packet, { requireArchived });
  const errors = [...struct.errors];
  const warnings = [];
  let cryptographicChecksPassed = 0;

  if (!packet || typeof packet !== 'object') {
    return deepFreeze({
      schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.salon-integrity-verification/v1`,
      valid: false,
      error_count: errors.length,
      errors,
      warnings,
      cryptographic_checks_passed: 0,
      chronology_and_identity_notice: TRUST_BOUNDARY_ASSESSMENT.internal_hash_non_equivalence_law,
    });
  }

  // 1. Recompute admitted_observation_digest
  if (packet.admitted_packet && packet.commitments?.admitted_observation_digest) {
    const recomputed = await sha256Hex(packet.admitted_packet);
    if (recomputed !== packet.commitments.admitted_observation_digest) {
      errors.push(`ADMITTED_OBSERVATION_DIGEST_MISMATCH:expected=${packet.commitments.admitted_observation_digest},got=${recomputed}`);
    } else {
      cryptographicChecksPassed += 1;
    }
  }

  // 2. Recompute salted ground-truth commitment opening when salt supplied
  if (groundTruthSaltHex) {
    if (!packet.revealed_ground_truth) {
      errors.push('GROUND_TRUTH_SALT_SUPPLIED_BUT_NOT_REVEALED');
    } else {
      const gtCheck = await verifySaltedCommitment(
        packet.commitments?.ground_truth,
        {
          challenge_id: packet.challenge_id,
          target_property: packet.target_property,
          ground_truth: packet.revealed_ground_truth.ground_truth,
        },
        groundTruthSaltHex,
      );
      if (!gtCheck.valid) errors.push(`INDEPENDENT_GROUND_TRUTH_OPENING_FAILED:${gtCheck.reason}`);
      else cryptographicChecksPassed += 1;
    }
  } else if (packet.revealed_ground_truth) {
    warnings.push('No groundTruthSaltHex supplied; verified recorded commitment linkage without independent preimage recomputation.');
  }

  // 3. Recompute salted parameters commitment opening when salt supplied
  if (parametersSaltHex) {
    if (!packet.revealed_parameters?.parameters) {
      errors.push('PARAMETERS_SALT_SUPPLIED_BUT_PARAMETERS_NOT_REVEALED');
    } else {
      const pCheck = await verifySaltedCommitment(
        packet.commitments?.parameters,
        packet.revealed_parameters.parameters,
        parametersSaltHex,
      );
      if (!pCheck.valid) errors.push(`INDEPENDENT_PARAMETERS_OPENING_FAILED:${pCheck.reason}`);
      else cryptographicChecksPassed += 1;
    }
  }

  // 4. Verify every submission's receipt_sha256
  const subs = Array.isArray(packet.commitments?.reconstructions) ? packet.commitments.reconstructions : [];
  for (let i = 0; i < subs.length; i += 1) {
    const rec = subs[i]?.committed_receipt;
    if (rec && typeof rec.receipt_sha256 === 'string') {
      const { receipt_sha256: expected, ...body } = rec;
      const actual = await sha256Hex(body);
      if (actual !== expected) {
        errors.push(`SUBMISSION_RECEIPT_SHA256_MISMATCH:index=${i},collaborator=${subs[i]?.collaborator_id}`);
      } else {
        cryptographicChecksPassed += 1;
      }
    }
  }

  // 5. Verify ECDSA P-256 participant signatures when trustedPublicKeys provided
  const sigs = Array.isArray(packet.commitments?.authenticated_signatures) ? packet.commitments.authenticated_signatures : [];
  const verifiedSigners = [];
  if (trustedPublicKeys && typeof trustedPublicKeys === 'object') {
    if (sigs.length === 0) {
      errors.push('TRUSTED_KEYS_SUPPLIED_BUT_ZERO_AUTHENTICATED_SIGNATURES_PRESENT');
    }
    for (const sig of sigs) {
      const pubJwk = trustedPublicKeys[sig.signer_id];
      if (!pubJwk) {
        warnings.push(`No trusted public key supplied for signer ${sig.signer_id}`);
        continue;
      }
      let expectedPayload = null;
      if (sig.domain === 'TD613:SALON:CUSTODIAN_COMMIT:V1') {
        expectedPayload = {
          challenge_id: packet.challenge_id,
          ground_truth_digest: packet.commitments?.ground_truth?.digest,
          parameters_digest: packet.commitments?.parameters?.digest,
          external_witness_anchor: packet.external_witness_anchor ?? null,
        };
      } else if (sig.domain === 'TD613:SALON:ADMIT_OBSERVATION:V1') {
        expectedPayload = {
          challenge_id: packet.challenge_id,
          admitted_observation_digest: packet.commitments?.admitted_observation_digest,
        };
      } else if (sig.domain === 'TD613:SALON:SUBMISSION_DIGEST:V1') {
        const sub = subs.find((s) => s.collaborator_id === sig.signer_id)
          || (packet.commitments?.submission_digests || []).find((s) => s.collaborator_id === sig.signer_id);
        expectedPayload = {
          challenge_id: packet.challenge_id,
          collaborator_id: sig.signer_id,
          submission_digest: sub?.commitment?.digest ?? null,
        };
      }
      if (expectedPayload) {
        const sv = await verifyCanonicalSignature({ publicKeyJwk: pubJwk, signatureEnvelope: sig, payload: expectedPayload });
        if (!sv.valid) errors.push(`AUTHENTICATED_SIGNATURE_INVALID:${sig.signer_id}:${sig.domain}:${sv.reason}`);
        else {
          cryptographicChecksPassed += 1;
          verifiedSigners.push(`${sig.signer_id}:${sig.domain}`);
        }
      }
    }
  } else if (sigs.length === 0) {
    warnings.push('No authenticated participant signatures attached; internal hashes establish byte consistency only, NOT participant identity or external chronology.');
  }

  let packetSha256 = null;
  try {
    packetSha256 = await sha256Hex(packet);
  } catch {
    errors.push('CANONICAL_PACKET_SERIALIZATION_FAILED');
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.salon-integrity-verification/v1`,
    challenge_id: packet.challenge_id ?? null,
    state: packet.state ?? null,
    initial_estate: packet.initial_estate ?? null,
    current_estate: packet.current_estate ?? null,
    is_demonstration_only: Boolean(packet.is_demonstration_only || packet.initial_estate === EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH),
    valid: errors.length === 0,
    error_count: errors.length,
    errors,
    warnings,
    cryptographic_checks_passed: cryptographicChecksPassed,
    verified_signers: verifiedSigners,
    packet_sha256: packetSha256,
    chronology_and_identity_notice: TRUST_BOUNDARY_ASSESSMENT.internal_hash_non_equivalence_law,
  });
}

/**
 * Contamination Audit: Verify whether a challenge packet is still admissible as
 * independent blind qualification evidence for a given apparatus revision.
 * Fail-closed against forged/malformed packets, DEMO_SYNTHETIC_WALKTHROUGH, and post-reveal states!
 */
export function auditSalonBlindEligibility(packet, apparatusModifiedAfterReveal = false) {
  const ineligibleReasons = [];
  const struct = validateSalonPacketStructure(packet);
  if (!struct.valid) {
    ineligibleReasons.push(`STRUCTURAL_INTEGRITY_FAILED:${struct.errors[0]}`);
  }
  if (packet?.initial_estate === EXPERIMENTAL_ESTATES.PUBLIC_DEV_FIXTURE) {
    ineligibleReasons.push('INITIAL_ESTATE_IS_PUBLIC_DEV_FIXTURE');
  }
  if (packet?.initial_estate === EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH || packet?.is_demonstration_only === true) {
    ineligibleReasons.push('INITIAL_ESTATE_IS_DEMO_SYNTHETIC_WALKTHROUGH');
  }
  if (packet?.initial_estate === EXPERIMENTAL_ESTATES.CALIBRATION) {
    ineligibleReasons.push('INITIAL_ESTATE_IS_CALIBRATION');
  }
  const isRevealedOrPostReveal = packet?.current_estate === EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL
    || [SALON_LIFECYCLE_STATES.REVEALED, SALON_LIFECYCLE_STATES.SCORED, SALON_LIFECYCLE_STATES.ARCHIVED].includes(packet?.state);
  if (isRevealedOrPostReveal || (packet?.blind_evidence_exhausted && !NON_BLIND_INITIAL_ESTATES.has(packet?.initial_estate))) {
    ineligibleReasons.push('POST_REVELATION_BLIND_EVIDENCE_EXHAUSTED');
  }
  if (apparatusModifiedAfterReveal) {
    ineligibleReasons.push('APPARATUS_MODIFIED_USING_REVELATION');
  }
  if (packet?.state === SALON_LIFECYCLE_STATES.INVALIDATED || packet?.state === SALON_LIFECYCLE_STATES.WITHDRAWN) {
    ineligibleReasons.push(`TERMINAL_STATE_${packet.state}`);
  }
  return deepFreeze({
    challenge_id: packet?.challenge_id ?? null,
    eligible_as_independent_blind_evidence: ineligibleReasons.length === 0,
    ineligible_reasons: ineligibleReasons,
  });
}

/**
 * Serialize & parse portable Salon packet with fail-closed structural & lifecycle validation (DEF-04).
 */
export function exportSalonPacketJson(packet) {
  return canonicalizeLabJson(packet);
}

export function importSalonPacketJson(jsonString, { requireArchived = false } = {}) {
  const parsed = JSON.parse(jsonString);
  const check = validateSalonPacketStructure(parsed, { requireArchived });
  if (!check.valid) {
    throw new Error(`SALON_PACKET_INTEGRITY_FAILED: ${check.errors.join('; ')}`);
  }
  return deepFreeze(parsed);
}

/**
 * Full async import + cryptographic verification entrypoint for external Salon packets.
 */
export async function importAndVerifySalonPacketJson(jsonString, options = {}) {
  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    return deepFreeze({
      valid: false,
      packet: null,
      verification: {
        schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.salon-integrity-verification/v1`,
        valid: false,
        error_count: 1,
        errors: [`JSON_PARSE_ERROR:${err.message}`],
        warnings: [],
        cryptographic_checks_passed: 0,
      },
    });
  }
  const verification = await verifySalonPacketIntegrity(parsed, options);
  return deepFreeze({
    valid: verification.valid,
    packet: verification.valid ? deepFreeze(parsed) : null,
    verification,
  });
}
