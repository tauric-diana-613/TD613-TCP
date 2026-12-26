import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  HOUSE_OF_MANY_ADDRESSES_ANNEX,
  runExecutableCrosswalkVerification,
  SYNTHETIC_WALLET_PROFILES,
  buildSyntheticCartographyMap,
  evaluatePlantedDistinctionObservatory,
  buildTenAdversarialFalsificationFixtures,
  runSyntheticCascadeIntervention,
  compareIdenticalAbiImplementations,
  compareIdenticalEffectDifferentCauses,
  runBoundedContractModelCheck,
  buildInspectableApprovalExplanation,
  evaluateFiniteDescent,
  evaluateParetoAdaptiveAcquisition,
  runHolonomicLoopExperiment,
  runExactXorSynergyWitness,
  runMultiReceiverCompositionSuite,
  generateAdaptiveCounterworldExercise,
  computeApprenticeshipMetrics,
  compileCounterpartyOracleLedger,
  sealSyntheticFoundryWorld,
  querySealedFoundryOracle,
  runBlindFoundryClassifier,
  revealAndScoreFoundryWorld,
  runMandatoryEndToEndSyntheticExam,
  runAllHouseComparativeExperiments,
  renderEquivalencePartitionSvg,
  renderSynchronizedCascadeClockSvg,
  renderHolonomyRouteGraphSvg,
  renderCompositionMatrixSvg,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';
import {
  RECEIVER_CLASSES,
  RESERVED_SUCCESSOR_MODALITY,
  auditDerivationProvenanceRelease,
  exportHousePublicEvidencePacket,
} from '../app/engine/recon-salon-v3/observatory/symbiotic-packets.js';
import {
  SESSION_LIFECYCLE_STATES,
  createCustodyLifecycle,
  executeFourWayCustodyExit,
} from '../app/engine/recon-salon-v3/observatory/custody-exit.js';
import { BIP39_ENGLISH_WORDLIST_SHA256 } from '../native/house-secret-boundary/bip39-english-wordlist.mjs';
import {
  ripemd160Pure,
  verifyPublishedCryptoVectors,
} from '../native/house-secret-boundary/crypto-profiles.mjs';
import { verifyReleaseManifest } from '../native/house-secret-boundary/manifest.mjs';
import { runSyntheticNativeBoundaryQualification } from '../native/house-secret-boundary/synthetic-harness.mjs';

const root = process.cwd();

test('Constitutional reconciliation, reserved successor posture & zero browser Node builtins', () => {
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.external_third_party_mnemonics_prohibited, true);
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.live_signing_and_broadcast_prohibited, true);
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.western_horizon_empirical_credit, 0);
  assert.equal(HOUSE_OF_MANY_ADDRESSES_ANNEX.operator_baseline_personal_observation, 'PENDING_EXPLICIT_OPERATOR_ATTESTATION');

  // Preserve predecessor RESERVED slot for non-synthetic/live signing
  assert.equal(RESERVED_SUCCESSOR_MODALITY.authorized, false);
  assert.equal(RESERVED_SUCCESSOR_MODALITY.implemented, false);
  assert.equal(RESERVED_SUCCESSOR_MODALITY.externalWalletCredentialsProhibited, true);

  // Confirm all HMA pure-ESM modules and Room annex contain zero node:* imports or banned tokens
  const hmaDir = path.join(root, 'app', 'engine', 'recon-salon-v3', 'house-of-many-addresses');
  for (const fname of fs.readdirSync(hmaDir)) {
    if (!fname.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(hmaDir, fname), 'utf8');
    assert.doesNotMatch(src, /from\s+['"]node:/, `${fname} must be pure browser/Node ESM without node:* imports`);
  }

  const roomsSrc = fs.readFileSync(path.join(root, 'app', 'wild-field', 'recon-salon', 'house-of-many-addresses-rooms.js'), 'utf8');
  for (const re of [
    /\b(Operahouse|The Midnight Line|Latifa 3D|Whistleblower|GPT-6 Leak|Tawanna|Atilla|O'Malley|Latifa)\b/i,
    /\b(bip39|seed_phrase|mnemonic_phrase|xprv|wif_key)\b/i,
    /anthropic-dangerous-direct-browser-access/i,
    /9B07D8B|X6ZNK5NO51|Khona\u200Clit-po|\u{10D613}/u,
  ]) {
    assert.doesNotMatch(roomsSrc, re, `Forbidden presentation/OPSEC token matched ${re}`);
  }
});

test('Executable TD613 Estate Crosswalk runs and passes all 8 subsystem verification probes', async () => {
  const crosswalk = await runExecutableCrosswalkVerification();
  assert.equal(crosswalk.all_executable_probes_passed, true);
  assert.equal(crosswalk.probes.length, 8);
  assert.equal(crosswalk.western_horizon_empirical_credit, 0);
  for (const p of crosswalk.probes) {
    assert.equal(p.passed, true, `Crosswalk probe failed: ${p.id}`);
  }
});

test('Native isolated cryptography: 16 official published vectors + pure RIPEMD-160 + verified manifest', () => {
  assert.equal(BIP39_ENGLISH_WORDLIST_SHA256, '2f5eed53a4727b4bf8880d8f3f199efc90e58503646d9ff8eff3a2ed3b24dbda');
  assert.equal(ripemd160Pure(Buffer.from('')).toString('hex'), '9c1185a5c5e9fc54612808977ee8f548b2258d31');
  assert.equal(ripemd160Pure(Buffer.from('abc')).toString('hex'), '8eb208f7e05d987a9b044a8e98c6b087f15a0bfc');

  const vec = verifyPublishedCryptoVectors();
  assert.equal(vec.all_passed, true);
  assert.equal(vec.vector_count, 16);

  const manVerify = verifyReleaseManifest();
  assert.equal(manVerify.verified, true, `Manifest invalid: ${JSON.stringify(manVerify)}`);
});

test('Live OS-authenticated separate-process IPC secret boundary qualification & negative controls', async () => {
  const qual = await runSyntheticNativeBoundaryQualification();
  assert.equal(qual.passed, true, `Native IPC qualification failed: ${JSON.stringify(qual)}`);
  assert.equal(qual.tamper_rejected, true);
  assert.equal(qual.debugger_rejected, true);
  assert.equal(qual.dev_server_rejected, true);
  assert.equal(qual.error_indistinguishability_passed, true);
  assert.equal(qual.passphrase_divergence_passed, true);
  assert.equal(qual.multi_profile_collision_dedup_passed, true);
  assert.equal(qual.real_credentials_used, false);
  assert.equal(qual.universal_noninterference_claimed, false);
});

test('Receiver-relative disclosure boundary: OPERATOR_SECRET_MATERIAL blocked in Vault & WWW relabeling refused', async () => {
  const vaultAttempt = await exportHousePublicEvidencePacket({
    receiverClass: RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT,
    includeSecretMaterialAttempt: true,
    secretFixtureTokens: ['SYNTH_PHRASE_TOKEN_99'],
  });
  assert.equal(vaultAttempt.blocked, true);
  assert.equal(vaultAttempt.export_allowed, false);
  assert.ok(!JSON.stringify(vaultAttempt).includes('SYNTH_PHRASE_TOKEN_99'));

  const nodeTagAttempt = await exportHousePublicEvidencePacket({
    receiverClass: RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT,
    relationships: [{ relationshipId: 'rel_secret', dataClass: 'OPERATOR_SECRET_MATERIAL' }],
  });
  assert.equal(nodeTagAttempt.blocked, true);
  assert.equal(nodeTagAttempt.export_allowed, false);

  const relabelAudit = auditDerivationProvenanceRelease({
    relationships: [{ relationshipId: 'rel_priv_1', dataClass: 'DERIVATION_PROVENANCE_PRIVATE', sourceScope: 'WWW', relabelToWww: true }],
  }, { receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT });
  assert.equal(relabelAudit.passed, false);
  assert.ok(relabelAudit.violation_categories.includes('PROHIBITED_WWW_RELABELING'));

  const secretCountAudit = auditDerivationProvenanceRelease({
    relationships: [{ relationshipId: 'rel_pub', dataClass: 'EXTENDED_PUBLIC_CLUSTER', sourceScope: 'WWW', secretDependentCount: 7 }],
  }, { receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT });
  assert.equal(secretCountAudit.passed, false);
  assert.ok(secretCountAudit.violation_categories.includes('SECRET_DEPENDENT_COUNT_BLOCKED'));

  const cleanExport = await exportHousePublicEvidencePacket({
    caseTitle: 'Clean Synthetic Snapshot',
    publicDocs: [{ id: 'pub_1', title: 'Public Synth Snapshot', text: 'Synthetic public address log' }],
    relationships: [{ relationshipId: 'rel_pub_1', dataClass: 'EXTENDED_PUBLIC_CLUSTER', sourceScope: 'WWW' }],
    receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
  });
  assert.equal(cleanExport.blocked, false);
  assert.equal(cleanExport.export_allowed, true);
  assert.equal(cleanExport.raw_text_exported, false);
  assert.equal(cleanExport.empirical_replication_count, 0);
  assert.equal(cleanExport.release_authority, false);
});

test('Four-Way Custody Exit terminates registered local boundaries and distinguishes all 4 postconditions', async () => {
  const lifecycle = createCustodyLifecycle();
  let stoppedReason = null;
  lifecycle.registerLocalBoundary({
    stop(reason) { stoppedReason = reason; },
  });

  const exitOut = await executeFourWayCustodyExit({
    lifecycle,
    exitReason: 'VERIFIED_EXIT',
    locationProtocol: 'file:',
    externalReceiversPreviouslyNotified: ['PUBLIC_RPC_PROVIDER'],
    localStore: {},
    sessionStore: {},
  });

  assert.equal(stoppedReason, 'VERIFIED_EXIT');
  assert.equal(exitOut.postconditions.localCleanup.complete, true);
  assert.equal(exitOut.postconditions.localCleanup.generationTransition.currentGeneration, 2);
  assert.equal(exitOut.postconditions.privateProcessTermination.attempted, true);
  assert.equal(exitOut.postconditions.privateProcessTermination.status, 'TERMINATED_CLEANLY');
  assert.equal(exitOut.postconditions.hostedSessionReconciliation.resultingLifecycleState, SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE);
  assert.equal(exitOut.postconditions.residualExternalNotice.externalReceiversNotifiedCount, 1);
  assert.equal(exitOut.postconditions.residualExternalNotice.universalPhysicalErasureClaimed, false);
  assert.equal(exitOut.residualAudit.passed, true);
});

test('Local exit reports unsupported or unconfirmed termination accurately', async () => {
  const lifecycle = createCustodyLifecycle();
  lifecycle.registerLocalBoundary({});
  lifecycle.registerLocalBoundary({ terminate: async () => ({ terminated: false }) });
  lifecycle.registerLocalBoundary({ terminate: async () => ({ terminated: true }) });
  const report = await lifecycle.terminateLocalBoundaries('VERIFIED_EXIT');
  assert.equal(report.terminatedCount, 1);
  assert.equal(report.unresolvedCount, 2);
  assert.equal(report.status, 'TERMINATION_UNRESOLVED');
});

test('Generative Cartographer, Paired-World Observatory, Contract Lab, Finite Descent & Pareto 4D', async () => {
  assert.equal(SYNTHETIC_WALLET_PROFILES.length, 9);
  const map = buildSyntheticCartographyMap({
    selectedProfileIds: SYNTHETIC_WALLET_PROFILES.map((p) => p.id),
  });
  assert.ok(map.multi_profile_collisions >= 2);
  assert.equal(map.all_derivations_exhausted, false);
  assert.equal(map.hidden_high_gap_missed_under_current_budget, true);

  const paired = evaluatePlantedDistinctionObservatory({ expandedGap37Observed: false });
  assert.equal(paired.exact_identification_achieved, false);
  assert.ok(paired.paired_counterexample_twins?.length === 2);

  const abi = compareIdenticalAbiImplementations();
  assert.equal(abi.behavioral_divergence_detected, true);
  const eff = compareIdenticalEffectDifferentCauses();
  assert.equal(eff.log_only_identifiable, false);
  assert.equal(eff.competing_causes.length, 3);

  const mcSafe = runBoundedContractModelCheck({ invariant: 'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW' });
  assert.equal(mcSafe.status, 'BOUNDED_VERIFIED_WITHIN_LIMITS');
  const mcReach = runBoundedContractModelCheck({ invariant: 'NO_CASCADE_EVER_REACHABLE' });
  assert.equal(mcReach.status, 'INVARIANT_VIOLATED_COUNTEREXAMPLE_FOUND');
  assert.ok(mcReach.counterexample.trace.length >= 2);

  const approvalDemo = buildInspectableApprovalExplanation();
  assert.equal(approvalDemo.live_signing_available, false);
  assert.equal(approvalDemo.execution_authority_granted, false);

  // MUS when constraints conflict
  const unsat = evaluateFiniteDescent({
    hypotheses: [{ id: 'H1', target: 'A', features: { x: 1, y: 1 } }],
    admittedObservations: [{ feature: 'x', value: 1 }, { feature: 'y', value: 2 }],
  });
  assert.equal(unsat.status, 'MODEL_CONFLICT_UNSAT');
  assert.ok(unsat.minimal_contradictory_subset.some((o) => o.feature === 'y'));

  // Pareto 4D minimax invariance under misspecified priors
  const pareto = evaluateParetoAdaptiveAcquisition({
    survivingHypotheses: [
      { id: 'W1', target: 'T_RARE', features: { c: 'A', m: 'X' } },
      { id: 'W2', target: 'T_COM', features: { c: 'A', m: 'Y' } },
      { id: 'W3', target: 'T_OTHER', features: { c: 'B', m: 'Z' } },
    ],
    candidateProbes: [
      { id: 'P_CHEAP', feature: 'c', computeCost: 1, disclosureCost: 2.5 },
      { id: 'P_MINIMAX', feature: 'm', computeCost: 2, disclosureCost: 0.2 },
    ],
    priorMode: 'MISSPECIFIED',
  });
  assert.ok(pareto.minimax_best_ids.includes('P_MINIMAX'));
});

test('All Comparative Architecture Experiments (Exp 1-4), Holonomy Bifurcation, XOR Composition, 10 Traps & Mandatory E2E Twin', async () => {
  const ten = await buildTenAdversarialFalsificationFixtures();
  assert.equal(ten.reorg_invalidation_triggered, true);
  assert.equal(ten.provider_independence.shared_upstream_detected, true);
  assert.equal(ten.censoring_status, 'RIGHT_CENSORED_RESPONSE_UNRESOLVED');

  const interv = runSyntheticCascadeIntervention({ observationCutoffBeforeDelay: true });
  assert.equal(interv.observed_outcome, 'UNRESOLVED_RIGHT_CENSORED');
  assert.equal(interv.exact_mechanism_identified, false);

  const loop = runHolonomicLoopExperiment();
  assert.equal(loop.bifurcation_theorem_witnessed, true);
  assert.equal(loop.epistemic_fiber_audit.classification, 'PATH_DEPENDENCE_NON_INVERTIBLE_MONOID');
  assert.equal(loop.gauge_fiber_audit.classification, 'VERIFIED_FINITE_TRANSPORT_HOLONOMY');
  assert.equal(loop.gauge_fiber_audit.loop_order, 3);
  assert.equal(loop.flat_control_audit.classification, 'TRIVIAL_FLAT_TRANSPORT');

  const xor = runExactXorSynergyWitness();
  assert.equal(xor.individually_zero_jointly_complete, true);
  const comp = runMultiReceiverCompositionSuite();
  assert.equal(comp.estate_expressiveness_audit.prototype_verified, true);

  // WeakMap oracle isolation & counterworld twin proof
  const primary = await sealSyntheticFoundryWorld({ familyId: 'MANDATORY_E2E_SYNTHETIC_EXAM', seed: 101 });
  const twin = await sealSyntheticFoundryWorld({ familyId: 'MANDATORY_E2E_DEFEATING_COUNTERWORLD', seed: 102 });
  assert.equal(JSON.stringify(primary.initial_observations), JSON.stringify(twin.initial_observations));
  const initCls = runBlindFoundryClassifier(primary, primary.initial_observations);
  assert.equal(initCls.abstained, true);
  assert.equal(primary.ground_truth_accessible_to_classifier, false);

  // Budget denial test on blind oracle
  const unpermitted = querySealedFoundryOracle(primary, 'nonexistent_probe_feature');
  assert.equal(unpermitted.admitted, false);
  const revealed = await revealAndScoreFoundryWorld(primary, {
    operatorPrediction: { answer: 'BLINDED_AMOUNT_WINDOW_CASCADE', probability: 0.8 },
    classifierOutput: initCls,
  });
  assert.equal(revealed.commitment_verified, true);
  assert.equal(revealed.commitment_establishes_truth_or_ownership, false);

  // Targeted counterworld exercise & Brier score edge
  const ex = generateAdaptiveCounterworldExercise('RECEIPT_DEBT_DOUBLE_COUNT');
  assert.equal(ex.single_case_competency_verdict, null);
  const m = computeApprenticeshipMetrics({ trials: [] });
  assert.equal(m.sample_size, 0);

  const ledger = compileCounterpartyOracleLedger({
    statements: [{ id: 's1', availability: 'UNAVAILABLE_MISSING', statement_text: 'should be nulled' }],
  });
  assert.equal(ledger.unavailable_missing_count, 1);
  assert.equal(ledger.statements[0].statement_text, null);

  const e2e = await runMandatoryEndToEndSyntheticExam();
  assert.equal(e2e.passed, true);

  const all = await runAllHouseComparativeExperiments();
  assert.equal(all.all_passed, true);
  assert.equal(all.western_horizon_empirical_credit, 0);

  // Visual geometry Quiet Mode & zero secret encoding
  const svgs = [
    renderEquivalencePartitionSvg({ hypotheses: [{ id: 'H1', target: 'T1' }, { id: 'H2', target: 'T2' }], survivingIds: ['H1', 'H2'], quietMode: true }),
    renderSynchronizedCascadeClockSvg({ records: ten.active_records, invalidatedIds: ten.invalidated_by_reorg_ids, censoringStatus: ten.censoring_status, quietMode: true }),
    renderHolonomyRouteGraphSvg({ loopExperiment: loop, quietMode: true }),
    renderCompositionMatrixSvg({ compositionSuite: comp, quietMode: true }),
  ];
  for (const svg of svgs) {
    assert.ok(svg.includes('<svg') && svg.includes('is-quiet') && svg.includes('role="img"'));
  }
});

test('Local approval chain signs and commits state transitions with independently verifiable receipts', async () => {
  const { createLocalApprovalChain } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/local-approval-chain.js');
  const c = await createLocalApprovalChain();
  assert.equal(c.snapshot().allowance, '0');
  const approved = await c.approve('100');
  assert.equal(approved.allowance, '100');
  const receipt = approved.receipts[0];
  assert.equal(receipt.before, '0');
  assert.equal(receipt.after, '100');
  assert.equal(receipt.tx.previous, approved.genesis);
  const fromHex = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
  const pub = await crypto.subtle.importKey('raw', fromHex(approved.public_key), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const verify = tx => crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, fromHex(receipt.signature), new TextEncoder().encode(JSON.stringify(tx)));
  assert.equal(await verify(receipt.tx), true);
  assert.equal(await verify({ ...receipt.tx, amount: '101' }), false);
  await assert.rejects(c.approve('-1'), /AMOUNT_OUT_OF_RANGE/);
  assert.equal(c.snapshot().block_height, 1);
  const [changed, revoked] = await Promise.all([c.approve('50'), c.approve('0')]);
  assert.equal(changed.allowance, '50');
  assert.equal(revoked.allowance, '0');
  assert.equal(revoked.block_height, 3);
  assert.equal(revoked.receipts[2].tx.previous, revoked.receipts[1].block_hash);
  assert.equal(await c.verifyHistory(), true);
  revoked.receipts[0].tx.amount = '999';
  assert.equal(await c.verifyHistory(), true);
  const independent = await createLocalApprovalChain();
  assert.notEqual(independent.snapshot().session, revoked.session);
  assert.equal(independent.snapshot().block_height, 0);
});

test('One-button clues rank attributed hints without promoting them into observations', async () => {
  const { reconstructLocalClues } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/local-clue-workbench.js');
  const hints = reconstructLocalClues('hint: transaction_relation=separate\nhint: explicit_time_condition=present');
  assert.equal(hints.candidates.length, 6);
  assert.equal(hints.eliminated_count, 0);
  assert.equal(hints.candidates[0].matching_attributed_hints, 2);
  assert.ok(hints.next_clue.question);
  const partial = reconstructLocalClues('record: transaction_relation=separate\nrecord: linkage_evidence=present');
  assert.equal(partial.candidates.length, 2);
  assert.equal(partial.next_clue.feature, 'explicit_time_condition');
  const resolved = reconstructLocalClues('record: transaction_relation=separate\nrecord: linkage_evidence=present\nrecord: explicit_time_condition=present');
  assert.equal(resolved.status, 'UNIQUE_WITHIN_DECLARED_MODELS');
  assert.equal(resolved.external_evidence_verified, false);
  assert.equal(resolved.models_exhaustive, false);
  assert.equal(resolved.next_clue, null);
  assert.throws(() => reconstructLocalClues('unstructured invalid input'), /INVALID_EVIDENCE_FORMAT/);
  assert.throws(() => reconstructLocalClues('record: transaction_relation=same\nrecord: transaction_relation=separate'), /CONTRADICTORY_INPUT/);
});

test('THOMA-V34-R63..R66 (Pass-6): Math kernel hardening across finite-descent, frontier-kernel, upgrades & aperture', async () => {
  const {
    createIncrementalConstraintSolver,
    rankCryptanalyticContinuation,
  } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/finite-descent.js');
  const { evaluateContinualLeakageBound } = await import('../app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js');
  const { evaluateMultiEpochMoireAndLoschmidt, scanCorpusE6Triplets } = await import('../app/engine/recon-salon-v3/observatory/carbon-upgrades.js');
  const { calibrateSpyglassAperture, runLane2OutputReconstruction } = await import('../app/engine/recon-salon-v3/observatory/aperture-dual-recon.js');

  // R64/R65: -0 / +0 parity & string '1' vs number 1 disjointness across both evaluateFiniteDescent and solver
  const hyps = [
    { id: 'h1', target: 'A', features: { f: 1, z: -0 } },
    { id: 'h2', target: 'B', features: { f: '1', z: 0 } },
  ];
  const descent = evaluateFiniteDescent({
    hypotheses: hyps,
    admittedObservations: [{ feature: 'z', value: 0 }],
  });
  assert.deepEqual(descent.surviving_ids, ['h2']);
  const solver = createIncrementalConstraintSolver(hyps, 'target');
  const solverRes = solver.addConstraint('z', 0);
  assert.deepEqual(solverRes.surviving_ids, ['h2']);

  const rank = rankCryptanalyticContinuation({
    scope: 'CONTROLLED_SPECIMEN',
    hypotheses: [
      { id: 'h1', secret: 's1', weight: 1, observations: { a: 1 } },
      { id: 'h2', secret: 's2', weight: 1, observations: { a: '1' } },
    ],
    candidateProbes: [{ id: 'a', feature: 'a', computeCost: 1, disclosureCost: 0 }],
  });
  assert.equal(rank.ranked_probe_ids[0], 'a');

  // R66: log2-space continual leakage avoids Infinity on log2_bound and clamps probability_upper_bound
  const cl = evaluateContinualLeakageBound({ C: 2, T: 600, lambda: 200, n: 256 });
  assert.equal(Number.isFinite(cl.log2_bound), true);
  assert.equal(cl.probability_upper_bound, 1);

  // R63/R65: 0-threshold preserved in Moire & emergent 2-channel subset scan & Spyglass ragged guard
  const moireZero = await evaluateMultiEpochMoireAndLoschmidt({
    epochRows: [
      { epoch: 1, orientation: 1, localRegistry: 10, commensurationMismatch: 1, visibilityV: 0.7, distinguishabilityD: 0.5, w: 1, g: 0.5, t: 0.04, label: 'e1' },
      { epoch: 2, orientation: 1, localRegistry: 11, commensurationMismatch: 2, visibilityV: 0.7, distinguishabilityD: 0.5, w: 1, g: 0.5, t: 0.04, label: 'e2' },
    ],
    jumpThreshold: 0,
    commensurationThreshold: 0,
  });
  assert.ok(moireZero.registry);

  const e6 = await scanCorpusE6Triplets([
    { id: 'd1', text: 'Signal omega flows toward relay_alpha cleanly.' },
    { id: 'd2', text: 'Relay_alpha routes token to sink_beta cleanly.' },
  ]);
  assert.ok(e6);

  const spyRagged = calibrateSpyglassAperture({
    currentOperator: [[1, 0], [0]],
    observationNoiseCovariance: [[1, 0], [0, 1]],
    uncertaintyStatus: 'DECLARED_SPD',
    covarianceSpace: 'OBSERVATION_NOISE',
  });
  assert.notEqual(spyRagged.status, 'QUALIFIED');

  const lane2 = await runLane2OutputReconstruction({ probeVector: [1, 0] });
  assert.ok(lane2);
});
