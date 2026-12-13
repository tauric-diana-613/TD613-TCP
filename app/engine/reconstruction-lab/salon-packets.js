/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 8: Reciprocal Reconstruction Salon & Portable Collaborative Packets (Section XVII)
 *
 * Prepares the laboratory for authorized collaborative experiments among Tawanna,
 * O'Malley, Atilla, and additional consenting collaborators with heterogeneous
 * methodologies and expressive architectures.
 *
 * Enforces:
 *  - Exact 7-state lifecycle:
 *      DRAFT -> COMMITTED -> ADMITTED -> RECONSTRUCTION_COMMITTED -> REVEALED -> SCORED -> ARCHIVED
 *    plus explicit terminal INVALIDATED and WITHDRAWN states.
 *  - Four strictly separated experimental estates:
 *      PUBLIC_DEV_FIXTURE | CALIBRATION | SEALED_QUALIFICATION | FRESH_COLLABORATOR
 *  - Post-revelation contamination lock: once REVEALED, `blind_evidence_exhausted = true`
 *    permanently (cannot count as blind qualification evidence for any subsequently modified apparatus).
 *  - Non-ranking comparability: preserves methodological differences and refuses to
 *    collapse heterogeneous targets into a competitive aggregate leaderboard.
 */

import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECONSTRUCTION_TARGETS,
  WESTERN_HORIZON_CONSTITUTION,
  canonicalizeLabJson,
  createSaltedCommitment,
  verifySaltedCommitment,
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
  CALIBRATION: 'CALIBRATION',
  SEALED_QUALIFICATION: 'SEALED_QUALIFICATION',
  FRESH_COLLABORATOR: 'FRESH_COLLABORATOR',
  DEV_INHERITANCE_POST_REVEAL: 'DEV_INHERITANCE_POST_REVEAL',
});

const ALLOWED_TRANSITIONS = Object.freeze({
  DRAFT: ['COMMITTED', 'WITHDRAWN', 'INVALIDATED'],
  COMMITTED: ['ADMITTED', 'WITHDRAWN', 'INVALIDATED'],
  ADMITTED: ['RECONSTRUCTION_COMMITTED', 'WITHDRAWN', 'INVALIDATED'],
  RECONSTRUCTION_COMMITTED: ['REVEALED', 'INVALIDATED'],
  REVEALED: ['SCORED', 'INVALIDATED'],
  SCORED: ['ARCHIVED', 'INVALIDATED'],
  ARCHIVED: [],
  INVALIDATED: [],
  WITHDRAWN: [],
});

function assertTransition(current, next) {
  const allowed = ALLOWED_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new Error(`ILLEGAL_SALON_STATE_TRANSITION: ${current} -> ${next}`);
  }
}

/**
 * Create a portable DRAFT Salon challenge packet.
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
  clock = () => new Date().toISOString(),
}) {
  if (!challengeId || typeof challengeId !== 'string') throw new Error('SALON_CHALLENGE_ID_REQUIRED');
  if (!authorCollaborator || typeof authorCollaborator !== 'string') throw new Error('AUTHOR_COLLABORATOR_REQUIRED');
  if (!RECONSTRUCTION_TARGETS.includes(targetProperty)) throw new Error(`INVALID_TARGET_PROPERTY: ${targetProperty}`);
  if (!Object.values(EXPERIMENTAL_ESTATES).includes(estate) || estate === EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL) {
    throw new Error(`INVALID_INITIAL_ESTATE: ${estate}`);
  }
  return deepFreeze({
    schema: SALON_PACKET_SCHEMA,
    challenge_id: challengeId,
    state: SALON_LIFECYCLE_STATES.DRAFT,
    initial_estate: estate,
    current_estate: estate,
    blind_evidence_exhausted: estate === EXPERIMENTAL_ESTATES.PUBLIC_DEV_FIXTURE,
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
    commitments: {
      ground_truth: null,
      parameters: null,
      admitted_observation_digest: null,
      reconstructions: [],
    },
    admitted_packet: null,
    revealed_ground_truth: null,
    scoring_records: [],
    terminal_reason: null,
    western_horizon_lock: WESTERN_HORIZON_CONSTITUTION,
    history: [
      { seq: 1, state: SALON_LIFECYCLE_STATES.DRAFT, timestamp_utc: clock(), note: 'Draft challenge initialized.' },
    ],
  });
}

/**
 * DRAFT -> COMMITTED: Custodian commits salted ground truth & parameters.
 * Returns { packet, custodianOpeningSecret } — openingSecret stays private with custodian!
 */
export async function commitSalonChallenge(draftPacket, {
  groundTruthPayload,
  experimentalParameters = {},
  permittedEvidenceManifest = [],
  evaluationMethodology = 'multidimensional-preregistered',
  saltHex = null,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(draftPacket.state, SALON_LIFECYCLE_STATES.COMMITTED);
  const gt = await createSaltedCommitment({
    domain: 'TD613:SALON:GROUND_TRUTH:V1',
    payload: {
      challenge_id: draftPacket.challenge_id,
      target_property: draftPacket.target_property,
      ground_truth: groundTruthPayload,
    },
    saltHex,
  });
  const params = await createSaltedCommitment({
    domain: 'TD613:SALON:PARAMS:V1',
    payload: {
      challenge_id: draftPacket.challenge_id,
      experimental_parameters: experimentalParameters,
      permitted_evidence_manifest: permittedEvidenceManifest,
      evaluation_methodology: evaluationMethodology,
      preregistered_thresholds: draftPacket.preregistered_thresholds,
    },
  });

  const next = deepFreeze({
    ...draftPacket,
    state: SALON_LIFECYCLE_STATES.COMMITTED,
    commitments: {
      ...draftPacket.commitments,
      ground_truth: gt.publicCommitment,
      parameters: params.publicCommitment,
    },
    history: [
      ...draftPacket.history,
      {
        seq: draftPacket.history.length + 1,
        state: SALON_LIFECYCLE_STATES.COMMITTED,
        timestamp_utc: clock(),
        note: `Salted ground truth committed (${gt.publicCommitment.digest.slice(0, 12)}...).`,
      },
    ],
  });
  return { packet: next, custodianOpeningSecret: gt.openingSecret };
}

/**
 * COMMITTED -> ADMITTED: Aperture controller releases sanitized observation Z & authorized side info B.
 */
export async function admitSalonObservation(committedPacket, {
  apertureController,
  observationZ,
  authorizedSideInfoB = null,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(committedPacket.state, SALON_LIFECYCLE_STATES.ADMITTED);
  const admitted = {
    observation_Z: observationZ,
    authorized_side_info_B: authorizedSideInfoB,
  };
  const admittedDigest = await sha256Hex(admitted);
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
 * ADMITTED (or already RECONSTRUCTION_COMMITTED for multi-collaborator submissions)
 * -> RECONSTRUCTION_COMMITTED. Allows multiple collaborators (e.g. Tawanna, O'Malley, Atilla)
 * to independently commit blinded reconstructions before revelation!
 */
export async function commitSalonReconstruction(packet, {
  collaboratorId,
  methodologyDescriptor,
  apparatusRevision,
  candidateReceipt,
  clock = () => new Date().toISOString(),
}) {
  if (packet.state !== SALON_LIFECYCLE_STATES.ADMITTED && packet.state !== SALON_LIFECYCLE_STATES.RECONSTRUCTION_COMMITTED) {
    throw new Error(`CANNOT_COMMIT_RECONSTRUCTION_IN_STATE: ${packet.state}`);
  }
  if (packet.blind_evidence_exhausted) {
    throw new Error('BLIND_EVIDENCE_EXHAUSTED: cannot submit blind reconstruction after revelation');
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
      reconstructions: [...packet.commitments.reconstructions, entry],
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
 * Custodian opens salted commitment. Permanently marks `blind_evidence_exhausted = true`
 * and transitions `current_estate = DEV_INHERITANCE_POST_REVEAL`!
 */
export async function revealSalonGroundTruth(packet, {
  groundTruthPayload,
  saltHex,
  clock = () => new Date().toISOString(),
}) {
  assertTransition(packet.state, SALON_LIFECYCLE_STATES.REVEALED);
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
 * REVEALED -> SCORED: Independent evaluator scores all committed collaborator submissions
 * while refusing cross-target single-number leaderboard ranking!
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
 */
export function transitionSalonTerminal(packet, targetState, reason, clock = () => new Date().toISOString()) {
  assertTransition(packet.state, targetState);
  return deepFreeze({
    ...packet,
    state: targetState,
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
  });
}

/**
 * Contamination Audit: Verify whether a challenge packet is still admissible as
 * independent blind qualification evidence for a given apparatus revision.
 */
export function auditSalonBlindEligibility(packet, apparatusModifiedAfterReveal = false) {
  const ineligibleReasons = [];
  if (packet.initial_estate === EXPERIMENTAL_ESTATES.PUBLIC_DEV_FIXTURE) {
    ineligibleReasons.push('INITIAL_ESTATE_IS_PUBLIC_DEV_FIXTURE');
  }
  if (packet.blind_evidence_exhausted || packet.current_estate === EXPERIMENTAL_ESTATES.DEV_INHERITANCE_POST_REVEAL) {
    ineligibleReasons.push('POST_REVELATION_BLIND_EVIDENCE_EXHAUSTED');
  }
  if (apparatusModifiedAfterReveal) {
    ineligibleReasons.push('APPARATUS_MODIFIED_USING_REVELATION');
  }
  if (packet.state === SALON_LIFECYCLE_STATES.INVALIDATED || packet.state === SALON_LIFECYCLE_STATES.WITHDRAWN) {
    ineligibleReasons.push(`TERMINAL_STATE_${packet.state}`);
  }
  return deepFreeze({
    challenge_id: packet.challenge_id,
    eligible_as_independent_blind_evidence: ineligibleReasons.length === 0,
    ineligible_reasons: ineligibleReasons,
  });
}

/**
 * Serialize & parse portable Salon packet with schema integrity validation.
 */
export function exportSalonPacketJson(packet) {
  return canonicalizeLabJson(packet);
}

export function importSalonPacketJson(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (parsed?.schema !== SALON_PACKET_SCHEMA) {
    throw new Error(`UNSUPPORTED_SALON_PACKET_SCHEMA: ${parsed?.schema}`);
  }
  if (!Object.values(SALON_LIFECYCLE_STATES).includes(parsed.state)) {
    throw new Error(`INVALID_SALON_STATE: ${parsed.state}`);
  }
  return deepFreeze(parsed);
}
