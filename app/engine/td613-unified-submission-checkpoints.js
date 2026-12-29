/**
 * @fileoverview TD613 Chamber VIII · Unified Submission-Criteria & Interactive Checkpoint
 * Architecture (`SWR-25` · `Pedagogue` x `Hush Phase 11` x `Aperture Approval Transparency` x
 * `THOMA` Order-A / Order-B across Five Authority Planes A–E).
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { assertFivePlaneAuthorityBoundary, FIVE_PLANE_AUTHORITY_MATRIX } from './td613-unbraided-archive-613-constitution.js';

export const UNIFIED_SUBMISSION_CHECKPOINT_SCHEMA = 'td613.unified.submission-checkpoints/v1';

export const ORDER_CLASS = Object.freeze({
  ORDER_A_READ_ONLY: 'ORDER_A_READ_ONLY',
  ORDER_B_KINETIC: 'ORDER_B_KINETIC',
});

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/**
 * Evaluates unified submission criteria across Order-A / Order-B, Hush Phase-11 gates,
 * Aperture Approval Transparency (zero opaque "No approved candidate was produced" strings),
 * Pedagogue consequence pause (`detectBotMonitoringFirstAlerts`), new-root private Save +
 * acknowledgment, and Plane-C opt-in `[Yes/No]` Export Redaction.
 */
export function evaluateUnifiedSubmissionCheckpoint({
  orderClass = ORDER_CLASS.ORDER_A_READ_ONLY,
  plane = 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF',
  withholdingCustodian = false,
  // Order-B kinetic prerequisites
  expectedPubkeyHex = null,
  observedPubkeyHex = null,
  allowPreSignPlanningWithoutObservedPubkey = false,
  extcodehashPrechecked = false,
  maxBlock = 0,
  currentBlock = 0,
  deadline = 0,
  currentTimestamp = 0,
  operatorConfirmedBroadcast = false,
  intentTombstoneFresh = true,
  // Interactive checkpoints
  botMonitoringAlerts = [],
  newRootReplacementRequested = false,
  privateSaveOffered = false,
  newRootAcknowledged = false,
  exportToExternalReceiver = false,
  exportRedactionOptInChoice = null, // 'YES_REDACT' | 'NO_KEEP_RAW' | null
  // Hush Phase 11 & Aperture blockers
  phase11GateFailures = [],
  apertureCandidateBlockers = [],
} = {}) {
  const planeCheck = assertFivePlaneAuthorityBoundary({
    plane,
    action: orderClass,
    withholdingCustodian,
    kineticMutation: orderClass === ORDER_CLASS.ORDER_B_KINETIC,
    humanConfirmed: operatorConfirmedBroadcast === true,
  });

  const blockers = [];
  const advisoryPauses = [];

  if (!planeCheck.admitted) {
    blockers.push({
      code: planeCheck.disposition,
      surface: 'FIVE_PLANE_AUTHORITY_MATRIX',
      detail: planeCheck.reason || `Plane ${plane} refused action.`,
    });
  }

  // Order-B kinetic fail-closed submission criteria (Plane D)
  if (orderClass === ORDER_CLASS.ORDER_B_KINETIC) {
    if (!expectedPubkeyHex || typeof expectedPubkeyHex !== 'string' || !/^[0-9a-fA-F]{64,66}$/.test(expectedPubkeyHex)) {
      blockers.push({ code: 'MISSING_OR_INVALID_EXPECTED_PUBKEY_HEX', surface: 'THOMA_ORDER_B', detail: 'expected_pubkey_hex (32/33-byte hex) is mandatory for Order-B.' });
    } else if (!allowPreSignPlanningWithoutObservedPubkey) {
      if (!observedPubkeyHex || typeof observedPubkeyHex !== 'string' || !/^[0-9a-fA-F]{64,66}$/.test(observedPubkeyHex)) {
        blockers.push({ code: 'MISSING_OBSERVED_PUBKEY_HEX', surface: 'THOMA_ORDER_B', detail: 'observedPubkeyHex (32/33-byte hex) is mandatory for Order-B unless allowPreSignPlanningWithoutObservedPubkey === true.' });
      } else if (observedPubkeyHex.toLowerCase() !== expectedPubkeyHex.toLowerCase()) {
        blockers.push({ code: 'PUBKEY_HEX_MISMATCH', surface: 'THOMA_ORDER_B', detail: 'Observed signing pubkey does not match expected_pubkey_hex.' });
      }
    } else if (observedPubkeyHex && observedPubkeyHex.toLowerCase() !== expectedPubkeyHex.toLowerCase()) {
      blockers.push({ code: 'PUBKEY_HEX_MISMATCH', surface: 'THOMA_ORDER_B', detail: 'Observed signing pubkey does not match expected_pubkey_hex.' });
    }
    if (!extcodehashPrechecked) {
      blockers.push({ code: 'EXTCODEHASH_PRECHECK_MISSING', surface: 'THOMA_ORDER_B', detail: 'NC-20 pre-call EXTCODEHASH verification is required prior to Order-B execution.' });
    }
    const maxBlk = Number(maxBlock);
    const curBlk = Number(currentBlock);
    const ddl = Number(deadline);
    const curTs = Number(currentTimestamp);
    if (maxBlk <= 0 && ddl <= 0) {
      blockers.push({ code: 'CAS_FRESHNESS_EXPIRY_REQUIRED', surface: 'THOMA_ORDER_B', detail: 'Either maxBlock or deadline CAS freshness bound must be non-zero.' });
    }
    if (maxBlk > 0) {
      if (!Number.isFinite(curBlk) || curBlk <= 0) {
        blockers.push({ code: 'MISSING_CURRENT_BLOCK_FOR_CAS_FRESHNESS', surface: 'THOMA_ORDER_B', detail: 'currentBlock (> 0) witness is required whenever maxBlock > 0.' });
      } else if (curBlk > maxBlk) {
        blockers.push({ code: 'CAS_MAX_BLOCK_EXPIRED', surface: 'THOMA_ORDER_B', detail: `currentBlock ${curBlk} exceeds maxBlock ${maxBlk}.` });
      }
    }
    if (ddl > 0) {
      if (!Number.isFinite(curTs) || curTs <= 0) {
        blockers.push({ code: 'MISSING_CURRENT_TIMESTAMP_FOR_CAS_FRESHNESS', surface: 'THOMA_ORDER_B', detail: 'currentTimestamp (> 0) witness is required whenever deadline > 0.' });
      } else if (curTs > ddl) {
        blockers.push({ code: 'CAS_DEADLINE_EXPIRED', surface: 'THOMA_ORDER_B', detail: `currentTimestamp ${curTs} exceeds deadline ${ddl}.` });
      }
    }
    if (!intentTombstoneFresh) {
      blockers.push({ code: 'SPENT_INTENT_TOMBSTONE_REPLAY', surface: 'THOMA_ORDER_B', detail: 'Durable spent-intent tombstone already consumed.' });
    }
    if (operatorConfirmedBroadcast !== true) {
      blockers.push({ code: 'OPERATOR_CONFIRMED_BROADCAST_REQUIRED', surface: 'THOMA_ORDER_B', detail: 'Explicit operator_confirmed_broadcast === true is required; AI signing/broadcast authority is FALSE.' });
    }
  }

  // Pedagogue consequence pause on bot-monitoring alerts (informs without revoking operator sovereignty!)
  if (Array.isArray(botMonitoringAlerts) && botMonitoringAlerts.length > 0) {
    advisoryPauses.push({
      code: 'PEDAGOGUE_BOT_MONITORING_CONSEQUENCE_PAUSE',
      surface: 'PEDAGOGUE_DESIGN_GATE',
      alert_count: botMonitoringAlerts.length,
      revokes_operator_sovereignty: false,
      detail: 'Active sweeper/monitoring alert surfaced before gesture; human operator retains final adjudication.',
    });
  }

  // New-root replacement checkpoint (private Save + explicit acknowledgment)
  if (newRootReplacementRequested && (!privateSaveOffered || !newRootAcknowledged)) {
    blockers.push({
      code: 'NEW_ROOT_PRIVATE_SAVE_AND_ACK_REQUIRED',
      surface: 'PORTABLE_LOOM_CUSTODY',
      detail: 'New-root replacement requires adjacent consequence, private Save opportunity, and explicit operator acknowledgment.',
    });
  }

  // Plane C Export Redaction opt-in [Yes/No] checkpoint (strictly outward egress; never Plane A/B pre-gate!)
  if (exportToExternalReceiver && exportRedactionOptInChoice !== 'YES_REDACT' && exportRedactionOptInChoice !== 'NO_KEEP_RAW') {
    blockers.push({
      code: 'PLANE_C_EXPORT_REDACTION_CHOICE_REQUIRED',
      surface: 'PLANE_C_EGRESS_EXPORT_CONSENT',
      detail: 'Interactive [Yes/No] redaction checkpoint required for external export (blanket pre-gate redaction remains abolished).',
    });
  }

  // Hush Phase-11 Action Gates & Aperture Approval Transparency
  for (const gate of (Array.isArray(phase11GateFailures) ? phase11GateFailures : [])) {
    blockers.push({
      code: `HUSH_PHASE11_${String(gate).toUpperCase()}`,
      surface: 'HUSH_PHASE11_ACTION_GATES',
      detail: `Phase-11 typed action gate blocked: ${gate}`,
    });
  }
  for (const ap of (Array.isArray(apertureCandidateBlockers) ? apertureCandidateBlockers : [])) {
    blockers.push({
      code: `APERTURE_${String(ap.code || ap).toUpperCase()}`,
      surface: 'APERTURE_APPROVAL_TRANSPARENCY',
      detail: String(ap.detail || `Explicit Aperture diagnostic blocker: ${ap}`),
    });
  }

  const admitted = blockers.length === 0;

  return deepFreeze({
    schema: UNIFIED_SUBMISSION_CHECKPOINT_SCHEMA,
    order_class: orderClass,
    plane,
    plane_spec_id: FIVE_PLANE_AUTHORITY_MATRIX[plane]?.id ?? 'UNKNOWN',
    admitted,
    disposition: admitted
      ? (advisoryPauses.length > 0 ? 'ADMITTED_WITH_PEDAGOGUE_CONSEQUENCE_PAUSE' : 'SUBMISSION_CHECKPOINT_ADMITTED')
      : 'HOLD_EXPLICIT_DIAGNOSTIC_BLOCKERS',
    opaque_generic_refusal_forbidden: true,
    blocker_count: blockers.length,
    blockers,
    advisory_pauses: advisoryPauses,
    signing_authority: false,
    broadcast_authority: false,
    release_authority: false,
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
