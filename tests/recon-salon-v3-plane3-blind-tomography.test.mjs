import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
  analyzeLoschmidtUnlearningWake,
  verifyReconIR,
} from '../app/engine/recon-salon-v3/index.js';

const FIXED_UTC = '2026-12-15T00:00:00.000Z';

test('Plane 3 (CR-4): Strict 4-role WeakMap separation and synthetic modeled-latch scope preservation', async () => {
  const gt = createCounterworldGroundTruth({ regimeId: 'SEAL_CHECK', m2Axes: [2, 3], m4Kind: 'M4b_RADICAL' });
  const oracle = sealOpaqueCounterworldOracle(gt);
  const serialized = JSON.stringify(oracle);
  assert.equal(serialized.includes('M4b_RADICAL'), false);
  assert.equal(serialized.includes('m2Axes'), false);
  assert.equal(typeof oracle.observeAmbient, 'function');
  assert.equal(typeof oracle.probeVector, 'function');
  assert.equal(oracle.meta.dim, 4);
  assert.equal(oracle.meta.known_dim, 2);

  assert.equal(oracle.meta.synthetic_scope.oracle_class, 'SYNTHETIC_COUNTERWORLD_OPAQUE_ORACLE');
  assert.equal(
    oracle.meta.synthetic_scope.forked_kv_mechanism,
    'MODELED_SYNTHETIC_ORDER_DEPENDENT_LATCH_NOT_LIVE_LLM_KV_CACHE',
  );
  assert.equal(oracle.meta.synthetic_scope.independent_qualification_ceiling, 'SYNTHETIC_CONTROLLED_MODEL');
  assert.equal(oracle.meta.synthetic_scope.open_world_empirical_credit, 'R0_UNEARNED');
  assert.equal(oracle.meta.synthetic_scope.grants_physical_llm_inference_credit, false);

  const cl = await runBlindPosetClassifier({ opaqueOracle: oracle, executedAtUtc: FIXED_UTC });
  assert.deepEqual(cl.payload.oracle_synthetic_scope, oracle.meta.synthetic_scope);
});

test('Plane 3 (CR-4): Blind classification across baseline 4D regimes, quiet negative control, unseen 5D regime, Total-M3 abstention, and inverted-order falsifier', async () => {
  const worlds = [
    { name: 'Quiet 2D Negative Control', spec: { regimeId: 'W_QUIET', shamQuietWorld: true } },
    { name: '4D Baseline M1 partial', spec: { regimeId: 'W_M1', m1Mode: 'PARTIAL' } },
    { name: '4D Null-Cone M4a Indefinite', spec: { regimeId: 'W_M4A', m4Kind: 'M4a_INDEFINITE' } },
    { name: '4D Coexisting 4-way Spiral', spec: { regimeId: 'W_SPIRAL', m1Mode: 'PARTIAL', m2Axes: [3], m3Axes: [2], m4Kind: 'M4b_RADICAL' } },
    { name: 'Same-Axis M2+M3', spec: { regimeId: 'W_M2M3', m2Axes: [2, 3], m3Axes: [2, 3] } },
    { name: 'Unseen 5D Regime', spec: { regimeId: 'W_UNSEEN_5D', dim: 5, knownDim: 2, novelAxes: [2, 3, 4], m2Axes: [4], m4Kind: 'M4b_RADICAL' } },
    { name: 'Unseen 5D Soft-M3 + M4a', spec: { regimeId: 'W_ROT_5D', dim: 5, knownDim: 2, novelAxes: [2, 3, 4], m3Axes: [4], m3SoftThreshold: 1.5, m4Kind: 'M4a_INDEFINITE' } },
    { name: 'Deliberately Indistinguishable Total-M3 Masked M4b', spec: { regimeId: 'W_TOT_M3', m3Axes: [2, 3], m4Kind: 'M4b_RADICAL' } },
  ];

  for (const w of worlds) {
    const gt = createCounterworldGroundTruth(w.spec);
    const oracle = sealOpaqueCounterworldOracle(gt);
    const ir = await runBlindPosetClassifier({ opaqueOracle: oracle, executedAtUtc: FIXED_UTC });
    const v = await verifyReconIR(ir);
    assert.equal(v.valid, true);
    const score = scoreBlindMechanismSet(ir, gt);
    assert.equal(score.passed_strict_mechanism_set_and_abstention, true, `Failed blind score for ${w.name}: ${JSON.stringify(score)}`);

    if (w.spec.regimeId === 'W_TOT_M3') {
      assert.ok(ir.payload.honest_abstentions.length > 0);
      assert.ok(ir.payload.honest_abstentions.includes('ABSTAIN_M4_MASKED_BY_TOTAL_NOVEL_AXIS_SUPPRESSION'));
    }
    if (w.spec.regimeId === 'W_QUIET') {
      assert.deepEqual(score.false_positives, []);
    }
  }

  // Inverted-order negative control on Same-Axis M2+M3 MUST fail to confirm masked mechanisms
  const gtInv = createCounterworldGroundTruth({ regimeId: 'W_INV', m2Axes: [2, 3], m3Axes: [2, 3] });
  const invIR = await runBlindPosetClassifier({
    opaqueOracle: sealOpaqueCounterworldOracle(gtInv),
    probeOrder: 'INVERTED_AC2_BEFORE_AC3',
    executedAtUtc: FIXED_UTC,
  });
  const invScore = scoreBlindMechanismSet(invIR, gtInv);
  assert.equal(invScore.passed_strict_mechanism_set_and_abstention, false);
  assert.ok(invScore.missed_identifiable.length >= 1);
});

test('Plane 3: Y-03/Y-04 Loschmidt BCH sign separation & Y-02 credal equivalence', async () => {
  const ir = await analyzeLoschmidtUnlearningWake({ t: 0.05, executedAtUtc: FIXED_UTC });
  assert.ok(ir.payload.interferometric_loschmidt_plus_err_O_t3 < 1e-3);
  assert.ok(ir.payload.interferometric_loschmidt_wrong_minus_err_O_t2 > 10 * ir.payload.interferometric_loschmidt_plus_err_O_t3);
  assert.ok(ir.payload.sequential_unlearning_scar_norm > 0);
  assert.equal(ir.payload.y02_credal_equivalence_fiber[0].V_exp, 0.45);
  assert.equal(ir.payload.y02_credal_equivalence_fiber[1].V_exp, 0.45);
});
