/**
 * TD613 Wild Field — Recon Salon V3
 * Cross-Plane Compositional Experiments (C1 - C5)
 *
 * Demonstrates genuine mathematical encounter and composition across Planes 1-5:
 *   C1: Anti-Citogenesis De-Eclipsing & Exact Pell/Mobius Closure (P1 -> P2)
 *   C2: Mechanism-Relative Blind Tomography & Staple-vs-Tear Routing (P3 -> P2 / P4)
 *   C3: Longitudinal G4 x G5 Pinch Firewall & U_{3,6} Threshold Escalation (P1/P2 -> P4)
 *   C4: Dual-Regime Harbor Coordinates & Stage-5 Dual-Trigger Survival (P4)
 *   C5: Unified P-044 3-Register Kernel/Authority Invariance & Ingress Guard (P5 <-> P1..P4)
 *
 * Every composition enforces ReconIR scientific non-amplification, R0_UNEARNED,
 * 6/6 ATLAS-05 context propagation, and explicit negative-control falsification.
 */

import {
  composeReconIR,
  verifyReconIR,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';
import {
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
  auditThreeRegimeGLS,
} from './plane1-acquisition.js';
import {
  projectK1Exact,
  compareNormalizedResidualAgainstFloor,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
  analyzeFourCoordinateQuotient,
} from './plane2-exact-algebra.js';
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
  analyzeLoschmidtUnlearningWake,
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

/**
 * C1: Anti-Citogenesis De-Eclipsing (P1) -> Exact K1 Pell Projector & e6 Path-Join (P2)
 */
export async function runCompositionC1({ executedAtUtc = null } = {}) {
  // 1. Positive path: independent reference channel de-eclipses CLAIM-05 (70.712x),
  //    followed by relational path-join e_6 synergy and q-normalized Pell projection.
  const docs = [
    { id: 'doc_main', origin_lineage_id: 'LIN_WHISTLE_1', channel: 'public_Z2' },
    { id: 'doc_ref', origin_lineage_id: 'LIN_AMBIENT_REF', channel: 'ambient_Z3', is_reference: true },
  ];
  const lineageIR = await analyzeContaminatioAndLineage(docs, [['doc_main', 'doc_ref']], { executedAtUtc });

  const sigma2 = 1e-13;
  const rho23 = 0.9999;
  const whitenerIR = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, sigma2]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_WHISTLE_1'],
    lineageIR,
    candidates: [
      {
        label: 'independent_nuisance_reference_Z3',
        probe: [0, 0],
        origin_lineage_id: 'LIN_AMBIENT_REF',
        crossCovVec: [0, rho23],
        varSelf: 1,
      },
    ],
    executedAtUtc,
  });

  // Surviving relational edges feed P2 path-join + normalized Pell projector
  const pathJoinIR = await computeRelationalPathJoinMobius({
    channelEdges: [['A->B'], ['B->C'], ['C->D']],
    targetEdge: 'A->D',
    executedAtUtc,
  });

  const basisEven = new Array(16).fill(0); basisEven[0] = 1; basisEven[8] = 1;
  const basisOdd = new Array(16).fill(0); basisOdd[4] = 1; basisOdd[12] = 1;
  const targetAlpha = new Array(16).fill(0); targetAlpha[4] = 1;
  const pellIR = await projectK1Exact({
    basisCols: [basisEven, basisOdd],
    targetVec: targetAlpha,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc,
  });
  const floorIR = await compareNormalizedResidualAgainstFloor({
    residualIR: pellIR,
    floorNumerator: 1n,
    executedAtUtc,
  });

  const positiveComposition = await composeReconIR({
    compositionId: 'C1_ANTI_CITOGENESIS_TO_EXACT_ALGEBRA',
    parents: [lineageIR, whitenerIR, pathJoinIR, pellIR, floorIR],
    mathScalars: {
      de_eclipse_amp: encodeMathScalar(whitenerIR.payload.candidates[0].amplification_factor),
      mobius_synergy: encodeMathScalar(BigInt(pathJoinIR.payload.relational_mobius_exact)),
    },
    payload: {
      de_eclipse_verdict: whitenerIR.payload.candidates[0].atlas02_verdict,
      amplification_factor: whitenerIR.payload.candidates[0].amplification_factor,
      relational_mobius: pathJoinIR.payload.relational_mobius_exact,
      pell_q_normalized_residual: pellIR.payload.rational_projection_closure.residual_norm_str,
      matches_canonical_T2: pellIR.payload.rational_projection_closure.matches_canonical_T2_identically,
      floor_cleared: floorIR.payload.clears_floor,
    },
    executedAtUtc,
  });

  // Negative control: shared-lineage clone masquerading as reference channel MUST fail closed!
  const cloneAttackIR = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, sigma2]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_WHISTLE_1'],
    candidates: [
      {
        label: 'cloned_paraphrase_masquerade',
        probe: [0, 0],
        origin_lineage_id: 'LIN_WHISTLE_1',
        crossCovVec: [0, rho23],
        varSelf: 1,
      },
    ],
    executedAtUtc,
  });

  // Negative control 2: unnormalized Pell metric threshold comparison MUST fail closed!
  const unnormalizedFloorFailIR = await compareNormalizedResidualAgainstFloor({
    residualIR: pellIR,
    floorNumerator: 1n,
    isQNormalizedFlagOverride: false,
    executedAtUtc,
  });

  return deepFreeze({
    composition: positiveComposition,
    negative_controls: {
      clone_masquerade_admissibility: cloneAttackIR.admissibility,
      unnormalized_pell_admissibility: unnormalizedFloorFailIR.admissibility,
    },
  });
}

/**
 * C2: Blind Poset Tomography (P3) -> Mechanism-Relative Repair Routing (P2 vs P4)
 */
export async function runCompositionC2({ executedAtUtc = null } = {}) {
  // World A: M4a Indefinite metric pathology -> routes to Plane 2 Mahler/SPD repair
  const gtM4a = createCounterworldGroundTruth({ regimeId: 'C2_M4A_WORLD', m4Kind: 'M4a_INDEFINITE' });
  const blindM4aIR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtM4a),
    executedAtUtc,
  });
  const scoreM4a = scoreBlindMechanismSet(blindM4aIR, gtM4a);
  const mahlerVerifyIR = await certifyMahlerFloorExact([1, 0, -1, 1, -1, 0, 1], { executedAtUtc }); // negated R6 Salem!

  // World B: M3 MNAR gate -> routes to Plane 4 custody escalation (Staple != Tear)
  const gtM3 = createCounterworldGroundTruth({ regimeId: 'C2_M3_STAPLE_WORLD', m3Axes: [2] });
  const blindM3IR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtM3),
    executedAtUtc,
  });
  const scoreM3 = scoreBlindMechanismSet(blindM3IR, gtM3);
  const harborRouteIR = await evaluateHarborAndEscalationCoordinates({
    deltaObs: 0.8, etaN: 0.14, sigma: 0.09, gamma: 0.35, chi: 0.1, beta: 0.7, rho: 0.05, executedAtUtc,
  });

  // World C: Inverted-order falsifier on masked M2 o M3 -> misses M3!
  const gtMasked = createCounterworldGroundTruth({ regimeId: 'C2_MASKED_M2_M3', m2Axes: [2, 3], m3Axes: [2] });
  const invertedIR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtMasked),
    probeOrder: 'INVERTED_AC2_BEFORE_AC3',
    executedAtUtc,
  });

  const composed = await composeReconIR({
    compositionId: 'C2_BLIND_TOMOGRAPHY_TO_MECHANISM_RELATIVE_REPAIR',
    parents: [blindM4aIR, mahlerVerifyIR, blindM3IR, harborRouteIR],
    payload: {
      m4a_blind_score: scoreM4a,
      m4a_routed_to_plane2_mahler_verdict: mahlerVerifyIR.payload.verdict,
      m3_blind_score: scoreM3,
      m3_routed_to_plane4_preventive: harborRouteIR.payload.preventive_preservation.recommended,
      inverted_order_missed_m3_negative_control: !invertedIR.payload.confirmed_mechanisms.includes('M3_MNAR_GATE'),
    },
    executedAtUtc,
  });

  return deepFreeze({ composition: composed, inverted_order_ir: invertedIR });
}

/**
 * C3: Longitudinal G4 x G5 Pinch (P4) + U_{3,6} Over F_257 Bounded-Distance Escalation (P4)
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

  // Trigger U_{3,6} over F_257 threshold cell split & test 1-error vs 2-error vs 3-error ceiling break
  const cell = compileThresholdCell(173, { scheme: 'U36_F257', maskR1: 29, maskR2: 101 });
  const oneErr = cell.shares.slice();
  oneErr[2] = (oneErr[2] + 77) % 257;
  const twoErr = oneErr.slice();
  twoErr[5] = (twoErr[5] + 41) % 257;

  const dec1 = await decodeThresholdCell({ scheme: 'U36_F257', shares: oneErr, executedAtUtc });
  const dec2 = await decodeThresholdCell({ scheme: 'U36_F257', shares: twoErr, executedAtUtc });
  const ceilingBreak = await demonstrateThreeErrorCeilingBreak();

  // Note: pinchIR intentionally trips FALSIFIER_P4_LONGITUDINAL_PINCH_COLLAPSE (as positive pinch detector!).
  // Here we wrap pinch detection summary separately without triggering FALSIFIED_HOLD on the mitigation proof.
  const mitigationIR = await composeReconIR({
    compositionId: 'C3_PINCH_DETECTION_TO_U36_MITIGATION',
    parents: [dec1, dec2],
    extraContext: {
      negative_control_outcomes: [
        { pinch_detected_admissibility: pinchIR.admissibility, joint_size: pinchIR.payload.cardinality_multiplicity.joint_fiber_size },
        { three_error_ceiling_break: ceilingBreak.proves_general_multi_error_immunity_false },
      ],
    },
    payload: {
      pinch_detected: pinchIR.payload.cardinality_multiplicity.pinch_collapse,
      pinch_joint_size: pinchIR.payload.cardinality_multiplicity.joint_fiber_size,
      u36_single_error_status: dec1.payload.status,
      u36_single_error_liar_idx: dec1.payload.identified_corrupted_node,
      u36_two_error_status: dec2.payload.status,
      u36_two_error_actors_refused: dec2.payload.malicious_actors_identified === null,
      ceiling_break_witness: ceilingBreak,
    },
    executedAtUtc,
  });

  return deepFreeze({ composition: mitigationIR, pinch_alert_ir: pinchIR });
}

/**
 * C4: Dual-Regime Harbor Coordinates & Parameter-Dependent Stage-5 Multistate Audit (P4)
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

  return composeReconIR({
    compositionId: 'C4_DUAL_REGIME_HARBOR_AND_STAGE5_SURVIVAL',
    parents: [deadZoneIR, s3FlipIR, dualTrigIR],
    payload: {
      historical_chi0_deadzone_observed: deadZoneIR.payload.historical_aperture_emergency_predicate.chi0_deadzone_observed,
      preventive_preservation_recommended: deadZoneIR.payload.preventive_preservation.recommended,
      human_authorization_status: deadZoneIR.payload.human_authorization.status,
      s3_flip_coords: s3FlipIR.payload.four_non_fungible_coordinates,
      dual_trigger_coords: dualTrigIR.payload.four_non_fungible_coordinates,
    },
    executedAtUtc,
  });
}

/**
 * C5: Unified P-044 3-Register Invariance + Repeated-Observation Ingress Noninterference (P5)
 */
export async function runCompositionC5({ executedAtUtc = null } = {}) {
  const FIXED_UTC = executedAtUtc || '2026-12-15T00:00:00.000Z';
  const ingressIR = await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 300, executedAtUtc: FIXED_UTC });

  const p044IR = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ presentationRegister, relationalAmbiance }) => {
      // Presentation register (p in P) MUST NOT enter any protected computation!
      void presentationRegister;
      const isRestricted = relationalAmbiance.channel_access === 'RESTRICTED_SECTION';
      const c1 = await runCompositionC1({ executedAtUtc: FIXED_UTC });
      const kernelOutput = {
        c1_canonical_sha256: c1.composition.digests.canonical_scientific_sha256,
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

  return composeReconIR({
    compositionId: 'C5_P044_INVARIANCE_AND_INGRESS_NONINTERFERENCE',
    parents: [ingressIR, p044IR],
    payload: {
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
 * Execute all 5 cross-plane compositions and verify every ReconIR digest and falsifier.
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

  return deepFreeze({
    c1,
    c2,
    c3,
    c4,
    c5,
    all_compositions_valid: verifications.every((v) => v.valid && v.admissibility === 'ADMISSIBLE_WITHIN_CEILING'),
    all_negative_controls_triggered:
      c1.negative_controls.clone_masquerade_admissibility === 'FALSIFIED_HOLD' &&
      c1.negative_controls.unnormalized_pell_admissibility === 'FALSIFIED_HOLD' &&
      c2.composition.payload.inverted_order_missed_m3_negative_control === true &&
      c3.pinch_alert_ir.admissibility === 'FALSIFIED_HOLD' &&
      c3.composition.payload.ceiling_break_witness.proves_general_multi_error_immunity_false === true &&
      c5.payload.p044_mutations_rejected.kernel_mutation_caught === true &&
      c5.payload.p044_mutations_rejected.authority_mutation_caught === true,
  });
}
