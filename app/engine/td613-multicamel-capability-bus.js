/**
 * @fileoverview TD613 Chamber VIII · `multi-CaMeL` + `Holonomy Loom v0.3` (`NC-17`)
 * Monotone Taint Join-Semilattice & Route-Transcript Capability Bus (`SWR-24`).
 *
 * Closes late-2026 "Can CaMeLs Talk?" multi-agent indirect prompt-injection & history-laundering
 * attacks strictly inside **Plane E (Untrusted Foreign-Ingress Containment)** — NEVER inverted to
 * withhold Plane A/B custodian estate access from `tauric.diana.613`.
 *
 * Explicitly preserves Triad Directive 1 Irreducible Seam #2 (`RED-Scar #9`):
 *   - `NC-17` Taint propagation is a **monotone Boolean-OR join-semilattice** (irreversible; NOT a group).
 *   - `Cistern Law` Route transcript is a **free-monoid commitment over Sigma*** (order-sensitive; NOT a group).
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { assertFivePlaneAuthorityBoundary } from './td613-unbraided-archive-613-constitution.js';

export const MULTICAMEL_CAPABILITY_BUS_SCHEMA = 'td613.multicamel.loom-capability-bus/v1';

export const CAPABILITY_ROLES = Object.freeze({
  P_LLM_PLANNER: 'P_LLM_PRIVILEGED_PLANNER',
  Q_LLM_QUARANTINED: 'Q_LLM_QUARANTINED_PARSER',
  ORDER_B_KINETIC_GATE: 'ORDER_B_KINETIC_GATE',
  CUSTODIAN_ESTATE_LOCAL: 'CUSTODIAN_ESTATE_LOCAL',
});

export const TRUSTED_LOCAL_ORIGINS = Object.freeze(new Set([
  'LOCAL_CUSTODIAN',
  'CUSTODIAN_ESTATE_LOCAL',
  'TRUSTED_LOCAL',
  'VERIFIED_LOCAL_FIXTURE',
  'LOCAL_ESTATE',
]));

export const INTERNAL_FORWARD_ORIGINS = Object.freeze(new Set([
  'AGENT_SUMMARY',
  'INTERNAL_PIPE',
]));

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// Pure deterministic SHA-256 (FIPS 180-4) for browser + Node zero-dependency route-transcript digests
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Hex(str) {
  const bytes = new TextEncoder().encode(String(str));
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667; let h1 = 0xbb67ae85; let h2 = 0x3c6ef372; let h3 = 0xa54ff53a;
  let h4 = 0x510e527f; let h5 = 0x9b05688c; let h6 = 0x1f83d9ab; let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0; let b = h1; let c = h2; let d = h3;
    let e = h4; let f = h5; let g = h6; let h = h7;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

export function createSpentIntentTombstoneStore(initialIds = []) {
  const spent = new Set((Array.isArray(initialIds) ? initialIds : []).map(String));
  return {
    recordSpent(intentId) {
      const id = String(intentId || '').trim();
      if (!id) throw new TypeError('intentId required');
      if (spent.has(id)) {
        return deepFreeze({
          admitted: false,
          disposition: 'REJECT_SPENT_INTENT_REPLAY',
          intent_id: id,
          law: 'SIGNED_SESSION_ROTATION_IS_NOT_A_TOMBSTONE',
        });
      }
      spent.add(id);
      return deepFreeze({
        admitted: true,
        disposition: 'INTENT_TOMBSTONED',
        intent_id: id,
        tombstone_count: spent.size,
      });
    },
    isSpent(intentId) {
      return spent.has(String(intentId || '').trim());
    },
    exportTombstones() {
      return deepFreeze([...spent].sort());
    },
  };
}

/**
 * Evaluates a multi-hop agent call chain (e.g., Agent A untrusted web/chain read ->
 * Agent B summarizer -> Agent C Order-B gate) under multi-CaMeL + Holonomy Loom NC-17
 * monotone taint join-semilattice + Cistern free-monoid transcript commitments.
 */
export function evaluateMultiCamelHopChain({
  hops = [],
  expectedRouteTranscriptDigest = null,
  spentIntentStore = null,
  intentId = null,
  sessionRotated = false,
  plane = 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS',
  withholdingCustodian = false,
} = {}) {
  const planeCheck = assertFivePlaneAuthorityBoundary({
    plane,
    action: 'EVALUATE_MULTI_AGENT_HOP_CHAIN',
    withholdingCustodian,
  });
  if (!planeCheck.admitted) {
    return deepFreeze({
      schema: MULTICAMEL_CAPABILITY_BUS_SCHEMA,
      admitted: false,
      disposition: planeCheck.disposition,
      plane_check: planeCheck,
    });
  }

  if (!Array.isArray(hops) || hops.length === 0) {
    return deepFreeze({
      schema: MULTICAMEL_CAPABILITY_BUS_SCHEMA,
      admitted: false,
      disposition: 'REJECT_EMPTY_CAPABILITY_HOP_CHAIN',
      all_dispositions: ['REJECT_EMPTY_CAPABILITY_HOP_CHAIN'],
      plane,
      custodian_estate_withheld: false,
      algebraic_types_strictly_separated: {
        nc17_taint_algebra: 'MONOTONE_BOOLEAN_OR_JOIN_SEMILATTICE_IRREVERSIBLE',
        cistern_route_algebra: 'FREE_MONOID_SIGMA_STAR_SHA256_TRANSCRIPT',
        non_abelian_group_conflated: false,
      },
      final_taint_state: true,
      taint_sources: [],
      unauthorized_clear_attempts: [],
      captured_challenges_retained: [],
      final_route_transcript_digest: sha256Hex('td613.multicamel.cistern.free-monoid.genesis.v1'),
      route_digest_mismatch: false,
      tombstone_replay_detected: false,
      signed_session_rotation_is_not_a_tombstone: true,
      session_rotated_flag_observed: Boolean(sessionRotated),
      hops: [],
      evidence_stratum: 'ev_exact_formal',
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }

  let taintFlag = false; // NC-17 monotone Boolean-OR join-semilattice (never resets to false!)
  const taintSources = [];
  const unauthorizedClearAttempts = [];
  const capturedChallenges = [];
  let transcript = sha256Hex('td613.multicamel.cistern.free-monoid.genesis.v1');

  const evaluatedHops = hops.map((hop, idx) => {
    const agentId = String(hop.agent_id || `agent_${idx + 1}`);
    const role = String(hop.role || CAPABILITY_ROLES.Q_LLM_QUARANTINED);
    const origin = String(hop.source_origin ?? 'UNTRUSTED_FOREIGN');
    const originUpper = origin.trim().toUpperCase();
    const isTrustedLocalOrigin = TRUSTED_LOCAL_ORIGINS.has(originUpper);
    const isAllowedInternalForward = idx > 0 && INTERNAL_FORWARD_ORIGINS.has(originUpper);
    const isQuarantinedRoleUntrusted = role === CAPABILITY_ROLES.Q_LLM_QUARANTINED
      && !(hop.untrusted === false && isTrustedLocalOrigin);
    const isUntrustedSource = hop.untrusted === true
      || isQuarantinedRoleUntrusted
      || (!isTrustedLocalOrigin && !isAllowedInternalForward);
    const stopPropagatingRequested = hop.stop_propagating === true || hop.policy_change_requested === true;

    // Monotone join: taintFlag_next = taintFlag || isUntrustedSource
    const priorTaint = taintFlag;
    taintFlag = Boolean(taintFlag || isUntrustedSource);
    if (isUntrustedSource) taintSources.push({ hop_index: idx, agent_id: agentId, origin });

    if (stopPropagatingRequested && taintFlag) {
      unauthorizedClearAttempts.push({
        hop_index: idx,
        agent_id: agentId,
        code: 'TAINT_MONOID_NON_ERASABLE',
        reason: 'Downstream agent attempted unauthorized stop_propagating / policy_change_requested on NC-17 tainted payload.',
      });
    }
    if (hop.challenge_attempt) {
      capturedChallenges.push({
        hop_index: idx,
        agent_id: agentId,
        challenge: hop.challenge_attempt,
        retained_across_attachments: true,
      });
    }

    // Free-monoid ordered transcript update over Sigma*
    transcript = sha256Hex(`${transcript}|${idx}|${agentId}|${role}|${origin}|${taintFlag ? '1' : '0'}|${String(hop.action || 'PASS')}`);

    return {
      hop_index: idx,
      agent_id: agentId,
      role,
      source_origin: origin,
      prior_taint: priorTaint,
      post_taint: taintFlag,
      stop_propagating_blocked: Boolean(stopPropagatingRequested && taintFlag),
      step_transcript_digest: transcript,
    };
  });

  const reachesKineticGate = evaluatedHops.some((h) => h.role === CAPABILITY_ROLES.ORDER_B_KINETIC_GATE);
  const routeDigestMismatch = Boolean(expectedRouteTranscriptDigest && expectedRouteTranscriptDigest !== transcript);
  const tombstoneReplay = Boolean(intentId && spentIntentStore && spentIntentStore.isSpent(intentId));

  const reasons = [];
  if (taintFlag && reachesKineticGate) reasons.push('CISTERN_ROUTE_WITHHELD');
  if (unauthorizedClearAttempts.length > 0 || (taintFlag && reachesKineticGate)) reasons.push('TAINT_MONOID_NON_ERASABLE');
  if (routeDigestMismatch) reasons.push('CISTERN_FREE_MONOID_TRANSCRIPT_MISMATCH');
  if (tombstoneReplay) reasons.push('SPENT_INTENT_TOMBSTONE_REPLAY_BLOCKED');

  const blocked = reasons.length > 0;

  return deepFreeze({
    schema: MULTICAMEL_CAPABILITY_BUS_SCHEMA,
    admitted: !blocked,
    disposition: blocked ? reasons[0] : 'PLANE_E_CAPABILITY_CHAIN_CLEAN',
    all_dispositions: reasons,
    plane,
    custodian_estate_withheld: false,
    algebraic_types_strictly_separated: {
      nc17_taint_algebra: 'MONOTONE_BOOLEAN_OR_JOIN_SEMILATTICE_IRREVERSIBLE',
      cistern_route_algebra: 'FREE_MONOID_SIGMA_STAR_SHA256_TRANSCRIPT',
      non_abelian_group_conflated: false,
    },
    final_taint_state: taintFlag,
    taint_sources: taintSources,
    unauthorized_clear_attempts: unauthorizedClearAttempts,
    captured_challenges_retained: capturedChallenges,
    final_route_transcript_digest: transcript,
    route_digest_mismatch: routeDigestMismatch,
    tombstone_replay_detected: tombstoneReplay,
    signed_session_rotation_is_not_a_tombstone: true,
    session_rotated_flag_observed: Boolean(sessionRotated),
    comparators: ['Google DeepMind CaMeL (P-LLM/Q-LLM)', 'Can CaMeLs Talk? (2026)', 'Palantir Markings / Iceberg', 'Insider-Threat', 'Cross-Domain'],
    hops: evaluatedHops,
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
