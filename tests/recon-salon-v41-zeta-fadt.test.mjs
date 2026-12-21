import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_CRYPTANALYTIC_RESULT_TYPES,
  ATLAS_ZMIR_NAMESPACE,
  CRYPTANALYTIC_RESULT_TYPE_FAMILIES,
  CRYPTANALYTIC_RESULT_TYPE_REGISTRY,
  NON_EQUIVALENCE_LAWS,
  PERMISSION_TUPLE_COORDINATES,
  ZETA_BO_NAMESPACE,
  assertCryptanalyticTypeNonEquivalence,
  buildLiveCaseZetaFadtSynthesis,
  createAdaptiveTranscriptSession,
  evaluateZetaBoundedObserver,
  reconstructAtlasZmirIncidence,
  runZetaFadt25ControlsSuite,
  synthesizeAdversarialProbes,
  verifyNamespaceNonSubstitution,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js';
import { deriveFullPuzzleMatrix } from '../native/house-secret-boundary/live-operator-crypto.mjs';

const SYNTH_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('RPB-35.P: All 25 mandatory ZETA-FADT adversarial controls PASS including live mnemonic product integration', () => {
  const suite = runZetaFadt25ControlsSuite({
    deriveMatrixFn: () => deriveFullPuzzleMatrix({
      mnemonic: SYNTH_MNEMONIC,
      profileIds: ['evm-bip44-standard'],
      count: 2,
      extraIndices: [],
    }),
  });
  assert.equal(suite.total_controls, 25);
  assert.equal(suite.passed_count, 25, JSON.stringify(suite.results.filter((r) => !r.passed), null, 2));
  assert.equal(suite.all_passed, true);
});

test('RPB-35.D: Organized 10-family cryptanalytic result-type registry covers all 126+ required types and 13 non-equivalence laws', () => {
  assert.equal(Object.keys(CRYPTANALYTIC_RESULT_TYPE_FAMILIES).length, 10);
  assert.ok(ALL_CRYPTANALYTIC_RESULT_TYPES.length >= 126, `Expected >=126 result types, got ${ALL_CRYPTANALYTIC_RESULT_TYPES.length}`);
  for (const required of [
    'PREIMAGE_WITNESS', 'SECOND_PREIMAGE_WITNESS', 'COLLISION_WITNESS',
    'THRESHOLD_SIGNATURE_INCOMPLETE', 'QUORUM_AUTHORITY_SATISFIED', 'SIGNER_SET_MUTATED', 'SIGNER_SET_ROTATED',
    'DELEGATED_SESSION_KEY_SCOPED', 'TOKEN_ALLOWANCE_ACTIVE', 'PROXY_IMPLEMENTATION_UNRESOLVED', 'PROXY_UPGRADE_MUTATION_DETECTED',
    'CROSS_CHAIN_ADDRESS_DIVERGENCE', 'COUNTERFACTUAL_UNDEPLOYED_ADDRESS', 'POOLED_CUSTODIAL_FIBRE', 'UTXO_CHANGE_HEURISTIC_AMBIGUOUS',
    'HISTORICAL_STATE_PRUNED_OR_UNARCHIVED', 'ZK_WITNESS_MALLEABILITY_COLLISION_FOUND', 'AGENT_CONTEXT_COMPRESSION_CONFUSED_DEPUTY',
    'PROHIBITED_VERDICT_EQUIVALENCE_DECOMPOSITION', 'AUTHORITY_CEILING_POLICY_EVASION_WITNESS',
    'PERMISSION_TUPLE_INVARIANT', 'PERMISSION_TUPLE_VARIANT', 'BUDGET_EXHAUSTED_WITHOUT_NONEXISTENCE_PROOF',
  ]) {
    assert.ok(Object.hasOwn(CRYPTANALYTIC_RESULT_TYPE_REGISTRY, required), `Missing result type: ${required}`);
  }
  assert.ok(NON_EQUIVALENCE_LAWS.length >= 13);
  for (const law of NON_EQUIVALENCE_LAWS) {
    const check = assertCryptanalyticTypeNonEquivalence(law.left, law.right);
    assert.equal(check.interchangeable, false);
    assert.equal(check.enforced_law_id, law.id);
  }
});

test('RPB-35.A & N: ZETA-BO preserves universal theorem HELD (LAB-28) and ATLAS-ZMIR performs exact BigInt descending incidence reconstruction without namespace substitution', () => {
  const zeta = evaluateZetaBoundedObserver({
    worlds: [
      { id: 'W1', initial_state: 10, target: 'A' },
      { id: 'W2', initial_state: 20, target: 'B' },
    ],
    transitionFn: (x) => x + 1,
    depthN: 2,
    projectionPiM: (x) => x % 10,
    observedY: 2,
  });
  assert.equal(zeta.namespace, ZETA_BO_NAMESPACE);
  assert.equal(zeta.universal_zeta_theorem_status, 'HELD_ARCHIVAL_PROVENANCE_UNRESOLVED');
  assert.equal(zeta.queried_fibre.classification, 'SET_VALUED_TARGET_NON_IDENTIFIABLE');

  const atlas = reconstructAtlasZmirIncidence({
    groundElements: ['account', 'contract', 'spender'],
    blockCapacities: { account: 5n, contract: 4n, spender: 4n },
    weightedTwoSection: { 'account|contract': 3n, 'account|spender': 3n, 'contract|spender': 2n },
    higherSupportMultiplicities: { 'account|contract|spender': 2n },
  });
  assert.equal(atlas.namespace, ATLAS_ZMIR_NAMESPACE);
  assert.equal(atlas.valid_nonnegative_realization, true);
  assert.equal(atlas.forward_zeta_capacity_verified, true);
  assert.equal(atlas.reconstructed_pairs['account|contract'], '1');
  assert.equal(atlas.reconstructed_pairs['account|spender'], '1');
  assert.equal(atlas.reconstructed_pairs['contract|spender'], '0');
  assert.equal(atlas.reconstructed_singletons.account, '1');
  assert.equal(atlas.reconstructed_singletons.contract, '1');
  assert.equal(atlas.reconstructed_singletons.spender, '1');

  const sep = verifyNamespaceNonSubstitution(zeta, atlas);
  assert.equal(sep.namespaces_strictly_separated, true);
  assert.equal(sep.zeta_satisfies_atlas_predicate, false);
  assert.equal(sep.atlas_satisfies_zeta_predicate, false);
});

test('RPB-35.F, H, I, K, O: 15-field permission tuple, garbling dominance without erasure, simplified parallel mode, and live case synthesis', () => {
  assert.equal(PERMISSION_TUPLE_COORDINATES.length, 15);
  const s = createAdaptiveTranscriptSession({
    worlds: [
      { id: 'W1', target: 'T1', features: { fine: 'A', coarse: 'G1' } },
      { id: 'W2', target: 'T2', features: { fine: 'B', coarse: 'G1' } },
      { id: 'W3', target: 'T3', features: { fine: 'C', coarse: 'G2' } },
    ],
  });
  const syn = synthesizeAdversarialProbes({
    session: s,
    candidateProbes: [
      { id: 'p_fine', feature: 'fine', computeCost: 1, disclosureCost: 1, executable_route: 'rpc:fine' },
      { id: 'p_coarse', feature: 'coarse', computeCost: 1, disclosureCost: 1 },
    ],
    simplifiedParallelMode: true,
  });
  const coarseVec = syn.single_probe_vectors.find((v) => v.probe_id === 'p_coarse');
  assert.ok(coarseVec.dominated_as_garbling_of.includes('p_fine'));
  assert.equal(coarseVec.erased_from_estate, false);
  assert.equal(coarseVec.acquisition_binding_status, 'PROPOSED_OBSERVATION_WITHOUT_EXECUTABLE_ACQUISITION');
  assert.equal(syn.simplified_parallel_mode, true);
  assert.equal(syn.simplified_parallel_candidates.length, 2);

  const matrix = deriveFullPuzzleMatrix({ mnemonic: SYNTH_MNEMONIC, profileIds: ['evm-bip44-standard'], count: 2, extraIndices: [] });
  const liveSynth = buildLiveCaseZetaFadtSynthesis({ matrix, simplifiedParallelMode: true });
  assert.equal(liveSynth.state.surviving_world_count, 2);
  assert.equal(liveSynth.probe_synthesis.simplified_parallel_mode, true);
});
