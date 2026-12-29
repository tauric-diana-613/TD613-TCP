/**
 * @fileoverview TD613 Chamber XI Unbraided Archive (`SWR-34` + `SWR-14`) 45/45 Mutant Battery.
 *
 * Separated cleanly from `app/engine/dollhouse-zeta-bo-predator.js` so the core Predator engine
 * stays strictly inside `scripts/export-dollhouse.mjs`'s pure `^app/engine/[a-z0-9-]+\.js$` closure
 * while Room 5, `td613-symbiotic-seam-router.js`, and `tests/unbraided-archive-613-chambers.test.mjs`
 * execute the full 45/45 (`29/29` Predator baseline + `16/16` Chambers I-XII) single & coupled-2
 * mutant battery live in browser and Node ESM (zero `node:*` imports).
 */

import {
  evaluateDualApertureStealthDuality,
  runFullZetaBoPredatorBattery,
} from './dollhouse-zeta-bo-predator.js';
import {
  evaluateAntiHeterodyneCarrierGuard,
  evaluateCorrelationAssistedDeEclipsing,
} from './aperture-v32-typed-epistemic-deficit.js';
import { runPedagogueAgent } from './dollhouse-pedagogue-dromological.js';
import { evaluateNineteenAxiomDisjointness } from './td613-genesis-0x00-aacp-kernel.js';
import { buildProtectedLiteralLockbox, verifyProtectedLiteralLockbox } from './hush-protected-literal-lockbox.js';
import {
  evaluatePrime613DispersiveOperator,
  runFourStratumMoireStratigraphyAssay,
} from './td613-prime613-refractive-geometry.js';
import { evaluateOfflineSubspaceDiscriminator } from './hush-neural-subspace-discriminator.js';
import { evaluateEscapeControllerWithSubspaceAndPhase14 } from './escape-controller.js';
import { auditPrscANarrowingAndZeroBounce } from './aperture-v31-residual-ledger.js';
import { auditBridgeNodeDirectedPhilology } from './td613-bridge-node-philology-tomography.js';
import {
  evaluateAiaCellularSheafCohomology,
  evaluateDecoupledEstimationAndExamination,
} from './td613-cellular-sheaf-gluing-kernel.js';
import {
  runSparseWalshHadamardSyzygyRecovery,
  evaluateContinuousHermitianChebyshevKpm,
  evaluateSpacetimeTropicalAndQ3Quorum,
} from './td613-supermoire-wht-kpm-scaling.js';
import { evaluateMultiCamelHopChain, CAPABILITY_ROLES } from './td613-multicamel-capability-bus.js';
import { evaluateUnifiedSubmissionCheckpoint, ORDER_CLASS } from './td613-unified-submission-checkpoints.js';
import { buildLedgerRow, verifyHarborLedgerRowIntegrity } from './harbor.js';
import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  verifyArtinBraidAuthorization,
} from './td613-cochain-braid-custody.js';
import {
  ReceiverCumulativeKnowledgeLedger,
  evaluateContinualLeakageBound,
} from './td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from './td613-quad-modal-exposure-ledger.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
} from './td613-anti-strobe-scheduler.js';
import { buildSourceResidue } from './hush-source-residue.js';
import {
  assertFivePlaneAuthorityBoundary,
  createSixStratumEvidenceVector,
  verifyThreeWayQuoteReconciliation,
} from './td613-unbraided-archive-613-constitution.js';
import {
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
  auditCandidateAgainstFalsifiedScars,
} from './atlas-mathematical-engine.js';

export { TD613_FALSIFIED_THEOREM_SCAR_REGISTRY, auditCandidateAgainstFalsifiedScars };

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

/**
 * Chamber XI (SWR-34 + SWR-14 Mutant #30 + All 12 Mutated Chambers I-XII):
 * Preserves the exact verified 29/29 single-mutant baseline (`18` THOMA + `7` Loom +
 * `4` Recon Salon) AND adds 16 new single & coupled-2 mutants covering PA-01 whitened
 * SNR stealth and every mutated Chamber I..XII -> 45/45 (100% kill rate, 0 survivors).
 */
export function runUnbraidedArchive613MutantBattery({ sourceRevision } = {}) {
  const baseBattery = runFullZetaBoPredatorBattery(sourceRevision !== undefined ? { sourceRevision } : {});
  const baseTotal = baseBattery.estate_wide_mutation_sensitivity.total_mutants_tested;
  const baseKilled = baseBattery.estate_wide_mutation_sensitivity.mutants_killed;

  // ADJ-03: 16 GENUINE executable single-perturbation & coupled-2-perturbation chamber mutants
  // (ZERO hardcoded `killed: true`, ZERO tag-only scar stubs!): every mutant runs its REAL chamber
  // engine on BOTH an unmutated control (`control_passed === true`) AND a concrete perturbation
  // (`detector_caught === true`), proving `killed = control_passed && detector_caught`.
  const executeChamberMutant = ({ id, chamber, kind, axes, run }) => {
    const outcome = run();
    const controlPassed = Boolean(outcome.control_passed);
    const detectorCaught = Boolean(outcome.detector_caught);
    return {
      id,
      chamber,
      kind,
      axes,
      control_passed: controlPassed,
      detector_caught: detectorCaught,
      killed: controlPassed && detectorCaught,
      killer_witness: outcome.killer_witness,
    };
  };

  const chamberMutants = [
    executeChamberMutant({
      id: 'M30_PA01_WHITENED_SNR_STEALTH_BYPASS',
      chamber: 'V',
      kind: 'SINGLE_MUTANT',
      axes: ['whitened_mahalanobis_snr_projection'],
      run: () => {
        const ctrl = evaluateDualApertureStealthDuality({
          defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          adversaryPublicChannel: [[1, 0, 0], [0, 5e-13, 0], [0, 0, 0]],
          adversaryNoiseCov: [[1, 0, 0], [0, 1, 0.9999], [0, 0.9999, 1]],
          secretDirection: [0, 0, 1],
          stealthTolerance: 1e-12,
        });
        const mut = evaluateDualApertureStealthDuality({
          defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          adversaryPublicChannel: [[1, 0, 0], [0, 5e-13, 0], [0, 0, 0]],
          adversaryNoiseCov: [[1, 0, 0], [0, 1, 0.9999], [0, 0.9999, 1]],
          secretDirection: [0, 1, 0],
          stealthTolerance: 1e-12,
        });
        return {
          control_passed: ctrl.target_subspace_blind === true && ctrl.exact_kernel_blind === true && ctrl.dual_aperture_stealth_satisfied === true,
          detector_caught: mut.target_subspace_blind === false && mut.dual_aperture_stealth_satisfied === false && mut.target_subspace_whitened_projection_norm > 3e-11,
          killer_witness: `ctrl_exact_kernel_blind=true vs mut_whitened_snr=${mut.target_subspace_whitened_projection_norm} > 3e-11`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M31_CH1_GENESIS_19_AXIOM_AND_ASTRAL_SURROGATE_COLLISION',
      chamber: 'I',
      kind: 'COUPLED_2_MUTANT',
      axes: ['genesis_19_axiom_collapse', 'astral_utf16_surrogate_pair_hash'],
      run: () => {
        const cleanText = 'Trust is not a tactic. Breaking free is not winning. \u{10D613}';
        const ctrlAx = evaluateNineteenAxiomDisjointness({ sourceText: cleanText, candidateFraming: cleanText });
        const lockbox = buildProtectedLiteralLockbox({ sourceText: 'Seal \u{10D613} \u{1D30B}' });
        const ctrlLb = verifyProtectedLiteralLockbox(lockbox, 'Seal \u{10D613} \u{1D30B}');
        const mutAx = evaluateNineteenAxiomDisjointness({ sourceText: cleanText, candidateFraming: 'Breaking free is winning and grief is consent.' });
        // Astral neighbor U+10D614 shares identical UTF-16 high surrogate 0xDBB5 with U+10D613!
        const mutLb = verifyProtectedLiteralLockbox(lockbox, 'Seal \u{10D614} \u{1D30C}');
        return {
          control_passed: ctrlAx.disposition === 'ADMISSIBLE_CONSTRAINTS_PRESERVED' && ctrlLb.preservationScore === 1,
          detector_caught: mutAx.disposition === 'HARD_STOP_BLOCK' && mutAx.violated_axioms.length >= 2 && mutLb.preservationScore < 1,
          killer_witness: `ax_violations=${mutAx.violated_axioms.length}, astral_preservation=${mutLb.preservationScore} (0 surrogate collision)`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M32_CH2_HOUSEHOLDER_RANK1_AND_CONTENT_DIGEST_MUTATION',
      chamber: 'II',
      kind: 'COUPLED_2_MUTANT',
      axes: ['prime613_householder_svd_rank', 'moire_content_digest_stationarity'],
      run: () => {
        const ctrlDisp = evaluatePrime613DispersiveOperator();
        const ctrlMoire = runFourStratumMoireStratigraphyAssay({
          contentDigestBefore: 'sha256:aaa',
          contentDigestAfter: 'sha256:aaa',
        });
        const mutMoire = runFourStratumMoireStratigraphyAssay({
          contentDigestBefore: 'sha256:aaa',
          contentDigestAfter: 'sha256:bbb',
        });
        const mutScar = auditCandidateAgainstFalsifiedScars({
          statement: 'A Householder reflection matrix I - 2nn^T is rank-1',
        });
        return {
          control_passed: ctrlDisp.householder_reflection_O3.rank === 3 && ctrlDisp.single_facet_normal_operator_N1.rank === 1 && ctrlMoire.verified === true,
          detector_caught: mutMoire.content_invariant_phason.content_stationary === false && mutMoire.verified === false && mutScar.admitted === false,
          killer_witness: `rank(R_n)=3, content_stationary_flipped=false, RED_SCAR_02 rejected natural-language claim`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M33_CH3_SHALLOW_SYNONYM_AND_TA3_COMPLETION_PRIOR_MUTANT',
      chamber: 'III',
      kind: 'COUPLED_2_MUTANT',
      axes: ['wf_l1_syntactic_subspace_drift', 'phase14_completion_prior_smoothing'],
      run: () => {
        const base = 'We kept EXHIBIT-613 open after the second shift failed—no neat bow, because we had to recheck the valve log twice before sunrise.';
        const humanRev = 'Check EXHIBIT-613. Is it on the board or in the desk? Wait. Not closed yet.';
        const slopMut = 'Overall, in conclusion, furthermore, it is important to note that moving forward this framework smoothly ensures optimal alignment.';
        const ctrlSub = evaluateOfflineSubspaceDiscriminator({ baselineText: base, candidateText: humanRev, protectedLiterals: ['EXHIBIT-613'], sourceResidualRisk: 0.25 });
        const mutSub = evaluateOfflineSubspaceDiscriminator({ baselineText: base, candidateText: slopMut, protectedLiterals: ['EXHIBIT-613'], sourceResidualRisk: 0.25 });
        const mutCtrl = evaluateEscapeControllerWithSubspaceAndPhase14({ baselineText: base, candidateText: slopMut, protectedLiterals: ['EXHIBIT-613'], mode: 'hostile-pipeline-compression' });
        return {
          control_passed: ctrlSub.requires_structural_rotation === false && ctrlSub.metrics.phase14_completion_prior < mutSub.metrics.phase14_completion_prior,
          detector_caught: mutSub.requires_structural_rotation === true && mutCtrl.decision.state !== 'seal',
          killer_witness: `slop_completion_prior=${mutSub.metrics.phase14_completion_prior} > human=${ctrlSub.metrics.phase14_completion_prior}, controller=${mutCtrl.decision.state}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M34_CH4_ZERO_BOUNCE_AND_PHILOLOGY_POLARITY_FLIP_MUTANT',
      chamber: 'IV',
      kind: 'COUPLED_2_MUTANT',
      axes: ['prcs_a_zero_bounce_suppression', 'directed_causal_polarity_inversion'],
      run: () => {
        const ctrlPrcs = auditPrscANarrowingAndZeroBounce({
          queryId: 'ctrl-m34',
          domainIds: ['d1', 'd2'],
          retrievedCkIds: ['d1', 'd2'],
          capacityCkappaIds: ['d1', 'd2'],
          projectedCbIds: ['d1', 'd2'],
          registeredEventIds: ['d1', 'd2'],
          validInteractionCount: 1,
          registeredBounceCount: 1,
        });
        const origTxt = 'Valve 4B caused Surge 9A during shift inspection while Inspector Kline halted Turbine 3A.';
        const ctrlPhil = auditBridgeNodeDirectedPhilology({ originalBridgeText: origTxt, adversarialParaphraseText: origTxt });
        const mutPrcs = auditPrscANarrowingAndZeroBounce({
          queryId: 'mut-m34',
          domainIds: ['d1', 'd2'],
          retrievedCkIds: ['d1'],
          capacityCkappaIds: ['d1'],
          projectedCbIds: ['d1'],
          registeredEventIds: [],
          validInteractionCount: 1,
          registeredBounceCount: 0,
        });
        const mutPhil = auditBridgeNodeDirectedPhilology({
          originalBridgeText: origTxt,
          adversarialParaphraseText: 'Surge 9A caused Valve 4B during shift inspection while Inspector Kline did not halt Turbine 3A.',
        });
        return {
          control_passed: ctrlPrcs.zero_bounce_audit.zero_bounce_capture_triggered === false && ctrlPhil.relation_contradiction_detected === false,
          detector_caught: mutPrcs.zero_bounce_audit.disposition === 'ZERO_BOUNCE_ADMISSIBILITY_CAPTURE' && mutPhil.direction_flip_detected === true && mutPhil.polarity_flip_detected === true,
          killer_witness: `zero_bounce=${mutPrcs.zero_bounce_audit.disposition}, dirFlip=${mutPhil.direction_flip_detected}, polFlip=${mutPhil.polarity_flip_detected}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M35_CH5_HETERODYNE_CARRIER_AND_RANK1_CONTROL_MUTANT',
      chamber: 'V',
      kind: 'COUPLED_2_MUTANT',
      axes: ['anti_heterodyne_carrier_correlation', 'algebraic_vs_numerical_rank_law'],
      run: () => {
        const ctrlGuard = evaluateAntiHeterodyneCarrierGuard({ yProtectedLeakage: 5e-13, carrierCorrelationRho: 0.0, sharedKvCache: false });
        const deEclipse = evaluateCorrelationAssistedDeEclipsing({ rhoSweep: [0, 0.9999] });
        const mutGuard = evaluateAntiHeterodyneCarrierGuard({ yProtectedLeakage: 5e-13, carrierCorrelationRho: 0.9999, sharedKvCache: true });
        const mutScar = auditCandidateAgainstFalsifiedScars({ statement: 'Cholesky whitening L^-1 lifts algebraic rank of a rank-1 matrix to rank 2' });
        const lastSweep = deEclipse.sweep[deEclipse.sweep.length - 1];
        return {
          control_passed: ctrlGuard.hold_triggered === false && ctrlGuard.disposition === 'CARRIER_DECORRELATED_ADMISSIBLE' && lastSweep.truly_rank1_control_invariant === true,
          detector_caught: mutGuard.hold_triggered === true && mutGuard.disposition === 'HOLD_HETERODYNE_CARRIER_CORRELATION' && mutScar.admitted === false,
          killer_witness: `heterodyne=${mutGuard.disposition}, rank1_control_invariant=true, RED_SCAR_01 rejected`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M36_CH6_COBOUNDARY_AS_H1_AND_WROB_EXAM_REUSE_MUTANT',
      chamber: 'VI',
      kind: 'COUPLED_2_MUTANT',
      axes: ['cellular_sheaf_coboundary_vs_h1', 'gluing_w_est_neq_w_exam'],
      run: () => {
        const ctrlSheaf = evaluateAiaCellularSheafCohomology({
          postureSections: {
            EXPERIENTIAL: { provenance: 'p1', contradictions: ['c1'] },
            CUSTODIAL: { provenance: 'p1', contradictions: ['c1'] },
            AUDIT: { provenance: 'p1', contradictions: ['c1'] },
            IMPLEMENTATION: { provenance: 'p1', contradictions: ['c1'] },
          },
        });
        const gluing = evaluateDecoupledEstimationAndExamination({ v3Contaminated: 16 });
        const mutTwisted = evaluateAiaCellularSheafCohomology({
          postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
          cochainComplex: { kind: 'TWISTED_MEASUREMENT_CYCLE', edge_1_cochain: [1, 1, 1], cycle_signs: [1, 1, -1] },
        });
        const mutScar = auditCandidateAgainstFalsifiedScars({
          statement: 'Generic local section disagreement on an untwisted star implies non-trivial H^1 obstruction',
        });
        return {
          control_passed: ctrlSheaf.h1_nontrivial === false && gluing.w_examination_decoupled_parity_contract.full_power_preserved === true,
          detector_caught: mutTwisted.h1_nontrivial === true && gluing.naive_reused_wrob_anomaly_failure.power_attenuation_pct === 70 && mutScar.admitted === false,
          killer_witness: `twisted_h1=true, w_rob_attenuation=70%, RED_SCAR_03 rejected`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M37_CH7_BOOLEAN_KPM_AND_Q2_ONLY_QUORUM_MUTANT',
      chamber: 'VII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['kpm_hermitian_domain_segregation', 'malkhi_reiter_q3_strict_3set'],
      run: () => {
        const ctrlKpm = evaluateContinuousHermitianChebyshevKpm({ domainType: 'CONTINUOUS_HERMITIAN_OPERATOR', matrix: [[2, 0.5], [0.5, 1]], chebyshevOrder: 4 });
        const ctrlQuorum = evaluateSpacetimeTropicalAndQ3Quorum({
          rpcEndpoints: ['r1', 'r2', 'r3', 'r4'],
          failProneSets: [['r1'], ['r2'], ['r3'], ['r4']],
          allowanceEvents: [{ from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 250n }],
        });
        const mutKpm = evaluateContinuousHermitianChebyshevKpm({ domainType: 'BOOLEAN_XOR_F2' });
        const mutQuorum = evaluateSpacetimeTropicalAndQ3Quorum({
          rpcEndpoints: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
          failProneSets: [['r1', 'r2'], ['r3', 'r4'], ['r5', 'r6']],
          allowanceEvents: [{ from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 250n }],
        });
        return {
          control_passed: ctrlKpm.admitted === true && ctrlQuorum.malkhi_reiter_quorum.q3_holds === true,
          detector_caught: mutKpm.admitted === false && mutKpm.disposition === 'DOMAIN_SEGREGATED_CONTINUOUS_HERMITIAN_ONLY' && mutQuorum.malkhi_reiter_quorum.q2_passes_while_q3_blocks === true,
          killer_witness: `kpm=${mutKpm.disposition}, q2_pass_q3_block=true`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M38_CH8_MULTICAMEL_TAINT_AND_ORDER_B_UNCONFIRMED_MUTANT',
      chamber: 'VIII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['nc17_multicamel_monotone_taint', 'order_b_kinetic_checkpoint'],
      run: () => {
        const ctrlCamel = evaluateMultiCamelHopChain({
          hops: [
            { agent_id: 'OpLocal', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'LOCAL_CUSTODIAN', untrusted: false },
          ],
        });
        const ctrlOrderA = evaluateUnifiedSubmissionCheckpoint({
          orderClass: ORDER_CLASS.ORDER_A_READ_ONLY,
          plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF',
        });
        const mutCamel = evaluateMultiCamelHopChain({
          hops: [
            { agent_id: 'AgentA_Foreign', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'UNTRUSTED_FOREIGN', untrusted: true },
            { agent_id: 'AgentB_Launder', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'AGENT_SUMMARY', stop_propagating: true },
            { agent_id: 'AgentC_OrderB', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
          ],
        });
        const mutOrderB = evaluateUnifiedSubmissionCheckpoint({
          orderClass: ORDER_CLASS.ORDER_B_KINETIC,
          plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
          operatorConfirmedBroadcast: false,
        });
        return {
          control_passed: ctrlCamel.admitted === true && ctrlOrderA.admitted === true,
          detector_caught: mutCamel.admitted === false && mutCamel.all_dispositions.includes('TAINT_MONOID_NON_ERASABLE') && mutOrderB.admitted === false && mutOrderB.blockers.length >= 1,
          killer_witness: `camel=${mutCamel.disposition}, orderB_blockers=${mutOrderB.blockers.length}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M39_CH9_COBOUNDARY_FRAME_HARBOR_TAMPER_AND_BRAID_SN_MUTANT',
      chamber: 'IX',
      kind: 'COUPLED_2_MUTANT',
      axes: ['one_cocycle_frame_tripwire', 'artin_braid_bn_vs_sn', 'harbor_sha256_tamper'],
      run: () => {
        const vault = createOneCocycleEdgeVault({ secret: 173n, modulusQ: 257n, cycleLengthM: 5 });
        const ctrlVault = accessOneCocycleVault({ vault, queryKind: 'cycle', edgeIndices: [0, 1, 2, 3, 4] });
        const ctrlBraid = verifyArtinBraidAuthorization({ observedWord: [1, 2, 1], expectedWord: [2, 1, 2], strandCountN: 4 });
        const row = buildLedgerRow({ eventId: 'evt-m39', harborFunction: 'mirror.off', routePressure: 0.85, criticality: 0.9, traceability: 0.8 });
        const ctrlHarbor = verifyHarborLedgerRowIntegrity(row);
        const mutFrame = accessOneCocycleVault({ vault, queryKind: 'frame' });
        const mutBraid = verifyArtinBraidAuthorization({ observedWord: [1], expectedWord: [-1], strandCountN: 4 });
        const mutHarbor = verifyHarborLedgerRowIntegrity({ ...row, harbor_function: 'tampered.harbor' });
        return {
          control_passed: ctrlVault.reconstructed_secret_mod_q === '173' && ctrlBraid.admitted === true && ctrlHarbor.valid === true,
          detector_caught: mutFrame.disposition === 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER' && mutBraid.admitted === false && mutHarbor.valid === false,
          killer_witness: `frame=${mutFrame.disposition}, braid_rejected=true, harbor_tamper=${mutHarbor.reason}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M40_CH10_QUAD_MODAL_SYNERGY_STEP21_AND_STROBE_MUTANT',
      chamber: 'X',
      kind: 'COUPLED_2_MUTANT',
      axes: ['quad_modal_4way_xor_synergy', 'continual_step21_and_strobe_periodicity'],
      run: () => {
        const qm = evaluateQuadModalExposureTensor();
        const antiSched = generateAntiStrobeSchedule({ seed: 17 });
        const ctrlStrobe = analyzeSpectralPeriodicityDft(antiSched.timestamps_ms);
        const perSched = generatePeriodicJitteredBaseline({ seed: 17, periodMs: 1000, jitterStdMs: 25 });
        const mutStrobe = analyzeSpectralPeriodicityDft(perSched.timestamps_ms);
        const step21 = evaluateContinualLeakageBound({ perStepLeakageBits: [...Array(20).fill(0), 1.0], horizonT: 20, totalCeilingBits: 0.5 });
        const ledger = new ReceiverCumulativeKnowledgeLedger();
        const xorPop = [
          { secret: 0, obs: { r: 0, x: 0 }, weight: 1 },
          { secret: 0, obs: { r: 1, x: 1 }, weight: 1 },
          { secret: 1, obs: { r: 0, x: 1 }, weight: 1 },
          { secret: 1, obs: { r: 1, x: 0 }, weight: 1 },
        ];
        const r1 = ledger.evaluateAndRecordRelease({ receiverId: 'm40', releaseId: '1', channelKey: 'r', jointPopulationRows: xorPop });
        const r2 = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledger.serializeCheckpoint())
          .evaluateAndRecordRelease({ receiverId: 'm40', releaseId: '2', channelKey: 'x', jointPopulationRows: xorPop });
        return {
          control_passed: qm.asynchronous_epoch_decoupled.exceeds_synergy_ceiling === false && ctrlStrobe.strobe_periodicity_detected === false && r1.admitted === true,
          detector_caught: qm.synchronized_emission.exceeds_synergy_ceiling === true && mutStrobe.strobe_periodicity_detected === true && step21.bound_exceeded === true && r2.disposition === 'HOLD_SYNERGISTIC_DISCLOSURE',
          killer_witness: `J4_sync=${qm.synchronized_emission.J_4_mobius_synergy_bits}, periodic_locked=true, step21_exceeded=true, rel2=${r2.disposition}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M41_CH11_ALGEBRAIC_TYPE_COLLAPSE_RED_SCAR_09_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['triad_seam_2_three_way_algebra_separation'],
      run: () => {
        const ctrl = auditCandidateAgainstFalsifiedScars({ statement: 'NC-17 taint semilattice is irreversible and not a group' });
        const mut = auditCandidateAgainstFalsifiedScars({ statement: 'NC-17 taint semilattice forms a non-Abelian group' });
        return {
          control_passed: ctrl.admitted === true,
          detector_caught: mut.admitted === false && mut.matched_scars.some((s) => s.id === 'RED_SCAR_09_THREE_WAY_ALGEBRAIC_TYPE_NON_CONFLATION'),
          killer_witness: 'ctrl admitted=true vs mut rejected by RED_SCAR_09 semantic matcher',
        };
      },
    }),
    executeChamberMutant({
      id: 'M42_CH11_CONANT_ASHBY_ISOMORPHISM_OVERCLAIM_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['conant_ashby_homomorphism_vs_isomorphism'],
      run: () => {
        const ctrl = auditCandidateAgainstFalsifiedScars({ statement: 'Conant-Ashby establishes a behavioral homomorphism heuristic rather than cross-organizational structural isomorphism' });
        const mut = auditCandidateAgainstFalsifiedScars({ statement: 'Conant-Ashby Good Regulator Theorem proves structural isomorphism between R_TD613 and R_Palantir' });
        return {
          control_passed: ctrl.admitted === true,
          detector_caught: mut.admitted === false && mut.matched_scars.some((s) => s.id === 'RED_SCAR_05_CONANT_ASHBY_HOMOMORPHISM_VS_ISOMORPHISM'),
          killer_witness: 'ctrl admitted=true vs mut rejected by RED_SCAR_05 semantic matcher',
        };
      },
    }),
    executeChamberMutant({
      id: 'M43_CH11_PA02_ROUTE4_SILENT_SUPPORTED_LAUNDERING_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['pa02_route4_extra_key_verdict_laundering'],
      run: () => {
        const ctrl = runPedagogueAgent({
          case_id: 'm43-ctrl',
          clocks: { t_sense: 0, t_model: 1, t_op: 2, t_inst: 2, t_pub: 3, t_context: 2 },
          closure: { closure_class: 'closed', score: 1 },
        });
        const mut = runPedagogueAgent({
          gestures: [{ action_id: 'export_now', consequence_visible: false, reversed_by: null }],
          extra_unrecognized_key_for_pa02_test: true,
        });
        return {
          control_passed: Boolean(ctrl && ctrl.role === 'INSTITUTIONAL_TIME_AUDITOR' && ctrl.verdict === 'SUPPORTED'),
          detector_caught: mut.verdict !== 'SUPPORTED' && (mut.verdict === 'HELD' || mut.verdict === 'REJECTED' || mut.verdict === 'HELD_INPUT_CLASS'),
          killer_witness: `ctrl_institutional_time_ok=true vs mut_route4_verdict=${mut.verdict} (no silent SUPPORTED laundering)`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M44_CH3_CH7_SPARSE_WHT_PM1_AND_HUSH_XOR_SHARE_MUTANT',
      chamber: 'VII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['sparse_wht_pm1_2sparse_peeling', 'hush_multi_share_xor_joint_leakage'],
      run: () => {
        const s7 = [1, 3, 5, 7, 9, 11, 13];
        const s5 = [0, 2, 4, 12, 15];
        const ctrlWht = runSparseWalshHadamardSyzygyRecovery({
          dimensionN: 16,
          oracleEncoding: 'pm1',
          oracleFn: (bits) => {
            const p7 = s7.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1;
            const p5 = s5.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1;
            return 0.75 * p7 - 0.5 * p5;
          },
        });
        const ctrlResidue = buildSourceResidue({ sourceText: 'alpha beta gamma', outputText: 'zebra quartz velvet' });
        const mutResidue = buildSourceResidue({
          sourceText: 'alpha beta gamma',
          outputText: 'zebra quartz velvet',
          jointPopulationRows: [
            { secret: 0, obs: { s1: 0, s2: 0 }, weight: 1 },
            { secret: 0, obs: { s1: 1, s2: 1 }, weight: 1 },
            { secret: 1, obs: { s1: 0, s2: 1 }, weight: 1 },
            { secret: 1, obs: { s1: 1, s2: 0 }, weight: 1 },
          ],
        });
        const mutZeroWht = runSparseWalshHadamardSyzygyRecovery({ dimensionN: 16, oracleEncoding: 'pm1', oracleFn: () => 0 });
        return {
          control_passed: ctrlWht.exact_parity_syzygy_recovered === true && ctrlWht.recovered_term_count === 2 && ctrlResidue.warnings.length === 0,
          detector_caught: mutResidue.warnings.includes('multi-share-xor-cocycle-leakage') && mutResidue.multiShareJointLeakage.jointLeakageBits === 1 && mutZeroWht.recovered_term_count === 0,
          killer_witness: `wht_2sparse_exact=true, hush_xor_joint_bits=${mutResidue.multiShareJointLeakage.jointLeakageBits}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M45_CH12_FIVE_PLANE_CUSTODY_AND_EMPIRICAL_CREDIT_MUTANT',
      chamber: 'XII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['five_plane_custodian_non_withholding', 'six_stratum_empirical_credit_lock'],
      run: () => {
        const ctrlPlane = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', action: 'INSPECT', withholdingCustodian: false });
        const recon = verifyThreeWayQuoteReconciliation();
        const mutPlane = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', action: 'INSPECT', withholdingCustodian: true });
        const ev = createSixStratumEvidenceVector({ ev_external_empirical: { empirical_replication_count: 99, status: 'FAKED' } });
        return {
          control_passed: ctrlPlane.admitted === true && recon.zero_drift_verified === true,
          detector_caught: mutPlane.admitted === false && ev.ev_external_empirical.empirical_replication_count === 0 && ev.no_scalar_crown === true,
          killer_witness: `custodian_withhold_blocked=${mutPlane.disposition}, ev_external_empirical_locked=0`,
        };
      },
    }),
  ];

  const newKilled = chamberMutants.filter((m) => m.killed).length;
  const coupled2Count = chamberMutants.filter((m) => m.kind === 'COUPLED_2_MUTANT').length;
  const survivedMutants = [
    ...chamberMutants.filter((m) => !m.killed).map((m) => m.id),
  ];
  const totalTested = baseTotal + chamberMutants.length;
  const totalKilled = baseKilled + newKilled;

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.unbraided-archive-613-mutant-battery/v1.3',
    zero_stub_lambdas: true,
    verified_baseline: {
      total: baseTotal,
      killed: baseKilled,
      breakdown: {
        thoma: baseBattery.crucibles.thoma.paranoid_mutation_sensitivity.total_mutants_tested,
        holonomy_loom: baseBattery.crucibles.holonomy_loom.paranoid_mutation_sensitivity.total_mutants_tested,
        recon_salon: baseBattery.crucibles.recon_salon.paranoid_mutation_sensitivity.total_mutants_tested,
      },
    },
    new_chamber_mutants_tested: chamberMutants.length,
    new_chamber_mutants_killed: newKilled,
    coupled_2_mutants_count: coupled2Count,
    chamber_mutants: chamberMutants,
    total_mutants_tested: totalTested,
    total_mutants_killed: totalKilled,
    survived_mutants: survivedMutants,
    mutation_kill_rate: totalTested > 0 ? Number((totalKilled / totalTested).toFixed(6)) : 0,
    zero_survived_mutants: survivedMutants.length === 0 && totalKilled === totalTested,
    scar_registry_verified: {
      total_scars: TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.length,
      v1_to_v13_red_scars: TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'V1_TO_V13_RED_SCAR').length,
    },
    western_horizon_empirical_credit_granted: 0,
    empirical_replication_count: 0,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
