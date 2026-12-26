import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  ZETA_BO_INTERACTIVE_EXTENSION_HYPOTHESES,
  ZETA_BO_UNIVERSAL_HYPOTHESES,
  evaluateConditionalMinEntropyReduction,
  evaluateDependencyGatedProbeUtility,
  evaluateInteractiveAdversarialTransitionKernel,
  verifyNecessaryAndSufficientUniversalZetaFadtTheorem,
} from '../app/engine/td613-zeta-bo-universal-theorem.js';
import {
  evaluateCrossStandardLeakageClosure,
  evaluateLiveNc10CrossChainEip7702Residue,
  evaluateLiveNc11SpacetimeMaxFlow,
  evaluateLiveNc12EmpiricalRpcCorrelation,
  evaluateLiveNc13BytecodeTaint,
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateMinimalStagingDepthProvenance,
  runReconciledNC1ToNC14Suite,
  sha256HexPure,
  verifyNC10CrossChainWildcardAndStoragePersistence,
  verifyNC11TropicalSpacetimeAllowanceMaxFlow,
  verifyNC12MalkhiReiterCorrelatedRpcQuorum,
  verifyNC13BytecodeTaintForwarderQuotient,
  verifyNC14ActiveZetaBoStackelbergLowerBound,
  verifyNC15SingleTxZeroEthL2RescueAtomicity,
  verifyNC1CrossCurveNonSubmodularObstruction,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

test('Active ZETA-BO Reconciliation: H5-H7 extensions, Theorem 2 scope separation, Coverage-Submodularity Paradox & Interactive Theorem 4', () => {
  assert.equal(Object.keys(ZETA_BO_UNIVERSAL_HYPOTHESES).length, 4);
  assert.equal(Object.keys(ZETA_BO_INTERACTIVE_EXTENSION_HYPOTHESES).length, 3);

  const t2 = verifyNecessaryAndSufficientUniversalZetaFadtTheorem();
  assert.equal(t2.verified, true);
  assert.match(t2.theorem_2_precision_scope.sufficiency, /Nemhauser-Wolsey/i);
  assert.match(t2.theorem_2_precision_scope.necessity_scope, /myopic 1-step greedy/i);

  // Coverage-Submodularity Paradox proof: unconditional coverage is always submodular,
  // whereas precondition-gated CREATE2(evm, sol) oracle is strictly supermodular.
  const dep = evaluateDependencyGatedProbeUtility({
    hypotheses: ['W00', 'W01', 'W10', 'W11'],
    probes: ['evm', 'sol', 'c2'],
    observations: {
      evm: { W00: 'E0', W01: 'E0', W10: 'E0', W11: 'E1' },
      sol: { W00: 'S0', W01: 'S0', W10: 'S1', W11: 'S0' },
      c2: { W00: 'C0', W01: 'C1', W10: 'C0', W11: 'C1' },
    },
    prerequisites: {
      c2: ['evm', 'sol'],
    },
  });
  assert.equal(dep.unconditional_coverage_always_submodular, true);
  assert.equal(dep.dependency_gated_supermodular, true);
  assert.equal(dep.paradox_resolved, true);

  // Genuine information-theoretic supermodularity under XOR parity without precondition gating
  const xorWorlds = [
    { x1: 0, x2: 0, target: 0 },
    { x1: 0, x2: 1, target: 1 },
    { x1: 1, x2: 0, target: 1 },
    { x1: 1, x2: 1, target: 0 },
  ];
  const probeFns = { p1: (w) => w.x1, p2: (w) => w.x2 };
  const miEmpty = evaluateConditionalMinEntropyReduction({ worlds: xorWorlds, probeFns, subset: [] });
  const miP1 = evaluateConditionalMinEntropyReduction({ worlds: xorWorlds, probeFns, subset: ['p1'] });
  const miBoth = evaluateConditionalMinEntropyReduction({ worlds: xorWorlds, probeFns, subset: ['p1', 'p2'] });
  assert.equal(miEmpty.mutual_info_bits, 0);
  assert.equal(miP1.mutual_info_bits, 0);
  assert.equal(miBoth.mutual_info_bits, 1);
  assert.equal(miBoth.min_entropy_reduction_bits, 1);

  // Theorem 4 Interactive Stackelberg Probe-Interference Boundary
  const t4 = evaluateInteractiveAdversarialTransitionKernel();
  assert.equal(t4.verified, true);
  assert.equal(t4.read_only_lift_commutes_with_adversary, true);
  assert.equal(t4.public_state_mutation_commutes_with_adversary, false);
  assert.equal(t4.destructive_safety_inversion_witnessed, true);
  assert.equal(t4.stackelberg_read_then_atomic_bundle_succeeded, true);
  assert.equal(t4.zero_eth_drained_under_stackelberg, true);
});

test('Reconciled NC-1 (dependency-gated oracle), NC-4 (real SHA-256 preimage binding), NC-8-EXT & NC-9-EXT', () => {
  const nc1 = verifyNC1CrossCurveNonSubmodularObstruction();
  assert.equal(nc1.verified, true);
  assert.equal(nc1.dependency_gated_oracle_proof.unconditional_coverage_submodular, true);
  assert.equal(nc1.dependency_gated_oracle_proof.precondition_gated_strictly_supermodular, true);
  assert.ok(nc1.zeta_bo_obstruction_certificate.violated_hypotheses.includes('H3_ADAPTIVE_MARGINAL_SEPARATION_SUBMODULARITY'));

  // Pure-JS SHA-256 FIPS 180-4 empty-string and known vector check
  assert.equal(sha256HexPure(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  const preimage = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff';
  const payHash = sha256HexPure(preimage);
  const nc4Ok = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice: { valid: true, expired: false, payment_hash_hex: payHash, network: 'bitcoin_mainnet' },
    paymentReceipt: { ok: true, payment_preimage: preimage },
  });
  assert.equal(nc4Ok.status, 'TWO_LAYER_PREIMAGE_VERIFIED');
  assert.equal(nc4Ok.payment_preimage_sha256_bound, true);

  const nc4Bad = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice: { valid: true, expired: false, payment_hash_hex: payHash, network: 'bitcoin_mainnet' },
    paymentReceipt: { ok: true, payment_preimage: 'ff'.repeat(32) },
  });
  assert.equal(nc4Bad.status, 'PREIMAGE_HASH_MISMATCH_HOLD');
  assert.equal(nc4Bad.payment_preimage_sha256_bound, false);
  assert.equal(nc4Bad.preimage_hash_mismatch_detected, true);

  // NC-8-EXT Cross-Standard Hierarchical Leakage Closure
  const closure = evaluateCrossStandardLeakageClosure({
    leakedPrimitives: ['BIP32_XPUB', 'BIP32_NON_HARDENED_CHILD_PRIV', 'BIP341_TAPROOT_TWEAKED_PRIV', 'BIP341_INTERNAL_XONLY_PUB'],
  });
  assert.ok(closure.compromised_closure.includes('BIP32_PARENT_PRIV'));
  assert.ok(closure.compromised_closure.includes('BIP32_ALL_2P31_NON_HARDENED_SIBLINGS'));
  assert.ok(closure.compromised_closure.includes('BIP341_INTERNAL_UNTWEAKED_PRIV'));
  assert.ok(closure.compromised_closure.includes('SECP256K1_CROSS_FAMILY_EVM_AND_LEGACY_BTC'));
  assert.ok(closure.isolated_standards_preserved.includes('SLIP0010_ED25519_ALL_SOLANA_PATHS'));

  // NC-9-EXT Minimal Staging Depth & Selective Redaction
  const staging = evaluateMinimalStagingDepthProvenance();
  assert.equal(staging.acyclic, true);
  assert.equal(staging.minimal_staging_depth_stages, 4);
  assert.equal(staging.selective_redaction_digest_bound, true);
});

test('Emergent Late-2026 Frontier Propositions NC-10 through NC-14 & Unified Suite', () => {
  // NC-10: Cross-chain EIP-7702 wildcard replay + persistent slot 0 sink
  const nc10 = verifyNC10CrossChainWildcardAndStoragePersistence();
  assert.equal(nc10.verified, true);
  assert.equal(nc10.residual_delegated_chains_after_single_clear, 4);
  assert.equal(nc10.wildcard_replay_signature_present, true);
  assert.equal(nc10.cleared_chain_retains_persistent_slot0_sink, true);

  const nc10Live = evaluateLiveNc10CrossChainEip7702Residue({
    evmRows: [
      { chain_id: 'evm:1', address: '0x4DE23f3f0Fb3318287378AdbdE030cf61714b2f3', eip7702_delegate_target: '0x84d05511614272694d3a9cebe896514dbde51f40', tx_count: 833177 },
      { chain_id: 'evm:8453', address: '0x4DE23f3f0Fb3318287378AdbdE030cf61714b2f3', eip7702_delegate_target: '0x8a67b5020ee254ef48e3b6a04927f39baf7e408a', tx_count: 48911 },
      { chain_id: 'evm:10', address: '0x4DE23f3f0Fb3318287378AdbdE030cf61714b2f3', eip7702_delegate_target: '0x8a67b5020ee254ef48e3b6a04927f39baf7e408a', tx_count: 21151 },
    ],
    storageSlotsByChain: { 'evm:1': '0x333333320bb4a0345a7a102c49c72b37647aa088' },
  });
  assert.equal(nc10Live.status, 'MULTI_CHAIN_WILDCARD_REPLAY_RESIDUE_ACTIVE');
  assert.equal(nc10Live.multi_chain_delegated_eoa_count, 1);

  // NC-11: Tropical Balance-Capped Max-Flow + Spacetime De-Cycling
  const nc11 = verifyNC11TropicalSpacetimeAllowanceMaxFlow();
  assert.equal(nc11.verified, true);
  assert.equal(nc11.linear_mobius_sum_raw, '1000');
  assert.equal(nc11.exact_tropical_max_flow_raw, '500');
  assert.equal(nc11.static_graph_cyclic_scc_count, 1);
  assert.equal(nc11.spacetime_graph_cyclic_scc_count, 0);
  assert.equal(nc11.spacetime_eliminates_false_scc_collapse, true);

  const nc11Live = evaluateLiveNc11SpacetimeMaxFlow({
    ownerAddress: '0xOwner',
    ownerBalanceRaw: '3944554371',
    allowances: [
      { spender: '0xRouterA', allowance_raw: '5000000000' },
      { spender: '0xRouterB', allowance_raw: '5000000000' },
    ],
    transfers: [
      { from: '0xA', to: '0xB', block: 10 },
      { from: '0xB', to: '0xA', block: 11 },
    ],
  });
  assert.equal(nc11Live.exact_tropical_max_drain_raw, '3944554371');
  assert.equal(nc11Live.linear_allowance_sum_raw, '10000000000');
  assert.equal(nc11Live.spacetime_cyclic_scc_count, 0);

  // NC-12: Malkhi-Reiter Correlated-Failure RPC Quorum
  const nc12 = verifyNC12MalkhiReiterCorrelatedRpcQuorum();
  assert.equal(nc12.verified, true);
  assert.equal(nc12.naive_dns_declares_t1_safe, true);
  assert.equal(nc12.correlated_quorum_safe, false);
  assert.equal(nc12.hidden_multi_domain_correlation_exposed, true);

  const nc12Live = evaluateLiveNc12EmpiricalRpcCorrelation({
    observations: [
      { rpc_url: 'https://a.io', upstream_root: 'a.io', inferred_backend_cluster: 'alchemy', client_family: 'geth' },
      { rpc_url: 'https://b.xyz', upstream_root: 'b.xyz', inferred_backend_cluster: 'alchemy', client_family: 'nethermind' },
      { rpc_url: 'https://c.net', upstream_root: 'c.net', inferred_backend_cluster: 'infura', client_family: 'geth' },
    ],
  });
  assert.equal(nc12Live.status, 'HIDDEN_CORRELATED_FAILURE_COVER_DETECTED');

  // NC-13: Bytecode Taint Quotient separating stealth 3rd-epoch forwarder from benign metadata
  const nc13 = verifyNC13BytecodeTaintForwarderQuotient();
  assert.equal(nc13.verified, true);
  assert.equal(nc13.separates_stealth_forwarder_from_benign, true);

  const live4337v08 = evaluateLiveNc13BytecodeTaint('0x63765e827f5063e9ae5c5350415c5df100');
  assert.ok(live4337v08.vectors.includes('ERC4337_V07_V08_USEROP_SURFACE'));
  assert.ok(live4337v08.vectors.includes('ERC7579_7821_BATCH_EXECUTION_SURFACE'));
  assert.ok(live4337v08.vectors.includes('MEV_COINBASE_BUILDER_BRIBE_SURFACE'));
  assert.ok(live4337v08.vectors.includes('EIP1153_TRANSIENT_STORAGE_STATE_SURFACE'));

  // NC-14: Active ZETA-BO Stackelberg Probe-Interference Lower Bound
  const nc14 = verifyNC14ActiveZetaBoStackelbergLowerBound();
  assert.equal(nc14.verified, true);
  assert.equal(nc14.read_only_lift_commutes_with_adversary, true);
  assert.equal(nc14.public_funding_commutes_with_adversary, false);
  assert.equal(nc14.stackelberg_sequence_rescued, true);
  assert.equal(nc14.stackelberg_sequence_drained_eth, 0);

  // NC-15: Single-Tx Zero-ETH Sponsor-Mediated L2 Rescue Atomicity (Non-PBS Sequencer Closure)
  const nc15 = verifyNC15SingleTxZeroEthL2RescueAtomicity();
  assert.equal(nc15.verified, true);
  assert.equal(nc15.single_tx_interleaving_windows, 0);
  assert.equal(nc15.single_tx_eoa_eth_exposure_wei, '0');
  assert.equal(nc15.single_tx_rescued_without_pbs, true);

  // Unified Reconciled NC-1..NC-15 Suite
  const full = runReconciledNC1ToNC14Suite();
  assert.equal(full.all_verified, true);
  assert.equal(full.proposition_ids.length, 14);
  assert.equal(full.extended_proposition_ids.length, 15);
  assert.equal(full.nc15_l2_single_tx_atomicity.verified, true);
  assert.equal(full.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(full.empirical_replication_count, 0);
});

test('Lean 4 Kernel Reconciliation: Genuine Finite Pigeonhole, Coverage Submodularity, General NC-3, NC-5, NC-7, NC-10, NC-14 & NC-15 Proofs Present with Zero sorry', () => {
  const lean = fs.readFileSync(path.join(process.cwd(), 'docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean'), 'utf8');
  assert.ok(!/\bsorry\b/.test(lean), 'Lean 4 specification must contain zero sorry placeholders');
  for (const sym of [
    'theorem_1_finite_pigeonhole_collision',
    'theorem_2_single_pair_coverage_submodular',
    'theorem_nc3_byzantine_provenance_quotient_iff',
    'theorem_nc3_hidden_aliasing_trap_general',
    'theorem_nc5_read_only_lift_commutes',
    'theorem_nc5_interactive_non_monotone_inversion',
    'theorem_nc14_stackelberg_read_then_atomic_zero_drain',
    'theorem_nc15_single_tx_zero_eth_l2_rescue_invariant',
    'theorem_nc7_non_abelian_commutator_obstruction',
    'theorem_nc10_single_chain_clear_leaves_wildcard_residue',
  ]) {
    assert.ok(lean.includes(sym), `Missing reconciled Lean 4 theorem: ${sym}`);
  }
});
