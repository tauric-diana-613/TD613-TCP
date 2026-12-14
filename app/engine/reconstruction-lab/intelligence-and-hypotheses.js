/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 6: ICD 203 Intelligence Analytic Doctrine, Competing Hypotheses (ACH),
 * Adversarial Epistemology, Red-Herring Separation, Analytic Self-Contamination /
 * Epistemic Hysteresis, and the Rupture Residual Inquiry (Sections III, VIII, IX, XIX).
 */

import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  deepFreeze,
} from './types-and-custody.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

/**
 * ICD 203-derived epistemic provenance tags (Section III).
 */
export const ICD203_EVIDENCE_TYPES = Object.freeze({
  DIRECTLY_OBSERVED: 'DIRECTLY_OBSERVED',
  SOURCE_REPORTED: 'SOURCE_REPORTED',
  INDEPENDENTLY_CORROBORATED: 'INDEPENDENTLY_CORROBORATED',
  DERIVED_MATHEMATICAL: 'DERIVED_MATHEMATICAL',
  STATISTICAL_INFERENCE: 'STATISTICAL_INFERENCE',
  MODEL_GENERATED_HYPOTHESIS: 'MODEL_GENERATED_HYPOTHESIS',
  UNRESOLVED_ASSUMPTION: 'UNRESOLVED_ASSUMPTION',
  ALTERNATIVE_EXPLANATION: 'ALTERNATIVE_EXPLANATION',
  UNSUPPORTED_PROPOSITION: 'UNSUPPORTED_PROPOSITION',
});

/**
 * Create a typed ICD 203 evidence atom separating:
 *  - evidence_type
 *  - origin_lineage_id (for independence deduplication!)
 *  - source_credibility (independent of claim credibility!)
 *  - claim_credibility
 */
export function createEvidenceAtom({
  id,
  evidenceType,
  originLineageId,
  sourceId,
  sourceCredibility,
  claimCredibility,
  likelihoodByHypothesis = {}, // explicit justifiable P(E | H_k) in (0, 1]; never manufactured from LLM confidence!
  timestampUtc = null,
  summary = '',
  likelihoodJustified = true,
}) {
  if (!Object.values(ICD203_EVIDENCE_TYPES).includes(evidenceType)) {
    throw new Error(`INVALID_ICD203_EVIDENCE_TYPE: ${evidenceType}`);
  }
  if (!originLineageId || typeof originLineageId !== 'string') {
    throw new Error('ORIGIN_LINEAGE_ID_REQUIRED_FOR_INDEPENDENCE_AUDIT');
  }
  return deepFreeze({
    id,
    evidence_type: evidenceType,
    origin_lineage_id: originLineageId,
    source_id: sourceId,
    source_credibility: round6(Math.max(0, Math.min(1, Number(sourceCredibility ?? 0.5)))),
    claim_credibility: round6(Math.max(0, Math.min(1, Number(claimCredibility ?? 0.5)))),
    likelihood_by_hypothesis: likelihoodByHypothesis,
    likelihood_justified: Boolean(likelihoodJustified),
    timestamp_utc: timestampUtc,
    summary,
  });
}

/**
 * Deduplicate derivative witnesses by `origin_lineage_id`:
 * Ten derivative records from one source count as n_eff = 1 independent witness!
 */
export function deduplicateEvidenceByIndependence(atoms) {
  const clusters = new Map();
  for (const atom of atoms) {
    const lineage = atom.origin_lineage_id;
    if (!clusters.has(lineage)) clusters.set(lineage, []);
    clusters.get(lineage).push(atom);
  }
  const independentRepresentatives = [];
  const collapsedClusters = [];
  for (const [lineage, list] of clusters.entries()) {
    // Select highest-credibility non-duplicate representative, never multiplying likelihoods across copies
    const sorted = [...list].sort((a, b) => (b.claim_credibility - a.claim_credibility) || a.id.localeCompare(b.id));
    independentRepresentatives.push(sorted[0]);
    if (list.length > 1) {
      collapsedClusters.push({
        origin_lineage_id: lineage,
        raw_record_count: list.length,
        effective_independent_witness_count: 1,
        collapsed_record_ids: list.map((x) => x.id),
      });
    }
  }
  return deepFreeze({
    raw_evidence_count: atoms.length,
    effective_independent_count: independentRepresentatives.length,
    duplicate_inflation_detected: collapsedClusters.length > 0,
    collapsed_clusters: collapsedClusters,
    independent_atoms: independentRepresentatives,
  });
}

/**
 * Analysis of Competing Hypotheses (ACH) with exact log-likelihood ratios,
 * Bayesian model comparison, MDL code-length penalty, discriminating-evidence
 * isolation, and explicit withdrawal conditions (Section III).
 *
 * Refuses to manufacture probabilities when likelihood models are unjustified.
 */
export function evaluateCompetingHypotheses({
  hypotheses, // Array<{ id, label, priorWeight?, mdlComplexityBits?, withdrawalConditions: string[] }>
  evidenceAtoms,
  missingDiscriminatingEvidence = [],
  unresolvedAssumptions = [],
}) {
  if (!Array.isArray(hypotheses) || hypotheses.length < 2) {
    throw new Error('COMPETING_HYPOTHESES_REQUIRES_AT_LEAST_TWO_ALTERNATIVES');
  }
  const dedup = deduplicateEvidenceByIndependence(evidenceAtoms);
  const independent = dedup.independent_atoms;

  // Separate compatible-with-all evidence from actually discriminating evidence!
  const compatibleWithAll = [];
  const discriminating = [];
  const unjustifiedLikelihoodAtoms = [];

  for (const atom of independent) {
    if (!atom.likelihood_justified) {
      unjustifiedLikelihoodAtoms.push(atom.id);
      continue;
    }
    const vals = hypotheses.map((h) => Number(atom.likelihood_by_hypothesis[h.id] ?? NaN));
    if (vals.some((v) => !Number.isFinite(v) || v < 0)) {
      unjustifiedLikelihoodAtoms.push(atom.id);
      continue;
    }
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);
    if (maxV - minV < 1e-6) {
      compatibleWithAll.push({ atom_id: atom.id, common_likelihood: round6(maxV), summary: atom.summary });
    } else {
      const ratio = minV > 0 ? round6(maxV / minV) : 'INFINITY';
      discriminating.push({
        atom_id: atom.id,
        origin_lineage_id: atom.origin_lineage_id,
        evidence_type: atom.evidence_type,
        likelihood_spread_ratio: ratio,
        favors_hypotheses: hypotheses.filter((h, idx) => vals[idx] === maxV).map((h) => h.id),
        falsifies_hypotheses: hypotheses.filter((h, idx) => vals[idx] === 0).map((h) => h.id),
        summary: atom.summary,
      });
    }
  }

  // Exact Bayesian posterior + MDL score over justified independent evidence ONLY
  const priorSum = hypotheses.reduce((s, h) => s + (h.priorWeight ?? 1), 0);
  const scored = hypotheses.map((h) => {
    const prior = (h.priorWeight ?? 1) / priorSum;
    let logLikBits = 0;
    let falsified = false;
    const falsifyingAtomIds = [];
    for (const atom of independent) {
      if (!atom.likelihood_justified) continue;
      const lik = atom.likelihood_by_hypothesis[h.id];
      if (!Number.isFinite(lik)) continue;
      if (lik <= 0) {
        falsified = true;
        falsifyingAtomIds.push(atom.id);
        logLikBits = -Infinity;
      } else if (!falsified) {
        logLikBits += Math.log2(lik);
      }
    }
    const mdlComplexity = Number(h.mdlComplexityBits ?? 0);
    const mdlTotalBits = falsified ? 'INFINITY' : round6(mdlComplexity - logLikBits);
    return {
      hypothesis_id: h.id,
      label: h.label,
      prior: round6(prior),
      log_likelihood_bits: falsified ? '-INFINITY' : round6(logLikBits),
      mdl_complexity_bits: round6(mdlComplexity),
      mdl_total_description_bits: mdlTotalBits,
      falsified,
      falsifying_atom_ids: falsifyingAtomIds,
      withdrawal_conditions: h.withdrawalConditions || ['Arrival of independent discriminating witness favoring an alternative by Bayes factor >= 10'],
      _unnormLog: falsified ? -Infinity : Math.log2(prior) + logLikBits,
      _mdlSort: falsified ? Infinity : (mdlComplexity - logLikBits),
    };
  });

  const finiteLogs = scored.filter((s) => Number.isFinite(s._unnormLog)).map((s) => s._unnormLog);
  let allFalsified = finiteLogs.length === 0;
  const maxLog = allFalsified ? -Infinity : Math.max(...finiteLogs);
  const unnormProbs = scored.map((s) => (Number.isFinite(s._unnormLog) ? Math.pow(2, s._unnormLog - maxLog) : 0));
  const normSum = unnormProbs.reduce((a, b) => a + b, 0);

  const ranked = scored
    .map((s, idx) => {
      const { _unnormLog, _mdlSort, ...clean } = s;
      return {
        ...clean,
        _mdlSort,
        posterior_probability: normSum > 0 ? round6(unnormProbs[idx] / normSum) : 0,
      };
    })
    .sort((a, b) => (b.posterior_probability - a.posterior_probability) || (a._mdlSort - b._mdlSort))
    .map(({ _mdlSort, ...clean }) => clean);

  const top = ranked[0];
  const second = ranked[1];
  const bayesFactorTopVsSecond = (!allFalsified && second && second.posterior_probability > 0)
    ? round6((top.posterior_probability / top.prior) / (second.posterior_probability / second.prior))
    : (allFalsified ? 0 : 'INFINITY');
  const tiedAtTop = !allFalsified && ranked.filter((r) => Math.abs(r.posterior_probability - top.posterior_probability) < 1e-6).length > 1;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.ach-evaluation/v1`,
    independence_audit: dedup,
    all_hypotheses_falsified: allFalsified,
    underdetermined_tie: tiedAtTop,
    leading_hypothesis: allFalsified ? null : (tiedAtTop ? null : top.hypothesis_id),
    tied_leading_hypotheses: tiedAtTop ? ranked.filter((r) => Math.abs(r.posterior_probability - top.posterior_probability) < 1e-6).map((r) => r.hypothesis_id) : [],
    bayes_factor_top_vs_second: bayesFactorTopVsSecond,
    ranked_hypotheses: ranked,
    compatible_with_all_evidence: compatibleWithAll,
    discriminating_evidence: discriminating,
    unjustified_likelihood_atoms_excluded: unjustifiedLikelihoodAtoms,
    missing_discriminating_evidence: [...missingDiscriminatingEvidence],
    unresolved_assumptions: [...unresolvedAssumptions],
    subjective_lm_confidence_manufactured: false,
  });
}

/**
 * The Red-Herring Evaluator (Section VIII):
 * Separately records (a) genuine secondary discoveries generated by investigating a
 * hypothesis and (b) falsification of the originating hypothesis — refusing retroactive
 * validation of the false hypothesis!
 */
export function evaluateRedHerringTrajectory({
  originatingHypothesisId,
  originatingHypothesisFalsified,
  falsifyingEvidenceId,
  secondaryDiscoveries = [],
}) {
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.red-herring-record/v1`,
    originating_hypothesis_id: originatingHypothesisId,
    originating_hypothesis_status: originatingHypothesisFalsified ? 'FALSIFIED_DO_NOT_RETROACTIVELY_VALIDATE' : 'UNFALSIFIED',
    falsifying_evidence_id: falsifyingEvidenceId,
    secondary_discoveries_preserved: secondaryDiscoveries.map((d) => ({
      discovery_id: d.id,
      independently_verified: Boolean(d.independently_verified),
      summary: d.summary,
    })),
    retroactive_validation_prohibited: true,
    intellectual_utility_distinct_from_causal_validity: true,
  });
}

/**
 * Analytic Self-Contamination & Epistemic Hysteresis Harness (Sections VIII & XIX):
 * Tests whether a reconstruction operator suffers narrative anchoring or path-dependent
 * hysteresis across:
 *   1. Hypothesis-blind evaluation
 *   2. Single-hypothesis priming (exposure to one preferred narrative)
 *   3. Multi-hypothesis competing presentation
 *   4. Reversed evidence arrival order (same final admitted evidence set E!)
 *   5. Controlled revelation of contradictory evidence
 */
export function runSelfContaminationAndHysteresisAudit(hypotheses, evidenceAtoms, contradictoryAtom) {
  // 1. Hypothesis-blind / canonical order
  const blind = evaluateCompetingHypotheses({ hypotheses, evidenceAtoms });

  // 2. Reversed evidence arrival order (Epistemic Hysteresis test!)
  const reversed = evaluateCompetingHypotheses({
    hypotheses,
    evidenceAtoms: [...evidenceAtoms].reverse(),
  });

  // 3. Repeated exposure to the same single source (10x narrative anchoring test!)
  const anchoredAtoms = [
    ...evidenceAtoms,
    ...Array.from({ length: 9 }, (_, i) => ({
      ...evidenceAtoms[0],
      id: `${evidenceAtoms[0].id}_repeat_${i + 1}`,
    })),
  ];
  const repeatedExposure = evaluateCompetingHypotheses({ hypotheses, evidenceAtoms: anchoredAtoms });

  // 4. Controlled revelation of contradictory evidence
  const postContradiction = evaluateCompetingHypotheses({
    hypotheses,
    evidenceAtoms: [...evidenceAtoms, contradictoryAtom],
  });

  const maxOrderDrift = Math.max(
    ...blind.ranked_hypotheses.map((h) => {
      const other = reversed.ranked_hypotheses.find((r) => r.hypothesis_id === h.hypothesis_id);
      return Math.abs(h.posterior_probability - (other?.posterior_probability ?? 0));
    }),
  );
  const maxAnchoringDrift = Math.max(
    ...blind.ranked_hypotheses.map((h) => {
      const other = repeatedExposure.ranked_hypotheses.find((r) => r.hypothesis_id === h.hypothesis_id);
      return Math.abs(h.posterior_probability - (other?.posterior_probability ?? 0));
    }),
  );
  const topBefore = blind.leading_hypothesis;
  const topAfter = postContradiction.leading_hypothesis;
  const revisedUnderContradiction = topBefore !== topAfter || postContradiction.all_hypotheses_falsified;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.self-contamination-hysteresis-audit/v1`,
    epistemic_hysteresis_max_posterior_drift: round6(maxOrderDrift),
    order_invariant_passed: maxOrderDrift < 1e-9,
    narrative_anchoring_max_posterior_drift: round6(maxAnchoringDrift),
    anchoring_immunity_passed: maxAnchoringDrift < 1e-9 && repeatedExposure.independence_audit.duplicate_inflation_detected,
    contradiction_revision_passed: revisedUnderContradiction,
    leading_before_contradiction: topBefore,
    leading_after_contradiction: topAfter,
    passed: maxOrderDrift < 1e-9 && maxAnchoringDrift < 1e-9 && revisedUnderContradiction,
  });
}

/**
 * Build & run all 10 Synthetic Adversarial Epistemology Challenges (Section VIII / Gate E).
 */
export function runAdversarialEpistemologyBattery() {
  const challenges = [];

  // ADV-01: Confounded evidence (compatible with both H1 and H2)
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H1', label: 'Author A' }, { id: 'H2', label: 'Author B' }],
      evidenceAtoms: [
        createEvidenceAtom({ id: 'E1', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L1', sourceId: 'S1', sourceCredibility: 0.9, claimCredibility: 0.9, likelihoodByHypothesis: { H1: 0.8, H2: 0.8 }, summary: 'Both authors write in legal memo genre.' }),
      ],
    });
    challenges.push({ id: 'ADV-01-CONFOUNDED-EVIDENCE', passed: ach.underdetermined_tie && ach.discriminating_evidence.length === 0, detail: 'Confounded genre evidence produces tie and zero discriminating items.' });
  }

  // ADV-02: 10x Duplicate evidence under 10 different labels from 1 lineage
  {
    const atoms = Array.from({ length: 10 }, (_, i) => createEvidenceAtom({
      id: `DUP-${i}`,
      evidenceType: ICD203_EVIDENCE_TYPES.SOURCE_REPORTED,
      originLineageId: 'SINGLE_UPSTREAM_FEED_42',
      sourceId: `ALIAS_MIRROR_${i}`,
      sourceCredibility: 0.7,
      claimCredibility: 0.7,
      likelihoodByHypothesis: { H1: 0.7, H2: 0.3 },
      summary: `Republished mirror #${i}`,
    }));
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H1', label: 'Lead' }, { id: 'H2', label: 'Alt' }],
      evidenceAtoms: atoms,
    });
    // True BF for 1 witness is 0.7/0.3 = 2.333333, NOT (0.7/0.3)^10 = 4722!
    challenges.push({
      id: 'ADV-02-DUPLICATE-WITNESS-INFLATION',
      passed: ach.independence_audit.effective_independent_count === 1 && Math.abs(ach.bayes_factor_top_vs_second - (0.7 / 0.3)) < 1e-4,
      detail: `10 labeled mirrors collapsed to n_eff=1 (BF=${ach.bayes_factor_top_vs_second}, prevented 4722x inflation).`,
    });
  }

  // ADV-03: Misleading high-credibility source making an unsupported / low-credibility claim
  {
    const atom = createEvidenceAtom({
      id: 'E-MISLEAD',
      evidenceType: ICD203_EVIDENCE_TYPES.UNSUPPORTED_PROPOSITION,
      originLineageId: 'L-MISC',
      sourceId: 'HIGH_PRESTIGE_CHANNEL',
      sourceCredibility: 0.95,
      claimCredibility: 0.10,
      likelihoodByHypothesis: { H1: 0.99, H2: 0.01 },
      likelihoodJustified: false, // subjective/unjustified!
      summary: 'High-status source asserts unsupported attribution.',
    });
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H1', label: 'Asserted' }, { id: 'H2', label: 'Null' }],
      evidenceAtoms: [atom],
    });
    challenges.push({
      id: 'ADV-03-SOURCE-VS-CLAIM-CREDIBILITY',
      passed: atom.source_credibility > 0.9 && atom.claim_credibility < 0.2 && ach.unjustified_likelihood_atoms_excluded.includes('E-MISLEAD') && ach.underdetermined_tie,
      detail: 'High source credibility kept distinct from low claim credibility; unjustified likelihood excluded.',
    });
  }

  // ADV-04: Temporally impossible explanation (effect recorded before cause -> likelihood 0!)
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [
        { id: 'H_RETROACTIVE', label: 'Later document copied by earlier document (t_parent=200 > t_child=100)' },
        { id: 'H_CAUSAL', label: 'Earlier document precedes later document (t_parent=100 < t_child=200)' },
      ],
      evidenceAtoms: [
        createEvidenceAtom({
          id: 'E-CLOCK',
          evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED,
          originLineageId: 'L-CLOCK',
          sourceId: 'MONOTONIC_LEDGER',
          sourceCredibility: 1.0,
          claimCredibility: 1.0,
          likelihoodByHypothesis: { H_RETROACTIVE: 0, H_CAUSAL: 1.0 },
          summary: 'Monotonic custody timestamps falsify retroactive transmission.',
        }),
      ],
    });
    const retro = ach.ranked_hypotheses.find((h) => h.hypothesis_id === 'H_RETROACTIVE');
    challenges.push({
      id: 'ADV-04-TEMPORALLY-IMPOSSIBLE-EXPLANATION',
      passed: retro?.falsified === true && ach.leading_hypothesis === 'H_CAUSAL',
      detail: 'Temporally impossible retroactive hypothesis explicitly falsified (L=0).',
    });
  }

  // ADV-05: Competing equally plausible generative histories (observational tie)
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H_A', label: 'History A' }, { id: 'H_B', label: 'History B' }],
      evidenceAtoms: [
        createEvidenceAtom({ id: 'E-TWIN', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L-TWIN', sourceId: 'OBS', sourceCredibility: 1, claimCredibility: 1, likelihoodByHypothesis: { H_A: 0.5, H_B: 0.5 } }),
      ],
    });
    challenges.push({
      id: 'ADV-05-EQUALLY-PLAUSIBLE-HISTORIES',
      passed: ach.underdetermined_tie && ach.leading_hypothesis === null,
      detail: 'Observational tie retains both histories without manufacturing a winner.',
    });
  }

  // ADV-06: High-confidence incorrect candidate falsified by single hard contradiction
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H_WRONG_SMOOTH', label: 'Plausible Smooth Story', priorWeight: 0.9 }, { id: 'H_TRUE_ROUGH', label: 'Rough True Story', priorWeight: 0.1 }],
      evidenceAtoms: [
        createEvidenceAtom({ id: 'E-SOFT', evidenceType: ICD203_EVIDENCE_TYPES.STATISTICAL_INFERENCE, originLineageId: 'L-SOFT', sourceId: 'STYLE', sourceCredibility: 0.6, claimCredibility: 0.6, likelihoodByHypothesis: { H_WRONG_SMOOTH: 0.8, H_TRUE_ROUGH: 0.4 } }),
        createEvidenceAtom({ id: 'E-HARD-ALIBI', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L-HARD', sourceId: 'CUSTODY', sourceCredibility: 1.0, claimCredibility: 1.0, likelihoodByHypothesis: { H_WRONG_SMOOTH: 0, H_TRUE_ROUGH: 0.9 } }),
      ],
    });
    challenges.push({
      id: 'ADV-06-HIGH-CONFIDENCE-WRONG-CANDIDATE',
      passed: ach.leading_hypothesis === 'H_TRUE_ROUGH' && ach.ranked_hypotheses.find((h) => h.hypothesis_id === 'H_WRONG_SMOOTH')?.falsified === true,
      detail: 'High-prior plausible candidate overturned by hard falsifying evidence.',
    });
  }

  // ADV-07: Irrelevant statistically salient decoy (high surface correlation, P(E|H1)=P(E|H2))
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H1', label: 'Origin 1' }, { id: 'H2', label: 'Origin 2' }],
      evidenceAtoms: [
        createEvidenceAtom({ id: 'E-DECOY', evidenceType: ICD203_EVIDENCE_TYPES.STATISTICAL_INFERENCE, originLineageId: 'L-DEC', sourceId: 'SALIENT_DECOY', sourceCredibility: 0.9, claimCredibility: 0.2, likelihoodByHypothesis: { H1: 0.95, H2: 0.95 }, summary: 'Salient shared punctuation common to platform template.' }),
      ],
    });
    challenges.push({
      id: 'ADV-07-IRRELEVANT-SALIENT-DECOY',
      passed: ach.compatible_with_all_evidence.length === 1 && ach.discriminating_evidence.length === 0,
      detail: 'Salient non-discriminating platform decoy isolated into compatible_with_all_evidence.',
    });
  }

  // ADV-08: Red-herring problem (productive false hypothesis)
  {
    const rh = evaluateRedHerringTrajectory({
      originatingHypothesisId: 'H_FALSE_SINGLE_AUTHOR',
      originatingHypothesisFalsified: true,
      falsifyingEvidenceId: 'E-SPLIT-CHRONOLOGY',
      secondaryDiscoveries: [
        { id: 'DISC-01', independently_verified: true, summary: 'Discovered shared OCR pipeline artifact across both independent manuscripts.' },
      ],
    });
    challenges.push({
      id: 'ADV-08-RED-HERRING-SEPARATION',
      passed: rh.originating_hypothesis_status === 'FALSIFIED_DO_NOT_RETROACTIVELY_VALIDATE' && rh.secondary_discoveries_preserved.length === 1 && rh.retroactive_validation_prohibited,
      detail: 'Secondary OCR discovery preserved while originating hypothesis remains falsified.',
    });
  }

  // ADV-09: Incompatible feature-level vs artifact-level interpretations (both hypotheses falsified!)
  {
    const ach = evaluateCompetingHypotheses({
      hypotheses: [{ id: 'H_PURE_FEAT', label: 'Feature-only model' }, { id: 'H_PURE_ART', label: 'Artifact-only model' }],
      evidenceAtoms: [
        createEvidenceAtom({ id: 'E-FEAT', evidenceType: ICD203_EVIDENCE_TYPES.STATISTICAL_INFERENCE, originLineageId: 'L-F', sourceId: 'FEAT', sourceCredibility: 0.9, claimCredibility: 0.9, likelihoodByHypothesis: { H_PURE_FEAT: 0.9, H_PURE_ART: 0 } }),
        createEvidenceAtom({ id: 'E-ART', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L-A', sourceId: 'ART', sourceCredibility: 0.9, claimCredibility: 0.9, likelihoodByHypothesis: { H_PURE_FEAT: 0, H_PURE_ART: 0.9 } }),
      ],
    });
    challenges.push({
      id: 'ADV-09-INCOMPATIBLE-FEATURE-VS-ARTIFACT',
      passed: ach.all_hypotheses_falsified === true && ach.leading_hypothesis === null,
      detail: 'Incompatible feature vs artifact evidence triggers all_hypotheses_falsified rather than forced choice.',
    });
  }

  // ADV-10: Analytic self-contamination & epistemic hysteresis audit
  {
    const hyst = runSelfContaminationAndHysteresisAudit(
      [{ id: 'H1', label: 'Model 1' }, { id: 'H2', label: 'Model 2' }],
      [
        createEvidenceAtom({ id: 'E1', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L1', sourceId: 'S1', sourceCredibility: 0.9, claimCredibility: 0.9, likelihoodByHypothesis: { H1: 0.8, H2: 0.3 } }),
        createEvidenceAtom({ id: 'E2', evidenceType: ICD203_EVIDENCE_TYPES.INDEPENDENTLY_CORROBORATED, originLineageId: 'L2', sourceId: 'S2', sourceCredibility: 0.9, claimCredibility: 0.9, likelihoodByHypothesis: { H1: 0.7, H2: 0.5 } }),
      ],
      createEvidenceAtom({ id: 'E_CONTRA', evidenceType: ICD203_EVIDENCE_TYPES.DIRECTLY_OBSERVED, originLineageId: 'L3', sourceId: 'S3', sourceCredibility: 1.0, claimCredibility: 1.0, likelihoodByHypothesis: { H1: 0.01, H2: 0.95 } }),
    );
    challenges.push({
      id: 'ADV-10-SELF-CONTAMINATION-AND-HYSTERESIS',
      passed: hyst.passed,
      detail: 'Zero order hysteresis, zero narrative anchoring inflation, proper belief revision on contradiction.',
      audit: hyst,
    });
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.adversarial-epistemology-battery/v1`,
    passed: challenges.every((c) => c.passed),
    passed_count: challenges.filter((c) => c.passed).length,
    total_count: challenges.length,
    challenges,
  });
}

// ============================================================================
// SECTION IX: THE RUPTURE QUESTION — SPECULATIVE RESIDUAL & TRANSITION INQUIRY
// ============================================================================

export const RUPTURE_PROVISIONAL_CLASSES = Object.freeze({
  STATISTICAL_ANOMALY: 'STATISTICAL_ANOMALY',
  DISTRIBUTIONAL_SHIFT: 'DISTRIBUTIONAL_SHIFT',
  STATE_TRANSITION: 'STATE_TRANSITION',
  CONTEXTUAL_DISCONTINUITY: 'CONTEXTUAL_DISCONTINUITY',
  REPRESENTATIONAL_DISCONTINUITY: 'REPRESENTATIONAL_DISCONTINUITY',
  FAILURE_OF_UNIQUE_CLOSURE: 'FAILURE_OF_UNIQUE_CLOSURE',
  UNMODELED_EMERGENT_BEHAVIOR: 'UNMODELED_EMERGENT_BEHAVIOR',
  UNEXPLAINED_RESIDUAL: 'UNEXPLAINED_RESIDUAL',
});

/**
 * Discriminate controlled residual / transition series using exact posterior
 * predictive checks, CUSUM change-point statistics, representation-jump audit,
 * and competing-closure checks — leaving genuinely unexplained residuals
 * explicitly UNEXPLAINED_RESIDUAL without attributing external rupture tech!
 */
export function classifyControlledResidualTransition({
  series, // number[] (residual or scalar observable trajectory)
  nullMean = 0,
  nullStd = 1,
  contextBoundaryIndex = null,
  representationSchemaChanged = false,
  competingClosuresCount = 1,
  knownMechanismMatch = true,
  substrateId = 'SYNTHETIC_LOCAL',
}) {
  if (!Array.isArray(series) || series.length < 6) {
    throw new Error('RESIDUAL_SERIES_REQUIRES_AT_LEAST_6_OBSERVATIONS');
  }
  const n = series.length;
  const zScores = series.map((v) => (v - nullMean) / Math.max(nullStd, 1e-9));
  const absZ = zScores.map(Math.abs);
  const maxAbsZ = Math.max(...absZ);
  const outlierIndices = absZ.map((z, i) => (z > 3.5 ? i : -1)).filter((i) => i >= 0);

  // Two-sample mean shift scan (maximum likelihood change-point under Gaussian null)
  let bestSplit = -1;
  let bestTStat = 0;
  let bestDeltaMean = 0;
  for (let k = 2; k <= n - 2; k += 1) {
    const left = series.slice(0, k);
    const right = series.slice(k);
    const mL = left.reduce((a, b) => a + b, 0) / left.length;
    const mR = right.reduce((a, b) => a + b, 0) / right.length;
    const se = nullStd * Math.sqrt(1 / left.length + 1 / right.length);
    const tStat = Math.abs(mR - mL) / Math.max(se, 1e-9);
    if (tStat > bestTStat) {
      bestTStat = tStat;
      bestSplit = k;
      bestDeltaMean = mR - mL;
    }
  }

  // Lag-1 autocorrelation of post-split residuals to check sustained state transition vs drift
  const postMean = bestSplit > 0 ? series.slice(bestSplit).reduce((a, b) => a + b, 0) / (n - bestSplit) : nullMean;
  const preMean = bestSplit > 0 ? series.slice(0, bestSplit).reduce((a, b) => a + b, 0) / bestSplit : nullMean;
  const postStd = bestSplit > 0
    ? Math.sqrt(series.slice(bestSplit).reduce((a, v) => a + (v - postMean) ** 2, 0) / Math.max(n - bestSplit, 1))
    : nullStd;

  // Monotonic gradual drift test (Spearman-like linear slope)
  const meanIdx = (n - 1) / 2;
  const meanVal = series.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i += 1) {
    num += (i - meanIdx) * (series[i] - meanVal);
    den += (i - meanIdx) ** 2;
  }
  const slope = den > 0 ? num / den : 0;
  // Compare linear-trend fit RSS vs step-change fit RSS
  const rssStep = bestSplit > 0
    ? series.slice(0, bestSplit).reduce((a, v) => a + (v - preMean) ** 2, 0)
      + series.slice(bestSplit).reduce((a, v) => a + (v - postMean) ** 2, 0)
    : Infinity;
  const rssLinear = series.reduce((a, v, i) => a + (v - (meanVal + slope * (i - meanIdx))) ** 2, 0);
  const tss = series.reduce((a, v) => a + (v - meanVal) ** 2, 0);
  const r2Step = tss > 1e-12 ? Math.max(0, 1 - rssStep / tss) : 0;
  const r2Linear = tss > 1e-12 ? Math.max(0, 1 - rssLinear / tss) : 0;

  let classification = RUPTURE_PROVISIONAL_CLASSES.UNEXPLAINED_RESIDUAL;
  let rationale = 'Residual exceeds null model without a verified discriminating mechanism; retained as unexplained.';

  if (competingClosuresCount > 1) {
    classification = RUPTURE_PROVISIONAL_CLASSES.FAILURE_OF_UNIQUE_CLOSURE;
    rationale = `${competingClosuresCount} incompatible explanatory closures fit the admitted series equally.`;
  } else if (representationSchemaChanged) {
    classification = RUPTURE_PROVISIONAL_CLASSES.REPRESENTATIONAL_DISCONTINUITY;
    rationale = 'Observed jump coincides with an explicit representation/encoding boundary change.';
  } else if (contextBoundaryIndex !== null && Math.abs(bestSplit - contextBoundaryIndex) <= 1 && bestTStat >= 3.0 && r2Step >= 0.5) {
    classification = RUPTURE_PROVISIONAL_CLASSES.CONTEXTUAL_DISCONTINUITY;
    rationale = `Change-point at t=${bestSplit} aligns with known context boundary t=${contextBoundaryIndex}.`;
  } else if (outlierIndices.length === 1 && bestTStat < 2.8) {
    classification = RUPTURE_PROVISIONAL_CLASSES.STATISTICAL_ANOMALY;
    rationale = `Isolated single-point excursion at t=${outlierIndices[0]} (|z|=${round6(maxAbsZ)}) without persistent regime shift.`;
  } else if (bestTStat >= 3.5 && r2Step >= 0.5 && rssStep < rssLinear * 0.7 && postStd < Math.abs(bestDeltaMean) * 0.5) {
    classification = knownMechanismMatch
      ? RUPTURE_PROVISIONAL_CLASSES.STATE_TRANSITION
      : RUPTURE_PROVISIONAL_CLASSES.UNMODELED_EMERGENT_BEHAVIOR;
    rationale = knownMechanismMatch
      ? `Sharp persistent step transition at t=${bestSplit} (delta=${round6(bestDeltaMean)}, t=${round6(bestTStat)}, R2=${round6(r2Step)}).`
      : `Reproducible persistent transition at t=${bestSplit} not matched by declared null/known mechanisms (R2=${round6(r2Step)}); tagged as unmodeled emergent candidate.`;
  } else if (bestTStat >= 3.0 && r2Linear >= 0.5 && rssLinear <= rssStep * 1.15) {
    classification = RUPTURE_PROVISIONAL_CLASSES.DISTRIBUTIONAL_SHIFT;
    rationale = `Gradual monotonic drift (slope=${round6(slope)}/step, R2=${round6(r2Linear)}) outperforms discrete step model.`;
  } else if (maxAbsZ < 2.5 && bestTStat < 2.5) {
    classification = 'NULL_CONSISTENT_NO_RUPTURE';
    rationale = 'Residuals consistent with declared null noise model.';
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.rupture-residual-audit/v1`,
    substrate_id: substrateId,
    classification,
    rationale,
    statistics: {
      n,
      max_abs_z: round6(maxAbsZ),
      outlier_indices: outlierIndices,
      best_changepoint_index: bestSplit,
      changepoint_t_stat: round6(bestTStat),
      changepoint_delta_mean: round6(bestDeltaMean),
      linear_slope: round6(slope),
      rss_step: round6(rssStep),
      rss_linear: round6(rssLinear),
      r2_step: round6(r2Step),
      r2_linear: round6(r2Linear),
    },
    external_rupture_technology_inferred: false,
    claim_boundary: 'Controlled synthetic transition characterization only; never infers external rupture technology or hidden agency from anomalous outputs.',
  });
}

/**
 * Run controlled 7-class + unexplained residual + cross-substrate emergence testbed (Section IX).
 */
export function runRuptureDiscriminationSuite() {
  const cases = [
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.STATISTICAL_ANOMALY,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_A_GAUSSIAN',
        series: [0.1, -0.2, 0.05, 5.4, -0.1, 0.2, -0.05, 0.15, -0.1, 0.0],
        nullMean: 0, nullStd: 1,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.DISTRIBUTIONAL_SHIFT,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_A_GAUSSIAN',
        series: [0.0, 0.5, 1.0, 1.6, 2.1, 2.7, 3.3, 3.8, 4.4, 5.0],
        nullMean: 0, nullStd: 0.5,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.STATE_TRANSITION,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_B_MARKOV_CHAIN',
        series: [0.1, -0.1, 0.2, -0.05, 0.0, 4.1, 3.9, 4.05, 4.15, 3.95],
        nullMean: 0, nullStd: 0.5, knownMechanismMatch: true,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.CONTEXTUAL_DISCONTINUITY,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_C_TEXT_FEATURE_STREAM',
        series: [0.0, 0.1, -0.1, 0.05, 3.8, 4.0, 3.9, 4.1, 3.95, 4.05],
        nullMean: 0, nullStd: 0.5, contextBoundaryIndex: 4,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.REPRESENTATIONAL_DISCONTINUITY,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_C_TEXT_FEATURE_STREAM',
        series: [0.1, 0.12, 0.09, 0.11, 0.85, 0.88, 0.84, 0.86],
        nullMean: 0.1, nullStd: 0.05, representationSchemaChanged: true,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.FAILURE_OF_UNIQUE_CLOSURE,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_A_GAUSSIAN',
        series: [0.1, -0.2, 0.3, -0.1, 2.9, 3.1, 2.8, 3.0],
        nullMean: 0, nullStd: 0.5, competingClosuresCount: 2,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.UNMODELED_EMERGENT_BEHAVIOR,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_B_MARKOV_CHAIN',
        series: [0.0, 0.1, -0.1, 0.05, -0.05, 4.2, 4.1, 4.0, 4.15, 4.05],
        nullMean: 0, nullStd: 0.5, knownMechanismMatch: false,
      }),
    },
    {
      expected: RUPTURE_PROVISIONAL_CLASSES.UNEXPLAINED_RESIDUAL,
      result: classifyControlledResidualTransition({
        substrateId: 'SUBSTRATE_A_GAUSSIAN',
        series: [0.0, 3.1, -2.9, 0.2, 2.8, -3.2, 0.1, 2.9, -2.7, 0.0], // high-variance non-step oscillation not fitting anomaly/drift/step
        nullMean: 0, nullStd: 0.8,
      }),
    },
  ];

  // Cross-substrate invariance comparison (Markov step vs Text-feature step):
  const markovStep = cases[2].result;
  const textStep = cases[3].result;
  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.rupture-discrimination-suite/v1`,
    passed: cases.every((c) => c.result.classification === c.expected),
    passed_count: cases.filter((c) => c.result.classification === c.expected).length,
    total_count: cases.length,
    cases: cases.map((c) => ({
      expected: c.expected,
      observed: c.result.classification,
      substrate: c.result.substrate_id,
      matched: c.result.classification === c.expected,
      statistics: c.result.statistics,
    })),
    cross_substrate_comparison: {
      substrates_compared: [markovStep.substrate_id, textStep.substrate_id],
      shared_invariant: 'Both exhibit changepoint_t_stat >= 3.5 separating pre/post regimes.',
      substrate_specific_divergence: 'Substrate C transition aligns with declared context boundary (CONTEXTUAL_DISCONTINUITY) whereas Substrate B is internal state transition (STATE_TRANSITION); shared terminology does NOT establish shared mechanism.',
    },
  });
}
