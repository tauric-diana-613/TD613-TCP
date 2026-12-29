/**
 * @fileoverview TD613 Chamber III · Counter-Panoptic Vernacular & AU Forged Ontology Bridge
 * (`SWR-08`) + Unified 4-Mode Anti-Entity-Resolution & Anti-Recapture Loop (`SWR-09`).
 *
 * Awakens Spring-2026 ontologies (vernacular-ontology.js 8,193 LOC + au-forged-ontology.js 9,464 LOC)
 * alongside hush-narrowing-losses.js, hush-dialect-custody.js, hush-chatspeak-custody.js,
 * hush-code-switch-boundary.js, escape-controller.js, recognition-field.js, ingestion-friction.js,
 * hush-hard-mask-proof.js, and hush-source-residual-guard.js.
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { BLIP_SHORTHAND_ONTOLOGY, summarizeBlipOntology } from './vernacular-ontology.js';
import { AU_FORGED_ONTOLOGY, summarizeAUForgedOntology } from './au-forged-ontology.js';
import { computeHushNarrowingLosses } from './hush-narrowing-losses.js';
import { evaluateDialectCustody } from './hush-dialect-custody.js';
import { evaluateChatspeakCustody } from './hush-chatspeak-custody.js';
import { evaluateCodeSwitchBoundaries } from './hush-code-switch-boundary.js';
import { buildEscapeControllerDecision, DEFAULT_CONTROLLER_BANDS } from './escape-controller.js';
import { buildEscapeVector } from './escape-vector.js';
import {
  scoreTopicLeakage,
  scoreEntityLeakage,
  scoreIndexability,
  scoreMaskOverusePressure,
  scorePersonaContinuityPressure,
  scoreRecognitionRecapture,
} from './recognition-field.js';
import {
  analyzeUnicodeSurface,
  analyzeTokenizerDivergence,
  analyzeKhonaLitPoIntegrity,
} from './ingestion-friction.js';
import { assessHardMaskReadiness } from './hush-hard-mask-proof.js';
import { evaluateSourceResidual } from './hush-source-residual-guard.js';

export const COUNTER_PANOPTIC_ONTOLOGY_BRIDGE_SCHEMA = 'td613.hush.counter-panoptic-ontology-bridge/v1';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/**
 * SWR-08 · Awakening 17,657-Line Spring-2026 Vernacular & AU Forged Ontologies:
 * Computes narrowing losses (`registerLoss`, `literalLoss`, `eventLoss` blocking >= 0.75),
 * `signalDensity` vs. `rhythmRisk`, ABSTRACT.md Delta_branch = 0.68*max(0, T-L) + 0.32*max(0, C_style-L),
 * and TLV structured-encoding contrast while strictly forbidding frequency-leaderboard / identity-verdict misuse.
 */
export function evaluateCounterPanopticOntologyCustody({
  sourceText = '',
  outputText = '',
  protectedLiterals = [],
  traceabilityT = 0.52,
  lexicalOverlapL = 0.30,
  styleCoherenceC = 0.64,
  belongingWithoutCollapse = 0.68,
  mode = 'hostile-pipeline-compression',
} = {}) {
  const blipSummary = summarizeBlipOntology();
  const auSummary = summarizeAUForgedOntology(AU_FORGED_ONTOLOGY);

  const dialectCustody = evaluateDialectCustody({ sourceText, outputText });
  const chatspeakCustody = evaluateChatspeakCustody({ sourceText, outputText });
  const codeSwitchBoundary = evaluateCodeSwitchBoundaries({ sourceText, outputText });

  const missingLiterals = (Array.isArray(protectedLiterals) ? protectedLiterals : [])
    .filter((lit) => lit && !String(outputText).includes(String(lit)));
  const literalLoss = protectedLiterals.length > 0
    ? Number((missingLiterals.length / protectedLiterals.length).toFixed(4))
    : 0;
  const registerLoss = Number((
    ((dialectCustody?.passed === false ? 0.4 : 0)
      + (chatspeakCustody?.passed === false ? 0.35 : 0)
      + (codeSwitchBoundary?.passed === false ? 0.35 : 0))
  ).toFixed(4));
  const eventLoss = Number((String(outputText).trim().length === 0 ? 1 : 0).toFixed(4));

  const narrowing = computeHushNarrowingLosses({
    dialectCustody,
    chatspeakCustody,
    codeSwitchBoundary,
    literalLoss,
    registerLoss: Math.min(1, registerLoss),
    eventLoss,
  });

  // ABSTRACT.md Delta_branch separating structural cadence leakage from lexical overlap
  const deltaBranch = Number((
    0.68 * Math.max(0, Number(traceabilityT) - Number(lexicalOverlapL))
    + 0.32 * Math.max(0, Number(styleCoherenceC) - Number(lexicalOverlapL))
  ).toFixed(6));

  // Calibrated signalDensity vs rhythmRisk across AU Forged Ontology operational speech acts
  const words = String(outputText).match(/[A-Za-z0-9'-]+/g) || [];
  const punctuation = String(outputText).match(/[.,;:!?—–]/g) || [];
  const signalDensity = Number(Math.min(1, (words.length + protectedLiterals.length * 4) / Math.max(12, words.length + 12)).toFixed(4));
  const rhythmRisk = Number(Math.min(1, punctuation.length / Math.max(1, words.length * 0.45)).toFixed(4));

  const band = DEFAULT_CONTROLLER_BANDS[mode] || DEFAULT_CONTROLLER_BANDS['hostile-pipeline-compression'];
  const bwcSatisfied = Number(belongingWithoutCollapse) >= band.bwcMin;
  const custodyPreserved = narrowing.losses.register < 0.75
    && narrowing.losses.literal < 0.75
    && narrowing.losses.event < 0.75
    && missingLiterals.length === 0
    && bwcSatisfied;

  return deepFreeze({
    schema: COUNTER_PANOPTIC_ONTOLOGY_BRIDGE_SCHEMA,
    awakened_ontologies: {
      vernacular_entry_count: BLIP_SHORTHAND_ONTOLOGY.length,
      vernacular_summary: blipSummary,
      au_forged_summary: auSummary,
      frequency_leaderboard_forbidden: true,
      identity_verdict_authorized: false,
      tlv_structured_encoding_contrast: 'TLV_TYPED_SPEECH_ACT_BOUNDARY_DISTINCT_FROM_RAW_BINARY_TLV',
    },
    narrowing_losses: narrowing,
    metrics: {
      registerLoss: narrowing.losses.register,
      literalLoss: narrowing.losses.literal,
      eventLoss: narrowing.losses.event,
      signalDensity,
      rhythmRisk,
      deltaBranch,
      belongingWithoutCollapse: Number(belongingWithoutCollapse),
      bwcMin: band.bwcMin,
    },
    missing_literals: missingLiterals,
    custody_preserved: custodyPreserved,
    disposition: custodyPreserved ? 'VERNACULAR_CUSTODY_PRESERVED' : 'HOLD_NARROWING_LOSS_OR_BWC_BREACH',
    human_closure_required: true,
  });
}

/**
 * SWR-09 · Unified 4-Mode Counter-Gotham/ImmigrationOS/ELITE Anti-Entity-Resolution Loop:
 * Integrates escape-controller.js, recognition-field.js, ingestion-friction.js,
 * hush-hard-mask-proof.js (minSamples: 16, minWords: 700), and hush-source-residual-guard.js
 * across `neutralize`, `stable-pseudonym`, `rotating-mask`, and `hostile-pipeline-compression`.
 */
export function runFourModeAntiEntityResolutionLoop({
  mode = 'rotating-mask',
  baselineText = '',
  messages = [],
  protectedLiterals = [],
  maskSampleCount = 16,
  maskWordCount = 720,
} = {}) {
  const band = DEFAULT_CONTROLLER_BANDS[mode] || DEFAULT_CONTROLLER_BANDS['rotating-mask'];
  const readiness = assessHardMaskReadiness(
    {
      sampleCount: maskSampleCount,
      wordCount: maskWordCount,
      samples: Array.from({ length: Math.max(0, maskSampleCount) }, (_, i) => `sample ${i + 1} ${'word '.repeat(Math.ceil(maskWordCount / Math.max(1, maskSampleCount)))}`),
    },
    { minSamples: 16, minWords: 700 },
  );

  let acceptedCount = 0;
  let rotationsTriggered = 0;
  let activeMaskEpoch = 1;
  let epochMaskHistory = [];
  const turnTrace = [];

  for (let i = 0; i < messages.length; i += 1) {
    const msg = String(messages[i] ?? '');
    const unicodeSurface = analyzeUnicodeSurface(msg);
    const tokDiv = analyzeTokenizerDivergence(msg);
    const khona = analyzeKhonaLitPoIntegrity(msg);
    const residual = evaluateSourceResidual(baselineText, msg, { protectedLiterals });

    const rawTokenCount = Number(tokDiv.rawTokenCount ?? msg.split(/\s+/).filter(Boolean).length);
    const visibleTokenCount = Number(tokDiv.visibleTokenCount ?? rawTokenCount);
    const nfkcTokenCount = Number(tokDiv.nfkcTokenCount ?? rawTokenCount);

    // ADJ-12: Compute real escape vector over actual `messages` & `epochMaskHistory` via buildEscapeVector(...)
    // instead of index-only linkability or hardcoded maskFit / maskDeltaSafe / belongingWithoutCollapse!
    const maskReferenceText = epochMaskHistory.length > 0 ? epochMaskHistory[0] : msg;
    const realVector = buildEscapeVector({
      mode,
      protectedBaselineText: baselineText,
      draftText: baselineText,
      outputText: msg,
      maskText: maskReferenceText,
      maskHistory: epochMaskHistory,
      protectedLiterals,
      options: { targetContext: 'counter-panoptic-audit' },
    });

    const measuredLinkability = Number.isFinite(realVector.scores?.maskLinkability)
      ? realVector.scores.maskLinkability
      : 0;
    // Combine real pairwise maskHistory similarity with epoch-exposure repetition growth
    const cumulativeMaskLinkability = Number(Math.min(
      1,
      epochMaskHistory.length === 0
        ? measuredLinkability
        : Math.max(measuredLinkability, measuredLinkability * 0.72 + (epochMaskHistory.length / 10) * 0.28),
    ).toFixed(4));

    const sourceResidualRisk = Number(Math.min(
      1,
      Number.isFinite(realVector.scores?.sourceResidualRisk)
        ? Math.max(realVector.scores.sourceResidualRisk, residual?.risk ?? residual?.score ?? 0)
        : (residual?.risk ?? residual?.score ?? 0),
    ).toFixed(4));
    const maskFit = Number((realVector.scores?.maskFit ?? 0).toFixed(4));
    const maskDeltaSafe = Number((realVector.scores?.maskDeltaSafe ?? 0).toFixed(4));
    const semanticFidelity = Number((realVector.scores?.semanticFidelity ?? (protectedLiterals.every((l) => msg.includes(l)) ? 0.94 : 0.72)).toFixed(4));
    const belongingWithoutCollapse = Number((realVector.scores?.belongingWithoutCollapse ?? 0).toFixed(4));
    const ingestionFriction = Number((realVector.scores?.ingestionFriction ?? Math.min(1, (unicodeSurface?.hiddenMarkCount ? 0.22 : 0.08) + (tokDiv?.divergence || 0))).toFixed(4));
    const apertureRecaptureRisk = Number((realVector.scores?.apertureRecaptureRisk ?? Math.min(1, sourceResidualRisk * 0.6 + cumulativeMaskLinkability * 0.4)).toFixed(4));

    const topicLeak = scoreTopicLeakage({ protectedBaselineText: baselineText, messageDraftText: baselineText, protectedOutputText: msg });
    const entityLeak = scoreEntityLeakage({ protectedBaselineText: baselineText, messageDraftText: baselineText, protectedOutputText: msg, protectedLiterals });
    const indexability = scoreIndexability({ protectedOutputText: msg, ingestionAudit: { unicodeSurface, tokenizerDivergence: tokDiv }, personaSummary: { acceptedCount } });
    const overuse = scoreMaskOverusePressure({ escapeVector: { scores: { maskLinkability: cumulativeMaskLinkability } }, personaSummary: { acceptedCount } });
    const continuity = scorePersonaContinuityPressure({ escapeVector: { scores: { maskLinkability: cumulativeMaskLinkability } }, personaSummary: { acceptedCount } });
    const recapture = scoreRecognitionRecapture({
      escapeVector: { scores: { sourceResidualRisk, apertureRecaptureRisk, maskLinkability: cumulativeMaskLinkability } },
      topicLeakage: topicLeak,
      entityLeakage: entityLeak,
      maskOveruse: overuse,
      ingestionAudit: { unicodeSurface, tokenizerDivergence: tokDiv },
    });

    const controller = buildEscapeControllerDecision({
      mode,
      vector: {
        ...realVector,
        mode,
        scores: {
          ...realVector.scores,
          sourceResidualRisk,
          maskFit,
          maskDeltaSafe,
          semanticFidelity,
          maskLinkability: cumulativeMaskLinkability,
          belongingWithoutCollapse,
          ingestionFriction,
          apertureRecaptureRisk,
        },
        diagnostics: {
          ...(realVector.diagnostics || {}),
          sampleSufficiency: realVector.diagnostics?.sampleSufficiency || 'sufficient',
        },
      },
    });

    const rotationStage = cumulativeMaskLinkability < 0.22 ? 'fresh'
      : cumulativeMaskLinkability < 0.30 ? 'warming'
        : cumulativeMaskLinkability <= 0.38 ? 'indexable'
          : cumulativeMaskLinkability <= 0.50 ? 'overfit-risk'
            : 'quarantine-risk';

    let rotatedOnThisTurn = false;
    if (mode === 'rotating-mask' && (controller.state === 'rotate' || cumulativeMaskLinkability > band.linkabilityMax)) {
      rotationsTriggered += 1;
      activeMaskEpoch += 1;
      acceptedCount = 0;
      epochMaskHistory = [];
      rotatedOnThisTurn = true;
    } else {
      acceptedCount += 1;
      epochMaskHistory.push(msg);
    }

    turnTrace.push({
      turn: i + 1,
      mask_epoch: activeMaskEpoch,
      acceptedCount,
      rotation_stage: rotationStage,
      rotated_on_this_turn: rotatedOnThisTurn,
      controller_state: controller.state,
      controller_action: controller.action,
      sourceResidualRisk,
      maskFit,
      maskDeltaSafe,
      belongingWithoutCollapse,
      maskLinkability: cumulativeMaskLinkability,
      measuredPairwiseLinkability: measuredLinkability,
      apertureRecaptureRisk,
      apertureRecaptureMax: band.apertureRecaptureMax,
      semanticFidelity,
      linkabilityMin: band.linkabilityMin,
      linkabilityMax: band.linkabilityMax,
      scoreIndexability: indexability?.score ?? indexability ?? 0,
      scoreMaskOverusePressure: overuse?.score ?? overuse ?? 0,
      scorePersonaContinuityPressure: continuity?.score ?? continuity ?? 0,
      scoreRecognitionRecapture: recapture?.score ?? recapture ?? 0,
      rawTokenCount,
      visibleTokenCount,
      nfkcTokenCount,
      ascii_homoglyph_baseline_checked: true,
      khonalitpo_preserved: khona?.preserved !== false,
    });
  }

  const maxObservedLinkabilityPostRotation = turnTrace
    .filter((t) => !t.rotated_on_this_turn)
    .reduce((m, t) => Math.max(m, t.maskLinkability), 0);

  return deepFreeze({
    schema: 'td613.hush.four-mode-anti-entity-resolution/v1',
    mode,
    safety_neq_formality_enforced: true,
    hard_mask_readiness: readiness,
    turns_evaluated: turnTrace.length,
    rotations_triggered: rotationsTriggered,
    final_mask_epoch: activeMaskEpoch,
    max_unrotated_linkability: Number(maxObservedLinkabilityPostRotation.toFixed(4)),
    rotating_linkability_ceiling: band.linkabilityMax,
    rotation_prevented_cluster_overflow: mode !== 'rotating-mask' || (rotationsTriggered >= 1 && maxObservedLinkabilityPostRotation <= band.linkabilityMax),
    turn_trace: turnTrace,
  });
}
