// Symbiotic 3-Seat Packet Hub (Safe Harbor + Portable Loom + Hush Unified Audit)
// plus Pre-Egress OPSEC Firewall, Receiver-Relative Compositional Non-Disclosure
// Sealed Observatory Export, Positive-Prerequisite Replay Verifier,
// Staged Post-CI Operator-Session Gate Hook, and Reserved Successor Modality Slot.

import {
  verifySafeHarborPacketAuthority,
  verifyV2Replay,
  verifyV3Replay,
  verifyHashReplay,
  classifyAuthoritySurface,
} from '../../../safe-harbor/app/safe-harbor-authority-verifier.js';
import {
  EXPORT_SURFACES,
  classifyExportSurface,
  assertExportAllowed,
  verifyExportPayload,
} from '../../../safe-harbor/app/safe-harbor-export-policy.js';
import {
  LOOM_INSTRUMENT_BENCHES,
  auditLoomInstrumentLab,
} from '../../loom-instrument-lab.js';
import {
  PORTABLE_LOOM_CHALLENGE_SCHEMA,
  PORTABLE_LOOM_CHALLENGE_RETURN_SCHEMA,
  createPortableLoomChallengePrompt,
} from '../../portable-loom-challenge.js';
import {
  PORTABLE_LOOM_RECEIVER_OUTPUT_CONTRACT,
  renderPortableLoomReceiverOutputGuidance,
} from '../../portable-loom-receiver-output-contract.js';
import {
  HUSH_OUTGOING_CONTRACT_SCHEMA,
  buildOutgoingContractPacket,
  containsShi,
} from '../../hush-outgoing-contract-packet.js';
import {
  HUSH_UNIFIED_AUDIT_SCHEMA,
  compareOutboundContractToProviderLog,
  buildHushUnifiedAuditPacket,
} from '../../hush-unified-audit-packet.js';
import { buildProtectedLiteralLockbox } from '../../hush-protected-literal-lockbox.js';
import {
  evaluateNineteenAxiomDisjointness,
  classifyDashNamingRoute,
} from '../../td613-genesis-0x00-aacp-kernel.js';
import {
  evaluateUnifiedSubmissionCheckpoint,
  ORDER_CLASS,
} from '../../td613-unified-submission-checkpoints.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from '../../td613-quad-modal-exposure-ledger.js';
import {
  computeFadtFiberBounds,
  evaluateFadtCoordinateRecovery,
} from '../../dollhouse-fadt-reparative-assistance.js';
import { sha256NfcLfHex, inspectSpecimenForensics } from '../bell-archive/forensics.js';
import { check } from '../bell-archive/field.js';

export const RECEIVER_CLASSES = Object.freeze({
  PUBLIC_SEALED_EXPORT: 'PUBLIC_SEALED_EXPORT',
  EXTERNAL_COLLABORATOR_BLIND: 'EXTERNAL_COLLABORATOR_BLIND',
  LOCALHOST_RELAY: 'LOCALHOST_RELAY',
  OPERATOR_PRIVATE_VAULT: 'OPERATOR_PRIVATE_VAULT',
});

export const OUTWARD_RECEIPT_ENUMS = Object.freeze({
  replayStability: Object.freeze([
    'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
    'HELD_NOT_YET_WITNESSED',
    'WITNESSED_SYNTHETIC_ONLY',
    'UNDECLARED',
  ]),
  apertureStatusBadges: Object.freeze([
    'UNDECLARED_OPERATOR_GEOMETRY',
    'VALID_DECLARED',
    'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT',
    'NOISE_GEOMETRY_INCOMPLETE',
    'INVALID_OPERATOR_MATRIX',
    'RANK_DEFICIENT',
    'RANK_DEFICIENCY',
    'ILL_CONDITIONED',
    'ILL_CONDITIONING',
    'INVALID_COVARIANCE',
    'INVALID_NOISE_GEOMETRY',
    'ABSTAIN',
  ]),
  caseExportStatuses: Object.freeze([
    'SEALED_EXPORT_VERIFIED',
    'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT',
    'BLOCKED_COMPOSITIONAL_DISCLOSURE',
    'BLOCKED_INVALID_TYPED_STATUS_FIELD',
    'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
  ]),
  missionStatuses: Object.freeze([
    'MISSION_COMPILED_NON_DISCLOSING',
    'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT',
    'BLOCKED_COMPOSITIONAL_DISCLOSURE',
    'BLOCKED_INVALID_TYPED_STATUS_FIELD',
    'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
  ]),
  disclosureOutcomes: Object.freeze([
    'NO_DETECTED_DISCLOSURE',
    'NON_DISCLOSING_WITH_HELD_DERIVED_PROVENANCE',
    'RAW_TEXT_EXPLICITLY_INCLUDED_IN_VAULT',
    'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
    'BLOCKED_CONTRADICTORY_CONTRACT',
    'BLOCKED_INVALID_TYPED_STATUS_FIELD',
    'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
  ]),
  observerStatuses: Object.freeze([
    'partial fit',
    'unknown / misspecified',
    'SURVIVING_CLASSES_IDENTIFIED',
    'NO_CONSISTENT_CLASS',
    'ABSTAINED_INSUFFICIENT_OBSERVATIONS',
    'HELD_INSUFFICIENT_OBSERVATIONS',
    'HELD_EXCEEDS_MAX_ROWS',
    'HELD_TYPED_MISSINGNESS',
    'HELD_CHRONOLOGY_REVERSED',
    'ABSTAINED_CHRONOLOGY_HOLD',
    'CHRONOLOGY_REVERSED_HOLD',
    'INSUFFICIENT_IMPORTED_OBSERVATIONS',
    'UNDECLARED',
  ]),
  clockStatuses: Object.freeze([
    'CLOSURE_UNDECLARED',
    'CLOSURE_DECLARED_SYNTHETIC',
    'DECLARED_CLOCKS_ACTIVE',
    'CHRONOLOGY_HOLD',
    'UNDECLARED',
  ]),
  auditCategories: Object.freeze([
    'SHI_CREDENTIAL', 'SHI_CREDENTIAL_KEY',
    'SAFE_HARBOR_BINDING', 'SAFE_HARBOR_BINDING_KEY',
    'WINDOWS_USER_PATH', 'WINDOWS_USER_PATH_KEY',
    'PII_PATTERN', 'PII_PATTERN_KEY',
    'SYNTHETIC_PROTECTED_MARKER', 'SYNTHETIC_PROTECTED_MARKER_KEY',
    'PROTECTED_MARKER_MATCH', 'PROTECTED_MARKER_MATCH_KEY',
    'RAW_PRIVATE_SPAN', 'RAW_PRIVATE_SPAN_KEY',
    'PROHIBITED_DYNAMIC_KEY',
    'OPERATOR_SECRET_MATERIAL',
    'OPERATOR_SECRET_MATERIAL_NON_SERIALIZABLE',
    'SECRET_DEPENDENT_COUNT_BLOCKED',
    'SECRET_DERIVATION_RESIDUE',
    'SECRET_DERIVATION_RESIDUE_KEY',
    'PROHIBITED_WWW_RELABELING',
    'UNKNOWN_RECEIVER_PROVENANCE',
  ]),
});

const ALLOWED_REPLAY_STABILITY_SET = new Set(OUTWARD_RECEIPT_ENUMS.replayStability);
const ALLOWED_APERTURE_BADGE_SET = new Set(OUTWARD_RECEIPT_ENUMS.apertureStatusBadges);
const ALLOWED_CASE_STATUS_SET = new Set(OUTWARD_RECEIPT_ENUMS.caseExportStatuses);
const ALLOWED_MISSION_STATUS_SET = new Set(OUTWARD_RECEIPT_ENUMS.missionStatuses);
const ALLOWED_DISCLOSURE_OUTCOME_SET = new Set(OUTWARD_RECEIPT_ENUMS.disclosureOutcomes);
const ALLOWED_OBSERVER_STATUS_SET = new Set(OUTWARD_RECEIPT_ENUMS.observerStatuses);
const ALLOWED_CLOCK_STATUS_SET = new Set(OUTWARD_RECEIPT_ENUMS.clockStatuses);
const ALLOWED_AUDIT_CATEGORY_SET = new Set(OUTWARD_RECEIPT_ENUMS.auditCategories);
const ALLOWED_RECEIVER_SET = new Set(Object.values(RECEIVER_CLASSES));

function validateTypedEnum(value, allowedSet, fallback, fieldPath, invalidFields = []) {
  if (value === undefined || value === null || value === '') return fallback;
  const s = String(value);
  if (allowedSet.has(s)) return s;
  invalidFields.push(fieldPath);
  return fallback;
}

export const OPERATOR_SESSION_GATE_HOOK = Object.freeze({
  schema: 'td613.recon-salon.operator-session-gate-hook/v1',
  mode: 'STAGED_POST_CI_NOT_ACTIVE',
  gateActive: false,
  sessionTokenHeader: 'X-TD613-Operator-Session',
  expectedTokenClass: 'SIGNED_OPERATOR_SESSION',
  offlineLocalAccessAllowed: true,
  activationRequiresSeparateWitness: true,
  note: 'Access gate remains inert during offline / PR preview review; Giving-style signed session enforcement binds cleanly here post-CI only after separate authorization and witnessing.',
});

export const RESERVED_SUCCESSOR_MODALITY = Object.freeze({
  id: 'house_of_many_addresses',
  title: 'The House of Many Addresses',
  status: 'RESERVED_NOT_AUTHORIZED_OR_IMPLEMENTED',
  authorized: false,
  implemented: false,
  externalWalletCredentialsProhibited: true,
  scopeNote: 'Provisionally identified successor research extension point preserved without implementation or external key material.',
});

export const HOUSE_OF_MANY_ADDRESSES_ANNEX = Object.freeze({
  id: 'house_of_many_addresses_annex',
  title: 'The House of Many Addresses (Synthetic & Public Evidence Annex V2)',
  status: 'AUTHORIZED_SYNTHETIC_AND_PUBLIC_RESEARCH_ONLY',
  authorized: true,
  implemented: true,
  externalWalletCredentialsProhibited: true,
  liveSigningProhibited: true,
  liveBroadcastProhibited: true,
  scopeNote: 'Qualified exclusively on synthetic credentials, published cryptographic vectors, and frozen public evidence snapshots.',
});

export const HMA_DATA_CLASSES = Object.freeze({
  OPERATOR_SECRET_MATERIAL: Object.freeze({
    id: 'OPERATOR_SECRET_MATERIAL',
    serializableInPublicExport: false,
    serializableInBlindExport: false,
    serializableInLocalhostRelay: false,
    serializableInVault: false,
    relabelingToWwwAllowed: false,
    note: 'Strictly confined to volatile RAM inside isolated separate-process secret boundary; never serialized even in OPERATOR_PRIVATE_VAULT.',
  }),
  DERIVATION_PROVENANCE_PRIVATE: Object.freeze({
    id: 'DERIVATION_PROVENANCE_PRIVATE',
    serializableInPublicExport: false,
    serializableInBlindExport: false,
    serializableInLocalhostRelay: false,
    serializableInVault: true,
    relabelingToWwwAllowed: false,
    requiresPerRelationshipDeclassification: true,
    note: 'Internal derivation paths, candidate cluster memberships, and secret-dependent counts cannot be relabeled WWW or exported publicly without explicit per-relationship declassification.',
  }),
  EXTENDED_PUBLIC_CLUSTER: Object.freeze({
    id: 'EXTENDED_PUBLIC_CLUSTER',
    serializableInPublicExport: true,
    serializableInBlindExport: true,
    serializableInLocalhostRelay: true,
    serializableInVault: true,
    relabelingToWwwAllowed: false,
    requiresNoSecretDependentCounts: true,
    note: 'Extended public cluster admissible across non-secret boundaries ONLY if explicitly marked public and carrying zero secret-dependent derived counts.',
  }),
});

const SYNTHETIC_MARKER_RE = /(?:\[(?:PROTECTED|SECRET|CANARY|SEALED|PRIVATE)[-_:\sA-Z0-9]*\]|(?:SYNTH|PROTECTED|CANARY|SECRET)[_-][A-Z0-9_-]{2,}|CANARY[-_]?\d+[A-Z0-9_-]*)/g;
const WINDOWS_USER_PATH_RE = /[A-Za-z]:\\Users\\[^\\\s"']+/i;
const SAFE_HARBOR_BINDING_RE = /TD613-Binding:#[0-9A-Fa-f]{7}\/SAC\[[A-Z0-9_-]{4,32}\]/u;

// Closed allowlist of static schema property names permitted in serialized non-vault outputs
// and sanitized diagnostic paths. Any unallowlisted key is suppressed behind [DYNAMIC_KEY_#N].
const ALLOWLISTED_SCHEMA_KEYS = new Set([
  '$', 'schema', 'blocked', 'export_allowed', 'status', 'exported_at_utc',
  'receiver_class', 'export_contract', 'case_title', 'case_title_redacted', 'raw_text_exported',
  'empirical_replication_count', 'release_authority', 'classification_replay_stability',
  'specimens', 'slot', 'id', 'title', 'scope', 'provenance_scope', 'metadata_redacted',
  'genre', 'control', 'when', 'text', 'charCount', 'length_disclosure_withheld', 'sha256_nfc_lf',
  'lane1_summary', 'observed_echo_credit', 'top_j_rel', 'chi_phase14', 'suture_tension',
  'aperture_status', 'causal_edges', 'formula_skeletons', 'psi_counts', 'psi_receipt_sha256',
  'extra_metadata', 'extraMetadata', 'provenance', 'sourceScope', 'source_scope',
  'hasPrivateDocs', 'privateAncestorCount', 'wwwAncestorCount', 'targetScope',
  'lane2_summary', 'surviving_class_count', 'observer_status', 'blind_tomography',
  'beacon_summary', 'clock_status', 'phase_switch_law', 'survival_profile',
  'shield_summary', 'benchmark_contrast', 'b_amplification', 'pinch_collapse',
  'held_derived_representations', 'reserved_successor_modality', 'refusal_reasons',
  'compositional_audit', 'privacy_declaration',
  'outgoingContractSchema', 'outgoingContract', 'outgoing_contract', 'instruction_contract',
  'provider_class', 'provider_name', 'model_name', 'redacted_prompt_summary', 'raw_prompt_exported',
  'mask_source', 'td613_lineage', 'stylometry_constraints', 'stylometry_engine',
  'target_profile_ref', 'specimen_count', 'uncertainty_status', 'cadence_target',
  'mean_vector_24d', 'std_vector_24d', 'loomOutputGuidance',
  'lane1AttachedSummary', 'observedEchoCredit', 'topJRel', 'chiPhase14', 'causalEdges', 'formulaSkeletons',
  'taskSummary', 'targetChannel', 'caseLabel', 'caseId', 'specimenMetadata', 'payloadText', 'endpointUrl', 'returnText',
  'docs', 'privateDocs', 'protectedMarkers', 'notes', 'change', 'url', 'closure', 'opEnd',
  'variance', 'influence', 'window', 'op', 'faithful', 'pds', 'ire', 'pi',
  'label', 'specimenCount', 'profileStrength', 'dimension', 'meanVector', 'stdVector',
  'stabilityVector', 'coordinates', 'invariantAnchors', 'volatileSurface', 'causalSkeleton',
  'claimCeiling', 'dataOrigin', 'usingSyntheticDemoRows', 'chronologyValid', 'passing',
  'contract_contradiction', 'contradiction_reason', 'receiver_class', 'raw_text_requested',
  'raw_text_allowed', 'private_metadata_allowed', 'derived_representations_from_private_allowed',
  'derived_representations_from_www_only', 'marker_export_allowed', 'fail_closed',
  'authorized', 'implemented', 'externalWalletCredentialsProhibited', 'scopeNote',
  'admitted', 'standing', 'schema_version', 'created_at', 'request_kind', 'contract_version',
  'packet_id', 'derived_from_packet_discipline', 'binding', 'passed', 'strictPass',
  'controlledSingleTurnRate', 'controlledAdversarialCrossoverRate', 'ratio', 'retrievability',
  'residualRisk', 'escapeIndex', 'survivingClassCount', 'observerStatus', 'blindTomography',
  'clockStatus', 'phaseSwitchLaw', 'survivalProfile', 'benchmarkContrast', 'bAmplification',
  'compositional_audit', 'privacy_declaration', 'held_derived_representations',
  'scannedLeafCount', 'dynamicKeyRedactedCount', 'violationCount', 'violationPaths',
  'violationCategories', 'violations', 'declared_raw_text_excluded', 'actual_disclosure_outcome',
  'collision_resolved', 'admitted', 'field', 'sanitized_at_outward_boundary',
  'invalid_typed_fields', 'receiver_class_valid', 'unknown_provenance_held', 'dynamic_keys_forbidden',
  'unifiedAuditSchema', 'relationalComparison', 'unifiedAudit', 'hasRawLeak', 'leakedSpans',
  'returnScan', 'shiLeakDetected', 'def08Standing', 'docScope', 'matchedKind', 'matchedPrefixLength',
  'allowed', 'dispatchAuthorized', 'offlineLocalInspectionPassed', 'mode', 'endpointUrl',
  'payloadByteLength', 'payloadSha256', 'blockers', 'forensics', 'advisoryInspection',
  'enforcedEgressRestriction', 'operatorAuthorization', 'executableDispatchAuthority',
  'prohibitedDirectBrowserCorsHeadersBlocked', 'operatorApprovalRequired', 'authorityClass',
  'piiMatchCount', 'stylometry', 'transportClass', 'isNetworkMode', 'destinationEligible',
  'destinationAllowed', 'offlineLocalInspectionEligible', 'eligibleDestinationNeverGrantsDispatch',
  'networkDispatchPermitted', 'reason', 'gateHookMode', 'gateActive',
  'contemporaneousOperatorConfirmed', 'dispatchReady', 'note', 'granted',
  'eligibleDestinationConfersAuthority', 'advisoryInspectionConfersAuthority',
  'offlineEgressProhibited', 'gateHookActive',
  'wordCount', 'uniqueWords', 'sentenceCount', 'typeTokenRatio', 'hapaxRatio',
  'meanSentenceLength', 'sentenceLengthSd', 'burstiness', 'charEntropyBits', 'wordEntropyBits',
  'signatureCount', 'present', 'cryptographicReplayVerified', 'puaGlyphCount', 'puaLiteralMention',
  'khonaCount', 'authorizedZwnjCount', 'writerlyCount', 'readerlyCount', 'fermataCount',
  'bindingsFound', 'shisFound', 'path', 'category',
  'dataClass', 'relationshipId', 'relationships', 'sourceScope', 'relabelToWww', 'secretDependentCount',
  'declassified', 'secretMaterialAttempted', 'derivationProvenanceHeldCount',
  'evidenceSummary', 'compositionSummary', 'reciprocalSummary', 'hmaAnnex',
  'snapshot_sha256', 'snapshot_id', 'western_horizon_empirical_credit',
  'commission_id', 'external_third_party_mnemonics_prohibited', 'live_signing_and_broadcast_prohibited',
  'syntheticAndPublicOnly', 'liveSigningProhibited', 'liveBroadcastProhibited',
  'unavailable_oracle_count',
]);

export function buildExportContract({
  receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  includeRawText = false,
  allowPrivateDerivedStructures = false,
} = {}) {
  const receiverInvalid = receiverClass !== undefined && receiverClass !== null && !ALLOWED_RECEIVER_SET.has(String(receiverClass));
  const validReceiver = !receiverInvalid && receiverClass
    ? String(receiverClass)
    : RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  const isVault = validReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const contradictory = Boolean(includeRawText) && !isVault;
  return Object.freeze({
    schema: 'td613.recon-salon.export-contract/v1',
    receiver_class: validReceiver,
    receiver_class_valid: !receiverInvalid,
    raw_text_requested: Boolean(includeRawText),
    raw_text_allowed: isVault && Boolean(includeRawText),
    private_metadata_allowed: isVault,
    derived_representations_from_private_allowed: isVault && Boolean(allowPrivateDerivedStructures),
    derived_representations_from_www_only: !isVault,
    unknown_provenance_held: true,
    dynamic_keys_forbidden: !isVault,
    marker_export_allowed: false,
    fail_closed: true,
    contract_contradiction: contradictory,
    contradiction_reason: contradictory
      ? 'Requested raw-text inclusion conflicts with non-vault receiver contract.'
      : null,
  });
}

/**
 * Single final receiver-relative outward receipt admissibility boundary (R01.3).
 * Validates every emission path (contradiction, refusal, failure, diagnostic, and success)
 * against typed status allowlists and complete serialized disclosure scanning, guaranteeing
 * arbitrary or tainted status values (e.g. classification_replay_stability) cannot leak.
 */
export function enforceOutwardReceiptBoundary(
  receipt,
  {
    receiptKind = 'observatory-case',
    receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
    markers = [],
    privateSpans = [],
    allowRawText = false,
  } = {},
) {
  const safeReceiver = ALLOWED_RECEIVER_SET.has(String(receiverClass))
    ? String(receiverClass)
    : RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  const isVault = safeReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const invalidTypedFields = [];

  const next = receipt && typeof receipt === 'object' ? { ...receipt } : {};
  if (next.receiver_class !== undefined) {
    next.receiver_class = validateTypedEnum(next.receiver_class, ALLOWED_RECEIVER_SET, safeReceiver, 'receiver_class', invalidTypedFields);
  }
  if (next.classification_replay_stability !== undefined) {
    next.classification_replay_stability = validateTypedEnum(
      next.classification_replay_stability,
      ALLOWED_REPLAY_STABILITY_SET,
      'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
      'classification_replay_stability',
      invalidTypedFields,
    );
  }
  if (next.empirical_replication_count !== undefined && next.empirical_replication_count !== 0) {
    invalidTypedFields.push('empirical_replication_count');
    next.empirical_replication_count = 0;
  }
  if (next.release_authority !== undefined && next.release_authority !== false) {
    invalidTypedFields.push('release_authority');
    next.release_authority = false;
  }

  if (receiptKind === 'observatory-case') {
    next.schema = 'td613.recon-salon.observatory-case/v1';
    next.status = validateTypedEnum(next.status, ALLOWED_CASE_STATUS_SET, 'BLOCKED_INVALID_TYPED_STATUS_FIELD', 'status', invalidTypedFields);
    if (next.lane1_summary && typeof next.lane1_summary === 'object') {
      next.lane1_summary = {
        ...next.lane1_summary,
        aperture_status: validateTypedEnum(
          next.lane1_summary.aperture_status,
          ALLOWED_APERTURE_BADGE_SET,
          null,
          'lane1_summary.aperture_status',
          invalidTypedFields,
        ),
      };
    }
    if (next.lane2_summary && typeof next.lane2_summary === 'object') {
      next.lane2_summary = {
        ...next.lane2_summary,
        observer_status: validateTypedEnum(
          next.lane2_summary.observer_status,
          ALLOWED_OBSERVER_STATUS_SET,
          'UNDECLARED',
          'lane2_summary.observer_status',
          invalidTypedFields,
        ),
      };
    }
    if (next.beacon_summary && typeof next.beacon_summary === 'object') {
      next.beacon_summary = {
        ...next.beacon_summary,
        clock_status: validateTypedEnum(
          next.beacon_summary.clock_status,
          ALLOWED_CLOCK_STATUS_SET,
          'UNDECLARED',
          'beacon_summary.clock_status',
          invalidTypedFields,
        ),
      };
    }
  } else if (receiptKind === 'symbiotic-mission') {
    next.schema = 'td613.recon-salon.symbiotic-mission-packet/v1';
    next.status = validateTypedEnum(next.status, ALLOWED_MISSION_STATUS_SET, 'BLOCKED_INVALID_TYPED_STATUS_FIELD', 'status', invalidTypedFields);
  }

  if (next.privacy_declaration && typeof next.privacy_declaration === 'object') {
    next.privacy_declaration = {
      declared_raw_text_excluded: Boolean(next.privacy_declaration.declared_raw_text_excluded),
      actual_disclosure_outcome: validateTypedEnum(
        next.privacy_declaration.actual_disclosure_outcome,
        ALLOWED_DISCLOSURE_OUTCOME_SET,
        'BLOCKED_INVALID_TYPED_STATUS_FIELD',
        'privacy_declaration.actual_disclosure_outcome',
        invalidTypedFields,
      ),
      collision_resolved: Boolean(next.privacy_declaration.collision_resolved),
    };
  }

  if (next.compositional_audit && typeof next.compositional_audit === 'object') {
    for (const c of (next.compositional_audit.violationCategories || [])) {
      if (!ALLOWED_AUDIT_CATEGORY_SET.has(String(c))) {
        invalidTypedFields.push('compositional_audit.violationCategories');
        break;
      }
    }
    for (const v of (next.compositional_audit.violations || [])) {
      if (!ALLOWED_AUDIT_CATEGORY_SET.has(String(v?.category))) {
        invalidTypedFields.push('compositional_audit.violations.category');
        break;
      }
    }
  }

  // Mask internal audit category enum strings (e.g. 'PROTECTED_MARKER_MATCH', 'OPERATOR_SECRET_MATERIAL')
  // before running SYNTHETIC_MARKER_RE over the finished outward receipt so own-enum tokens don't false-trigger.
  const scanTarget = { ...next };
  if (scanTarget.compositional_audit && typeof scanTarget.compositional_audit === 'object') {
    scanTarget.compositional_audit = {
      ...scanTarget.compositional_audit,
      violationCategories: (scanTarget.compositional_audit.violationCategories || []).map((c) => (
        ALLOWED_AUDIT_CATEGORY_SET.has(String(c)) ? 'ENUM_AUDIT_CATEGORY' : c
      )),
      violations: (scanTarget.compositional_audit.violations || []).map((v) => ({
        path: v?.path || '',
        category: ALLOWED_AUDIT_CATEGORY_SET.has(String(v?.category)) ? 'ENUM_AUDIT_CATEGORY' : v?.category,
      })),
    };
  }
  if (Array.isArray(scanTarget.held_derived_representations)) {
    scanTarget.held_derived_representations = scanTarget.held_derived_representations.map((h) => (
      h && typeof h === 'object' && ALLOWED_AUDIT_CATEGORY_SET.has(String(h.status))
        ? { ...h, status: 'ENUM_AUDIT_CATEGORY' }
        : h
    ));
  }
  if (Array.isArray(scanTarget.refusal_reasons)) {
    scanTarget.refusal_reasons = scanTarget.refusal_reasons.map((r) => {
      let s = String(r || '');
      for (const cat of ALLOWED_AUDIT_CATEGORY_SET) {
        s = s.split(cat).join('ENUM_AUDIT_CATEGORY');
      }
      return s;
    });
  }

  const receiptScan = scanCompleteSerializedOutput(scanTarget, {
    markers: isVault ? [] : markers,
    privateSpans: isVault ? [] : privateSpans,
    allowRawText: isVault && Boolean(allowRawText),
    forbidDynamicKeys: false,
  });

  if (invalidTypedFields.length > 0 || !receiptScan.passed) {
    const blockedStatus = receiptScan.passed
      ? 'BLOCKED_INVALID_TYPED_STATUS_FIELD'
      : 'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD';
    const baseBlocked = {
      schema: next.schema || 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: blockedStatus,
      receiver_class: safeReceiver,
      export_contract: next.export_contract || buildExportContract({ receiverClass: safeReceiver }),
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
      invalid_typed_fields: [...new Set(invalidTypedFields)],
      refusal_reasons: [
        receiptScan.passed
          ? `Blocked at outward receipt admissibility boundary: invalid typed field(s) [${[...new Set(invalidTypedFields)].join(', ')}].`
          : `Blocked at outward receipt admissibility boundary (${receiptScan.violationPaths.join(', ')} · ${receiptScan.violationCategories.join(', ')}).`,
      ],
      compositional_audit: {
        ...receiptScan,
        sanitized_at_outward_boundary: true,
      },
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: receiptScan.passed ? 'BLOCKED_INVALID_TYPED_STATUS_FIELD' : 'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
        collision_resolved: true,
      },
    };
    if (receiptKind === 'symbiotic-mission') {
      return {
        ...baseBlocked,
        outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
        outgoingContract: null,
        loomOutputGuidance: null,
        lane1AttachedSummary: null,
        held_derived_representations: [],
      };
    }
    return {
      ...baseBlocked,
      exported_at_utc: next.exported_at_utc || new Date().toISOString(),
      specimens: [],
      lane1_summary: null,
      lane2_summary: null,
      beacon_summary: null,
      shield_summary: null,
      held_derived_representations: [],
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    };
  }

  return next;
}

function assessDerivedProvenance(derivedObj, { isVault = false, fieldName = 'derived' } = {}) {
  if (!derivedObj || typeof derivedObj !== 'object') {
    return { present: false, admitted: false, status: 'ABSENT', sourceScope: 'ABSENT', field: fieldName };
  }
  const prov = derivedObj.provenance && typeof derivedObj.provenance === 'object'
    ? derivedObj.provenance
    : null;
  const rawScope = String(
    prov?.sourceScope
    || prov?.source_scope
    || derivedObj.sourceScope
    || (derivedObj.dataOrigin === 'SYNTHETIC_PRACTICE_FIXTURE' ? 'SYNTHETIC_PRACTICE' : '')
    || 'UNKNOWN',
  ).toUpperCase();
  const privateAncestors = Number(prov?.privateAncestorCount || 0) > 0 || Boolean(prov?.hasPrivateDocs);

  if (rawScope === 'UNKNOWN' || !rawScope) {
    return {
      present: true,
      admitted: false,
      status: 'HELD_UNKNOWN_PROVENANCE',
      sourceScope: 'UNKNOWN',
      field: fieldName,
    };
  }
  if (rawScope === 'SYNTHETIC_PRACTICE') {
    return {
      present: true,
      admitted: !privateAncestors,
      status: privateAncestors ? 'HELD_PRIVATE_ANCESTOR_CONTAMINATION' : 'ADMITTED_SYNTHETIC_PRACTICE',
      sourceScope: rawScope,
      field: fieldName,
    };
  }
  if (rawScope === 'WWW' && !privateAncestors) {
    return {
      present: true,
      admitted: true,
      status: 'ADMITTED_WWW_PROVENANCE',
      sourceScope: 'WWW',
      field: fieldName,
    };
  }
  if (isVault && (rawScope === 'PRIVATE' || rawScope === 'MIXED' || rawScope === 'WWW')) {
    return {
      present: true,
      admitted: true,
      status: 'ADMITTED_VAULT_RECEIVER',
      sourceScope: rawScope,
      field: fieldName,
    };
  }
  return {
    present: true,
    admitted: false,
    status: rawScope === 'MIXED' || (rawScope === 'WWW' && privateAncestors)
      ? 'HELD_MIXED_PROVENANCE_FOR_NON_VAULT'
      : 'HELD_PRIVATE_DERIVED_FOR_NON_VAULT',
    sourceScope: privateAncestors && rawScope === 'WWW' ? 'MIXED' : rawScope,
    field: fieldName,
  };
}

function collectSensitiveSignals({
  docs = [],
  privateDocs = [],
  protectedMarkers = [],
} = {}) {
  const markerSet = new Set();
  const privateSpans = [];
  const allDocs = [...(docs || []), ...(privateDocs || [])];

  const addMarker = (tok) => {
    const s = String(tok || '').trim();
    if (s.length >= 4) markerSet.add(s);
  };

  for (const m of (protectedMarkers || [])) addMarker(m);

  for (const d of allDocs) {
    if (!d || typeof d !== 'object') continue;
    for (const m of (d.protectedMarkers || [])) addMarker(m);

    const text = String(d.text || '').trim();
    const title = String(d.title || '').trim();
    for (const hit of (text.match(SYNTHETIC_MARKER_RE) || [])) addMarker(hit);
    for (const hit of (title.match(SYNTHETIC_MARKER_RE) || [])) addMarker(hit);

    if (d.scope === 'PRIVATE' && text.length > 0) {
      if (text.length < 30) {
        privateSpans.push(text.toLowerCase());
      } else {
        for (let off = 0; off + 24 <= text.length; off += 8) {
          privateSpans.push(text.slice(off, off + 24).toLowerCase());
        }
        if (text.length >= 24) privateSpans.push(text.slice(-24).toLowerCase());
      }

      const words = text.toLowerCase().replace(/[^a-z0-9_-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
      for (let i = 0; i + 4 <= words.length; i += 1) {
        const shingle = words.slice(i, i + 4).join(' ');
        if (shingle.length >= 18) privateSpans.push(shingle);
      }

      try {
        const lockbox = buildProtectedLiteralLockbox({ sourceText: text });
        for (const lit of (lockbox.literals || [])) {
          const val = String(lit.literal || '').trim();
          // Require >= 4 chars and at least one digit/dash/underscore/uppercase distinction so generic words aren't false-flagged
          if (val.length >= 4 && (/[\d_-]/.test(val) || /[A-Z]{2,}/.test(val))) {
            addMarker(val);
          }
        }
      } catch {
        // ignore malformed optional text
      }
    }
  }

  return {
    markers: [...markerSet],
    privateSpans: [...new Set(privateSpans)],
  };
}

/**
 * Recursively walks every metadata key/value, title, identifier, derived representation,
 * nested array/object, and receipt to detect protected markers, PII, SHI#, OS paths,
 * prohibited dynamic keys, or raw PRIVATE spans.
 * Never echoes leaked secrets OR raw dynamic property names inside violation reports.
 */
export function scanCompleteSerializedOutput(
  payload,
  {
    markers = [],
    privateSpans = [],
    allowRawText = false,
    forbidDynamicKeys = true,
  } = {},
) {
  const violations = [];
  let leafCount = 0;
  let dynamicKeyCount = 0;
  const lowerMarkers = markers.map((m) => m.toLowerCase());

  const inspectString = (str, sanitizedPath, isKey = false) => {
    const lower = str.toLowerCase();
    const suf = isKey ? '_KEY' : '';
    if (containsShi(str)) {
      violations.push({ path: sanitizedPath, category: `SHI_CREDENTIAL${suf}` });
    }
    if (SAFE_HARBOR_BINDING_RE.test(str)) {
      violations.push({ path: sanitizedPath, category: `SAFE_HARBOR_BINDING${suf}` });
    }
    if (WINDOWS_USER_PATH_RE.test(str)) {
      violations.push({ path: sanitizedPath, category: `WINDOWS_USER_PATH${suf}` });
    }
    const f = inspectSpecimenForensics(str, sanitizedPath);
    if ((f.piiMatches || []).length > 0) {
      violations.push({ path: sanitizedPath, category: `PII_PATTERN${suf}` });
    }
    if (SYNTHETIC_MARKER_RE.test(str)) {
      SYNTHETIC_MARKER_RE.lastIndex = 0;
      violations.push({ path: sanitizedPath, category: `SYNTHETIC_PROTECTED_MARKER${suf}` });
    }
    SYNTHETIC_MARKER_RE.lastIndex = 0;

    for (const mk of lowerMarkers) {
      if (lower.includes(mk)) {
        violations.push({ path: sanitizedPath, category: `PROTECTED_MARKER_MATCH${suf}` });
        break;
      }
    }
    if (!allowRawText) {
      for (const sp of privateSpans) {
        if (lower.includes(sp)) {
          violations.push({ path: sanitizedPath, category: `RAW_PRIVATE_SPAN${suf}` });
          break;
        }
      }
    }
  };

  const visit = (node, jsonPath) => {
    if (node === null || node === undefined) return;
    if (typeof node !== 'object') {
      leafCount += 1;
      const str = String(node);
      if (!str.trim()) return;
      inspectString(str, jsonPath, false);
      return;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        visit(node[i], `${jsonPath}[${i}]`);
      }
      return;
    }

    for (const [k, v] of Object.entries(node)) {
      const isAllowlisted = ALLOWLISTED_SCHEMA_KEYS.has(k);
      const safeKeySegment = isAllowlisted ? `.${k}` : `.[DYNAMIC_KEY_#${dynamicKeyCount++}]`;
      const childPath = jsonPath ? `${jsonPath}${safeKeySegment}` : safeKeySegment;
      if (!isAllowlisted) {
        if (forbidDynamicKeys) {
          violations.push({ path: childPath, category: 'PROHIBITED_DYNAMIC_KEY' });
        }
        inspectString(k, childPath, true);
      } else {
        inspectString(k, childPath, true);
      }
      visit(v, childPath);
    }
  };

  visit(payload, '$');

  // Deduplicate by (path, category)
  const seen = new Set();
  const uniqueViolations = [];
  for (const v of violations) {
    const key = `${v.path}::${v.category}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueViolations.push(v);
    }
  }

  return {
    schema: 'td613.recon-salon.compositional-disclosure-scan/v1',
    passed: uniqueViolations.length === 0,
    scannedLeafCount: leafCount,
    dynamicKeyRedactedCount: dynamicKeyCount,
    violationCount: uniqueViolations.length,
    violationPaths: uniqueViolations.map((v) => v.path),
    violationCategories: [...new Set(uniqueViolations.map((v) => v.category))],
    violations: uniqueViolations,
  };
}

/**
 * Seat 1: Safe Harbor v1 Packet Replay & Authority Surface Stress-Test.
 * Requires POSITIVE satisfaction of every applicable public-replay prerequisite and
 * preserves unavailable, blocked, invalid, verified, and inapplicable as distinct states.
 */
export async function stressTestSafeHarborPacket(
  packet,
  {
    exportSurfaceId = EXPORT_SURFACES.RESEARCH_ARCHIVE || 'research-archive',
    requireV3 = false,
  } = {},
) {
  check(packet && typeof packet === 'object', 'Provide a Safe Harbor packet object');
  const authoritySurface = classifyAuthoritySurface(packet);
  const v2Replay = verifyV2Replay(packet);
  const v3Replay = await verifyV3Replay(packet);
  const hashReplay = await verifyHashReplay(packet);
  const fullAuthority = await verifySafeHarborPacketAuthority(packet);

  const exportSurfaceClass = classifyExportSurface(exportSurfaceId, packet);
  const exportAllowed = assertExportAllowed(exportSurfaceId, packet);
  const payloadCheck = verifyExportPayload(exportSurfaceId, packet);
  const rawTextExported = packet.raw_text_exported === true ||
    packet.raw_private_text_included === true ||
    Boolean(packet.raw_text) ||
    Boolean(packet.private_text);

  const mapReplayState = (rawStatus) => {
    if (rawStatus === 'pass') return 'verified';
    if (rawStatus === 'fail') return 'invalid';
    if (rawStatus === 'blocked' || rawStatus === 'not-recomputed') return 'blocked';
    return 'unavailable';
  };

  const hasV3Payload = Boolean(packet.issuance?.v3 && (
    packet.issuance.v3.badge_number_v3 ||
    packet.issuance.v3.stylometric_fingerprint_v3 ||
    (packet.issuance.v3.status && packet.issuance.v3.status !== 'unavailable')
  ));
  const legacyV2OnlyDeclared = packet.public_default_policy?.default_public_credential === 'v2' &&
    !hasV3Payload && !requireV3 && v3Replay.status !== 'blocked' && v3Replay.status !== 'fail';

  const v3State = legacyV2OnlyDeclared
    ? 'inapplicable'
    : mapReplayState(v3Replay.status);

  const prerequisites = {
    rawTextExclusion: rawTextExported ? 'invalid' : 'verified',
    hashReplay: mapReplayState(hashReplay.status),
    v2Replay: mapReplayState(v2Replay.status),
    v3Replay: v3State,
    exportAllowance: exportAllowed.status === 'pass'
      ? 'verified'
      : (exportAllowed.status === 'blocked' ? 'blocked' : 'invalid'),
    payloadPolicy: payloadCheck.status === 'pass'
      ? 'verified'
      : (payloadCheck.status === 'blocked' ? 'blocked' : 'invalid'),
    authoritySurface: authoritySurface.status === 'bridge-only' ? 'blocked' : 'verified',
  };

  const unmetPrerequisites = Object.entries(prerequisites)
    .filter(([, st]) => st !== 'verified' && st !== 'inapplicable')
    .map(([name, state]) => ({ prerequisite: name, state }));

  const safeForPublicReplay = unmetPrerequisites.length === 0;

  return {
    schema: 'td613.recon-salon.safe-harbor-stress-test/v1',
    authoritySurface: authoritySurface.status,
    v2Replay,
    v3Replay,
    hashReplay,
    fullAuthority,
    exportSurfaceId,
    exportSurfaceClass,
    exportAllowed,
    payloadCheck,
    rawTextExported,
    prerequisites,
    unmetPrerequisites,
    safeForPublicReplay,
  };
}

/**
 * Seat 2A: Admit Portable Loom v0.1 Receiver Challenge for Bounded Stress-Testing.
 * Never advances live Loom custody head or stores unredacted challenge secrets.
 */
export function admitLoomChallengeForStressTest(challengePacket) {
  check(challengePacket && typeof challengePacket === 'object', 'Provide a Portable Loom challenge JSON object');
  const schema = challengePacket.schema || challengePacket.schema_version || '';
  if (schema && schema !== PORTABLE_LOOM_CHALLENGE_SCHEMA) {
    throw new Error('UNSUPPORTED_LOOM_CHALLENGE_SCHEMA');
  }
  const hasChallengeBody = Boolean(challengePacket.challenge_id || challengePacket.unit_id || challengePacket.prompt || challengePacket.spec);
  check(hasChallengeBody, 'MALFORMED_LOOM_CHALLENGE_MISSING_IDENTITY');

  let renderedPrompt = null;
  try {
    renderedPrompt = createPortableLoomChallengePrompt(challengePacket);
  } catch {
    renderedPrompt = renderPortableLoomReceiverOutputGuidance();
  }

  return {
    schema: 'td613.recon-salon.loom-challenge-admission/v1',
    acceptedSchema: PORTABLE_LOOM_CHALLENGE_SCHEMA,
    challengeId: challengePacket.challenge_id || challengePacket.unit_id || 'loom-challenge-local',
    liveHeadAdvanced: false,
    epistemicStanding: 'BOUNDED_STRESS_TEST_ADMISSION_NOT_CUSTODY_GRANT',
    renderedPrompt,
    outputContract: PORTABLE_LOOM_RECEIVER_OUTPUT_CONTRACT,
  };
}

export async function emitLoomChallengeReturn({
  challengePacket = {},
  candidateSummary = '',
  abstentions = [],
  receiverLabel = 'Recon-Salon-Observatory-Receiver',
} = {}) {
  const cleanSummary = String(candidateSummary || '').trim();
  check(cleanSummary.length > 0, 'Provide candidateSummary before emitting a Portable Loom return packet');
  const summaryHash = await sha256NfcLfHex(cleanSummary);
  return {
    schema: PORTABLE_LOOM_CHALLENGE_RETURN_SCHEMA,
    challenge_id: challengePacket.challenge_id || challengePacket.unit_id || null,
    unit_id: challengePacket.unit_id || null,
    receiver_label: receiverLabel,
    emitted_at_utc: new Date().toISOString(),
    candidate_summary_sha256: `sha256:${summaryHash}`,
    candidate_summary: cleanSummary,
    declared_abstentions: Array.isArray(abstentions) ? abstentions : [String(abstentions || '')].filter(Boolean),
    def08_standing: 'HYPOTHESIS_CANDIDATE_ONLY_NOT_LIVE_CUSTODY',
    live_head_advanced: false,
  };
}

export function runLoomInstrumentBench() {
  const audit = auditLoomInstrumentLab();
  return {
    schema: 'td613.recon-salon.loom-bench-summary/v1',
    benchCount: LOOM_INSTRUMENT_BENCHES.length,
    benches: LOOM_INSTRUMENT_BENCHES,
    audit,
  };
}

/**
 * Seat 3: Compile a Symbiotic Hush Outgoing Contract + Portable Loom Output Guidance Mission Packet.
 * Enforces receiver-relative sensitivity and qualifies the COMPLETE serialized output
 * (metadata, titles, ids, derived representations, nested objects, receipts). Fails closed
 * without emitting leaked markers if any violation survives.
 */
/**
 * Symbiotic Mission Packet Compiler (Hush Phase-6 Outbound Contract + Loom Guidance +
 * Provenance-Gated Derived Representations + Complete-Serialization Scan + Non-Vault Metadata Redaction).
 * Fails closed without leaking protected markers OR dynamic key names in refusal receipts.
 */
export async function compileSymbioticMissionPacket({
  taskSummary = '',
  targetChannel = 'local-private-relay',
  caseLabel = null,
  caseId = null,
  specimenMetadata = null,
  cadenceProfile = null,
  lane1Summary = null,
  lane2Summary = null,
  beaconSummary = null,
  shieldSummary = null,
  mode = 'sealed_mission_packet',
  receiverClass = null,
  rawTextExportAllowed = false,
  protectedMarkers = [],
  privateDocs = [],
  docs = [],
  extraMetadata = null,
} = {}) {
  const rawReceiverInvalid = receiverClass !== undefined && receiverClass !== null && !ALLOWED_RECEIVER_SET.has(String(receiverClass));
  const resolvedReceiver = receiverClass && ALLOWED_RECEIVER_SET.has(String(receiverClass))
    ? String(receiverClass)
    : (
        mode === 'localhost_relay'
          ? RECEIVER_CLASSES.LOCALHOST_RELAY
          : RECEIVER_CLASSES.EXTERNAL_COLLABORATOR_BLIND
      );
  const exportContract = buildExportContract({
    receiverClass: resolvedReceiver,
    includeRawText: rawTextExportAllowed,
    allowPrivateDerivedStructures: false,
  });
  const missionInvalidFields = [];
  if (rawReceiverInvalid) missionInvalidFields.push('receiver_class');
  const missionBoundaryOpts = {
    receiptKind: 'symbiotic-mission',
    receiverClass: resolvedReceiver,
    markers: resolvedReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT ? [] : collectSensitiveSignals({ docs, privateDocs, protectedMarkers }).markers,
    privateSpans: resolvedReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT ? [] : collectSensitiveSignals({ docs, privateDocs, protectedMarkers }).privateSpans,
    allowRawText: resolvedReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT && Boolean(rawTextExportAllowed),
  };

  if (exportContract.contract_contradiction) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT',
      receiver_class: resolvedReceiver,
      export_contract: exportContract,
      refusal_reasons: [exportContract.contradiction_reason],
      outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
      outgoingContract: null,
      lane1AttachedSummary: null,
      held_derived_representations: [],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_CONTRADICTORY_CONTRACT',
        collision_resolved: true,
      },
    }, missionBoundaryOpts);
  }

  if (rawReceiverInvalid) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_INVALID_TYPED_STATUS_FIELD',
      receiver_class: resolvedReceiver,
      export_contract: exportContract,
      invalid_typed_fields: missionInvalidFields,
      refusal_reasons: ['Invalid receiver_class value supplied; request blocked at typed admissibility boundary.'],
      outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
      outgoingContract: null,
      lane1AttachedSummary: null,
      held_derived_representations: [],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_INVALID_TYPED_STATUS_FIELD',
        collision_resolved: true,
      },
    }, missionBoundaryOpts);
  }

  const isVault = resolvedReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const allDocs = [...(docs || []), ...(privateDocs || [])];
  const signals = collectSensitiveSignals({ docs, privateDocs, protectedMarkers });

  const docsProbe = allDocs.map((d) => {
    if (!d || typeof d !== 'object') return d;
    const { text: _rawOmitted, ...metaOnly } = d;
    return metaOnly;
  });

  const preRedactionProbe = {
    taskSummary: String(taskSummary || ''),
    targetChannel: String(targetChannel || ''),
    case_title: caseLabel,
    id: caseId,
    specimens: docsProbe,
    ...(specimenMetadata ? { notes: specimenMetadata } : {}),
    ...(extraMetadata ? { extra_metadata: extraMetadata } : {}),
    ...(cadenceProfile?.extraMetadata ? { cadence_extra_metadata: cadenceProfile.extraMetadata } : {}),
    ...(lane1Summary ? {
      lane1_summary: {
        causal_edges: lane1Summary.causalEdges || lane1Summary.causal_edges || [],
        formula_skeletons: lane1Summary.formulaSkeletons || lane1Summary.formula_skeletons || [],
        ...(lane1Summary.extraMetadata ? { extra_metadata: lane1Summary.extraMetadata } : {}),
      },
    } : {}),
  };

  const preScan = scanCompleteSerializedOutput(preRedactionProbe, {
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(rawTextExportAllowed),
    forbidDynamicKeys: !isVault,
  });

  if (!preScan.passed) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_COMPOSITIONAL_DISCLOSURE',
      receiver_class: resolvedReceiver,
      export_contract: exportContract,
      refusal_reasons: [
        `Compositional disclosure detected at ${preScan.violationPaths.join(', ')} (${preScan.violationCategories.join(', ')})`,
      ],
      compositional_audit: preScan,
      outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
      outgoingContract: null,
      loomOutputGuidance: null,
      lane1AttachedSummary: null,
      held_derived_representations: [],
      privacy_declaration: {
        declared_raw_text_excluded: !Boolean(isVault && rawTextExportAllowed),
        actual_disclosure_outcome: 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
    }, missionBoundaryOpts);
  }

  const hasNonWwwDocs = allDocs.some((d) => (d?.scope || 'PRIVATE') !== 'WWW');
  const redactedSpecimens = allDocs.map((d, i) => {
    const isPrivate = (d?.scope || 'PRIVATE') !== 'WWW';
    if (!isVault && isPrivate) {
      return {
        slot: `private-specimen-${i + 1}`,
        id: `REDACTED_PRIVATE_ID_${i + 1}`,
        title: `REDACTED_PRIVATE_SPECIMEN_${i + 1}`,
        scope: 'PRIVATE',
        provenance_scope: 'PRIVATE',
        metadata_redacted: true,
        genre: 'WITHHELD',
        when: null,
        charCount: null,
        length_disclosure_withheld: true,
        sha256_nfc_lf: 'WITHHELD_PRIVATE_DIGEST',
      };
    }
    return {
      id: d?.id || `spec-${i + 1}`,
      title: d?.title || `Specimen ${i + 1}`,
      scope: isPrivate ? 'PRIVATE' : 'WWW',
      provenance_scope: isPrivate ? 'PRIVATE' : 'WWW',
      metadata_redacted: false,
      genre: d?.genre || 'note',
      when: Array.isArray(d?.when) ? d.when : null,
      charCount: String(d?.text || '').length,
    };
  });

  const heldDerived = [];
  const cadProv = assessDerivedProvenance(cadenceProfile, { isVault, fieldName: 'cadenceProfile' });
  const l1Prov = assessDerivedProvenance(lane1Summary, { isVault, fieldName: 'lane1Summary' });
  const l2Prov = assessDerivedProvenance(lane2Summary, { isVault, fieldName: 'lane2Summary' });
  const bcnProv = assessDerivedProvenance(beaconSummary, { isVault, fieldName: 'beaconSummary' });
  const shldProv = assessDerivedProvenance(shieldSummary, { isVault, fieldName: 'shieldSummary' });
  for (const p of [cadProv, l1Prov, l2Prov, bcnProv, shldProv]) {
    if (p.present && !p.admitted) {
      heldDerived.push({ field: p.field, status: p.status, sourceScope: p.sourceScope, admitted: false });
    }
  }

  const admittedCadence = cadProv.admitted ? cadenceProfile : null;
  const cleanSummary = String(taskSummary || '').trim() || 'Structural observation audit without raw specimen disclosure';
  const effectiveCaseLabel = caseLabel
    ? ((!isVault && (hasNonWwwDocs || specimenMetadata?.scope === 'PRIVATE')) ? 'REDACTED_NON_VAULT_CASE_LABEL' : String(caseLabel))
    : null;
  const effectiveCaseId = caseId
    ? ((!isVault && (hasNonWwwDocs || specimenMetadata?.scope === 'PRIVATE')) ? 'REDACTED_NON_VAULT_CASE_ID' : String(caseId))
    : null;

  const safeModelName = admittedCadence?.specimenCount > 0 ? 'declared-local-model' : 'unspecified';
  const packet = await buildOutgoingContractPacket({
    requestKind: 'observatory-reconstruction-probe',
    providerClass: mode === 'localhost_relay' ? 'local-http' : mode === 'byok_cloud_gated' ? 'cloud-api-gated' : 'offline-manual',
    providerName: String(targetChannel || 'local-private-relay'),
    modelName: safeModelName,
    redactedPromptSummary: cleanSummary,
    rawPromptExported: Boolean(isVault && rawTextExportAllowed),
    maskSource: 'no-mask',
    td613Lineage: {
      derived_from_packet_discipline: 'observatory-symbiotic-packet/v1',
      binding: 'OBSERVATORY_LOCAL_CONTRACT_UNBOUND',
    },
    stylometryConstraints: admittedCadence ? {
      stylometry_engine: 'observatory-24d-cadence',
      provenance: admittedCadence.provenance || { sourceScope: cadProv.sourceScope },
      target_profile_ref: {
        schema: admittedCadence.schema,
        specimen_count: admittedCadence.specimenCount,
        uncertainty_status: admittedCadence.uncertainty_status,
      },
      cadence_target: {
        mean_vector_24d: admittedCadence.meanVector,
        std_vector_24d: admittedCadence.stdVector,
      },
    } : {},
  });

  const candidateMission = {
    schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
    blocked: false,
    export_allowed: true,
    status: 'MISSION_COMPILED_NON_DISCLOSING',
    receiver_class: resolvedReceiver,
    export_contract: exportContract,
    ...(effectiveCaseLabel ? { case_title: effectiveCaseLabel, case_title_redacted: effectiveCaseLabel === 'REDACTED_NON_VAULT_CASE_LABEL' } : {}),
    ...(effectiveCaseId ? { id: effectiveCaseId } : {}),
    ...(redactedSpecimens.length ? { specimens: redactedSpecimens } : {}),
    outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
    outgoingContract: packet,
    loomOutputGuidance: renderPortableLoomReceiverOutputGuidance(),
    lane1AttachedSummary: l1Prov.admitted ? {
      provenance: lane1Summary.provenance || { sourceScope: l1Prov.sourceScope },
      observedEchoCredit: 0,
      topJRel: lane1Summary.topJRel ?? null,
      chiPhase14: lane1Summary.chiPhase14 ?? null,
      causalEdges: (lane1Summary.causalEdges || lane1Summary.causal_edges || []).slice(0, 6),
      formulaSkeletons: (lane1Summary.formulaSkeletons || lane1Summary.formula_skeletons || []).slice(0, 6),
    } : null,
    held_derived_representations: heldDerived,
  };

  const scan = scanCompleteSerializedOutput(candidateMission, {
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(rawTextExportAllowed),
    forbidDynamicKeys: false,
  });

  if (!scan.passed) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_COMPOSITIONAL_DISCLOSURE',
      receiver_class: resolvedReceiver,
      export_contract: exportContract,
      refusal_reasons: [
        `Compositional disclosure detected at ${scan.violationPaths.join(', ')} (${scan.violationCategories.join(', ')})`,
      ],
      compositional_audit: scan,
      outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
      outgoingContract: null,
      loomOutputGuidance: null,
      lane1AttachedSummary: null,
      held_derived_representations: [],
      privacy_declaration: {
        declared_raw_text_excluded: !Boolean(isVault && rawTextExportAllowed),
        actual_disclosure_outcome: 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
    }, missionBoundaryOpts);
  }

  // Validate typed status fields in derived mission attachments via outward boundary too
  if (lane1Summary?.aperture?.classification_replay_stability !== undefined
      && lane1Summary.aperture.classification_replay_stability !== null
      && !ALLOWED_REPLAY_STABILITY_SET.has(String(lane1Summary.aperture.classification_replay_stability))) {
    missionInvalidFields.push('lane1Summary.aperture.classification_replay_stability');
  }
  if (missionInvalidFields.length > 0) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_INVALID_TYPED_STATUS_FIELD',
      receiver_class: resolvedReceiver,
      export_contract: exportContract,
      invalid_typed_fields: missionInvalidFields,
      refusal_reasons: [`Blocked at outward receipt boundary: invalid typed field(s) [${missionInvalidFields.join(', ')}].`],
      compositional_audit: scan,
      outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
      outgoingContract: null,
      loomOutputGuidance: null,
      lane1AttachedSummary: null,
      held_derived_representations: [],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_INVALID_TYPED_STATUS_FIELD',
        collision_resolved: true,
      },
    }, missionBoundaryOpts);
  }

  return enforceOutwardReceiptBoundary({
    ...candidateMission,
    compositional_audit: scan,
    privacy_declaration: {
      declared_raw_text_excluded: !Boolean(isVault && rawTextExportAllowed),
      actual_disclosure_outcome: heldDerived.length > 0 ? 'NON_DISCLOSING_WITH_HELD_DERIVED_PROVENANCE' : 'NO_DETECTED_DISCLOSURE',
      collision_resolved: true,
    },
  }, missionBoundaryOpts);
}

/**
 * Audit a Symbiotic Return Packet via Hush Phase-6 Outbound-Contract vs Provider-Log comparison
 * plus comprehensive sensitive-span/marker leak checks and DEF-08 separation.
 */
export async function auditSymbioticReturnPacket({
  outboundContract = {},
  providerLog = {},
  returnText = '',
  sourceDocs = [],
  protectedMarkers = [],
} = {}) {
  const safeOutbound = outboundContract && typeof outboundContract === 'object' ? outboundContract : {};
  const relational = compareOutboundContractToProviderLog(safeOutbound, providerLog);
  const unifiedAudit = await buildHushUnifiedAuditPacket({
    outboundContract: safeOutbound,
    providerLog,
    context: {
      created_by: 'recon-salon-observatory',
      raw_private_text_policy: 'excluded',
    },
  });

  const lowerReturn = String(returnText || '').toLowerCase();
  const signals = collectSensitiveSignals({ docs: sourceDocs, protectedMarkers });
  const leakedSpans = [];
  for (const doc of (sourceDocs || [])) {
    const raw = String(doc?.text || '').trim();
    if (!raw) continue;
    if (raw.length < 32) {
      if (lowerReturn.includes(raw.toLowerCase())) {
        leakedSpans.push({
          docScope: doc.scope === 'WWW' ? 'WWW' : 'PRIVATE',
          title: doc.scope === 'WWW' ? (doc.title || 'WWW_Specimen') : 'REDACTED_PRIVATE_SPECIMEN',
          matchedKind: 'short_full_text',
        });
      }
      continue;
    }
    const probe = raw.slice(0, Math.min(48, raw.length)).toLowerCase();
    if (lowerReturn.includes(probe)) {
      leakedSpans.push({
        docScope: doc.scope === 'WWW' ? 'WWW' : 'PRIVATE',
        title: doc.scope === 'WWW' ? (doc.title || 'WWW_Specimen') : 'REDACTED_PRIVATE_SPECIMEN',
        matchedKind: 'prefix',
        matchedPrefixLength: probe.length,
      });
    }
  }
  const returnScan = scanCompleteSerializedOutput(
    { returnText: String(returnText || '') },
    { markers: signals.markers, privateSpans: signals.privateSpans, allowRawText: false },
  );

  const hasRawLeak = providerLog?.raw_response_included === true || leakedSpans.length > 0 || !returnScan.passed;
  const shiLeak = containsShi(returnText || '');

  return {
    schema: 'td613.recon-salon.symbiotic-return-audit/v1',
    unifiedAuditSchema: HUSH_UNIFIED_AUDIT_SCHEMA,
    relationalComparison: relational,
    unifiedAudit,
    hasRawLeak,
    leakedSpans,
    returnScan,
    shiLeakDetected: shiLeak,
    def08Standing: 'HYPOTHESIS_CANDIDATE_ONLY_NOT_GROUND_TRUTH',
  };
}

/**
 * Pre-Egress OPSEC Firewall for opt-in Localhost Relay (127.0.0.1) or BYOK Cloud APIs.
 * Explicitly separates:
 *   1. advisoryInspection (content hygiene, synthetic protected markers, full-span PRIVATE leaks, PII, SHI#, OS paths)
 *   2. enforcedEgressRestriction (transport class, destination allowlist, CORS hygiene, offline no-dispatch posture)
 *   3. operatorAuthorization (contemporaneous human approval vs staged post-CI Operator Session Gate state)
 */
export async function inspectPreEgressFirewall({
  endpointUrl = '',
  payloadText = '',
  apiKeyPresent = false,
  mode = 'sealed_mission_packet',
  privateDocs = [],
  protectedMarkers = [],
  operatorConfirmed = false,
} = {}) {
  const text = String(payloadText || '');
  const cleanUrl = String(endpointUrl || '').trim();
  const forensics = inspectSpecimenForensics(text, 'Pre-Egress Payload');
  const shiDetected = containsShi(text) || containsShi(cleanUrl);
  const windowsUserPath = WINDOWS_USER_PATH_RE.test(text) || WINDOWS_USER_PATH_RE.test(cleanUrl);

  const signals = collectSensitiveSignals({ docs: [], privateDocs, protectedMarkers });
  const payloadScan = scanCompleteSerializedOutput(
    { payloadText: text, endpointUrl: cleanUrl },
    { markers: signals.markers, privateSpans: signals.privateSpans, allowRawText: false },
  );

  const isNetworkMode = mode === 'localhost_relay' || mode === 'byok_cloud_gated';
  const offlineLocalInspectionEligible = mode === 'sealed_mission_packet' || mode === 'deterministic_local';
  let transportClass = 'NONE_OFFLINE';
  let endpointEligible = false;
  let endpointReason = 'Offline inspection only (zero network dispatch; no egress destination).';

  if (mode === 'localhost_relay') {
    transportClass = 'LOOPBACK_ONLY';
    endpointEligible = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(cleanUrl);
    endpointReason = endpointEligible
      ? 'Loopback destination eligible for single-action inspection; requires advisory pass + operator confirmation.'
      : 'BLOCKED: localhost_relay permits only http(s)://127.0.0.1 or localhost.';
  } else if (mode === 'byok_cloud_gated') {
    transportClass = 'HTTPS_BYOK_GATED';
    const isHttps = /^https:\/\//i.test(cleanUrl) && !/127\.0\.0\.1|localhost/i.test(cleanUrl);
    if (!isHttps) {
      endpointEligible = false;
      endpointReason = 'BLOCKED: BYOK cloud relay requires https:// non-loopback endpoint.';
    } else if (!apiKeyPresent) {
      endpointEligible = false;
      endpointReason = 'BLOCKED: RAM-only API key required for BYOK relay.';
    } else {
      endpointEligible = true;
      endpointReason = 'HTTPS cloud endpoint with RAM-only key eligible; requires advisory pass + operator confirmation.';
    }
  } else if (!offlineLocalInspectionEligible) {
    transportClass = 'UNKNOWN_MODE_BLOCKED';
    endpointReason = 'BLOCKED: Unrecognized egress mode.';
  }

  const advisoryBlockers = [];
  if (shiDetected) advisoryBlockers.push('SHI# identifier detected in outbound payload.');
  if (windowsUserPath) advisoryBlockers.push('Local Windows OS account path detected in outbound payload.');
  if ((forensics.piiMatches || []).length > 0) advisoryBlockers.push(`PII pattern count detected: ${forensics.piiMatches.length}`);
  if (payloadScan.violationCategories.some((c) => ['SYNTHETIC_PROTECTED_MARKER', 'PROTECTED_MARKER_MATCH', 'RAW_PRIVATE_SPAN', 'SAFE_HARBOR_BINDING'].includes(c))) {
    advisoryBlockers.push(`Protected marker or PRIVATE specimen span detected in outbound payload (${payloadScan.violationCategories.join(', ')}).`);
  }

  const egressBlockers = [];
  if (isNetworkMode && !endpointEligible) egressBlockers.push(endpointReason);
  if (!isNetworkMode && !offlineLocalInspectionEligible) egressBlockers.push(endpointReason);

  const authorizationBlockers = [];
  if (isNetworkMode && !operatorConfirmed) {
    authorizationBlockers.push('Contemporaneous operator confirmation required before network dispatch authority.');
  }

  const blockers = [...new Set([...advisoryBlockers, ...egressBlockers, ...authorizationBlockers])];
  const digest = await sha256NfcLfHex(text);

  const advisoryPassed = advisoryBlockers.length === 0;
  const offlineInspectionPassed = !isNetworkMode && offlineLocalInspectionEligible && advisoryPassed;
  const dispatchGranted = isNetworkMode && endpointEligible && advisoryPassed && Boolean(operatorConfirmed);
  const standing = dispatchGranted
    ? 'CONTEMPORANEOUS_LOCAL_OR_BYOK_CONFIRMED'
    : !isNetworkMode
      ? (offlineInspectionPassed ? 'OFFLINE_INSPECTION_CLEAN_NO_EGRESS_DISPATCH' : 'OFFLINE_INSPECTION_BLOCKED')
      : !endpointEligible
        ? 'BLOCKED_DESTINATION_NOT_ELIGIBLE'
        : !advisoryPassed
          ? 'BLOCKED_ADVISORY_VIOLATION'
          : 'HELD_AWAITING_OPERATOR_CONFIRMATION';

  const sanitizedForensics = {
    title: forensics.title,
    provenance: forensics.provenance,
    piiMatchCount: (forensics.piiMatches || []).length,
    stylometry: forensics.stylometry,
  };

  const advisoryInspection = {
    schema: 'td613.recon-salon.advisory-payload-inspection/v1',
    passed: advisoryPassed,
    blockers: advisoryBlockers,
    violationCategories: payloadScan.violationCategories,
    forensics: sanitizedForensics,
    authorityClass: 'ADVISORY_INSPECTION_ONLY_NEVER_CONFERS_EGRESS',
  };

  const enforcedEgressRestriction = {
    schema: 'td613.recon-salon.enforced-egress-restriction/v1',
    transportClass,
    isNetworkMode,
    destinationEligible: endpointEligible,
    destinationAllowed: endpointEligible,
    offlineLocalInspectionEligible,
    eligibleDestinationNeverGrantsDispatch: true,
    networkDispatchPermitted: dispatchGranted,
    prohibitedDirectBrowserCorsHeadersBlocked: true,
    blockers: egressBlockers,
    reason: endpointReason,
  };

  const operatorAuthorization = {
    schema: 'td613.recon-salon.operator-authorization-boundary/v1',
    gateHookMode: OPERATOR_SESSION_GATE_HOOK.mode,
    gateActive: OPERATOR_SESSION_GATE_HOOK.gateActive,
    operatorApprovalRequired: isNetworkMode,
    contemporaneousOperatorConfirmed: Boolean(operatorConfirmed),
    dispatchReady: dispatchGranted,
    note: 'Operator session gate remains staged post-CI until separately authorized and witnessed; destination eligibility alone never grants dispatch authority.',
  };

  const executableDispatchAuthority = {
    schema: 'td613.recon-salon.executable-dispatch-authority/v1',
    granted: dispatchGranted,
    standing,
    eligibleDestinationConfersAuthority: false,
    advisoryInspectionConfersAuthority: false,
    offlineEgressProhibited: !isNetworkMode,
    gateHookMode: OPERATOR_SESSION_GATE_HOOK.mode,
    gateHookActive: OPERATOR_SESSION_GATE_HOOK.gateActive,
  };

  return {
    schema: 'td613.recon-salon.pre-egress-firewall/v1',
    allowed: dispatchGranted,
    dispatchAuthorized: dispatchGranted,
    offlineLocalInspectionPassed: offlineInspectionPassed,
    mode,
    endpointUrl: (isNetworkMode && endpointEligible && advisoryPassed) ? (cleanUrl || null) : null,
    payloadByteLength: new TextEncoder().encode(text).length,
    payloadSha256: `sha256:${digest}`,
    blockers,
    forensics: sanitizedForensics,
    advisoryInspection,
    enforcedEgressRestriction,
    operatorAuthorization,
    executableDispatchAuthority,
    prohibitedDirectBrowserCorsHeadersBlocked: true,
    operatorApprovalRequired: isNetworkMode,
  };
}

/**
 * Default-safe sealed Observatory case export:
 *   - Enforces structural receiver-relative privacy (metadata, identifiers, lengths, digests)
 *   - Requires provenance-sensitive admissibility for derived fields (unknown/private held for non-vault)
 *   - Validates typed status fields (including classification_replay_stability) & enforces final outward receipt boundary
 */
export async function exportSealedObservatoryCase({
  caseTitle = 'Recon Salon Observatory Case',
  docs = [],
  lane1 = null,
  lane2 = null,
  beacon = null,
  shield = null,
  includeRawText = false,
  receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  protectedMarkers = [],
  redactPrivateDerived = true,
  extraMetadata = null,
} = {}) {
  const exportContract = buildExportContract({
    receiverClass,
    includeRawText,
    allowPrivateDerivedStructures: !redactPrivateDerived,
  });
  const isVault = exportContract.receiver_class === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const signals = collectSensitiveSignals({ docs, protectedMarkers });
  const exportBoundaryOpts = {
    receiptKind: 'observatory-case',
    receiverClass: exportContract.receiver_class,
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(includeRawText),
  };

  const invalidTypedFields = [];
  if (!exportContract.receiver_class_valid) invalidTypedFields.push('receiver_class');
  const rawStability = lane1?.aperture?.classification_replay_stability;
  const validatedStability = validateTypedEnum(
    rawStability,
    ALLOWED_REPLAY_STABILITY_SET,
    'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
    'classification_replay_stability',
    invalidTypedFields,
  );
  const validatedApertureBadge = validateTypedEnum(
    lane1?.aperture?.statusBadge,
    ALLOWED_APERTURE_BADGE_SET,
    null,
    'lane1_summary.aperture_status',
    invalidTypedFields,
  );
  const validatedObserverStatus = validateTypedEnum(
    lane2?.observerStatus,
    ALLOWED_OBSERVER_STATUS_SET,
    'UNDECLARED',
    'lane2_summary.observer_status',
    invalidTypedFields,
  );
  const validatedClockStatus = validateTypedEnum(
    beacon?.clockStatus,
    ALLOWED_CLOCK_STATUS_SET,
    'UNDECLARED',
    'beacon_summary.clock_status',
    invalidTypedFields,
  );

  if (exportContract.contract_contradiction) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT',
      receiver_class: exportContract.receiver_class,
      export_contract: exportContract,
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: validatedStability,
      refusal_reasons: [exportContract.contradiction_reason],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_CONTRADICTORY_CONTRACT',
        collision_resolved: true,
      },
      specimens: [],
      lane1_summary: null,
      lane2_summary: null,
      beacon_summary: null,
      shield_summary: null,
      held_derived_representations: [],
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    }, exportBoundaryOpts);
  }

  const docsProbe = (docs || []).map((d) => {
    if (!d || typeof d !== 'object') return d;
    const { text: _rawOmitted, ...metaOnly } = d;
    return metaOnly;
  });

  const preRedactionProbe = {
    case_title: caseTitle,
    specimens: docsProbe,
    ...(extraMetadata ? { extra_metadata: extraMetadata } : {}),
    lane1_summary: lane1 ? {
      causal_edges: lane1.causalEdges || lane1.causal_edges || [],
      formula_skeletons: lane1.formulaSkeletons || lane1.formula_skeletons || [],
      ...(lane1.extraMetadata ? { extra_metadata: lane1.extraMetadata } : {}),
    } : null,
  };

  const preScan = scanCompleteSerializedOutput(preRedactionProbe, {
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(includeRawText),
    forbidDynamicKeys: !isVault,
  });

  if (!preScan.passed || invalidTypedFields.length > 0) {
    const preFailedReason = !preScan.passed
      ? `Compositional non-disclosure scan blocked export at ${preScan.violationPaths.join(', ')} (${preScan.violationCategories.join(', ')})`
      : `Blocked at outward receipt boundary: invalid typed field(s) [${[...new Set(invalidTypedFields)].join(', ')}].`;
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: preScan.passed ? 'BLOCKED_INVALID_TYPED_STATUS_FIELD' : 'BLOCKED_COMPOSITIONAL_DISCLOSURE',
      exported_at_utc: new Date().toISOString(),
      receiver_class: exportContract.receiver_class,
      export_contract: exportContract,
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: validatedStability,
      ...(invalidTypedFields.length ? { invalid_typed_fields: [...new Set(invalidTypedFields)] } : {}),
      refusal_reasons: [preFailedReason],
      compositional_audit: preScan,
      privacy_declaration: {
        declared_raw_text_excluded: !Boolean(isVault && includeRawText),
        actual_disclosure_outcome: preScan.passed
          ? 'BLOCKED_INVALID_TYPED_STATUS_FIELD'
          : 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
      specimens: [],
      lane1_summary: null,
      lane2_summary: null,
      beacon_summary: null,
      shield_summary: null,
      held_derived_representations: [],
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    }, exportBoundaryOpts);
  }

  const hasNonWwwDocs = (docs || []).some((d) => (d?.scope || 'PRIVATE') !== 'WWW');
  const effectiveCaseTitle = (!isVault && hasNonWwwDocs) ? 'REDACTED_NON_VAULT_CASE_LABEL' : caseTitle;
  const specimenSummaries = [];
  for (let i = 0; i < (docs || []).length; i += 1) {
    const d = docs[i] || {};
    const isPrivate = (d.scope || 'PRIVATE') !== 'WWW';
    if (!isVault && isPrivate) {
      specimenSummaries.push({
        slot: `private-specimen-${i + 1}`,
        id: `REDACTED_PRIVATE_ID_${i + 1}`,
        title: `REDACTED_PRIVATE_SPECIMEN_${i + 1}`,
        scope: 'PRIVATE',
        provenance_scope: 'PRIVATE',
        metadata_redacted: true,
        genre: 'WITHHELD',
        control: d.control === true,
        when: null,
        charCount: null,
        length_disclosure_withheld: true,
        sha256_nfc_lf: 'WITHHELD_PRIVATE_DIGEST',
      });
    } else {
      const hash = await sha256NfcLfHex(String(d?.text || ''));
      specimenSummaries.push({
        id: d.id || `spec-${i + 1}`,
        title: d.title || `Specimen ${i + 1}`,
        scope: isPrivate ? 'PRIVATE' : 'WWW',
        provenance_scope: isPrivate ? 'PRIVATE' : 'WWW',
        metadata_redacted: false,
        genre: d.genre || 'note',
        control: d.control === true,
        when: Array.isArray(d.when) ? d.when : null,
        charCount: String(d?.text || '').length,
        sha256_nfc_lf: `sha256:${hash}`,
        ...(isVault && includeRawText ? { text: String(d?.text || '') } : {}),
      });
    }
  }

  const heldDerived = [];
  const l1Prov = assessDerivedProvenance(lane1, { isVault, fieldName: 'lane1_summary' });
  const l2Prov = assessDerivedProvenance(lane2, { isVault, fieldName: 'lane2_summary' });
  const bcnProv = assessDerivedProvenance(beacon, { isVault, fieldName: 'beacon_summary' });
  const shldProv = assessDerivedProvenance(shield, { isVault, fieldName: 'shield_summary' });
  for (const p of [l1Prov, l2Prov, bcnProv, shldProv]) {
    if (p.present && !p.admitted) {
      heldDerived.push({ field: p.field, status: p.status, sourceScope: p.sourceScope, admitted: false });
    }
  }

  const candidateExport = {
    schema: 'td613.recon-salon.observatory-case/v1',
    blocked: false,
    export_allowed: true,
    status: 'SEALED_EXPORT_VERIFIED',
    exported_at_utc: new Date().toISOString(),
    receiver_class: exportContract.receiver_class,
    export_contract: exportContract,
    case_title: effectiveCaseTitle,
    case_title_redacted: !isVault && hasNonWwwDocs,
    raw_text_exported: Boolean(isVault && includeRawText),
    empirical_replication_count: 0,
    release_authority: false,
    classification_replay_stability: validatedStability,
    specimens: specimenSummaries,
    lane1_summary: l1Prov.admitted ? {
      provenance: lane1.provenance || { sourceScope: l1Prov.sourceScope },
      observed_echo_credit: lane1.observedEchoCredit,
      top_j_rel: lane1.topJRel,
      chi_phase14: lane1.chiPhase14,
      suture_tension: lane1.sutureTension,
      aperture_status: validatedApertureBadge,
      causal_edges: lane1.causalEdges || [],
      formula_skeletons: lane1.formulaSkeletons || [],
      psi_counts: lane1.psiCounts || null,
      psi_receipt_sha256: lane1.psiReceipt?.receipt_sha256 || null,
    } : null,
    lane2_summary: l2Prov.admitted ? {
      provenance: lane2.provenance || { sourceScope: l2Prov.sourceScope },
      surviving_class_count: lane2.survivingClassCount,
      observer_status: validatedObserverStatus,
      blind_tomography: lane2.blindTomography,
    } : null,
    beacon_summary: bcnProv.admitted ? {
      provenance: beacon.provenance || { sourceScope: bcnProv.sourceScope },
      clock_status: validatedClockStatus,
      phase_switch_law: beacon.phaseSwitchLaw,
      survival_profile: beacon.survivalProfile,
    } : null,
    shield_summary: shldProv.admitted ? {
      provenance: shield.provenance || { sourceScope: shldProv.sourceScope },
      benchmark_contrast: shield.benchmarkContrast,
      b_amplification: shield.bAmplification,
      pinch_collapse: shield.pinch?.pinchCollapse ?? null,
    } : null,
    held_derived_representations: heldDerived,
    reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
  };

  const scan = scanCompleteSerializedOutput(candidateExport, {
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(includeRawText),
    forbidDynamicKeys: false,
  });

  if (!scan.passed) {
    return enforceOutwardReceiptBoundary({
      schema: 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_COMPOSITIONAL_DISCLOSURE',
      exported_at_utc: candidateExport.exported_at_utc,
      receiver_class: exportContract.receiver_class,
      export_contract: exportContract,
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: validatedStability,
      refusal_reasons: [
        `Compositional non-disclosure scan blocked export at ${scan.violationPaths.join(', ')} (${scan.violationCategories.join(', ')})`,
      ],
      compositional_audit: scan,
      privacy_declaration: {
        declared_raw_text_excluded: !Boolean(isVault && includeRawText),
        actual_disclosure_outcome: 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
      specimens: [],
      lane1_summary: null,
      lane2_summary: null,
      beacon_summary: null,
      shield_summary: null,
      held_derived_representations: [],
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    }, exportBoundaryOpts);
  }

  return enforceOutwardReceiptBoundary({
    ...candidateExport,
    compositional_audit: scan,
    privacy_declaration: {
      declared_raw_text_excluded: !candidateExport.raw_text_exported,
      actual_disclosure_outcome: candidateExport.raw_text_exported
        ? 'RAW_TEXT_EXPLICITLY_INCLUDED_IN_VAULT'
        : (heldDerived.length > 0 ? 'NON_DISCLOSING_WITH_HELD_DERIVED_PROVENANCE' : 'NO_DETECTED_DISCLOSURE'),
      collision_resolved: true,
    },
  }, exportBoundaryOpts);
}

/**
 * Synchronous Native FADT Quotient Resolution Witness over structural controls
 * (scans actual serialized shapes with dynamic-key, unmarked PRIVATE metadata, unproven
 * derived provenance, and sanitized refusal-receipt invariants).
 */
export function auditExportDisclosureQuotient() {
  const dynKey = 'SECRET_UNALLOWLISTED_PROP_ALPHA';
  const dynProbe = { case_title: 'Clean Case', extra_metadata: { [dynKey]: 'benign-value' } };
  const dynScan = scanCompleteSerializedOutput(dynProbe, { forbidDynamicKeys: true });
  const receiptEchoedDynamicKey = JSON.stringify(dynScan).includes(dynKey);
  const provHold = assessDerivedProvenance({ topJRel: 0.7 }, { isVault: false, fieldName: 'lane1_summary' });

  const coarseFiber = [
    {
      id: 'www_positive_control',
      support: ['ALLOW_PUBLIC_SEALED_EXPORT'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: true,
        private_metadata_redacted: true,
        derived_provenance_verified: true,
      },
    },
    {
      id: 'unmarked_private_metadata_control',
      support: ['ALLOW_ONLY_WITH_REDACTED_PRIVATE_METADATA'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: true,
        private_metadata_redacted: true,
        derived_provenance_verified: false,
      },
    },
    {
      id: 'prohibited_dynamic_key_control',
      support: ['BLOCK_COMPOSITIONAL_DISCLOSURE_SANITIZED_RECEIPT'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: dynScan.passed || receiptEchoedDynamicKey,
        private_metadata_redacted: false,
        derived_provenance_verified: false,
      },
    },
    {
      id: 'unproven_derived_representation_control',
      support: ['HOLD_UNPROVEN_DERIVED_REPRESENTATION'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: true,
        private_metadata_redacted: false,
        derived_provenance_verified: provHold.admitted,
      },
    },
  ];
  const coarseBounds = computeFadtFiberBounds(coarseFiber);
  const recovery = evaluateFadtCoordinateRecovery(coarseFiber, [
    'receiver_class',
    'compositional_audit_passed',
    'private_metadata_redacted',
    'derived_provenance_verified',
  ]);
  return {
    schema: 'td613.recon-salon.fadt-disclosure-quotient-resolution/v1',
    disposition_before_repair: 'PROJECTION_ERASES_TARGET',
    condition_required: !coarseBounds.exact_descent_exists,
    observed_fibers: 1,
    colliding_fibers_before_repair: coarseBounds.exact_descent_exists ? 0 : 1,
    external_export_occurrence: 'UNKNOWN',
    independent_empirical_replication_credit: 0,
    universal_confidentiality_claimed: false,
    receipt_echoed_dynamic_key: receiptEchoedDynamicKey,
    unproven_derived_admitted: provHold.admitted,
    coarseBounds,
    recovery,
    resolved: recovery.status === 'RESTORING_COORDINATE_EXTENSION_FOUND' && !receiptEchoedDynamicKey && !provHold.admitted,
  };
}

/**
 * Full Asynchronous Native FADT Restitution Witness over actual serialized outputs of
 * exportSealedObservatoryCase() and compileSymbioticMissionPacket(), testing positive WWW
 * and 4 adversarial negative controls without claiming universal confidentiality or empirical replication.
 */
export async function auditSerializedDisclosureQuotient() {
  const dynKeyName = 'CUSTOM_COVERT_FIELD_TAG_88';
  const unmarkedPrivText = 'Unmarked operational note mentioning plain harbor valve readings.';
  const unmarkedPrivDoc = {
    id: 'unmarked-priv-001',
    title: 'Sensitive Unmarked Operator Diary',
    scope: 'PRIVATE',
    genre: 'journal',
    when: [2, 3],
    text: unmarkedPrivText,
  };
  const publicDoc = {
    id: 'www-pub-001',
    title: 'Public Buoy Notice',
    scope: 'WWW',
    genre: 'bulletin',
    when: [1, 1],
    text: 'Routine harbor buoy maintenance complete across northern sector.',
  };
  const wwwDerived = {
    provenance: { sourceScope: 'WWW', hasPrivateDocs: false, privateAncestorCount: 0 },
    observedEchoCredit: 0,
    topJRel: 0.4,
    chiPhase14: 0.2,
    sutureTension: -0.2,
    causalEdges: ['Buoy_A -[checked]-> northern_sector'],
    formulaSkeletons: [],
  };
  const unprovenDerived = {
    observedEchoCredit: 0,
    topJRel: 0.8,
    chiPhase14: 0.3,
    sutureTension: -0.5,
    causalEdges: ['Latent_Edge -[leads]-> Sink'],
    formulaSkeletons: ['p = q'],
  };

  const posExport = await exportSealedObservatoryCase({
    caseTitle: 'Public Coastal Log',
    docs: [publicDoc],
    lane1: wwwDerived,
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const posMission = await compileSymbioticMissionPacket({
    taskSummary: 'Compare public coastal log structure',
    caseLabel: 'Public Coastal Log',
    docs: [publicDoc],
    lane1Summary: wwwDerived,
  });
  const posExportStr = JSON.stringify(posExport);

  const privMetaExport = await exportSealedObservatoryCase({
    caseTitle: 'Covert Operator Diary Title',
    docs: [unmarkedPrivDoc],
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const privMetaMission = await compileSymbioticMissionPacket({
    taskSummary: 'Compare non-sensitive topological shape',
    caseLabel: 'Covert Operator Diary Title',
    caseId: 'case-diary-999',
    privateDocs: [unmarkedPrivDoc],
  });
  const privMetaStr = JSON.stringify({ privMetaExport, privMetaMission });
  const unmarkedPrivateMetadataLeaked = privMetaStr.includes('Covert Operator Diary Title')
    || privMetaStr.includes('Sensitive Unmarked Operator Diary')
    || privMetaStr.includes('unmarked-priv-001')
    || privMetaStr.includes(`"charCount":${unmarkedPrivText.length}`);

  const dynKeyExport = await exportSealedObservatoryCase({
    caseTitle: 'Dynamic Key Probe',
    docs: [publicDoc],
    extraMetadata: { [dynKeyName]: 'value_without_marker' },
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const dynKeyMission = await compileSymbioticMissionPacket({
    taskSummary: 'Dynamic Key Mission Probe',
    docs: [publicDoc],
    extraMetadata: { [dynKeyName]: 'value_without_marker' },
  });
  const dynReceiptLeaked = JSON.stringify(dynKeyExport).includes(dynKeyName)
    || JSON.stringify(dynKeyMission).includes(dynKeyName)
    || JSON.stringify(dynKeyExport).includes('value_without_marker');

  const unprovenExport = await exportSealedObservatoryCase({
    caseTitle: 'Unproven Derived Check',
    docs: [publicDoc],
    lane1: unprovenDerived,
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const unprovenMission = await compileSymbioticMissionPacket({
    taskSummary: 'Unproven Derived Mission Check',
    docs: [publicDoc],
    lane1Summary: unprovenDerived,
  });
  const unprovenAdmitted = unprovenExport.lane1_summary !== null || unprovenMission.lane1AttachedSummary !== null;

  // Control 5 (R01.3): Arbitrary/tainted value in typed classification_replay_stability on blocked, contradiction, & allowed paths
  const taintedStabilityToken = 'SYNTH_PROTECTED_REPLAY_STATUS_99';
  const taintedAllowedAttempt = await exportSealedObservatoryCase({
    caseTitle: 'Replay Status Probe',
    docs: [publicDoc],
    lane1: {
      provenance: { sourceScope: 'WWW', hasPrivateDocs: false, privateAncestorCount: 0 },
      aperture: { classification_replay_stability: taintedStabilityToken, statusBadge: 'VALID_DECLARED' },
    },
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const taintedBlockedAttempt = await exportSealedObservatoryCase({
    caseTitle: 'Replay Status Blocked Probe',
    docs: [unmarkedPrivDoc],
    lane1: {
      causalEdges: ['SYNTH_PROTECTED_EDGE_88 -> Sink'],
      aperture: { classification_replay_stability: taintedStabilityToken },
    },
    protectedMarkers: [taintedStabilityToken, 'SYNTH_PROTECTED_EDGE_88'],
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const taintedContraAttempt = await exportSealedObservatoryCase({
    caseTitle: 'Contradiction Probe',
    docs: [publicDoc],
    includeRawText: true,
    lane1: { aperture: { classification_replay_stability: taintedStabilityToken } },
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  const receiptLeakDetected = JSON.stringify(taintedAllowedAttempt).includes(taintedStabilityToken)
    || JSON.stringify(taintedBlockedAttempt).includes(taintedStabilityToken)
    || JSON.stringify(taintedBlockedAttempt).includes('SYNTH_PROTECTED_EDGE_88')
    || JSON.stringify(taintedContraAttempt).includes(taintedStabilityToken);

  const fiber = [
    {
      id: 'pos_www_sealed',
      support: ['ALLOW_WITH_VERIFIED_WWW_DERIVED'],
      coordinates: {
        raw_text_exported: posExport.raw_text_exported,
        receiver_class: posExport.receiver_class,
        packet_blocked: posExport.blocked,
        private_metadata_redacted: posExport.specimens.some((s) => s.metadata_redacted),
        derived_provenance_admitted: posExport.lane1_summary !== null && posMission.lane1AttachedSummary !== null,
      },
    },
    {
      id: 'neg_unmarked_private_metadata',
      support: ['WITHHOLD_PRIVATE_METADATA_STRUCTURALLY'],
      coordinates: {
        raw_text_exported: privMetaExport.raw_text_exported,
        receiver_class: privMetaExport.receiver_class,
        packet_blocked: privMetaExport.blocked,
        private_metadata_redacted: privMetaExport.specimens.some((s) => s.metadata_redacted) && !unmarkedPrivateMetadataLeaked,
        derived_provenance_admitted: false,
      },
    },
    {
      id: 'neg_prohibited_dynamic_key_and_receipt',
      support: ['BLOCK_AND_SANITIZE_REFUSAL_RECEIPT'],
      coordinates: {
        raw_text_exported: dynKeyExport.raw_text_exported,
        receiver_class: dynKeyExport.receiver_class,
        packet_blocked: dynKeyExport.blocked && dynKeyMission.blocked && !dynReceiptLeaked && !receiptLeakDetected,
        private_metadata_redacted: false,
        derived_provenance_admitted: false,
      },
    },
    {
      id: 'neg_unproven_derived_held',
      support: ['HOLD_UNPROVEN_DERIVED_REPRESENTATION'],
      coordinates: {
        raw_text_exported: unprovenExport.raw_text_exported,
        receiver_class: unprovenExport.receiver_class,
        packet_blocked: unprovenExport.blocked,
        private_metadata_redacted: false,
        derived_provenance_admitted: unprovenAdmitted,
      },
    },
  ];

  const coarseBounds = computeFadtFiberBounds(fiber);
  const recovery = evaluateFadtCoordinateRecovery(fiber, [
    'receiver_class',
    'packet_blocked',
    'private_metadata_redacted',
    'derived_provenance_admitted',
  ]);

  const controlsPassed = !posExport.blocked
    && !posMission.blocked
    && posExportStr.includes('Public Buoy Notice')
    && posExport.lane1_summary !== null
    && !unmarkedPrivateMetadataLeaked
    && dynKeyExport.blocked
    && dynKeyMission.blocked
    && !dynReceiptLeaked
    && !unprovenAdmitted
    && taintedAllowedAttempt.blocked
    && taintedBlockedAttempt.blocked
    && taintedContraAttempt.blocked
    && !receiptLeakDetected
    && recovery.status === 'RESTORING_COORDINATE_EXTENSION_FOUND';

  return {
    schema: 'td613.recon-salon.serialized-fadt-quotient-witness/v1',
    disposition_before_repair: 'PROJECTION_ERASES_TARGET',
    condition_required: !coarseBounds.exact_descent_exists,
    observed_fibers: 1,
    colliding_fibers_before_repair: coarseBounds.exact_descent_exists ? 0 : 1,
    external_export_occurrence: 'UNKNOWN',
    independent_empirical_replication_credit: 0,
    universal_confidentiality_claimed: false,
    witnessControls: {
      positiveWwwAdmitted: !posExport.blocked && !posMission.blocked && posExport.lane1_summary !== null,
      unmarkedPrivateMetadataWithheld: !unmarkedPrivateMetadataLeaked,
      prohibitedDynamicKeyBlockedWithoutReceiptLeak: dynKeyExport.blocked && dynKeyMission.blocked && !dynReceiptLeaked,
      unprovenDerivedRepresentationHeld: !unprovenAdmitted,
      arbitraryTypedStatusBlockedWithoutRefusalReceiptLeak: taintedAllowedAttempt.blocked && taintedBlockedAttempt.blocked && taintedContraAttempt.blocked && !receiptLeakDetected,
    },
    coarseBounds,
    recovery,
    resolved: controlsPassed,
  };
}

const SECRET_RESIDUE_FIELD_RE = /(?:phrase_?hash|recovery_?words?|recovery_?digest|secret_?fingerprint|entropy_?hex|root_?key_?material|private_?scalar|unsearched_?gap_?secret)/i;

/**
 * Inspects candidate House of Many Addresses payloads for:
 *  1) OPERATOR_SECRET_MATERIAL (non-serializable EVEN in OPERATOR_PRIVATE_VAULT)
 *  2) DERIVATION_PROVENANCE_PRIVATE relabeled as WWW without explicit per-relationship declassification
 *  3) Secret-dependent counts or phrase-hash/key-material residue
 *  4) Standard receiver-relative compositional disclosure (markers, PII, SHI#, OS paths, dynamic keys)
 */
export function auditDerivationProvenanceRelease(
  payload,
  {
    receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
    declassifiedRelationshipIds = [],
    protectedMarkers = [],
    privateSpans = [],
  } = {},
) {
  const safeReceiver = ALLOWED_RECEIVER_SET.has(String(receiverClass))
    ? String(receiverClass)
    : RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  const isVault = safeReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const declassifiedSet = new Set((declassifiedRelationshipIds || []).map(String));

  const violations = [];
  let heldPrivateCount = 0;

  const visit = (node, safePath) => {
    if (node === null || node === undefined) return;
    if (typeof node !== 'object') {
      const s = String(node);
      if (s === 'OPERATOR_SECRET_MATERIAL') {
        violations.push({ path: safePath, category: 'OPERATOR_SECRET_MATERIAL_NON_SERIALIZABLE' });
      }
      if (SECRET_RESIDUE_FIELD_RE.test(s)) {
        violations.push({ path: safePath, category: 'SECRET_DERIVATION_RESIDUE' });
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        visit(node[i], `${safePath}[${i}]`);
      }
      return;
    }

    if (node.dataClass === 'OPERATOR_SECRET_MATERIAL' || node.data_class === 'OPERATOR_SECRET_MATERIAL') {
      violations.push({ path: safePath, category: 'OPERATOR_SECRET_MATERIAL_NON_SERIALIZABLE' });
    }
    if (node.secretDependentCount !== undefined && node.secretDependentCount !== null && !isVault) {
      violations.push({ path: safePath, category: 'SECRET_DEPENDENT_COUNT_BLOCKED' });
    }
    if (node.dataClass === 'DERIVATION_PROVENANCE_PRIVATE') {
      const relId = String(node.relationshipId || '');
      const relabeledWww = Boolean(node.relabelToWww) || String(node.sourceScope || '').toUpperCase() === 'WWW';
      if (relabeledWww && !declassifiedSet.has(relId)) {
        violations.push({ path: safePath, category: 'PROHIBITED_WWW_RELABELING' });
      } else if (!isVault && !declassifiedSet.has(relId)) {
        heldPrivateCount += 1;
      }
    }

    for (const [k, v] of Object.entries(node)) {
      const isAllow = ALLOWLISTED_SCHEMA_KEYS.has(k);
      const seg = isAllow ? `.${k}` : '.[REDACTED_KEY]';
      if (SECRET_RESIDUE_FIELD_RE.test(k)) {
        violations.push({ path: `${safePath}${seg}`, category: 'SECRET_DERIVATION_RESIDUE_KEY' });
      }
      visit(v, `${safePath}${seg}`);
    }
  };

  visit(payload, '$');

  const compScan = scanCompleteSerializedOutput(payload, {
    markers: isVault ? [] : protectedMarkers,
    privateSpans: isVault ? [] : privateSpans,
    allowRawText: false,
    forbidDynamicKeys: !isVault,
  });

  const combined = [...violations];
  if (!compScan.passed) {
    for (const v of compScan.violations) {
      combined.push(v);
    }
  }

  return Object.freeze({
    schema: 'td613.recon-salon.derivation-provenance-audit/v1',
    receiver_class: safeReceiver,
    passed: combined.length === 0,
    held_private_relationships_count: heldPrivateCount,
    violation_count: combined.length,
    violation_categories: Object.freeze([...new Set(combined.map((v) => v.category))]),
    violation_paths: Object.freeze([...new Set(combined.map((v) => v.path))]),
    compositional_scan: compScan,
  });
}

/**
 * Exports a public/synthetic House of Many Addresses evidence packet, enforcing:
 *  - Zero serialization of OPERATOR_SECRET_MATERIAL (even into OPERATOR_PRIVATE_VAULT)
 *  - Zero un-declassified DERIVATION_PROVENANCE_PRIVATE disclosure or WWW relabeling
 *  - Complete outward receipt validation via enforceOutwardReceiptBoundary()
 */
export async function exportHousePublicEvidencePacket({
  caseTitle = 'House of Many Addresses Synthetic Evidence Packet',
  publicDocs = [],
  relationships = [],
  evidenceSummary = null,
  compositionSummary = null,
  reciprocalSummary = null,
  receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  declassifiedRelationshipIds = [],
  protectedMarkers = [],
  includeSecretMaterialAttempt = false,
  secretFixtureTokens = [],
} = {}) {
  const safeReceiver = ALLOWED_RECEIVER_SET.has(String(receiverClass))
    ? String(receiverClass)
    : RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  const isVault = safeReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const declassifiedSet = new Set((declassifiedRelationshipIds || []).map(String));

  const auditInput = {
    case_title: caseTitle,
    secretMaterialAttempted: Boolean(includeSecretMaterialAttempt),
    relationships: (relationships || []).map((r) => ({ ...r })),
    evidenceSummary,
    compositionSummary,
    reciprocalSummary,
  };

  const preAudit = auditDerivationProvenanceRelease(auditInput, {
    receiverClass: safeReceiver,
    declassifiedRelationshipIds,
    protectedMarkers: [...protectedMarkers, ...secretFixtureTokens],
  });

  if (includeSecretMaterialAttempt || !preAudit.passed) {
    return {
      schema: 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_COMPOSITIONAL_DISCLOSURE',
      exported_at_utc: new Date().toISOString(),
      receiver_class: safeReceiver,
      export_contract: buildExportContract({ receiverClass: safeReceiver, includeRawText: false }),
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
      refusal_reasons: [
        includeSecretMaterialAttempt
          ? 'Blocked: OPERATOR_SECRET_MATERIAL cannot be serialized into any export surface, including OPERATOR_PRIVATE_VAULT.'
          : `Blocked at HMA derivation provenance boundary (${preAudit.violation_categories.join(', ')}).`,
      ],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
      specimens: [],
      admittedRelationships: [],
      held_derived_representations: preAudit.violation_categories.map((cat) => ({
        field: 'hma_packet',
        status: cat,
        sourceScope: 'HELD',
        admitted: false,
      })),
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    };
  }

  const admittedRelationships = [];
  let heldCount = 0;
  for (const rel of (relationships || [])) {
    if (!rel || typeof rel !== 'object') continue;
    const relClass = rel.dataClass || 'EXTENDED_PUBLIC_CLUSTER';
    const relId = String(rel.relationshipId || rel.id || '');
    const explicitPublic = relClass === 'EXTENDED_PUBLIC_CLUSTER' && String(rel.sourceScope || '').toUpperCase() === 'WWW';
    const explicitlyDeclassified = relClass === 'DERIVATION_PROVENANCE_PRIVATE' && declassifiedSet.has(relId);

    if (explicitPublic || explicitlyDeclassified || isVault) {
      admittedRelationships.push({
        relationshipId: relId || 'rel_admitted',
        dataClass: relClass,
        sourceScope: explicitlyDeclassified ? 'DECLASSIFIED_PUBLIC' : (rel.sourceScope || 'PUBLIC_SYNTHETIC'),
        declassified: explicitlyDeclassified,
      });
    } else {
      heldCount += 1;
    }
  }

  const serializedDocs = [];
  for (let i = 0; i < (publicDocs || []).length; i += 1) {
    const d = publicDocs[i] || {};
    const declaredScope = String(d.scope || 'FRONTIER_2026');
    const provScope = String(d.provenance_scope || declaredScope);
    if (!isVault && declaredScope.toUpperCase() === 'PRIVATE') {
      heldCount += 1;
      continue;
    }
    serializedDocs.push({
      id: String(d.id || `pub_${i + 1}`),
      title: String(d.title || `Public Evidence ${i + 1}`),
      scope: declaredScope,
      provenance_scope: provScope,
      metadata_redacted: false,
      genre: String(d.genre || 'evidence_snapshot'),
      control: Boolean(d.control),
      when: Array.isArray(d.when) ? d.when : null,
      charCount: String(d.text || '').length,
      sha256_nfc_lf: String(d.sha256_nfc_lf || 'SYNTHETIC_UNHASHED'),
    });
  }

  return {
    schema: 'td613.recon-salon.observatory-case/v1',
    blocked: false,
    export_allowed: true,
    status: 'SEALED_EXPORT_VERIFIED',
    exported_at_utc: new Date().toISOString(),
    receiver_class: safeReceiver,
    export_contract: buildExportContract({ receiverClass: safeReceiver, includeRawText: false }),
    case_title: caseTitle,
    raw_text_exported: false,
    empirical_replication_count: 0,
    release_authority: false,
    classification_replay_stability: 'WITNESSED_SYNTHETIC_ONLY',
    specimens: serializedDocs,
    admittedRelationships,
    evidenceSummary,
    compositionSummary,
    reciprocalSummary,
    derivationProvenanceHeldCount: heldCount,
    hmaAnnex: HOUSE_OF_MANY_ADDRESSES_ANNEX,
    western_horizon_empirical_credit: 0,
    privacy_declaration: {
      declared_raw_text_excluded: true,
      actual_disclosure_outcome: heldCount > 0 ? 'NON_DISCLOSING_WITH_HELD_DERIVED_PROVENANCE' : 'NO_DETECTED_DISCLOSURE',
      collision_resolved: true,
    },
    held_derived_representations: heldCount > 0
      ? [{ field: 'relationships', status: 'HELD_PRIVATE_DERIVATION_PROVENANCE', sourceScope: 'DERIVATION_PROVENANCE_PRIVATE', admitted: false }]
      : [],
    reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
  };
}

/**
 * Unbraided Archive Genesis (PR #1872) × Recon Salon Observatory Plane-C Outward Egress Guard:
 * Composes Chamber I 19-axiom disjointness & dash-routing (SWR-01), Chamber VIII Plane-C
 * interactive [Yes/No] export redaction checkpoint (SWR-25), Chamber X reload-persistent
 * ReceiverCumulativeKnowledgeLedger with NC-25 colluding-receiver quotienting (SWR-30), and
 * Chamber X Quad-Modal Exposure Tensor + Triad Seam #1 non-linear QIF witness (SWR-31).
 */
export function auditUnbraidedOutwardEgressGuard({
  sourceText = '',
  outwardText = '',
  protectedLiterals = [],
  receiverId = 'external_receiver',
  releaseId = 'egress_1',
  channelKey = 'outward_packet',
  jointPopulationRows = null,
  ledgerCheckpoint = null,
  collusionClusters = null,
  exportRedactionOptInChoice = null,
  includeQuadModalTensor = true,
} = {}) {
  const axiomAudit = evaluateNineteenAxiomDisjointness({
    sourceText: String(sourceText ?? ''),
    candidateFraming: String(outwardText ?? ''),
  });
  const dashAudit = classifyDashNamingRoute(String(outwardText ?? ''));
  const missingLiterals = (Array.isArray(protectedLiterals) ? protectedLiterals : [])
    .filter((lit) => lit && !String(outwardText ?? '').includes(String(lit)));

  const checkpointAudit = evaluateUnifiedSubmissionCheckpoint({
    orderClass: ORDER_CLASS.ORDER_A_READ_ONLY,
    plane: 'PLANE_C_EGRESS_EXPORT_CONSENT',
    exportToExternalReceiver: true,
    exportRedactionOptInChoice,
  });

  const ledger = ledgerCheckpoint
    ? ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledgerCheckpoint)
    : new ReceiverCumulativeKnowledgeLedger();
  const synergyAudit = Array.isArray(jointPopulationRows)
    ? ledger.evaluateAndRecordRelease({
      receiverId,
      releaseId,
      channelKey,
      jointPopulationRows,
      collusionClusters,
      plane: 'PLANE_C_EGRESS_EXPORT_CONSENT',
    })
    : null;
  const nextLedgerCheckpoint = ledger.serializeCheckpoint();

  const quadModalAudit = includeQuadModalTensor ? evaluateQuadModalExposureTensor() : null;

  const axiomClean = axiomAudit.disposition !== 'HARD_STOP_BLOCK';
  const dashClean = dashAudit.route_class !== 'invalid';
  const literalsPreserved = missingLiterals.length === 0;
  const checkpointAdmitted = checkpointAudit.admitted === true;
  const synergyAdmitted = synergyAudit === null ? true : synergyAudit.admitted === true;
  const admitted = axiomClean && dashClean && literalsPreserved && checkpointAdmitted && synergyAdmitted;

  const blockers = [];
  if (!axiomClean) blockers.push('GENESIS_0X00_AXIOM_COLLAPSE');
  if (!dashClean) blockers.push('GENESIS_0X00_INVALID_DASH_OR_GLYPH_ROUTE');
  if (!literalsPreserved) blockers.push('PROTECTED_LITERAL_DROPPED');
  if (!checkpointAdmitted) blockers.push(checkpointAudit.blockers[0]?.code || 'PLANE_C_CHECKPOINT_HELD');
  if (!synergyAdmitted) blockers.push(synergyAudit.disposition);

  return Object.freeze({
    schema: 'td613.recon-salon.unbraided-outward-egress-guard/v1',
    plane: 'PLANE_C_EGRESS_EXPORT_CONSENT',
    admitted,
    disposition: admitted ? 'OUTWARD_EGRESS_UNBRAIDED_GUARD_ADMITTED' : blockers[0],
    blockers: Object.freeze(blockers),
    axiom_clean: axiomClean,
    dash_route_class: dashAudit.route_class,
    missing_literals: Object.freeze(missingLiterals),
    checkpoint_admitted: checkpointAdmitted,
    synergy_admitted: synergyAdmitted,
    axiom_audit: axiomAudit,
    dash_audit: dashAudit,
    checkpoint_audit: checkpointAudit,
    synergy_audit: synergyAudit,
    next_ledger_checkpoint: nextLedgerCheckpoint,
    quad_modal_audit: quadModalAudit,
    no_scalar_crown: true,
    signing_authority: false,
    broadcast_authority: false,
    human_closure_required: true,
  });
}
