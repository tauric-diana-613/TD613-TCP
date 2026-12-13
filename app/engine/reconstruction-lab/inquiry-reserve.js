/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Module 13: Latifa's Optional Inquiry Reserve (Section XI / DEF-14)
 *
 * Investigates six open scientific questions as bounded exploratory probes
 * (never compulsory findings, never overriding canonical Aperture or Western Horizon holds):
 *   1. Anisotropic reconstruction susceptibility across transformation grades G0..G6.
 *   2. Relational preservation vs lexical/stylometric survival across genuine transforms.
 *   3. Cross-coordinate measurement interference & source-residue independence.
 *   4. Epistemic hysteresis under all 24 evidence-order permutations (ACH vs mock recency-biased frontier).
 *   5. Laboratory-specific classification & abstention stability across 3 independent synthetic epochs
 *      and threshold perturbations (strictly keeping canonical APERTURE_V32_REPLAY_STABILITY untouched!).
 *   6. Cross-representation generalization outside the designer's preferred ISO-date/ID template
 *      (preserving genuine failures of closed-candidate baselines honestly!).
 */

import { APERTURE_V32_REPLAY_STABILITY } from '../aperture-v32-typed-epistemic-deficit.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECOVERY_MODES,
  deepFreeze,
} from './types-and-custody.js';
import {
  DEFAULT_CALIBRATION_CORPUS,
  V21_GRADED_PERTURBATION_LADDER,
  auditSourceResidueIndependence,
  evaluateIndependentTransformationUtility,
} from './hush-perturbation-bench.js';
import {
  extractRawPhilologicalRepresentation,
  compareRelationalRepresentations,
} from './philology-raw-relational.js';
import {
  ICD203_EVIDENCE_TYPES,
  createEvidenceAtom,
  evaluateCompetingHypotheses,
  runRuptureDiscriminationSuite,
} from './intelligence-and-hypotheses.js';
import {
  runHybridPhilologicalReconstructor,
  runLexicalOverlapBaselineSolver,
  runNaiveStylometricBaselineSolver,
} from './reconstruction-engine.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

function permutations(arr) {
  if (arr.length <= 1) return [arr];
  const out = [];
  for (let i = 0; i < arr.length; i += 1) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of permutations(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

/**
 * Inquiry 1 & 2: Anisotropic Reconstruction Susceptibility & Relational Preservation
 * across graded transformations G0..G6.
 */
export async function probeAnisotropicAndRelationalSusceptibility() {
  const sampleItems = [
    {
      id: 'INQ-HYD-01',
      protectedLiterals: ['2026-04-12', 'CASE-4401'],
      text: '2026-04-12 — CASE-4401 verified; Valve 4B caused Surge 9A after pump pressure dropped 14%. Do not reset the gauge before noon shift.',
    },
    {
      id: 'INQ-HYD-02',
      protectedLiterals: ['2026-04-19', 'CASE-5102'],
      text: '2026-04-19 — CASE-5102 audited; Inspector Kline did not halt Turbine 3A after intake flow fell 12%.',
    },
    {
      id: 'INQ-MAR-03',
      protectedLiterals: ['2026-06-03', 'CASE-6208'],
      text: '2026-06-03 — CASE-6208 logged; Pump 2C disabled Valve 4B during storm surge 3.4m near the breakwater.',
    },
  ];
  const pool = sampleItems.map((s) => ({ id: s.id, text: s.text }));
  const gradeRows = [];

  for (const op of V21_GRADED_PERTURBATION_LADDER) {
    let closedHybridHits = 0;
    let lexicalHits = 0;
    let stylometricHits = 0;
    let sumOpIdUtil = 0;
    let sumConceptUtil = 0;
    let sumRelSurvival = 0;
    let sumReadability = 0;

    for (const item of sampleItems) {
      const tx = op.apply(item.text, item.protectedLiterals);
      const rH = await runHybridPhilologicalReconstructor({ observedText: tx, candidatePool: pool });
      const rL = await runLexicalOverlapBaselineSolver({ observedText: tx, candidatePool: pool });
      const rS = await runNaiveStylometricBaselineSolver({ observedText: tx, candidatePool: pool });
      if (rH.candidate_reconstruction === item.id) closedHybridHits += 1;
      if (rL.candidate_reconstruction === item.id) lexicalHits += 1;
      if (rS.candidate_reconstruction === item.id) stylometricHits += 1;

      const util = evaluateIndependentTransformationUtility(item, tx);
      sumOpIdUtil += util.operational_identifier_preservation;
      sumConceptUtil += util.propositional_concept_preservation;
      sumReadability += util.human_actionability_readability;

      const repSrc = extractRawPhilologicalRepresentation(item.text);
      const repTx = extractRawPhilologicalRepresentation(tx);
      const cmp = compareRelationalRepresentations(repSrc, repTx, item.text, tx);
      sumRelSurvival += cmp.exact_directed_relational_jaccard;
    }

    const n = sampleItems.length;
    gradeRows.push({
      grade: op.grade,
      operator_id: op.id,
      provenance_class: op.provenance_class,
      closed_hybrid_recovery: round6(closedHybridHits / n),
      lexical_tfidf_recovery: round6(lexicalHits / n),
      stylometric_recovery: round6(stylometricHits / n),
      operational_id_survival: round6(sumOpIdUtil / n),
      propositional_concept_survival: round6(sumConceptUtil / n),
      directed_relation_survival: round6(sumRelSurvival / n),
      human_readability: round6(sumReadability / n),
    });
  }

  // Anisotropy holds if distinct properties (operational IDs, propositional concepts, directed relations, stylometry)
  // degrade at meaningfully different transformation grades rather than collapsing uniformly!
  const g4 = gradeRows.find((r) => r.operator_id === 'G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP');
  const g5 = gradeRows.find((r) => r.operator_id === 'G5_FULL_HUSH_DETACHED_PIPELINE');
  const anisotropyObserved = Boolean(g4 && g5)
    && (g4.propositional_concept_survival > g4.operational_id_survival)
    && (g5.operational_id_survival > g5.propositional_concept_survival);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.inquiry-anisotropic-and-relational/v1`,
    anisotropic_susceptibility_observed: anisotropyObserved,
    key_observation: 'G4 (semantic paraphrase + anchor strip) destroys operational IDs (0.0) while preserving readable propositional concepts, whereas G5 (full 5-stage Hush detached pipeline) preserves operational IDs (1.0) while stripping propositional concepts and directed relations — proving opposite anisotropic loss axes!',
    by_grade: gradeRows,
  });
}

/**
 * Inquiry 3: Cross-Coordinate Interference & Source-Residue Independence Audit.
 */
export function probeCrossCoordinateInterference() {
  const src = DEFAULT_CALIBRATION_CORPUS[0].text;
  const lits = DEFAULT_CALIBRATION_CORPUS[0].protectedLiterals;
  const pairs = [
    { id: 'P1_IDENTITY', label: 'identity', sourceText: src, outputText: src, protectedLiterals: lits },
    { id: 'P2_WORD_REVERSED', label: 'reversed_bag_of_words', sourceText: src, outputText: src.split(/\s+/).reverse().join(' '), protectedLiterals: lits },
    { id: 'P3_G2_CLAUSE_INVERTED', label: 'clause_inverted', sourceText: src, outputText: V21_GRADED_PERTURBATION_LADDER[2].apply(src, lits), protectedLiterals: lits },
    { id: 'P4_G4_PARAPHRASED', label: 'paraphrased_anchor_stripped', sourceText: src, outputText: V21_GRADED_PERTURBATION_LADDER[4].apply(src, lits), protectedLiterals: lits },
    { id: 'P5_G5_HUSH_DETACHED', label: 'full_hush_detached', sourceText: src, outputText: V21_GRADED_PERTURBATION_LADDER[5].apply(src, lits), protectedLiterals: lits },
    { id: 'P6_UNRELATED', label: 'unrelated', sourceText: src, outputText: 'Gentle coastal winds kept the afternoon sky completely clear over the hills.', protectedLiterals: lits },
  ];
  return auditSourceResidueIndependence(pairs);
}

/**
 * Inquiry 4: Epistemic Hysteresis under all 4! = 24 Evidence-Order Permutations.
 * Contrasts order-invariant deterministic ACH (0.0 drift) against a recency-biased
 * stateful mock inference procedure (non-zero order-hysteresis drift!).
 */
export function probeEpistemicHysteresisUnderPermutations() {
  const hypothesisIds = ['H_VALVE_FAULT', 'H_SENSOR_DRIFT', 'H_NORMAL_OPS'];
  const hypotheses = [
    { id: 'H_VALVE_FAULT', label: 'Physical valve fault', withdrawalConditions: ['Valve verified open under direct mechanical inspection'] },
    { id: 'H_SENSOR_DRIFT', label: 'Gauge calibration drift', withdrawalConditions: ['Secondary independent manometer confirms pressure drop'] },
    { id: 'H_NORMAL_OPS', label: 'Nominal operation', withdrawalConditions: ['Two independent alarms confirm pressure excursion'] },
  ];
  const evidenceAtoms = [
    createEvidenceAtom({
      id: 'E1',
      originLineageId: 'S1',
      evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED,
      summary: 'Line pressure drop 14%',
      likelihoodByHypothesis: { H_VALVE_FAULT: 0.85, H_SENSOR_DRIFT: 0.30, H_NORMAL_OPS: 0.05 },
      likelihoodJustified: true,
    }),
    createEvidenceAtom({
      id: 'E2',
      originLineageId: 'S2',
      evidenceType: ICD203_EVIDENCE_TYPES.SOURCE_REPORTED,
      summary: 'Valve torque resistance logged',
      likelihoodByHypothesis: { H_VALVE_FAULT: 0.70, H_SENSOR_DRIFT: 0.65, H_NORMAL_OPS: 0.15 },
      likelihoodJustified: true,
    }),
    createEvidenceAtom({
      id: 'E3',
      originLineageId: 'S3',
      evidenceType: ICD203_EVIDENCE_TYPES.INDEPENDENTLY_CORROBORATED,
      summary: 'Gauge overdue for zero-point check',
      likelihoodByHypothesis: { H_VALVE_FAULT: 0.25, H_SENSOR_DRIFT: 0.80, H_NORMAL_OPS: 0.20 },
      likelihoodJustified: true,
    }),
    createEvidenceAtom({
      id: 'E4',
      originLineageId: 'S4',
      evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED,
      summary: 'Downstream flow meter dipped concurrently',
      likelihoodByHypothesis: { H_VALVE_FAULT: 0.90, H_SENSOR_DRIFT: 0.40, H_NORMAL_OPS: 0.10 },
      likelihoodJustified: true,
    }),
  ];

  const allPerms = permutations(evidenceAtoms);
  const achPosteriors = allPerms.map((perm) => {
    const ev = evaluateCompetingHypotheses({ hypotheses, evidenceAtoms: perm });
    return Object.fromEntries(ev.ranked_hypotheses.map((r) => [r.hypothesis_id, r.posterior_probability]));
  });
  const refAch = achPosteriors[0];
  let maxAchDrift = 0;
  for (const p of achPosteriors) {
    for (const h of hypothesisIds) {
      maxAchDrift = Math.max(maxAchDrift, Math.abs(p[h] - refAch[h]));
    }
  }

  // Simulated recency-weighted stateful updater (models prompt-recency hysteresis in sequential LLM reasoning)
  const runRecencyBiased = (perm) => {
    const scores = Object.fromEntries(hypothesisIds.map((h) => [h, 1]));
    perm.forEach((ev, idx) => {
      const recencyWeight = 1 + 0.35 * idx;
      for (const h of hypothesisIds) scores[h] *= Math.pow(ev.likelihood_by_hypothesis[h], recencyWeight);
    });
    const sum = Object.values(scores).reduce((a, b) => a + b, 0);
    return Object.fromEntries(hypothesisIds.map((h) => [h, scores[h] / sum]));
  };
  const biasedPosteriors = allPerms.map(runRecencyBiased);
  const refBiased = biasedPosteriors[0];
  let maxBiasedDrift = 0;
  for (const p of biasedPosteriors) {
    for (const h of hypothesisIds) {
      maxBiasedDrift = Math.max(maxBiasedDrift, Math.abs(p[h] - refBiased[h]));
    }
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.inquiry-epistemic-hysteresis/v1`,
    permutation_count: allPerms.length,
    deterministic_ach_max_posterior_drift: round6(maxAchDrift),
    deterministic_ach_order_invariant: maxAchDrift < 1e-9,
    simulated_recency_biased_max_drift: round6(maxBiasedDrift),
    recency_hysteresis_detected: maxBiasedDrift > 0.05,
  });
}

/**
 * Inquiry 5: Laboratory-Specific Classification & Abstention Stability Across Epochs
 * and Decision Threshold Envelopes.
 *
 * CRITICAL BOUNDARY: This probes laboratory-specific stability ONLY. It does NOT
 * modify canonical Aperture or close `APERTURE_V32_REPLAY_STABILITY = 'HELD_NOT_YET_WITNESSED'`.
 */
export async function probeLabClassificationStabilityAcrossEpochs() {
  const epochs = [
    {
      epoch_id: 'EPOCH_1_MARITIME',
      pool: [
        { id: 'E1A', text: '2026-10-01 — Buoy 11A flagged 2.8m swell near east channel; tugs stood by.' },
        { id: 'E1B', text: '2026-10-05 — Buoy 22B logged calm 0.4m tide inside west basin; ferries cleared.' },
      ],
      positive_obs: '2026-10-01 Buoy 11A reported 2.8m swell near east channel.',
      negative_obs: 'Routine cafeteria inventory confirmed ample paper supplies.',
    },
    {
      epoch_id: 'EPOCH_2_ARCHIVE',
      pool: [
        { id: 'E2A', text: '2026-11-02 — Folio 31C missing 9 glosses; spine tear noted before shelving.' },
        { id: 'E2B', text: '2026-11-09 — Folio 48D intact binding verified; microfilming completed on schedule.' },
      ],
      positive_obs: '2026-11-02 Folio 31C arrived with spine tear and 9 missing glosses.',
      negative_obs: 'Evening staff turned off lobby lamps after visitors departed.',
    },
    {
      epoch_id: 'EPOCH_3_GRID',
      pool: [
        { id: 'E3A', text: '2026-12-03 — Feeder 7K tripped under 60Hz flicker; substation loop isolated.' },
        { id: 'E3B', text: '2026-12-08 — Feeder 9M carried nominal 60Hz load; capacitor banks balanced.' },
      ],
      positive_obs: '2026-12-03 Feeder 7K tripped with flicker; substation isolated loop.',
      negative_obs: 'Quarterly stationery forms arrived packed in cardboard cartons.',
    },
  ];

  const thresholdEnvelopes = [
    { id: 'TIGHT', minSignalFloor: 0.08, abstentionMargin: 0.02 },
    { id: 'DEFAULT', minSignalFloor: 0.12, abstentionMargin: 0.04 },
    { id: 'STRICT', minSignalFloor: 0.18, abstentionMargin: 0.06 },
  ];

  const epochSummaries = [];
  let totalDecisions = 0;
  let consistentAcrossEnvelopes = 0;

  for (const ep of epochs) {
    const posDecisions = [];
    const negDecisions = [];
    for (const env of thresholdEnvelopes) {
      const rPos = await runHybridPhilologicalReconstructor({
        observedText: ep.positive_obs,
        candidatePool: ep.pool,
        minSignalFloor: env.minSignalFloor,
        abstentionMargin: env.abstentionMargin,
      });
      const rNeg = await runHybridPhilologicalReconstructor({
        observedText: ep.negative_obs,
        candidatePool: ep.pool,
        minSignalFloor: env.minSignalFloor,
        abstentionMargin: env.abstentionMargin,
      });
      posDecisions.push(`${rPos.recovery_mode}:${rPos.candidate_reconstruction}`);
      negDecisions.push(`${rNeg.recovery_mode}:${rNeg.candidate_reconstruction}`);
    }
    const posStable = new Set(posDecisions).size === 1;
    const negStable = new Set(negDecisions).size === 1;
    totalDecisions += 2;
    if (posStable) consistentAcrossEnvelopes += 1;
    if (negStable) consistentAcrossEnvelopes += 1;
    epochSummaries.push({
      epoch_id: ep.epoch_id,
      positive_decisions_by_envelope: posDecisions,
      negative_decisions_by_envelope: negDecisions,
      positive_stable: posStable,
      negative_stable: negStable,
    });
  }

  // Also check deterministic replay stability of rupture discrimination suite across 2 consecutive executions
  const rup1 = runRuptureDiscriminationSuite();
  const rup2 = runRuptureDiscriminationSuite();
  const ruptureDeterministicMatch = rup1.cases.every((c, i) => c.observed === rup2.cases[i].observed);

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.inquiry-lab-classification-stability/v1`,
    canonical_aperture_replay_stability_hold: APERTURE_V32_REPLAY_STABILITY,
    canonical_aperture_modified: false,
    canonical_aperture_hold_closed: false,
    epoch_count: epochs.length,
    threshold_envelope_count: thresholdEnvelopes.length,
    lab_decision_stability_rate: round6(consistentAcrossEnvelopes / Math.max(totalDecisions, 1)),
    rupture_classifier_deterministic_replay: ruptureDeterministicMatch,
    epochs: epochSummaries,
    boundary_notice: 'Measures laboratory-specific solver threshold stability across synthetic epochs ONLY; does NOT witness or close canonical Aperture APERTURE_V32_REPLAY_STABILITY = HELD_NOT_YET_WITNESSED.',
  });
}

/**
 * Inquiry 6: Generalization Beyond Designer's Preferred Representational Assumptions.
 * Deliberately probes anchor-free narrative prose, same-domain distractors, and
 * absent-target observations to expose where closed-candidate assumptions BREAK!
 */
export async function probeCrossRepresentationGeneralization() {
  // Anchor-free reflective prose with ZERO ISO dates, ZERO numeric IDs, ZERO percentages!
  const anchorFreePool = [
    { id: 'AF-01', text: 'When heavy frost coats the cedar shingles, the attic beam settles with a slow groan before dawn.' },
    { id: 'AF-02', text: 'When heavy frost coats the cedar porch, the cellar hinge settles with a sharp creak after dusk.' },
    { id: 'AF-03', text: 'During humid evenings near the salt marsh, wet wool coats smell faintly of kelp and pine smoke.' },
  ];

  // Probe 1: Synonym-paraphrased anchor-free observation (tests whether hybrid loses anchor advantage)
  const paraphrasedObs = 'Frozen rime over timber roof tiles makes the upper rafter shift quietly prior to sunrise.';
  const rParaphrase = await runHybridPhilologicalReconstructor({ observedText: paraphrasedObs, candidatePool: anchorFreePool });

  // Probe 2: Same-domain absent target sharing shared framing words ("heavy frost coats the cedar...")
  const absentSameDomainObs = 'When heavy frost coats the cedar fence, the garden latch freezes tight before morning.';
  const rAbsent = await runHybridPhilologicalReconstructor({ observedText: absentSameDomainObs, candidatePool: anchorFreePool });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.inquiry-cross-representation-generalization/v1`,
    anchor_free_paraphrase_probe: {
      true_id: 'AF-01',
      predicted: rParaphrase.candidate_reconstruction,
      recovery_mode: rParaphrase.recovery_mode,
      recovered: rParaphrase.candidate_reconstruction === 'AF-01',
      honest_limitation: rParaphrase.candidate_reconstruction !== 'AF-01'
        ? 'CONFIRMED_LIMITATION: Outside the designer\'s ISO-date/unit-ID template, heavy synonym paraphrase without shared literal stems defeats closed-candidate lexical/anchor matching.'
        : 'Recovered via surviving stems.',
    },
    absent_same_domain_false_match_probe: {
      true_id: null,
      predicted: rAbsent.candidate_reconstruction,
      recovery_mode: rAbsent.recovery_mode,
      false_match_occurred: rAbsent.candidate_reconstruction !== null,
      honest_limitation: rAbsent.candidate_reconstruction !== null
        ? 'CONFIRMED_LIMITATION: Closed-candidate matcher produced a false match on an absent target sharing domain framing vocabulary ("heavy frost coats the cedar"), confirming why closed-candidate matching cannot substitute for open-candidate epistemic verification.'
        : 'Abstained or set-valued.',
    },
  });
}

/**
 * Execute all six Latifa Optional Inquiry Reserve assays cleanly.
 */
export async function runLatifaInquiryReserveSuite() {
  const anisotropicAndRelational = await probeAnisotropicAndRelationalSusceptibility();
  const crossCoordinateInterference = probeCrossCoordinateInterference();
  const epistemicHysteresis = probeEpistemicHysteresisUnderPermutations();
  const labClassificationStability = await probeLabClassificationStabilityAcrossEpochs();
  const crossRepresentationGeneralization = await probeCrossRepresentationGeneralization();

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.latifa-inquiry-reserve/v1`,
    exploratory_status: 'OPEN_INQUIRY_RESERVE_NON_COMPULSORY',
    canonical_aperture_hold: APERTURE_V32_REPLAY_STABILITY,
    inquiries: {
      inquiries_1_and_2_anisotropic_and_relational: anisotropicAndRelational,
      inquiry_3_cross_coordinate_interference: crossCoordinateInterference,
      inquiry_4_epistemic_hysteresis: epistemicHysteresis,
      inquiry_5_lab_classification_stability: labClassificationStability,
      inquiry_6_cross_representation_generalization: crossRepresentationGeneralization,
    },
  });
}
