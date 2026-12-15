import assert from 'node:assert/strict';
import test from 'node:test';
import {
  Q,
  K1_METRIC_SPECS,
  projectK1Exact,
  compareNormalizedResidualAgainstFloor,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
  analyzeFourCoordinateQuotient,
  verifyReconIR,
} from '../app/engine/recon-salon-v3/index.js';

const FIXED_UTC = '2026-12-15T00:00:00.000Z';

test('Plane 2 (CR-1): q-normalized Pell metrics match canonical T_2, expose Evelyn distortion, and separate parity vs encoding faithfulness', async () => {
  assert.equal(K1_METRIC_SPECS.PELL_LOWER_17_38.q.toString(), '17');
  assert.equal(K1_METRIC_SPECS.PELL_UPPER_4_9.q.toString(), '4');
  assert.equal(K1_METRIC_SPECS.EVELYN_1_2_5_11.kind, 'LEGACY_FLOOR_NON_PELL');
  assert.ok(K1_METRIC_SPECS.EVELYN_1_2_5_11.distortion_display > 1.1);

  const eEven = Array(16).fill(0); eEven[0] = 1; eEven[8] = 1;
  const eOdd = Array(16).fill(0); eOdd[4] = 1; eOdd[12] = 1;
  const eMix = Array(16).fill(0); eMix[0] = 1; eMix[4] = 1;
  const target = Array(16).fill(0); target[4] = 1;

  // Parity-graded tau-invariant basis matches canonical T_2 identically over Q
  const k1Parity = await projectK1Exact({
    basisCols: [eEven, eOdd],
    targetVec: target,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(k1Parity.payload.is_q_normalized, true);
  assert.equal(k1Parity.payload.rational_projection_closure.matches_canonical_T2_identically, true);
  assert.equal(k1Parity.payload.parity_over_capture_audit.parity_split_overcaptures_unseen_tau_conjugate, false);
  assert.equal(k1Parity.payload.encoder_faithfulness_boundary.arithmetic_exactness_implies_faithful_encoding, false);
  assert.equal(k1Parity.payload.encoder_faithfulness_boundary.faithful_encoding_certified, false);

  // Mixed-parity (1 + alpha) basis breaks T_2 rationality & over-captures via parity split
  const k1Mixed = await projectK1Exact({
    basisCols: [eMix],
    targetVec: target,
    metricMode: 'PELL_LOWER_17_38',
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(k1Mixed.payload.rational_projection_closure.matches_canonical_T2_identically, false);
  assert.equal(k1Mixed.payload.parity_over_capture_audit.parity_split_overcaptures_unseen_tau_conjugate, true);

  // Floor comparison: normalized passes; unnormalized fails closed
  const floorOk = await compareNormalizedResidualAgainstFloor({
    residualIR: k1Mixed,
    floorNumerator: 1n,
    floorDenominator: 4n,
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(floorOk.admissibility, 'ADMISSIBLE_WITHIN_CEILING');
  assert.equal(floorOk.payload.q_normalized, true);

  const floorFail = await compareNormalizedResidualAgainstFloor({
    residualIR: k1Mixed,
    floorNumerator: 1n,
    isQNormalizedFlagOverride: false,
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(floorFail.admissibility, 'FALSIFIED_HOLD');
});

test('Plane 2 (CR-2): 4-valued exact Mahler certifier handles cyclotomic, M=phi, Salem (+/-x), repeated roots, degree budget, and bit exhaustion', async () => {
  const cases = [
    { name: 'cyclotomic unit x^6+1', coeffs: [1, 0, 0, 0, 0, 0, 1], expected: 'CERTIFIED_UNIT_M_EQ_1' },
    { name: 'phi equality x^2-x-1', coeffs: [1, -1, -1], expected: 'CERTIFIED_AT_OR_ABOVE_PHI' },
    { name: 'phi^2 repeated (x^2-x-1)^2', coeffs: [1, -2, -1, 2, 1], expected: 'CERTIFIED_AT_OR_ABOVE_PHI' },
    { name: 'R6(+x) Salem < phi', coeffs: [1, 0, -1, -1, -1, 0, 1], expected: 'CERTIFIED_BELOW_PHI_VIOLATION' },
    { name: 'R6(-x) negated Salem blind spot', coeffs: [1, 0, -1, 1, -1, 0, 1], expected: 'CERTIFIED_BELOW_PHI_VIOLATION' },
    { name: 'L10(+x) Lehmer < phi', coeffs: [1, 1, 0, -1, -1, -1, -1, -1, 0, 1, 1], expected: 'CERTIFIED_BELOW_PHI_VIOLATION' },
    { name: 'L10(-x) negated Lehmer', coeffs: [1, -1, 0, 1, -1, 1, -1, 1, 0, -1, 1], expected: 'CERTIFIED_BELOW_PHI_VIOLATION' },
    { name: 'Plastic x^3-x-1 < phi', coeffs: [1, 0, -1, -1], expected: 'CERTIFIED_BELOW_PHI_VIOLATION' },
    { name: 'Repeated plastic (x^3-x-1)^2 >= phi', coeffs: [1, 0, -2, -2, 1, 2, 1], expected: 'CERTIFIED_AT_OR_ABOVE_PHI' },
    { name: 'Degree-8 irreducible non-recip HOLD', coeffs: [1, 0, 0, 0, 0, 0, 0, -1, -1], expected: 'UNRESOLVED_WITHIN_BUDGET' },
  ];

  for (const c of cases) {
    const ir = await certifyMahlerFloorExact(c.coeffs, { executedAtUtc: FIXED_UTC });
    const v = await verifyReconIR(ir);
    assert.equal(v.valid, true, `IR invalid for ${c.name}`);
    assert.equal(ir.payload.verdict, c.expected, `Unexpected verdict for ${c.name}: ${ir.payload.method}`);
  }

  // Computational bit-budget exhaustion must abstain honestly as UNRESOLVED_WITHIN_BUDGET
  const exhausted = await certifyMahlerFloorExact([1, 0, -2, -2, 1, 2, 1], { maxBitBudget: 4, executedAtUtc: FIXED_UTC });
  assert.equal(exhausted.payload.verdict, 'UNRESOLVED_WITHIN_BUDGET');
  assert.equal(exhausted.payload.method, 'COMPUTATIONAL_BIT_BUDGET_EXHAUSTED');
});

test('Plane 2 (CR-3): Relational path-join Mobius (+4 vs 0) & 4 non-fungible quotient coordinates with bounded NESS scope', async () => {
  const mobIR = await computeRelationalPathJoinMobius({
    channelEdges: [['A->B'], ['B->C'], ['C->D']],
    targetEdge: 'A->D',
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(mobIR.payload.relational_mobius_exact, '4');
  assert.equal(mobIR.payload.linear_span_mobius_exact, '0');

  const qIR = await analyzeFourCoordinateQuotient({
    states: ['x1', 'x2', 'x3', 'x4'],
    q1: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
    q2: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
    p1: { cA: 'w', cB: 'w' },
    p2: { s1: 'w', s2: 'w' },
    supportK: { x1: ['z1'], x2: ['z1', 'z2'], x3: ['z2'], x4: ['z1', 'z3'] },
    weightsMu: { x1: 0.25, x2: 0.25, x3: 0.25, x4: 0.25 },
    unfoldingCostsE: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
    nessRates: { kAB: 2, kBC: 2, kCA: 2, kBA: 0.5, kCB: 0.5, kAC: 0.5 },
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(qIR.payload.boolean_compatibility.is_weakly_cartesian, true);
  assert.equal(qIR.payload.cardinality_multiplicity.min_positive_joint_fiber, 1);
  assert.ok(qIR.payload.probability_weighting.conditional_shannon_entropy_y1.cA > 0);
  assert.equal(
    qIR.payload.acquisition_and_unfolding_cost.ness_finite_countermodel.scope_status,
    'FINITE_COUNTERMODEL_ONLY_NOT_UNIVERSAL_THERMODYNAMIC_LAW',
  );
  assert.equal(qIR.payload.acquisition_and_unfolding_cost.ness_finite_countermodel.pfaffian_c1_integrable, false);
});
