/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 1: Formal Epistemic Object Model, Salted Cryptographic Custody,
 * Five-Role Information Barriers, and Western Horizon Non-Retroactivity.
 *
 * Commission: TD613.WILD.FIELD.RECONSTRUCTION.LABORATORY/V2
 * Namespace: U+10D613 · Scientific Jurisdiction: Wild Field
 *
 * Architectural refinement (ADR-001):
 * Extends the commission's provisional W = (X, Y, A, M, C, S, U, T) to an
 * Extended Epistemic World:
 *   W = (X_content, X_form, Y, G_dag, A, M, C, S, U, T_partial, Pi_prov)
 * with explicit observation-state lattice (no silent zero-fill of missingness),
 * per-target quotient fibers Fib_k(Z, B), 256-bit CSPRNG salted commitments,
 * process-isolated Custodian closure (WeakMap), and Western Horizon locks.
 */

import {
  auditTemporalLedgerNonRetroactivity,
} from '../dollhouse-temporal-custodian.js';

export const HISTORICAL_V2_VERSION = '2.0.0-wild-field';
export const RECONSTRUCTION_LAB_VERSION = '2.1.0-wild-field';
export const RECONSTRUCTION_LAB_SCHEMA_PREFIX = 'td613.wild-field.reconstruction-lab';

/**
 * Explicit 9-class reconstruction operation taxonomy (V2.1 Section V).
 * Every solver receipt MUST declare which operation actually occurred so
 * closed-candidate matching is never represented as open-candidate reconstruction.
 */
export const OPERATION_CLASSES = Object.freeze({
  RETRIEVAL: 'RETRIEVAL',
  CLOSED_CANDIDATE_IDENTIFICATION: 'CLOSED_CANDIDATE_IDENTIFICATION',
  OBSERVATION_LEVEL_EXTRACTION: 'OBSERVATION_LEVEL_EXTRACTION',
  PARAMETER_INVERSION: 'PARAMETER_INVERSION',
  STRUCTURAL_INFERENCE: 'STRUCTURAL_INFERENCE',
  SEMANTIC_PROPERTY_RECONSTRUCTION: 'SEMANTIC_PROPERTY_RECONSTRUCTION',
  GENERATIVE_APPROXIMATION: 'GENERATIVE_APPROXIMATION',
  NON_IDENTIFIABILITY: 'NON_IDENTIFIABILITY',
  APPROPRIATE_ABSTENTION: 'APPROPRIATE_ABSTENTION',
});

export const OBSERVATION_STATES = Object.freeze({
  OBSERVED: 'OBSERVED',
  MISSING: 'MISSING',
  WITHHELD: 'WITHHELD',
  REDACTED: 'REDACTED',
  CORRUPTED: 'CORRUPTED',
  ALIASED: 'ALIASED',
  UNDECLARED: 'UNDECLARED',
});

export const RECONSTRUCTION_TARGETS = Object.freeze([
  'input_content',
  'input_form',
  'output',
  'generative_process',
  'context',
  'temporal_sequence',
  'provenance',
  'authorship',
  'relational_structure',
]);

export const RECOVERY_MODES = Object.freeze({
  EXACT_RECOVERY: 'EXACT_RECOVERY',
  SET_VALUED_RECOVERY: 'SET_VALUED_RECOVERY',
  STRUCTURAL_RECOVERY: 'STRUCTURAL_RECOVERY',
  SEMANTIC_RECOVERY: 'SEMANTIC_RECOVERY',
  PARTIAL_RECOVERY: 'PARTIAL_RECOVERY',
  PROBABILISTIC_INFERENCE: 'PROBABILISTIC_INFERENCE',
  NON_IDENTIFIABLE: 'NON_IDENTIFIABLE',
  ABSTENTION: 'ABSTENTION',
  FAILURE: 'FAILURE',
});

export const CLAIM_LADDER_RUNGS = Object.freeze([
  { rung: 0, id: 'R0_ABSTAIN_OR_UNRESOLVED', maxScope: 'No reconstructive claim supported; abstention or non-identifiability recorded.' },
  { rung: 1, id: 'R1_SURFACE_ASSOCIATION', maxScope: 'Observed surface correspondence only; confounded alternatives not ruled out.' },
  { rung: 2, id: 'R2_SET_VALUED_EQUIVALENCE', maxScope: 'Admissible equivalence class [W]_Z narrowed; individual world remains non-unique.' },
  { rung: 3, id: 'R3_CALIBRATED_PROBABILISTIC_BOUND', maxScope: 'Calibrated posterior over declared closed candidate set with explicit likelihood assumptions.' },
  { rung: 4, id: 'R4_PARTIAL_COORDINATE_RECOVERY', maxScope: 'Selected target functional psi_k(W) recovered while orthogonal coordinates remain unresolved.' },
  { rung: 5, id: 'R5_BOUNDED_CONTROLLED_RECOVERY', maxScope: 'Target recovered inside controlled laboratory scope with positive, negative, and twin controls passed.' },
  { rung: 6, id: 'R6_OUT_OF_DISTRIBUTION_GENERALIZED', maxScope: 'Bounded recovery reproduced on held-out unseen transformation families or source distributions.' },
]);

export const PROHIBITED_ANTI_EQUIVALENCES = Object.freeze([
  'STYLOMETRIC_SIMILARITY != PROVENANCE',
  'PROFILE_PROVENANCE != TEXTUAL_PROVENANCE',
  'TEXTUAL_PROVENANCE != EXCLUSIVE_AUTHORIAL_AGENCY',
  'RECOGNITION != RESTORATION',
  'PLAUSIBLE_RECONSTRUCTION != WITNESSED_ORIGINAL',
  'INTERNAL_CUSTODY != EXTERNAL_ORIGIN',
  'DERIVATIVE_TRANSFORM_f(A) != INDEPENDENT_WITNESS',
  'COVARIANCE_CONTRACTION != INFORMATION_ERASURE',
  'SOFTWARE_CI_GREEN != SCIENTIFIC_QUALIFICATION',
  'MODEL_AGREEMENT != INDEPENDENT_EMPIRICAL_CORROBORATION',
  'ZERO_OBSERVED_FAILURES != ZERO_FAILURE_RATE',
]);

export const WESTERN_HORIZON_CONSTITUTION = Object.freeze({
  schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.western-horizon-lock/v1`,
  golden_egg_status: 'UNEARNED',
  reopen_western_horizon_authority: false,
  successor_stage_authority: false,
  empirical_exteriority_credit: 0,
  temporal_non_retroactivity_enforced: true,
  twin_information_law: 'I(Omega; A) = 0 => I(Omega; f(A) | A) = 0',
  witness_relevance_law: 'I(Omega; X | A) > 0 requires independently admitted exogenous witness X',
  preserved_distinctions: Object.freeze([
    'trace_observability',
    'custody_recoverability',
    'process_identifiability',
    'latent_state_reconstructibility',
    'temporal_non_retroactivity',
    'internal_provenance_vs_empirical_exteriority',
  ]),
});

/**
 * Deterministic canonical JSON serialization (TD613-CJ-1 compatible).
 * Rejects NaN, Infinity, undefined, functions, symbols, and cyclic references.
 */
export function canonicalizeLabJson(value, seen = new WeakSet()) {
  if (value === null) return 'null';
  const t = typeof value;
  if (t === 'boolean') return value ? 'true' : 'false';
  if (t === 'number') {
    if (!Number.isFinite(value)) {
      throw new Error(`CANONICAL_JSON_NON_FINITE_NUMBER: ${String(value)}`);
    }
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (t === 'string') return JSON.stringify(value);
  if (t === 'undefined' || t === 'function' || t === 'symbol') {
    throw new Error(`CANONICAL_JSON_UNSUPPORTED_TYPE: ${t}`);
  }
  if (t === 'bigint') {
    return JSON.stringify(value.toString());
  }
  if (seen.has(value)) {
    throw new Error('CANONICAL_JSON_CYCLE_DETECTED');
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const items = [];
      for (let i = 0; i < value.length; i += 1) {
        if (!(i in value)) throw new Error('CANONICAL_JSON_SPARSE_ARRAY');
        items.push(canonicalizeLabJson(value[i], seen));
      }
      return `[${items.join(',')}]`;
    }
    const keys = Object.keys(value).sort();
    const pairs = [];
    for (const k of keys) {
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (desc && (desc.get || desc.set)) {
        throw new Error(`CANONICAL_JSON_ACCESSOR_FORBIDDEN: ${k}`);
      }
      const v = value[k];
      if (v === undefined) continue;
      pairs.push(`${JSON.stringify(k)}:${canonicalizeLabJson(v, seen)}`);
    }
    return `{${pairs.join(',')}}`;
  } finally {
    seen.delete(value);
  }
}

export function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      deepFreeze(obj[key]);
    }
  }
  return obj;
}

/**
 * Pure WebCrypto SHA-256 hex digest (works identically in Node 22 & browsers).
 */
export async function sha256Hex(input) {
  const str = typeof input === 'string' ? input : canonicalizeLabJson(input);
  const bytes = new TextEncoder().encode(str);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WEBCRYPTO_SUBTLE_UNAVAILABLE');
  }
  const digest = await subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate cryptographically strong 256-bit (32-byte) random salt hex string.
 */
export function generateCommitmentSaltHex(byteLength = 32) {
  if (!Number.isInteger(byteLength) || byteLength < 16) {
    throw new Error('COMMITMENT_SALT_TOO_SHORT: minimum 16 bytes (128 bits), default 32 bytes (256 bits)');
  }
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues) {
    throw new Error('WEBCRYPTO_CSPRNG_UNAVAILABLE');
  }
  const buf = new Uint8Array(byteLength);
  cryptoObj.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Create a domain-separated, salted SHA-256 commitment to concealed ground truth
 * or challenge parameters. Explicitly rejects missing/short salts to prevent
 * dictionary/rainbow attacks against low-entropy ground truth (Section XIV).
 */
export async function createSaltedCommitment({
  domain = 'TD613:RECON_LAB:COMMITMENT:V2',
  payload,
  saltHex = null,
}) {
  if (payload === undefined) {
    throw new Error('COMMITMENT_PAYLOAD_REQUIRED');
  }
  const salt = saltHex ?? generateCommitmentSaltHex(32);
  if (typeof salt !== 'string' || !/^[0-9a-f]{32,}$/i.test(salt)) {
    throw new Error('COMMITMENT_SALT_INVALID: requires >= 128-bit hex salt');
  }
  const canonicalPayload = canonicalizeLabJson(payload);
  const preimage = `${domain}|salt=${salt.toLowerCase()}|payload=${canonicalPayload}`;
  const digest = await sha256Hex(preimage);
  return {
    publicCommitment: Object.freeze({
      schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.salted-commitment/v1`,
      algorithm: 'SHA-256-SALTED-DOMAIN-SEPARATED',
      domain,
      salt_bits: salt.length * 4,
      digest,
      unsalted_prohibited: true,
    }),
    openingSecret: Object.freeze({
      domain,
      saltHex: salt.toLowerCase(),
      canonicalPayload,
    }),
  };
}

/**
 * Independently verify a salted commitment opening.
 */
export async function verifySaltedCommitment(publicCommitment, payload, saltHex) {
  if (!publicCommitment || typeof publicCommitment.digest !== 'string') {
    return { valid: false, reason: 'MISSING_PUBLIC_COMMITMENT' };
  }
  if (typeof saltHex !== 'string' || !/^[0-9a-f]{32,}$/i.test(saltHex)) {
    return { valid: false, reason: 'INVALID_OR_MISSING_SALT' };
  }
  const domain = publicCommitment.domain || 'TD613:RECON_LAB:COMMITMENT:V2';
  const canonicalPayload = canonicalizeLabJson(payload);
  const preimage = `${domain}|salt=${saltHex.toLowerCase()}|payload=${canonicalPayload}`;
  const recomputed = await sha256Hex(preimage);
  const valid = recomputed === publicCommitment.digest;
  return {
    valid,
    reason: valid ? 'COMMITMENT_OPENING_VERIFIED' : 'COMMITMENT_DIGEST_MISMATCH',
    expected_digest: publicCommitment.digest,
    recomputed_digest: recomputed,
  };
}

/**
 * Construct and validate a typed Extended Epistemic World object W.
 */
export function createExtendedEpistemicWorld({
  worldId,
  inputContent,
  inputForm,
  output,
  transmissionDag = null,
  authorshipLabel,
  authorshipStatus = 'SYNTHETIC_AUTHORIZED',
  mechanismId,
  admittedContext = {},
  computationalState = {},
  unobservedInfluences = {},
  temporalOrder = { sequence: 0, t_op: 0, t_inst: 0, predecessor_id: null },
  provenance = { estate: 'SYNTHETIC_FIXTURE', internal_custody_id: null, external_origin_omega: 'UNOBSERVED_SYNTHETIC' },
  relationalStructure = null,
  lawfulJurisdiction = 'SYNTHETIC_EXPERIMENTAL_WORLD',
}) {
  if (!worldId || typeof worldId !== 'string') {
    throw new Error('WORLD_ID_REQUIRED');
  }
  const allowedJurisdictions = new Set([
    'SYNTHETIC_EXPERIMENTAL_WORLD',
    'SELF_AUTHORED_FIXTURE',
    'AUTHORIZED_PARTICIPANT_ARTIFACT',
    'LICENSED_RESEARCH_CORPUS',
  ]);
  if (!allowedJurisdictions.has(lawfulJurisdiction)) {
    throw new Error(`UNLAWFUL_EXPERIMENTAL_JURISDICTION: ${lawfulJurisdiction}`);
  }
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.extended-world/v2`,
    world_id: worldId,
    lawful_jurisdiction: lawfulJurisdiction,
    X_content: inputContent,
    X_form: inputForm,
    Y: output,
    G_dag: transmissionDag,
    A: {
      label: authorshipLabel,
      status: authorshipStatus,
    },
    M: mechanismId,
    C: admittedContext,
    S: computationalState,
    U: unobservedInfluences,
    T: temporalOrder,
    Pi_prov: provenance,
    R_rel: relationalStructure,
  });
}

/**
 * Extract one of the 9 independent reconstruction targets psi_k(W).
 */
export function projectWorldTarget(world, targetKey) {
  if (!RECONSTRUCTION_TARGETS.includes(targetKey)) {
    throw new Error(`UNKNOWN_RECONSTRUCTION_TARGET: ${targetKey}`);
  }
  switch (targetKey) {
    case 'input_content': return world.X_content;
    case 'input_form': return world.X_form;
    case 'output': return world.Y;
    case 'generative_process': return world.M;
    case 'context': return world.C;
    case 'temporal_sequence': return world.T;
    case 'provenance': return world.Pi_prov;
    case 'authorship': return world.A?.label ?? null;
    case 'relational_structure': return world.R_rel;
    default: throw new Error(`UNHANDLED_TARGET: ${targetKey}`);
  }
}

/**
 * Typed observation cell preserving explicit missingness vs observed values.
 */
export function observeField(state, value = null, note = null) {
  if (!Object.values(OBSERVATION_STATES).includes(state)) {
    throw new Error(`INVALID_OBSERVATION_STATE: ${state}`);
  }
  if (state !== OBSERVATION_STATES.OBSERVED && value !== null) {
    throw new Error(`NON_OBSERVED_FIELD_MUST_NOT_CARRY_FABRICATED_VALUE: ${state}`);
  }
  return Object.freeze({ state, value, note });
}

/**
 * Scan any admitted observation packet / log / metadata payload for accidental
 * leakage of ground-truth tokens, hidden secrets, or answer-key paths.
 */
export function scanForGroundTruthLeakage({
  admittedPacket,
  forbiddenTokens = [],
  forbiddenKeys = ['ground_truth', 'answer_key', 'openingSecret', 'saltHex', 'unrevealed_world', 'true_author_secret'],
}) {
  const violations = [];
  const walk = (node, pathStr) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      const lower = node.toLowerCase();
      for (const tok of forbiddenTokens) {
        if (tok && typeof tok === 'string' && tok.length >= 4 && lower.includes(tok.toLowerCase())) {
          violations.push({
            type: 'FORBIDDEN_TOKEN_LEAK',
            path: pathStr,
            token_preview: `${tok.slice(0, 3)}***(${tok.length}ch)`,
          });
        }
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, `${pathStr}[${idx}]`));
      return;
    }
    if (typeof node === 'object') {
      for (const key of Object.keys(node)) {
        const nextPath = pathStr ? `${pathStr}.${key}` : key;
        const lowerKey = key.toLowerCase();
        for (const fk of forbiddenKeys) {
          if (lowerKey === fk.toLowerCase() || lowerKey.includes(fk.toLowerCase())) {
            violations.push({
              type: 'FORBIDDEN_KEY_LEAK',
              path: nextPath,
              key,
            });
          }
        }
        walk(node[key], nextPath);
      }
    }
  };
  walk(admittedPacket, '$');
  return Object.freeze({
    clean: violations.length === 0,
    violation_count: violations.length,
    violations: Object.freeze(violations),
  });
}

// Process-private vaults: ground truth and salts NEVER appear on exported session objects.
const CUSTODIAN_VAULT = new WeakMap();

/**
 * Five-Role Separated Experimental Custody Engine (Section XIV).
 * Enforces strict separation even when a single human executes all roles:
 *   1. Author            -> supplies authorized artifact/world
 *   2. Custodian         -> seals salted SHA-256 commitments in WeakMap vault
 *   3. ApertureController-> constructs sanitized Z & B, runs leakage firewall
 *   4. ReconstructionOp  -> sees ONLY Z, B, and public commitments; commits candidate
 *   5. Evaluator         -> refuses to score before candidate commitment; opens vault
 *                           only post-commitment and appends to non-retroactive ledger.
 */
export function createExperimentalCustodySession({
  challengeId,
  challengeVersion = 'v2.0',
  estate = 'SEALED_QUALIFICATION',
  clock = () => new Date().toISOString(),
}) {
  if (!challengeId || typeof challengeId !== 'string') {
    throw new Error('CHALLENGE_ID_REQUIRED');
  }
  const sessionToken = Object.freeze({ challengeId, challengeVersion, estate });
  const vault = {
    state: 'DRAFT',
    groundTruthWorld: null,
    groundTruthOpening: null,
    parametersOpening: null,
    publicCommitments: null,
    admittedObservation: null,
    forbiddenCanaries: [],
    committedCandidate: null,
    candidateCommitment: null,
    revealed: false,
    evaluationReport: null,
    ledger: [],
    seq: 0,
  };
  CUSTODIAN_VAULT.set(sessionToken, vault);

  const appendLedger = (eventType, details) => {
    vault.seq += 1;
    const entry = Object.freeze({
      sequence: `SEQ_${vault.seq}`,
      timestamp_utc: clock(),
      event_type: eventType,
      challenge_id: challengeId,
      details,
    });
    vault.ledger.push(entry);
    return entry;
  };

  // Role 1: Author
  const author = Object.freeze({
    role: 'AUTHOR',
    supplyArtifact(world, { canaries = [] } = {}) {
      if (vault.state !== 'DRAFT') {
        throw new Error(`ROLE_SEQUENCE_VIOLATION: author may only supply artifact in DRAFT (current=${vault.state})`);
      }
      if (!world || world.schema !== `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.extended-world/v2`) {
        throw new Error('AUTHOR_MUST_SUPPLY_TYPED_EXTENDED_WORLD');
      }
      vault.groundTruthWorld = world;
      vault.forbiddenCanaries = [...canaries];
      appendLedger('AUTHOR_ARTIFACT_STAGED', {
        world_id_redacted: true,
        lawful_jurisdiction: world.lawful_jurisdiction,
        canary_count: canaries.length,
      });
      return Object.freeze({ staged: true, state: vault.state });
    },
  });

  // Role 2: Custodian
  const custodian = Object.freeze({
    role: 'CUSTODIAN',
    async commitChallenge({
      targetProperty,
      experimentalParameters,
      permittedEvidenceManifest,
      evaluationMethodology,
      preregisteredThresholds,
      saltHexGroundTruth = null,
      saltHexParams = null,
    }) {
      if (vault.state !== 'DRAFT' || !vault.groundTruthWorld) {
        throw new Error('CUSTODIAN_REQUIRES_STAGED_AUTHOR_ARTIFACT_IN_DRAFT');
      }
      if (!RECONSTRUCTION_TARGETS.includes(targetProperty)) {
        throw new Error(`INVALID_TARGET_PROPERTY: ${targetProperty}`);
      }
      const targetGroundTruth = projectWorldTarget(vault.groundTruthWorld, targetProperty);
      const gtCommit = await createSaltedCommitment({
        domain: 'TD613:RECON_LAB:GROUND_TRUTH:V2',
        payload: {
          challenge_id: challengeId,
          target_property: targetProperty,
          ground_truth_target: targetGroundTruth,
          world: vault.groundTruthWorld,
        },
        saltHex: saltHexGroundTruth,
      });
      const paramPayload = {
        challenge_id: challengeId,
        challenge_version: challengeVersion,
        estate,
        target_property: targetProperty,
        experimental_parameters: experimentalParameters,
        permitted_evidence_manifest: permittedEvidenceManifest,
        evaluation_methodology: evaluationMethodology,
        preregistered_thresholds: preregisteredThresholds,
      };
      const paramCommit = await createSaltedCommitment({
        domain: 'TD613:RECON_LAB:PARAMETERS:V2',
        payload: paramPayload,
        saltHex: saltHexParams,
      });
      vault.groundTruthOpening = gtCommit.openingSecret;
      vault.parametersOpening = paramCommit.openingSecret;
      vault.publicCommitments = deepFreeze({
        challenge_id: challengeId,
        challenge_version: challengeVersion,
        estate,
        target_property: targetProperty,
        ground_truth_commitment: gtCommit.publicCommitment,
        parameters_commitment: paramCommit.publicCommitment,
        parameters_public: paramPayload,
      });
      vault.state = 'COMMITTED';
      appendLedger('CUSTODIAN_COMMITTED', {
        ground_truth_digest: gtCommit.publicCommitment.digest,
        parameters_digest: paramCommit.publicCommitment.digest,
        target_property: targetProperty,
      });
      return vault.publicCommitments;
    },
  });

  // Role 3: Aperture Controller
  const apertureController = Object.freeze({
    role: 'APERTURE_CONTROLLER',
    async admitObservation(apertureFn, { authorizedSideInfo = null, filenameLabel = 'blind-packet.json', extraMetadata = {} } = {}) {
      if (vault.state !== 'COMMITTED') {
        throw new Error(`APERTURE_REQUIRES_COMMITTED_STATE: current=${vault.state}`);
      }
      if (typeof apertureFn !== 'function') {
        throw new Error('APERTURE_FUNCTION_REQUIRED');
      }
      const rawZ = apertureFn(vault.groundTruthWorld);
      const packet = {
        schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.admitted-observation/v1`,
        challenge_id: challengeId,
        challenge_version: challengeVersion,
        estate,
        filename_label: filenameLabel,
        target_property: vault.publicCommitments.target_property,
        ground_truth_commitment: vault.publicCommitments.ground_truth_commitment,
        parameters_commitment: vault.publicCommitments.parameters_commitment,
        observation_Z: rawZ,
        authorized_side_info_B: authorizedSideInfo,
        metadata: extraMetadata,
      };
      // Isolation firewall: ensure NO ground-truth secret, salt, forbidden key, or canary leaked into Z, B, filename, or metadata!
      const leakScan = scanForGroundTruthLeakage({
        admittedPacket: {
          filename_label: packet.filename_label,
          observation_Z: packet.observation_Z,
          authorized_side_info_B: packet.authorized_side_info_B,
          metadata: packet.metadata,
        },
        forbiddenTokens: [
          ...vault.forbiddenCanaries,
          vault.groundTruthOpening.saltHex,
          vault.parametersOpening.saltHex,
        ],
      });
      const commitTokenScan = scanForGroundTruthLeakage({
        admittedPacket: {
          ground_truth_commitment: packet.ground_truth_commitment,
          parameters_commitment: packet.parameters_commitment,
        },
        forbiddenTokens: [
          ...vault.forbiddenCanaries,
          vault.groundTruthOpening.saltHex,
          vault.parametersOpening.saltHex,
        ],
        forbiddenKeys: ['openingSecret', 'saltHex', 'answer_key', 'unrevealed_world', 'true_author_secret'],
      });
      if (!leakScan.clean || !commitTokenScan.clean) {
        const allViolations = [...leakScan.violations, ...commitTokenScan.violations];
        appendLedger('APERTURE_LEAKAGE_BLOCKED', {
          violation_count: allViolations.length,
          violations: allViolations,
        });
        throw new Error(`ISOLATION_BARRIER_BREACH_BLOCKED: ${JSON.stringify(allViolations)}`);
      }
      const admittedDigest = await sha256Hex(packet);
      vault.admittedObservation = deepFreeze({ ...packet, admitted_packet_digest: admittedDigest });
      vault.state = 'ADMITTED';
      appendLedger('APERTURE_OBSERVATION_ADMITTED', {
        admitted_packet_digest: admittedDigest,
        leak_scan_clean: true,
      });
      return vault.admittedObservation;
    },
  });

  // Role 4: Reconstruction Operator (isolated — zero vault ground-truth accessor)
  const reconstructionOperator = Object.freeze({
    role: 'RECONSTRUCTION_OPERATOR',
    getAdmittedObservation() {
      if (!vault.admittedObservation) {
        throw new Error('NO_OBSERVATION_ADMITTED_YET');
      }
      return vault.admittedObservation;
    },
    async commitReconstruction(candidateReceipt, { saltHex = null } = {}) {
      if (vault.state !== 'ADMITTED') {
        throw new Error(`OPERATOR_COMMIT_REQUIRES_ADMITTED_STATE: current=${vault.state}`);
      }
      if (!candidateReceipt || typeof candidateReceipt !== 'object') {
        throw new Error('CANDIDATE_RECONSTRUCTION_RECEIPT_REQUIRED');
      }
      const candCommit = await createSaltedCommitment({
        domain: 'TD613:RECON_LAB:CANDIDATE:V2',
        payload: candidateReceipt,
        saltHex,
      });
      vault.committedCandidate = deepFreeze(JSON.parse(canonicalizeLabJson(candidateReceipt)));
      vault.candidateCommitment = candCommit.publicCommitment;
      vault.state = 'RECONSTRUCTION_COMMITTED';
      appendLedger('RECONSTRUCTION_COMMITTED', {
        candidate_digest: candCommit.publicCommitment.digest,
        recovery_mode: candidateReceipt.recovery_mode ?? 'UNSPECIFIED',
      });
      return candCommit.publicCommitment;
    },
  });

  // Role 5: Independent Evaluator (refuses reveal until candidate is committed!)
  const evaluator = Object.freeze({
    role: 'EVALUATOR',
    async revealAndScore(scorerFn) {
      if (vault.state !== 'RECONSTRUCTION_COMMITTED') {
        throw new Error(`PREMATURE_REVEAL_FORBIDDEN: candidate must be committed before reveal (current=${vault.state})`);
      }
      if (typeof scorerFn !== 'function') {
        throw new Error('EVALUATOR_SCORER_FUNCTION_REQUIRED');
      }
      const targetProperty = vault.publicCommitments.target_property;
      const targetGroundTruth = projectWorldTarget(vault.groundTruthWorld, targetProperty);
      const verification = await verifySaltedCommitment(
        vault.publicCommitments.ground_truth_commitment,
        {
          challenge_id: challengeId,
          target_property: targetProperty,
          ground_truth_target: targetGroundTruth,
          world: vault.groundTruthWorld,
        },
        vault.groundTruthOpening.saltHex,
      );
      if (!verification.valid) {
        throw new Error(`GROUND_TRUTH_COMMITMENT_VERIFICATION_FAILED: ${verification.reason}`);
      }
      vault.revealed = true;
      vault.state = 'REVEALED';
      appendLedger('GROUND_TRUTH_REVEALED', {
        commitment_verified: true,
        blind_evidence_exhausted: true,
      });
      const score = scorerFn({
        groundTruthWorld: vault.groundTruthWorld,
        targetProperty,
        targetGroundTruth,
        admittedObservation: vault.admittedObservation,
        candidateReceipt: vault.committedCandidate,
        preregisteredThresholds: vault.publicCommitments.parameters_public.preregistered_thresholds,
      });
      const report = deepFreeze({
        schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.blind-evaluation-report/v1`,
        challenge_id: challengeId,
        estate_before_reveal: estate,
        post_reveal_status: 'DEV_INHERITANCE_ONLY_BLIND_EXHAUSTED',
        commitment_verification: verification,
        candidate_commitment: vault.candidateCommitment,
        score,
        western_horizon_lock: WESTERN_HORIZON_CONSTITUTION,
      });
      vault.evaluationReport = report;
      vault.state = 'SCORED';
      appendLedger('EVALUATION_SCORED', {
        passed: Boolean(score?.passed),
      });
      return report;
    },
  });

  return Object.freeze({
    sessionToken,
    author,
    custodian,
    apertureController,
    reconstructionOperator,
    evaluator,
    inspectState() {
      return Object.freeze({
        challenge_id: challengeId,
        state: vault.state,
        revealed: vault.revealed,
        blind_evidence_exhausted: vault.revealed,
        ledger_length: vault.ledger.length,
        ledger: Object.freeze([...vault.ledger]),
      });
    },
  });
}

/**
 * Audit append-only non-retroactivity using TD613's inherited Temporal Custodian.
 */
export function verifyNonRetroactiveLedger(entries, baselineEntries = null) {
  const toCustodianEntry = (entry, idx) => ({
    entry_id: `${entry.challenge_id || 'recon-lab'}.${entry.sequence || `SEQ_${idx + 1}`}`.replace(/[^A-Za-z0-9_.:-]/g, '_'),
    t_sequence: entry.sequence || `SEQ_${idx + 1}`,
    timestamp: entry.timestamp_utc,
    state: entry.event_type || 'RECORDED',
    observation: entry.details ? JSON.stringify(entry.details).slice(0, 1900) : 'none',
    registered_event: entry.event_type || 'RECORDED',
    authority: 'LOCAL_CUSTODIAN_AUDIT_ONLY',
    retroactive_rewrite_forbidden: true,
    later_reinterpretation_allowed: true,
  });
  const current = entries.map(toCustodianEntry);
  const baseline = Array.isArray(baselineEntries) && baselineEntries.length > 0
    ? baselineEntries.map(toCustodianEntry)
    : null;
  const audit = auditTemporalLedgerNonRetroactivity(current, baseline);
  return deepFreeze({
    ...audit,
    non_retroactive_integrity_valid: audit.is_valid === true,
  });
}

/**
 * Executable Isolation & Leakage Test Battery (Section XIV / Gate B).
 * Deliberately injects 6 leakage channels (filename, metadata, shared cache/log,
 * unsalted low-entropy brute-force vulnerability, premature reveal attempt, and
 * answer-key field injection) and verifies every barrier fails closed.
 */
export async function runIsolationLeakageAudit() {
  const checks = [];
  const secretCanary = 'SECRET_AUTHOR_CANARY_9941';
  const world = createExtendedEpistemicWorld({
    worldId: 'iso-test-01',
    inputContent: 'water balance ledger',
    inputForm: `exact text containing ${secretCanary}`,
    output: 'sanitized abstract',
    authorshipLabel: 'AUTH_ALPHA',
    mechanismId: 'M_DET',
    temporalOrder: { sequence: 1, t_op: 10, t_inst: 12, predecessor_id: null },
  });

  // 1. Filename leak trap
  {
    const s = createExperimentalCustodySession({ challengeId: 'iso-filename-trap' });
    s.author.supplyArtifact(world, { canaries: [secretCanary, 'AUTH_ALPHA'] });
    await s.custodian.commitChallenge({
      targetProperty: 'authorship',
      experimentalParameters: { mode: 'isolation-test' },
      permittedEvidenceManifest: ['output_only'],
      evaluationMethodology: 'exact',
      preregisteredThresholds: {},
    });
    let blocked = false;
    try {
      await s.apertureController.admitObservation((w) => ({ output: w.Y }), {
        filenameLabel: 'sample_AUTH_ALPHA_groundtruth.json',
      });
    } catch (err) {
      blocked = String(err.message).includes('ISOLATION_BARRIER_BREACH_BLOCKED');
    }
    checks.push({ id: 'ISO-01-FILENAME-LEAK', passed: blocked, detail: 'Filename carrying authorship label blocked fail-closed.' });
  }

  // 2. Metadata / log / cache leak trap
  {
    const s = createExperimentalCustodySession({ challengeId: 'iso-metadata-trap' });
    s.author.supplyArtifact(world, { canaries: [secretCanary] });
    await s.custodian.commitChallenge({
      targetProperty: 'input_form',
      experimentalParameters: { mode: 'isolation-test' },
      permittedEvidenceManifest: ['output_only'],
      evaluationMethodology: 'exact',
      preregisteredThresholds: {},
    });
    let blocked = false;
    try {
      await s.apertureController.admitObservation((w) => ({ output: w.Y }), {
        extraMetadata: { debug_cache_log: `trace=${secretCanary}` },
      });
    } catch (err) {
      blocked = String(err.message).includes('ISOLATION_BARRIER_BREACH_BLOCKED');
    }
    checks.push({ id: 'ISO-02-METADATA-CACHE-LEAK', passed: blocked, detail: 'Debug cache/log metadata carrying ground-truth canary blocked.' });
  }

  // 3. Forbidden key leak trap (ground_truth / answer_key field)
  {
    const s = createExperimentalCustodySession({ challengeId: 'iso-key-trap' });
    s.author.supplyArtifact(world, { canaries: [secretCanary] });
    await s.custodian.commitChallenge({
      targetProperty: 'authorship',
      experimentalParameters: { mode: 'isolation-test' },
      permittedEvidenceManifest: ['output_only'],
      evaluationMethodology: 'exact',
      preregisteredThresholds: {},
    });
    let blocked = false;
    try {
      await s.apertureController.admitObservation((w) => ({ output: w.Y, answer_key: 'hidden' }));
    } catch (err) {
      blocked = String(err.message).includes('ISOLATION_BARRIER_BREACH_BLOCKED');
    }
    checks.push({ id: 'ISO-03-ANSWER-KEY-FIELD', passed: blocked, detail: 'Forbidden answer_key field rejected by aperture firewall.' });
  }

  // 4. Premature reveal before candidate commitment
  {
    const s = createExperimentalCustodySession({ challengeId: 'iso-premature-reveal' });
    s.author.supplyArtifact(world, { canaries: [secretCanary] });
    await s.custodian.commitChallenge({
      targetProperty: 'authorship',
      experimentalParameters: { mode: 'isolation-test' },
      permittedEvidenceManifest: ['output_only'],
      evaluationMethodology: 'exact',
      preregisteredThresholds: {},
    });
    await s.apertureController.admitObservation((w) => ({ output: w.Y }));
    let blocked = false;
    try {
      await s.evaluator.revealAndScore(() => ({ passed: true }));
    } catch (err) {
      blocked = String(err.message).includes('PREMATURE_REVEAL_FORBIDDEN');
    }
    checks.push({ id: 'ISO-04-PREMATURE-REVEAL', passed: blocked, detail: 'Evaluator refused ground-truth reveal before candidate commitment.' });
  }

  // 5. Low-entropy salted commitment indistinguishability (two identical binary bits produce distinct digests)
  {
    const c1 = await createSaltedCommitment({ payload: { bit: 0 } });
    const c2 = await createSaltedCommitment({ payload: { bit: 0 } });
    const unsaltedHashOf0 = await sha256Hex({ bit: 0 });
    const distinctFromEachOther = c1.publicCommitment.digest !== c2.publicCommitment.digest;
    const distinctFromUnsalted = c1.publicCommitment.digest !== unsaltedHashOf0;
    let shortSaltRejected = false;
    try {
      await createSaltedCommitment({ payload: { bit: 0 }, saltHex: 'abcd' });
    } catch (err) {
      shortSaltRejected = String(err.message).includes('COMMITMENT_SALT_INVALID');
    }
    checks.push({
      id: 'ISO-05-SALTED-LOW-ENTROPY-CONCEALMENT',
      passed: distinctFromEachOther && distinctFromUnsalted && shortSaltRejected,
      detail: '256-bit CSPRNG salt prevents dictionary guessing of low-entropy ground truth; short/unsalted rejected.',
    });
  }

  // 6. Operator object surface carries zero ground-truth references
  {
    const s = createExperimentalCustodySession({ challengeId: 'iso-operator-vault' });
    s.author.supplyArtifact(world, { canaries: [secretCanary] });
    await s.custodian.commitChallenge({
      targetProperty: 'authorship',
      experimentalParameters: { mode: 'isolation-test' },
      permittedEvidenceManifest: ['output_only'],
      evaluationMethodology: 'exact',
      preregisteredThresholds: {},
    });
    await s.apertureController.admitObservation((w) => ({ output: w.Y }));
    const opJson = JSON.stringify({
      operatorKeys: Object.keys(s.reconstructionOperator),
      admitted: s.reconstructionOperator.getAdmittedObservation(),
      state: s.inspectState(),
    });
    const noSecretInSurface = !opJson.includes(secretCanary) && !opJson.includes('AUTH_ALPHA');
    checks.push({
      id: 'ISO-06-OPERATOR-SURFACE-ISOLATION',
      passed: noSecretInSurface,
      detail: 'WeakMap vault keeps ground truth and salts unreachable from operator/state inspection surfaces.',
    });
  }

  const allPassed = checks.every((c) => c.passed);
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.isolation-audit/v1`,
    passed: allPassed,
    passed_count: checks.filter((c) => c.passed).length,
    total_count: checks.length,
    checks,
  });
}

// ============================================================================
// V2.1 RESTITUTION: DUAL-DIGEST CONTRACT (DEF-01), AUTHENTICATED PARTICIPANT
// SIGNATURES, AND EXPLICIT TRUST-BOUNDARY ASSESSMENT (DEF-10)
// ============================================================================

/**
 * Dual-Digest Receipt Envelope (Section IV / DEF-01 repair):
 * Strictly separates:
 *  1. `canonical_scientific_sha256` — deterministic digest over exact experiment
 *     specification, implementation revision tag, and reproducible scientific content
 *     (ZERO wall-clock timestamps or elapsed_ms timings).
 *  2. `execution_receipt_sha256` — complete execution digest binding the canonical
 *     scientific digest together with wall-clock elapsed_ms, dromological timings,
 *     runtime version, and execution provenance (preserving Time as evidence).
 */
export async function buildDualDigestEnvelope({
  specificationVersion,
  implementationVersion = RECONSTRUCTION_LAB_VERSION,
  scientificContent,
  executionMetadata = {},
}) {
  if (!specificationVersion || typeof specificationVersion !== 'string') {
    throw new Error('DUAL_DIGEST_SPECIFICATION_VERSION_REQUIRED');
  }
  const canonicalPayload = {
    digest_scope: 'CANONICAL_SCIENTIFIC_CONTENT_ONLY',
    specification_version: specificationVersion,
    implementation_version: implementationVersion,
    scientific_content: scientificContent,
  };
  const canonicalScientificSha256 = await sha256Hex(canonicalPayload);

  const executionPayload = {
    digest_scope: 'COMPLETE_EXECUTION_RECEIPT_WITH_TEMPORAL_EVIDENCE',
    canonical_scientific_sha256: canonicalScientificSha256,
    specification_version: specificationVersion,
    implementation_version: implementationVersion,
    execution_metadata: executionMetadata,
  };
  const executionReceiptSha256 = await sha256Hex(executionPayload);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.dual-digest-envelope/v1`,
    specification_version: specificationVersion,
    implementation_version: implementationVersion,
    canonical_scientific_sha256: canonicalScientificSha256,
    execution_receipt_sha256: executionReceiptSha256,
    digest_scope_contract: {
      canonical_scientific_sha256_excludes_wall_clock: true,
      execution_receipt_sha256_preserves_temporal_evidence: true,
      temporal_measurements_preserved_not_erased: true,
    },
    scientific_content: scientificContent,
    execution_metadata: executionMetadata,
  });
}

/**
 * Independently verify both digest surfaces of a Dual-Digest Envelope.
 */
export async function verifyDualDigestEnvelope(envelope) {
  const errors = [];
  if (!envelope || envelope.schema !== `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.dual-digest-envelope/v1`) {
    return deepFreeze({ valid: false, canonical_valid: false, execution_valid: false, errors: ['INVALID_DUAL_DIGEST_SCHEMA'] });
  }
  const expectedCanonical = await sha256Hex({
    digest_scope: 'CANONICAL_SCIENTIFIC_CONTENT_ONLY',
    specification_version: envelope.specification_version,
    implementation_version: envelope.implementation_version,
    scientific_content: envelope.scientific_content,
  });
  const canonicalValid = expectedCanonical === envelope.canonical_scientific_sha256;
  if (!canonicalValid) errors.push('CANONICAL_SCIENTIFIC_SHA256_MISMATCH');

  const expectedExecution = await sha256Hex({
    digest_scope: 'COMPLETE_EXECUTION_RECEIPT_WITH_TEMPORAL_EVIDENCE',
    canonical_scientific_sha256: envelope.canonical_scientific_sha256,
    specification_version: envelope.specification_version,
    implementation_version: envelope.implementation_version,
    execution_metadata: envelope.execution_metadata,
  });
  const executionValid = expectedExecution === envelope.execution_receipt_sha256;
  if (!executionValid) errors.push('EXECUTION_RECEIPT_SHA256_MISMATCH');

  return deepFreeze({
    valid: canonicalValid && executionValid,
    canonical_valid: canonicalValid,
    execution_valid: executionValid,
    recomputed_canonical_sha256: expectedCanonical,
    recomputed_execution_sha256: expectedExecution,
    errors,
  });
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return globalThis.btoa(bin);
}

function base64ToBytes(b64) {
  const bin = globalThis.atob(String(b64));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Generate a pure-WebCrypto ECDSA P-256 participant keypair (JWK export) for
 * authenticated Salon commitments (Section III). Private key stays strictly
 * local with the participant; public key is shared for verification.
 */
export async function createAuthenticatedParticipantIdentity(participantId) {
  if (!participantId || typeof participantId !== 'string') {
    throw new Error('PARTICIPANT_ID_REQUIRED');
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('WEBCRYPTO_SUBTLE_UNAVAILABLE');
  const kp = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const publicKeyJwk = await subtle.exportKey('jwk', kp.publicKey);
  const privateKeyJwk = await subtle.exportKey('jwk', kp.privateKey);
  const keyFingerprint = (await sha256Hex({ crv: publicKeyJwk.crv, x: publicKeyJwk.x, y: publicKeyJwk.y })).slice(0, 16);
  return {
    publicIdentity: deepFreeze({
      schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.participant-public-identity/v1`,
      participant_id: participantId,
      algorithm: 'ECDSA-P256-SHA256',
      key_fingerprint: keyFingerprint,
      public_key_jwk: publicKeyJwk,
    }),
    privateKeyLocalOnly: deepFreeze({
      participant_id: participantId,
      key_fingerprint: keyFingerprint,
      private_key_jwk: privateKeyJwk,
      confidentiality_warning: 'KEEP_STRICTLY_LOCAL_NEVER_EMBED_IN_PORTABLE_PACKETS',
    }),
  };
}

/**
 * Sign a canonical JSON payload with an ECDSA P-256 private JWK under an explicit domain.
 */
export async function signCanonicalPayload({ privateKeyJwk, participantId, domain, payload }) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('WEBCRYPTO_SUBTLE_UNAVAILABLE');
  const key = await subtle.importKey('jwk', privateKeyJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const message = `${domain}|signer=${participantId}|payload=${canonicalizeLabJson(payload)}`;
  const sigBuf = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(message));
  const payloadDigest = await sha256Hex(payload);
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.authenticated-signature/v1`,
    algorithm: 'ECDSA-P256-SHA256',
    domain,
    signer_id: participantId,
    payload_sha256: payloadDigest,
    signature_b64: bytesToBase64(new Uint8Array(sigBuf)),
  });
}

/**
 * Verify an ECDSA P-256 signature against a declared public key JWK and payload.
 */
export async function verifyCanonicalSignature({ publicKeyJwk, signatureEnvelope, payload }) {
  try {
    if (!publicKeyJwk || !signatureEnvelope || signatureEnvelope.algorithm !== 'ECDSA-P256-SHA256') {
      return deepFreeze({ valid: false, reason: 'INVALID_SIGNATURE_ENVELOPE' });
    }
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error('WEBCRYPTO_SUBTLE_UNAVAILABLE');
    const key = await subtle.importKey('jwk', publicKeyJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const message = `${signatureEnvelope.domain}|signer=${signatureEnvelope.signer_id}|payload=${canonicalizeLabJson(payload)}`;
    const ok = await subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      base64ToBytes(signatureEnvelope.signature_b64),
      new TextEncoder().encode(message),
    );
    const payloadDigest = await sha256Hex(payload);
    const digestMatches = payloadDigest === signatureEnvelope.payload_sha256;
    return deepFreeze({
      valid: Boolean(ok && digestMatches),
      reason: ok && digestMatches ? 'SIGNATURE_VERIFIED' : 'SIGNATURE_OR_DIGEST_MISMATCH',
      signer_id: signatureEnvelope.signer_id,
    });
  } catch (err) {
    return deepFreeze({ valid: false, reason: `SIGNATURE_VERIFICATION_ERROR:${err.message}` });
  }
}

/**
 * Explicit Trust-Boundary Assessment (V2.1 Section III / DEF-10):
 * Documents honestly what WeakMap isolation provides vs what requires OS-process
 * or cross-party offline cryptographic custody.
 */
export const TRUST_BOUNDARY_ASSESSMENT = deepFreeze({
  schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.trust-boundary-assessment/v1`,
  levels: [
    {
      level: 'L1_IN_PROCESS_WEAKMAP',
      mechanism: 'Module-private WeakMap vault inside createExperimentalCustodySession()',
      sufficient_for: 'Preventing accidental API-surface leakage, premature reveal bugs, and caller key-enumeration inside honest single-process unit tests.',
      insufficient_for: 'Adversarial or unrestricted operators sharing the same Node/browser process (debugger, heap inspection, shared globals, or source access to inline fixtures).',
      verdict: 'APPLICATION_LEVEL_ABSTRACTION_ONLY',
    },
    {
      level: 'L2_OS_SUBPROCESS_ISOLATION',
      mechanism: 'Child process worker (scripts/run-reconstruction-lab-isolated-operator.mjs) receiving ONLY canonical portable observation JSON over stdin with scrubbed environment and zero access to ground-truth files or salts.',
      sufficient_for: 'Automated local qualification where the reconstruction operator process cannot read custodian vaults or concealed answer keys in parent memory.',
      insufficient_for: 'Preventing a human operator who controls the host machine from reading local custodian files, or authenticating external wall-clock chronology.',
      verdict: 'STRONG_LOCAL_AUTOMATED_BOUNDARY',
    },
    {
      level: 'L3_CROSS_PARTY_OFFLINE_CUSTODY',
      mechanism: 'Independent human Custodian (Tawanna / O\'Malley / Atilla) retains 256-bit salts + ground truth strictly offline; exchanges salted commitments + ECDSA P-256 signatures + optional external witness anchors (e.g. Git commit / RFC-3161 / third-party log) prior to revelation.',
      sufficient_for: 'Genuine blind scientific qualification across independent participants and apparatuses.',
      insufficient_for: 'External physical origin proof (Western Horizon exteriority remains I(Omega; f(A)|A) = 0 without exogenous witness).',
      verdict: 'REQUIRED_FOR_BLIND_SCIENTIFIC_QUALIFICATION',
    },
  ],
  internal_hash_non_equivalence_law: 'Internal SHA-256 digests and packet state strings establish byte consistency only; they do NOT establish external historical chronology or participant identity without independently witnessed timestamps and authenticated keys.',
});
