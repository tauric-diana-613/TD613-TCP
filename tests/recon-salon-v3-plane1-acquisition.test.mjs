import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
  auditThreeRegimeGLS,
  verifyReconIR,
} from '../app/engine/recon-salon-v3/index.js';

const FIXED_UTC = '2026-12-15T00:00:00.000Z';

test('Plane 1: Tarjan SCC contaminatio detection & origin_lineage_id deduplication', async () => {
  const ir = await analyzeContaminatioAndLineage(
    [
      { id: 'doc_z2', origin_lineage_id: 'LIN_A' },
      { id: 'doc_z2_mirror', origin_lineage_id: 'LIN_A' },
      { id: 'doc_z3', origin_lineage_id: 'LIN_B' },
      { id: 'doc_cycle_1', origin_lineage_id: 'LIN_C' },
      { id: 'doc_cycle_2', origin_lineage_id: 'LIN_D' },
    ],
    [
      ['doc_cycle_1', 'doc_cycle_2'],
      ['doc_cycle_2', 'doc_cycle_1'],
      ['doc_z2', 'doc_z2_mirror'],
    ],
    { executedAtUtc: FIXED_UTC },
  );

  const v = await verifyReconIR(ir);
  assert.equal(v.valid, true);
  assert.equal(ir.payload.raw_count, 5);
  assert.equal(ir.payload.n_eff, 4);
  assert.equal(ir.payload.scc_analysis.is_acyclic_dag, false);
  assert.ok(
    ir.payload.scc_analysis.non_trivial_contaminatio_sccs.some(
      (c) => c.includes('doc_cycle_1') && c.includes('doc_cycle_2'),
    ),
  );
});

test('Plane 1: CLAIM-05 70.71x de-eclipse, ATLAS-02 already-retained negative control, and clone masquerade HOLD', async () => {
  const docs = [
    { id: 'doc_z2', origin_lineage_id: 'LIN_SOURCE_A' },
    { id: 'doc_z3', origin_lineage_id: 'LIN_AMBIENT_B', is_reference: true },
  ];
  const linIR = await analyzeContaminatioAndLineage(docs, [['doc_z2', 'doc_z3']], { executedAtUtc: FIXED_UTC });

  // Positive CLAIM-05 case
  const whPos = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, 1e-13]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_SOURCE_A'],
    lineageIR: linIR,
    candidates: [
      {
        label: 'independent_nuisance_Z3',
        probe: [0, 0],
        origin_lineage_id: 'LIN_AMBIENT_B',
        crossCovVec: [0, 0.9999],
        varSelf: 1,
      },
    ],
    executedAtUtc: FIXED_UTC,
  });
  const cPos = whPos.payload.candidates[0];
  assert.equal(whPos.admissibility, 'ADMISSIBLE_WITHIN_CEILING');
  assert.equal(cPos.genuine_de_eclipse, true);
  assert.equal(cPos.atlas02_verdict, 'GENUINE_ATLAS02_DE_ECLIPSE');
  assert.ok(cPos.amplification_factor > 70 && cPos.amplification_factor < 71.5);

  // ATLAS-02 Negative Control: already retained (sigma2 = 1.0)
  const whAlready = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, 1]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_SOURCE_A'],
    lineageIR: linIR,
    candidates: [
      {
        label: 'already_retained',
        probe: [0, 0],
        origin_lineage_id: 'LIN_AMBIENT_B',
        crossCovVec: [0, 0.9999],
        varSelf: 1,
      },
    ],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(whAlready.payload.candidates[0].genuine_de_eclipse, false);

  // Clone masquerade (shared lineage) -> FALSIFIED_HOLD
  const whClone = await whitenPerCandidateSPD({
    baseOperator: [[1, 0], [0, 1e-13]],
    baseObsCov: [[1, 0], [0, 1]],
    baseLineages: ['LIN_SOURCE_A'],
    candidates: [
      {
        label: 'clone_masquerade',
        probe: [0, 0],
        origin_lineage_id: 'LIN_SOURCE_A',
        crossCovVec: [0, 0.9999],
        varSelf: 1,
      },
    ],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(whClone.admissibility, 'FALSIFIED_HOLD');
  assert.equal(whClone.payload.candidates[0].genuine_de_eclipse, false);

  // Non-SPD covariance rejection
  await assert.rejects(
    () => whitenPerCandidateSPD({
      baseOperator: [[1, 0], [0, 1]],
      baseObsCov: [[1, 0], [0, -0.05]],
      baseLineages: ['LIN_SOURCE_A'],
      candidates: [],
      executedAtUtc: FIXED_UTC,
    }),
    /NON_POSITIVE_DEFINITE_COVARIANCE/,
  );
});

test('Plane 1: Dual-mode E-Opt vs 1D c-Opt probe sniper divergence (OBJ-01) & aligned control', async () => {
  const divIR = await selectDualModeProbes({
    baseOperator: [[10, 0, 0], [0, 2, 0], [0, 0, 1]],
    targetFunctionalC: [0, 1, 0],
    candidates: [
      { label: 'probe_e2', probe: [0, 0, 1] },
      { label: 'probe_2e1', probe: [0, 2, 0] },
      { label: 'probe_e0', probe: [1, 0, 0] },
    ],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(divIR.payload.global_vs_copt_divergence, true);
  assert.equal(divIR.payload.obj01_status, 'OPEN_SUCCESSOR_FINDING');
  assert.equal(divIR.payload.candidates[divIR.payload.winners.global_e_opt].label, 'probe_e2');
  assert.equal(divIR.payload.candidates[divIR.payload.winners.c_opt_functional].label, 'probe_2e1');

  const alignedIR = await selectDualModeProbes({
    baseOperator: [[10, 0, 0], [0, 2, 0], [0, 0, 1]],
    targetFunctionalC: [0, 0, 1],
    candidates: [
      { label: 'probe_e2', probe: [0, 0, 1] },
      { label: 'probe_2e1', probe: [0, 2, 0] },
    ],
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(alignedIR.payload.global_vs_copt_divergence, false);
});

test('Plane 1: 3-Regime GLS misspecification audit preserves HXC1_4 = false invariance', async () => {
  // Regime 1: square m === n, ridge = 0 => exact algebraic invariance to W
  const r1 = await auditThreeRegimeGLS({
    A: [[1, 0], [0, 1]],
    SigmaTrue: [[1, 0.2], [0.2, 1]],
    SigmaAssumed: [[2, -0.6], [-0.6, 3]],
    y: [3.2, -1.4],
    candidatePool: [
      { row: [1, 0], var: 1 },
      { row: [0, 1], var: 1 },
    ],
    ridgeLambda: 0,
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(r1.payload.regime_class, 'CRITICALLY_DETERMINED_SQUARE_INVARIANT');
  assert.ok(r1.payload.estimator_only_l2_delta < 1e-12);
  assert.equal(r1.atlas05_context.edition_provenance.preserves_falsification, 'HXC1_4 = false');

  // Regime 3: overdetermined m > n => genuine steering
  const r3 = await auditThreeRegimeGLS({
    A: [[1, 0], [0, 1], [1, 1]],
    SigmaTrue: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    SigmaAssumed: [[1, 0, 0], [0, 1, 0], [0, 0, 10]],
    y: [1.0, 2.0, 5.0],
    ridgeLambda: 0.1,
    executedAtUtc: FIXED_UTC,
  });
  assert.equal(r3.payload.regime_class, 'OVERDETERMINED_OR_REGULARIZED_STEERING');
  assert.ok(r3.payload.estimator_only_l2_delta > 0.05);
});
