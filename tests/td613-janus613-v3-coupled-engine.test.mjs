import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JANUS613_V3_ENGINE_SCHEMA,
  MODULUS_Q_613,
  JANUS613_V3_AIRLOCK,
  assertStrictJanusAirlockV3,
  auditHypergraphQ3MhsV3,
  splitSecretJanusVaultV3,
  reconstructSecretJanusVaultV3,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  runReconSalonJanusCoevolutionCrucible,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../app/engine/td613-janus613-v3-coupled-engine.js';
import {
  evaluateLiveNc12EmpiricalRpcCorrelation,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

test('J1a & J1b: BigInt hypergraph exact MHS handles >=32 harbors without 32-bit overflow and fail-closes blank/empty deps', () => {
  // 35 independent harbors (32-bit `1 << 35` overflowed in v2)
  const thirtyFiveIndep = Array.from({ length: 35 }, (_, i) => ({
    id: `harbor_${i + 1}`,
    deps: [`cloud_root_${i + 1}`, `bgp_as_${i + 1}`],
  }));
  const res35 = auditHypergraphQ3MhsV3(thirtyFiveIndep);
  assert.equal(res35.admitted, true);
  assert.equal(res35.total_harbors, 35);
  assert.equal(res35.bigint_bitmask_verified, true);
  assert.equal(res35.q3_hypergraph_strict_3set_noncover, true);
  assert.ok(res35.min_hitting_set_size >= 4);
  assert.equal(res35.disposition, 'Q3_HYPERGRAPH_MHS_INDEPENDENT_VERIFIED');

  // 35 harbors secretly covered by 3 hidden roots -> caught exactly
  const thirtyFiveCoveredBy3 = Array.from({ length: 35 }, (_, i) => ({
    id: `harbor_${i + 1}`,
    deps: [`hidden_root_${i % 3}`, `leaf_${i + 1}`],
  }));
  const res35Cov = auditHypergraphQ3MhsV3(thirtyFiveCoveredBy3);
  assert.equal(res35Cov.admitted, false);
  assert.equal(res35Cov.min_hitting_set_size, 3);
  assert.equal(res35Cov.q3_hypergraph_strict_3set_noncover, false);
  assert.equal(res35Cov.disposition, 'HOLD_HYPERGRAPH_HIDDEN_ROOT_COVER_DETECTED');

  // J1b: whitespace-only deps must fail closed instead of false PASS
  const blankDeps = [
    { id: 'h1', deps: ['root_1'] },
    { id: 'h2', deps: ['root_2'] },
    { id: 'h3', deps: ['root_3'] },
    { id: 'h4', deps: ['   ', ''] },
  ];
  const resBlank = auditHypergraphQ3MhsV3(blankDeps);
  assert.equal(resBlank.admitted, false);
  assert.equal(resBlank.q3_hypergraph_strict_3set_noncover, false);
  assert.equal(resBlank.disposition, 'HOLD_UNDECLARED_OR_EMPTY_HARBOR_DEPENDENCIES');
  assert.deepEqual(resBlank.undeclared_harbor_ids, ['h4']);
});

test('J2: assertStrictJanusAirlockV3 blocks all 5 bypass vectors + prototype pollution while admitting canonical airlock', () => {
  const valid = assertStrictJanusAirlockV3({ ...JANUS613_V3_AIRLOCK });
  assert.equal(valid.schema, 'td613.janus613.v3.strict-airlock/v3');
  assert.equal(valid.operational_authorization, false);

  const symHidden = { ...JANUS613_V3_AIRLOCK };
  symHidden[Symbol('secret_url')] = 'https://evil.example/exfil';

  const protoPolluted = JSON.parse(`{"__proto__":{"x":1},"principal":"tauric.diana.613"}`);
  Object.assign(protoPolluted, JANUS613_V3_AIRLOCK);

  const hostileContexts = [
    { ...JANUS613_V3_AIRLOCK, note: '127.0.0.1' },
    { ...JANUS613_V3_AIRLOCK, note: '[::1]:8545' },
    { ...JANUS613_V3_AIRLOCK, note: '//rpc.mainnet.example/v1' },
    { ...JANUS613_V3_AIRLOCK, note: 'grpc://node.internal:9000' },
    symHidden,
    protoPolluted,
    { ...JANUS613_V3_AIRLOCK, operational_authorization: true },
    { ...JANUS613_V3_AIRLOCK, principal: 'unauthorized.actor' },
  ];

  for (const ctx of hostileContexts) {
    assert.throws(
      () => assertStrictJanusAirlockV3(ctx),
      (err) => err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL',
    );
  }
});

test('J3a/b/f & COUPLED-10: JANUS-VAULT-613-V3 rejects invalid key, mismatched harbors, and mixed epochs while passing 4/4 negative controls', () => {
  assert.equal(MODULUS_Q_613, 613);
  assert.throws(
    () => splitSecretJanusVaultV3({ plaintext: 'synthetic-manifest', masterKeyHex: 'not-hex' }),
    /INVALID_MASTER_KEY_HEX_32_BYTES_REQUIRED/,
  );
  assert.throws(
    () => splitSecretJanusVaultV3({
      plaintext: 'synthetic-manifest',
      cycleM: 4,
      harbors: [{ id: 'h1', deps: ['r1'] }, { id: 'h2', deps: ['r2'] }],
    }),
    /HARBOR_COUNT_MISMATCH_VS_CYCLE_M/,
  );

  const coupled10 = shardAndVerifyThomaCaseVaultV3({
    caseDigestOrManifest: 'td613:thoma:case-manifest:v3-unit-test',
    cycleM: 4,
    masterKeyHex: '11'.repeat(32),
    epochIndex: 7,
    runTamperNegativeControl: true,
  });
  assert.equal(coupled10.schema, `${JANUS613_V3_ENGINE_SCHEMA}:coupled-10-thoma-case-vault-v3`);
  assert.equal(coupled10.reconstruction_verified, true);
  assert.equal(coupled10.reconstructed_holonomy_mod_613, 0);
  assert.equal(coupled10.unsalted_payload_hash_omitted, true);
  assert.equal(coupled10.zero_cochain_frame_stored, false);
  assert.equal(coupled10.negative_controls.all_negative_controls_passed, true);
  assert.equal(coupled10.signing_authority, false);
  assert.equal(coupled10.broadcast_authority, false);

  // Explicit J3f check: expectedEpochIndex mismatch rejected
  const vault = splitSecretJanusVaultV3({
    plaintext: 'epoch-bound-check',
    cycleM: 4,
    masterKeyHex: '22'.repeat(32),
    epochIndex: 3,
  });
  const wrongEpoch = reconstructSecretJanusVaultV3(vault.shares, { expectedEpochIndex: 4 });
  assert.equal(wrongEpoch.admitted, false);
  assert.equal(wrongEpoch.disposition, 'REJECTED_EXPECTED_EPOCH_MISMATCH');
});

test('COUPLED-09, COUPLED-11, COUPLED-12 & Layer-1 NC-12 hypergraph Q3 upgrade', () => {
  // COUPLED-09
  const c09Pass = auditThomaRpcHypergraphQ3({
    endpoints: [
      { id: 'r1', provider_root: 'p1', asn_or_cdn_root: 'as1', client_family: 'geth', url: 'https://r1.alpha.example' },
      { id: 'r2', provider_root: 'p2', asn_or_cdn_root: 'as2', client_family: 'reth', url: 'https://r2.beta.example' },
      { id: 'r3', provider_root: 'p3', asn_or_cdn_root: 'as3', client_family: 'besu', url: 'https://r3.gamma.example' },
      { id: 'r4', provider_root: 'p4', asn_or_cdn_root: 'as4', client_family: 'nethermind', url: 'https://r4.delta.example' },
    ],
  });
  assert.equal(c09Pass.flight_ready_under_q3_hypergraph, true);
  assert.equal(c09Pass.hypergraph_q3_audit.min_hitting_set_size, 4);

  // COUPLED-11 default (decoupled offline archive boundary) + custom injected probe runner
  const c11Default = runReconSalonJanusCoevolutionCrucible({
    rpcAudit: c09Pass,
    airgapStatus: { ur20_roundtrip_exact: true, physical_confirm_gate_held: true },
    unbraidedSeamSummary: { all_12_chambers_traversed: true, all_seam_remainders_explicit: true },
  });
  assert.equal(c11Default.equilibrium_converged, true);
  assert.equal(c11Default.final_state, 'UNSAT_COUPLED_EQUILIBRIUM_SADDLE');
  assert.equal(c11Default.nemesis_offline_cap01_cap06_mode, 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED');
  assert.deepEqual(c11Default.exact_shannon_and_gf2_witness.gf2_secret_synergy_bits_by_k, [0, 0, 0, 16]);
  assert.equal(c11Default.exact_graph_laplacian_hodge_witness.hodge_orthogonality_exact, true);
  assert.equal(c11Default.operational_authorization, false);

  const c11Injected = runReconSalonJanusCoevolutionCrucible({
    nemesisProbeRunner: ({ seed }) => ({ mock_injected: true, seed, cap_count: 6 }),
  });
  assert.equal(c11Injected.nemesis_offline_cap01_cap06_mode, 'LIVE_OFFLINE_INJECTED_NEMESIS_613');
  assert.equal(c11Injected.nemesis_cap01_to_cap06_summary.cap_count, 6);

  // COUPLED-12
  const c12 = auditRiemannianS9xS1CounterStylometryBridge({
    sourceText: 'Trust is not a tactic. Fracture is a glyph.',
    candidateText: 'Trust is not a tactic. Fracture is a glyph.',
    cohortSize: 25,
  });
  assert.equal(c12.on_manifold_exact, true);
  assert.equal(c12.res_01_v2_qda_presence_wall.anonymization_presence_detectable_under_qda, true);

  // Layer-1 NC-12 upgrade: 4 disjoint endpoints pass, while hidden shared multi-root deps fail closed
  const nc12Pass = evaluateLiveNc12EmpiricalRpcCorrelation({
    observations: [
      { rpc_url: 'https://r1.a.io', upstream_root: 'a.io', inferred_backend_cluster: 'b1', client_version: 'Geth/v1.14.0' },
      { rpc_url: 'https://r2.b.io', upstream_root: 'b.io', inferred_backend_cluster: 'b2', client_version: 'Reth/v1.1.0' },
      { rpc_url: 'https://r3.c.io', upstream_root: 'c.io', inferred_backend_cluster: 'b3', client_version: 'Besu/24.10' },
      { rpc_url: 'https://r4.d.io', upstream_root: 'd.io', inferred_backend_cluster: 'b4', client_version: 'Nethermind/1.29' },
    ],
  });
  assert.equal(nc12Pass.correlated_quorum_safe, true);
  assert.equal(nc12Pass.janus_v3_hypergraph_q3_mhs.flight_ready_under_q3_hypergraph, true);

  const nc12HiddenCloudCover = evaluateLiveNc12EmpiricalRpcCorrelation({
    observations: [
      { rpc_url: 'https://r1.a.io', upstream_root: 'a.io', inferred_backend_cluster: 'b1', client_version: 'Geth/v1.14.0', deps: ['aws-us-east-1', 'b1'] },
      { rpc_url: 'https://r2.b.io', upstream_root: 'b.io', inferred_backend_cluster: 'b2', client_version: 'Reth/v1.1.0', deps: ['aws-us-east-1', 'b2'] },
      { rpc_url: 'https://r3.c.io', upstream_root: 'c.io', inferred_backend_cluster: 'b3', client_version: 'Besu/24.10', deps: ['cloudflare-edge', 'b3'] },
      { rpc_url: 'https://r4.d.io', upstream_root: 'd.io', inferred_backend_cluster: 'b4', client_version: 'Nethermind/1.29', deps: ['cloudflare-edge', 'b4'] },
    ],
  });
  assert.equal(nc12HiddenCloudCover.correlated_quorum_safe, false);
  assert.equal(nc12HiddenCloudCover.status, 'HIDDEN_CORRELATED_FAILURE_COVER_DETECTED');
  assert.equal(nc12HiddenCloudCover.janus_v3_hypergraph_q3_mhs.hypergraph_q3_audit.min_hitting_set_size, 2);
});
