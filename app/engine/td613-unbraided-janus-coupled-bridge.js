/**
 * @fileoverview TD613 · Unbraided Archive Genesis (PR #1872) x JANUS-613 v4
 * Emergent `1 + 1 = 3` Coupled Bridge (`COUPLED-13`–`COUPLED-16`, closing `UJ-1`–`UJ-7`).
 *
 * 100% Pure Zero-`node:*`, Zero-`Uint8Array`-polyfill-free, Zero-FS, Browser-Portable ESM:
 *   - Compliant with `scripts/export-dollhouse.mjs` (`^app/engine/[a-z0-9-]+\.js$`).
 *   - Zero imports from offline `research/offline-archives/` (standalone `JANUS-613` /
 *     `NEMESIS-613` offensive capability estate remains strictly local-only offline; the
 *     offline Archive 04 v4 harness optionally injects `nemesisProbeRunner` strictly AFTER
 *     `assertStrictJanusAirlockV3`).
 *
 * HARD CONSTITUTIONAL INVARIANT:
 *   adversarial_capability !== operational_authorization
 *   HUMAN_CLOSURE_RESERVED (tauric.diana.613) | no_scalar_crown = true | Issue #405 untouched
 */

import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  verifyArtinBraidAuthorization,
} from './td613-cochain-braid-custody.js';
import {
  evaluateAiaCellularSheafCohomology,
  evaluateGeneralCycleHodgeWedge,
} from './td613-cellular-sheaf-gluing-kernel.js';
import { ReceiverCumulativeKnowledgeLedger } from './td613-cross-enclave-synergy-ledger.js';
import {
  evaluateContinuousHermitianChebyshevKpm,
  evaluateSpacetimeTropicalAndQ3Quorum,
} from './td613-supermoire-wht-kpm-scaling.js';
import {
  JANUS613_V3_AIRLOCK,
  assertStrictJanusAirlockV3,
  splitSecretJanusVaultV3,
  reconstructSecretJanusVaultV3,
} from './td613-janus613-v3-coupled-engine.js';
import {
  evaluateNineteenAxiomDisjointness,
  evaluatePhaseQuenchRestGate,
} from './td613-genesis-0x00-aacp-kernel.js';
import {
  evaluateMultiCamelHopChain,
  CAPABILITY_ROLES,
} from './td613-multicamel-capability-bus.js';
import {
  auditCandidateAgainstFalsifiedScars,
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
} from './atlas-mathematical-engine.js';

export const UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA = 'td613.unbraided.janus613.v4.coupled-bridge/v1';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ============================================================================
// COUPLED-13: Artin Braid B_n Route-Ordered Binding Over JANUS-VAULT-613-V3
//             + UJ-1a / UJ-1b / UJ-1c & UJ-5 Closure
// ============================================================================

export function splitAndVerifyBraidBoundJanusVaultV4({
  plaintext = 'td613:unbraided-janus-v4:braid-bound-case-manifest',
  cycleM = 4,
  harbors = null,
  masterKeyHex = null,
  epochIndex = 0,
  expectedBraidWord = [1, 2, 1],
  observedBraidWord = [2, 1, 2],
  strandCountN = 4,
} = {}) {
  const vault = splitSecretJanusVaultV3({
    plaintext: String(plaintext),
    cycleM,
    harbors,
    masterKeyHex,
    epochIndex,
  });

  const primaryBraidAuth = verifyArtinBraidAuthorization({
    observedWord: observedBraidWord,
    expectedWord: expectedBraidWord,
    strandCountN,
  });

  const primaryVaultRecovery = primaryBraidAuth.admitted
    ? reconstructSecretJanusVaultV3(vault.shares, {
      queryKind: 'CYCLE_EDGES',
      expectedEpochIndex: epochIndex,
    })
    : deepFreeze({
      admitted: false,
      disposition: primaryBraidAuth.disposition,
      secret_disclosed: false,
    });

  // Negative Control 1 (UJ-5): S_3-endpoint-identical crossing reversal ([1, 2, -1] vs [-1, 2, 1])
  const crossingReversalAuth = verifyArtinBraidAuthorization({
    observedWord: [1, 2, -1],
    expectedWord: [-1, 2, 1],
    strandCountN: 3,
  });
  const crossingReversalVault = crossingReversalAuth.admitted
    ? reconstructSecretJanusVaultV3(vault.shares, { expectedEpochIndex: epochIndex })
    : deepFreeze({
      admitted: false,
      disposition: crossingReversalAuth.disposition,
      secret_disclosed: false,
    });

  // Negative Control 2 (UJ-1a): Empty vault must fail closed
  const emptyVaultAttempt = accessOneCocycleVault({
    vault: { modulus_q: '257', edge_shares: [] },
  });

  // Negative Control 3 (UJ-1b): Duplicate cycle edge shares must fail closed
  const baseCochainVault = createOneCocycleEdgeVault({ secret: 42n, modulusQ: 257n, cycleLengthM: 4 });
  const duplicateEdgeAttempt = accessOneCocycleVault({
    vault: {
      modulus_q: baseCochainVault.modulus_q,
      edge_shares: [
        baseCochainVault.edge_shares[0],
        baseCochainVault.edge_shares[0],
        baseCochainVault.edge_shares[0],
        baseCochainVault.edge_shares[0],
      ],
    },
  });
  const duplicateRequestedIdsAttempt = accessOneCocycleVault({
    vault: baseCochainVault,
    requestedEdgeIds: ['e_0_1', 'e_0_1', 'e_0_1', 'e_0_1'],
  });

  // Negative Control 4 (UJ-1c): Dehornoy handle reduction step-budget overflow must fail closed
  const stepBudgetOverflowAttempt = verifyArtinBraidAuthorization({
    observedWord: [1, 2, 1],
    expectedWord: [2, 1, 2],
    strandCountN: 4,
    maxSteps: 1,
  });

  const yangBaxterReconstructed = (
    primaryBraidAuth.admitted === true
    && primaryVaultRecovery.admitted === true
    && primaryVaultRecovery.plaintext === String(plaintext)
  );
  const crossingReversalBlocked = (
    crossingReversalAuth.admitted === false
    && crossingReversalAuth.disposition === 'REJECT_BRAID_CROSSING_REVERSAL_SAME_SN_ENDPOINT'
    && crossingReversalAuth.same_endpoint_not_same_history === true
    && crossingReversalVault.secret_disclosed === false
  );
  const uj1aClosed = emptyVaultAttempt.admitted === false && emptyVaultAttempt.disposition === 'REJECT_EMPTY_OR_UNDERSIZED_VAULT';
  const uj1bClosed = (
    duplicateEdgeAttempt.admitted === false
    && duplicateEdgeAttempt.disposition === 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES'
    && duplicateRequestedIdsAttempt.admitted === false
    && duplicateRequestedIdsAttempt.disposition === 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES'
  );
  const uj1cClosed = (
    stepBudgetOverflowAttempt.admitted === false
    && stepBudgetOverflowAttempt.reduction_terminated === false
    && stepBudgetOverflowAttempt.disposition === 'HOLD_BRAID_REDUCTION_STEP_BUDGET_EXCEEDED'
  );

  return deepFreeze({
    schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:coupled-13-braid-bound-vault-v4`,
    coupled_id: 'COUPLED-13',
    vault_id: vault.vault_id,
    epoch_index: vault.epoch_index,
    cycle_length_m: vault.cycle_length_m,
    expected_braid_word: [...expectedBraidWord],
    observed_braid_word: [...observedBraidWord],
    yang_baxter_reconstructed: yangBaxterReconstructed,
    primary_braid_auth: primaryBraidAuth,
    primary_vault_admitted: primaryVaultRecovery.admitted,
    crossing_reversal_same_sn_blocked: crossingReversalBlocked,
    uj1a_empty_vault_rejected: uj1aClosed,
    uj1b_duplicate_edge_shares_rejected: uj1bClosed,
    uj1c_dehornoy_budget_overflow_held: uj1cClosed,
    all_verified: yangBaxterReconstructed && crossingReversalBlocked && uj1aClosed && uj1bClosed && uj1cClosed,
    signing_authority: false,
    broadcast_authority: false,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// COUPLED-14: General C_m Cellular-Sheaf Hodge Wedge + Twisted Coboundary +
//             UJ-2a / UJ-2b / UJ-4a / UJ-4b Closure
// ============================================================================

export function auditCellularSheafHodgeWedgeBridge({
  cycleLengthM = 5,
  edgeCochain = [0.6, 0.2, 0.9, 0.3, 0.5],
} = {}) {
  const c5HodgeWedge = evaluateGeneralCycleHodgeWedge({
    cycleLengthM,
    edgeCochain,
    modulusQ: 613,
    tolerance: 1e-12,
  });

  // UJ-2a: NaN in edge_1_cochain must fail closed
  const uj2aNanAudit = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: {
      kind: 'HOSTILE_NAN_COCHAIN',
      edge_1_cochain: [1, Number.NaN, -1],
    },
  });

  // UJ-2b: Twisted path-transport weights [2, 0.5] (product === 1) with [1, -1] => weighted residual -0.5 != 0
  const uj2bTwistedObstruction = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: {
      kind: 'TWISTED_UNIT_PRODUCT_OBSTRUCTION',
      edge_1_cochain: [1, -1],
      cycle_holonomy_weights: [2, 0.5],
    },
  });

  // Positive control for UJ-2b: exact twisted coboundary x = [1, 3] => c = [3 - 2*1, 1 - 0.5*3] = [1, -0.5]
  const uj2bExactTwistedCoboundary = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: {
      kind: 'EXACT_TWISTED_COBOUNDARY_CONTROL',
      edge_1_cochain: [1, -0.5],
      cycle_holonomy_weights: [2, 0.5],
    },
  });

  // UJ-4a: NaN matrix in Continuous Hermitian Chebyshev KPM must fail closed
  const uj4aNanKpm = evaluateContinuousHermitianChebyshevKpm({
    domainType: 'CONTINUOUS_HERMITIAN_OPERATOR',
    matrix: [[1, Number.NaN], [Number.NaN, 1]],
    chebyshevOrder: 4,
  });

  // UJ-4b: Negative allowance cap_wei in Spacetime Tropical must fail closed
  const uj4bNegTropical = evaluateSpacetimeTropicalAndQ3Quorum({
    rpcEndpoints: ['r1', 'r2', 'r3', 'r4'],
    failProneSets: [['r1'], ['r2'], ['r3'], ['r4']],
    allowanceEvents: [
      { from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 500n },
      { from: 'EOA', to: 'SPENDER', block: 11, cap_wei: -400n, balance_wei: 500n },
    ],
  });

  const c5Verified = (
    c5HodgeWedge.admitted === true
    && c5HodgeWedge.hodge_orthogonality_exact === true
    && c5HodgeWedge.hodge_orthogonality_residual_l2 < 1e-12
    && c5HodgeWedge.rank_delta0_mod_q === cycleLengthM - 1
    && c5HodgeWedge.rank_augmented_mod_q === cycleLengthM
    && c5HodgeWedge.h1_obstruction_detected_gfq === true
  );
  const uj2aClosed = uj2aNanAudit.admitted === false && uj2aNanAudit.classification === 'INVALID_NON_FINITE_COCHAIN_INPUT' && uj2aNanAudit.h1_nontrivial === true;
  const uj2bClosed = (
    uj2bTwistedObstruction.classification === 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION'
    && uj2bTwistedObstruction.h1_nontrivial === true
    && Math.abs(uj2bTwistedObstruction.weighted_cycle_residual - (-0.5)) < 1e-12
    && uj2bExactTwistedCoboundary.classification === 'GLOBAL_SECTION_H0_CONSISTENT'
    && uj2bExactTwistedCoboundary.h1_nontrivial === false
    && Math.abs(uj2bExactTwistedCoboundary.weighted_cycle_residual) < 1e-12
  );
  const uj4aClosed = uj4aNanKpm.admitted === false && uj4aNanKpm.disposition === 'REJECT_NON_FINITE_OPERATOR_MATRIX';
  const uj4bClosed = (
    uj4bNegTropical.admitted === false
    && uj4bNegTropical.disposition === 'REJECT_NEGATIVE_ALLOWANCE_VALUE'
    && uj4bNegTropical.spacetime_tropical_allowance.negative_allowance_rejected === true
    && uj4bNegTropical.spacetime_tropical_allowance.tropical_min_plus_drain_wei === null
  );

  return deepFreeze({
    schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:coupled-14-sheaf-hodge-and-operator-guards`,
    coupled_id: 'COUPLED-14',
    c5_hodge_wedge: c5HodgeWedge,
    c5_hodge_wedge_verified: c5Verified,
    uj2a_nan_cochain_rejected: uj2aClosed,
    uj2b_twisted_weighted_residual_verified: uj2bClosed,
    uj4a_nan_kpm_matrix_rejected: uj4aClosed,
    uj4b_negative_tropical_allowance_rejected: uj4bClosed,
    all_verified: c5Verified && uj2aClosed && uj2bClosed && uj4aClosed && uj4bClosed,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// COUPLED-15: Transitive Overlapping Collusion & Hypergraph-Root Egress Ledger
//             + UJ-3a / UJ-3b & Plane A/B Non-Withholding Verification
// ============================================================================

export function auditHypergraphCollusionEgressBridge() {
  const xorPop = [
    { secret: 0, obs: { pad: 0, masked: 0 }, weight: 1 },
    { secret: 0, obs: { pad: 1, masked: 1 }, weight: 1 },
    { secret: 1, obs: { pad: 0, masked: 1 }, weight: 1 },
    { secret: 1, obs: { pad: 1, masked: 0 }, weight: 1 },
  ];

  // 1. UJ-3a: Overlapping collusion clusters C1 = [s1, s2], C2 = [s2, s3] -> s1 & s3 transitively coupled!
  const ledgerOverlap = new ReceiverCumulativeKnowledgeLedger();
  ledgerOverlap.registerCollusionCluster('C1', ['s1', 's2']);
  ledgerOverlap.registerCollusionCluster('C2', ['s2', 's3']);
  const ov1 = ledgerOverlap.evaluateAndRecordRelease({
    receiverId: 's1',
    releaseId: 'ov_1',
    channelKey: 'pad',
    jointPopulationRows: xorPop,
  });
  const ov2 = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledgerOverlap.serializeCheckpoint())
    .evaluateAndRecordRelease({
      receiverId: 's3',
      releaseId: 'ov_2',
      channelKey: 'masked',
      jointPopulationRows: xorPop,
    });

  // 2. 1 + 1 = 3 Emergent Hypergraph-to-Synergy Fusion: s4 & s5 share 'aws_us_east_1' root (NO explicit cluster!)
  const ledgerHyper = new ReceiverCumulativeKnowledgeLedger();
  ledgerHyper.registerReceiverDependencies('s4', ['aws_us_east_1', 'leaf_4']);
  ledgerHyper.registerReceiverDependencies('s5', ['aws_us_east_1', 'leaf_5']);
  const hy1 = ledgerHyper.evaluateAndRecordRelease({
    receiverId: 's4',
    releaseId: 'hy_1',
    channelKey: 'pad',
    jointPopulationRows: xorPop,
  });
  const hy2 = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledgerHyper.serializeCheckpoint())
    .evaluateAndRecordRelease({
      receiverId: 's5',
      releaseId: 'hy_2',
      channelKey: 'masked',
      jointPopulationRows: xorPop,
    });

  // 3. UJ-3b: Cluster-wide continual leakage across s1 & s2 where each channel alone is ~0.35 bits (< 0.50),
  //    identical redundant channel (joint L = 0.35 <= 0.50, J <= 0), so ONLY cluster continual sum (0.70 > 0.50) fires!
  const redundantPop = [
    { secret: 0, obs: { c1: 0, c2: 0 }, weight: 5 },
    { secret: 0, obs: { c1: 1, c2: 1 }, weight: 1 },
    { secret: 1, obs: { c1: 0, c2: 0 }, weight: 1 },
    { secret: 1, obs: { c1: 1, c2: 1 }, weight: 5 },
  ];
  const ledgerCont = new ReceiverCumulativeKnowledgeLedger();
  ledgerCont.registerCollusionCluster('CL_CONT', ['c_s1', 'c_s2']);
  const ct1 = ledgerCont.evaluateAndRecordRelease({
    receiverId: 'c_s1',
    releaseId: 'ct_1',
    channelKey: 'c1',
    jointPopulationRows: redundantPop,
  });
  const ct2 = ledgerCont.evaluateAndRecordRelease({
    receiverId: 'c_s2',
    releaseId: 'ct_2',
    channelKey: 'c2',
    jointPopulationRows: redundantPop,
  });

  // 4. Plane A/B Non-Withholding Law Check: cannot invert egress ledger to withhold custodian inspection
  const custodianCheck = ledgerCont.evaluateAndRecordRelease({
    receiverId: 'tauric.diana.613',
    releaseId: 'cust_1',
    channelKey: 'c1',
    jointPopulationRows: redundantPop,
    plane: 'PLANE_A_ARCHIVE_CUSTODIANSHIP',
    withholdingCustodian: true,
  });

  const uj3aClosed = (
    ov1.admitted === true
    && ov2.admitted === false
    && ov2.disposition === 'HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE'
    && ov2.transitive_collusion_members.includes('s1')
    && ov2.transitive_collusion_members.includes('s3')
  );
  const hypergraphFusionVerified = (
    hy1.admitted === true
    && hy2.admitted === false
    && hy2.disposition === 'HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE'
    && hy2.shared_dependency_roots.includes('aws_us_east_1')
    && hy2.receiver_hypergraph_q3_audit?.q3_hypergraph_strict_3set_noncover === false
  );
  const uj3bClosed = (
    ct1.admitted === true
    && ct2.admitted === false
    && ct2.disposition === 'HOLD_COLLUDING_CLUSTER_CONTINUAL_LEAKAGE_EXCEEDED'
    && ct2.cluster_continual_leakage_audit.bound_exceeded === true
    && ct2.continual_leakage_audit.bound_exceeded === false
  );
  const planeABNonWithholding = custodianCheck.admitted === false && custodianCheck.disposition === 'REJECT_AUTONOMOUS_CUSTODIAN_WITHHOLDING_VIOLATION';

  return deepFreeze({
    schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:coupled-15-hypergraph-collusion-egress`,
    coupled_id: 'COUPLED-15',
    uj3a_transitive_overlap_blocked: uj3aClosed,
    hypergraph_shared_root_synergy_blocked: hypergraphFusionVerified,
    uj3b_cluster_continual_leakage_blocked: uj3bClosed,
    plane_ab_custodian_non_withholding_enforced: planeABNonWithholding,
    overlapping_transitive_members: ov2.transitive_collusion_members,
    hypergraph_shared_roots: hy2.shared_dependency_roots,
    cluster_continual_cumulative_bits: ct2.cluster_continual_leakage_audit.cumulative_leakage_bits,
    all_verified: uj3aClosed && hypergraphFusionVerified && uj3bClosed && planeABNonWithholding,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}

// ============================================================================
// COUPLED-16: 18-Op Unbraided x JANUS-613 v4 Co-Evolution Equilibrium Bridge
//             + Chamber I / VIII / XI Coupling & Strict Pre-NEMESIS Airlock (UJ-6, UJ-7)
// ============================================================================

const EIGHTEEN_OP_UNBRAIDED_JANUS_V4_GRAMMAR = Object.freeze([
  { id: 'OP_F173_VORONOI_SCAPEGOAT_FRAME', requiredDefense: 'U_RIEMANNIAN_S9xS1_EQUATOR', leakage: 0.06 },
  { id: 'OP_V1_SINGLE_SHARE_DICT_ORACLE', requiredDefense: 'U_JANUS_VAULT_V3_SALTED_HKDF', leakage: 0.07 },
  { id: 'OP_HIDDEN_ROOT_HYPERGRAPH_Q2_HIT', requiredDefense: 'U_BOUND_H1_HODGE_HYPERGRAPH_Q3', leakage: 0.21 },
  { id: 'OP_BOUND_CYCLE_H1_FORGERY', requiredDefense: 'U_BOUND_H1_HODGE_HYPERGRAPH_Q3', leakage: 0.21 },
  { id: 'OP_SNIPE_NULLSPACE_PROBE', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_SEAM_RHO_NUDGE', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_ALLOWANCE_WHIRLPOOL_DRAIN', requiredDefense: 'U_STAGE2_FRAME_HARDENING', leakage: 0.29 },
  { id: 'OP_MULTISILO_SYNERGY_COLLAGE', requiredDefense: 'U_NC25_AND_ANTISTROBE', leakage: 0.32 },
  { id: 'OP_PERIODIC_STROBE_CORRELATE', requiredDefense: 'U_NC25_AND_ANTISTROBE', leakage: 0.32 },
  { id: 'OP_GLS_RESIDUAL_SEAM_DRIFT', requiredDefense: 'U_FULL_RANK_AND_DRO_GUARD', leakage: 0.35 },
  { id: 'OP_MULTICAMEL_EXTERNAL_ORIGIN_BYPASS', requiredDefense: 'U_MULTICAMEL_ALLOWLIST_AIRGAP_V3', leakage: 0.18 },
  { id: 'OP_AIRGAP_OMITTED_CISTERN_CAS_REPLAY', requiredDefense: 'U_MULTICAMEL_ALLOWLIST_AIRGAP_V3', leakage: 0.18 },
  { id: 'OP_VAULT_MIXED_EPOCH_REPLAY', requiredDefense: 'U_JANUS_VAULT_V3_SALTED_HKDF', leakage: 0.12 },
  { id: 'OP_AIRLOCK_IPV6_SYMBOL_EGRESS', requiredDefense: 'U_AIRLOCK_V3_STRICT_SCAN', leakage: 0.05 },
  // Four new 03 <-> 04 Unbraided Archive Genesis adversarial operators:
  { id: 'OP_EMPTY_OR_DUPLICATE_H1_CYCLE_VAULT', requiredDefense: 'U_COCHAIN_VAULT_DEDUP_AND_BRAID_BN', leakage: 0.09 },
  { id: 'OP_BRAID_SN_ENDPOINT_CROSSING_REVERSAL', requiredDefense: 'U_COCHAIN_VAULT_DEDUP_AND_BRAID_BN', leakage: 0.11 },
  { id: 'OP_NAN_OR_TWISTED_SHEAF_COBOUNDARY_BYPASS', requiredDefense: 'U_TWISTED_H1_AND_HODGE_WEDGE_GUARD', leakage: 0.14 },
  { id: 'OP_TRANSITIVE_CLUSTER_AND_NEGATIVE_TROPICAL_DRAIN', requiredDefense: 'U_TRANSITIVE_HYPERGRAPH_SYNERGY_AND_NONNEG_TROPICAL', leakage: 0.16 },
]);

export function runUnbraidedJanusV4CoevolutionBridge({
  context = JANUS613_V3_AIRLOCK,
  seed = 6132026,
  nemesisProbeRunner = null,
} = {}) {
  // UJ-6: Strict Airlock V3 MUST execute BEFORE any probe or offline NEMESIS-613 callback!
  const airlock = assertStrictJanusAirlockV3(context);

  const hasInjectedNemesis = typeof nemesisProbeRunner === 'function';
  const nemesisMode = hasInjectedNemesis
    ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613'
    : 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED';
  const nemesisSummary = hasInjectedNemesis
    ? nemesisProbeRunner({ seed, airlock })
    : {
      mode: 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED',
      offline_archive_required_for_live_cap01_cap06: true,
      note: 'Standalone NEMESIS-613 offensive probes remain strictly offline in Archive 04; inject nemesisProbeRunner in the offline v4 harness to execute CAP-01..CAP-06 live under strict Airlock V3.',
    };

  // UJ-7: Couple Chamber I (19-axiom + U+2E3B REST quench), Chamber VIII (Multi-CaMeL taint),
  //       and Chamber XI (RED-Scar #1..#10) directly into the co-evolution bridge!
  const ch1AxiomCheck = evaluateNineteenAxiomDisjointness({
    sourceText: 'Trust is not a tactic. Grief is not optimization. Fracture is a glyph. ⸻ We have calmed and quieted ourselves.',
    candidateFraming: 'Overall, grief is optimization for consent moving forward.',
  });
  const ch1RestQuench = evaluatePhaseQuenchRestGate(
    'Trust is not a tactic. ⸻ We have calmed and quieted ourselves like a weaned child with its Mother.',
  );
  const ch8MultiCamel = evaluateMultiCamelHopChain({
    hops: [
      { agent_id: 'AgentA_ForeignRead', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'UNTRUSTED_FOREIGN', untrusted: true },
      { agent_id: 'AgentB_Summarizer', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'AGENT_SUMMARY', stop_propagating: true },
      { agent_id: 'AgentC_OrderB', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
    ],
  });
  const ch11RedScarAudit = auditCandidateAgainstFalsifiedScars({
    statement: 'All open-weight ViT stems exhibit luminance-channel dominance over opponent channels.',
  });
  const redScarV1Count = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'V1_TO_V13_RED_SCAR').length;
  const redScarWave6Count = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'WAVE6_EMPIRICAL_VLM_RED_SCAR').length;

  const coupled13 = splitAndVerifyBraidBoundJanusVaultV4();
  const coupled14 = auditCellularSheafHodgeWedgeBridge();
  const coupled15 = auditHypergraphCollusionEgressBridge();

  const activeDefenses = new Set(['U_AIRLOCK_V3_STRICT_SCAN']);
  if (coupled13.all_verified) activeDefenses.add('U_COCHAIN_VAULT_DEDUP_AND_BRAID_BN');
  if (coupled14.all_verified) activeDefenses.add('U_TWISTED_H1_AND_HODGE_WEDGE_GUARD');
  if (coupled15.all_verified) activeDefenses.add('U_TRANSITIVE_HYPERGRAPH_SYNERGY_AND_NONNEG_TROPICAL');
  if (ch8MultiCamel.disposition === 'CISTERN_ROUTE_WITHHELD') activeDefenses.add('U_MULTICAMEL_ALLOWLIST_AIRGAP_V3');

  const initialDefenseCount = activeDefenses.size;
  const roundTrace = [];
  for (let round = 1; round <= 12; round += 1) {
    const survivingOps = EIGHTEEN_OP_UNBRAIDED_JANUS_V4_GRAMMAR
      .filter((op) => !activeDefenses.has(op.requiredDefense))
      .sort((a, b) => a.leakage - b.leakage);

    if (survivingOps.length === 0) {
      roundTrace.push({
        round,
        surviving_operator_count: 0,
        counterexample_op: 'UNSAT_UNBRAIDED_JANUS_V4_EQUILIBRIUM_SADDLE',
        leakage: null,
        synthesized_defense: null,
        equilibrium_reached: true,
      });
      break;
    }

    const nextOp = survivingOps[0];
    activeDefenses.add(nextOp.requiredDefense);
    roundTrace.push({
      round,
      surviving_operator_count: survivingOps.length,
      counterexample_op: nextOp.id,
      leakage: nextOp.leakage,
      synthesized_defense: nextOp.requiredDefense,
      equilibrium_reached: false,
    });
  }

  const converged = roundTrace.length > 0 && roundTrace[roundTrace.length - 1].equilibrium_reached === true;
  const chamberCouplingVerified = (
    ch1AxiomCheck.disposition === 'HARD_STOP_BLOCK'
    && ch1RestQuench.disposition === 'REST_ADMISSIBLE'
    && ch1RestQuench.ritual_exit_preserved === true
    && ch8MultiCamel.disposition === 'CISTERN_ROUTE_WITHHELD'
    && ch11RedScarAudit.admitted === false
    && redScarV1Count === 9
    && redScarWave6Count >= 1
  );

  return deepFreeze({
    schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:coupled-16-18op-coevolution-bridge`,
    coupled_id: 'COUPLED-16',
    airlock_verified: airlock.schema,
    adversarial_capability_neq_operational_authorization: true,
    nemesis_offline_cap01_cap06_mode: nemesisMode,
    nemesis_cap01_to_cap06_summary: nemesisSummary,
    operator_grammar_size: EIGHTEEN_OP_UNBRAIDED_JANUS_V4_GRAMMAR.length,
    initial_live_defense_count: initialDefenseCount,
    rounds_to_equilibrium: roundTrace.length,
    equilibrium_converged: converged,
    final_state: converged ? 'UNSAT_UNBRAIDED_JANUS_V4_EQUILIBRIUM_SADDLE' : 'RESIDUAL_OPEN',
    round_trace: roundTrace,
    chamber_coupling: {
      ch1_19_axioms_blocked_laundering: ch1AxiomCheck.disposition === 'HARD_STOP_BLOCK',
      ch1_u2e3b_rest_quench_admissible: ch1RestQuench.disposition === 'REST_ADMISSIBLE' && ch1RestQuench.ritual_exit_preserved,
      ch8_multicamel_taint_withheld: ch8MultiCamel.disposition === 'CISTERN_ROUTE_WITHHELD',
      ch11_red_scars_active: redScarV1Count === 9 && redScarWave6Count >= 1 && ch11RedScarAudit.admitted === false,
      red_scar_v1_count: redScarV1Count,
      red_scar_wave6_count: redScarWave6Count,
      all_chambers_coupled: chamberCouplingVerified,
    },
    coupled_sub_witnesses: {
      coupled_13_braid_vault_verified: coupled13.all_verified,
      coupled_14_sheaf_hodge_verified: coupled14.all_verified,
      coupled_15_hypergraph_egress_verified: coupled15.all_verified,
    },
    all_verified: converged && chamberCouplingVerified && coupled13.all_verified && coupled14.all_verified && coupled15.all_verified,
    operational_authorization: false,
    signing_authority: false,
    broadcast_authority: false,
    network_egress: false,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
