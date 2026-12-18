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

const SYNTHETIC_MARKER_RE = /(?:\[(?:PROTECTED|SECRET|CANARY|SEALED|PRIVATE)[-_:\sA-Z0-9]*\]|(?:SYNTH|PROTECTED|CANARY|SECRET)[_-][A-Z0-9_-]{2,}|CANARY[-_]?\d+[A-Z0-9_-]*)/g;
const WINDOWS_USER_PATH_RE = /[A-Za-z]:\\Users\\[^\\\s"']+/i;
const SAFE_HARBOR_BINDING_RE = /TD613-Binding:#[0-9A-Fa-f]{7}\/SAC\[[A-Z0-9_-]{4,32}\]/u;

export function buildExportContract({
  receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  includeRawText = false,
  allowPrivateDerivedStructures = false,
} = {}) {
  const validReceiver = Object.values(RECEIVER_CLASSES).includes(receiverClass)
    ? receiverClass
    : RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  const isVault = validReceiver === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const contradictory = Boolean(includeRawText) && !isVault;
  return Object.freeze({
    schema: 'td613.recon-salon.export-contract/v1',
    receiver_class: validReceiver,
    raw_text_requested: Boolean(includeRawText),
    raw_text_allowed: isVault && Boolean(includeRawText),
    private_metadata_allowed: isVault,
    derived_representations_from_private_allowed: isVault || Boolean(allowPrivateDerivedStructures),
    marker_export_allowed: false,
    fail_closed: true,
    contract_contradiction: contradictory,
    contradiction_reason: contradictory
      ? `Receiver class "${validReceiver}" forbids raw text inclusion.`
      : null,
  });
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
 * nested array/object, and receipt to detect protected markers, PII, SHI#, OS paths, or raw PRIVATE spans.
 * Never echoes leaked secrets inside violation reports (records exact JSON path & category only).
 */
export function scanCompleteSerializedOutput(
  payload,
  {
    markers = [],
    privateSpans = [],
    allowRawText = false,
  } = {},
) {
  const violations = [];
  let leafCount = 0;
  const lowerMarkers = markers.map((m) => m.toLowerCase());

  const visit = (node, jsonPath) => {
    if (node === null || node === undefined) return;
    if (typeof node !== 'object') {
      leafCount += 1;
      const str = String(node);
      if (!str.trim()) return;
      const lower = str.toLowerCase();

      if (containsShi(str)) {
        violations.push({ path: jsonPath, category: 'SHI_CREDENTIAL' });
      }
      if (SAFE_HARBOR_BINDING_RE.test(str)) {
        violations.push({ path: jsonPath, category: 'SAFE_HARBOR_BINDING' });
      }
      if (WINDOWS_USER_PATH_RE.test(str)) {
        violations.push({ path: jsonPath, category: 'WINDOWS_USER_PATH' });
      }
      const f = inspectSpecimenForensics(str, jsonPath);
      if ((f.piiMatches || []).length > 0) {
        violations.push({ path: jsonPath, category: 'PII_PATTERN' });
      }
      if (SYNTHETIC_MARKER_RE.test(str)) {
        SYNTHETIC_MARKER_RE.lastIndex = 0;
        violations.push({ path: jsonPath, category: 'SYNTHETIC_PROTECTED_MARKER' });
      }
      SYNTHETIC_MARKER_RE.lastIndex = 0;

      for (const mk of lowerMarkers) {
        if (lower.includes(mk)) {
          violations.push({ path: jsonPath, category: 'PROTECTED_MARKER_MATCH' });
          break;
        }
      }
      if (!allowRawText) {
        for (const sp of privateSpans) {
          if (lower.includes(sp)) {
            violations.push({ path: jsonPath, category: 'RAW_PRIVATE_SPAN' });
            break;
          }
        }
      }
      return;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        visit(node[i], `${jsonPath}[${i}]`);
      }
      return;
    }

    for (const [k, v] of Object.entries(node)) {
      const childPath = jsonPath ? `${jsonPath}.${k}` : k;
      if (SYNTHETIC_MARKER_RE.test(k)) {
        SYNTHETIC_MARKER_RE.lastIndex = 0;
        violations.push({ path: `${childPath}<key>`, category: 'SYNTHETIC_PROTECTED_MARKER_KEY' });
      }
      SYNTHETIC_MARKER_RE.lastIndex = 0;
      for (const mk of lowerMarkers) {
        if (k.toLowerCase().includes(mk)) {
          violations.push({ path: `${childPath}<key>`, category: 'PROTECTED_MARKER_KEY' });
          break;
        }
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
    throw new Error(`UNSUPPORTED_LOOM_CHALLENGE_SCHEMA: ${schema}`);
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
export async function compileSymbioticMissionPacket({
  taskSummary = '',
  targetChannel = 'local-private-relay',
  cadenceProfile = null,
  lane1Summary = null,
  mode = 'sealed_mission_packet',
  receiverClass = null,
  rawTextExportAllowed = false,
  protectedMarkers = [],
  privateDocs = [],
} = {}) {
  const resolvedReceiver = receiverClass || (
    mode === 'localhost_relay'
      ? RECEIVER_CLASSES.LOCALHOST_RELAY
      : RECEIVER_CLASSES.EXTERNAL_COLLABORATOR_BLIND
  );
  const exportContract = buildExportContract({
    receiverClass: resolvedReceiver,
    includeRawText: rawTextExportAllowed,
    allowPrivateDerivedStructures: false,
  });

  if (exportContract.contract_contradiction) {
    return {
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
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_CONTRADICTORY_CONTRACT',
        collision_resolved: true,
      },
    };
  }

  const cleanSummary = String(taskSummary || '').trim() || 'Structural observation audit without raw specimen disclosure';
  const signals = collectSensitiveSignals({ docs: [], privateDocs, protectedMarkers });

  const safeModelName = cadenceProfile?.specimenCount > 0 ? 'declared-local-model' : 'unspecified';
  const packet = await buildOutgoingContractPacket({
    requestKind: 'observatory-reconstruction-probe',
    providerClass: mode === 'localhost_relay' ? 'local-http' : mode === 'byok_cloud_gated' ? 'cloud-api-gated' : 'offline-manual',
    providerName: targetChannel,
    modelName: safeModelName,
    redactedPromptSummary: cleanSummary,
    rawPromptExported: Boolean(rawTextExportAllowed),
    maskSource: 'no-mask',
    td613Lineage: {
      derived_from_packet_discipline: 'observatory-symbiotic-packet/v1',
      binding: 'OBSERVATORY_LOCAL_CONTRACT_UNBOUND',
    },
    stylometryConstraints: cadenceProfile ? {
      stylometry_engine: 'observatory-24d-cadence',
      target_profile_ref: {
        schema: cadenceProfile.schema,
        specimen_count: cadenceProfile.specimenCount,
        uncertainty_status: cadenceProfile.uncertainty_status,
      },
      cadence_target: {
        mean_vector_24d: cadenceProfile.meanVector,
        std_vector_24d: cadenceProfile.stdVector,
      },
    } : {},
  });

  // Note: intentionally inspect lane1Summary.causalEdges / formulaSkeletons too so
  // derived private leaks CANNOT smuggle protected markers out in derived fields!
  const candidateMission = {
    schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
    blocked: false,
    export_allowed: true,
    status: 'MISSION_COMPILED_NON_DISCLOSING',
    receiver_class: resolvedReceiver,
    export_contract: exportContract,
    outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
    outgoingContract: packet,
    loomOutputGuidance: renderPortableLoomReceiverOutputGuidance(),
    lane1AttachedSummary: lane1Summary ? {
      observedEchoCredit: 0,
      topJRel: lane1Summary.topJRel ?? null,
      chiPhase14: lane1Summary.chiPhase14 ?? null,
      causalEdges: (lane1Summary.causalEdges || []).slice(0, 6),
      formulaSkeletons: (lane1Summary.formulaSkeletons || []).slice(0, 6),
    } : null,
  };

  const scan = scanCompleteSerializedOutput(candidateMission, {
    markers: signals.markers,
    privateSpans: signals.privateSpans,
    allowRawText: false,
  });

  if (!scan.passed) {
    return {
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
      privacy_declaration: {
        declared_raw_text_excluded: !rawTextExportAllowed,
        actual_disclosure_outcome: 'BLOCKED_PRE_EMISSION_SENSITIVE_SURVIVAL',
        collision_resolved: true,
      },
    };
  }

  return {
    ...candidateMission,
    compositional_audit: scan,
    privacy_declaration: {
      declared_raw_text_excluded: !rawTextExportAllowed,
      actual_disclosure_outcome: 'NO_DETECTED_DISCLOSURE',
      collision_resolved: true,
    },
  };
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
        leakedSpans.push({ title: doc.title || 'Specimen', matchedKind: 'short_full_text' });
      }
      continue;
    }
    const probe = raw.slice(0, Math.min(48, raw.length)).toLowerCase();
    if (lowerReturn.includes(probe)) {
      leakedSpans.push({ title: doc.title || 'Specimen', matchedKind: 'prefix', matchedPrefixLength: probe.length });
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
  const shiDetected = containsShi(text);
  const windowsUserPath = WINDOWS_USER_PATH_RE.test(text);

  const signals = collectSensitiveSignals({ docs: [], privateDocs, protectedMarkers });
  const payloadScan = scanCompleteSerializedOutput(
    { payloadText: text },
    { markers: signals.markers, privateSpans: signals.privateSpans, allowRawText: false },
  );

  const isNetworkMode = mode === 'localhost_relay' || mode === 'byok_cloud_gated';
  let transportClass = 'NONE_OFFLINE';
  let endpointAllowed = mode === 'sealed_mission_packet' || mode === 'deterministic_local';
  let endpointReason = 'Offline mode (zero network dispatch).';

  if (mode === 'localhost_relay') {
    transportClass = 'LOOPBACK_ONLY';
    endpointAllowed = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(cleanUrl);
    endpointReason = endpointAllowed
      ? 'Loopback localhost target verified.'
      : 'BLOCKED: localhost_relay permits only http(s)://127.0.0.1 or localhost.';
  } else if (mode === 'byok_cloud_gated') {
    transportClass = 'HTTPS_BYOK_GATED';
    const isHttps = /^https:\/\//i.test(cleanUrl) && !/127\.0\.0\.1|localhost/i.test(cleanUrl);
    if (!isHttps) {
      endpointAllowed = false;
      endpointReason = 'BLOCKED: BYOK cloud relay requires https:// non-loopback endpoint.';
    } else if (!apiKeyPresent) {
      endpointAllowed = false;
      endpointReason = 'BLOCKED: RAM-only API key required for BYOK relay.';
    } else {
      endpointAllowed = true;
      endpointReason = 'HTTPS cloud endpoint with RAM-only key supplied.';
    }
  } else if (!endpointAllowed) {
    transportClass = 'UNKNOWN_MODE_BLOCKED';
    endpointReason = `BLOCKED: Unrecognized egress mode "${mode}".`;
  }

  const advisoryBlockers = [];
  if (shiDetected) advisoryBlockers.push('SHI# identifier detected in outbound payload.');
  if (windowsUserPath) advisoryBlockers.push('Local Windows OS account path detected in outbound payload.');
  if ((forensics.piiMatches || []).length > 0) advisoryBlockers.push(`PII pattern detected: ${forensics.piiMatches.join(', ')}`);
  if (payloadScan.violationCategories.some((c) => ['SYNTHETIC_PROTECTED_MARKER', 'PROTECTED_MARKER_MATCH', 'RAW_PRIVATE_SPAN', 'SAFE_HARBOR_BINDING'].includes(c))) {
    advisoryBlockers.push(`Protected marker or PRIVATE specimen span detected in outbound payload (${payloadScan.violationCategories.join(', ')}).`);
  }

  const egressBlockers = [];
  if (!endpointAllowed) egressBlockers.push(endpointReason);

  const blockers = [...new Set([...advisoryBlockers, ...egressBlockers])];
  const digest = await sha256NfcLfHex(text);

  const advisoryInspection = {
    schema: 'td613.recon-salon.advisory-payload-inspection/v1',
    passed: advisoryBlockers.length === 0,
    blockers: advisoryBlockers,
    violationCategories: payloadScan.violationCategories,
    forensics,
    authorityClass: 'ADVISORY_INSPECTION_ONLY_NO_EGRESS_GRANT',
  };

  const enforcedEgressRestriction = {
    schema: 'td613.recon-salon.enforced-egress-restriction/v1',
    transportClass,
    destinationAllowed: endpointAllowed,
    networkDispatchPermitted: isNetworkMode && endpointAllowed && blockers.length === 0,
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
    dispatchReady: blockers.length === 0 && (!isNetworkMode || Boolean(operatorConfirmed)),
    note: 'Operator session gate remains staged post-CI until separately authorized and witnessed; offline inspection executes locally only.',
  };

  return {
    schema: 'td613.recon-salon.pre-egress-firewall/v1',
    allowed: blockers.length === 0,
    mode,
    endpointUrl: cleanUrl || null,
    payloadByteLength: new TextEncoder().encode(text).length,
    payloadSha256: `sha256:${digest}`,
    blockers,
    forensics,
    advisoryInspection,
    enforcedEgressRestriction,
    operatorAuthorization,
    prohibitedDirectBrowserCorsHeadersBlocked: true,
    operatorApprovalRequired: isNetworkMode,
  };
}

/**
 * Default-safe sealed Observatory case export:
 *   - Enforces receiver-relative export contracts (PUBLIC_SEALED_EXPORT default)
 *   - Qualifies the COMPLETE serialized output (metadata, titles, ids, derived edges, formulas, nested receipts)
 *   - Blocks fail-closed if ANY synthetic protected marker, PII, SHI#, OS path, or PRIVATE span survives
 *   - Resolves the FADT declaration-vs-disclosure collision by checking actual serialized output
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
} = {}) {
  const exportContract = buildExportContract({
    receiverClass,
    includeRawText,
    allowPrivateDerivedStructures: !redactPrivateDerived,
  });

  if (exportContract.contract_contradiction) {
    return {
      schema: 'td613.recon-salon.observatory-case/v1',
      blocked: true,
      export_allowed: false,
      status: 'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT',
      receiver_class: exportContract.receiver_class,
      export_contract: exportContract,
      raw_text_exported: false,
      empirical_replication_count: 0,
      release_authority: false,
      classification_replay_stability: lane1?.aperture?.classification_replay_stability || 'HELD_NOT_YET_WITNESSED',
      refusal_reasons: [exportContract.contradiction_reason],
      privacy_declaration: {
        declared_raw_text_excluded: true,
        actual_disclosure_outcome: 'BLOCKED_CONTRADICTORY_CONTRACT',
        collision_resolved: true,
      },
      specimens: [],
    };
  }

  const isVault = exportContract.receiver_class === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT;
  const signals = collectSensitiveSignals({ docs, protectedMarkers });

  const specimenSummaries = [];
  for (let i = 0; i < (docs || []).length; i += 1) {
    const d = docs[i] || {};
    const hash = await sha256NfcLfHex(String(d?.text || ''));
    const isPrivate = (d.scope || 'PRIVATE') === 'PRIVATE';
    const rawId = d.id || `spec-${i}`;
    const rawTitle = d.title || `Specimen ${i + 1}`;
    const rawGenre = d.genre || 'note';

    // Receiver-relative enforcement: when caller opts into sanitizing routine PRIVATE titles under non-vault receiver
    // (if the metadata itself does NOT contain an explicit protected marker), mask Private identity refs cleanly.
    // Explicit protected markers/PII/SHI# in id/title/genre are caught by the post-assembly scan so negative controls block fail-closed!
    specimenSummaries.push({
      id: rawId,
      title: rawTitle,
      scope: isPrivate ? 'PRIVATE' : 'WWW',
      genre: rawGenre,
      control: d.control === true,
      when: Array.isArray(d.when) ? d.when : null,
      charCount: String(d?.text || '').length,
      sha256_nfc_lf: `sha256:${hash}`,
      ...(isVault && includeRawText ? { text: String(d?.text || '') } : {}),
    });
  }

  const candidateExport = {
    schema: 'td613.recon-salon.observatory-case/v1',
    blocked: false,
    export_allowed: true,
    status: 'SEALED_EXPORT_VERIFIED',
    exported_at_utc: new Date().toISOString(),
    receiver_class: exportContract.receiver_class,
    export_contract: exportContract,
    case_title: caseTitle,
    raw_text_exported: Boolean(isVault && includeRawText),
    empirical_replication_count: 0,
    release_authority: false,
    classification_replay_stability: lane1?.aperture?.classification_replay_stability || 'HELD_NOT_YET_WITNESSED',
    specimens: specimenSummaries,
    lane1_summary: lane1 ? {
      observed_echo_credit: lane1.observedEchoCredit,
      top_j_rel: lane1.topJRel,
      chi_phase14: lane1.chiPhase14,
      suture_tension: lane1.sutureTension,
      aperture_status: lane1.aperture?.statusBadge || null,
      causal_edges: lane1.causalEdges || [],
      formula_skeletons: lane1.formulaSkeletons || [],
      psi_counts: lane1.psiCounts || null,
      psi_receipt_sha256: lane1.psiReceipt?.receipt_sha256 || null,
      ...(lane1.extraMetadata ? { extra_metadata: lane1.extraMetadata } : {}),
    } : null,
    lane2_summary: lane2 ? {
      surviving_class_count: lane2.survivingClassCount,
      observer_status: lane2.observerStatus,
      blind_tomography: lane2.blindTomography,
    } : null,
    beacon_summary: beacon ? {
      clock_status: beacon.clockStatus,
      phase_switch_law: beacon.phaseSwitchLaw,
      survival_profile: beacon.survivalProfile,
    } : null,
    shield_summary: shield ? {
      benchmark_contrast: shield.benchmarkContrast,
      b_amplification: shield.bAmplification,
      pinch_collapse: shield.pinch?.pinchCollapse ?? null,
    } : null,
    reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
  };

  const scan = scanCompleteSerializedOutput(candidateExport, {
    markers: isVault ? [] : signals.markers,
    privateSpans: isVault ? [] : signals.privateSpans,
    allowRawText: isVault && Boolean(includeRawText),
  });

  if (!scan.passed) {
    return {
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
      classification_replay_stability: candidateExport.classification_replay_stability,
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
      reserved_successor_modality: RESERVED_SUCCESSOR_MODALITY,
    };
  }

  return {
    ...candidateExport,
    compositional_audit: scan,
    privacy_declaration: {
      declared_raw_text_excluded: !candidateExport.raw_text_exported,
      actual_disclosure_outcome: candidateExport.raw_text_exported
        ? 'RAW_TEXT_EXPLICITLY_INCLUDED_IN_VAULT'
        : 'NO_DETECTED_DISCLOSURE',
      collision_resolved: true,
    },
  };
}

/**
 * Native FADT Quotient Resolution Witness (Section III):
 * Models the colliding fiber where two synthetic cases shared identical privacy declaration
 * (raw_text_exported=false) while differing in compositional disclosure, proves FADT gap (|Gamma| > 0)
 * under the coarse declaration quotient, and proves exact restoring separation (|Gamma| = 0)
 * once conditioned on receiver_class + compositional_audit outcome.
 */
export function auditExportDisclosureQuotient() {
  const coarseFiber = [
    {
      id: 'case_clean',
      support: ['ALLOW_PUBLIC_SEALED_EXPORT'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: true,
      },
    },
    {
      id: 'case_marker_survived',
      support: ['BLOCK_COMPOSITIONAL_DISCLOSURE'],
      coordinates: {
        raw_text_exported: false,
        receiver_class: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
        compositional_audit_passed: false,
      },
    },
  ];
  const coarseBounds = computeFadtFiberBounds(coarseFiber);
  const recovery = evaluateFadtCoordinateRecovery(coarseFiber, ['receiver_class', 'compositional_audit_passed']);
  return {
    schema: 'td613.recon-salon.fadt-disclosure-quotient-resolution/v1',
    disposition_before_repair: 'PROJECTION_ERASES_TARGET',
    condition_required: !coarseBounds.exact_descent_exists,
    observed_fibers: 1,
    colliding_fibers_before_repair: coarseBounds.exact_descent_exists ? 0 : 1,
    external_export_occurrence: 'UNKNOWN',
    independent_empirical_replication_credit: 0,
    coarseBounds,
    recovery,
    resolved: recovery.status === 'RESTORING_COORDINATE_EXTENSION_FOUND',
  };
}
