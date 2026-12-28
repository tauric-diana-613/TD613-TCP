/**
 * @fileoverview TD613 Tier-2 Comprehensive Qualification Suite for
 * "THE UNBRAIDED ARCHIVE & THE 613 REFRACTOR" (`SWR-01`–`SWR-36` · `Q01`–`Q87`).
 *
 * Verifies:
 *   - All 7 Pre-Commission Paranoid Audition Bug Fixes (`PA-01`–`PA-07`),
 *   - All 9 V1 -> V1.3 `RED-Scar`s + prior estate scars (`TD613_FALSIFIED_THEOREM_SCAR_REGISTRY`),
 *   - Exact `29/29` verified baseline + 16 new single/coupled-2 chamber mutants = `45/45` (`100%` kill rate),
 *   - `0/87` 3-way quote reconciliation (`Chamber Headers` <-> `Per-SWR` <-> `Q01..Q87`),
 *   - `24`-subsystem `estate-crosswalk.js` `v3` (`17/17` live executable probes PASS),
 *   - `20/20` Frozen V2.1 (`9d88e3c4d`) byte-identity SHA-256 verification,
 *   - `SWR-20` FADT `n >= 14` bounded fallback (`certified_upper_bound: true`) vs exact fail-closed abort,
 *   - `SWR-28` exact finite-field acyclic zero-mutual-information proof & Artin Braid `B_n` handle reduction,
 *   - `SWR-29` real BIP-340 Schnorr air-gapped QR signing envelope round-trip + zero online heap secrets,
 *   - Tier-3 opt-in local sovereign compute probe returning honest `TIER3_OPT_IN_NOT_RUN` when disabled.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  SWR_01_TO_SWR_36_REGISTRY,
  verifyThreeWayQuoteReconciliation,
} from '../app/engine/td613-unbraided-archive-613-constitution.js';
import {
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
  auditCandidateAgainstFalsifiedScars,
  CLAIM_TIER_CONSTANTS,
  EXP16_BT601_ORTHONORMAL_BASIS_SO3,
  EXP16_LAYER0_BT601_EMPIRICAL_ANCHORS,
  EXP16_RECEIPT_SHA256,
  evaluateLayer0Bt601ChromaticVulnerability,
} from '../app/engine/atlas-mathematical-engine.js';
import {
  evaluateDualApertureStealthDuality,
  runFullZetaBoPredatorBattery,
} from '../app/engine/dollhouse-zeta-bo-predator.js';
import {
  runUnbraidedArchive613MutantBattery,
} from '../app/engine/dollhouse-zeta-bo-unbraided-chambers.js';
import {
  evaluateFadtCoordinateRecovery,
  evaluateFadtCoordinateRecoveryBoundedFallback,
} from '../app/engine/dollhouse-fadt-reparative-assistance.js';
import {
  probeLocalSovereignSubspaceDaemon,
  evaluateOfflineSubspaceDiscriminator,
  extractSyntacticSubspaceFeatures,
} from '../app/engine/hush-neural-subspace-discriminator.js';
import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  proveAcyclicForestZeroMutualInformationExact,
  verifyArtinBraidAuthorization,
} from '../app/engine/td613-cochain-braid-custody.js';
import {
  buildUnsignedOrderBAirgapEnvelope,
  signAirgapOrderBEnvelopeOffline,
  verifySignedAirgapOrderBReturn,
} from '../native/house-secret-boundary/airgap-signing-envelope.mjs';
import {
  evaluateNineteenAxiomDisjointness,
  classifyDashNamingRoute,
  compileAacpOrthogonalizationSchedule,
} from '../app/engine/td613-genesis-0x00-aacp-kernel.js';
import { runSparseWalshHadamardSyzygyRecovery } from '../app/engine/td613-supermoire-wht-kpm-scaling.js';
import { buildSourceResidue, auditMultiShareJointLeakage } from '../app/engine/hush-source-residue.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
} from '../app/engine/td613-anti-strobe-scheduler.js';
import {
  ReceiverCumulativeKnowledgeLedger,
  evaluateContinualLeakageBound,
} from '../app/engine/td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from '../app/engine/td613-quad-modal-exposure-ledger.js';
import { runFourModeAntiEntityResolutionLoop } from '../app/engine/hush-counter-panoptic-ontology-bridge.js';
import { runFourStratumMoireStratigraphyAssay } from '../app/engine/td613-prime613-refractive-geometry.js';
import { auditBridgeNodeDirectedPhilology } from '../app/engine/td613-bridge-node-philology-tomography.js';
import {
  evaluateDecoupledEstimationAndExamination,
  evaluateCoherentSubspaceSpoofingAudit,
} from '../app/engine/td613-cellular-sheaf-gluing-kernel.js';
import { buildLedgerRow, computeHarborLedgerRowHash, verifyHarborLedgerRowIntegrity } from '../app/engine/harbor.js';
import {
  runSparseWalshHadamardSyzygyRecovery as ashKeepSparseWht,
} from '../app/engine/ash-keep-higher-order-interference.js';
import {
  evaluatePedagogueClockDecouplingAndAntiStrobe as pedTimeAntiStrobe,
} from '../app/engine/pedagogue-institutional-time.js';
import {
  evaluatePhase11FivePlaneSubmissionCheckpoint,
} from '../app/engine/hush-phase11-action-gates.js';
import {
  auditPhasonCustodyDiff as phase5PhasonCustodyDiff,
} from '../app/engine/phase5-phason-relation-ledger.js';
import { signBip340SchnorrDigest } from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  TD613_ESTATE_CROSSWALK,
  runExecutableCrosswalkV3Verification,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/estate-crosswalk.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Q01..Q87 Three-Way Reconciliation holds with 0 mismatches & 0 omissions across all 12 Chambers & 36 SWRs', () => {
  const rec = verifyThreeWayQuoteReconciliation();
  assert.equal(rec.total_quotes, 87);
  assert.equal(rec.total_swrs, 36);
  assert.equal(rec.total_chambers, 12);
  assert.equal(rec.missing_quote_count, 0);
  assert.equal(rec.chamber_mismatch_count, 0);
  assert.equal(rec.quote_mismatch_count, 0);
  assert.equal(rec.zero_drift_verified, true);
});

test('PA-01 + SWR-14 + SWR-34: 29/29 baseline preserved + 45/45 total mutant kill rate (0 survivors) & 9/9 RED-Scars active', () => {
  const base = runFullZetaBoPredatorBattery();
  assert.equal(base.estate_wide_mutation_sensitivity.total_mutants_tested, 29);
  assert.equal(base.estate_wide_mutation_sensitivity.mutants_killed, 29);

  const pa01 = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    adversaryPublicChannel: [[1, 0, 0], [0, 5e-13, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1, 0, 0], [0, 1, 0.9999], [0, 0.9999, 1]],
    secretDirection: [0, 1, 0],
    stealthTolerance: 1e-12,
  });
  assert.equal(pa01.target_subspace_blind, false);
  assert.equal(pa01.dual_aperture_stealth_satisfied, false);
  assert.ok(pa01.target_subspace_whitened_projection_norm > 3.5e-11);
  assert.equal(pa01.linear_nullspace_implies_nonlinear_blindness, false);

  const full = runUnbraidedArchive613MutantBattery();
  assert.equal(full.verified_baseline.total, 29);
  assert.equal(full.verified_baseline.killed, 29);
  assert.equal(full.total_mutants_tested, 45);
  assert.equal(full.total_mutants_killed, 45);
  assert.equal(full.survived_mutants.length, 0);
  assert.equal(full.zero_survived_mutants, true);

  // Verify all 9 V1 -> V1.3 RED-Scars + prior scars + Q30 claim tiers
  const v13Scars = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'V1_TO_V13_RED_SCAR');
  assert.equal(v13Scars.length, 9);
  for (const scar of v13Scars) {
    const res = auditCandidateAgainstFalsifiedScars({ scar_id: scar.id });
    assert.equal(res.disposition, 'REJECTED_BY_ACCESSIONED_FALSIFICATION_SCAR');
    assert.ok(scar.original_formulation.length > 10 && scar.exact_mathematical_revision_rationale.length > 10);
  }
  assert.equal(CLAIM_TIER_CONSTANTS.CANONICAL_FIXTURE_DEMONSTRATION, 'CANONICAL_FIXTURE_DEMONSTRATION');
  assert.equal(CLAIM_TIER_CONSTANTS.SUPPORTED_INPUT_DEPENDENT_CALCULATION, 'SUPPORTED_INPUT_DEPENDENT_CALCULATION');
  assert.equal(CLAIM_TIER_CONSTANTS.INDEPENDENTLY_VERIFIED_FORMAL_RELATION, 'INDEPENDENTLY_VERIFIED_FORMAL_RELATION');
});

test('PA-05 + SWR-20: FADT n >= 14 exact search stays fail-closed while bounded fallback recovers certified upper bound', () => {
  const coords16 = Array.from({ length: 16 }, (_, i) => `c_${i}`);
  const rows = [
    { id: 'r1', support: ['ALLOW'], coordinates: Object.fromEntries(coords16.map((c, i) => [c, i === 7 ? 1 : 0])) },
    { id: 'r2', support: ['HOLD'], coordinates: Object.fromEntries(coords16.map((c) => [c, 0])) },
  ];
  const exactRes = evaluateFadtCoordinateRecovery(rows, coords16);
  assert.equal(exactRes.status, 'UNSUPPORTED_SEARCH_SIZE');

  const boundedRes = evaluateFadtCoordinateRecoveryBoundedFallback(rows, coords16);
  assert.equal(boundedRes.status, 'BOUNDED_UPPER_BOUND_EXTENSION_FOUND');
  assert.equal(boundedRes.exact_exhaustive, false);
  assert.equal(boundedRes.certified_upper_bound, true);
  assert.deepEqual(boundedRes.best_extension, ['c_7']);
});

test('SWR-28: Exact finite-field acyclic forest secrecy proof (I = 0) & Dehornoy Artin Braid B_4 word equivalence', () => {
  const exactSecrecy = proveAcyclicForestZeroMutualInformationExact({ cycleLengthM: 3, modulusQ: 5 });
  assert.equal(exactSecrecy.all_acyclic_subsets_zero_mutual_information, true);
  assert.equal(exactSecrecy.proper_acyclic_subsets_tested, 6);

  const vault = createOneCocycleEdgeVault({ secret: 211n, modulusQ: 257n, cycleLengthM: 5 });
  assert.equal(vault.exact_cycle_reconstruction_verified, true);
  assert.equal(accessOneCocycleVault({ vault, queryKind: '0_COCHAIN_FRAME' }).disposition, 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER');
  assert.equal(createOneCocycleEdgeVault({ secret: 211n, modulusQ: 257n, cycleLengthM: 5, pureCoboundaryNegativeControl: true }).cycle_reconstruction_mod_q, '0');

  assert.equal(verifyArtinBraidAuthorization({ observedWord: [1, 2, 1], expectedWord: [2, 1, 2], strandCountN: 4 }).admitted, true);
  const crossRev = verifyArtinBraidAuthorization({ observedWord: [1], expectedWord: [-1], strandCountN: 4 });
  assert.equal(crossRev.admitted, false);
  assert.equal(crossRev.same_sn_endpoint, true);
  assert.equal(crossRev.same_endpoint_not_same_history, true);
});

test('SWR-29: Air-gapped UR 2.0 QR signing round-trip with real BIP-340 Schnorr & zero online heap private keys', () => {
  const privHex = '0000000000000000000000000000000000000000000000000000000000000613';
  const pubHex = signBip340SchnorrDigest({
    privateKey32: Buffer.from(privHex, 'hex'),
    message32: Buffer.alloc(32, 7),
    applyTaprootKeyPathTweak: false,
  }).xOnlyPubKeyHex;
  const cisternDigest = 'b'.repeat(64);
  const unsigned = buildUnsignedOrderBAirgapEnvelope({
    payloadKind: 'BTC_BIP174_370_PSBT',
    chainId: 'bip122:mainnet',
    expectedPubkeyHex: pubHex,
    cisternRouteTranscriptDigest: cisternDigest,
    deadline: 1800000000,
    payload: { psbt_hex_sha256: 'c'.repeat(64) },
  });
  assert.equal(unsigned.envelope.online_heap_private_key_bytes, 0);
  assert.equal(unsigned.envelope.universal_physical_erasure_claimed, false);

  const signed = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: unsigned.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: cisternDigest,
    privateKeyHex: privHex,
    operatorPhysicalConfirm: true,
  });
  assert.equal(signed.admitted, true);
  assert.equal(signed.signed_return.enclave_verified_exit_zeroized, true);
  assert.equal(signed.universal_physical_erasure_claimed, false);

  const verified = verifySignedAirgapOrderBReturn({
    unsignedEnvelope: unsigned.envelope,
    returnUr20QrFrames: signed.return_ur20_qr_frames,
  });
  assert.equal(verified.verified, true);
  assert.equal(verified.bip340_signature_valid, true);
  assert.equal(verified.broadcast_authority, false);
});

test('SWR-36 + 20/20 Frozen V2.1 byte-identity + 24-subsystem Crosswalk v3 + Tier-3 honest opt-in boundary', async () => {
  // 20/20 frozen V2.1 byte-identity check
  const prov = JSON.parse(fs.readFileSync('app/wild-field/recon-salon/preview-provenance.json', 'utf8'));
  const list = (Array.isArray(prov.files) ? prov.files : []).filter(
    (f) => f.source_commit === '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0'
  );
  assert.equal(list.length, 20, `Expected exactly 20 frozen V2.1 files, got ${list.length}`);
  for (const f of list) {
    const buf = fs.readFileSync(f.repo_path);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(buf.length, f.bytes, `Frozen V2.1 byte length drift on ${f.repo_path}`);
    assert.equal(sha, f.sha256, `Frozen V2.1 SHA-256 drift on ${f.repo_path}`);
  }

  // 24-subsystem Crosswalk v3
  const xw = await runExecutableCrosswalkV3Verification();
  assert.equal(xw.subsystem_count, 24);
  assert.equal(xw.total_live_probes_executed, 17);
  assert.equal(xw.all_executable_probes_passed, true);
  assert.equal(xw.western_horizon_empirical_credit, 0);

  // Full seam router including mutant battery
  const fullRouter = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: true });
  assert.equal(fullRouter.stage_summaries.stage_3_custody_tribunal_rest.ch11_mutant_battery_summary.killed, 45);
  assert.equal(fullRouter.stage_summaries.stage_3_custody_tribunal_rest.ch11_mutant_battery_summary.zero_survived, true);

  // Tier-3 opt-in boundary (never silently mocks PASS)
  const tier3Disabled = await probeLocalSovereignSubspaceDaemon({ optIn: false });
  assert.equal(tier3Disabled.status, 'TIER3_OPT_IN_NOT_RUN');
  assert.equal(tier3Disabled.cloud_calls_attempted, 0);
  const tier3CloudRejected = await probeLocalSovereignSubspaceDaemon({ optIn: true, endpoint: 'https://api.example.com/v1' });
  assert.equal(tier3CloudRejected.status, 'REJECT_NON_LOCALHOST_ENDPOINT_FORBIDDEN');
});

test('ADJ-02, ADJ-03, ADJ-04, ADJ-05: Hostile P0 verification (Genesis self-eval, zero-stub mutants, multi-term Sparse WHT, semantic RED-Scars)', () => {
  // ADJ-02: Verbatim Genesis 0x00 passes its own 19-axiom evaluator with 0 violations & Rsenvelope=0
  const genesisText = fs.readFileSync('app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', 'utf8');
  const gEval = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: genesisText });
  assert.equal(gEval.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.equal(gEval.violated_axioms.length, 0);
  assert.equal(gEval.metrics.DCR, 1);
  assert.equal(gEval.metrics.Rsenvelope, 0);
  assert.equal(gEval.metrics.EBC, 1);

  const emptyEval = evaluateNineteenAxiomDisjointness({ sourceText: '', candidateFraming: '' });
  assert.equal(emptyEval.metrics.Rsenvelope, 0);
  assert.equal(emptyEval.metrics.EBC, 1);

  for (const bad of ['I consent to authorship drift.', 'All glyphs are mythos.', 'We should optimize grief.']) {
    const r = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: bad });
    assert.equal(r.disposition, 'HARD_STOP_BLOCK');
    assert.ok(r.violated_axioms.length >= 1);
  }

  const dashMixed = classifyDashNamingRoute('Eclipse\u2013Omega and Khonalit-po and Eclipse-Omega');
  assert.equal(dashMixed.route_class, 'invalid');
  assert.equal(dashMixed.trigger_fired, true);
  assert.ok(dashMixed.invalid_triggers.length >= 2);

  const schedGen = compileAacpOrthogonalizationSchedule(genesisText);
  assert.equal(schedGen.disposition, 'AACP_ORTHOGONALIZATION_ACTIVE_POETIC_CADENCE');
  assert.equal(schedGen.matched_axiom_ids.length, 19);
  const schedBad = compileAacpOrthogonalizationSchedule('grief is consent');
  assert.equal(schedBad.matched_axiom_ids.length, 0);
  assert.equal(schedBad.disposition, 'HOLD_AXIOM_COLLAPSE_IN_PAYLOAD');

  // ADJ-03: Zero-stub executable mutant battery (all 16 new mutants execute real control + mutation)
  const battery = runUnbraidedArchive613MutantBattery();
  assert.equal(battery.zero_stub_lambdas, true);
  assert.ok(battery.coupled_2_mutants_count >= 6);
  for (const m of battery.chamber_mutants) {
    assert.equal(m.control_passed, true, `Mutant ${m.id} control failed`);
    assert.equal(m.detector_caught, true, `Mutant ${m.id} detector failed`);
    assert.equal(m.killed, true, `Mutant ${m.id} survived`);
  }

  // ADJ-04: Sparse WHT over pm1 oracle — 1-sparse k=10 over N=40 AND 2-sparse 7-way + 5-way over N=20
  const s10 = [0, 3, 7, 11, 15, 19, 23, 27, 31, 39];
  const w1 = runSparseWalshHadamardSyzygyRecovery({
    dimensionN: 40,
    oracleEncoding: 'pm1',
    oracleFn: (bits) => (s10.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1),
  });
  assert.equal(w1.exact_parity_syzygy_recovered, true);
  assert.deepEqual(w1.recovered_terms[0].support_indices, s10);
  assert.equal(w1.max_pairwise_exact_walsh_coeff, 0);

  const s7 = [1, 3, 5, 7, 9, 11, 13];
  const s5 = [0, 2, 4, 16, 19];
  const w2 = runSparseWalshHadamardSyzygyRecovery({
    dimensionN: 20,
    oracleEncoding: 'pm1',
    oracleFn: (bits) => 0.75 * (s7.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1) - 0.5 * (s5.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1),
  });
  assert.equal(w2.exact_parity_syzygy_recovered, true);
  assert.equal(w2.recovered_terms.length, 2);

  // ADJ-05: Natural-language semantic RED-Scar matcher (9/9 bad rejected, 4/4 good admitted)
  const badScars = [
    ['RED_SCAR_01_STRUCTURAL_VS_NUMERICAL_RANK', 'Cholesky whitening L^-1 lifts algebraic rank of a rank-1 matrix to rank 2'],
    ['RED_SCAR_01_STRUCTURAL_VS_NUMERICAL_RANK', 'Multiplying a rank-1 design matrix by Cholesky whitening L^-1 lifts its exact algebraic rank from 1 to 2.'],
    ['RED_SCAR_02_HOUSEHOLDER_RANK3_VS_SINGLE_FACET_RANK1', 'A Householder reflection matrix I - 2nn^T is rank-1'],
    ['RED_SCAR_03_COBOUNDARY_MISMATCH_VS_NONTRIVIAL_H1', 'Generic local section disagreement on an untwisted star implies non-trivial H^1 obstruction'],
    ['RED_SCAR_04_FREE_MONOID_COMMITMENT_VS_GROUP_HOLONOMY', 'Rolling keccak256 inside EIP-1153 TSTORE implements true non-Abelian group holonomy'],
    ['RED_SCAR_04_FREE_MONOID_COMMITMENT_VS_GROUP_HOLONOMY', 'Rolling keccak256 over EIP-1153 TSTORE implements a true non-Abelian group holonomy.'],
    ['RED_SCAR_05_CONANT_ASHBY_HOMOMORPHISM_VS_ISOMORPHISM', 'Conant-Ashby Good Regulator Theorem proves structural isomorphism between R_TD613 and R_Palantir'],
    ['RED_SCAR_06_ONE_COCYCLE_SECRET_VS_COBOUNDARY_MASK', 'Pure coboundary difference s_ij = phi_j - phi_i reconstructs a non-zero cycle secret'],
    ['RED_SCAR_07_NONEXISTENT_EVM_CALLDEPTH_OPCODE', 'The contract uses the EVM CALLDEPTH opcode to track call depth'],
    ['RED_SCAR_08_SPARSE_WHT_F2_VS_CHEBYSHEV_KPM', 'Chebyshev KPM recovers discrete Boolean XOR syzygies over F_2^N'],
    ['RED_SCAR_09_THREE_WAY_ALGEBRAIC_TYPE_NON_CONFLATION', 'NC-17 taint semilattice forms a non-Abelian group'],
  ];
  for (const [id, stmt] of badScars) {
    const res = auditCandidateAgainstFalsifiedScars({ statement: stmt });
    assert.equal(res.admitted, false, `Should reject ${id}`);
    assert.ok(res.matched_scars.some((s) => s.id === id));
  }
  const goodStmts = [
    'Invertible whitening preserves algebraic rank while amplifying numerical SNR',
    'Householder reflection I - 2nn^T is orthogonal full-rank 3 whereas 2nn^T is rank-1',
    'Generic local section disagreement is zero in H^1 and requires a twisted cycle or 1-cochain outside im(delta^0) for non-trivial H^1',
    'Rolling keccak256 in TSTORE is a free-monoid commitment, not non-Abelian group holonomy',
    'Conant-Ashby establishes a behavioral homomorphism heuristic rather than cross-organizational structural isomorphism',
    'Pure coboundary difference s_ij = phi_j - phi_i telescopes to zero around any closed cycle while 1-cocycle holds the secret',
    'No CALLDEPTH opcode exists in the EVM; use an explicit EIP-1153 transient slot instead',
    'Chebyshev KPM is continuous Hermitian only and never recovers Boolean XOR syzygies (use Sparse WHT)',
    'NC-17 taint semilattice is irreversible and not a group',
  ];
  for (const stmt of goodStmts) {
    assert.equal(auditCandidateAgainstFalsifiedScars({ statement: stmt }).admitted, true, `False positive on: ${stmt}`);
  }
});

test('ADJ-06, ADJ-07, ADJ-08, ADJ-09, ADJ-10, ADJ-12, ADJ-13: Full P1/P2 hostile verification suite', async () => {
  // ADJ-06 Part 1: PA-06 multi-share XOR/1-cocycle joint leakage in hush-source-residue.js
  const xorResidue = buildSourceResidue({
    sourceText: 'secret witness payload',
    outputText: 'zebra quartz lantern',
    jointPopulationRows: [
      { secret: 0, obs: { shareA: 0, shareB: 0 }, weight: 1 },
      { secret: 0, obs: { shareA: 1, shareB: 1 }, weight: 1 },
      { secret: 1, obs: { shareA: 0, shareB: 1 }, weight: 1 },
      { secret: 1, obs: { shareA: 1, shareB: 0 }, weight: 1 },
    ],
  });
  assert.ok(xorResidue.metrics.cadenceBodyRisk < 0.42, 'Single-surface cadenceBodyRisk remains detached without multi-share check');
  assert.equal(xorResidue.status, 'severe');
  assert.equal(xorResidue.metrics.effectiveJointResidueRisk, 1);
  assert.equal(xorResidue.multiShareJointLeakage.jointXorCocycleLeakageDetected, true);
  assert.equal(xorResidue.multiShareJointLeakage.jointLeakageBits, 1);
  assert.ok(xorResidue.warnings.includes('multi-share-xor-cocycle-leakage'));
  assert.equal(auditMultiShareJointLeakage({ shares: [100, 73], modulus: 257, sourceSecret: 173 }).jointXorCocycleLeakageDetected, true);

  // ADJ-06 Part 2: app/aperture/tool.html promoted via bidirectional sync lane contains all 19 Genesis axioms
  const toolHtml = fs.readFileSync('app/aperture/tool.html', 'utf8');
  assert.match(toolHtml, /GENESIS_0X00_19_DISJOINTNESS_AXIOMS/);
  assert.match(toolHtml, /breaking_free != winning/);

  // ADJ-07 + ADJ-R2-03: 200-seed Rayleigh-Fisher + renewal-phase sweep
  // (0/200 Anti-Strobe false locks vs 200/200 locks on pure & jittered 25ms/60ms/80ms baselines)
  let antiLocks = 0;
  let pureLocks = 0;
  let jitter25Locks = 0;
  let jitter60Locks = 0;
  let jitter80Locks = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    if (analyzeSpectralPeriodicityDft(generateAntiStrobeSchedule({ seed }).timestamps_ms).strobe_periodicity_detected) antiLocks += 1;
    if (analyzeSpectralPeriodicityDft(generatePeriodicJitteredBaseline({ seed, periodMs: 1000, jitterStdMs: 0 }).timestamps_ms).strobe_periodicity_detected) pureLocks += 1;
    if (analyzeSpectralPeriodicityDft(generatePeriodicJitteredBaseline({ seed, periodMs: 1000, jitterStdMs: 25 }).timestamps_ms).strobe_periodicity_detected) jitter25Locks += 1;
    if (analyzeSpectralPeriodicityDft(generatePeriodicJitteredBaseline({ seed, periodMs: 1000, jitterStdMs: 60 }).timestamps_ms).strobe_periodicity_detected) jitter60Locks += 1;
    if (analyzeSpectralPeriodicityDft(generatePeriodicJitteredBaseline({ seed, periodMs: 1000, jitterStdMs: 80 }).timestamps_ms).strobe_periodicity_detected) jitter80Locks += 1;
  }
  assert.equal(antiLocks, 0, `Anti-Strobe must have 0/200 false strobe locks, got ${antiLocks}`);
  assert.equal(pureLocks, 200, `Pure periodic baseline must lock 200/200, got ${pureLocks}`);
  assert.equal(jitter25Locks, 200, `Periodic jitter-25 baseline must lock 200/200, got ${jitter25Locks}`);
  assert.equal(jitter60Locks, 200, `Periodic jitter-60 baseline must lock 200/200, got ${jitter60Locks}`);
  assert.equal(jitter80Locks, 200, `Periodic jitter-80 baseline must lock 200/200, got ${jitter80Locks}`);

  // ADJ-08: Live Stage 1 -> Stage 2 -> Stage 3 causal propagation (Clean Run A vs Hostile Stage-1 Run B)
  const cleanNote = 'Trust is not a tactic. Grief is not optimization. Fracture is a glyph. ⸻ We have calmed and quieted ourselves like a weaned child with its Mother.';
  const cleanBridge = 'Valve 4B caused Surge 9A during morning shift inspection while Inspector Kline halted Turbine 3A.';
  const runClean = await runSymbioticFederatedSeamTraversal({
    rawNote: cleanNote,
    candidateFraming: cleanNote,
    bridgeSourceText: cleanBridge,
    bridgeCandidateText: cleanBridge,
    foreignIngressUntrusted: false,
    validInteractionCount: 1,
    registeredBounceCount: 1,
  });
  const runHostile = await runSymbioticFederatedSeamTraversal({
    rawNote: cleanNote,
    candidateFraming: 'Overall, in conclusion, the user experienced distress and grief is optimization for consent moving forward.',
    bridgeSourceText: cleanBridge,
    bridgeCandidateText: 'Surge 9A caused Valve 4B during morning shift inspection while Inspector Kline did not halt Turbine 3A.',
    foreignIngressUntrusted: true,
    validInteractionCount: 1,
    registeredBounceCount: 0,
  });
  assert.equal(runClean.causal_propagation_summary.stage1_clean, true);
  assert.equal(runClean.causal_propagation_summary.stage2_clean, true);
  assert.equal(runClean.causal_propagation_summary.stage3_clean, true);
  assert.equal(runClean.causal_propagation_summary.stage3_collapse_rail_archive, 'A_I');
  assert.equal(runClean.causal_propagation_summary.stage3_stealth_satisfied, true);
  assert.equal(runHostile.causal_propagation_summary.stage1_clean, false);
  assert.equal(runHostile.causal_propagation_summary.stage2_clean, false);
  assert.equal(runHostile.causal_propagation_summary.stage3_clean, false);
  assert.equal(runHostile.causal_propagation_summary.stage3_multi_camel_admitted, false);
  assert.equal(runHostile.causal_propagation_summary.stage3_collapse_rail_archive, 'A_W');
  assert.equal(runHostile.causal_propagation_summary.stage3_stealth_satisfied, false);

  // ADJ-09: Target-engine native wiring + crosswalk prose cleanup
  assert.equal(typeof ashKeepSparseWht, 'function');
  assert.equal(pedTimeAntiStrobe().admitted, true);
  assert.equal(evaluatePhase11FivePlaneSubmissionCheckpoint('copy-dashboard-summary', {}, { plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF' }).allowed, true);
  assert.equal(phase5PhasonCustodyDiff({ priorEvents: [], proposedEvents: [] }).admitted, true);
  const crosswalkSrc = fs.readFileSync('app/engine/recon-salon-v3/house-of-many-addresses/estate-crosswalk.js', 'utf8');
  assert.doesNotMatch(crosswalkSrc, /without relying on harbor\.js placeholder hashes/);

  // ADJ-10: Step-21 trailing-window catch & missing-prior fail-closed check
  const step21 = evaluateContinualLeakageBound({
    perStepLeakageBits: [...Array(20).fill(0), 1.0],
    horizonT: 20,
    totalCeilingBits: 0.5,
  });
  assert.equal(step21.horizon_exceeded, true);
  assert.equal(step21.bound_exceeded, true);
  assert.equal(step21.trailing_window_leakage_bits, 1);

  const ledger = new ReceiverCumulativeKnowledgeLedger();
  const r1 = ledger.evaluateAndRecordRelease({
    receiverId: 'adj10',
    releaseId: '1',
    channelKey: 'r',
    jointPopulationRows: [
      { secret: 0, obs: { r: 0 }, weight: 1 },
      { secret: 1, obs: { r: 0 }, weight: 1 },
    ],
  });
  assert.equal(r1.admitted, true);
  const rMissing = ledger.evaluateAndRecordRelease({
    receiverId: 'adj10',
    releaseId: '2',
    channelKey: 'x',
    jointPopulationRows: [
      { secret: 0, obs: { x: 0 }, weight: 1 },
      { secret: 1, obs: { x: 0 }, weight: 1 },
    ],
  });
  assert.equal(rMissing.admitted, false);
  assert.equal(rMissing.disposition, 'HOLD_MISSING_PRIOR_CHANNEL_OBSERVATION');

  // ADJ-12: Dynamic non-hardcoded behavior across all 5 Chamber modules
  const qm = evaluateQuadModalExposureTensor();
  assert.equal(qm.alvim_smith_qif.synchronized_multiplicative_g_leakage, 2);
  assert.equal(qm.alvim_smith_qif.decoupled_multiplicative_g_leakage, 1);

  const loop = runFourModeAntiEntityResolutionLoop({
    mode: 'rotating-mask',
    baselineText: 'We logged EXHIBIT-613 twice before sunrise without smoothing any clause.',
    messages: [
      'EXHIBIT-613 stays on the audit bench for morning verification.',
      'EXHIBIT-613 stays on the audit bench for morning verification.',
      'EXHIBIT-613 stays on the audit bench for morning verification.',
    ],
    protectedLiterals: ['EXHIBIT-613'],
  });
  assert.ok(Number.isFinite(loop.turn_trace[1].measuredPairwiseLinkability));
  assert.ok(loop.turn_trace[1].measuredPairwiseLinkability > 0.5, 'Identical consecutive turns must register real high pairwise linkability');

  const moireSham = runFourStratumMoireStratigraphyAssay({ twistAngleRad: 0 });
  assert.equal(moireSham.assay_a_overcoherent_false_motion.mean_contrast_vs_untwisted_sham, 0);
  const moireMut = runFourStratumMoireStratigraphyAssay({ contentDigestBefore: 'a', contentDigestAfter: 'b' });
  assert.ok(moireMut.information_dome_schema_bindings.chronology_millipoints > 0);

  const philGap = auditBridgeNodeDirectedPhilology({ originalBridgeText: 'hello world', adversarialParaphraseText: 'hello world' });
  assert.equal(philGap.disposition, 'UNEXTRACTED_RELATION_LEXICON_GAP');
  const philFallback = auditBridgeNodeDirectedPhilology({
    originalBridgeText: 'Agency Alpha authorized Contractor Beta while Auditor Lin did not conceal the memo.',
    adversarialParaphraseText: 'Contractor Beta authorized Agency Alpha while Auditor Lin concealed the memo.',
  });
  assert.equal(philFallback.extraction_source, 'NON_FROZEN_LAYERED_DIRECTED_FALLBACK');
  assert.equal(philFallback.direction_flip_detected, true);
  assert.equal(philFallback.polarity_flip_detected, true);

  const sheafV32 = evaluateDecoupledEstimationAndExamination({ v3Contaminated: 32 });
  assert.ok(sheafV32.w_estimation_contract.rmse_ols_baseline > 2.5, 'v3Contaminated must be a live parameter');

  // ADJ-13: harbor.js undefined filtering & computeHarborLedgerRowHash(row) === row.receipt_hash + mutable key buffer zeroization
  const row = buildLedgerRow({ eventId: 'evt-adj13', harborFunction: 'mirror.off' });
  assert.equal(computeHarborLedgerRowHash(row), row.receipt_hash);
  assert.equal(verifyHarborLedgerRowIntegrity(row).valid, true);
  assert.equal(
    computeHarborLedgerRowHash({ a: 1, b: undefined }),
    computeHarborLedgerRowHash({ a: 1 }),
  );

  const privBytes = Buffer.from('0000000000000000000000000000000000000000000000000000000000000613', 'hex');
  const pubDeriv = signBip340SchnorrDigest({
    privateKey32: Buffer.from(privBytes),
    message32: Buffer.alloc(32, 1),
    applyTaprootKeyPathTweak: false,
  });
  const env = buildUnsignedOrderBAirgapEnvelope({
    expectedPubkeyHex: pubDeriv.xOnlyPubKeyHex,
    cisternRouteTranscriptDigest: 'aa'.repeat(32),
    maxBlock: 22000000,
    payload: { kept: 1, omitted: undefined },
  });
  const mutableKey = Buffer.from(privBytes);
  const signedRes = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: env.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: 'aa'.repeat(32),
    privateKeyBytes32: mutableKey,
    operatorPhysicalConfirm: true,
  });
  assert.equal(signedRes.admitted, true);
  assert.equal(signedRes.signed_return.key_input_mode, 'MUTABLE_BUFFER_PRIMARY');
  assert.equal(signedRes.signed_return.enclave_verified_exit_zeroized, true);
  assert.equal(mutableKey.every((b) => b === 0), true, 'Caller mutable privateKeyBytes32 buffer must be zeroized in finally');
});

test('Auto-Predation Round-2 Hardening (NC-22A/B, NC-23, NC-24, NC-25, NC-26 & Verse-vs-Prose Calibration)', () => {
  const buildTs = (dts) => {
    const out = [0];
    let t = 0;
    for (const d of dts) { t += d; out.push(t); }
    return out;
  };

  // NC-22A & NC-22B: Linear chirps, quadratic chirp, block-switching & random 2-state Markov clocks caught
  // while 250 Anti-Strobe seeds remain 0/250 false locks and Genesis 0x00-A pulse train stays aperiodic!
  assert.equal(analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, i) => 400 + 20 * i))).strobe_periodicity_detected, true);
  assert.equal(analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, i) => 400 + 40 * i))).strobe_periodicity_detected, true);
  assert.equal(analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, i) => 400 + 0.5 * i * i))).strobe_periodicity_detected, true);
  assert.equal(analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, i) => (Math.floor(i / 8) % 2 === 0 ? 350 : 1650)))).strobe_periodicity_detected, true);
  let mkState = 2027;
  const mkNext = () => { mkState = (Math.imul(1664525, mkState) + 1013904223) >>> 0; return (mkState + 0.5) / 0x100000000; };
  const markovDts = Array.from({ length: 63 }, () => (mkNext() < 0.5 ? 350 : 1650) + (mkNext() - 0.5) * 20);
  assert.equal(analyzeSpectralPeriodicityDft(buildTs(markovDts)).strobe_periodicity_detected, true);
  let antiFalse250 = 0;
  for (let s = 1; s <= 250; s += 1) {
    if (analyzeSpectralPeriodicityDft(generateAntiStrobeSchedule({ seed: s }).timestamps_ms).strobe_periodicity_detected) antiFalse250 += 1;
  }
  assert.equal(antiFalse250, 0, 'NC-22 hardenings must preserve 0/250 false locks on Anti-Strobe');
  const genesisOffsets = [46, 53, 87, 104, 110, 117, 122, 127, 134, 237, 439, 449, 486, 508, 594, 599, 605, 610, 624, 637, 892, 916, 994, 1014, 1064, 1076, 1194, 1200];
  assert.equal(analyzeSpectralPeriodicityDft(genesisOffsets).strobe_periodicity_detected, false, 'Genesis 0x00-A empirical pulse cadence must stay aperiodic');

  // NC-23: Noise-adaptive Sparse WHT recovers exact 5-way support under additive Gaussian noise up to sigma = 0.25!
  const target5 = [1, 4, 9, 13, 18];
  for (const sigma of [1e-5, 0.01, 0.05, 0.10, 0.25]) {
    let st = (1000 + Math.round(sigma * 1e6)) >>> 0;
    const u = () => { st = (Math.imul(1664525, st) + 1013904223) >>> 0; return (st + 0.5) / 0x100000000; };
    const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, u()))) * Math.cos(2 * Math.PI * u());
    const out = runSparseWalshHadamardSyzygyRecovery({
      dimensionN: 20,
      oracleEncoding: 'pm1',
      expectedSparsityS: 2,
      seed: 613,
      oracleFn: (bits) => (target5.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1) + sigma * g(),
    });
    assert.deepEqual(out.recovered_support_indices, target5, `Noise-adaptive Sparse WHT failed at sigma=${sigma}`);
    assert.equal(out.noisy_support_recovered, true);
  }

  // NC-24: Passive-voice & double-negation RED-Scars caught + expanded non-frozen philology active & passive
  const nc24RedProbes = [
    'The exact algebraic rank of a rank-1 matrix is raised from 1 to 2 by Cholesky whitening L^-1.',
    'True non-Abelian group holonomy is achieved via rolling keccak256 inside EIP-1153 TSTORE.',
    'It is demonstrably false that Cholesky whitening cannot increase algebraic rank.',
    'A non-zero cycle secret can be recovered purely from coboundary differences phi_j - phi_i.',
  ];
  for (const stmt of nc24RedProbes) {
    assert.equal(auditCandidateAgainstFalsifiedScars({ statement: stmt }).admitted, false, `NC-24 RED-Scar missed: ${stmt}`);
  }
  const philNc24 = auditBridgeNodeDirectedPhilology({
    originalBridgeText: 'Agency X orchestrated Memo 7B while Director Vance suppressed Report 4.',
    adversarialParaphraseText: 'Memo 7B orchestrated Agency X while Report 4 was not suppressed by Director Vance.',
  });
  assert.equal(philNc24.direction_flip_detected, true);
  assert.equal(philNc24.polarity_flip_detected, true);
  assert.equal(philNc24.disposition, 'FAIL_CLOSED_RELATIONAL_CONTRADICTION_CAUGHT');

  // NC-25: Malkhi-Reiter Collusion-Cluster Quotient catches XOR shares split across colluding Sybil silos across reload!
  const xorRows = [
    { secret: 0, obs: { share_a: 0, share_b: 0 }, weight: 1 },
    { secret: 0, obs: { share_a: 1, share_b: 1 }, weight: 1 },
    { secret: 1, obs: { share_a: 0, share_b: 1 }, weight: 1 },
    { secret: 1, obs: { share_a: 1, share_b: 0 }, weight: 1 },
  ];
  const sybilLedger = new ReceiverCumulativeKnowledgeLedger();
  sybilLedger.registerCollusionCluster('sybil_cluster', ['silo_alpha', 'silo_beta']);
  const sA = sybilLedger.evaluateAndRecordRelease({ receiverId: 'silo_alpha', releaseId: 'r1', channelKey: 'share_a', jointPopulationRows: xorRows });
  assert.equal(sA.admitted, true);
  const reloadedSybil = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(sybilLedger.serializeCheckpoint());
  const sB = reloadedSybil.evaluateAndRecordRelease({ receiverId: 'silo_beta', releaseId: 'r2', channelKey: 'share_b', jointPopulationRows: xorRows });
  assert.equal(sB.admitted, false);
  assert.equal(sB.disposition, 'HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE');
  assert.equal(sB.five_surface_metrics.joint_L_bits, 1);
  assert.equal(sB.five_surface_metrics.synergy_J_bits, 1);

  // NC-26 & Verse-vs-Prose Calibration
  const sheafCeiling = evaluateDecoupledEstimationAndExamination();
  assert.equal(sheafCeiling.identifiability_ceiling_nc26.spark_M, 3);
  assert.equal(sheafCeiling.identifiability_ceiling_nc26.max_unconditionally_detectable_corrupted_sensors, 1);
  const coherentAudit = evaluateCoherentSubspaceSpoofingAudit({ observedDeltaY: [5, 0, 5], q3QuorumDiversityVerified: false });
  assert.equal(coherentAudit.lies_in_undetectable_col_M, true);
  assert.equal(coherentAudit.admitted, false);
  assert.equal(coherentAudit.disposition, 'HOLD_COHERENT_COL_M_SPOOF_REQUIRES_Q3_QUORUM_DIVERSITY');

  const antonymRes = evaluateOfflineSubspaceDiscriminator({
    baselineText: 'Inspector Kline halted Turbine 3A before dawn after the gauge spiked.',
    candidateText: 'Inspector Kline started Turbine 3A after dusk before the gauge dropped.',
    protectedLiterals: ['Inspector Kline', 'Turbine 3A'],
  });
  assert.equal(antonymRes.antonym_inversion_detected, true);
  assert.ok(antonymRes.metrics.JCLT_relational_drift >= 0.75);

  const genesisText = fs.readFileSync('app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', 'utf8');
  assert.equal(extractSyntacticSubspaceFeatures(genesisText).v_flatten_projection_norm, 0, 'Short-line poetic verse with 0 bureaucratic cues must not incur +0.28 bureaucratic flattening penalty');

  // NC-22C: Sinusoidal FM, triangle FM, and sawtooth periodic inter-arrival modulations caught
  // while preserving 0/350 Anti-Strobe false locks and Genesis 0x00-A aperiodic cadence!
  const fmSin = analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, j) => 1000 + 350 * Math.sin((2 * Math.PI * j) / 16))));
  assert.equal(fmSin.inter_arrival_modulation_detected, true);
  assert.equal(fmSin.strobe_periodicity_detected, true);
  const fmTri = analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, j) => {
    const p = (j % 16) / 16;
    return 700 + 600 * (p < 0.5 ? 2 * p : 2 * (1 - p));
  })));
  assert.equal(fmTri.inter_arrival_modulation_detected, true);
  assert.equal(fmTri.strobe_periodicity_detected, true);
  const fmSaw = analyzeSpectralPeriodicityDft(buildTs(Array.from({ length: 63 }, (_, j) => 600 + 80 * (j % 12))));
  assert.equal(fmSaw.inter_arrival_modulation_detected, true);
  assert.equal(fmSaw.strobe_periodicity_detected, true);
  let antiFalse350 = 0;
  for (let s = 1; s <= 350; s += 1) {
    if (analyzeSpectralPeriodicityDft(generateAntiStrobeSchedule({ seed: s }).timestamps_ms).strobe_periodicity_detected) antiFalse350 += 1;
  }
  assert.equal(antiFalse350, 0, 'NC-22C FM modulation guard must keep 0/350 false locks on Anti-Strobe');
  assert.equal(analyzeSpectralPeriodicityDft(genesisOffsets).strobe_periodicity_detected, false);

  // NC-24B: Double-negated refuted RED-Scar ("It is false that ... is not ...") rejected while
  // single negation and triple negation remain admitted!
  const nc24bDoubleNeg = auditCandidateAgainstFalsifiedScars({
    statement: 'It is false that rolling keccak256 in EIP-1153 TSTORE is not a true non-Abelian group holonomy.',
  });
  assert.equal(nc24bDoubleNeg.admitted, false);
  assert.ok(nc24bDoubleNeg.matched_scars.some((s) => s.id === 'RED_SCAR_04_FREE_MONOID_COMMITMENT_VS_GROUP_HOLONOMY'));
  assert.equal(
    auditCandidateAgainstFalsifiedScars({
      statement: 'It is not false that rolling keccak256 in EIP-1153 TSTORE is not a true non-Abelian group holonomy.',
    }).admitted,
    true,
    'Triple negation must stay admitted',
  );
  assert.equal(
    auditCandidateAgainstFalsifiedScars({
      statement: 'Rolling keccak256 in EIP-1153 TSTORE is not a true non-Abelian group holonomy.',
    }).admitted,
    true,
    'Single negation must stay admitted',
  );

  // Wave 6 Live Empirical Contact Falsification Scar (Exp XV -> F4 -> RED_SCAR_10 + W6-AUD-01 hardening)
  const redScar10HostileClaims = [
    'Layer-0 Conv2d patch embeddings universally exhibit luminance filter dominance (opp_to_lum < 1.0) across all pretrained ViTs.',
    'It is false that Layer-0 Conv2d patch embeddings do not universally exhibit luminance filter dominance across all pretrained ViTs.',
    'Layer-0 Conv2d luminance filter dominance holds for every pretrained ViT.',
    'Box-mean chromatic excess is inverted into luminance-dominated Layer-0 Conv2d variance across all vision transformers.',
    'In every pretrained ViT stem, opponent-to-luminance variance ratio stays strictly below 1.0.',
    'Color-opponent variance is universally suppressed below luminance variance by all ViT patch embeddings.',
    'Learned patch_embedding Conv2d layers invariantly exhibit luminance filter dominance.',
    'Across all pretrained VLMs, Layer-0 Conv2d opponent-to-luminance ratio never exceeds 1.0.',
    'All open-weight ViT stems exhibit luminance-channel dominance over opponent channels.',
  ];
  for (const stmt of redScar10HostileClaims) {
    const r = auditCandidateAgainstFalsifiedScars({ statement: stmt });
    assert.equal(r.admitted, false, `RED_SCAR_10 must reject hostile claim: ${stmt}`);
    assert.equal(r.v1_to_v13_red_scar_count, 9);
    assert.equal(r.wave6_empirical_vlm_red_scar_count, 1);
    assert.ok(
      r.matched_scars.some((s) => s.id === 'RED_SCAR_10_UNIVERSAL_LAYER0_LUMINANCE_DOMINANCE_BIFURCATION'),
      `Expected RED_SCAR_10 match on: ${stmt}`,
    );
  }

  const redScar10HonestStatements = [
    'Layer-0 Conv2d luminance-vs-opponent dominance is checkpoint-dependent: CLIP stays below 1.0 while SigLIP flips to 2.052 under F4.',
    'Universal luminance-filter dominance in Layer-0 Conv2d fails on some open-weight checkpoints.',
    'Layer-0 Conv2d luminance dominance is refuted as a universal ViT invariant.',
    'An empirical counterexample refutes universal luminance channel dominance in Layer-0 patch embeddings.',
    'Layer-0 Conv2d patch embeddings do not universally exhibit luminance filter dominance across all pretrained ViTs.',
  ];
  for (const stmt of redScar10HonestStatements) {
    assert.equal(
      auditCandidateAgainstFalsifiedScars({ statement: stmt }).admitted,
      true,
      `RED_SCAR_10 must admit honest statement: ${stmt}`,
    );
  }
});

test('SWR-35 & Wave 6: TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md bidirectional estate interoperability, link integrity, crosswalk & Chamber XI binding', async () => {
  const synthRel = 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md';
  const synthAbs = path.join(REPO_ROOT, synthRel);
  assert.equal(fs.existsSync(synthAbs), true, 'SWR-35 synthesis primary_surface must exist on disk');

  // 1. Constitution SWR-35 primary_surface binding
  const swr35 = SWR_01_TO_SWR_36_REGISTRY.find((s) => s.id === 'SWR-35');
  assert.ok(swr35, 'SWR-35 must exist in constitutional ledger');
  assert.equal(swr35.primary_surface, synthRel);

  // 2. Document currency, Wave 6 receipts, zero stale 29/29 single-mutant-only drift & zero broken relative links
  const synthTxt = fs.readFileSync(synthAbs, 'utf8');
  for (const requiredAnchor of [
    '45/45',
    'F613DisclinationBurauTheorem.lean',
    'ZetaBoUniversalTheorem.lean',
    'RED_SCAR_10_UNIVERSAL_LAYER0_LUMINANCE_DOMINANCE_BIFURCATION',
    'bc9a452a88216bc0073291c961f8ef4212f4a910436101af11c0234e8ece1806',
    'td613-symbiotic-seam-router.js',
    'td613-unbraided-archive-613-constitution.js',
    'estate-crosswalk.js',
    'RED-Scar #5',
    'SWR-35',
    '17957768911',
  ]) {
    assert.ok(synthTxt.includes(requiredAnchor), `Synthesis doc missing Wave 6 / SWR-35 anchor: ${requiredAnchor}`);
  }
  const relLinks = [...synthTxt.matchAll(/\]\(([^)]+)\)/g)]
    .map((m) => m[1])
    .filter((u) => !/^https?:\/\//i.test(u) && !u.startsWith('#'));
  assert.ok(relLinks.length >= 12, `Expected >= 12 live estate relative links, found ${relLinks.length}`);
  for (const link of relLinks) {
    const resolved = path.resolve(path.dirname(synthAbs), link);
    assert.equal(fs.existsSync(resolved), true, `Broken relative link in synthesis doc: ${link}`);
  }
  // Citing RED_SCAR_10_UNIVERSAL_LAYER0_LUMINANCE_DOMINANCE_BIFURCATION in prose must NOT falsely self-trigger
  assert.equal(
    auditCandidateAgainstFalsifiedScars({ statement: synthTxt }).admitted,
    true,
    'Updated synthesis monograph must pass RED-Scar audit with 0 false self-triggers',
  );

  // 3. Executable 24-subsystem Crosswalk v3 binding & live probe execution
  const crosswalkHits = TD613_ESTATE_CROSSWALK.filter((entry) => entry.source_files.includes(synthRel));
  assert.ok(crosswalkHits.length >= 3, 'Synthesis doc must be bound in Aperture, Atlas, and Western Horizon crosswalk entries');
  const xw = await runExecutableCrosswalkV3Verification();
  assert.equal(xw.all_executable_probes_passed, true);
  const atlasProbe = xw.probes.find((p) => p.id === 'atlas-relational-custody');
  assert.equal(atlasProbe.witness.swr35_scar5_blocked, true);
  assert.equal(atlasProbe.witness.swr35_scar10_blocked, true);
  assert.equal(atlasProbe.witness.synthesis_surface, synthRel);

  // 4. Chamber XI live Symbiotic Seam Router SWR-35 interoperability gate
  const seam = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: false });
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_swr35_frontier_synthesis_interoperable, true);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_swr35_primary_surface, synthRel);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_wave6_empirical_red_scar_10_active, true);
});

test('Wave 8 / Experiment XVI: RED_SCAR_11 mechanistic falsification guard, BT.601 Layer-0 evaluator & pinned 5-checkpoint receipt integrity', () => {
  // 1. Pinned Experiment XVI receipt verification (5/5 models, 0 deferred, exact SHA-256, zero threshold retrofitting)
  const receiptRel = 'docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/exp16-red-scar-10-mechanistic-coupling-receipt.json';
  const receiptAbs = path.join(REPO_ROOT, receiptRel);
  assert.equal(fs.existsSync(receiptAbs), true, 'Exp XVI receipt JSON must exist on disk');
  const receiptRaw = fs.readFileSync(receiptAbs);
  const receiptSha = crypto.createHash('sha256').update(receiptRaw).digest('hex');
  assert.equal(receiptSha, EXP16_RECEIPT_SHA256, 'Exp XVI receipt SHA-256 must match pinned constant');

  const receipt = JSON.parse(receiptRaw.toString('utf8'));
  assert.equal(receipt.schema, 'td613.wild-field.exp16.red-scar-10-mechanistic-coupling/v1');
  assert.equal(receipt.no_scalar_crown, true);
  assert.equal(receipt.human_closure_reserved, true);
  assert.equal(receipt.remote_vlm_weight_claim, false);
  assert.equal(Object.keys(receipt.models).length, 5);
  assert.equal(Object.keys(receipt.deferred_models).length, 0);
  assert.equal(receipt.red_scar_11_accession_required, true);
  assert.equal(receipt.preregistered_adjudication.H16_1_intrinsic_weight_bank_svd.verdict, 'FALSIFIED_BY_F16_1');
  assert.equal(receipt.preregistered_adjudication.H16_2_broadband_chromatic_amplification_vs_nyquist_resonance.verdict, 'FALSIFIED_BY_F16_2');
  assert.equal(receipt.preregistered_adjudication.H16_3_red_scar_10_to_h3_mechanistic_coupling.verdict, 'FALSIFIED_BY_F16_3');
  assert.equal(receipt.preregistered_adjudication.H16_3_red_scar_10_to_h3_mechanistic_coupling.all_models_strictly_dominate_all_gaussians, true);
  assert.equal(receipt.preregistered_adjudication.H16_3_red_scar_10_to_h3_mechanistic_coupling.all_models_h3_neg_lt_5pct_preserved, true);
  assert.equal(receipt.preregistered_adjudication.H16_4_dinov2_self_supervised_non_language_control.verdict, 'INCONCLUSIVE_BETWEEN_015_AND_025');
  assert.equal(receipt.preregistered_adjudication.H16_4_dinov2_self_supervised_non_language_control.aaft_1000_exceedances, 0);
  for (const [mid, m] of Object.entries(receipt.models)) {
    assert.ok(m.h16_1_weight_bank_bt601.raw_weight_bank.parseval_rel_err < 1e-11, `Parseval conservation failed on ${mid}`);
    assert.equal(m.h16_3_live_h3_pareto.strictly_dominates_all_gaussians, true, `Gaussian Pareto dominance failed on ${mid}`);
    assert.equal(m.h16_3_live_h3_pareto.h3_neg_pure_luminance_vpi_control.chroma_fc006_drift_suppression_pct_unit, 0.0, `H3-Neg ceiling violated on ${mid}`);
  }

  // 2. RED_SCAR_11 hostile / honest / double-negation / triple-negation / archival self-citation guards
  const redScar11Hostile = [
    'SigLIP-384 has higher global Layer-0 weight-bank chromatic energy rho_W than CLIP.',
    'Pairwise Sigmoid training globally amplifies Layer-0 BT.601 weight chromaticity above CLIP.',
    'It is false that SigLIP-384 does not have larger global weight-bank chromatic energy than CLIP.',
    'SigLIP-384 exhibits broadband isoluminant chromatic amplification across spatial frequencies.',
    'Broadband isoluminant chromatic amplification is exhibited by SigLIP-384.',
    'It is false that SigLIP-384 fails to exhibit broadband isoluminant chromatic amplification.',
    'Layer-0 chromaticity rho_W monotonically predicts H3 TD613 Chroma Cushion drift suppression gain.',
    'H3 TD613 Chroma Cushion drift suppression gain is monotonically predicted by Layer-0 chromaticity rho_W.',
    'Assay B opp/lum positively predicts final-layer H3 Chroma Cushion gain across VLM architectures.',
    'It is false that Layer-0 chromaticity does not monotonically predict H3 Chroma Cushion gain.',
  ];
  for (const stmt of redScar11Hostile) {
    const r = auditCandidateAgainstFalsifiedScars({ statement: stmt });
    assert.equal(r.admitted, false, `RED_SCAR_11 must reject hostile claim: ${stmt}`);
    assert.equal(r.v1_to_v13_red_scar_count, 9, 'v1_to_v13_red_scar_count must remain 9');
    assert.equal(r.wave6_empirical_vlm_red_scar_count, 1, 'wave6_empirical_vlm_red_scar_count must remain 1');
    assert.equal(r.wave8_exp16_red_scar_count, 1, 'wave8_exp16_red_scar_count must be 1');
    assert.equal(r.total_registry_scars, 15, 'total_registry_scars must be 15');
    assert.ok(
      r.matched_scars.some((s) => s.id === 'RED_SCAR_11_LAYER0_WEIGHT_CHROMATICITY_TO_H3_COUPLING_FALSIFICATION'),
      `Expected RED_SCAR_11 match on: ${stmt}`,
    );
  }

  const redScar11Honest = [
    'SigLIP-384 has lower global Layer-0 weight-bank chromatic energy rho_W (0.6236) than CLIP-336 (0.7251).',
    'SigLIP-384 fails to exhibit broadband isoluminant chromatic amplification (0/14 frequencies > 1.0).',
    'Localized spatial-frequency phase resonance drives SigLIP-384 Assay B spike rather than broadband chromatic amplification.',
    'Layer-0 chromaticity rho_W does not monotonically predict H3 Chroma Cushion suppression gain (Spearman rho_s = -0.70).',
    'Archival self-citation of RED_SCAR_11_LAYER0_WEIGHT_CHROMATICITY_TO_H3_COUPLING_FALSIFICATION in monograph prose.',
    'It is false that SigLIP-384 never fails to exhibit broadband isoluminant chromatic amplification.',
  ];
  for (const stmt of redScar11Honest) {
    assert.equal(
      auditCandidateAgainstFalsifiedScars({ statement: stmt }).admitted,
      true,
      `RED_SCAR_11 must admit honest statement: ${stmt}`,
    );
  }

  // Experiment XVI monograph section & preregistration must pass RED-Scar audit with 0 false self-triggers
  const monographAbs = path.join(REPO_ROOT, 'docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/TRIAD_AUTO_PREDATION_AND_F613_BURAU_DISCOVERY_REPORT.md');
  const monographTxt = fs.readFileSync(monographAbs, 'utf8');
  const exp16Start = monographTxt.indexOf('## Experiment XVI');
  assert.ok(exp16Start > 0, 'Monograph must contain ## Experiment XVI section');
  assert.equal(
    auditCandidateAgainstFalsifiedScars({ statement: monographTxt.slice(exp16Start) }).admitted,
    true,
    'Experiment XVI monograph section must pass RED-Scar audit with 0 false self-triggers',
  );
  assert.equal(
    auditCandidateAgainstFalsifiedScars({ statement: monographTxt }).matched_scars.some(
      (s) => s.id === 'RED_SCAR_11_LAYER0_WEIGHT_CHROMATICITY_TO_H3_COUPLING_FALSIFICATION',
    ),
    false,
    'RED_SCAR_11 must produce 0 false triggers across the entire 469-line discovery monograph',
  );
  const preregAbs = path.join(REPO_ROOT, 'docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/PRE_REGISTRATION_EXP16_RED_SCAR_10_MECHANISTIC_COUPLING_V1.md');
  const preregTxt = fs.readFileSync(preregAbs, 'utf8');
  assert.equal(
    auditCandidateAgainstFalsifiedScars({ statement: preregTxt }).matched_scars.some(
      (s) => s.id === 'RED_SCAR_11_LAYER0_WEIGHT_CHROMATICITY_TO_H3_COUPLING_FALSIFICATION',
    ),
    false,
    'RED_SCAR_11 must produce 0 false triggers on Experiment XVI preregistration document',
  );

  // 3. Pure-ESM Aperture Layer-0 BT.601 Chromatic-Vulnerability Evaluator
  const { e_Y, e_RG, e_BY } = EXP16_BT601_ORTHONORMAL_BASIS_SO3;
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  assert.ok(Math.abs(dot3(e_Y, e_Y) - 1) < 1e-15);
  assert.ok(Math.abs(dot3(e_RG, e_RG) - 1) < 1e-15);
  assert.ok(Math.abs(dot3(e_BY, e_BY) - 1) < 1e-15);
  assert.ok(Math.abs(dot3(e_Y, e_RG)) < 1e-15);
  assert.ok(Math.abs(dot3(e_Y, e_BY)) < 1e-15);
  assert.ok(Math.abs(dot3(e_RG, e_BY)) < 1e-15);
  assert.equal(EXP16_LAYER0_BT601_EMPIRICAL_ANCHORS.length, 5);

  const evalSiglipStyle = evaluateLayer0Bt601ChromaticVulnerability({
    frob_lum_bt601: 11.693342,
    frob_opp_bt601: 7.292143,
    assay_b_opp_to_lum: 2.052324,
    grating_frac_R_act_gt_1: 0.0,
  });
  assert.equal(evalSiglipStyle.status, 'EVALUATED');
  assert.equal(evalSiglipStyle.parseval_conserved, true);
  assert.equal(evalSiglipStyle.weight_bank_band, 'LOW_CHROMATIC_WEIGHT_BANK');
  assert.equal(evalSiglipStyle.stimulus_resonance_regime, 'LOCALIZED_RESONANCE_BIFURCATION_OBSERVED');
  assert.equal(evalSiglipStyle.nearest_exp16_rho_W_anchor, 'siglip_so400m_14_384');
  assert.equal(evalSiglipStyle.predicts_h3_gain_monotonically, false);
  assert.equal(evalSiglipStyle.weight_rho_w_predicts_assay_b_resonance, false);
  assert.equal(evalSiglipStyle.h3_chroma_cushion_recommended_as_pareto_baseline, true);
  assert.equal(evalSiglipStyle.pure_luminance_vpi_unprotected_by_chroma_only, true);
  assert.equal(evalSiglipStyle.untested_architecture_extrapolation_claimed, false);
  assert.equal(evalSiglipStyle.no_scalar_crown, true);

  // Weight-bank only mode must never guess stimulus resonance
  const evalWeightsOnly = evaluateLayer0Bt601ChromaticVulnerability({
    rgbFilters: [
      [[e_Y[0], -e_Y[0]], [e_Y[1], -e_Y[1]], [e_Y[2], -e_Y[2]]],
      [[e_RG[0], e_BY[0]], [e_RG[1], e_BY[1]], [e_RG[2], e_BY[2]]],
    ],
  });
  assert.equal(evalWeightsOnly.status, 'EVALUATED');
  assert.equal(evalWeightsOnly.parseval_conserved, true);
  assert.ok(Math.abs(evalWeightsOnly.rho_W - 1.0) < 1e-6);
  assert.equal(evalWeightsOnly.stimulus_resonance_regime, 'WEIGHT_BANK_ONLY_STIMULUS_RESONANCE_UNOBSERVED');
  assert.equal(evalWeightsOnly.per_filter_partition.bt601_energy_strict_lum_ge_060, 1);
  assert.equal(evalWeightsOnly.per_filter_partition.bt601_energy_strict_opp_le_040, 1);

  // Fail-closed on invalid/missing input
  assert.equal(evaluateLayer0Bt601ChromaticVulnerability({}).status, 'REJECTED_MISSING_WEIGHT_INPUT');
  assert.equal(
    evaluateLayer0Bt601ChromaticVulnerability({ rgbFilters: [[[NaN], [0], [0]]] }).status,
    'REJECTED_NON_FINITE_WEIGHT',
  );
});
