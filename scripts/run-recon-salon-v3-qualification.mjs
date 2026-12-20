#!/usr/bin/env node
/**
 * TD613 Wild Field — Recon Salon V3 Qualification & Reproducibility Runner
 * Commission: TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1
 *
 * Exercises all 5 scientific planes, ReconIR substrate, C1-C5 cross-plane
 * compositions, negative-control falsifiers, P-044 register invariance, and
 * byte-identity verification of all 20 frozen V2.1 (9d88e3c4) files.
 *
 * Usage:
 *   node scripts/run-recon-salon-v3-qualification.mjs --seed 6132026 --format human
 *   node scripts/run-recon-salon-v3-qualification.mjs --seed 6132026 --format json
 *   node scripts/run-recon-salon-v3-qualification.mjs --seed 6132026 --write-receipt
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  RECON_SALON_V3_VERSION,
  RECON_IR_SCHEMA,
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
  auditThreeRegimeGLS,
  projectK1Exact,
  compareNormalizedResidualAgainstFloor,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
  analyzeFourCoordinateQuotient,
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
  analyzeLoschmidtUnlearningWake,
  auditLongitudinalPinch,
  evaluateHarborAndEscalationCoordinates,
  runStage5MultistateModel,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
  runIngressNoninterferenceSuite,
  runP044RegisterInvarianceAssay,
  runAllFivePlaneCompositions,
  PRACTICE_FIXTURES,
  sealPlayableChallenge,
  lockChallengerGuess,
  revealAndScoreRound,
  canonicalizeLabJson,
} from '../app/engine/recon-salon-v3/index.js';

const FROZEN_V21_COMMIT = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';
const FIXED_UTC = '2026-12-15T00:00:00.000Z';

function parseArgs(argv) {
  let seed = 6132026;
  let format = 'human';
  let writeReceipt = false;
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--seed' && argv[i + 1]) {
      seed = Number(argv[++i]);
    } else if (a === '--format' && argv[i + 1]) {
      format = argv[++i];
    } else if (a === '--write-receipt') {
      writeReceipt = true;
    }
  }
  return { seed, format, writeReceipt };
}

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function fileRecord(root, repoPath, classification, extra = {}) {
  const abs = path.join(root, repoPath);
  const buf = fs.readFileSync(abs);
  return {
    repo_path: repoPath,
    served_path: repoPath.startsWith('app/') ? `/${repoPath.slice(4)}` : null,
    classification,
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    ...extra,
  };
}

async function runQualification(seed) {
  const root = process.cwd();
  const provPath = path.join(root, 'app', 'wild-field', 'recon-salon', 'preview-provenance.json');
  const existingProv = JSON.parse(fs.readFileSync(provPath, 'utf8'));

  // 1. Verify all 20 frozen V2.1 (9d88e3c4) files remain byte-identical
  const isFrozenEntry = (e) => e.classification === 'FROZEN_SCIENTIFIC_APPARATUS'
    || e.classification === 'FROZEN_PARTICIPANT_MATERIAL';
  const frozenEntries = existingProv.files.filter(isFrozenEntry);
  const frozenChecks = frozenEntries.map((entry) => {
    const abs = path.join(root, entry.repo_path);
    const exists = fs.existsSync(abs);
    const actualSha = exists ? sha256File(abs) : null;
    const match = exists && actualSha === entry.sha256;
    if (!match) {
      throw new Error(`FROZEN_V21_INTEGRITY_VIOLATION: ${entry.repo_path}`);
    }
    return { repo_path: entry.repo_path, sha256: actualSha, bytes: entry.bytes, intact: true };
  });

  // 2. Plane 1 — Contaminatio, CLAIM-05 de-eclipse, Dual-Mode E-Opt vs c-Opt, 3-Regime GLS
  const p1Lineage = await analyzeContaminatioAndLineage(
    [
      { id: 'doc_z2', origin_lineage_id: 'LIN_A' },
      { id: 'doc_z2_dup', origin_lineage_id: 'LIN_A' },
      { id: 'doc_z3', origin_lineage_id: 'LIN_B' },
    ],
    [['doc_z2', 'doc_z3']],
    { executedAtUtc: FIXED_UTC },
  );
  const p1Whiten = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, 1e-13]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_A'],
    lineageIR: p1Lineage,
    candidates: [{ label: 'cand_Z3', probe: [0, 0], origin_lineage_id: 'LIN_B', crossCovVec: [0, 0.9999], varSelf: 1 }],
    executedAtUtc: FIXED_UTC,
  });
  const p1Probe = await selectDualModeProbes({
    baseOperator: [[10, 0, 0], [0, 2, 0], [0, 0, 1]],
    targetFunctionalC: [0, 1, 0],
    candidates: [
      { label: 'probe_e2', probe: [0, 0, 1] },
      { label: 'probe_2e1', probe: [0, 2, 0] },
    ],
    executedAtUtc: FIXED_UTC,
  });
  const p1Gls = await auditThreeRegimeGLS({
    A: [[1, 0], [0, 1]],
    SigmaTrue: [[1, 0.2], [0.2, 1]],
    SigmaAssumed: [[2, -0.5], [-0.5, 3]],
    y: [3.2, -1.4],
    candidatePool: [{ row: [1, 0], var: 1 }, { row: [0, 1], var: 1 }],
    ridgeLambda: 0,
    executedAtUtc: FIXED_UTC,
  });

  // 3. Plane 2 — q-normalized Pell metrics, 4-valued Mahler, path-join Mobius, 4-coord quotient
  const eEven = Array(16).fill(0); eEven[0] = 1; eEven[8] = 1;
  const eOdd = Array(16).fill(0); eOdd[4] = 1; eOdd[12] = 1;
  const targetAlpha = Array(16).fill(0); targetAlpha[4] = 1;
  const p2K1 = await projectK1Exact({
    basisCols: [eEven, eOdd],
    targetVec: targetAlpha,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc: FIXED_UTC,
  });
  const p2Floor = await compareNormalizedResidualAgainstFloor({
    residualIR: p2K1,
    floorNumerator: 1n,
    floorDenominator: 2n,
    executedAtUtc: FIXED_UTC,
  });
  const mahlerMatrix = await Promise.all([
    certifyMahlerFloorExact([1, 0, 0, 0, 0, 0, 1], { executedAtUtc: FIXED_UTC }),
    certifyMahlerFloorExact([1, -1, -1], { executedAtUtc: FIXED_UTC }),
    certifyMahlerFloorExact([1, 0, -1, 1, -1, 0, 1], { executedAtUtc: FIXED_UTC }),
    certifyMahlerFloorExact([1, 0, -2, -2, 1, 2, 1], { executedAtUtc: FIXED_UTC }),
    certifyMahlerFloorExact([1, 0, 0, 0, 0, 0, 0, -1, -1], { executedAtUtc: FIXED_UTC }),
  ]);
  const p2Mobius = await computeRelationalPathJoinMobius({
    channelEdges: [['A->B'], ['B->C'], ['C->D']],
    targetEdge: 'A->D',
    executedAtUtc: FIXED_UTC,
  });
  const p2Quotient = await analyzeFourCoordinateQuotient({
    states: ['x1', 'x2', 'x3', 'x4'],
    q1: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
    q2: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
    p1: { cA: 'w', cB: 'w' },
    p2: { s1: 'w', s2: 'w' },
    weightsMu: { x1: 0.25, x2: 0.25, x3: 0.25, x4: 0.25 },
    unfoldingCostsE: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
    nessRates: { kAB: 2, kBC: 2, kCA: 2, kBA: 0.5, kCB: 0.5, kAC: 0.5 },
    executedAtUtc: FIXED_UTC,
  });

  // 4. Plane 3 — Blind 4-role poset across unseen 5D + Total-M3 + inverted order + BCH
  const gt5D = createCounterworldGroundTruth({ regimeId: 'QUAL_5D', dim: 5, knownDim: 2, novelAxes: [2, 3, 4], m2Axes: [4], m4Kind: 'M4b_RADICAL' });
  const cl5D = await runBlindPosetClassifier({ opaqueOracle: sealOpaqueCounterworldOracle(gt5D), executedAtUtc: FIXED_UTC });
  const score5D = scoreBlindMechanismSet(cl5D, gt5D);

  const gtTot = createCounterworldGroundTruth({ regimeId: 'QUAL_TOT_M3', m3Axes: [2, 3], m4Kind: 'M4b_RADICAL' });
  const clTot = await runBlindPosetClassifier({ opaqueOracle: sealOpaqueCounterworldOracle(gtTot), executedAtUtc: FIXED_UTC });
  const scoreTot = scoreBlindMechanismSet(clTot, gtTot);

  const p3Bch = await analyzeLoschmidtUnlearningWake({ t: 0.05, executedAtUtc: FIXED_UTC });

  // 5. Plane 4 — Pinch, CR-6 Aperture preservation, CR-7 Stage-5 ODE/MC, U_{3,6}
  const p4Pinch = await auditLongitudinalPinch({
    states: ['x1', 'x2', 'x3', 'x4'],
    kFloor: 2,
    beta: 2.0,
    releases: [
      { surfaceId: 'G4', projectionMap: { x1: 'a', x2: 'a', x3: 'b', x4: 'b' }, observedToken: 'a', unfoldingCosts: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 } },
      { surfaceId: 'G5', projectionMap: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' }, observedToken: 's1' },
    ],
    executedAtUtc: FIXED_UTC,
  });
  const p4Harbor = await evaluateHarborAndEscalationCoordinates({
    deltaObs: 1, etaN: 0.12, sigma: 0.08, gamma: 0.35, chi: 0, beta: 1, rho: 0, executedAtUtc: FIXED_UTC,
  });
  const p4Stage5 = await runStage5MultistateModel({
    strategyId: 'DUAL_TRIGGER_U36',
    lamSkipS5: 0.12,
    preCommittedSAC: true,
    flipOnS3: true,
    dualTriggerCorroboration: true,
    nTrajectories: 1500,
    seed,
    executedAtUtc: FIXED_UTC,
  });
  const cell = compileThresholdCell(173, { scheme: 'U36_F257', maskR1: 29, maskR2: 101 });
  const oneErr = cell.shares.slice(); oneErr[2] = (oneErr[2] + 77) % 257;
  const twoErr = oneErr.slice(); twoErr[5] = (twoErr[5] + 41) % 257;
  const p4Dec1 = await decodeThresholdCell({ scheme: 'U36_F257', shares: oneErr, executedAtUtc: FIXED_UTC });
  const p4Dec2 = await decodeThresholdCell({ scheme: 'U36_F257', shares: twoErr, executedAtUtc: FIXED_UTC });
  const p4Break = await demonstrateThreeErrorCeilingBreak();

  // 6. Plane 5 + C1-C5 Cross-Plane Compositions
  const compositions = await runAllFivePlaneCompositions({ executedAtUtc: FIXED_UTC });
  const p5Ingress = await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 200, executedAtUtc: FIXED_UTC });
  const p5P044 = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ presentationRegister, relationalAmbiance }) => {
      void presentationRegister;
      return {
        kernelOutput: { c1: compositions.c1.composition.digests.canonical_scientific_sha256, mode: relationalAmbiance.channel_access },
        authorityDecision: { automatic_grant: false, human_closure_required: true, empirical_credit: 'R0_UNEARNED' },
      };
    },
    executedAtUtc: FIXED_UTC,
  });

  // 6b. Playable Operahouse Front-Stage Round Sanity Check (Practice fixture)
  const fx = PRACTICE_FIXTURES[0];
  const sealedPractice = await sealPlayableChallenge({
    hostAlias: 'Practice_Qual_Host',
    hostPlatform: 'ChatGPT',
    modeId: fx.modeId,
    roundTitle: fx.roundTitle,
    secretText: fx.secretText,
    keyFacts: fx.keyFacts,
    maskedClue: fx.maskedClue,
    isPractice: true,
    clock: () => FIXED_UTC,
  });
  const practiceGuess = await lockChallengerGuess({
    challengeInput: sealedPractice.challengeCode,
    challengerAlias: 'Practice_Qual_Challenger',
    challengerPlatform: 'ChatGPT',
    guessText: fx.sampleGuesses[0].guessText,
    abstentionsText: fx.sampleGuesses[0].abstentionsText,
    clock: () => FIXED_UTC,
  });
  const practiceReveal = await revealAndScoreRound({
    challengeInput: sealedPractice.challengeCode,
    hostUnlockInput: sealedPractice.hostUnlockCode,
    guessInputs: [practiceGuess.guessCode],
    judgeAlias: 'Practice_Qual_Host',
    clock: () => FIXED_UTC,
  });
  if (practiceReveal.archivedPacket.state !== 'ARCHIVED' || !practiceReveal.verification.valid) {
    throw new Error('PLAYABLE_ROUND_SANITY_FAILED');
  }

  // 7. V3 Tracked Artifacts Manifest
  const v3EnginePaths = [
    'app/engine/recon-salon-v3/bell-archive/forensics.js',
    'app/engine/recon-salon-v3/bell-archive/bridge.js',
    'app/engine/recon-salon-v3/bell-archive/contract.js',
    'app/engine/recon-salon-v3/bell-archive/epoch.js',
    'app/engine/recon-salon-v3/bell-archive/foundry.js',
    'app/engine/recon-salon-v3/bell-archive/table.js',
    'app/engine/recon-salon-v3/bell-archive/voyage.js',
    'app/engine/recon-salon-v3/observatory/aperture-dual-recon.js',
    'app/engine/recon-salon-v3/observatory/carbon-upgrades.js',
    'app/engine/recon-salon-v3/observatory/symbiotic-packets.js',
    'app/engine/recon-salon-v3/observatory/custody-exit.js',
    'app/engine/recon-salon-v3/observatory/archive-identity.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/bip39-english-wordlist.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/composition-lab.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/contract-lab.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/counterworld-foundry.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/epistemic-apprenticeship.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/estate-crosswalk.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/evidence-graph.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/experiments.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/finite-descent.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/holonomic-return.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/index.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/local-approval-chain.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/local-clue-workbench.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/visual-geometry.js',
    'app/engine/recon-salon-v3/house-of-many-addresses/wallet-catalogue.js',
    'app/engine/recon-salon-v3/recon-ir.js',
    'app/engine/recon-salon-v3/plane1-acquisition.js',
    'app/engine/recon-salon-v3/plane2-exact-algebra.js',
    'app/engine/recon-salon-v3/plane3-blind-tomography.js',
    'app/engine/recon-salon-v3/plane4-custody-cells.js',
    'app/engine/recon-salon-v3/plane5-exchange-p044.js',
    'app/engine/recon-salon-v3/compositions.js',
    'app/engine/recon-salon-v3/salon-round-engine.js',
    'app/engine/recon-salon-v3/index.js',
    'app/engine/recon-salon-v3/bell-archive/arena.js',
    'app/engine/recon-salon-v3/bell-archive/duet.js',
    'app/engine/recon-salon-v3/bell-archive/fusion.js',
    'app/engine/recon-salon-v3/bell-archive/history.js',
    'app/engine/recon-salon-v3/bell-archive/resilience.js',
    'app/engine/recon-salon-v3/bell-archive/transmission.js',
    'app/engine/recon-salon-v3/bell-archive/archive.js',
    'app/engine/recon-salon-v3/bell-archive/exchange.js',
    'app/engine/recon-salon-v3/bell-archive/field.js',
    'app/engine/recon-salon-v3/bell-archive/inverse.js',
    'app/engine/recon-salon-v3/bell-archive/tide.js',
  ];
  const v3PresentationPaths = [
    'app/wild-field/recon-salon/bell-archive/atlas.js',
    'app/wild-field/recon-salon/bell-archive/expedition.js',
    'app/wild-field/recon-salon/bell-archive/station.js',
    'app/wild-field/recon-salon/observatory-field.js',
    'app/wild-field/recon-salon/observatory-concepts.js',
    'app/wild-field/recon-salon/house-of-many-addresses-rooms.js',
    'app/wild-field/recon-salon/observatory.css',
    'app/wild-field/recon-salon/observatory-app.js',
    'app/wild-field/recon-salon/index.html',
    'app/wild-field/recon-salon/styles.css',
    'app/wild-field/recon-salon/recon-salon-presentation.js',
    'app/wild-field/recon-salon/salon-play-arena.js',
    'app/wild-field/recon-salon/midnight-line.js',
    'app/wild-field/recon-salon/midnight-art.js',
    'app/wild-field/recon-salon/midnight-line.css',
    'app/wild-field/recon-salon/bell-archive/strings.js',
    'app/wild-field/recon-salon/bell-archive/chart.js',
    'app/wild-field/recon-salon/bell-archive/field.css',
    'app/wild-field/recon-salon/bell-archive/index.html',
    'app/wild-field/recon-salon/bell-archive/salon.js',
    'app/wild-field/recon-salon/salon-v3-instruments.js',
    'app/wild-field/recon-salon/live-operator-workbench.js',
    'app/wild-field/recon-salon/standalone/buffer-shim.js',
    'app/wild-field/recon-salon/standalone/node-crypto-shim.js',
    'app/wild-field/recon-salon/standalone/standalone-engine.js',
  ];

  const receipt = {
    schema: 'td613.wild-field.recon-salon-v3.qualification-receipt/v1',
    commission: 'TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1',
    apparatus_version: RECON_SALON_V3_VERSION,
    recon_ir_schema: RECON_IR_SCHEMA,
    frozen_v21_baseline_commit: FROZEN_V21_COMMIT,
    seed,
    executed_at_utc: FIXED_UTC,
    preserved_firebreaks: {
      hosted_frontier: 'HELD_PENDING_HUMAN_AUTHORIZATION',
      western_horizon_1002: 'AT_REST_GOLDEN_EGG_UNEARNED',
      canonical_aperture_replay_stability: 'HELD_NOT_YET_WITNESSED',
      external_blind_qualification: 'R0_UNEARNED',
      human_p044_observer_effects: 'HELD',
      issue_405_deployment: 'CLOSED_AT_REST',
    },
    preserved_historical_witnesses: {
      neon_pre_comparative_checkpoint_sha256: '15611de13b17a1f1666201500ba6c150f854e8580f3721e5770a3e636dbfb842',
      carbon_v3_theorems_witness: {
        location: 'C:\\tawmi\\clean-room\\verify_v3_wild_field_theorems.mjs',
        sha256: 'bc565a6e97b001b59c31f9ba525c13bffe4a7bc537b9f00b076f7b576ea991dc',
        bytes: 12514,
      },
      carbon_v4_restitution_witness: {
        location: 'C:\\tawmi\\clean-room\\run_v4_restitution_and_m1_m4_mixture_assay.mjs',
        sha256: 'ba40e3f107aa3eb861f0909bc99d19ef259364f4d43b084c49bc35906123a511',
        bytes: 39194,
      },
    },
    frozen_v21_verification: {
      verified_count: frozenChecks.length,
      all_byte_identical: frozenChecks.every((c) => c.intact),
    },
    plane_summaries: {
      plane1_acquisition: {
        lineage_n_eff: p1Lineage.payload.n_eff,
        claim05_amplification: p1Whiten.payload.candidates[0].amplification_factor,
        claim05_atlas02_verdict: p1Whiten.payload.candidates[0].atlas02_verdict,
        obj01_dual_mode_divergence: p1Probe.payload.global_vs_copt_divergence,
        gls_square_estimator_delta: p1Gls.payload.estimator_only_l2_delta,
      },
      plane2_exact_algebra: {
        pell_matches_canonical_T2: p2K1.payload.rational_projection_closure.matches_canonical_T2_identically,
        q_normalized_floor_admissible: p2Floor.admissibility === 'ADMISSIBLE_WITHIN_CEILING',
        mahler_verdicts: mahlerMatrix.map((m) => m.payload.verdict),
        path_join_mobius: p2Mobius.payload.relational_mobius_exact,
        quotient_ness_scope: p2Quotient.payload.acquisition_and_unfolding_cost.ness_finite_countermodel.scope_status,
      },
      plane3_blind_tomography: {
        unseen_5d_strict_pass: score5D.passed_strict_mechanism_set_and_abstention,
        total_m3_honest_abstention_pass: scoreTot.passed_strict_mechanism_set_and_abstention,
        plane3_synthetic_latch_scope_preserved:
          cl5D.payload.oracle_synthetic_scope?.forked_kv_mechanism
            === 'MODELED_SYNTHETIC_ORDER_DEPENDENT_LATCH_NOT_LIVE_LLM_KV_CACHE'
          && cl5D.payload.oracle_synthetic_scope?.grants_physical_llm_inference_credit === false,
        bch_loschmidt_plus_err: p3Bch.payload.interferometric_loschmidt_plus_err_O_t3,
      },
      plane4_custody_cells: {
        pinch_detected: p4Pinch.admissibility === 'FALSIFIED_HOLD',
        chi0_deadzone_preserved: p4Harbor.payload.historical_aperture_emergency_predicate.chi0_deadzone_observed,
        canonical_aperture_mutated: p4Harbor.payload.historical_aperture_emergency_predicate.canonical_aperture_mutated,
        stage5_ode_mc_max_diff: p4Stage5.payload.ode_vs_mc_max_diff,
        u36_1err_node: p4Dec1.payload.identified_corrupted_node,
        u36_2err_status: p4Dec2.payload.status,
        u36_3plus_ceiling_break: p4Break.proves_general_multi_error_immunity_false,
      },
      plane5_exchange_p044: {
        ingress_hardened_mi_bits: p5Ingress.math_scalars.hardened_cumulative_mi_bits.value,
        ingress_scope: p5Ingress.payload.security_scope_disclaimer,
        p044_kernel_invariant: p5P044.payload.kernel_invariant,
        p044_authority_invariant: p5P044.payload.authority_invariant,
        p044_mutations_caught:
          p5P044.payload.deliberate_mutation_rejection.kernel_mutation_caught
          && p5P044.payload.deliberate_mutation_rejection.authority_mutation_caught,
        all_five_compositions_valid: compositions.all_compositions_valid,
        all_bundles_recursively_qualified: compositions.all_bundles_recursively_qualified,
        c1_mobius_lift_0_to_4:
          compositions.c1.composition.payload.mobius_before === '0'
          && compositions.c1.composition.payload.mobius_after === '4',
        c1_k1_residual_reduced: compositions.c1.composition.payload.k1_residual_strictly_reduced,
        composition_modes: compositions.composition_modes,
        all_negative_controls_triggered: compositions.all_negative_controls_triggered,
      },
    },
  };

  const manifest = {
    schema: 'td613.wild-field.recon-salon-v3.provenance-manifest/v1',
    apparatus_version: RECON_SALON_V3_VERSION,
    frozen_v21_commit: FROZEN_V21_COMMIT,
    frozen_v21_files_verified: frozenChecks,
    v3_engine_files: v3EnginePaths.map((p) => fileRecord(root, p, 'RECON_SALON_V3_ENGINE')),
    v3_presentation_files: v3PresentationPaths.map((p) => fileRecord(root, p, 'PRESENTATION_OVERLAY_ONLY')),
    v3_tooling_files: [
      fileRecord(root, 'scripts/run-recon-salon-v3-qualification.mjs', 'RECON_SALON_V3_QUALIFICATION_SCRIPT'),
      ...(fs.existsSync(path.join(root, 'scripts/build-recon-salon-v3-capsule-zip.mjs'))
        ? [fileRecord(root, 'scripts/build-recon-salon-v3-capsule-zip.mjs', 'RECON_SALON_V3_CAPSULE_BUILDER')]
        : []),
      ...(fs.existsSync(path.join(root, 'scripts/build-recon-salon-offline.mjs'))
        ? [fileRecord(root, 'scripts/build-recon-salon-offline.mjs', 'RECON_SALON_OFFLINE_BUILDER')]
        : []),
      ...(fs.existsSync(path.join(root, 'scripts/run-house-of-many-addresses-qualification.mjs'))
        ? [fileRecord(root, 'scripts/run-house-of-many-addresses-qualification.mjs', 'HOUSE_OF_MANY_ADDRESSES_QUALIFICATION_SCRIPT')]
        : []),
    ],
  };

  return { receipt, manifest, existingProv };
}

function updatePreviewProvenance(existingProv, manifest) {
  const root = process.cwd();
  const updatedMap = new Map(
    manifest.v3_presentation_files.map((r) => [r.repo_path, { ...r, presentation_version: 'recon-salon-observatory/v3.4' }]),
  );
  const v3EngineMap = new Map(
    manifest.v3_engine_files.map((r) => [r.repo_path, { ...r, apparatus_version: RECON_SALON_V3_VERSION }]),
  );

  const nextFiles = [];
  const seen = new Set();
  const isFrozenEntry = (e) => e.classification === 'FROZEN_SCIENTIFIC_APPARATUS'
    || e.classification === 'FROZEN_PARTICIPANT_MATERIAL';
  for (const entry of existingProv.files) {
    seen.add(entry.repo_path);
    if (isFrozenEntry(entry)) {
      nextFiles.push(entry);
    } else if (v3EngineMap.has(entry.repo_path)) {
      nextFiles.push(v3EngineMap.get(entry.repo_path));
    } else if (updatedMap.has(entry.repo_path)) {
      nextFiles.push(updatedMap.get(entry.repo_path));
    } else {
      const abs = path.join(root, entry.repo_path);
      const buf = fs.readFileSync(abs);
      const cleanEntry = { ...entry };
      if (cleanEntry.status === 'working-tree-unmerged' || cleanEntry.source_status === 'working-tree-unmerged' || cleanEntry.source_commit === 'working-tree-unmerged') {
        delete cleanEntry.status;
        if (cleanEntry.source_commit === 'working-tree-unmerged') delete cleanEntry.source_commit;
        cleanEntry.source_status = 'COMMITTED_WORKSPACE';
      }
      if (cleanEntry.classification === 'V3_ENGINE_MODULE') {
        cleanEntry.classification = 'RECON_SALON_V3_ENGINE';
      } else if (cleanEntry.classification === 'PRESENTATION_ONLY_UNMERGED_LAYER') {
        cleanEntry.classification = 'PRESENTATION_OVERLAY_ONLY';
      }
      nextFiles.push({
        ...cleanEntry,
        bytes: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      });
    }
  }
  for (const [rp, rec] of [...v3EngineMap.entries(), ...updatedMap.entries()]) {
    if (!seen.has(rp)) {
      nextFiles.push(rec);
      seen.add(rp);
    }
  }

  const frozenCount = nextFiles.filter(isFrozenEntry).length;
  const v3EngineCount = nextFiles.filter((f) => f.classification === 'RECON_SALON_V3_ENGINE').length;
  const presCount = nextFiles.filter((f) => f.classification === 'PRESENTATION_OVERLAY_ONLY').length;

  return {
    ...existingProv,
    apparatus_version: RECON_SALON_V3_VERSION,
    presentation_layer_version: 'recon-salon-observatory/v3.4',
    counts: {
      frozen_files: frozenCount,
      v3_engine_files: v3EngineCount,
      presentation_files: presCount,
      total_tracked_files: nextFiles.length,
    },
    files: nextFiles,
  };
}

const args = parseArgs(process.argv);
const { receipt, manifest, existingProv } = await runQualification(args.seed);

const allOk = receipt.frozen_v21_verification.all_byte_identical
  && receipt.plane_summaries.plane1_acquisition.obj01_dual_mode_divergence
  && receipt.plane_summaries.plane2_exact_algebra.pell_matches_canonical_T2
  && receipt.plane_summaries.plane3_blind_tomography.unseen_5d_strict_pass
  && receipt.plane_summaries.plane3_blind_tomography.total_m3_honest_abstention_pass
  && receipt.plane_summaries.plane3_blind_tomography.plane3_synthetic_latch_scope_preserved
  && !receipt.plane_summaries.plane4_custody_cells.canonical_aperture_mutated
  && receipt.plane_summaries.plane4_custody_cells.u36_3plus_ceiling_break
  && receipt.plane_summaries.plane5_exchange_p044.all_five_compositions_valid
  && receipt.plane_summaries.plane5_exchange_p044.all_bundles_recursively_qualified
  && receipt.plane_summaries.plane5_exchange_p044.c1_mobius_lift_0_to_4
  && receipt.plane_summaries.plane5_exchange_p044.c1_k1_residual_reduced
  && receipt.plane_summaries.plane5_exchange_p044.all_negative_controls_triggered;

if (!allOk) {
  console.error('RECON_SALON_V3_QUALIFICATION_FAILED', JSON.stringify(receipt, null, 2));
  process.exit(1);
}

if (args.writeReceipt) {
  const docsV3Dir = path.join(process.cwd(), 'docs', 'research', 'wild-field', 'recon-salon-v3');
  fs.mkdirSync(docsV3Dir, { recursive: true });
  fs.writeFileSync(path.join(docsV3Dir, 'QUALIFICATION_RECEIPT_V3.json'), `${canonicalizeLabJson(receipt)}\n`, 'utf8');
  fs.writeFileSync(path.join(docsV3Dir, 'PROVENANCE_MANIFEST_V3.json'), `${canonicalizeLabJson(manifest)}\n`, 'utf8');
  const updatedProv = updatePreviewProvenance(existingProv, manifest);
  fs.writeFileSync(
    path.join(process.cwd(), 'app', 'wild-field', 'recon-salon', 'preview-provenance.json'),
    `${JSON.stringify(updatedProv, null, 2)}\n`,
    'utf8',
  );
}

if (args.format === 'json') {
  console.log(JSON.stringify(receipt, null, 2));
} else {
  console.log(`Recon Salon V3 Qualification PASSED (seed=${args.seed})`);
  console.log(`  Frozen V2.1 (9d88e3c4): ${receipt.frozen_v21_verification.verified_count}/20 byte-identical`);
  console.log(`  Plane 1: CLAIM-05 ${receipt.plane_summaries.plane1_acquisition.claim05_amplification}x, OBJ-01 divergence=${receipt.plane_summaries.plane1_acquisition.obj01_dual_mode_divergence}`);
  console.log(`  Plane 2: K1 Pell matches T2=${receipt.plane_summaries.plane2_exact_algebra.pell_matches_canonical_T2}, Mobius=+${receipt.plane_summaries.plane2_exact_algebra.path_join_mobius}`);
  console.log(`  Plane 3: 5D pass=${receipt.plane_summaries.plane3_blind_tomography.unseen_5d_strict_pass}, Total-M3 abstention=${receipt.plane_summaries.plane3_blind_tomography.total_m3_honest_abstention_pass}`);
  console.log(`  Plane 4: Pinch=${receipt.plane_summaries.plane4_custody_cells.pinch_detected}, chi=0 preserved=${receipt.plane_summaries.plane4_custody_cells.chi0_deadzone_preserved}, U3,6 2err=${receipt.plane_summaries.plane4_custody_cells.u36_2err_status}`);
  console.log(`  Plane 5: C1-C5 valid=${receipt.plane_summaries.plane5_exchange_p044.all_five_compositions_valid}, NegControls=${receipt.plane_summaries.plane5_exchange_p044.all_negative_controls_triggered}, P044=${receipt.plane_summaries.plane5_exchange_p044.p044_kernel_invariant && receipt.plane_summaries.plane5_exchange_p044.p044_authority_invariant}`);
}
