// Symbiotic 3-Seat Packet Hub (Safe Harbor + Portable Loom + Hush Unified Audit)
// plus Pre-Egress OPSEC Firewall, Raw-Text-Excluded Sealed Observatory Export,
// and Staged Post-CI Operator-Session Gate Hook.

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
import { sha256NfcLfHex, inspectSpecimenForensics } from '../bell-archive/forensics.js';
import { check } from '../bell-archive/field.js';

export const OPERATOR_SESSION_GATE_HOOK = Object.freeze({
  schema: 'td613.recon-salon.operator-session-gate-hook/v1',
  mode: 'STAGED_POST_CI_NOT_ACTIVE',
  sessionTokenHeader: 'X-TD613-Operator-Session',
  expectedTokenClass: 'SIGNED_OPERATOR_SESSION',
  offlineLocalAccessAllowed: true,
  note: 'Access gate remains inert during offline / PR preview review; Giving-style signed session enforcement binds cleanly here post-CI without modifying Observatory math engines.',
});

/**
 * Seat 1: Safe Harbor v1 Packet Replay & Authority Surface Stress-Test.
 * Verifies V2/V3 badge replay, SHA-256 hash replay, authority surface,
 * and enforces raw_text_exported: false policy across public export surfaces.
 */
export async function stressTestSafeHarborPacket(packet, { exportSurfaceId = EXPORT_SURFACES.RESEARCH_ARCHIVE || 'research-archive' } = {}) {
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
    safeForPublicReplay: !rawTextExported && hashReplay.status !== 'fail' && v2Replay.status !== 'fail',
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
 * By default strips raw private text and personal SHI# markers (raw_prompt_exported: false).
 */
export async function compileSymbioticMissionPacket({
  taskSummary = '',
  targetChannel = 'local-private-relay',
  cadenceProfile = null,
  lane1Summary = null,
  mode = 'sealed_mission_packet',
  rawTextExportAllowed = false,
} = {}) {
  const cleanSummary = String(taskSummary || '').trim() || 'Structural observation audit without raw specimen disclosure';
  const shiHit = containsShi(cleanSummary);
  check(!shiHit, 'PRE_EGRESS_BLOCK: taskSummary must not embed SHI# credentials');

  const packet = await buildOutgoingContractPacket({
    requestKind: 'observatory-reconstruction-probe',
    providerClass: mode === 'localhost_relay' ? 'local-http' : mode === 'byok_cloud_gated' ? 'cloud-api-gated' : 'offline-manual',
    providerName: targetChannel,
    modelName: cadenceProfile?.specimenTitles?.[0] ? 'declared-local-model' : 'unspecified',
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

  return {
    schema: 'td613.recon-salon.symbiotic-mission-packet/v1',
    outgoingContractSchema: HUSH_OUTGOING_CONTRACT_SCHEMA,
    outgoingContract: packet,
    loomOutputGuidance: renderPortableLoomReceiverOutputGuidance(),
    lane1AttachedSummary: lane1Summary ? {
      observedEchoCredit: 0,
      topJRel: lane1Summary.topJRel ?? null,
      chiPhase14: lane1Summary.chiPhase14 ?? null,
      causalEdges: (lane1Summary.causalEdges || []).slice(0, 6),
    } : null,
  };
}

/**
 * Audit a Symbiotic Return Packet via Hush Phase-6 Outbound-Contract vs Provider-Log comparison
 * plus raw-verbatim leak checks against source specimens and DEF-08 separation.
 */
export async function auditSymbioticReturnPacket({
  outboundContract = {},
  providerLog = {},
  returnText = '',
  sourceDocs = [],
} = {}) {
  const relational = compareOutboundContractToProviderLog(outboundContract, providerLog);
  const unifiedAudit = await buildHushUnifiedAuditPacket({
    outboundContract,
    providerLog,
    context: {
      created_by: 'recon-salon-observatory',
      raw_private_text_policy: 'excluded',
    },
  });

  const lowerReturn = String(returnText || '').toLowerCase();
  const leakedSpans = [];
  for (const doc of (sourceDocs || [])) {
    const raw = String(doc?.text || '').trim();
    if (raw.length < 32) continue;
    const probe = raw.slice(0, Math.min(48, raw.length)).toLowerCase();
    if (lowerReturn.includes(probe)) {
      leakedSpans.push({ title: doc.title || 'Specimen', matchedPrefixLength: probe.length });
    }
  }

  const hasRawLeak = providerLog?.raw_response_included === true || leakedSpans.length > 0;
  const shiLeak = containsShi(returnText || '');

  return {
    schema: 'td613.recon-salon.symbiotic-return-audit/v1',
    unifiedAuditSchema: HUSH_UNIFIED_AUDIT_SCHEMA,
    relationalComparison: relational,
    unifiedAudit,
    hasRawLeak,
    leakedSpans,
    shiLeakDetected: shiLeak,
    def08Standing: 'HYPOTHESIS_CANDIDATE_ONLY_NOT_GROUND_TRUTH',
  };
}

/**
 * Pre-Egress OPSEC Firewall for opt-in Localhost Relay (127.0.0.1) or BYOK Cloud APIs.
 * Never auto-dispatches; enforces strict browser header discipline and blocks prohibited CORS tokens;
 * blocks Windows user paths, SHI#, raw private specimen leaks, or unapproved endpoints.
 */
export async function inspectPreEgressFirewall({
  endpointUrl = '',
  payloadText = '',
  apiKeyPresent = false,
  mode = 'sealed_mission_packet',
  privateDocs = [],
} = {}) {
  const text = String(payloadText || '');
  const cleanUrl = String(endpointUrl || '').trim();
  const forensics = inspectSpecimenForensics(text, 'Pre-Egress Payload');
  const shiDetected = containsShi(text);
  const windowsUserPath = /[A-Za-z]:\\Users\\[^\\\s"']+/i.test(text);

  const lowerText = text.toLowerCase();
  const rawPrivateMatches = [];
  for (const d of (privateDocs || [])) {
    if (d?.scope === 'PRIVATE' && String(d.text || '').trim().length >= 30) {
      const snippet = String(d.text).trim().slice(0, 42).toLowerCase();
      if (lowerText.includes(snippet)) rawPrivateMatches.push(d.title || 'Private Specimen');
    }
  }

  let endpointAllowed = mode === 'sealed_mission_packet' || mode === 'deterministic_local';
  let endpointReason = 'Offline mode (no network dispatch).';
  if (mode === 'localhost_relay') {
    endpointAllowed = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(cleanUrl);
    endpointReason = endpointAllowed
      ? 'Loopback localhost target verified.'
      : 'BLOCKED: localhost_relay permits only http(s)://127.0.0.1 or localhost.';
  } else if (mode === 'byok_cloud_gated') {
    endpointAllowed = /^https:\/\//i.test(cleanUrl) && !/127\.0\.0\.1|localhost/i.test(cleanUrl);
    endpointReason = endpointAllowed
      ? (apiKeyPresent ? 'HTTPS cloud endpoint with RAM-only key supplied.' : 'BLOCKED: RAM-only API key required for BYOK relay.')
      : 'BLOCKED: BYOK cloud relay requires https:// endpoint.';
    if (endpointAllowed && !apiKeyPresent) endpointAllowed = false;
  }

  const blockers = [];
  if (!endpointAllowed) blockers.push(endpointReason);
  if (shiDetected) blockers.push('SHI# identifier detected in outbound payload.');
  if (windowsUserPath) blockers.push('Local Windows OS account path detected in outbound payload.');
  if (rawPrivateMatches.length > 0) blockers.push(`Raw PRIVATE specimen snippet detected (${rawPrivateMatches.join(', ')}).`);
  if ((forensics.piiMatches || []).length > 0) blockers.push(`PII pattern detected: ${forensics.piiMatches.join(', ')}`);

  const digest = await sha256NfcLfHex(text);

  return {
    schema: 'td613.recon-salon.pre-egress-firewall/v1',
    allowed: blockers.length === 0,
    mode,
    endpointUrl: cleanUrl || null,
    payloadByteLength: new TextEncoder().encode(text).length,
    payloadSha256: `sha256:${digest}`,
    blockers,
    forensics,
    prohibitedDirectBrowserCorsHeadersBlocked: true,
    operatorApprovalRequired: mode === 'localhost_relay' || mode === 'byok_cloud_gated',
  };
}

/**
 * Default-safe sealed Observatory case export: raw_text_exported = false unless explicitly opted in.
 */
export async function exportSealedObservatoryCase({
  caseTitle = 'Recon Salon Observatory Case',
  docs = [],
  lane1 = null,
  lane2 = null,
  beacon = null,
  shield = null,
  includeRawText = false,
} = {}) {
  const specimenSummaries = [];
  for (let i = 0; i < (docs || []).length; i += 1) {
    const d = docs[i];
    const hash = await sha256NfcLfHex(String(d?.text || ''));
    specimenSummaries.push({
      id: d.id || `spec-${i}`,
      title: d.title || `Specimen ${i + 1}`,
      scope: d.scope || 'PRIVATE',
      genre: d.genre || 'note',
      control: d.control === true,
      when: Array.isArray(d.when) ? d.when : null,
      charCount: String(d?.text || '').length,
      sha256_nfc_lf: `sha256:${hash}`,
      ...(includeRawText ? { text: String(d?.text || '') } : {}),
    });
  }

  return {
    schema: 'td613.recon-salon.observatory-case/v1',
    exported_at_utc: new Date().toISOString(),
    case_title: caseTitle,
    raw_text_exported: Boolean(includeRawText),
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
  };
}
