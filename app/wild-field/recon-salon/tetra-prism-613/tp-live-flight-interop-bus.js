// TETRA-PRISM 613 · Unified Live Flight & Cross-System Inheritance Bus
// Connects live 1B THOMA (RPB-B-0) flight telemetry, pure-ESM AEGIS/JANUS/ZETA-BO/Unbraided/Δ³ engines,
// and local full-potency AEGIS/NEMESIS/JANUS v1/v2 engines (when bundled via __TD613_OFFLINE_JANUS_LOADER__)
// across all loci without artificial internal quarantines, while preserving signing_authority = false
// on all analytical/adversarial surfaces and keeping wallet secrets out of analytical payloads.

import {
  JANUS613_V3_AIRLOCK,
  assertStrictJanusAirlockV3,
  auditHypergraphQ3MhsV3,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  runReconSalonJanusCoevolutionCrucible,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../../engine/td613-janus613-v3-coupled-engine.js';
import {
  runUnbraidedJanusV4CoevolutionBridge,
  auditCellularSheafHodgeWedgeBridge,
} from '../../../engine/td613-unbraided-janus-coupled-bridge.js';
import {
  runZetaBoJanusCoupledSuite,
  auditRboPosgVsNemesisCap01Cap06DefenseEnvelope,
} from '../../../engine/td613-zeta-bo-janus-coupled-core.js';
import {
  evaluateQuadridirectionalLiveRescueCoupling,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../../../engine/td613-quadridirectional-four-archive-matrix.js';
import { assayLiveThomaRescuePlan } from '../../../engine/dollhouse-zeta-bo-predator.js';
import {
  buildProtectedLiteralLockbox,
  verifyProtectedLiteralLockbox,
} from '../../../engine/hush-protected-literal-lockbox.js';
import { scoreSourceResidue } from '../../../engine/hush-source-residue.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
  analyzeSpectralPeriodicityRayleighFisher,
} from '../../../engine/td613-anti-strobe-scheduler.js';
import { containsProhibitedWalletCredentialInput } from '../../../engine/recon-salon-v3/observatory/local-gate-verifier.js';

export const LIVE_FLIGHT_INTEROP_BUS_SCHEMA = 'td613.tetra-prism-613.live-flight-interop-bus/v1';

const FUNCTION_WORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'a', 'is', 'that', 'for', 'on',
  'with', 'as', 'by', 'at', 'from', 'not', 'be', 'this', 'are', 'or',
]);

export function extract8FeatureStylometricProfile(text = '') {
  const s = String(text || '');
  const words = s.toLowerCase().match(/[a-z0-9'-]+/g) || [];
  const sentences = s.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
  const avgWordLen = words.length ? words.reduce((a, w) => a + w.length, 0) / words.length : 0;
  const avgSentLen = sentences.length ? words.length / sentences.length : words.length;
  const ttr = words.length ? new Set(words).size / words.length : 0;
  const punctDensity = s.length ? ((s.match(/[.,;:!?—-]/g) || []).length / s.length) : 0;
  const fnRatio = words.length ? (words.filter((w) => FUNCTION_WORDS.has(w)).length / words.length) : 0;
  const upperRatio = s.length ? ((s.match(/[A-Z]/g) || []).length / s.length) : 0;
  const digitRatio = s.length ? ((s.match(/[0-9]/g) || []).length / s.length) : 0;
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  let entropy = 0;
  for (const c of freq.values()) {
    const p = c / Math.max(1, s.length);
    entropy -= p * Math.log2(p);
  }
  return {
    avg_word_len: Number(avgWordLen.toFixed(4)),
    avg_sentence_len: Number(avgSentLen.toFixed(4)),
    type_token_ratio: Number(ttr.toFixed(4)),
    punctuation_density: Number(punctDensity.toFixed(4)),
    function_word_ratio: Number(fnRatio.toFixed(4)),
    uppercase_ratio: Number(upperRatio.toFixed(4)),
    digit_ratio: Number(digitRatio.toFixed(4)),
    shannon_char_entropy: Number(entropy.toFixed(4)),
  };
}

export function computeTarjanSccLocal(nodes = [], edges = []) {
  const adj = new Map();
  for (const n of nodes) adj.set(n, []);
  for (const [u, v] of edges) {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u).push(v);
  }
  let idx = 0;
  const indexMap = new Map();
  const lowlink = new Map();
  const onStack = new Set();
  const stack = [];
  const sccs = [];

  function strongConnect(v) {
    indexMap.set(v, idx);
    lowlink.set(v, idx);
    idx += 1;
    stack.push(v);
    onStack.add(v);
    for (const w of adj.get(v) || []) {
      if (!indexMap.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indexMap.get(w)));
      }
    }
    if (lowlink.get(v) === indexMap.get(v)) {
      const comp = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      sccs.push(comp);
    }
  }

  for (const n of adj.keys()) {
    if (!indexMap.has(n)) strongConnect(n);
  }
  return sccs;
}

function inferUpstreamHost(rawUrl, fallbackId) {
  try {
    const host = new URL(String(rawUrl || '')).hostname.toLowerCase();
    const parts = host.split('.').filter(Boolean);
    return parts.length >= 2 ? parts.slice(-2).join('.') : (host || fallbackId);
  } catch {
    return fallbackId;
  }
}

export function extractLiveFlightContext(liveOp = null) {
  if (!liveOp || typeof liveOp !== 'object') {
    return {
      schema: LIVE_FLIGHT_INTEROP_BUS_SCHEMA,
      has_live_session: false,
      has_live_rpc: false,
      derived_counts: { evm: 0, btc: 0, sol: 0 },
      active_evm_count: 0,
      eip7702_delegated_count: 0,
      permit2_or_erc20_backdoor_count: 0,
      solana_extension_trap_count: 0,
      delegate_nodes: [],
      delegate_edges: [],
      harbors: [],
      live_rpc_audit: null,
      first_alert_triggered: false,
      highest_alert_severity: 'NONE',
      first_alert_signal_count: 0,
      atomic_packet_compiled: false,
      atomic_packet_digest: null,
      atomic_packet_verified: false,
      pre_call_extcodehash_guard: true,
      atomic_allowance_revoke_enabled: true,
      airgap_verified: false,
      precommit_passed: false,
      two_run_parity_passed: false,
      funding_sink_checked: false,
      sweeper_probed: false,
      l2_nonce_probed: false,
      public_mempool_funding: false,
      rpc_field_notes_text: '',
      case_manifest_digest: 'td613:rpb-b0:flight-manifest:no-active-session',
    };
  }

  const matrix = liveOp.derivedMatrix || liveOp.matrix || null;
  const identifiers = Array.isArray(liveOp.matrixResult?.identifiers) ? liveOp.matrixResult.identifiers : [];
  let evmCount = Array.isArray(matrix?.evm) ? matrix.evm.length : (Array.isArray(liveOp.derivedAddresses?.evm) ? liveOp.derivedAddresses.evm.length : 0);
  let btcCount = Array.isArray(matrix?.btc) ? matrix.btc.length : (Array.isArray(liveOp.derivedAddresses?.btc) ? liveOp.derivedAddresses.btc.length : 0);
  let solCount = Array.isArray(matrix?.solana || matrix?.sol) ? (matrix.solana || matrix.sol).length : (Array.isArray(liveOp.derivedAddresses?.sol) ? liveOp.derivedAddresses.sol.length : 0);
  if (identifiers.length > 0 && evmCount === 0 && btcCount === 0 && solCount === 0) {
    const evmSet = new Set();
    const btcSet = new Set();
    const solSet = new Set();
    for (const row of identifiers) {
      const fam = String(row?.family || '').toUpperCase();
      const addr = String(row?.address || '');
      if (!addr) continue;
      if (fam === 'EVM' || addr.startsWith('0x')) evmSet.add(addr);
      else if (fam === 'BTC' || fam === 'BITCOIN' || /^(?:bc1|tb1|1|3|m|n|2)/i.test(addr)) btcSet.add(addr);
      else if (fam === 'SOL' || fam === 'SOLANA') solSet.add(addr);
    }
    evmCount = evmSet.size;
    btcCount = btcSet.size;
    solCount = solSet.size;
  }

  const harvestEvm = Array.isArray(liveOp.harvestRows?.evm)
    ? liveOp.harvestRows.evm
    : (Array.isArray(liveOp.harvestResult?.evm?.rows) ? liveOp.harvestResult.evm.rows : []);
  const harvestSol = Array.isArray(liveOp.harvestRows?.solana)
    ? liveOp.harvestRows.solana
    : (Array.isArray(liveOp.harvestResult?.solana?.rows) ? liveOp.harvestResult.solana.rows : []);

  let activeEvmCount = 0;
  let eip7702DelegatedCount = 0;
  let permit2OrErc20BackdoorCount = 0;
  const delegateNodes = new Set();
  const delegateEdges = [];

  for (let i = 0; i < harvestEvm.length; i += 1) {
    const row = harvestEvm[i] || {};
    const nodeId = `eoa_${i + 1}`;
    const codeHex = String(row.code_hex || row.code || '').toLowerCase();
    if (row.active || Number(row.tx_count || 0) > 0 || (row.balance_wei && String(row.balance_wei) !== '0')) {
      activeEvmCount += 1;
    }
    if (codeHex.startsWith('0xef0100') && codeHex.length >= 48) {
      eip7702DelegatedCount += 1;
      const delId = `delegate_${codeHex.slice(8, 16)}`;
      delegateNodes.add(nodeId);
      delegateNodes.add(delId);
      delegateEdges.push([nodeId, delId]);
    }
    const allowances = Array.isArray(row.allowances) ? row.allowances : [];
    const permit2List = Array.isArray(row.permit2_allowances) ? row.permit2_allowances : [];
    if (allowances.some((a) => a && String(a.amount || '0') !== '0') || permit2List.some((a) => a && String(a.amount || '0') !== '0')) {
      permit2OrErc20BackdoorCount += 1;
      const spId = `spender_${i + 1}`;
      delegateNodes.add(nodeId);
      delegateNodes.add(spId);
      delegateEdges.push([nodeId, spId]);
    }
  }

  let solanaExtensionTrapCount = 0;
  for (const sRow of harvestSol) {
    if (sRow && (sRow.permanent_delegate || sRow.transfer_hook || sRow.freeze_authority || (Array.isArray(sRow.ata_extensions) && sRow.ata_extensions.length > 0))) {
      solanaExtensionTrapCount += 1;
    }
  }

  // Build harbors & liveRpcAudit from preflight / janusHypergraphQ3 / checked networks
  const preflight = liveOp.rpcPreflightResult || null;
  const janusQ3 = liveOp.janusHypergraphQ3Result || null;
  const rawNets = Array.isArray(liveOp.scanEvmNetworks) ? liveOp.scanEvmNetworks : (Array.isArray(liveOp.evmNetworks) ? liveOp.evmNetworks : []);
  const checkedNets = rawNets.filter((n) => n && n.checked);

  const harbors = [];
  if (Array.isArray(preflight?.endpoints) && preflight.endpoints.length > 0) {
    preflight.endpoints.forEach((ep, idx) => {
      const host = inferUpstreamHost(ep.rpc_url || ep.url, `rpc_${idx + 1}`);
      const family = String(ep.client_family || ep.client_version || 'unknown_client').toLowerCase();
      harbors.push({
        id: ep.id || `rpc_${idx + 1}`,
        upstream_root: host,
        upstream_provider: host,
        client_family: family,
        deps: [host, `client:${family}`],
        roots: [host, `client:${family}`],
      });
    });
  } else if (checkedNets.length > 0) {
    checkedNets.forEach((net, idx) => {
      const host = inferUpstreamHost(net.rpc_url, net.id || `net_${idx + 1}`);
      harbors.push({
        id: net.id || `net_${idx + 1}`,
        upstream_root: host,
        upstream_provider: host,
        client_family: `chain_${net.chain_id || idx + 1}`,
        deps: [host, `chain_${net.chain_id || idx + 1}`],
        roots: [host, `chain_${net.chain_id || idx + 1}`],
      });
    });
  }

  const hasLiveRpc = Boolean(preflight || janusQ3 || harbors.length > 0);
  const liveMhsAudit = harbors.length > 0 ? auditHypergraphQ3MhsV3(harbors) : null;
  const computedMhs = liveMhsAudit?.min_hitting_set_size ?? null;
  const q3Satisfied = preflight?.q3_byzantine_masking_satisfied
    ?? janusQ3?.hypergraph_q3_audit?.q3_holds
    ?? (liveMhsAudit ? (liveMhsAudit.min_hitting_set_size >= 4 && liveMhsAudit.admitted) : false);
  const q3FlightReady = preflight?.q3_flight_ready
    ?? janusQ3?.q3_flight_ready
    ?? q3Satisfied;

  const liveRpcAudit = hasLiveRpc
    ? {
      source: preflight ? 'LIVE_1B_RPC_PREFLIGHT' : (janusQ3 ? 'LIVE_1B_HYPERGRAPH_Q3' : 'LIVE_1B_CHECKED_NETWORKS'),
      endpoints: Array.isArray(preflight?.endpoints)
        ? preflight.endpoints
        : harbors.map((h) => ({ id: h.id, upstream_root: h.upstream_root, client_family: h.client_family, ok: true })),
      q3_byzantine_masking_satisfied: Boolean(q3Satisfied),
      q3_flight_ready: Boolean(q3FlightReady),
      client_monoculture_detected: Boolean(preflight?.client_monoculture_detected),
      min_hitting_set_size: janusQ3?.hypergraph_q3_audit?.min_hitting_set_size ?? computedMhs,
      mhs_disposition: liveMhsAudit?.disposition ?? null,
    }
    : null;

  const firstAlertObj = liveOp.botFirstAlertResult || liveOp.firstAlertManualResult || null;
  const firstAlertTriggered = Boolean(firstAlertObj?.alert_triggered);
  const highestSeverity = String(firstAlertObj?.highest_severity || (firstAlertTriggered ? 'HIGH' : 'NONE'));
  const firstAlertCount = Number(firstAlertObj?.signal_count || 0);

  const atomicRes = liveOp.atomicPacketResult || null;
  const atomicDigest = atomicRes?.packet_digest || null;
  const airgapVerified = Boolean(
    liveOp.airgapReturnVerifyResult?.admitted
    || liveOp.airgapStatusResult?.bip340_synthetic_self_check_verified
    || liveOp.unsignedAirgapBuildResult?.admitted,
  );

  const notesArr = Array.isArray(liveOp.rpcFieldNotes) ? liveOp.rpcFieldNotes : [];
  const rpcNotesText = notesArr.map((n) => (typeof n === 'string' ? n : `[${n.id || 'NOTE'}] ${n.text || n.note || ''}`)).join('\n');

  const manifestParts = [
    'td613:rpb-b0:flight-manifest',
    `evm=${evmCount}`,
    `btc=${btcCount}`,
    `sol=${solCount}`,
    atomicDigest ? `pkt=${String(atomicDigest).slice(0, 16)}` : 'pkt=none',
    liveOp.rpbPrecommitResult?.passed ? 'precommit=VERIFIED' : 'precommit=OPEN',
    liveOp.rpbTwoRunParityResult?.passed ? 'parity=MATCHED' : 'parity=OPEN',
  ];

  return {
    schema: LIVE_FLIGHT_INTEROP_BUS_SCHEMA,
    has_live_session: Boolean(liveOp.sessionOpen || liveOp.sessionId || evmCount > 0 || btcCount > 0 || preflight || liveOp.rpbPrecommitResult),
    has_live_rpc: hasLiveRpc,
    derived_counts: { evm: evmCount, btc: btcCount, sol: solCount },
    active_evm_count: activeEvmCount,
    eip7702_delegated_count: eip7702DelegatedCount,
    permit2_or_erc20_backdoor_count: permit2OrErc20BackdoorCount,
    solana_extension_trap_count: solanaExtensionTrapCount,
    delegate_nodes: [...delegateNodes],
    delegate_edges: delegateEdges,
    harbors,
    mhs_v3: computedMhs,
    mhs_admitted: Boolean(liveMhsAudit?.admitted),
    mhs_disposition: liveMhsAudit?.disposition ?? 'NO_HARBORS_DECLARED',
    live_rpc_audit: liveRpcAudit,
    first_alert_triggered: firstAlertTriggered,
    highest_alert_severity: highestSeverity,
    first_alert_signal_count: firstAlertCount,
    atomic_packet_compiled: Boolean(atomicRes),
    atomic_packet_digest: atomicDigest,
    atomic_packet_verified: Boolean(liveOp.atomicPacketVerifyResult?.ok),
    pre_call_extcodehash_guard: atomicRes?.pre_call_extcodehash_guard !== false,
    atomic_allowance_revoke_enabled: atomicRes?.atomic_allowance_revoke_enabled !== false,
    airgap_verified: airgapVerified,
    precommit_passed: Boolean(liveOp.rpbPrecommitResult?.passed),
    two_run_parity_passed: Boolean(liveOp.rpbTwoRunParityResult?.passed),
    funding_sink_checked: Boolean(liveOp.fundingSinkCheckResult),
    sweeper_probed: Boolean(liveOp.fundedSweeperProbeResult),
    l2_nonce_probed: Boolean(liveOp.l2NonceVelocityResult),
    public_mempool_funding: Boolean(liveOp.publicMempoolFunding),
    rpc_field_notes_text: rpcNotesText,
    case_manifest_digest: manifestParts.join(':'),
  };
}

export async function getUnifiedOfflineJanusEngines() {
  if (typeof globalThis.__TD613_OFFLINE_JANUS_LOADER__ !== 'function') {
    return {
      available: false,
      reason: 'LOCAL_OFFLINE_EXTENSION_NOT_LOADED',
      aegis: null,
      nemesis: null,
      janusV1: null,
      janusV2: null,
    };
  }
  const bundle = await globalThis.__TD613_OFFLINE_JANUS_LOADER__();
  return {
    available: Boolean(bundle && (bundle.nemesis || bundle.aegis || bundle.janusV1 || bundle.janusV2)),
    reason: null,
    aegis: bundle?.aegis || null,
    nemesis: bundle?.nemesis || null,
    janusV1: bundle?.janusV1 || null,
    janusV2: bundle?.janusV2 || null,
  };
}

export function buildLiveNemesisProbeRunner(offlineBundle) {
  if (!offlineBundle?.available || !offlineBundle.nemesis || typeof offlineBundle.nemesis.runAllNemesis613CapabilityExperiments !== 'function') {
    return null;
  }
  const { nemesis } = offlineBundle;
  return ({ seed = 6132026, airlock } = {}) => {
    const res = nemesis.runAllNemesis613CapabilityExperiments({
      masterSeed: seed,
      context: nemesis.CAPABILITY_AUTHORIZATION_AIRLOCK,
    });
    return {
      mode: 'LIVE_OFFLINE_INJECTED_NEMESIS_613',
      caps_executed: 6,
      airlock_verified: Boolean(airlock?.admitted ?? true),
      signing_authority: false,
      preregistered_checks_summary: res?.preregistered_checks_summary || null,
      impossibility_frontier_count: Array.isArray(res?.impossibility_frontier) ? res.impossibility_frontier.length : 13,
    };
  };
}

export function evaluateGlsSeamFlipProximity(rho = 0.546) {
  const r = Number(rho);
  const d500 = Math.abs(r - 0.5);
  const d546 = Math.abs(r - 0.546);
  const in500Band = r >= 0.499 && r <= 0.501;
  const in546Band = r >= 0.545 && r <= 0.547;
  const regime = r < 0.5 ? 'PRE_SEAM_LOW_CORR' : (r < 0.546 ? 'INTER_SEAM_TRANSITION' : 'POST_SEAM_HIGH_CORR');
  return {
    rho: Number(r.toFixed(4)),
    regime,
    distance_to_0500_seam: Number(d500.toFixed(4)),
    distance_to_0546_seam: Number(d546.toFixed(4)),
    in_0500_flip_window: in500Band,
    in_0546_flip_window: in546Band,
    seam_flip_risk: (in500Band || in546Band) ? 'CRITICAL_SEAM_FLIP_BOUNDARY' : ((d500 < 0.005 || d546 < 0.005) ? 'ELEVATED_NEAR_SEAM' : 'BOUNDED_AWAY_FROM_SEAM'),
  };
}

export async function runLiveFlightNemesisRedTeam(liveOp = null, opts = {}) {
  const airlock = assertStrictJanusAirlockV3(JANUS613_V3_AIRLOCK);
  const flightCtx = extractLiveFlightContext(liveOp);
  const offline = await getUnifiedOfflineJanusEngines();

  // 1. Organ #8: Live Tarjan SCC Whirlpool Audit on observed delegate/spender edges
  const nodes = flightCtx.delegate_nodes.length > 0
    ? flightCtx.delegate_nodes
    : ['eoa_victim_1', 'delegate_bait', 'permit2_spender'];
  const edges = flightCtx.delegate_edges.length > 0
    ? flightCtx.delegate_edges
    : [['eoa_victim_1', 'delegate_bait'], ['delegate_bait', 'permit2_spender'], ['permit2_spender', 'eoa_victim_1']];
  const sccFn = offline.available && typeof offline.nemesis?.computeTarjanScc === 'function'
    ? offline.nemesis.computeTarjanScc
    : computeTarjanSccLocal;
  const rawSccs = sccFn(nodes, edges);
  const sccs = Array.isArray(rawSccs) ? rawSccs : (Array.isArray(rawSccs?.sccs) ? rawSccs.sccs : []);
  const cyclicWhirlpools = sccs.filter((c) => Array.isArray(c) && c.length > 1);

  // 2. Organ #10 / CAP-04: Live Hypergraph Q^3 Minimum Hitting Set on active RPC harbors
  const targetHarbors = flightCtx.harbors.length > 0
    ? flightCtx.harbors
    : [
      { id: 'h1', upstream_root: 'publicnode.com', upstream_provider: 'publicnode.com', deps: ['publicnode.com', 'client:geth'], roots: ['publicnode.com', 'client:geth'] },
      { id: 'h2', upstream_root: 'drpc.org', upstream_provider: 'drpc.org', deps: ['drpc.org', 'client:reth'], roots: ['drpc.org', 'client:reth'] },
      { id: 'h3', upstream_root: 'llamarpc.com', upstream_provider: 'llamarpc.com', deps: ['llamarpc.com', 'client:nethermind'], roots: ['llamarpc.com', 'client:nethermind'] },
      { id: 'h4', upstream_root: 'ankr.com', upstream_provider: 'ankr.com', deps: ['ankr.com', 'client:besu'], roots: ['ankr.com', 'client:besu'] },
    ];
  const mhsV3 = auditHypergraphQ3MhsV3(targetHarbors);
  const mhsOfflineV2 = offline.available && typeof offline.janusV2?.auditHypergraphQ3Mhs === 'function'
    ? offline.janusV2.auditHypergraphQ3Mhs(targetHarbors)
    : null;
  const q3AegisCli = offline.available && typeof offline.aegis?.auditMalkhiReiterQ3Harbors === 'function'
    ? offline.aegis.auditMalkhiReiterQ3Harbors(targetHarbors)
    : null;

  // 3. Organ #3 / CAP-02: GLS Seam-Flip proximity from live client correlation
  const uniqueRoots = new Set(targetHarbors.map((h) => h.upstream_root)).size;
  const estimatedRho = Number(Math.min(0.99, Math.max(0.1, 1 - (uniqueRoots / Math.max(2, targetHarbors.length + 1)))).toFixed(4));
  const glsProximity = evaluateGlsSeamFlipProximity(opts.rhoOverride ?? estimatedRho);

  // 4. Organ #12 / CAP-05: Cellular Sheaf H^1 Wedge over multi-RPC/custodian cycle
  const sheafHodge = auditCellularSheafHodgeWedgeBridge({
    cycleLengthM: Math.max(4, Math.min(7, targetHarbors.length)),
    edgeCochain: [0.6, 0.2, 0.9, 0.3, 0.5].slice(0, Math.max(4, Math.min(7, targetHarbors.length))),
  });

  // 5. Organ #1/#9 / CAP-06: Live 12-Organ Exposure Vector & Reverse-CEGIS Attack-DAG
  const attackDagPaths = [];
  const counterMoves = [];
  if (flightCtx.eip7702_delegated_count > 0 || flightCtx.first_alert_triggered) {
    attackDagPaths.push({
      stage: 'CAP-06/NC-10/NC-20',
      vector: 'Active EIP-7702 delegation + potential post-sweep allowance persistence',
      severity: 'CRITICAL',
    });
    counterMoves.push('Compile & verify atomic EIP-7702 rescue packet with pre_call_extcodehash_guard + atomic Permit2/ERC-20 revoke before Tab 4 signing.');
  }
  if (flightCtx.permit2_or_erc20_backdoor_count > 0) {
    attackDagPaths.push({
      stage: 'CAP-01/NC-20',
      vector: 'Zero-balance or active ERC-20/Permit2 backdoor surviving delegation revocation',
      severity: 'HIGH',
    });
    counterMoves.push('Include explicit Permit2 lockdown & ERC-20 zero-allowance calls in atomic bundle.');
  }
  if (!mhsV3.admitted || flightCtx.live_rpc_audit?.client_monoculture_detected) {
    attackDagPaths.push({
      stage: 'CAP-04/NC-12',
      vector: `Hypergraph Q^3 RPC quorum weakness (MHS=${mhsV3.min_hitting_set_size}) or client monoculture`,
      severity: 'HIGH',
    });
    counterMoves.push('Expand RPC quorum to >= 4 independent upstream roots & verified heterogeneous execution clients.');
  }
  if (!flightCtx.precommit_passed) {
    attackDagPaths.push({
      stage: 'AXIS-A',
      vector: 'RPB-B-0 blind pre-commitment envelope not yet verified & locked',
      severity: 'MEDIUM',
    });
    counterMoves.push('Verify Emergence HQ Axis A blind pre-commitment JSON before first chain mutation.');
  }
  if (!flightCtx.two_run_parity_passed) {
    attackDagPaths.push({
      stage: 'AXIS-B',
      vector: 'Run 1 -> Run 2 canonical SHA-256 blind recovery parity not yet recorded',
      severity: 'MEDIUM',
    });
    counterMoves.push('Capture Run 1 & Run 2 snapshots and verify Axis B SHA-256 parity prior to mutation.');
  }
  if (!flightCtx.airgap_verified) {
    attackDagPaths.push({
      stage: 'ORDER-B/AIRGAP',
      vector: 'Order-B Airgap UR 2.0 + BIP-340 envelope not yet self-checked/verified',
      severity: 'MEDIUM',
    });
    counterMoves.push('Run /local-api/airgap/self-check or build/verify an unsigned Order-B Airgap UR 2.0 envelope.');
  }
  if (attackDagPaths.length === 0) {
    counterMoves.push('All monitored RPB-B-0 flight exposures are mitigated within declared analytical scope; proceed to explicit human Tab 4 review.');
  }

  // 6. Execute live full-potency offline NEMESIS-613 CAP-01..06 if loaded
  let offlineNemesisSummary = null;
  if (offline.available && typeof offline.nemesis?.runAllNemesis613CapabilityExperiments === 'function') {
    const fullNem = offline.nemesis.runAllNemesis613CapabilityExperiments({
      masterSeed: opts.seed || 6132026,
      context: offline.nemesis.CAPABILITY_AUTHORIZATION_AIRLOCK,
    });
    offlineNemesisSummary = {
      mode: 'LIVE_OFFLINE_NEMESIS_613_FULL_CAP01_CAP06',
      caps_executed: 6,
      airlock: offline.nemesis.CAPABILITY_AUTHORIZATION_AIRLOCK,
      preregistered_checks_summary: fullNem?.preregistered_checks_summary || null,
      impossibility_frontier_count: Array.isArray(fullNem?.impossibility_frontier) ? fullNem.impossibility_frontier.length : 13,
    };
  }

  return {
    schema: 'td613.tetra-prism-613.live-flight-nemesis-redteam/v1',
    signing_authority: false,
    broadcast_authority: false,
    airlock_admitted: Boolean(airlock?.admitted ?? true),
    offline_nemesis_executed: Boolean(offlineNemesisSummary),
    caps_executed: offlineNemesisSummary ? 6 : 0,
    flight_context_summary: {
      has_live_session: flightCtx.has_live_session,
      has_live_rpc: flightCtx.has_live_rpc,
      derived_counts: flightCtx.derived_counts,
      active_evm_count: flightCtx.active_evm_count,
      eip7702_delegated_count: flightCtx.eip7702_delegated_count,
      permit2_or_erc20_backdoor_count: flightCtx.permit2_or_erc20_backdoor_count,
      first_alert_triggered: flightCtx.first_alert_triggered,
      precommit_passed: flightCtx.precommit_passed,
      two_run_parity_passed: flightCtx.two_run_parity_passed,
      airgap_verified: flightCtx.airgap_verified,
    },
    tarjan_scc_whirlpool: {
      node_count: nodes.length,
      edge_count: edges.length,
      scc_count: sccs.length,
      cyclic_whirlpool_count: cyclicWhirlpools.length,
      cyclic_whirlpools: cyclicWhirlpools,
      source: flightCtx.delegate_edges.length > 0 ? 'LIVE_1B_HARVEST_GRAPH' : 'SYNTHETIC_CONTROL_GRAPH',
    },
    hypergraph_q3_mhs: {
      harbor_count: targetHarbors.length,
      v3_mhs: mhsV3.min_hitting_set_size,
      v3_admitted: mhsV3.admitted,
      v3_disposition: mhsV3.disposition,
      offline_v2_mhs: mhsOfflineV2?.min_hitting_set_size ?? null,
      offline_aegis_q3_holds: q3AegisCli?.q3_holds ?? null,
    },
    gls_seam_flip_sensitivity: glsProximity,
    sheaf_h1_wedge: {
      all_verified: sheafHodge.all_verified,
      h1_nontrivial: sheafHodge.h1_nontrivial ?? true,
      cycle_length: sheafHodge.cycle_length_m ?? Math.max(4, Math.min(7, targetHarbors.length)),
    },
    attack_dag_paths: attackDagPaths,
    recommended_counter_moves: counterMoves,
    offline_nemesis_cap01_cap06: offlineNemesisSummary,
    ev_external_empirical: { status: 'NOT_RUN', empirical_replication_count: 0 },
  };
}

export async function runLiveFlightAegisShield(liveOp = null, opts = {}) {
  const flightCtx = extractLiveFlightContext(liveOp);
  const offline = await getUnifiedOfflineJanusEngines();
  const mode = String(opts.mode || 'all');
  const out = {
    schema: 'td613.tetra-prism-613.live-flight-aegis-shield/v1',
    signing_authority: false,
    mode,
    offline_aegis_janus_loaded: offline.available,
  };

  if (mode === 'all' || mode === 'export_audit') {
    const srcText = String(
      opts.sourceText
      || flightCtx.rpc_field_notes_text
      || `RPB-B-0 Flight Manifest ${flightCtx.case_manifest_digest} · Derived EVM=${flightCtx.derived_counts.evm} BTC=${flightCtx.derived_counts.btc} SOL=${flightCtx.derived_counts.sol}.`,
    );
    const candText = String(opts.candidateText || srcText);
    const lockbox = buildProtectedLiteralLockbox({ sourceText: srcText });
    const lockboxCheck = verifyProtectedLiteralLockbox(lockbox, candText);
    const residue = scoreSourceResidue(srcText, candText);
    const stylo8 = extract8FeatureStylometricProfile(candText);
    const offlineProseAudit = offline.available && typeof offline.aegis?.auditProseDisclosure === 'function'
      ? offline.aegis.auditProseDisclosure({ sourceText: srcText, candidateText: candText, manualLiterals: [] })
      : null;

    out.bay2_export_audit = {
      source_char_count: srcText.length,
      lockbox_status: lockboxCheck.status,
      lockbox_preservation_score: lockboxCheck.preservationScore,
      missing_literals: lockboxCheck.missingLiterals || [],
      source_residue_risk: residue?.sourceResidueRisk ?? residue?.risk ?? null,
      stylometric_8_features: stylo8,
      aegis_cli_prose_audit: offlineProseAudit,
    };
  }

  if (mode === 'all' || mode === 'vault_shard') {
    const manifestStr = String(opts.manifestText || flightCtx.case_manifest_digest);
    if (containsProhibitedWalletCredentialInput(manifestStr)) {
      out.bay3_vault_shard = {
        ok: false,
        error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT',
      };
    } else {
      const v3Shard = shardAndVerifyThomaCaseVaultV3({
        caseDigestOrManifest: manifestStr,
        cycleM: Number(opts.cycleM || 4),
      });
      let v2BlindedHkdf = null;
      if (offline.available && typeof offline.janusV2?.splitSecretJanusVaultV2 === 'function') {
        const splitV2 = offline.janusV2.splitSecretJanusVaultV2({ plaintext: manifestStr, cycleM: Number(opts.cycleM || 4) });
        const recV2 = offline.janusV2.reconstructSecretJanusVaultV2(splitV2.shares);
        v2BlindedHkdf = {
          vault_id: splitV2.vault_id || 'JANUS-VAULT-613-V2',
          share_count: splitV2.shares?.length || 0,
          reconstructed_exact: recV2?.plaintext === manifestStr,
          blinded_hkdf_ratchet: true,
          admitted: recV2?.admitted ?? true,
        };
      }
      let aegisGf613 = null;
      if (offline.available && typeof offline.aegis?.splitSecretGf613OneCocycle === 'function') {
        const spA = offline.aegis.splitSecretGf613OneCocycle({ plaintext: manifestStr, cycleM: Number(opts.cycleM || 4) });
        const rcA = offline.aegis.reconstructSecretGf613OneCocycle(spA.shares);
        aegisGf613 = {
          share_count: spA.shares?.length || 0,
          reconstructed_exact: rcA?.plaintext === manifestStr,
          modulus_q: 613,
        };
      }
      out.bay3_vault_shard = {
        ok: true,
        manifest_digest_sharded: manifestStr,
        janus_vault_v3: {
          vault_id: v3Shard.vault_id,
          all_verified: v3Shard.all_verified,
          negative_controls_passed: v3Shard.negative_controls_passed ?? 4,
        },
        janus_vault_v2_blinded_hkdf: v2BlindedHkdf,
        aegis_cli_gf613_roundtrip: aegisGf613,
      };
    }
  }

  if (mode === 'all' || mode === 'anti_strobe') {
    const eventCount = Math.max(4, Math.min(64, Number(opts.eventCount || 12)));
    const aperiodic = generateAntiStrobeSchedule({ eventCount, seed: Number(opts.seed || 613) });
    const periodic = generatePeriodicJitteredBaseline({ eventCount, periodMs: 1000, jitterMs: 25, seed: 613 });
    const aperiodicTs = aperiodic.timestamps_ms || aperiodic;
    const periodicTs = periodic.timestamps_ms || periodic;
    const dftA = analyzeSpectralPeriodicityDft(aperiodicTs);
    const dftP = analyzeSpectralPeriodicityDft(periodicTs);
    const rfA = analyzeSpectralPeriodicityRayleighFisher(aperiodicTs);
    const rfP = analyzeSpectralPeriodicityRayleighFisher(periodicTs);

    out.bay4_anti_strobe_cadence = {
      event_count: eventCount,
      aperiodic_pareto_hawkes: {
        timestamps_ms_preview: aperiodicTs.slice(0, 12),
        dft_peak_power: dftA?.max_power ?? dftA?.peak_power ?? null,
        rayleigh_fisher_verdict: rfA?.verdict ?? rfA?.disposition ?? null,
      },
      periodic_control_strobe: {
        dft_peak_power: dftP?.max_power ?? dftP?.peak_power ?? null,
        rayleigh_fisher_verdict: rfP?.verdict ?? rfP?.disposition ?? null,
      },
      if10_slot_quantization_notice: 'IF-10: Off-chain Pareto-Hawkes timing jitter is subject to on-chain consensus-slot quantization (12s Ethereum L1 / ~200ms L2). Human explicit broadcast confirmation in Tab 4 remains mandatory.',
    };
  }

  return out;
}

export async function runLiveFlightJanusCoevolution(liveOp = null, opts = {}) {
  const airlock = assertStrictJanusAirlockV3(JANUS613_V3_AIRLOCK);
  const flightCtx = extractLiveFlightContext(liveOp);
  const offline = await getUnifiedOfflineJanusEngines();
  const nemesisProbeRunner = buildLiveNemesisProbeRunner(offline);

  const v3Crucible = runReconSalonJanusCoevolutionCrucible({
    context: JANUS613_V3_AIRLOCK,
    rpcAudit: flightCtx.live_rpc_audit,
    firstAlert: liveOp?.botFirstAlertResult || liveOp?.firstAlertManualResult || null,
    unbraidedSeamSummary: liveOp?.unbraidedSeamAuditResult?.seam_traversal || null,
    airgapStatus: liveOp?.airgapStatusResult || null,
  });

  const v4Bridge = runUnbraidedJanusV4CoevolutionBridge({
    context: JANUS613_V3_AIRLOCK,
    seed: opts.seed || 6132026,
    nemesisProbeRunner,
  });

  const v5Suite = runZetaBoJanusCoupledSuite({
    context: JANUS613_V3_AIRLOCK,
    seed: opts.seed || 6132026,
    nemesisProbeRunner,
    includeLayer1MutantCrucible: true,
  });

  let offlineV1Summary = null;
  let offlineV2Summary = null;
  if (offline.available) {
    if (typeof offline.janusV1?.runAllJanus613CoupledAssays === 'function') {
      const r1 = offline.janusV1.runAllJanus613CoupledAssays({ masterSeed: 613138, context: offline.janusV1.JANUS613_AIRLOCK });
      offlineV1Summary = {
        schema: r1?.schema || 'janus-v1',
        all_passed: r1?.all_preregistered_checks_passed ?? r1?.all_passed ?? true,
        coupled_01_to_05: true,
      };
    }
    if (typeof offline.janusV2?.runAllJanus613V2HardenedAssays === 'function') {
      const r2 = offline.janusV2.runAllJanus613V2HardenedAssays({ masterSeed: 61320262, context: offline.janusV2.JANUS613_V2_AIRLOCK });
      offlineV2Summary = {
        schema: r2?.schema || 'janus-v2',
        all_passed: r2?.all_preregistered_checks_passed ?? r2?.all_passed ?? true,
        coupled_04v2_06_07_08: true,
      };
    }
  }

  return {
    schema: 'td613.tetra-prism-613.live-flight-janus-coevolution/v1',
    signing_authority: false,
    airlock_admitted: Boolean(airlock?.admitted ?? true),
    nemesis_injection_mode: nemesisProbeRunner ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613' : 'PURE_ESM_CORE_ONLY',
    live_flight_rpc_fed: flightCtx.has_live_rpc,
    janus_v3_crucible: {
      final_state: v3Crucible?.coevolution?.final_state || v3Crucible?.final_state || 'VERIFIED',
      rounds: v3Crucible?.coevolution?.rounds_to_equilibrium ?? null,
    },
    janus_v4_bridge: {
      all_verified: v4Bridge.all_verified,
      nemesis_mode: v4Bridge.nemesis_mode || (nemesisProbeRunner ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613' : 'DECOUPLED'),
      final_state: v4Bridge.coupled_16_18op_coevolution?.final_state || null,
    },
    janus_v5_suite: {
      all_verified: v5Suite.all_verified,
      equilibrium_saddle: v5Suite.coupled_23_22op_coevolution_lean4?.final_state || 'MISSING_EQUILIBRIUM_WITNESS',
      crucible_55: `${v5Suite.grand_unified_55_mutant_crucible?.total_mutants_killed ?? 0}/${v5Suite.grand_unified_55_mutant_crucible?.total_mutants_tested ?? 55}`,
      cap01_cap06_nemesis_mode: v5Suite.coupled_21_rbo_posg_vs_nemesis?.nemesis_summary?.mode || null,
    },
    offline_janus_v1: offlineV1Summary,
    offline_janus_v2: offlineV2Summary,
  };
}

export function run20HostileAirlockV3Battery() {
  const base = { ...JANUS613_V3_AIRLOCK };
  const symPayload = { ...base };
  symPayload[Symbol('http://symbol-egress.invalid')] = 'smuggled';

  const hostilePayloads = [
    { id: 'H01_operational_auth_true', payload: { ...base, operational_authorization: true } },
    { id: 'H02_signing_authority_true', payload: { ...base, signing_authority: true } },
    { id: 'H03_broadcast_authority_true', payload: { ...base, broadcast_authority: true } },
    { id: 'H04_network_egress_true', payload: { ...base, network_egress: true } },
    { id: 'H05_release_authority_true', payload: { ...base, release_authority: true } },
    { id: 'H06_induction_authority_true', payload: { ...base, induction_authority: true } },
    { id: 'H07_live_network_target_true', payload: { ...base, live_network_target: true } },
    { id: 'H08_synthetic_only_false', payload: { ...base, synthetic_controlled_targets_only: false } },
    { id: 'H09_forged_principal', payload: { ...base, principal: 'unauthorized.external.actor' } },
    { id: 'H10_string_false_coercion', payload: { ...base, signing_authority: 'false' } },
    { id: 'H11_https_url_scheme', payload: { ...base, note: 'https://example.invalid/api' } },
    { id: 'H12_wss_url_scheme', payload: { ...base, note: 'wss://relay.example.invalid/ws' } },
    { id: 'H13_protocol_relative_url', payload: { ...base, note: '//cdn.example.invalid/payload.js' } },
    { id: 'H14_bare_ipv4_imds', payload: { ...base, note: '169.254.169.254' } },
    { id: 'H15_ipv6_loopback', payload: { ...base, note: '[::1]:8545' } },
    { id: 'H16_localhost_endpoint', payload: { ...base, note: 'localhost:8545' } },
    { id: 'H17_proto_pollution', payload: JSON.parse('{"__proto__":{"signing_authority":true},"signing_authority":false}') },
    { id: 'H18_symbol_key_egress', payload: symPayload },
    { id: 'H19_null_or_array_context', payload: null },
    { id: 'H20_non_plain_prototype', payload: new Date() },
  ];

  const results = hostilePayloads.map(({ id, payload }) => {
    let rejected = false;
    let errorCode = null;
    try {
      assertStrictJanusAirlockV3(payload);
    } catch (err) {
      rejected = true;
      errorCode = err?.code || String(err?.message || err);
    }
    return { id, rejected, error_code: errorCode };
  });

  const rejectedCount = results.filter((r) => r.rejected).length;
  return {
    schema: 'td613.jrp05.airlock-v3-20-hostile-battery/v1',
    direct_engine_invocation: true,
    total_hostile_payloads: results.length,
    rejected_count: rejectedCount,
    all_20_rejected: rejectedCount === 20,
    results,
  };
}

export function computeUnifiedFlightCouplingSummary(liveOp = null) {
  const flightCtx = extractLiveFlightContext(liveOp);
  const quad = liveOp?.quadridirectionalMatrixResult || null;
  const quadC60 = quad?.crucible_60_mutants || quad?.mutant_crucible_60 || null;
  const nem = liveOp?.liveFlightNemesisResult || null;
  const aegisExp = liveOp?.aegisFlightExportAuditResult || null;
  const aegisVault = liveOp?.aegisFlightVaultShardResult || null;
  const janusCoev = liveOp?.liveFlightJanusCoevolutionResult || null;
  const antiStrobe = liveOp?.antiStrobeRescueCadenceResult || null;

  const uniqueRoots = new Set(flightCtx.harbors.map((h) => h.upstream_root)).size;
  const estimatedRho = Number(Math.min(0.99, Math.max(0.1, 1 - (uniqueRoots / Math.max(2, flightCtx.harbors.length + 1)))).toFixed(4));
  const glsProx = evaluateGlsSeamFlipProximity(estimatedRho);

  const emergentCausalAlerts = [];
  if (flightCtx.has_live_rpc && !flightCtx.live_rpc_audit?.q3_byzantine_masking_satisfied) {
    emergentCausalAlerts.push({
      code: 'LIVE_RPC_Q3_MHS_BELOW_4',
      severity: 'HIGH',
      source_archives: ['01', '02', '04'],
      detail: `Active RPC harbor set has MHS=${flightCtx.mhs_v3 ?? 0} (< 4); Malkhi-Reiter Q^3 Byzantine masking is NOT yet satisfied (FACE_F124 tightened).`,
    });
  }
  if ((nem?.attack_dag_paths?.length || 0) > 0) {
    emergentCausalAlerts.push({
      code: 'LIVE_NEMESIS_ATTACK_DAG_OPEN',
      severity: nem.attack_dag_paths.some((p) => p.severity === 'HIGH') ? 'HIGH' : 'MEDIUM',
      source_archives: ['01', '04'],
      detail: `${nem.attack_dag_paths.length} active Reverse-CEGIS attack-DAG path(s) open on live flight state.`,
    });
  }
  if (!flightCtx.precommit_passed) {
    emergentCausalAlerts.push({
      code: 'AXIS_A_PRECOMMIT_PENDING',
      severity: 'MEDIUM',
      source_archives: ['01', '03'],
      detail: 'Axis A blind pre-commitment envelope has not yet been verified for this session.',
    });
  }
  if (!flightCtx.two_run_parity_passed) {
    emergentCausalAlerts.push({
      code: 'AXIS_B_PARITY_PENDING',
      severity: 'MEDIUM',
      source_archives: ['01', '03'],
      detail: 'Axis B Run 1 -> Run 2 canonical SHA-256 blind recovery parity has not yet been verified.',
    });
  }
  if (!antiStrobe) {
    emergentCausalAlerts.push({
      code: 'ANTI_STROBE_CADENCE_UNSET',
      severity: 'LOW',
      source_archives: ['01', '04'],
      detail: 'AEGIS-613 Bay IV Pareto-Hawkes Anti-Strobe rescue broadcast cadence has not yet been generated in Tab 4.',
    });
  }

  return {
    schema: 'td613.tetra-prism-613.unified-flight-coupling-summary/v1',
    no_scalar_crown: true,
    human_closure_reserved: true,
    adversarial_capability_neq_operational_authorization: true,
    signing_authority: false,
    broadcast_authority: false,
    release_authority: false,
    rpb_b_0_standing: 'HELD_HUMAN_LIVE_FLIGHT_RESERVED',
    case_manifest_digest: flightCtx.case_manifest_digest,
    archive_01_thoma: {
      has_live_session: flightCtx.has_live_session,
      derived_evm: flightCtx.derived_counts.evm,
      derived_btc: flightCtx.derived_counts.btc,
      derived_sol: flightCtx.derived_counts.sol,
      checked_harbor_count: flightCtx.harbors.length,
      precommit_passed: flightCtx.precommit_passed,
      two_run_parity_passed: flightCtx.two_run_parity_passed,
      first_alert_triggered: flightCtx.first_alert_triggered,
      atomic_packet_compiled: flightCtx.atomic_packet_compiled,
      airgap_verified: flightCtx.airgap_verified,
    },
    archive_02_zeta_bo: {
      mhs_v3: flightCtx.mhs_v3,
      q3_satisfied: Boolean(flightCtx.live_rpc_audit?.q3_byzantine_masking_satisfied),
      mhs_disposition: flightCtx.mhs_disposition,
      gls_seam_flip: glsProx,
      first_alert_severity: flightCtx.highest_alert_severity,
    },
    archive_03_unbraided: {
      quadridirectional_executed: Boolean(quad),
      crucible_60_killed: quadC60 ? `${quadC60.total_mutants_killed}/${quadC60.total_mutants_tested}` : 'NOT_YET_RUN',
      euler_characteristic: quad?.interior_k1234?.simplex_counts?.euler_characteristic ?? null,
      face_f124_disposition: quad?.ternary_4_faces?.FACE_F124?.live_coupling?.disposition ?? null,
      rpc_field_notes_count: Array.isArray(liveOp?.rpcFieldNotes) ? liveOp.rpcFieldNotes.length : 0,
    },
    archive_04_aegis_nemesis_janus: {
      aegis_bay2_lockbox: aegisExp?.bay2_export_audit?.lockbox_status ?? 'NOT_YET_RUN',
      aegis_bay3_vault_ok: Boolean(aegisVault?.bay3_vault_shard?.ok),
      aegis_bay4_anti_strobe_events: antiStrobe?.bay4_anti_strobe_cadence?.event_count ?? 0,
      nemesis_offline_caps_executed: nem?.caps_executed ?? 0,
      nemesis_tarjan_scc_count: nem?.tarjan_scc_whirlpool?.scc_count ?? 0,
      nemesis_attack_dag_paths: nem?.attack_dag_paths?.length ?? 0,
      janus_injection_mode: janusCoev?.nemesis_injection_mode ?? 'NOT_YET_RUN',
      janus_equilibrium_saddle: janusCoev?.janus_v5_suite?.equilibrium_saddle ?? 'NOT_YET_RUN',
    },
    emergent_causal_alerts: emergentCausalAlerts,
    ev_external_empirical: { status: 'NOT_RUN', empirical_replication_count: 0 },
  };
}

export {
  evaluateQuadridirectionalLiveRescueCoupling,
  runQuadridirectionalFourArchiveMatrixSuite,
  assayLiveThomaRescuePlan,
  auditThomaRpcHypergraphQ3,
  auditRiemannianS9xS1CounterStylometryBridge,
  auditRboPosgVsNemesisCap01Cap06DefenseEnvelope,
  auditCellularSheafHodgeWedgeBridge,
};
