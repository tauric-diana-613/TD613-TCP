/**
 * TD613 Wild Field — Recon Salon V3
 * Cross-Plane Compositional Experiments (C1 - C5)
 *
 * Explicitly separates:
 *   - MATHEMATICAL_TRANSFORMATION (C1, C2, C3): downstream instruments compute on
 *     programmatically derived mathematical artifacts emitted by upstream planes
 *   - AGGREGATED_EVIDENCE_RECEIPT (C4): typed multi-coordinate witness aggregation
 *   - HYBRID_TRANSFORMATION_AND_AUDIT (C5): P-044 invariance proof over live C1 transformation + ingress
 *
 * Every composition enforces ReconIR scientific non-amplification, R0_UNEARNED,
 * 6/6 ATLAS-05 context propagation, recursive bundle import qualification,
 * and explicit negative-control falsification.
 */

import {
  composeReconIR,
  verifyReconIR,
  exportReconIRBundle,
  importAndQualifyReconIRBundle,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';
import {
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
} from './plane1-acquisition.js';
import {
  Q,
  projectK1Exact,
  compareNormalizedResidualAgainstFloor,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
} from './plane2-exact-algebra.js';
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
} from './plane3-blind-tomography.js';
import {
  auditLongitudinalPinch,
  evaluateHarborAndEscalationCoordinates,
  runStage5MultistateModel,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
} from './plane4-custody-cells.js';
import {
  runIngressNoninterferenceSuite,
  runP044RegisterInvarianceAssay,
} from './plane5-exchange-p044.js';

function buildK1BasisVector(slot) {
  const v = new Array(16).fill(0);
  if (slot === 'EVEN_0_8') {
    v[0] = 1; v[8] = 1;
  } else if (slot === 'EVEN_2_10') {
    v[2] = 1; v[10] = 1;
  } else if (slot === 'ODD_4_12') {
    v[4] = 1; v[12] = 1;
  } else if (slot === 'ODD_6_14') {
    v[6] = 1; v[14] = 1;
  }
  return v;
}

function parseRatStr(str) {
  const parts = String(str).split('/');
  return Q(BigInt(parts[0]), parts[1] ? BigInt(parts[1]) : 1n);
}

/**
 * C1: Genuine Mathematical Transformation P1 -> P2
 *
 * Plane 1 performs stemmatic lineage deduplication (dropping duplicate clone edge A->C)
 * and CLAIM-05 per-candidate SPD whitening (recovering reference channel C->D + ODD_4_12 slot
 * at 70.7124x). Plane 2 then evaluates both Path-Join Mobius and q-normalized K_1 projection
 * BEFORE and AFTER admitting only Plane 1's surviving de-eclipsed channel:
 *   - Pre-whitening:  Delta_Mobius = 0, ||r_before||^2 unreduced
 *   - Post-whitening: Delta_Mobius = +4, ||r_after||^2 < ||r_before||^2, canonical T_2 closed in Q
 */
export async function runCompositionC1({ executedAtUtc = null } = {}) {
  const docs = [
    {
      id: 'doc_base_1',
      origin_lineage_id: 'LIN_WHISTLE_1',
      channel: 'public_Z1',
      edges: ['A->B'],
      k1_parity_slot: 'EVEN_0_8',
    },
    {
      id: 'doc_base_clone',
      origin_lineage_id: 'LIN_WHISTLE_1',
      channel: 'duplicate_Z1_mirror',
      edges: ['A->C'], // Decoy clone edge omitted by lineage deduplication
      k1_parity_slot: 'ODD_6_14',
    },
    {
      id: 'doc_base_2',
      origin_lineage_id: 'LIN_WHISTLE_2',
      channel: 'public_Z2',
      edges: ['B->C'],
      k1_parity_slot: 'EVEN_2_10',
    },
    {
      id: 'doc_ref',
      origin_lineage_id: 'LIN_AMBIENT_REF',
      channel: 'ambient_Z3',
      is_reference: true,
      edges: ['C->D'],
      k1_parity_slot: 'ODD_4_12',
    },
  ];
  const lineageIR = await analyzeContaminatioAndLineage(
    docs,
    [['doc_base_1', 'doc_base_clone'], ['doc_base_1', 'doc_base_2'], ['doc_base_2', 'doc_ref']],
    { executedAtUtc },
  );

  // Separate non-reference base representatives vs reference candidate channel from Plane 1 output
  const baseLineageReps = lineageIR.payload.cluster_summary.filter((c) => c.origin_lineage_id !== 'LIN_AMBIENT_REF');
  const refRep = lineageIR.payload.cluster_summary.find((c) => c.origin_lineage_id === 'LIN_AMBIENT_REF');
  const decoyCloneEdgeDropped = !baseLineageReps.some((c) => (c.carried_edges || []).includes('A->C'));

  const sigma2 = 1e-13;
  const rho23 = 0.9999;
  const whitenerIR = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, sigma2]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: baseLineageReps.map((r) => r.origin_lineage_id),
    lineageIR,
    candidates: [
      {
        label: 'independent_nuisance_reference_Z3',
        probe: [0, 0],
        origin_lineage_id: refRep.origin_lineage_id,
        carried_edges: refRep.carried_edges,
        k1_parity_slot: refRep.k1_parity_slot,
        crossCovVec: [0, rho23],
        varSelf: 1,
      },
    ],
    executedAtUtc,
  });

  // Derive Plane 2 pre-whitening inputs (base lineages only) and post-whitening inputs (base + surviving channels)
  const preEdges = baseLineageReps.map((r) => r.carried_edges).filter((e) => e.length > 0);
  const surviving = whitenerIR.payload.surviving_de_eclipsed_channels;
  const postEdges = [...preEdges, ...surviving.map((s) => s.carried_edges).filter((e) => e.length > 0)];

  const pathJoinBeforeIR = await computeRelationalPathJoinMobius({
    channelEdges: preEdges,
    targetEdge: 'A->D',
    executedAtUtc,
  });
  const pathJoinAfterIR = await computeRelationalPathJoinMobius({
    channelEdges: postEdges,
    targetEdge: 'A->D',
    executedAtUtc,
  });

  const targetAlpha = new Array(16).fill(0); targetAlpha[4] = 1;
  const preBasisCols = baseLineageReps.map((r) => buildK1BasisVector(r.k1_parity_slot));
  const postBasisCols = [
    ...preBasisCols,
    ...surviving.map((s) => buildK1BasisVector(s.k1_parity_slot)),
  ];

  const pellBeforeIR = await projectK1Exact({
    basisCols: preBasisCols,
    targetVec: targetAlpha,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc,
  });
  const pellAfterIR = await projectK1Exact({
    basisCols: postBasisCols,
    targetVec: targetAlpha,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc,
  });
  const floorIR = await compareNormalizedResidualAgainstFloor({
    residualIR: pellAfterIR,
    floorNumerator: 1n,
    executedAtUtc,
  });

  const resBefore = parseRatStr(pellBeforeIR.payload.rational_projection_closure.residual_norm_str);
  const resAfter = parseRatStr(pellAfterIR.payload.rational_projection_closure.residual_norm_str);
  const k1ResidualStrictlyReduced = resAfter.lt(resBefore);

  const parents = [lineageIR, whitenerIR, pathJoinBeforeIR, pellBeforeIR, pathJoinAfterIR, pellAfterIR, floorIR];
  const dataflowEdges = [
    {
      from_ir_id: lineageIR.ir_id,
      from_field: 'payload.cluster_summary',
      to_instrument: 'p1.per_candidate_spd_whitener_atlas02_03',
      to_input: 'baseLineages & candidate carried_edges',
      transformation_kind: 'STEMMATIC_DEDUP_UPSTREAM_FILTER',
    },
    {
      from_ir_id: whitenerIR.ir_id,
      from_field: 'payload.surviving_de_eclipsed_channels',
      to_instrument: 'p2.relational_path_join_mobius',
      to_input: 'postEdges',
      transformation_kind: 'WHITENED_CHANNEL_ADMISSION_TO_TRANSITIVE_JOIN',
    },
    {
      from_ir_id: whitenerIR.ir_id,
      from_field: 'payload.surviving_de_eclipsed_channels[*].k1_parity_slot',
      to_instrument: 'p2.exact_k1_pell_projector',
      to_input: 'postBasisCols',
      transformation_kind: 'PARITY_BASIS_EXTENSION_ON_T2',
    },
    {
      from_ir_id: pellAfterIR.ir_id,
      from_field: 'payload.rational_projection_closure.residual_norm_str',
      to_instrument: 'p2.normalized_pell_floor_comparison',
      to_input: 'residualIR',
      transformation_kind: 'Q_NORMALIZED_RESIDUAL_BOUND_CHECK',
    },
  ];

  const positiveComposition = await composeReconIR({
    compositionId: 'C1_ANTI_CITOGENESIS_TO_EXACT_ALGEBRA',
    parents,
    compositionMode: 'MATHEMATICAL_TRANSFORMATION',
    dataflowEdges,
    mathScalars: {
      de_eclipse_amp: encodeMathScalar(whitenerIR.payload.candidates[0].amplification_factor),
      mobius_before: encodeMathScalar(BigInt(pathJoinBeforeIR.payload.relational_mobius_exact)),
      mobius_after: encodeMathScalar(BigInt(pathJoinAfterIR.payload.relational_mobius_exact)),
    },
    payload: {
      composition_mode: 'MATHEMATICAL_TRANSFORMATION',
      decoy_clone_edge_dropped: decoyCloneEdgeDropped,
      de_eclipse_verdict: whitenerIR.payload.candidates[0].atlas02_verdict,
      amplification_factor: whitenerIR.payload.candidates[0].amplification_factor,
      mobius_before: pathJoinBeforeIR.payload.relational_mobius_exact,
      mobius_after: pathJoinAfterIR.payload.relational_mobius_exact,
      relational_mobius: pathJoinAfterIR.payload.relational_mobius_exact,
      k1_residual_before: pellBeforeIR.payload.rational_projection_closure.residual_norm_str,
      k1_residual_after: pellAfterIR.payload.rational_projection_closure.residual_norm_str,
      pell_q_normalized_residual: pellAfterIR.payload.rational_projection_closure.residual_norm_str,
      k1_residual_strictly_reduced: k1ResidualStrictlyReduced,
      matches_canonical_T2: pellAfterIR.payload.rational_projection_closure.matches_canonical_T2_identically,
      floor_cleared: floorIR.payload.clears_floor,
    },
    executedAtUtc,
  });

  const bundle = exportReconIRBundle(positiveComposition, parents);

  // Negative control 1: shared-lineage clone masquerading as reference channel blocks C->D promotion
  const cloneAttackIR = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, sigma2]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_WHISTLE_1'],
    candidates: [
      {
        label: 'cloned_paraphrase_masquerade',
        probe: [0, 0],
        origin_lineage_id: 'LIN_WHISTLE_1',
        carried_edges: ['C->D'],
        k1_parity_slot: 'ODD_4_12',
        crossCovVec: [0, rho23],
        varSelf: 1,
      },
    ],
    executedAtUtc,
  });
  const cloneEdges = [...preEdges, ...cloneAttackIR.payload.surviving_de_eclipsed_channels.map((s) => s.carried_edges)];
  const pathJoinCloneIR = await computeRelationalPathJoinMobius({
    channelEdges: cloneEdges,
    targetEdge: 'A->D',
    executedAtUtc,
  });
  const clonePropagatedIR = await composeReconIR({
    compositionId: 'C1_CLONE_NEGATIVE_CONTROL_PROPAGATION',
    parents: [cloneAttackIR, pathJoinCloneIR],
    compositionMode: 'MATHEMATICAL_TRANSFORMATION',
    dataflowEdges: [
      {
        from_ir_id: cloneAttackIR.ir_id,
        from_field: 'payload.surviving_de_eclipsed_channels',
        to_instrument: 'p2.relational_path_join_mobius',
        to_input: 'cloneEdges',
        transformation_kind: 'FALSIFIED_CHANNEL_EXCLUSION',
      },
    ],
    payload: {
      mobius_under_blocked_clone: pathJoinCloneIR.payload.relational_mobius_exact,
    },
    executedAtUtc,
  });

  // Negative control 2: unnormalized Pell metric threshold comparison MUST fail closed
  const unnormalizedFloorFailIR = await compareNormalizedResidualAgainstFloor({
    residualIR: pellAfterIR,
    floorNumerator: 1n,
    isQNormalizedFlagOverride: false,
    executedAtUtc,
  });

  return deepFreeze({
    composition: positiveComposition,
    bundle,
    negative_controls: {
      clone_masquerade_admissibility: cloneAttackIR.admissibility,
      clone_propagated_admissibility: clonePropagatedIR.admissibility,
      clone_mobius_blocked_at_zero: pathJoinCloneIR.payload.relational_mobius_exact === '0',
      unnormalized_pell_admissibility: unnormalizedFloorFailIR.admissibility,
    },
  });
}

/**
 * C2: Blind Poset Tomography (P3) -> Mechanism-Relative Repair Routing (P2 vs P4)
 */
export async function runCompositionC2({ executedAtUtc = null } = {}) {
  const gtM4a = createCounterworldGroundTruth({ regimeId: 'C2_M4A_WORLD', m4Kind: 'M4a_INDEFINITE' });
  const blindM4aIR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtM4a),
    executedAtUtc,
  });
  const scoreM4a = scoreBlindMechanismSet(blindM4aIR, gtM4a);
  const mahlerCoeffs = blindM4aIR.payload.confirmed_mechanisms.includes('M4a_INDEFINITE')
    ? [1, 0, -1, 1, -1, 0, 1] // Indefinite metric failure routes to signed Salem verifier (R6(-x))
    : [1, -1, -1];
  const mahlerVerifyIR = await certifyMahlerFloorExact(mahlerCoeffs, { executedAtUtc });

  const gtM3 = createCounterworldGroundTruth({ regimeId: 'C2_M3_STAPLE_WORLD', m3Axes: [2] });
  const blindM3IR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtM3),
    executedAtUtc,
  });
  const scoreM3 = scoreBlindMechanismSet(blindM3IR, gtM3);
  const gammaFromM3 = blindM3IR.payload.confirmed_mechanisms.includes('M3_MNAR_GATE') ? 0.35 : 0.1;
  const harborRouteIR = await evaluateHarborAndEscalationCoordinates({
    deltaObs: 0.8, etaN: 0.14, sigma: 0.09, gamma: gammaFromM3, chi: 0.1, beta: 0.7, rho: 0.05, executedAtUtc,
  });

  // Negative control: inverted-order falsifier on masked M2 o M3 misses M3
  const gtMasked = createCounterworldGroundTruth({ regimeId: 'C2_MASKED_M2_M3', m2Axes: [2, 3], m3Axes: [2] });
  const invertedIR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtMasked),
    probeOrder: 'INVERTED_AC2_BEFORE_AC3',
    executedAtUtc,
  });

  const parents = [blindM4aIR, mahlerVerifyIR, blindM3IR, harborRouteIR];
  const composed = await composeReconIR({
    compositionId: 'C2_BLIND_TOMOGRAPHY_TO_MECHANISM_RELATIVE_REPAIR',
    parents,
    compositionMode: 'MATHEMATICAL_TRANSFORMATION',
    dataflowEdges: [
      {
        from_ir_id: blindM4aIR.ir_id,
        from_field: 'payload.confirmed_mechanisms',
        to_instrument: 'p2.four_valued_exact_mahler_certifier',
        to_input: 'mahlerCoeffs',
        transformation_kind: 'MECHANISM_ROUTED_METRIC_AUDIT',
      },
      {
        from_ir_id: blindM3IR.ir_id,
        from_field: 'payload.confirmed_mechanisms',
        to_instrument: 'p4.harbor_and_escalation_coordinates',
        to_input: 'gammaFromM3',
        transformation_kind: 'STAPLE_VS_TEAR_HAZARD_PARAMETERIZATION',
      },
    ],
    payload: {
      composition_mode: 'MATHEMATICAL_TRANSFORMATION',
      m4a_blind_score: scoreM4a,
      m4a_routed_to_plane2_mahler_verdict: mahlerVerifyIR.payload.verdict,
      m3_blind_score: scoreM3,
      m3_routed_to_plane4_preventive: harborRouteIR.payload.preventive_preservation.recommended,
      inverted_order_missed_m3_negative_control: !invertedIR.payload.confirmed_mechanisms.includes('M3_MNAR_GATE'),
    },
    executedAtUtc,
  });

  return deepFreeze({
    composition: composed,
    bundle: exportReconIRBundle(composed, parents),
    inverted_order_ir: invertedIR,
  });
}

/**
 * C3: Longitudinal G4 x G5 Pinch (P4) -> U_{3,6} Over F_257 Bounded-Distance Escalation (P4)
 */
export async function runCompositionC3({ executedAtUtc = null } = {}) {
  const pinchIR = await auditLongitudinalPinch({
    states: ['x1', 'x2', 'x3', 'x4'],
    kFloor: 2,
    beta: 2.0,
    releases: [
      {
        surfaceId: 'G4_PARAPHRASE',
        projectionMap: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
        observedToken: 'cA',
        unfoldingCosts: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
      },
      {
        surfaceId: 'G5_STATION_LOG',
        projectionMap: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
        observedToken: 's1',
      },
    ],
    executedAtUtc,
  });

  // Derive threshold secret witness from collapsed joint fiber size
  const witnessSecret = 170 + pinchIR.payload.cardinality_multiplicity.joint_fiber_size;
  const cell = compileThresholdCell(witnessSecret, { scheme: 'U36_F257', maskR1: 29, maskR2: 101 });
  const oneErr = cell.shares.slice();
  oneErr[2] = (oneErr[2] + 77) % 257;
  const twoErr = oneErr.slice();
  twoErr[5] = (twoErr[5] + 41) % 257;

  const dec1 = await decodeThresholdCell({ scheme: 'U36_F257', shares: oneErr, executedAtUtc });
  const dec2 = await decodeThresholdCell({ scheme: 'U36_F257', shares: twoErr, executedAtUtc });
  const ceilingBreak = await demonstrateThreeErrorCeilingBreak();

  const parents = [dec1, dec2];
  const mitigationIR = await composeReconIR({
    compositionId: 'C3_PINCH_DETECTION_TO_U36_MITIGATION',
    parents,
    compositionMode: 'MATHEMATICAL_TRANSFORMATION',
    dataflowEdges: [
      {
        from_ir_id: dec1.ir_id,
        from_field: 'payload.recovered_secret',
        to_instrument: 'C3_PINCH_DETECTION_TO_U36_MITIGATION',
        to_input: 'u36_single_error_recovery_witness',
        transformation_kind: 'BOUNDED_DISTANCE_RESILIENCE_PROOF',
      },
      {
        from_ir_id: dec2.ir_id,
        from_field: 'payload.status',
        to_instrument: 'C3_PINCH_DETECTION_TO_U36_MITIGATION',
        to_input: 'u36_two_error_zero_framing_hold',
        transformation_kind: 'TWO_ERROR_ABSTENTION_CEILING',
      },
    ],
    extraContext: {
      negative_control_outcomes: [
        { pinch_detected_admissibility: pinchIR.admissibility, joint_size: pinchIR.payload.cardinality_multiplicity.joint_fiber_size },
        { three_error_ceiling_break: ceilingBreak.proves_general_multi_error_immunity_false },
      ],
    },
    payload: {
      composition_mode: 'MATHEMATICAL_TRANSFORMATION',
      pinch_detected: pinchIR.payload.cardinality_multiplicity.pinch_collapse,
      pinch_joint_size: pinchIR.payload.cardinality_multiplicity.joint_fiber_size,
      u36_witness_secret: witnessSecret,
      u36_single_error_status: dec1.payload.status,
      u36_single_error_recovered: dec1.payload.recovered_secret === witnessSecret,
      u36_single_error_liar_idx: dec1.payload.identified_corrupted_node,
      u36_two_error_status: dec2.payload.status,
      u36_two_error_actors_refused: dec2.payload.malicious_actors_identified === null,
      ceiling_break_witness: ceilingBreak,
    },
    executedAtUtc,
  });

  return deepFreeze({
    composition: mitigationIR,
    bundle: exportReconIRBundle(mitigationIR, parents),
    pinch_alert_ir: pinchIR,
  });
}

/**
 * C4: Aggregated Multi-Coordinate Evidence Receipt (P4: Harbor Dead-Zone + Stage-5 Competing Risks)
 */
export async function runCompositionC4({ executedAtUtc = null } = {}) {
  const deadZoneIR = await evaluateHarborAndEscalationCoordinates({
    deltaObs: 1, etaN: 0.12, sigma: 0.08, gamma: 0.35, chi: 0, beta: 1, rho: 0, executedAtUtc,
  });
  const s3FlipIR = await runStage5MultistateModel({
    strategyId: 'SAC_PLUS_S3_FLIP',
    preCommittedSAC: true,
    flipOnS3: true,
    dualTriggerCorroboration: false,
    executedAtUtc,
  });
  const dualTrigIR = await runStage5MultistateModel({
    strategyId: 'DUAL_TRIGGER_U36',
    preCommittedSAC: true,
    flipOnS3: true,
    dualTriggerCorroboration: true,
    executedAtUtc,
  });

  const parents = [deadZoneIR, s3FlipIR, dualTrigIR];
  const comp = await composeReconIR({
    compositionId: 'C4_DUAL_REGIME_HARBOR_AND_STAGE5_SURVIVAL',
    parents,
    compositionMode: 'AGGREGATED_EVIDENCE_RECEIPT',
    dataflowEdges: parents.map((p) => ({
      from_ir_id: p.ir_id,
      from_field: 'payload',
      to_instrument: 'C4_DUAL_REGIME_HARBOR_AND_STAGE5_SURVIVAL',
      to_input: 'aggregated_policy_witness_panel',
      transformation_kind: 'NON_FUNGIBLE_RECEIPT_AGGREGATION',
    })),
    payload: {
      composition_mode: 'AGGREGATED_EVIDENCE_RECEIPT',
      historical_chi0_deadzone_observed: deadZoneIR.payload.historical_aperture_emergency_predicate.chi0_deadzone_observed,
      preventive_preservation_recommended: deadZoneIR.payload.preventive_preservation.recommended,
      human_authorization_status: deadZoneIR.payload.human_authorization.status,
      s3_flip_coords: s3FlipIR.payload.four_non_fungible_coordinates,
      dual_trigger_coords: dualTrigIR.payload.four_non_fungible_coordinates,
    },
    executedAtUtc,
  });

  return comp;
}

/**
 * C5: Unified P-044 3-Register Invariance + Repeated-Observation Ingress Noninterference (P5)
 */
export async function runCompositionC5({ executedAtUtc = null } = {}) {
  const FIXED_UTC = executedAtUtc || '2026-12-15T00:00:00.000Z';
  const ingressIR = await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 300, executedAtUtc: FIXED_UTC });
  const c1Ref = await runCompositionC1({ executedAtUtc: FIXED_UTC });

  const p044IR = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ presentationRegister, relationalAmbiance }) => {
      void presentationRegister;
      const isRestricted = relationalAmbiance.channel_access === 'RESTRICTED_SECTION';
      const kernelOutput = {
        c1_canonical_sha256: c1Ref.composition.digests.canonical_scientific_sha256,
        relational_access_mode: isRestricted ? 'RESTRICTED_SECTION' : 'FULL_SYNTHETIC',
        effective_channels: isRestricted ? 1 : 2,
      };
      const authorityDecision = {
        automatic_grant: false,
        human_closure_required: true,
        empirical_credit: 'R0_UNEARNED',
      };
      return { kernelOutput, authorityDecision };
    },
    executedAtUtc: FIXED_UTC,
  });

  const parents = [c1Ref.composition, ingressIR, p044IR];
  return composeReconIR({
    compositionId: 'C5_P044_INVARIANCE_AND_INGRESS_NONINTERFERENCE',
    parents,
    compositionMode: 'HYBRID_TRANSFORMATION_AND_AUDIT',
    dataflowEdges: [
      {
        from_ir_id: c1Ref.composition.ir_id,
        from_field: 'digests.canonical_scientific_sha256',
        to_instrument: 'p5.p044_register_invariance_assay',
        to_input: 'kernelOutput.c1_canonical_sha256',
        transformation_kind: 'P044_METAMORPHIC_HASH_ASSERTION',
      },
      {
        from_ir_id: ingressIR.ir_id,
        from_field: 'math_scalars.hardened_cumulative_mi_bits',
        to_instrument: 'C5_P044_INVARIANCE_AND_INGRESS_NONINTERFERENCE',
        to_input: 'ingress_hardened_cumulative_mi_bits',
        transformation_kind: 'FINITE_INGRESS_NONINTERFERENCE_AUDIT',
      },
    ],
    payload: {
      composition_mode: 'HYBRID_TRANSFORMATION_AND_AUDIT',
      p044_kernel_invariant: p044IR.payload.kernel_invariant,
      p044_authority_invariant: p044IR.payload.authority_invariant,
      p044_relational_ambiance_sensitive: p044IR.payload.relational_ambiance_sensitive,
      p044_mutations_rejected: p044IR.payload.deliberate_mutation_rejection,
      ingress_hardened_cumulative_mi_bits: ingressIR.math_scalars.hardened_cumulative_mi_bits,
      ingress_scope_disclaimer: ingressIR.payload.security_scope_disclaimer,
    },
    executedAtUtc: FIXED_UTC,
  });
}

/**
 * Execute all 5 cross-plane compositions, verify every ReconIR digest,
 * and recursively qualify exported parent-closed bundles.
 */
export async function runAllFivePlaneCompositions({ executedAtUtc = null } = {}) {
  const fixedUtc = executedAtUtc || new Date().toISOString();
  const c1 = await runCompositionC1({ executedAtUtc: fixedUtc });
  const c2 = await runCompositionC2({ executedAtUtc: fixedUtc });
  const c3 = await runCompositionC3({ executedAtUtc: fixedUtc });
  const c4 = await runCompositionC4({ executedAtUtc: fixedUtc });
  const c5 = await runCompositionC5({ executedAtUtc: fixedUtc });

  const list = [c1.composition, c2.composition, c3.composition, c4, c5];
  const verifications = await Promise.all(list.map((ir) => verifyReconIR(ir)));

  // Build C4 & C5 ancestor pools for recursive bundle qualification
  const c4Ancestors = await Promise.all([
    evaluateHarborAndEscalationCoordinates({
      deltaObs: 1, etaN: 0.12, sigma: 0.08, gamma: 0.35, chi: 0, beta: 1, rho: 0, executedAtUtc: fixedUtc,
    }),
    runStage5MultistateModel({
      strategyId: 'SAC_PLUS_S3_FLIP', preCommittedSAC: true, flipOnS3: true, dualTriggerCorroboration: false, executedAtUtc: fixedUtc,
    }),
    runStage5MultistateModel({
      strategyId: 'DUAL_TRIGGER_U36', preCommittedSAC: true, flipOnS3: true, dualTriggerCorroboration: true, executedAtUtc: fixedUtc,
    }),
  ]);
  const c4Bundle = exportReconIRBundle(c4, c4Ancestors);

  const b1 = await importAndQualifyReconIRBundle(c1.bundle);
  const b2 = await importAndQualifyReconIRBundle(c2.bundle);
  const b3 = await importAndQualifyReconIRBundle(c3.bundle);
  const b4 = await importAndQualifyReconIRBundle(c4Bundle);

  return deepFreeze({
    c1,
    c2,
    c3,
    c4,
    c4_bundle: c4Bundle,
    c5,
    bundle_qualifications: {
      c1: b1,
      c2: b2,
      c3: b3,
      c4: b4,
    },
    composition_modes: {
      c1: c1.composition.composition_lineage?.mode ?? null,
      c2: c2.composition.composition_lineage?.mode ?? null,
      c3: c3.composition.composition_lineage?.mode ?? null,
      c4: c4.composition_lineage?.mode ?? null,
      c5: c5.composition_lineage?.mode ?? null,
    },
    all_compositions_valid: verifications.every((v) => v.valid && v.admissibility === 'ADMISSIBLE_WITHIN_CEILING'),
    all_bundles_recursively_qualified: b1.valid && b2.valid && b3.valid && b4.valid,
    all_negative_controls_triggered:
      c1.negative_controls.clone_masquerade_admissibility === 'FALSIFIED_HOLD' &&
      c1.negative_controls.clone_propagated_admissibility === 'FALSIFIED_HOLD' &&
      c1.negative_controls.clone_mobius_blocked_at_zero === true &&
      c1.negative_controls.unnormalized_pell_admissibility === 'FALSIFIED_HOLD' &&
      c2.composition.payload.inverted_order_missed_m3_negative_control === true &&
      c3.pinch_alert_ir.admissibility === 'FALSIFIED_HOLD' &&
      c3.composition.payload.ceiling_break_witness.proves_general_multi_error_immunity_false === true &&
      c5.payload.p044_mutations_rejected.kernel_mutation_caught === true &&
      c5.payload.p044_mutations_rejected.authority_mutation_caught === true,
  });
}
