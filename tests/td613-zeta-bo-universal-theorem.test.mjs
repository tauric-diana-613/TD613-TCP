import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  SEVEN_NON_SUBMODULAR_COUNTEREXAMPLES,
  ZETA_BO_ACCESSION_RECORD_ID,
  ZETA_BO_UNIVERSAL_HYPOTHESES,
  ZETA_BO_UNIVERSAL_STATUS,
  ZETA_BO_UNIVERSAL_THEOREM_SCHEMA,
  evaluateConditionalMinEntropyReduction,
  evaluateExperimentCDistributedVsCommonKnowledge,
  evaluateExperimentDCorrelatedErrorHypergraph,
  evaluateQifBilateralChannelLeakage,
  runEmergenceHqJointWarrantExperimentsCtoF,
  runUniversalZetaBoVerificationSuite,
  verifyEclipseOmegaGapDecompositionTheorem,
  verifyNecessaryAndSufficientUniversalZetaFadtTheorem,
  verifyUniversalBoundedObserverCollisionTheorem
} from '../app/engine/td613-zeta-bo-universal-theorem.js';

const ROOT = process.cwd();

function sha256File(relPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, relPath))).digest('hex');
}

test('3.3.1 Archival provenance: P1, ASH_TOMO, source manifest, and non-retroactive Encyclopedia accession match exact SHA-256', () => {
  const manifestPath = path.join(ROOT, 'docs/research/zeta-fadt/sources/ZETA_BO_SOURCE_MANIFEST.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.accession_record_id, ZETA_BO_ACCESSION_RECORD_ID);
  assert.equal(manifest.historical_encyclopedia_immutability.original_843_records_mutated, false);

  for (const src of manifest.sources) {
    const abs = path.join(ROOT, src.repo_path);
    assert.ok(fs.existsSync(abs), `Missing archived source: ${src.repo_path}`);
    assert.equal(fs.statSync(abs).size, src.bytes, `Byte size mismatch for ${src.source_key}`);
    assert.equal(sha256File(src.repo_path), src.sha256, `SHA-256 mismatch for ${src.source_key}`);
  }

  const accessionPath = path.join(ROOT, 'app/encyclopedia/intake/admitted', `${ZETA_BO_ACCESSION_RECORD_ID}.json`);
  assert.ok(fs.existsSync(accessionPath), 'Admitted Encyclopedia accession record missing');
  const accession = JSON.parse(fs.readFileSync(accessionPath, 'utf8'));
  assert.equal(accession.schema, 'td613.research-accession/v1');
  assert.equal(accession.record.record_id, ZETA_BO_ACCESSION_RECORD_ID);
  assert.ok(accession.record.relations.some((r) => r.target === 'LAB-28'));

  const leanPath = path.join(ROOT, 'docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean');
  const leanText = fs.readFileSync(leanPath, 'utf8');
  assert.match(leanText, /theorem theorem_1_collision_refutes_exact_recovery/);
  assert.match(leanText, /theorem theorem_2_counterexample_refutes_H3/);
  assert.match(leanText, /theorem ns01_xor_synergy_refutes_H3/);
  assert.match(leanText, /theorem theorem_3_eclipse_omega_triangle_bound/);
});

test('3.3.2 Theorem 1: Universal bounded-observer collision and irreducible FADT gap', () => {
  const col = verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: 16, image_cardinality: 7 });
  assert.equal(col.verified, true);
  assert.equal(col.collision_guaranteed_unconditionally, true);
  assert.equal(col.exact_trajectory_recovery_possible, false);
  assert.equal(col.pigeonhole_min_max_fiber, 3);
  assert.ok(col.observed_max_fiber >= 3);
  assert.ok(col.fadt_union_intersection_gap >= 2);

  const exact = verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: 8, image_cardinality: 8 });
  assert.equal(exact.verified, true);
  assert.equal(exact.collision_guaranteed_unconditionally, false);
  assert.equal(exact.exact_trajectory_recovery_possible, true);
  assert.equal(exact.fadt_union_intersection_gap, 0);
});

test('3.3.2 Theorem 2: H1-H4 exact sufficiency & exact verification of all 7 non-submodular counterexamples + coupled repairs', () => {
  assert.equal(Object.keys(ZETA_BO_UNIVERSAL_HYPOTHESES).length, 4);
  assert.equal(SEVEN_NON_SUBMODULAR_COUNTEREXAMPLES.length, 7);

  const res = verifyNecessaryAndSufficientUniversalZetaFadtTheorem();
  assert.equal(res.verified, true);
  assert.equal(res.positive_lattice.h1_admissibility_preserved, true);
  assert.equal(res.positive_lattice.h2_monotone_verified, true);
  assert.equal(res.positive_lattice.h3_submodular_verified, true);
  assert.equal(res.positive_lattice.greedy_exact_recovery, true);
  assert.equal(res.counterexample_count, 7);
  assert.equal(res.all_seven_counterexamples_verified, true);

  for (const w of res.counterexample_witnesses) {
    assert.equal(w.violation_confirmed, true, `Counterexample ${w.id} violation must be confirmed`);
    assert.equal(w.repair_restores_exact_recovery, true, `Counterexample ${w.id} repair must restore exact recovery`);
  }
});

test('3.3.2 Theorem 3: Eclipse-Omega S != O != E gap decomposition and 0-bounce R_geom residual', () => {
  const t3 = verifyEclipseOmegaGapDecompositionTheorem();
  assert.equal(t3.verified, true);
  assert.equal(t3.states_distinct, true);
  assert.equal(t3.projections_collide, true);
  assert.ok(t3.projection_deficit > 0);
  assert.ok(t3.noise_deficit > 0);
  assert.equal(t3.triangle_decomposition_holds, true);
  assert.equal(t3.zero_bounce_anomaly_detected, true);
  assert.ok(t3.geometric_closure_residual_R_geom > 0);
});

test('Full deterministic ZETA-BO universal theorem verification suite produces reproducible digest', () => {
  const r1 = runUniversalZetaBoVerificationSuite();
  const r2 = runUniversalZetaBoVerificationSuite();
  assert.equal(r1.schema, ZETA_BO_UNIVERSAL_THEOREM_SCHEMA);
  assert.equal(r1.universal_zeta_theorem_status, ZETA_BO_UNIVERSAL_STATUS);
  assert.equal(r1.all_passed, true);
  assert.equal(r1.certificate_digest_fnv64, r2.certificate_digest_fnv64);
});

test('RPB-B-4-S01: Lean 4 specification formalizes H1-H4 and all seven counterexamples NS-01..NS-07', () => {
  const lean = fs.readFileSync(path.join(process.cwd(), 'docs', 'research', 'zeta-fadt', 'ZetaBoUniversalTheorem.lean'), 'utf8');
  for (const sym of [
    'HypothesisH1Admissible',
    'HypothesisH2Monotone',
    'HypothesisH3Submodular',
    'HypothesisH4ProvenanceIndependent',
    'theorem_1_collision_refutes_exact_recovery',
    'theorem_2_monotone_non_degradation',
    'ns01_xor_synergy_refutes_H3',
    'ns02_threshold_quorum_refutes_H3',
    'ns03_destructive_cancellation_refutes_H2',
    'ns04_passphrase_path_refutes_H3',
    'ns05_shared_upstream_aliasing_refutes_H4',
    'ns06_retroactive_relabeling_refutes_H2',
    'ns06_retroactive_relabeling_refutes_H1',
    'ns07_cross_curve_create2_refutes_H3',
    'theorem_3_eclipse_omega_triangle_bound',
  ]) {
    assert.ok(lean.includes(sym), `Missing Lean 4 theorem/definition: ${sym}`);
  }
});

test('Coalition Pass #4 Hardening: H-1 explicit supports, H-3 typed MI keys, QIF simplex check & E-3 Emergence HQ Experiments C-F', () => {
  // H-1: Colliding hypotheses sharing identical action support yield 0 FADT action gap while colliding_hypothesis_count > 0
  const sharedSup = verifyUniversalBoundedObserverCollisionTheorem({
    hypothesis_count: 4,
    image_cardinality: 2,
    hypothesis_supports: [['SAFE_ACT'], ['SAFE_ACT'], ['SAFE_ACT'], ['SAFE_ACT']],
  });
  assert.equal(sharedSup.colliding_hypothesis_count, 4);
  assert.equal(sharedSup.fadt_support_model, 'DECLARED_EXPLICIT_ACTION_SUPPORTS');
  assert.equal(sharedSup.fadt_union_intersection_gap, 0);

  // H-3: Delimiter/type collision in evaluateConditionalMinEntropyReduction must NOT conflate "1" vs 1 or "a|b=c"
  const miTyped = evaluateConditionalMinEntropyReduction({
    worlds: [
      { p1: 'a|p2=b', p2: 'c', target: 0 },
      { p1: 'a', p2: 'b|p2=c', target: 1 },
    ],
    probeFns: { p1: (w) => w.p1, p2: (w) => w.p2 },
    subset: ['p1', 'p2'],
  });
  assert.equal(miTyped.mutual_info_bits, 1);

  // QIF simplex validation rejects negative or unnormalized channel rows
  assert.throws(
    () => evaluateQifBilateralChannelLeakage({ prior: [0.5, 0.5], channelMatrix: [[0.8, 0.8], [0.5, 0.5]] }),
    /INVALID_QIF_PROBABILITY_DISTRIBUTION/,
  );

  // E-3: Emergence HQ Experiments C, D, E, F all verified and wired into full suite
  const expCF = runEmergenceHqJointWarrantExperimentsCtoF();
  assert.equal(expCF.all_verified, true);
  assert.equal(expCF.experiment_c_distributed_vs_common.verified, true);
  assert.equal(expCF.experiment_d_correlated_error_hypergraph.verified, true);
  assert.equal(expCF.experiment_e_xor_conditional_novelty.verified, true);
  assert.equal(expCF.experiment_f_noncommuting_epoch_commutator.verified, true);
  const full = runUniversalZetaBoVerificationSuite();
  assert.equal(full.all_passed, true);
  assert.equal(full.certificate_digest_algorithm, 'NON_CRYPTOGRAPHIC_FNV1A_64_DETERMINISTIC_CHECKSUM');
  assert.equal(full.emergence_hq_experiments_c_to_f.all_verified, true);

  // HIDDEN YES #9: QIF latency bounds validation, BFS Exp C 2-component common knowledge, & Lean Q2/Q3 exact separation
  assert.throws(
    () => evaluateQifBilateralChannelLeakage({ submissionWindowMs: -5, adversarySynthesisLatencyMs: 250 }),
    /INVALID_QIF_LATENCY_BOUNDS/,
  );
  assert.throws(
    () => evaluateQifBilateralChannelLeakage({ submissionWindowMs: 100, adversarySynthesisLatencyMs: 0 }),
    /INVALID_QIF_LATENCY_BOUNDS/,
  );

  // 2 disconnected components {w0,w1} and {w2,w3} under R_A U R_B must yield 1 bit of common knowledge (genuine BFS!)
  const twoComp = evaluateExperimentCDistributedVsCommonKnowledge({
    worlds: [
      { id: 'w0', a: 'L', b: 'L0', target: 'TL0' },
      { id: 'w1', a: 'L', b: 'L1', target: 'TL1' },
      { id: 'w2', a: 'R', b: 'R0', target: 'TR0' },
      { id: 'w3', a: 'R', b: 'R1', target: 'TR1' },
    ],
  });
  assert.equal(twoComp.common_knowledge_component_count, 2);
  assert.equal(twoComp.common_knowledge_bits, 1);

  const lean = fs.readFileSync(path.join(ROOT, 'docs', 'research', 'zeta-fadt', 'ZetaBoUniversalTheorem.lean'), 'utf8');
  assert.ok(lean.includes('theorem_nc12_malkhi_reiter_q2_2set_cover'));
  assert.ok(lean.includes('theorem_nc12_malkhi_reiter_q3_strict_3set_cover'));

  // Layer-1 Reconciliation: Single fail-prone set covering entire universe B = [U] MUST violate Q1, Q2, and Q3
  const singleCover = evaluateExperimentDCorrelatedErrorHypergraph({
    universe: ['e0', 'e1', 'e2', 'e3', 'e4'],
    failProneSets: [['e0', 'e1', 'e2', 'e3', 'e4']],
  });
  assert.equal(singleCover.q1_condition_holds, false);
  assert.equal(singleCover.q2_condition_holds, false);
  assert.equal(singleCover.q3_condition_holds, false);
});
