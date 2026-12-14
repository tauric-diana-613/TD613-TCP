import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSyntheticPhilologicalCorpus,
  runPhilologicalDecouplingSuite,
  enforcePhilologicalAntiEquivalences,
} from '../app/engine/reconstruction-lab/philology-dag.js';
import {
  ICD203_EVIDENCE_TYPES,
  createEvidenceAtom,
  deduplicateEvidenceByIndependence,
  runAdversarialEpistemologyBattery,
  runRuptureDiscriminationSuite,
} from '../app/engine/reconstruction-lab/intelligence-and-hypotheses.js';

test('Section VII: Philological corpus covers 9 transmission types, decouples style from authorship, preserves DAG ambiguity, and blocks anti-equivalences', () => {
  const corpus = buildSyntheticPhilologicalCorpus();
  assert.equal(corpus.witnesses.length, 9);
  const suite = runPhilologicalDecouplingSuite();
  assert.equal(suite.decoupling_measurements.dc1_diff_author_matched_style.proves_style_match_without_common_author, true);
  assert.equal(suite.decoupling_measurements.dc2_same_author_divergent_style.shared_conjunctive_anchor_present, true);
  assert.equal(suite.dag_verification.all_passed, true);
  assert.equal(suite.dag_reconstruction.unique_ur_text_forced, false);
  assert.equal(suite.anti_equivalence_guards.all_five_blocked, true);

  const okClaim = enforcePhilologicalAntiEquivalences({
    evidence_basis: 'CONJUNCTIVE_INNOVATION_AND_CUSTODY',
    claim_type: 'CANDIDATE_TRANSMISSION_DAG',
    recognition_treated_as_restoration: false,
    plausible_candidate_labeled_witnessed_original: false,
  });
  assert.equal(okClaim.admissible, true);
});

test('Gate E & Section III/VIII: All 10 adversarial deception traps, evidence deduplication, red-herring separation, and hysteresis checks pass', () => {
  const battery = runAdversarialEpistemologyBattery();
  assert.equal(battery.passed, true, JSON.stringify(battery.challenges));
  assert.equal(battery.passed_count, 10);

  // Explicit check that 10 copies from 1 lineage collapse to n_eff = 1
  const copies = Array.from({ length: 10 }, (_, i) => createEvidenceAtom({
    id: `c${i}`,
    evidenceType: ICD203_EVIDENCE_TYPES.SOURCE_REPORTED,
    originLineageId: 'ONE_SOURCE',
    sourceId: `mirror-${i}`,
    sourceCredibility: 0.8,
    claimCredibility: 0.6,
    likelihoodByHypothesis: { H1: 0.8, H2: 0.2 },
  }));
  const dedup = deduplicateEvidenceByIndependence(copies);
  assert.equal(dedup.raw_evidence_count, 10);
  assert.equal(dedup.effective_independent_count, 1);
  assert.equal(dedup.duplicate_inflation_detected, true);
});

test('Section IX: Rupture inquiry cleanly discriminates all 7 provisional classes plus UNEXPLAINED_RESIDUAL across 3 substrates without external rupture attribution', () => {
  const suite = runRuptureDiscriminationSuite();
  assert.equal(suite.passed, true, JSON.stringify(suite.cases));
  assert.equal(suite.passed_count, 8);
  assert.equal(suite.total_count, 8);
});
