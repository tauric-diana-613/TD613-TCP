import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  QUADRIDIRECTIONAL_MATRIX_SCHEMA,
  ARCHIVE_VERTICES,
  buildQuadridirectional16CellMatrix,
  evaluateQuadridirectionalLiveRescueCoupling,
  auditFourTernarySimplexFaces,
  auditFourSimplexInteriorAndCechH2,
  runQuadridirectionalFiveHigherOrderMutants,
  runQuadridirectional60MutantCrucible,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../app/engine/td613-quadridirectional-four-archive-matrix.js';
import { runSymbioticFederatedSeamTraversal } from '../app/engine/td613-symbiotic-seam-router.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';

const ROOT = process.cwd();

test('QM-1: 16-cell directed quadridirectional matrix covers all 4x4 transitions with non-empty remainders & live causal holds', () => {
  assert.equal(ARCHIVE_VERTICES.length, 4);
  const clean = buildQuadridirectional16CellMatrix();
  assert.equal(clean.total_cells, 16);
  assert.equal(clean.diagonal_cells, 4);
  assert.equal(clean.off_diagonal_cells, 12);
  assert.equal(clean.all_remainders_explicit, true);
  assert.equal(clean.held_cell_count, 0);

  const uniqueKeys = new Set(clean.cells.map((c) => c.key));
  assert.equal(uniqueKeys.size, 16);
  for (const cell of clean.cells) {
    assert.equal(cell.no_scalar_crown, true);
    assert.ok(cell.preserved_invariants.length >= 2);
    assert.ok(cell.unrepresentable_remainder.note.length > 10);
  }

  // Hostile QM-GAP-01 propagation: upstream deficit or Q3 Sybil cover MUST flip cells to HELD
  const held = buildQuadridirectional16CellMatrix({
    upstreamStage1Clean: false,
    liveRpcQ3FlightReady: false,
  });
  assert.ok(held.held_cell_count >= 10, `Expected >=10 held cells under dual fault, got ${held.held_cell_count}`);
});

test('QM-2: FACE_F124 live 4-way rescue coupling tightens QIF under Q3 Sybil collapse and enforces Artin B_4 + Airgap + PLANE_D', () => {
  const clean = evaluateQuadridirectionalLiveRescueCoupling();
  assert.equal(clean.sybil_compromised, false);
  assert.equal(clean.qif_zero_leakage, true);
  assert.equal(clean.artin_b4_braid_admitted, true);
  assert.equal(clean.sandbox_preflight_clean, true);
  assert.equal(clean.signing_authority, false);
  assert.equal(clean.broadcast_authority, false);
  assert.equal(clean.release_authority, false);

  const hostile = evaluateQuadridirectionalLiveRescueCoupling({
    liveRpcAudit: {
      endpoints: [
        { id: 'rpc_1', deps: ['cf_edge', 'aws_east'] },
        { id: 'rpc_2', deps: ['cf_edge', 'gcp_west'] },
        { id: 'rpc_3', deps: ['aws_east', 'gcp_west'] },
      ],
    },
    airgapVerified: false,
  });
  assert.equal(hostile.sybil_compromised, true);
  assert.equal(hostile.qif_dynamically_tightened_by_q3, true);
  assert.equal(hostile.qif_zero_leakage, false);
  assert.equal(hostile.sandbox_preflight_clean, false);
  assert.equal(hostile.disposition, 'HOLD_QUADRIDIRECTIONAL_SYBIL_QIF_BRAID_AIRGAP_COUPLING');
});

test('QM-3: All 4 ternary faces (F123, F124, F134, F234) and 3-simplex interior K_1234 (Euler=1, Borromean Cech H^2, 4-cycle taint) pass', () => {
  const faces = auditFourTernarySimplexFaces();
  assert.equal(faces.face_count, 4);
  assert.equal(faces.all_four_faces_verified, true);
  assert.deepEqual(
    faces.faces.map((f) => f.face_id),
    ['FACE_F123', 'FACE_F124', 'FACE_F134', 'FACE_F234'],
  );

  const k1234 = auditFourSimplexInteriorAndCechH2({ legTaints: [false, false, true, false] });
  assert.equal(k1234.simplex_counts.euler_characteristic, 1);
  assert.equal(k1234.borromean_cech_h2_obstruction.pairwise_edges_insufficient_for_ternary_faces, true);
  assert.equal(k1234.four_cycle_holonomy.folded_taint, true);
  assert.equal(k1234.four_cycle_holonomy.taint_monotone_non_erasable, true);
  assert.equal(k1234.non_collapsible_evidence_verified, true);
  assert.equal(k1234.all_verified, true);
});

test('QM-4: Grand Quadridirectional 60/60 Mutant Crucible kills 60/60 while keeping 45/45, 50/50, and 55/55 pinned', () => {
  const extra5 = runQuadridirectionalFiveHigherOrderMutants();
  assert.equal(extra5.mutants_tested, 5);
  assert.equal(extra5.mutants_killed, 5);
  assert.equal(extra5.zero_survived_mutants, true);

  const crucible60 = runQuadridirectional60MutantCrucible();
  assert.equal(crucible60.base_45_pinned_killed, 45);
  assert.equal(crucible60.base_50_pinned_killed, 50);
  assert.equal(crucible60.base_55_pinned_killed, 55);
  assert.equal(crucible60.quadridirectional_5_killed, 5);
  assert.equal(crucible60.total_mutants_tested, 60);
  assert.equal(crucible60.total_mutants_killed, 60);
  assert.equal(crucible60.zero_survived_mutants, true);
  assert.equal(crucible60.zero_decorative_defenses, true);
});

test('QM-5: Seam Router propagates live Stage 1/2/RPC deficits into Quadridirectional Matrix, reports 15 scars incl. RED_SCAR_11, and keeps Tier-1 Smoke < 1500ms', async () => {
  const res = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: false });
  assert.equal(res.admitted, true);
  assert.ok(res.elapsed_ms < 1500, `Tier-1 smoke exceeded 1500ms budget: ${res.elapsed_ms}ms`);
  assert.equal(res.stage_summaries.stage_3_custody_tribunal_rest.ch11_wave8_mechanistic_red_scar_11_active, true);
  assert.equal(res.stage_summaries.stage_3_custody_tribunal_rest.ch11_total_accessioned_scars_15, true);
  assert.equal(res.stage_summaries.stage_3_custody_tribunal_rest.ch11_quadridirectional_matrix_verified, true);
  // Default traversal injects hostile candidateFraming -> Stage 1 deficit MUST propagate into held cells!
  assert.equal(res.causal_propagation_summary.quadridirectional_causal_clean, false);
  assert.equal(res.causal_propagation_summary.quadridirectional_held_cells, res.stage_summaries.stage_3_custody_tribunal_rest.ch11_quadridirectional_held_cells);
  assert.equal(res.stage_summaries.stage_3_custody_tribunal_rest.ch11_quadridirectional_causal_propagation_verified, true);
  assert.ok(res.stage_summaries.stage_3_custody_tribunal_rest.ch11_quadridirectional_held_cells > 0);
});

test('QM-6: Standalone engine POST /local-api/unbraided/quadridirectional-matrix enforces 200 / 403 airlock / 400 wallet-secret guard & truthful compact_smoke', async () => {
  const engine = createStandaloneEngine({ runtimeMode: 'BROWSER_STANDALONE' });

  // RP-TP-23 / RP-TP-49: compact_smoke=true defers Tier-2 faces and NEVER claims all_verified=true
  const smokeRes = await engine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
    compact_smoke: true,
    include_60_mutant_crucible: false,
  });
  assert.equal(smokeRes.status, 200);
  assert.equal(smokeRes.json.ok, true);
  assert.equal(smokeRes.json.data.schema, `${QUADRIDIRECTIONAL_MATRIX_SCHEMA}:local-api`);
  assert.equal(smokeRes.json.data.tier2_deferred, true);
  assert.equal(smokeRes.json.data.smoke_tier1_verified, true);
  assert.equal(smokeRes.json.data.all_verified, false);
  assert.equal(smokeRes.json.data.matrix_16_cells.total_cells, 16);

  // Full non-smoke evaluation verifies all 4 ternary faces -> all_verified === true
  const fullRes = await engine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
    compact_smoke: false,
    include_60_mutant_crucible: false,
  });
  assert.equal(fullRes.status, 200);
  assert.equal(fullRes.json.data.tier2_deferred, false);
  assert.equal(fullRes.json.data.all_verified, true);

  // Hostile negative controls: legTaints & upstreamStage2Clean=false propagate causally
  const stage2Held = runQuadridirectionalFourArchiveMatrixSuite({
    compactSmoke: false,
    include60MutantCrucible: false,
    upstreamStage2Clean: false,
    legTaints: [true, false, false, false],
  });
  const f234 = stage2Held.ternary_4_faces.faces.find((f) => f.face_id === 'FACE_F234');
  assert.equal(f234.upstream_stage2_clean, false);
  assert.equal(f234.disposition, 'HOLD_UPSTREAM_STAGE2_DEFICIT');
  assert.equal(stage2Held.causal_clean, false);
  assert.ok(stage2Held.matrix_16_cells.held_cell_count > 0);

  // Invalid airlockPayload fails closed inside FACE_F134 without uncaught throw
  const badAirlockFaces = auditFourTernarySimplexFaces({
    airlockPayload: { signing_authority: true },
    compactSmoke: true,
  });
  const f134 = badAirlockFaces.faces.find((f) => f.face_id === 'FACE_F134');
  assert.equal(f134.disposition, 'FACE_F134_AIRLOCK_HELD');
  assert.equal(f134.all_invariants_verified, false);

  const airlockFail = await engine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
    context: {
      offline_only: true,
      synthetic_controlled_targets_only: true,
      signing_authority: true,
      broadcast_authority: false,
      release_authority: false,
    },
  });
  assert.equal(airlockFail.status, 403);
  assert.equal(airlockFail.json.error_code, 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL');

  const secretFail = await engine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
    seed_phrase: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
  });
  assert.equal(secretFail.status, 400);
  assert.equal(secretFail.json.error_code, 'PROHIBITED_WALLET_SECRET_INPUT_IN_QUADRIDIRECTIONAL_MATRIX');
});

test('QM-7: Static purity (zero node:*, zero Buffer, zero offline-archive imports) + Lean 4 Section 8 zero sorry/axiom', () => {
  const engineSrc = fs.readFileSync(path.join(ROOT, 'app/engine/td613-quadridirectional-four-archive-matrix.js'), 'utf8');
  assert.doesNotMatch(engineSrc, /node:/);
  assert.doesNotMatch(engineSrc, /\bBuffer\b/);
  assert.doesNotMatch(engineSrc, /research\/offline-archives/);

  const leanSrc = fs.readFileSync(path.join(ROOT, 'docs/research/zeta-fadt/F613DisclinationBurauTheorem.lean'), 'utf8');
  const leanNoComments = leanSrc
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '');
  assert.match(leanNoComments, /theorem_quadridirectional_simplex_euler_and_16_cells/);
  assert.match(leanNoComments, /theorem_borromean_ternary_face_obstruction_vs_pairwise_uniformity/);
  assert.match(leanNoComments, /theorem_four_cycle_non_erasable_taint_and_authority_closure/);
  assert.doesNotMatch(leanNoComments, /\bsorry\b/);
  assert.doesNotMatch(leanNoComments, /\baxiom\b/);
});

test('QM-8: RP-TP-57 live rescue coupling propagates publicMempoolFunding, atomicPreCallExtcodehashGuard, and predatorAssay defects', () => {
  const mempoolHostile = evaluateQuadridirectionalLiveRescueCoupling({
    publicMempoolFunding: true,
    atomicPreCallExtcodehashGuard: true,
  });
  assert.equal(mempoolHostile.sandbox_preflight_clean, false);
  assert.equal(mempoolHostile.qif_zero_leakage, false);
  assert.ok(mempoolHostile.blockers.includes('PUBLIC_MEMPOOL_FUNDING_EXPOSED'));

  const extGuardOff = evaluateQuadridirectionalLiveRescueCoupling({
    publicMempoolFunding: false,
    atomicPreCallExtcodehashGuard: false,
  });
  assert.equal(extGuardOff.sandbox_preflight_clean, false);
  assert.ok(extGuardOff.blockers.includes('ATOMIC_PRE_CALL_EXTCODEHASH_GUARD_DISABLED'));

  const predatorFailed = evaluateQuadridirectionalLiveRescueCoupling({
    predatorAssay: { ready_for_human_signing_review: false, live_defect_count: 2 },
  });
  assert.equal(predatorFailed.sandbox_preflight_clean, false);
  assert.ok(predatorFailed.blockers.includes('PREDATOR_ASSAY_LIVE_DEFECTS_PRESENT'));
});
