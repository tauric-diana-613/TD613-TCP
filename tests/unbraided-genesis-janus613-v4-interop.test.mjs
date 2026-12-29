import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  verifyArtinBraidAuthorization,
} from '../app/engine/td613-cochain-braid-custody.js';
import {
  evaluateAiaCellularSheafCohomology,
  evaluateGeneralCycleHodgeWedge,
} from '../app/engine/td613-cellular-sheaf-gluing-kernel.js';
import { ReceiverCumulativeKnowledgeLedger } from '../app/engine/td613-cross-enclave-synergy-ledger.js';
import {
  evaluateContinuousHermitianChebyshevKpm,
  evaluateSpacetimeTropicalAndQ3Quorum,
} from '../app/engine/td613-supermoire-wht-kpm-scaling.js';
import { JANUS613_V3_AIRLOCK } from '../app/engine/td613-janus613-v3-coupled-engine.js';
import {
  UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA,
  splitAndVerifyBraidBoundJanusVaultV4,
  auditCellularSheafHodgeWedgeBridge,
  auditHypergraphCollusionEgressBridge,
  runUnbraidedJanusV4CoevolutionBridge,
} from '../app/engine/td613-unbraided-janus-coupled-bridge.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('UJ-1a/b/c: Cochain vault rejects empty/duplicate edges & Dehornoy holds on budget overflow', () => {
  const emptyRes = accessOneCocycleVault({ vault: { modulus_q: '257', edge_shares: [] } });
  assert.equal(emptyRes.admitted, false);
  assert.equal(emptyRes.disposition, 'REJECT_EMPTY_OR_UNDERSIZED_VAULT');
  assert.equal(emptyRes.secret_disclosed, false);

  const validVault = createOneCocycleEdgeVault({ secret: 173n, modulusQ: 257n, cycleLengthM: 4 });
  const dupVaultRes = accessOneCocycleVault({
    vault: {
      modulus_q: '257',
      edge_shares: [
        validVault.edge_shares[0],
        validVault.edge_shares[0],
        validVault.edge_shares[0],
        validVault.edge_shares[0],
      ],
    },
  });
  assert.equal(dupVaultRes.admitted, false);
  assert.equal(dupVaultRes.disposition, 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES');

  const dupIdsRes = accessOneCocycleVault({
    vault: validVault,
    requestedEdgeIds: ['e_0_1', 'e_0_1', 'e_0_1', 'e_0_1'],
  });
  assert.equal(dupIdsRes.admitted, false);
  assert.equal(dupIdsRes.disposition, 'REJECT_DUPLICATE_OR_INCOMPLETE_CYCLE_EDGES');

  const budgetRes = verifyArtinBraidAuthorization({
    observedWord: [1, 2, 1],
    expectedWord: [2, 1, 2],
    strandCountN: 4,
    maxSteps: 1,
  });
  assert.equal(budgetRes.admitted, false);
  assert.equal(budgetRes.reduction_terminated, false);
  assert.equal(budgetRes.disposition, 'HOLD_BRAID_REDUCTION_STEP_BUDGET_EXCEEDED');
});

test('UJ-2a/b & General C_5 Hodge Wedge: NaN rejected, twisted path-transport weighted residual exact, C_5 Hodge < 1e-12', () => {
  const nanRes = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: { kind: 'NAN_TEST', edge_1_cochain: [1, Number.NaN, -1] },
  });
  assert.equal(nanRes.admitted, false);
  assert.equal(nanRes.classification, 'INVALID_NON_FINITE_COCHAIN_INPUT');
  assert.equal(nanRes.h1_nontrivial, true);

  const twistedObstruction = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: {
      kind: 'TWISTED_UNIT_PRODUCT',
      edge_1_cochain: [1, -1],
      cycle_holonomy_weights: [2, 0.5],
    },
  });
  assert.equal(twistedObstruction.classification, 'NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION');
  assert.equal(twistedObstruction.h1_nontrivial, true);
  assert.ok(Math.abs(twistedObstruction.weighted_cycle_residual - (-0.5)) < 1e-12);

  const twistedExact = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
    cochainComplex: {
      kind: 'TWISTED_EXACT_COBOUNDARY',
      edge_1_cochain: [1, -0.5],
      cycle_holonomy_weights: [2, 0.5],
    },
  });
  assert.equal(twistedExact.classification, 'GLOBAL_SECTION_H0_CONSISTENT');
  assert.equal(twistedExact.h1_nontrivial, false);
  assert.ok(Math.abs(twistedExact.weighted_cycle_residual) < 1e-12);

  const c5Wedge = evaluateGeneralCycleHodgeWedge({
    cycleLengthM: 5,
    edgeCochain: [0.6, 0.2, 0.9, 0.3, 0.5],
    modulusQ: 613,
  });
  assert.equal(c5Wedge.admitted, true);
  assert.equal(c5Wedge.hodge_orthogonality_exact, true);
  assert.ok(c5Wedge.hodge_orthogonality_residual_l2 < 1e-12);
  assert.equal(c5Wedge.rank_delta0_mod_q, 4);
  assert.equal(c5Wedge.rank_augmented_mod_q, 5);
  assert.equal(c5Wedge.h1_obstruction_detected_gfq, true);
});

test('UJ-3a/b: Transitive overlapping collusion clusters, shared hypergraph dep roots, and cluster-wide continual leakage', () => {
  const xorPop = [
    { secret: 0, obs: { r: 0, x: 0 }, weight: 1 },
    { secret: 0, obs: { r: 1, x: 1 }, weight: 1 },
    { secret: 1, obs: { r: 0, x: 1 }, weight: 1 },
    { secret: 1, obs: { r: 1, x: 0 }, weight: 1 },
  ];
  const ledger = new ReceiverCumulativeKnowledgeLedger();
  ledger.registerCollusionCluster('C1', ['s1', 's2']);
  ledger.registerCollusionCluster('C2', ['s2', 's3']);
  const r1 = ledger.evaluateAndRecordRelease({ receiverId: 's1', releaseId: 'r1', channelKey: 'r', jointPopulationRows: xorPop });
  assert.equal(r1.admitted, true);
  const restored = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledger.serializeCheckpoint());
  const r2 = restored.evaluateAndRecordRelease({ receiverId: 's3', releaseId: 'r2', channelKey: 'x', jointPopulationRows: xorPop });
  assert.equal(r2.admitted, false);
  assert.equal(r2.disposition, 'HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE');
  assert.deepEqual(r2.transitive_collusion_members, ['s1', 's2', 's3']);

  const c15 = auditHypergraphCollusionEgressBridge();
  assert.equal(c15.all_verified, true);
  assert.equal(c15.uj3a_transitive_overlap_blocked, true);
  assert.equal(c15.hypergraph_shared_root_synergy_blocked, true);
  assert.equal(c15.uj3b_cluster_continual_leakage_blocked, true);
  assert.equal(c15.plane_ab_custodian_non_withholding_enforced, true);
});

test('UJ-4a/b: KPM rejects NaN Hermitian matrices & Tropical rejects negative cap_wei/balance_wei', () => {
  const kpmNan = evaluateContinuousHermitianChebyshevKpm({
    domainType: 'CONTINUOUS_HERMITIAN_OPERATOR',
    matrix: [[1, Number.NaN], [Number.NaN, 1]],
  });
  assert.equal(kpmNan.admitted, false);
  assert.equal(kpmNan.disposition, 'REJECT_NON_FINITE_OPERATOR_MATRIX');

  const negTrop = evaluateSpacetimeTropicalAndQ3Quorum({
    rpcEndpoints: ['r1', 'r2', 'r3', 'r4'],
    failProneSets: [['r1'], ['r2'], ['r3'], ['r4']],
    allowanceEvents: [
      { from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 500n },
      { from: 'EOA', to: 'SPENDER', block: 11, cap_wei: -400n, balance_wei: 500n },
    ],
  });
  assert.equal(negTrop.admitted, false);
  assert.equal(negTrop.disposition, 'REJECT_NEGATIVE_ALLOWANCE_VALUE');
  assert.equal(negTrop.spacetime_tropical_allowance.negative_allowance_rejected, true);
  assert.equal(negTrop.spacetime_tropical_allowance.tropical_min_plus_drain_wei, null);
});

test('COUPLED-13..COUPLED-16 & UJ-5/6/7: Full bridge equilibrium, strict pre-NEMESIS airlock, and Chamber XII seam propagation', async () => {
  const c13 = splitAndVerifyBraidBoundJanusVaultV4();
  assert.equal(c13.all_verified, true);
  assert.equal(c13.yang_baxter_reconstructed, true);
  assert.equal(c13.crossing_reversal_same_sn_blocked, true);

  const c14 = auditCellularSheafHodgeWedgeBridge();
  assert.equal(c14.all_verified, true);

  const c16 = runUnbraidedJanusV4CoevolutionBridge();
  assert.equal(c16.all_verified, true);
  assert.equal(c16.operator_grammar_size, 18);
  assert.equal(c16.final_state, 'UNSAT_UNBRAIDED_JANUS_V4_EQUILIBRIUM_SADDLE');
  assert.equal(c16.nemesis_offline_cap01_cap06_mode, 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED');
  assert.equal(c16.chamber_coupling.all_chambers_coupled, true);

  // UJ-6: Airlock V3 MUST throw BEFORE invoking nemesisProbeRunner!
  let callbackInvoked = false;
  assert.throws(() => {
    runUnbraidedJanusV4CoevolutionBridge({
      context: { ...JANUS613_V3_AIRLOCK, note: '[::1]:8545' },
      nemesisProbeRunner: () => {
        callbackInvoked = true;
        return { should_never_run: true };
      },
    });
  }, /AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL/);
  assert.equal(callbackInvoked, false);

  // Chamber XII Seam Router exposes all 4 new Stage 3 witnesses
  const seam = await runSymbioticFederatedSeamTraversal();
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch9_braid_bound_janus_vault_v4, true);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch6_general_cm_hodge_wedge_verified, true);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch10_transitive_hypergraph_synergy_verified, true);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_unbraided_janus_v4_18op_equilibrium, true);
});

test('Standalone engine POST /local-api/unbraided/janus-v4-bridge enforces 200 / 403 airlock / 400 wallet-secret refusal', async () => {
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });

  const okRes = await engine.handle('POST', '/local-api/unbraided/janus-v4-bridge', {
    case_digest_or_manifest: 'td613:unbraided-janus-v4:test-manifest',
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.json.ok, true);
  assert.equal(okRes.json.data.schema, `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:local-api`);
  assert.equal(okRes.json.data.all_verified, true);
  assert.equal(okRes.json.data.adversarial_capability_neq_operational_authorization, true);
  assert.equal(okRes.json.data.signing_authority, false);

  const airlockRes = await engine.handle('POST', '/local-api/unbraided/janus-v4-bridge', {
    context: { ...JANUS613_V3_AIRLOCK, operational_authorization: true },
  });
  assert.equal(airlockRes.status, 403);
  assert.equal(airlockRes.json.error_code, 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL');

  const secretRes = await engine.handle('POST', '/local-api/unbraided/janus-v4-bridge', {
    case_digest_or_manifest: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
  });
  assert.equal(secretRes.status, 400);
  assert.equal(secretRes.json.error_code, 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT');
});

test('Static purity scan: td613-unbraided-janus-coupled-bridge.js has zero node:*, zero Buffer, zero offline-archive imports', () => {
  const src = fs.readFileSync(path.join(REPO_ROOT, 'app/engine/td613-unbraided-janus-coupled-bridge.js'), 'utf8');
  assert.equal(/\bnode:[a-z0-9_-]+/i.test(src), false, 'Must not import node:*');
  assert.equal(/\bBuffer\b/.test(src), false, 'Must not reference Buffer');
  assert.equal(/\b(?:import|from)\s+['"][^'"]*research\/offline-archives/.test(src), false, 'Must not import research/offline-archives');
});
