import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  OPERATION_CLASSES,
  RECOVERY_MODES,
  TRANSFORMATION_PROVENANCE_CLASSES,
  DEFAULT_CALIBRATION_CORPUS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  V21_GRADED_PERTURBATION_LADDER,
  measureSourceResidueSensor,
  runFullHushSyntaxPipeline,
  auditSourceResidueIndependence,
  auditTransformationEffect,
  evaluateIndependentTransformationUtility,
  GENERIC_FUNCTION_STOPWORDS,
  extractAnchorTokens,
  runHybridPhilologicalReconstructor,
  runLexicalOverlapBaselineSolver,
  runStatisticalNaiveBayesBaselineSolver,
  PROPERTY_EPISTEMIC_STATUS,
  runOpenCandidatePropertyReconstructor,
  evaluateOpenCandidateReconstruction,
  buildOpenCandidateMatchedExperiments,
  extractRawPhilologicalRepresentation,
  compareRelationalRepresentations,
  runRelationalChallengeControls,
  runLoomRelationalChannelAudit,
} from '../app/engine/reconstruction-lab/index.js';

test('DEF-07A & DEF-03: Boilerplate stopwords removed, source-residue sensor live, and independence audited', async () => {
  const forbiddenLeakWords = ['summary', 'important', 'furthermore', 'perspective', 'highlights', 'overview', 'review', 'point', 'comes'];
  for (const w of forbiddenLeakWords) {
    assert.equal(GENERIC_FUNCTION_STOPWORDS.includes(w), false, `Leaky boilerplate word ${w} must not remain in stopwords`);
  }
  const tokens = extractAnchorTokens('In summary, furthermore this overview highlights review perspective.');
  assert.ok(tokens.lexicalStems.has('summa'));
  assert.ok(tokens.lexicalStems.has('furth'));
  assert.ok(tokens.lexicalStems.has('overv'));

  // Repaired source-residue sensor returns non-zero live metrics on identical & perturbed text
  const src = DEFAULT_CALIBRATION_CORPUS[0].text;
  const sameRes = measureSourceResidueSensor(src, src, DEFAULT_CALIBRATION_CORPUS[0].protectedLiterals);
  assert.ok(sameRes.source_residue_risk > 0.7, `Expected live high residue on identical text, got ${sameRes.source_residue_risk}`);
  assert.ok(sameRes.metrics.longest_copied_run >= 5);

  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const rec = await runHybridPhilologicalReconstructor({ observedText: src, candidatePool: pool });
  assert.equal(rec.solver_family, 'BOUNDED_CLOSED_CANDIDATE_BASELINE');
  assert.equal(rec.operation_class, OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION);
  assert.ok(rec.admitted_evidence.body_residue > 0.5, 'DEF-03: body_residue must no longer be permanently 0');

  // Empirical source-residue independence audit across identical, word-shuffled, paraphrased, and unrelated pairs
  const words = src.split(/\s+/);
  const shuffled = [...words].reverse().join(' ');
  const g4 = V21_GRADED_PERTURBATION_LADDER.find((op) => op.id === 'G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP').apply(src, DEFAULT_CALIBRATION_CORPUS[0].protectedLiterals);
  const indep = auditSourceResidueIndependence([
    { id: 'identical', label: 'identical', sourceText: src, outputText: src },
    { id: 'reversed_order_same_bag', label: 'reversed_words', sourceText: src, outputText: shuffled },
    { id: 'graded_paraphrase', label: 'paraphrase', sourceText: src, outputText: g4 },
    { id: 'unrelated', label: 'unrelated', sourceText: src, outputText: 'Mild autumn clouds drifted steadily above quiet empty hills.' },
  ]);
  assert.equal(indep.pair_count, 4);
  const revRow = indep.rows.find((r) => r.id === 'reversed_order_same_bag');
  assert.ok(revRow.lexical_stem_jaccard > 0.9, 'Reversed bag-of-words retains ~1.0 stem Jaccard');
  assert.ok(revRow.source_residue_risk < revRow.lexical_stem_jaccard, 'Source residue penalizes broken sequence order where bag-of-words Jaccard is blind');
});

test('DEF-02 & DEF-12: Full 5-stage Hush pipeline, graded ladder, mandatory transformation-effect audit, and independent utility', () => {
  const sample = '2026-04-12 — CASE-4401 verified; pump pressure dropped 14% after valve inspection. Do not reset the gauge before noon shift.';
  const hushFull = runFullHushSyntaxPipeline({
    sourceText: sample,
    maskId: 'clipboard',
    family: 'source-detached-brief',
    protectedLiterals: ['2026-04-12', 'CASE-4401'],
  });
  assert.equal(hushFull.provenance_class, TRANSFORMATION_PROVENANCE_CLASSES.INHERITED_HUSH_FULL_PIPELINE);
  assert.equal(hushFull.detached_recomposition_achieved, true);
  assert.ok(hushFull.source_residue.source_residue_risk < 0.45);
  assert.ok(hushFull.output_text.includes('CASE-4401'));

  // Independent utility reveals real Hush detached stub preserves operational IDs while stripping prose concepts!
  const hushUtil = evaluateIndependentTransformationUtility(
    { text: sample, protectedLiterals: ['2026-04-12', 'CASE-4401'] },
    hushFull.output_text,
  );
  assert.equal(hushUtil.operational_identifier_preservation, 1);
  assert.ok(hushUtil.propositional_concept_preservation < 0.5, 'Full Hush stub strips domain prose concepts');

  // Graded G4 paraphrase retains propositional concepts & readability even after stripping literal anchors!
  const g4Op = V21_GRADED_PERTURBATION_LADDER.find((o) => o.id === 'G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP');
  const g6Op = V21_GRADED_PERTURBATION_LADDER.find((o) => o.id === 'G6_DESTRUCTIVE_REDACTION_ENDPOINT');
  const g4Text = g4Op.apply(sample, ['2026-04-12', 'CASE-4401']);
  const g6Text = g6Op.apply(sample, ['2026-04-12', 'CASE-4401']);
  const g4Util = evaluateIndependentTransformationUtility({ text: sample, protectedLiterals: ['2026-04-12', 'CASE-4401'] }, g4Text);
  const g6Util = evaluateIndependentTransformationUtility({ text: sample, protectedLiterals: ['2026-04-12', 'CASE-4401'] }, g6Text);
  assert.equal(g4Util.operational_identifier_preservation, 0);
  assert.ok(g4Util.human_actionability_readability > 0.8);
  assert.ok(g4Util.propositional_concept_preservation > g6Util.propositional_concept_preservation);
  assert.equal(g6Util.is_destructive_or_stub, true);

  // Mandatory transformation-effect audit refuses generalization credit to identity control AND to historical V2 no-op!
  const g0Op = V21_GRADED_PERTURBATION_LADDER.find((o) => o.id === 'G0_IDENTITY_CONTROL');
  const g0Audit = auditTransformationEffect(g0Op, DEFAULT_CALIBRATION_CORPUS);
  assert.equal(g0Audit.admissible_as_explicit_identity_control, true);
  assert.equal(g0Audit.admissible_for_nontrivial_generalization_credit, false);

  const v2NoopOp = HELD_OUT_NOVEL_PERTURBATIONS.find((o) => o.id === 'T_NOVEL_LEXICAL_PARAPHRASE_SHIFT');
  const oodLike = [
    { id: 'O1', text: 'On 2026-08-01 Kiln 7R cracked along the stoneware flue; glaze samples showed cobalt blistering.' },
    { id: 'O2', text: 'On 2026-08-05 Bell 3T lost harmonic overtone clarity; foundry inspectors measured a fracture.' },
  ];
  const noopAudit = auditTransformationEffect(v2NoopOp, oodLike);
  assert.equal(noopAudit.is_effective_identity_noop, true);
  assert.equal(noopAudit.admissible_for_nontrivial_generalization_credit, false);
});

test('DEF-09 (Section VI): Open-Candidate Property Reconstructor prohibits candidatePool, recovers concealed properties, preserves ambiguity, and avoids false claims', async () => {
  // MUST reject any attempt to smuggle a candidatePool into the open-candidate lane!
  await assert.rejects(
    () => runOpenCandidatePropertyReconstructor({
      observationZ: { transformed_text: 'Valve 4B jammed.' },
      candidatePool: [{ id: 'X', text: 'Valve 4B jammed.' }],
    }),
    /OPEN_CANDIDATE_LANE_PROHIBITS_CANDIDATE_POOL/,
  );

  const experiments = buildOpenCandidateMatchedExperiments();
  assert.equal(experiments.length, 6);

  for (const exp of experiments) {
    const receipt = await runOpenCandidatePropertyReconstructor({
      observationZ: exp.observation_Z,
      authorizedSideInfoB: exp.authorized_side_info_B,
      requestedProperties: exp.requested_properties,
    });
    assert.equal(receipt.admitted_evidence.candidate_pool_used, false);
    assert.equal(receipt.admitted_evidence.observed_echo_credit_granted, 0);

    const evalRes = evaluateOpenCandidateReconstruction(receipt, exp.ground_truth);
    assert.equal(evalRes.observed_echo_credit_granted, 0);
    assert.equal(evalRes.contradictory_inference_count, 0, `${exp.id}: unexpected contradictory inference`);
    assert.equal(evalRes.unsupported_specificity_count, 0, `${exp.id}: unexpected unsupported specificity`);
    assert.equal(evalRes.false_reconstruction_count, 0, `${exp.id}: unexpected false reconstruction`);
    if (evalRes.concealed_recoverable_total > 0) {
      assert.equal(evalRes.supported_inferential_recovery_rate, 1, `${exp.id}: ${JSON.stringify(evalRes.details.recoverable)}`);
    }
    if (evalRes.concealed_set_valued_total > 0) {
      assert.equal(evalRes.set_valued_coverage_rate, 1, `${exp.id}: ${JSON.stringify(evalRes.details.set_valued)}`);
    }
    if (evalRes.concealed_unrecoverable_total > 0) {
      assert.equal(evalRes.appropriate_uncertainty_rate, 1, `${exp.id}: ${JSON.stringify(evalRes.details.unrecoverable)}`);
    }
  }

  // Also test open-candidate reconstructor running inside L2 OS subprocess isolated worker!
  const exp0 = experiments[0];
  const workerOut = execFileSync(process.execPath, ['scripts/run-reconstruction-lab-isolated-operator.mjs'], {
    input: JSON.stringify({
      solver: 'open-candidate-property',
      observation_Z: exp0.observation_Z,
      authorized_side_info_B: exp0.authorized_side_info_B,
      requested_properties: exp0.requested_properties,
    }),
    encoding: 'utf8',
    env: { PATH: process.env.PATH || '' },
  });
  const parsed = JSON.parse(workerOut);
  assert.equal(parsed.receipt.solver_id, 'open-candidate-property-reconstructor');
  assert.equal(parsed.receipt.operation_class, OPERATION_CLASSES.SEMANTIC_PROPERTY_RECONSTRUCTION);
  const tankCoord = parsed.receipt.candidate_reconstruction.psi.implicit_logical_propositions.find(
    (c) => c.property_key === 'concealed_tank_c_volume',
  );
  assert.equal(tankCoord.epistemic_status, PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED);
  assert.equal(tankCoord.value, 370);
});

test('DEF-13 (Section VII): Raw-text relational extraction, direction/polarity flip detection, symbolic vs raw DAG separation, and read-only Loom audit', async () => {
  const controls = runRelationalChallengeControls();
  assert.equal(controls.wording_changed_relation_preserved.all_passed, true, JSON.stringify(controls.wording_changed_relation_preserved));
  assert.equal(controls.surface_similar_relation_flipped.all_passed, true, JSON.stringify(controls.surface_similar_relation_flipped));
  assert.equal(controls.symbolic_vs_raw_dag_separation.raw_text_zero_false_descent_on_independent_W8, true);
  assert.equal(controls.symbolic_vs_raw_dag_separation.raw_text_preserves_ambiguity_without_forced_ur_text, true);
  assert.equal(controls.symbolic_vs_raw_dag_separation.raw_extraction_loss_honestly_reported, true);

  // Direct comparison sanity check
  const repA = extractRawPhilologicalRepresentation('Valve 4B caused Surge 9A.');
  const repB = extractRawPhilologicalRepresentation('Surge 9A caused Valve 4B.');
  const cmp = compareRelationalRepresentations(repA, repB, 'Valve 4B caused Surge 9A.', 'Surge 9A caused Valve 4B.');
  assert.equal(cmp.direction_flip_detected, true);
  assert.equal(cmp.exact_directed_relational_jaccard, 0);

  // Read-only Holonomy Loom finite-channel audit (ZERO mutation to canonical Loom!)
  const loomAudit = runLoomRelationalChannelAudit();
  assert.equal(loomAudit.secret_entropy_bits, 2);
  assert.equal(loomAudit.control_lex_bag_only_bits, 1);
  assert.equal(loomAudit.control_full_relational_bits, 2);
  assert.equal(loomAudit.protected_authorized_accuracy, 1);
  assert.equal(loomAudit.protected_remaining_uncertainty_bits, 0.5);
  assert.equal(loomAudit.missing_channel_fail_closed_status, 'HELD_MISSING_CHANNELS');
  assert.equal(loomAudit.loom_ceiling_preserved.golden_egg, 'UNEARNED');

  // Verify comparable TF-IDF & Naive Bayes baselines operate cleanly on same evidence
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const rLex = await runLexicalOverlapBaselineSolver({ observedText: DEFAULT_CALIBRATION_CORPUS[2].text, candidatePool: pool });
  const rNb = await runStatisticalNaiveBayesBaselineSolver({ observedText: DEFAULT_CALIBRATION_CORPUS[2].text, candidatePool: pool });
  assert.equal(rLex.operation_class, OPERATION_CLASSES.RETRIEVAL);
  assert.equal(rLex.candidate_reconstruction, DEFAULT_CALIBRATION_CORPUS[2].id);
  assert.equal(rNb.operation_class, OPERATION_CLASSES.CLOSED_CANDIDATE_IDENTIFICATION);
  assert.equal(rNb.candidate_reconstruction, DEFAULT_CALIBRATION_CORPUS[2].id);
  // Negative control abstention for both comparable baselines
  const rLexNeg = await runLexicalOverlapBaselineSolver({ observedText: 'Unrelated generic weather report.', candidatePool: pool });
  assert.equal(rLexNeg.recovery_mode, RECOVERY_MODES.ABSTENTION);
});
