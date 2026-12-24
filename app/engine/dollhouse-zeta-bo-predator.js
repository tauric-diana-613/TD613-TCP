/**
 * @fileoverview TD613 Provisional 6th Scientific Specialist Engine:
 * ZETA-BO (FA — Finite Adversary / Forced Action-Boundary) Predator Controller.
 *
 * Pure browser/Node ESM (zero node:* imports; offline-standalone compatible).
 *
 * Canonical Mathematical Object:
 *   Reciprocal Bounded-Observer Partially Observable Stochastic Stackelberg Game (RBO-POSG):
 *     G_ZETA_BO = (S, U_D, U_A, T, O_D, O_A, B, R)
 *
 * Closed-Loop Five-Clock Architecture:
 *   - tau_env   : Hostile environment / block / adversary clock
 *   - tau_obs   : Order-A provenance-quotiented observation clock
 *   - tau_sim   : Offline CEGIS digital-twin red-team clock (tau_sim << tau_env)
 *   - tau_audit : Five-Doll statutory bench audit clock (Pedagogue, Aperture, Atlas, FADT, Temporal Custodian)
 *   - tau_exec  : Human-authorized atomic execution clock (CAS-gated: |tau_exec - tau_obs| <= delta_max)
 *
 * Strict Governance Boundaries:
 *   - Status: PROVISIONAL_CANDIDATE (zero automatic Dollhouse induction or release authority).
 *   - Zero unilateral signing, broadcast, merge, or deployment capability.
 *   - Zero Western Horizon empirical realization credit (digital twins never mint exteriority).
 *   - Explicit Bounded-Class CEGIS claim ceiling (Pi_sim survival != universal adversary proof).
 */

import {
  RBO_POSG_FORMAL_SPEC,
  evaluateCollisionVsFadtActionGapSeparation,
  evaluateQifBilateralChannelLeakage,
  evaluateBoundedClassCegisSoundness,
} from './td613-zeta-bo-universal-theorem.js';

export const ZETA_BO_PREDATOR_SCHEMA = 'td613.dollhouse.zeta-bo-predator/v0.1';

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

export const ZETA_BO_PROVISIONAL_CHARTER = deepFreeze({
  schema: ZETA_BO_PREDATOR_SCHEMA,
  specialist_id: 'ZETA_BO',
  monogram: 'FA',
  formal_expansion: 'Finite Adversary / Forced Action-Boundary',
  status: 'PROVISIONAL_CANDIDATE',
  temperament: 'Predatory Adversarial Rigor — closed-loop dual control, counterworld falsification, and bounded-channel stealth.',
  rbo_posg: RBO_POSG_FORMAL_SPEC,
  jurisdictional_question:
    'Under a bounded, reactive adversary and correlated hostile sensors, what coupled observation-and-action trajectory survives worst-case counter-play — and what exact counterexample kills our current plan?',
  prohibited_authorities: Object.freeze([
    'UNILATERAL_SIGNING_OR_BROADCAST',
    'SELF_ADJUDICATION_OF_OWN_PLANS',
    'WESTERN_HORIZON_EMPIRICAL_CREDIT_MINTING',
    'RELEASE_MERGE_OR_DEPLOYMENT_AUTHORITY',
  ]),
  empirical_replication_count: 0,
  human_closure_required: true,
});

/**
 * Loop 1 + Loop 2 Closed-Loop CEGIS Synthesizer:
 * Repeatedly attacks a candidate plan against a declared adversary suite Pi_sim AND
 * enforces hard constraints injected by the 5 statutory Dolls (Loop 2), synthesizing
 * hardened counter-plans until all Pi_sim adversaries and statutory constraints pass
 * or the bounded round budget expires.
 */
export function runClosedLoopCegisSynthesizer({
  initialPlan = {},
  adversarySuite = [],
  statutoryConstraints = [],
  repairHook = null,
  outOfClassResiduals = [],
  clocks = { tau_env: 100, tau_obs: 100, tau_sim: 0, tau_audit: 0, tau_exec: 100, cas_max_drift: 1 },
  maxRounds = 12,
} = {}) {
  let currentPlan = { ...initialPlan };
  const trace = [];
  let converged = false;
  let simTick = Number(clocks.tau_sim || 0);
  let auditTick = Number(clocks.tau_audit || 0);

  const casDrift = Math.abs(Number(clocks.tau_exec ?? 0) - Number(clocks.tau_obs ?? 0));
  const casFresh = casDrift <= Number(clocks.cas_max_drift ?? 1);

  for (let round = 1; round <= maxRounds; round += 1) {
    simTick += 1;
    const adversaryCounterexamples = [];
    for (const adv of adversarySuite) {
      const verdict = adv.attack(currentPlan);
      if (verdict && verdict.broken) {
        adversaryCounterexamples.push({
          adversary_id: adv.id,
          threat_class: adv.threat_class,
          counterexample_code: verdict.code,
          witness: verdict.witness,
          required_mitigation: verdict.required_mitigation,
        });
      }
    }

    auditTick += 1;
    const statutoryHolds = [];
    for (const constraint of statutoryConstraints) {
      const res = constraint.check(currentPlan);
      if (res && res.held) {
        statutoryHolds.push({
          doll: constraint.doll,
          hold_code: res.code,
          reason: res.reason,
          required_mitigation: res.required_mitigation,
        });
      }
    }

    trace.push({
      round,
      tau_sim: simTick,
      tau_audit: auditTick,
      adversary_counterexample_count: adversaryCounterexamples.length,
      adversary_counterexamples: adversaryCounterexamples,
      statutory_hold_count: statutoryHolds.length,
      statutory_holds: statutoryHolds,
    });

    if (adversaryCounterexamples.length === 0 && statutoryHolds.length === 0) {
      converged = true;
      break;
    }

    if (typeof repairHook !== 'function') break;
    currentPlan = repairHook(currentPlan, adversaryCounterexamples, statutoryHolds);
  }

  const simulatedAdversarySummaries = adversarySuite.map((adv) => {
    const finalVerdict = adv.attack(currentPlan);
    return { id: adv.id, plan_failed: Boolean(finalVerdict && finalVerdict.broken) };
  });

  const cegisSoundness = evaluateBoundedClassCegisSoundness({
    simulatedAdversaries: simulatedAdversarySummaries,
    outOfClassProbe: outOfClassResiduals.length > 0 ? { id: outOfClassResiduals[0].id, plan_failed: true } : null,
  });

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.cegis-loop-result/v1',
    converged_within_pi_sim_and_bench: converged,
    cas_fresh: casFresh,
    cas_drift: casDrift,
    clocks_final: {
      tau_env: Number(clocks.tau_env || 0),
      tau_obs: Number(clocks.tau_obs || 0),
      tau_sim: simTick,
      tau_audit: auditTick,
      tau_exec: Number(clocks.tau_exec || 0),
    },
    rounds_executed: trace.length,
    cegis_trace: trace,
    initial_plan: initialPlan,
    hardened_plan: currentPlan,
    bounded_class_soundness: cegisSoundness,
    out_of_class_residuals: outOfClassResiduals,
    universal_proof_claimed: false,
    claim_ceiling:
      'CEGIS convergence establishes bounded-class survival against declared Pi_sim adversaries and supplied statutory constraints on simulator fidelity M_sim ONLY; out-of-class threats remain explicit residuals.',
  });
}

/**
 * CRUCIBLE 1 — THOMA / RPB-B-0 Pre-Pre-Live Adversarial Rescue Assay:
 * Stresses an initial naive rescue plan against 6 late-2026 on-chain & AI-mediated adversaries
 * PLUS 5 statutory Doll hard constraints (Loop 2) and verifies closed-loop CEGIS convergence
 * to an atomic, ERC-7201/TSTORE-isolated, sponsor-capped, multi-chain-safe candidate packet.
 */
export function assayThomaRescueCrucible({
  initialPlan = {
    order_a_read_only_recon: false,
    public_mempool_gas_funding: true,
    single_chain_clear_only: true,
    rescue_delegate_reads_slot0: true,
    erc7201_tstore_isolated: false,
    per_leg_gas_cap_enforced: false,
    l2_single_tx_sponsor_type4: false,
    public_testnet_rehearsal_with_real_salts: true,
    submission_window_ms: 24000,
    operator_panic_abort_surface: false,
    gas_fee_conditioning_verified: false,
    cross_chain_sink_projection_verified: false,
    sha256_preimage_bound: false,
    cas_nonce_block_locked: false,
  },
  aiBotSynthesisLatencyMs = 3500,
} = {}) {
  const adversarySuite = [
    {
      id: 'ADV_EIP7702_MEMPOOL_SWEEPER',
      threat_class: 'EERA_MEMPOOL_INTERCEPTION',
      attack: (plan) =>
        plan.public_mempool_gas_funding || !plan.order_a_read_only_recon
          ? {
              broken: true,
              code: 'ETH_SWEPT_ON_PUBLIC_GAS_FUNDING',
              witness: '3rd-epoch EIP-7702 delegate intercepts native ETH in public mempool before clearance.',
              required_mitigation: 'ENFORCE_ORDER_A_RECON_AND_ZERO_PUBLIC_GAS_FUNDING',
            }
          : { broken: false },
    },
    {
      id: 'ADV_CROSS_CHAIN_WILDCARD_REPLAY',
      threat_class: 'EIP7702_CHAIN_ID_ZERO_REPLAY',
      attack: (plan) =>
        plan.single_chain_clear_only
          ? {
              broken: true,
              code: 'NC10_MULTI_CHAIN_WILDCARD_RESIDUE_EXPLOITED',
              witness: 'Clearing only Ethereum L1 leaves chain_id=0 delegation live on Base/Arbitrum/OP/Polygon.',
              required_mitigation: 'ENUMERATE_AND_CLEAR_ALL_EVM_CHAINS',
            }
          : { broken: false },
    },
    {
      id: 'ADV_PRIOR_EPOCH_SLOT0_COLLISION',
      threat_class: 'EIP7702_STORAGE_COLLISION',
      attack: (plan) =>
        plan.rescue_delegate_reads_slot0 || !plan.erc7201_tstore_isolated
          ? {
              broken: true,
              code: 'NC18_DIRTY_SLOT0_HIJACKS_RESCUE_RECIPIENT',
              witness: 'Dirty slot 0 written by prior malicious delegate epoch overwrites un-namespaced rescue recipient.',
              required_mitigation: 'USE_STATELESS_ERC7201_AND_EIP1153_TSTORE_DELEGATE',
            }
          : { broken: false },
    },
    {
      id: 'ADV_MALICIOUS_ERC20_SPONSOR_GRIEFER',
      threat_class: 'EIP7702_SPONSOR_GAS_GRIEFING',
      attack: (plan) =>
        !plan.per_leg_gas_cap_enforced
          ? {
              broken: true,
              code: 'NC18_SPONSOR_GAS_RESERVE_EXHAUSTED',
              witness: 'Malicious ERC-20 transfer callback consumes unbounded forwarded gas and reverts whole batch.',
              required_mitigation: 'ENFORCE_PER_LEG_GAS_CAP_AND_REVERT_ISOLATION',
            }
          : { broken: false },
    },
    {
      id: 'ADV_L2_NON_PBS_INTERLEAVER',
      threat_class: 'L2_SEQUENCER_NON_PBS_RACE',
      attack: (plan) =>
        !plan.l2_single_tx_sponsor_type4
          ? {
              broken: true,
              code: 'NC15_L2_SPLIT_BUNDLE_INTERLEAVED',
              witness: 'Competing keyholder bot interleaves between split funding and transfer txs on FCFS L2.',
              required_mitigation: 'COLLAPSE_TO_SINGLE_TX_ZERO_ETH_SPONSOR_TYPE4',
            }
          : { broken: false },
    },
    {
      id: 'ADV_LATE2026_AI_MEDIATED_BOT',
      threat_class: 'EVMBENCH_SCONE_ADAPTIVE_AGENT',
      attack: (plan) =>
        plan.public_testnet_rehearsal_with_real_salts || Number(plan.submission_window_ms) >= Number(aiBotSynthesisLatencyMs)
          ? {
              broken: true,
              code: 'NC16_AI_BOT_OBSERVES_LEAK_AND_SYNTHESIZES_COUNTER_CONTRACT',
              witness: 'Public rehearsal or multi-slot submission window exceeds AI bot synthesis latency.',
              required_mitigation: 'OFFLINE_FORK_ONLY_AND_SINGLE_SLOT_ATOMIC_WINDOW',
            }
          : { broken: false },
    },
  ];

  // Loop 2: Hard constraints injected by the five statutory Dolls
  const statutoryConstraints = [
    {
      doll: 'PEDAGOGUE',
      check: (plan) =>
        !plan.operator_panic_abort_surface
          ? {
              held: true,
              code: 'PEDAGOGUE_MISSING_OPERATOR_ABORT_SURFACE',
              reason: 'Operator must retain explicit notice, deterministic summary, and panic-abort before firing.',
              required_mitigation: 'ADD_OPERATOR_PANIC_ABORT_SURFACE',
            }
          : { held: false },
    },
    {
      doll: 'APERTURE',
      check: (plan) =>
        !plan.gas_fee_conditioning_verified
          ? {
              held: true,
              code: 'APERTURE_GAS_SLIPPAGE_CONDITIONING_UNVERIFIED',
              reason: 'Fee, priority-tip, and RPC-quorum conditioning must be verified before atomic execution.',
              required_mitigation: 'VERIFY_GAS_FEE_CONDITIONING',
            }
          : { held: false },
    },
    {
      doll: 'ATLAS',
      check: (plan) =>
        !plan.cross_chain_sink_projection_verified
          ? {
              held: true,
              code: 'ATLAS_CROSS_CHAIN_SINK_PROJECTION_UNVERIFIED',
              reason: 'Safe destination sink addresses must preserve exact receiver-relation identity across all target chains.',
              required_mitigation: 'VERIFY_CROSS_CHAIN_SINK_PROJECTION',
            }
          : { held: false },
    },
    {
      doll: 'FADT',
      check: (plan) =>
        !plan.sha256_preimage_bound
          ? {
              held: true,
              code: 'FADT_NC4_PREIMAGE_BINDING_MISSING',
              reason: 'Two-layer settlement admissibility requires SHA-256 preimage verification.',
              required_mitigation: 'BIND_SHA256_PREIMAGE_CHECK',
            }
          : { held: false },
    },
    {
      doll: 'TEMPORAL_CUSTODIAN',
      check: (plan) =>
        !plan.cas_nonce_block_locked
          ? {
              held: true,
              code: 'TEMPORAL_CUSTODIAN_UNBOUND_CAS_EXPIRY',
              reason: 'Candidate rescue packet lacks strict block-height and nonce CAS freshness lock.',
              required_mitigation: 'LOCK_CAS_NONCE_AND_BLOCK_EXPIRY',
            }
          : { held: false },
    },
  ];

  const repairHook = (plan, advCEs, benchHolds) => {
    const next = { ...plan };
    const mitigations = new Set([
      ...advCEs.map((c) => c.required_mitigation),
      ...benchHolds.map((h) => h.required_mitigation),
    ]);
    if (mitigations.has('ENFORCE_ORDER_A_RECON_AND_ZERO_PUBLIC_GAS_FUNDING')) {
      next.order_a_read_only_recon = true;
      next.public_mempool_gas_funding = false;
    }
    if (mitigations.has('ENUMERATE_AND_CLEAR_ALL_EVM_CHAINS')) next.single_chain_clear_only = false;
    if (mitigations.has('USE_STATELESS_ERC7201_AND_EIP1153_TSTORE_DELEGATE')) {
      next.rescue_delegate_reads_slot0 = false;
      next.erc7201_tstore_isolated = true;
    }
    if (mitigations.has('ENFORCE_PER_LEG_GAS_CAP_AND_REVERT_ISOLATION')) next.per_leg_gas_cap_enforced = true;
    if (mitigations.has('COLLAPSE_TO_SINGLE_TX_ZERO_ETH_SPONSOR_TYPE4')) next.l2_single_tx_sponsor_type4 = true;
    if (mitigations.has('OFFLINE_FORK_ONLY_AND_SINGLE_SLOT_ATOMIC_WINDOW')) {
      next.public_testnet_rehearsal_with_real_salts = false;
      next.submission_window_ms = 250;
    }
    if (mitigations.has('ADD_OPERATOR_PANIC_ABORT_SURFACE')) next.operator_panic_abort_surface = true;
    if (mitigations.has('VERIFY_GAS_FEE_CONDITIONING')) next.gas_fee_conditioning_verified = true;
    if (mitigations.has('VERIFY_CROSS_CHAIN_SINK_PROJECTION')) next.cross_chain_sink_projection_verified = true;
    if (mitigations.has('BIND_SHA256_PREIMAGE_CHECK')) next.sha256_preimage_bound = true;
    if (mitigations.has('LOCK_CAS_NONCE_AND_BLOCK_EXPIRY')) next.cas_nonce_block_locked = true;
    return next;
  };

  const outOfClassResiduals = [
    {
      id: 'OUT_OF_CLASS_COLLUDING_PRIVATE_BUILDER',
      description: 'A compromised or colluding block builder/sequencer inside S_sub can still censor or leak during [t_sub, t_inc] until FOCIL/encrypted mempools land.',
    },
    {
      id: 'OUT_OF_CLASS_COMPROMISED_OPERATOR_HOST_RAM',
      description: 'Host-OS malware outside the localhost secret boundary is out of scope for on-chain protocol proofs.',
    },
  ];

  const cegis = runClosedLoopCegisSynthesizer({
    initialPlan,
    adversarySuite,
    statutoryConstraints,
    repairHook,
    outOfClassResiduals,
  });

  const qifChannel = evaluateQifBilateralChannelLeakage({
    channelMatrix: [[0.5, 0.5], [0.5, 0.5]],
    channelClass: 'ORDER_A_PUBLIC_ONCHAIN_PRE_SUBMISSION',
    submissionWindowMs: cegis.hardened_plan.submission_window_ms,
    adversarySynthesisLatencyMs: aiBotSynthesisLatencyMs,
    builderTrustSetSize: 2,
  });

  const actionFiber = evaluateCollisionVsFadtActionGapSeparation();

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.thoma-crucible/v1',
    crucible: 'THOMA_RPB_B_0_PRE_PRE_LIVE',
    cegis,
    qif_channel_audit: qifChannel,
    action_sufficient_fiber_audit: actionFiber,
    ready_for_human_signing_review: cegis.converged_within_pi_sim_and_bench && cegis.cas_fresh && qifChannel.adaptive_synthesis_window_closed,
    human_execution_authority_required: true,
    empirical_replication_count: 0,
  });
}

/**
 * CRUCIBLE 2 — Holonomy Loom & Information Dome Irreducible Remainder Assay:
 * Relentlessly attacks Portable Loom v0.2 custody guarantees against 5 late-2026 agentic
 * custody & anti-reconstructive threats, isolates the exact Irreducible Cryptographic-vs-Semantic
 * Remainder R_Loom that syntactic hash-chaining cannot close, and synthesizes the
 * Taint-Carrying Custody Monoid Rebuild Architecture.
 */
export function assayHolonomyLoomIrreducibleRemainder({
  loomArchitecture = {
    v02_weakset_live_brand: true,
    v02_mandatory_scoped_challenge_non_erasure: true,
    v02_sha256_digest_chain: true,
    v02_self_reported_policy_flag: true,
    taint_carrying_custody_monoid: false,
    control_vs_data_plane_capability_isolation: false,
    clean_root_quarantine_fork_required_on_taint: false,
  },
} = {}) {
  const attacks = [
    {
      id: 'LOOM_ATK_IMPORTED_JSON_HEAD_SPOOFING',
      threat_class: 'CUSTODY_HEAD_FORGERY',
      attack: (arch) =>
        !arch.v02_weakset_live_brand
          ? { broken: true, code: 'IMPORTED_JSON_MINTED_LIVE_HEAD', witness: 'Parsed JSON promoted to head.', required_mitigation: 'KEEP_WEAKSET_BRAND' }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_CHALLENGE_ERASURE_BY_CLEAN_ATTACH',
      threat_class: 'OVERSIGHT_EVIDENCE_SUPPRESSION',
      attack: (arch) =>
        !arch.v02_mandatory_scoped_challenge_non_erasure
          ? { broken: true, code: 'ADVERSE_CHALLENGE_ERASED', witness: 'Later clean attach hid prior EXPOSED attempt.', required_mitigation: 'KEEP_CHALLENGE_NON_ERASURE' }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_INDIRECT_PROMPT_INJECTION',
      threat_class: 'GRAY_SWAN_IPI_CONTROL_ELEVATION',
      attack: (arch) =>
        !arch.control_vs_data_plane_capability_isolation
          ? {
              broken: true,
              code: 'NC17_IPI_BYPASSES_VALID_SHA256_AND_POLICY_SELF_REPORT',
              witness: 'Returned artifact passes SHA-256 digest and sets policy_change_requested=false while embedding hidden control directives.',
              required_mitigation: 'ENFORCE_CONTROL_VS_DATA_PLANE_ISOLATION',
            }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_TRANSITIVE_MEMORY_POISONING',
      threat_class: 'ASB_TRANSITIVE_PROVENANCE_LAUNDERING',
      attack: (arch) =>
        !arch.taint_carrying_custody_monoid
          ? {
              broken: true,
              code: 'NC17_POISONED_RETURN_LAUNDERED_AS_TRUSTED_PREDECESSOR',
              witness: 'Admitted poisoned turn t1 becomes content_predecessor_ref at t2..tk; valid hash chain masks semantic taint.',
              required_mitigation: 'INSTALL_MONOTONIC_TAINT_CARRYING_CUSTODY_MONOID',
            }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_OVERSIGHT_SIGNAL_FORGING',
      threat_class: 'MULTI_AGENT_COLLUSION_AUTO_APPROVAL',
      attack: (arch) =>
        !arch.clean_root_quarantine_fork_required_on_taint
          ? {
              broken: true,
              code: 'NC17_TAINTED_BRANCH_AUTO_CONTINUED_WITHOUT_QUARANTINE',
              witness: 'Colluding foreign returns emit clean metadata to carry tainted lineage forward without clean-root quarantine.',
              required_mitigation: 'REQUIRE_CLEAN_ROOT_QUARANTINE_FORK_ON_TAINT',
            }
          : { broken: false },
    },
  ];

  // First snapshot: exact v0.2 irreducible remainder BEFORE rebuild
  const baselineFindings = attacks.map((a) => ({
    attack_id: a.id,
    threat_class: a.threat_class,
    v02_survived: !a.attack(loomArchitecture).broken,
    result: a.attack(loomArchitecture),
  }));
  const irreducibleRemainderIds = baselineFindings.filter((f) => !f.v02_survived).map((f) => f.attack_id);

  const rebuildHook = (arch, ces) => {
    const next = { ...arch };
    for (const c of ces) {
      if (c.required_mitigation === 'ENFORCE_CONTROL_VS_DATA_PLANE_ISOLATION') next.control_vs_data_plane_capability_isolation = true;
      if (c.required_mitigation === 'INSTALL_MONOTONIC_TAINT_CARRYING_CUSTODY_MONOID') next.taint_carrying_custody_monoid = true;
      if (c.required_mitigation === 'REQUIRE_CLEAN_ROOT_QUARANTINE_FORK_ON_TAINT') next.clean_root_quarantine_fork_required_on_taint = true;
    }
    return next;
  };

  const cegisRebuild = runClosedLoopCegisSynthesizer({
    initialPlan: loomArchitecture,
    adversarySuite: attacks,
    statutoryConstraints: [
      {
        doll: 'TEMPORAL_CUSTODIAN',
        check: (arch) =>
          !arch.v02_sha256_digest_chain
            ? { held: true, code: 'LOOM_DIGEST_CHAIN_BROKEN', reason: 'Must preserve monotonic digest chain.', required_mitigation: 'KEEP_DIGEST' }
            : { held: false },
      },
    ],
    repairHook: rebuildHook,
    outOfClassResiduals: [
      {
        id: 'OUT_OF_CLASS_IRREDUCIBLE_SEMANTIC_TRUTH_ORACLE',
        description: 'No local cryptographic or monoid mechanism can authenticate unverified foreign semantic truth; foreign_origin_authenticated remains permanently false.',
      },
    ],
  });

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.loom-irreducible-remainder/v1',
    crucible: 'HOLONOMY_LOOM_V02_TO_V03_REBUILD',
    v02_survived_attacks: baselineFindings.filter((f) => f.v02_survived).map((f) => f.attack_id),
    v02_irreducible_remainder_attacks: irreducibleRemainderIds,
    irreducible_remainder_count: irreducibleRemainderIds.length,
    baseline_findings: baselineFindings,
    rebuilt_loom_v03_architecture: cegisRebuild.hardened_plan,
    rebuild_cegis: cegisRebuild,
    permanent_epistemic_remainder: 'foreign_origin_authenticated remains FALSE under local custody; rebuild bounds propagation via monotonic Taint-Carrying Custody Monoid without fabricating foreign proof.',
    empirical_replication_count: 0,
  });
}

/**
 * CRUCIBLE 3 — Recon Salon Anti-Reconstructive Counter-Recon Assay:
 * Stresses Recon Salon against adaptive decoy/honeypot emitters, Malkhi-Reiter correlated
 * upstream sensor failures, cross-fragment receiver leakage, and singleton parity stalls.
 */
export function assayReconSalonCounterRecon({
  reconPolicy = {
    greedy_singleton_probes_only: true,
    naive_dns_quorum_only: true,
    receiver_leakage_ledger_enabled: false,
    action_sufficient_early_stop: false,
  },
} = {}) {
  const attacks = [
    {
      id: 'RECON_ATK_SINGLETON_PARITY_STALL',
      threat_class: 'NON_SUBMODULAR_COUPLED_OBSTRUCTION',
      attack: (p) =>
        p.greedy_singleton_probes_only
          ? { broken: true, code: 'NC1_GREEDY_STALL_ZERO_MARGINAL_GAIN', witness: 'Singleton marginal gain = 0 on XOR/CREATE2 tuple.', required_mitigation: 'ENABLE_COUPLED_HYPEREDGE_PROBES' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_CORRELATED_UPSTREAM_ALIASING',
      threat_class: 'MALKHI_REITER_Q3_FAILURE_COVER',
      attack: (p) =>
        p.naive_dns_quorum_only
          ? { broken: true, code: 'NC12_SHARED_BACKEND_CORRELATED_QUORUM_FAILURE', witness: 'Distinct DNS endpoints share fail-prone backend set.', required_mitigation: 'ENFORCE_MALKHI_REITER_Q3_QUORUM' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_CROSS_FRAGMENT_LEAKAGE',
      threat_class: 'RECEIVER_RELATIVE_DISCLOSURE',
      attack: (p) =>
        !p.receiver_leakage_ledger_enabled
          ? { broken: true, code: 'NC8_EXT_CROSS_FRAGMENT_DISCLOSURE_BLIND', witness: 'Two individually public releases join to reveal private association to adaptive receiver.', required_mitigation: 'ENABLE_CUMULATIVE_RECEIVER_LEDGER' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_HONEYPOT_PROBE_OVEREXPOSURE',
      threat_class: 'RECIPROCAL_OBSERVER_SIGNAL_LEAK',
      attack: (p) =>
        !p.action_sufficient_early_stop
          ? { broken: true, code: 'NC19_UNNECESSARY_PROBES_ALERT_HONEYPOT', witness: 'Continuing to probe after winning action is already universally admissible leaks defender intent to O_A.', required_mitigation: 'ENABLE_ACTION_SUFFICIENT_EARLY_STOP' }
          : { broken: false },
    },
  ];

  const cegis = runClosedLoopCegisSynthesizer({
    initialPlan: reconPolicy,
    adversarySuite: attacks,
    statutoryConstraints: [
      {
        doll: 'ATLAS',
        check: (p) =>
          !p.receiver_leakage_ledger_enabled
            ? { held: true, code: 'ATLAS_RECEIVER_STATE_UNTRACKED', reason: 'Receiver-relative knowledge must be preserved per receiver.', required_mitigation: 'ENABLE_CUMULATIVE_RECEIVER_LEDGER' }
            : { held: false },
      },
    ],
    repairHook: (p, ces, holds) => {
      const next = { ...p };
      const m = new Set([...ces.map((c) => c.required_mitigation), ...holds.map((h) => h.required_mitigation)]);
      if (m.has('ENABLE_COUPLED_HYPEREDGE_PROBES')) next.greedy_singleton_probes_only = false;
      if (m.has('ENFORCE_MALKHI_REITER_Q3_QUORUM')) next.naive_dns_quorum_only = false;
      if (m.has('ENABLE_CUMULATIVE_RECEIVER_LEDGER')) next.receiver_leakage_ledger_enabled = true;
      if (m.has('ENABLE_ACTION_SUFFICIENT_EARLY_STOP')) next.action_sufficient_early_stop = true;
      return next;
    },
    outOfClassResiduals: [
      {
        id: 'OUT_OF_CLASS_ZERO_DAY_UNMODELED_SIDE_CHANNEL',
        description: 'Physical/out-of-band correlation outside declared receiver ledger remains explicit residual.',
      },
    ],
  });

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.recon-salon-crucible/v1',
    crucible: 'RECON_SALON_ANTI_RECONSTRUCTIVE_ASSAY',
    cegis,
    converged: cegis.converged_within_pi_sim_and_bench,
    empirical_replication_count: 0,
  });
}

/**
 * Full Provisional ZETA-BO Predator Crucible Battery across all three TD613 battlegrounds:
 *   1. THOMA / RPB-B-0 Pre-Pre-Live Rescue
 *   2. Holonomy Loom / Information Dome Irreducible Remainder & v0.3 Rebuild
 *   3. Recon Salon Counter-Reconnaissance
 */
export function runFullZetaBoPredatorBattery() {
  const thoma = assayThomaRescueCrucible();
  const loom = assayHolonomyLoomIrreducibleRemainder();
  const recon = assayReconSalonCounterRecon();

  const allCruciblesConverged =
    thoma.cegis.converged_within_pi_sim_and_bench &&
    loom.rebuild_cegis.converged_within_pi_sim_and_bench &&
    recon.cegis.converged_within_pi_sim_and_bench;

  return deepFreeze({
    schema: ZETA_BO_PREDATOR_SCHEMA,
    charter: ZETA_BO_PROVISIONAL_CHARTER,
    crucibles: {
      thoma,
      holonomy_loom: loom,
      recon_salon: recon,
    },
    all_crucibles_converged_within_declared_pi_sim: allCruciblesConverged,
    western_horizon_empirical_credit_granted: 0,
    empirical_replication_count: 0,
    human_closure_required: true,
  });
}
