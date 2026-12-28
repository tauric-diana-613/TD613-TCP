import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ZETA_BO_UNBRAIDED_FUSION_SCHEMA,
  auditZetaBoGuardHypergraphAndBoundaryHardening,
  verifyDualModuleLean4SympyAndBurauB3Parity,
  auditZetaBoPredatorAgainstAllElevenRedScars,
  runZetaBoUnbraided50MutantFusionCrucible,
  runZetaBoUnbraidedFusionSuite,
  runGrandUnified55MutantSixPairCrucible,
} from '../app/engine/td613-zeta-bo-unbraided-fusion.js';
import { JANUS613_V3_AIRLOCK } from '../app/engine/td613-janus613-v3-coupled-engine.js';
import { ZETA_BO_JANUS_COUPLED_SCHEMA } from '../app/engine/td613-zeta-bo-janus-coupled-core.js';
import { runUnbraidedArchive613MutantBattery } from '../app/engine/dollhouse-zeta-bo-unbraided-chambers.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';
import { createOperatorLocalhostBridge } from '../native/house-secret-boundary/operator-localhost-bridge.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('COUPLED-17: Live ZU-1 safe-integer/FADT-gap & ZU-2a/b/c >10-probe/NaN/Hypergraph-MHS2 hardening passes', () => {
  const c17 = auditZetaBoGuardHypergraphAndBoundaryHardening();
  assert.equal(c17.all_verified, true);
  assert.equal(c17.zu1_safe_integer_and_fadt_gap_verified, true);
  assert.equal(c17.zu1_malformed_gap_disposition, 'HOLD_INVALID_FIBER_WORLDS');
  assert.equal(c17.zu2a_over10_probe_fail_closed, true);
  assert.equal(c17.zu2b_non_finite_utility_fail_closed, true);
  assert.equal(c17.zu2c_hypergraph_mhs2_aliasing_caught, true);
  assert.equal(c17.zu2c_effective_independent_probes, 2);
  assert.equal(c17.zu2c_min_hitting_set_size, 2);
});

test('COUPLED-18: Pure-ESM exact parity with dual-module Lean 4.14.0 & SymPy Theorem 6 (B_3, B_4, C_4, twisted sheaf)', () => {
  const c18 = verifyDualModuleLean4SympyAndBurauB3Parity();
  assert.equal(c18.all_verified, true);
  assert.equal(c18.c4_one_cocycle_telescoping_ok, true);
  assert.equal(c18.gl2_f613_b3_yang_baxter_ok, true);
  assert.equal(c18.gl2_f613_b3_same_sn_distinct_braid_ok, true);
  assert.deepEqual(c18.gl2_f613_b3_sn_endpoint, [2, 1, 0]);
  assert.equal(c18.gl3_f613_b4_disclination_parity_ok, true);
  assert.equal(c18.twisted_sheaf_unit_product_ok, true);
});

test('COUPLED-19: RED-Scar #1..#11 (incl. Wave 6 #10 & Wave 8 #11), double-negation guard, PA-01 & PA-02 pass', () => {
  const c19 = auditZetaBoPredatorAgainstAllElevenRedScars();
  assert.equal(c19.all_verified, true);
  assert.equal(c19.v1_red_scar_count, 9);
  assert.ok(c19.wave6_red_scar_count >= 1);
  assert.ok(c19.wave8_red_scar_count >= 1);
  assert.equal(c19.total_red_scars_verified, 11);
  assert.equal(c19.double_negation_smuggle_blocked, true);
  assert.equal(c19.pa02_verified, true);
  assert.equal(c19.pa01_verified, true);
});

test('COUPLED-20: Additive 50/50 Mutant Fusion Crucible kills 50/50 (0 survivors) while keeping base 45/45 pinned', () => {
  const base45 = runUnbraidedArchive613MutantBattery();
  assert.equal(base45.total_mutants_tested, 45);
  assert.equal(base45.total_mutants_killed, 45);

  const c20 = runZetaBoUnbraided50MutantFusionCrucible();
  assert.equal(c20.base_45_mutants_tested, 45);
  assert.equal(c20.base_45_mutants_killed, 45);
  assert.equal(c20.fusion_5_mutants_tested, 5);
  assert.equal(c20.fusion_5_mutants_killed, 5);
  assert.equal(c20.total_mutants_tested, 50);
  assert.equal(c20.total_mutants_killed, 50);
  assert.equal(c20.surviving_mutants, 0);
  assert.equal(c20.zero_survived_mutants, true);
  assert.equal(c20.zero_stub_lambdas, true);
  for (const m of c20.fusion_mutants) {
    assert.equal(m.control_passed, true, `control failed for ${m.id}`);
    assert.equal(m.detector_caught, true, `detector missed ${m.id}`);
    assert.equal(m.killed, true, `mutant survived: ${m.id}`);
  }
});

test('Seam Router, Standalone Engine, OS Daemon Bridge, Room 5 UI & Pure-ESM hygiene for 02 <-> 03 Fusion', async () => {
  // 1. Seam Router integration (compact smoke)
  const seam = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: false });
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_zeta_bo_unbraided_fusion_verified, true);
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_fusion_50_mutant_parity_ready, true);

  // 2. Standalone Engine route
  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const standaloneRes = await engine.handle('POST', '/local-api/unbraided/zeta-bo-fusion', {
    include_50_mutant_crucible: true,
  });
  assert.equal(standaloneRes.status, 200);
  assert.equal(standaloneRes.json.ok, true);
  assert.equal(standaloneRes.json.data.schema, `${ZETA_BO_UNBRAIDED_FUSION_SCHEMA}:local-api`);
  assert.equal(standaloneRes.json.data.all_verified, true);
  assert.equal(standaloneRes.json.data.coupled_20_50_mutant_crucible.total_mutants_killed, 50);
  assert.equal(standaloneRes.json.data.signing_authority, false);
  assert.equal(standaloneRes.json.data.broadcast_authority, false);

  // 3. Live OS Daemon Bridge route (auth + CSRF parity)
  const secret = 'td613_test_fusion_02_03_bridge_secret_613';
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
    const sessionCookie = setCookie.split(';')[0];
    const loginJson = await loginRes.json();
    const csrfToken = loginJson.csrf_token;

    const fusionRes = await fetch(`${bridge.baseUrl}/local-api/unbraided/zeta-bo-fusion`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: sessionCookie,
        'x-td613-local-csrf': csrfToken,
      },
      body: JSON.stringify({ include_50_mutant_crucible: true }),
    });
    assert.equal(fusionRes.status, 200);
    const fusionJson = await fusionRes.json();
    assert.equal(fusionJson.ok, true);
    assert.equal(fusionJson.data.runtime_mode, 'NODE_OS_DAEMON');
    assert.equal(fusionJson.data.all_verified, true);
    assert.equal(fusionJson.data.coupled_20_50_mutant_crucible.total_mutants_killed, 50);
  } finally {
    await bridge.close();
  }

  // 4. Room 5 UI wiring & purge clearing
  const wbSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/wild-field/recon-salon/live-operator-workbench.js'), 'utf8');
  assert.match(wbSrc, /btn-run-zeta-bo-unbraided-fusion/);
  assert.match(wbSrc, /\/local-api\/unbraided\/zeta-bo-fusion/);
  assert.match(wbSrc, /liveOp\.zetaBoUnbraidedFusionResult = null;/);

  // 5. Pure-ESM & Dollhouse export static purity check
  const fusionSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/engine/td613-zeta-bo-unbraided-fusion.js'), 'utf8');
  assert.equal(/node:/.test(fusionSrc), false);
  assert.equal(/research\/offline-archives/.test(fusionSrc), false);
  assert.equal(/\bBuffer\b/.test(fusionSrc), false);
});

test('COUPLED-24 Layer 3: Grand Unified 55/55 Crucible, Seam Router 02<->04, /local-api/unbraided/zeta-bo-janus-v5 (200 & 403), and Room 5 UI', async () => {
  const c55 = runGrandUnified55MutantSixPairCrucible();
  assert.equal(c55.base_45_mutants_tested, 45);
  assert.equal(c55.fusion_50_mutants_tested, 50);
  assert.equal(c55.zj_5_mutants_tested, 5);
  assert.equal(c55.total_mutants_tested, 55);
  assert.equal(c55.total_mutants_killed, 55);
  assert.equal(c55.surviving_mutants, 0);
  assert.equal(c55.zero_survived_mutants, true);
  assert.equal(c55.zero_stub_lambdas, true);

  const seam = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: false });
  assert.equal(seam.stage_summaries.stage_3_custody_tribunal_rest.ch11_zeta_bo_janus_02_04_verified, true);

  const engine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const okRes = await engine.handle('POST', '/local-api/unbraided/zeta-bo-janus-v5', { include_55_mutant_crucible: true });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.json.data.schema, `${ZETA_BO_JANUS_COUPLED_SCHEMA}:local-api`);
  assert.equal(okRes.json.data.all_verified, true);
  assert.equal(okRes.json.data.grand_unified_55_mutant_crucible.total_mutants_killed, 55);

  const badRes = await engine.handle('POST', '/local-api/unbraided/zeta-bo-janus-v5', {
    context: { ...JANUS613_V3_AIRLOCK, note: '[::1]:8545' },
  });
  assert.equal(badRes.status, 403);
  assert.equal(badRes.json.error_code, 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL');

  const secret = 'td613_test_v5_bridge_secret_613';
  const bridge = await createOperatorLocalhostBridge({ port: 0, operatorSecret: secret, syntheticHarnessMode: true });
  try {
    const loginRes = await fetch(`${bridge.baseUrl}/local-api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ operator_secret: secret }),
    });
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    const { csrf_token: csrf } = await loginRes.json();
    const hdrs = { 'content-type': 'application/json', cookie, 'x-td613-local-csrf': csrf };

    const v5Res = await fetch(`${bridge.baseUrl}/local-api/unbraided/zeta-bo-janus-v5`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ include_55_mutant_crucible: true }),
    });
    assert.equal(v5Res.status, 200);
    const v5Json = await v5Res.json();
    assert.equal(v5Json.data.all_verified, true);
    assert.equal(v5Json.data.grand_unified_55_mutant_crucible.total_mutants_killed, 55);

    const v5Bad = await fetch(`${bridge.baseUrl}/local-api/unbraided/zeta-bo-janus-v5`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ context: { ...JANUS613_V3_AIRLOCK, operational_authorization: true } }),
    });
    assert.equal(v5Bad.status, 403);
  } finally {
    await bridge.close();
  }

  const wbSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/wild-field/recon-salon/live-operator-workbench.js'), 'utf8');
  assert.match(wbSrc, /btn-run-zeta-bo-janus-v5/);
  assert.match(wbSrc, /\/local-api\/unbraided\/zeta-bo-janus-v5/);
  assert.match(wbSrc, /liveOp\.zetaBoJanusV5Result = null;/);
});
