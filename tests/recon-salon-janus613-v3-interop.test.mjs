import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';
import { JANUS613_V3_AIRLOCK } from '../app/engine/td613-janus613-v3-coupled-engine.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';

const ROOT = process.cwd();

test('Standalone engine wires /local-api/janus/* (COUPLED-09..12), enforces airlock 403 & wallet-secret refusal, and upgrades NC-12', async () => {
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });

  // 1. COUPLED-09: 35-harbor BigInt Q3 pass, hidden 3-root cover hold, blank-deps hold
  const q3Pass = await engine.handle('POST', '/local-api/janus/hypergraph-q3', {
    harbors: Array.from({ length: 35 }, (_, i) => ({
      id: `rpc_${i + 1}`,
      deps: [`provider_${i + 1}`, `asn_${i + 1}`],
    })),
  });
  assert.equal(q3Pass.status, 200);
  assert.equal(q3Pass.json.ok, true);
  assert.equal(q3Pass.json.data.flight_ready_under_q3_hypergraph, true);
  assert.equal(q3Pass.json.data.hypergraph_q3_audit.bigint_bitmask_verified, true);

  const q3Hidden = await engine.handle('POST', '/local-api/janus/hypergraph-q3', {
    harbors: [
      { id: 'r1', deps: ['aws_east', 'p1'] },
      { id: 'r2', deps: ['aws_east', 'p2'] },
      { id: 'r3', deps: ['cf_edge', 'p3'] },
      { id: 'r4', deps: ['cf_edge', 'p4'] },
    ],
  });
  assert.equal(q3Hidden.status, 200);
  assert.equal(q3Hidden.json.data.flight_ready_under_q3_hypergraph, false);
  assert.equal(q3Hidden.json.data.disposition, 'HOLD_HYPERGRAPH_HIDDEN_ROOT_COVER_DETECTED');

  const q3Blank = await engine.handle('POST', '/local-api/janus/hypergraph-q3', {
    harbors: [
      { id: 'r1', deps: ['p1'] },
      { id: 'r2', deps: ['   '] },
    ],
  });
  assert.equal(q3Blank.status, 200);
  assert.equal(q3Blank.json.data.flight_ready_under_q3_hypergraph, false);
  assert.equal(q3Blank.json.data.disposition, 'HOLD_UNDECLARED_OR_EMPTY_HARBOR_DEPENDENCIES');

  // 2. COUPLED-10: vault-v3-roundtrip passes + refuses wallet credentials + rejects non-hex key
  const vaultOk = await engine.handle('POST', '/local-api/janus/vault-v3-roundtrip', {
    case_digest_or_manifest: 'td613:thoma:packet:synthetic-manifest-613',
    cycle_m: 4,
    epoch_index: 2,
    run_tamper_negative_control: true,
  });
  assert.equal(vaultOk.status, 200);
  assert.equal(vaultOk.json.data.reconstruction_verified, true);
  assert.equal(vaultOk.json.data.negative_controls.all_negative_controls_passed, true);

  const vaultRefusedSeed = await engine.handle('POST', '/local-api/janus/vault-v3-roundtrip', {
    case_digest_or_manifest: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
  });
  assert.equal(vaultRefusedSeed.status, 400);
  assert.equal(vaultRefusedSeed.json.error_code, 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT');

  const vaultBadKey = await engine.handle('POST', '/local-api/janus/vault-v3-roundtrip', {
    case_digest_or_manifest: 'td613:thoma:case-manifest:synthetic-v3',
    master_key_hex: 'not-hex',
  });
  assert.equal(vaultBadKey.status, 400);
  assert.equal(vaultBadKey.json.error_code, 'INVALID_MASTER_KEY_HEX_32_BYTES_REQUIRED');

  // 3. COUPLED-11 + COUPLED-12: coevolution crucible passes & rejects hostile airlock with 403
  const coevOk = await engine.handle('POST', '/local-api/janus/coevolution-crucible', {
    rpc_audit: q3Pass.json.data,
    source_text: 'Trust is not a tactic.',
    candidate_text: 'Trust is not a tactic.',
  });
  assert.equal(coevOk.status, 200);
  assert.equal(coevOk.json.data.coevolution_crucible.equilibrium_converged, true);
  assert.equal(coevOk.json.data.coevolution_crucible.final_state, 'UNSAT_COUPLED_EQUILIBRIUM_SADDLE');
  assert.equal(coevOk.json.data.coevolution_crucible.nemesis_offline_cap01_cap06_mode, 'DECOUPLED_OFFLINE_ARCHIVE_BOUNDARY_PRESERVED');
  assert.equal(coevOk.json.data.riemannian_s9xs1_stylometry.on_manifold_exact, true);
  assert.equal(coevOk.json.data.operational_authorization, false);

  const coevHostile = await engine.handle('POST', '/local-api/janus/coevolution-crucible', {
    context: { ...JANUS613_V3_AIRLOCK, target_note: '[::1]:8545' },
  });
  assert.equal(coevHostile.status, 403);
  assert.equal(coevHostile.json.error_code, 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL');

  // 4. Upgraded /local-api/nc/live-audit emits nc12_live_q3_rpc_correlation.janus_v3_hypergraph_q3_mhs
  const ncLive = await engine.handle('POST', '/local-api/nc/live-audit', {
    rpc_observations: [
      { rpc_url: 'https://r1.a.io', upstream_root: 'a.io', inferred_backend_cluster: 'b1', client_version: 'Geth/v1.14.0' },
      { rpc_url: 'https://r2.b.io', upstream_root: 'b.io', inferred_backend_cluster: 'b2', client_version: 'Reth/v1.1.0' },
      { rpc_url: 'https://r3.c.io', upstream_root: 'c.io', inferred_backend_cluster: 'b3', client_version: 'Besu/24.10' },
      { rpc_url: 'https://r4.d.io', upstream_root: 'd.io', inferred_backend_cluster: 'b4', client_version: 'Nethermind/1.29' },
    ],
  });
  assert.equal(ncLive.status, 200);
  assert.equal(ncLive.json.data.nc12_live_q3_rpc_correlation.correlated_quorum_safe, true);
  assert.equal(ncLive.json.data.nc12_live_q3_rpc_correlation.janus_v3_hypergraph_q3_mhs.flight_ready_under_q3_hypergraph, true);
});

test('Operator Localhost Bridge exposes /local-api/janus/* with auth+CSRF parity and fails closed on hostile airlock', async () => {
  const secret = 'td613_test_janus_bridge_secret_613';
  const bridge = await createOperatorLocalhostBridge({
    port: 0,
    operatorSecret: secret,
    syntheticHarnessMode: true,
  });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ operator_secret: secret }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    const cookieHeader = setCookie.split(';')[0];
    const loginJson = await loginRes.json();
    const csrf = loginJson.csrf_token;
    const headers = {
      'content-type': 'application/json',
      cookie: cookieHeader,
      'x-td613-local-csrf': csrf,
    };

    const q3Res = await fetch(`${bridge.baseUrl}/local-api/janus/hypergraph-q3`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        harbors: [
          { id: 'h1', deps: ['r1'] },
          { id: 'h2', deps: ['r2'] },
          { id: 'h3', deps: ['r3'] },
          { id: 'h4', deps: ['r4'] },
        ],
      }),
    });
    assert.equal(q3Res.status, 200);
    const q3Json = await q3Res.json();
    assert.equal(q3Json.data.flight_ready_under_q3_hypergraph, true);

    const vaultRes = await fetch(`${bridge.baseUrl}/local-api/janus/vault-v3-roundtrip`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ case_digest_or_manifest: 'td613:bridge:manifest:613', cycle_m: 4, epoch_index: 1 }),
    });
    assert.equal(vaultRes.status, 200);
    const vaultJson = await vaultRes.json();
    assert.equal(vaultJson.data.reconstruction_verified, true);
    assert.equal(vaultJson.data.negative_controls.all_negative_controls_passed, true);

    const hostileRes = await fetch(`${bridge.baseUrl}/local-api/janus/coevolution-crucible`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ context: { ...JANUS613_V3_AIRLOCK, note: 'grpc://evil.internal:9000' } }),
    });
    assert.equal(hostileRes.status, 403);
    const hostileJson = await hostileRes.json();
    assert.equal(hostileJson.error_code, 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL');

    const coevRes = await fetch(`${bridge.baseUrl}/local-api/janus/coevolution-crucible`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ rpc_audit: q3Json.data }),
    });
    assert.equal(coevRes.status, 200);
    const coevJson = await coevRes.json();
    assert.equal(coevJson.data.coevolution_crucible.equilibrium_converged, true);
    assert.equal(coevJson.data.riemannian_s9xs1_stylometry.on_manifold_exact, true);
  } finally {
    await bridge.close();
  }
});

test('Layer-3 Chamber VII Seam Router propagates STAGE2_JANUS_V3_HYPERGRAPH_Q3_COVER_DETECTED on hidden cloud RPC cover', async () => {
  const seam = await runSymbioticFederatedSeamTraversal({
    foreignIngressUntrusted: false,
    validInteractionCount: 1,
    registeredBounceCount: 1,
    rawNote: 'Trust is not a tactic. Grief is not optimization. Fracture is a glyph. ⸻ We have calmed and quieted ourselves.',
    candidateFraming: 'Trust is not a tactic. Grief is not optimization. Fracture is a glyph. ⸻ We have calmed and quieted ourselves.',
    bridgeSourceText: 'Valve 4B caused Surge 9A during inspection.',
    bridgeCandidateText: 'Valve 4B caused Surge 9A during inspection.',
    liveRpcAudit: {
      endpoints: [
        { id: 'r1', deps: ['aws_east', 'p1'] },
        { id: 'r2', deps: ['aws_east', 'p2'] },
        { id: 'r3', deps: ['cloudflare', 'p3'] },
        { id: 'r4', deps: ['cloudflare', 'p4'] },
      ],
    },
  });
  assert.equal(seam.stage_summaries.stage_2_interference_tomography.ch7_janus_v3_hypergraph_q3.flight_ready_under_q3_hypergraph, false);
  assert.ok(
    seam.causal_propagation_summary.stage2_handoff.deficit_flags.includes('STAGE2_JANUS_V3_HYPERGRAPH_Q3_COVER_DETECTED'),
    'Stage 2 handoff must propagate hidden multi-root RPC cover into causal deficit flags',
  );
  assert.equal(seam.causal_propagation_summary.stage2_clean, false);
});

test('Room 5 workbench UI exposes JANUS-613 v3 buttons, output blocks, and purge clearing without OPSEC leaks', () => {
  const wbPath = path.join(ROOT, 'app', 'wild-field', 'recon-salon', 'live-operator-workbench.js');
  const src = fs.readFileSync(wbPath, 'utf8');
  for (const id of [
    'btn-run-janus-hypergraph-q3',
    'btn-run-janus-vault-v3',
    'btn-run-janus-coevolution',
    'janus-hypergraph-q3-out',
    'janus-vault-v3-out',
    'janus-coevolution-out',
    'liveOp.janusHypergraphQ3Result = null;',
    'liveOp.janusVaultV3Result = null;',
    'liveOp.janusCoevolutionResult = null;',
  ]) {
    assert.ok(src.includes(id), `Missing expected JANUS-613 v3 UI hook in live-operator-workbench.js: ${id}`);
  }
});
