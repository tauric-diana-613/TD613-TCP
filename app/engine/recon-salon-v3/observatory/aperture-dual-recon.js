// Unified Dual-Lane Reconstruction & Canonical Aperture v3.3-alpha Observatory Engine
// Lane 1: Unseen Human Input X Reconstruction (Psi(X), Stratum-3, 24D Sight-Scope, DEF-08, 0 Echo Credit)
// Lane 2: Unseen / Withheld Output Z Reconstruction (inverse.js observer, tide.js calibrate, plane3 blind tomography)
// Plus Canonical Aperture v3.3-alpha Hestenes-Jacobi SVD/Covariance calibration,
// Post-Selection ("Quantum Eraser") Conditioning Lens, and Counterparty Aperture & Prior-B Profiler.

import {
  APERTURE_V33_CANDIDATE_VERSION,
  APERTURE_V32_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_STABILITY,
  computeMatrixSvd,
  validateCovarianceMatrix,
  auditTypedEpistemicDeficit,
  evaluateNonGaussianNoiseEnvelope,
  evaluateAntiHeterodyneCarrierGuard,
  evaluateCorrelationAssistedDeEclipsing,
} from '../../aperture-v32-typed-epistemic-deficit.js';
import { evaluateDualApertureStealthDuality } from '../../dollhouse-zeta-bo-predator.js';
import {
  PHILOLOGICAL_COORDINATES,
  DEV_PERTURBATION_OPERATORS,
  extractPhilologicalFeatureVector,
  measureFinitePerturbationDisplacement,
  evaluateIndependentTransformationUtility,
} from '../../reconstruction-lab/hush-perturbation-bench.js';
import { runOpenCandidatePropertyReconstructor } from '../../reconstruction-lab/open-candidate-reconstructor.js';
import {
  extractRawPhilologicalRepresentation,
  compareRelationalRepresentations,
} from '../../reconstruction-lab/philology-raw-relational.js';
import { scoreCompletionPrior } from '../../hush-phase14-cognitive-authorship-gate.js';
import { classifySourceSubstrate } from '../../hush-authorship-protection.js';
import { unique, check } from '../bell-archive/field.js';
import { signatures } from '../bell-archive/archive.js';
import { observer } from '../bell-archive/inverse.js';
import { calibrate as tideCalibrate } from '../bell-archive/tide.js';
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
} from '../plane3-blind-tomography.js';
import {
  compute24DSightSimilarity,
  extractGeneralCausalEdges,
} from '../bell-archive/bridge.js';

export const APERTURE_OBSERVATORY_CONSTANTS = Object.freeze({
  apertureVersion: APERTURE_V33_CANDIDATE_VERSION,
  classification_replay_stability: APERTURE_V33_REPLAY_STABILITY,
  v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
  empirical_replication_count: 0,
  perturbationOperators: DEV_PERTURBATION_OPERATORS,
});

/**
 * Default 24D Spyglass Sight-Scope & canonical Hestenes-Jacobi Aperture v3.3-alpha audit.
 * Fail-closed: if uncertainty_status is UNDECLARED or no observation matrix is declared,
 * emits UNDECLARED_OPERATOR_GEOMETRY / ABSTAIN instead of fabricating identity covariance.
 */
export function calibrateSpyglassAperture({
  currentOperator = null,
  candidateProbes = null,
  uncertaintyStatus = 'UNDECLARED',
  covarianceSpace = 'NONE',
  observationNoiseCovariance = null,
  noiseCovariance = null,
  sigmaMinFloor = 1e-3,
  conditionNumberCeiling = 1e3,
  normalizeProbes = false,
  nonGaussianNoiseConfig = null,
  adversaryPublicChannel = null,
  adversaryNoiseCov = null,
  secretDirection = null,
  antiHeterodyneConfig = null,
  deEclipsingConfig = null,
} = {}) {
  const isRectFiniteMatrix = (mat) => Array.isArray(mat)
    && mat.length > 0
    && Array.isArray(mat[0])
    && mat[0].length > 0
    && mat.every((r) => Array.isArray(r) && r.length === mat[0].length && r.every((v) => typeof v === 'number' && Number.isFinite(v)));

  const hasShape = Array.isArray(currentOperator) && currentOperator.length > 0;
  if (hasShape && !isRectFiniteMatrix(currentOperator)) {
    return Object.freeze({
      schema: 'td613.recon-salon.spyglass-aperture-audit/v1',
      apertureVersion: APERTURE_V33_CANDIDATE_VERSION,
      classification_replay_stability: APERTURE_V32_REPLAY_STABILITY,
      empirical_replication_count: 0,
      release_authority: false,
      hasDeclaredOperator: false,
      svd: null,
      covarianceValidation: null,
      deficitAudit: {
        schema: 'td613.aperture.typed-epistemic-deficit/v1',
        disposition: 'ABSTAIN',
        deficit_class: 'INVALID_OPERATOR_MATRIX',
        reason: 'Declared operator matrix must be rectangular with finite numerical entries.',
      },
      statusBadge: 'INVALID_OPERATOR_MATRIX',
    });
  }
  const hasMatrix = isRectFiniteMatrix(currentOperator);
  const candidateCount = Array.isArray(candidateProbes) ? candidateProbes.length : 0;
  const payload = hasMatrix
    ? {
        current_operator: currentOperator,
        candidate_probes: candidateCount > 0 ? candidateProbes : undefined,
        uncertainty_status: uncertaintyStatus,
        covariance_space: covarianceSpace,
        observation_noise_covariance: observationNoiseCovariance || undefined,
        noise_covariance: noiseCovariance || undefined,
        sigma_min_floor: sigmaMinFloor,
        condition_number_ceiling: conditionNumberCeiling,
        normalize_probes: Boolean(normalizeProbes),
        threshold_authority: 'OPERATOR_DECLARED_LOCAL',
      }
    : {
        uncertainty_status: 'UNDECLARED',
      };

  const deficitAudit = auditTypedEpistemicDeficit(payload);
  const rawOperatorSvd = hasMatrix ? computeMatrixSvd(currentOperator) : null;
  // RP-TP-48: When uncertainty is VALID_DECLARED, use whitened SVD from deficitAudit.operator_svd
  const svd = (uncertaintyStatus === 'VALID_DECLARED' && deficitAudit?.operator_svd)
    ? deficitAudit.operator_svd
    : rawOperatorSvd;
  let covCheck = null;
  if (covarianceSpace === 'OBSERVATION_NOISE' && observationNoiseCovariance) {
    const expectedObsDim = hasMatrix ? (currentOperator.length + (candidateCount > 0 ? 1 : 0)) : observationNoiseCovariance.length;
    covCheck = validateCovarianceMatrix(observationNoiseCovariance, expectedObsDim);
  } else if (covarianceSpace === 'LATENT_METRIC' && noiseCovariance) {
    covCheck = validateCovarianceMatrix(noiseCovariance, (hasMatrix && currentOperator[0]) ? currentOperator[0].length : noiseCovariance.length);
  }

  const nonGaussianAudit = nonGaussianNoiseConfig ? evaluateNonGaussianNoiseEnvelope(nonGaussianNoiseConfig) : null;
  // RP-TP-48: Do NOT run evaluateDualApertureStealthDuality when uncertaintyStatus !== 'VALID_DECLARED'
  let dualApertureStealth = null;
  if (uncertaintyStatus !== 'VALID_DECLARED') {
    dualApertureStealth = Object.freeze({
      held: true,
      reason: 'UNCERTAINTY_NOT_VALID_DECLARED',
      dual_aperture_stealth_satisfied: false,
    });
  } else if (hasMatrix && Array.isArray(adversaryPublicChannel)) {
    dualApertureStealth = evaluateDualApertureStealthDuality({
      defenderOperator: currentOperator,
      defenderNoiseCov: covarianceSpace === 'OBSERVATION_NOISE' ? observationNoiseCovariance : noiseCovariance,
      adversaryPublicChannel,
      adversaryNoiseCov,
      covarianceSpace: covarianceSpace === 'LATENT_METRIC' ? 'LATENT_METRIC' : 'OBSERVATION_NOISE',
      secretDirection,
      nonGaussianNoiseConfig,
    });
  }
  const antiHeterodyneGuard = antiHeterodyneConfig ? evaluateAntiHeterodyneCarrierGuard(antiHeterodyneConfig) : null;
  const deEclipsingAudit = deEclipsingConfig ? evaluateCorrelationAssistedDeEclipsing(deEclipsingConfig) : null;

  return Object.freeze({
    schema: 'td613.recon-salon.spyglass-aperture-audit/v1',
    apertureVersion: APERTURE_V33_CANDIDATE_VERSION,
    classification_replay_stability: APERTURE_V33_REPLAY_STABILITY,
    v32_baseline_replay_stability: APERTURE_V32_REPLAY_STABILITY,
    empirical_replication_count: 0,
    release_authority: false,
    hasDeclaredOperator: hasMatrix,
    svd,
    rawOperatorSvd,
    covarianceValidation: covCheck,
    deficitAudit,
    nonGaussianAudit,
    dualApertureStealth,
    antiHeterodyneGuard,
    deEclipsingAudit,
    statusBadge: deficitAudit.deficit_class || deficitAudit.disposition || 'UNDECLARED_OPERATOR_GEOMETRY',
  });
}

/**
 * Lane 1: Unseen Human Input X Reconstruction.
 * Computes 24D Sight Vector (DEV_PERTURBATION_OPERATORS only; zero Gate-F leakage),
 * Open-Candidate Property Reconstructor Psi(X) with 0 echoed credit,
 * Stratum-3 causal triples + formula skeletons, Suture Tension (chi - J_rel),
 * and unweighted structural similarity rankings across non-control locker baselines.
 */
export async function runLane1InputReconstruction({
  targetText = '',
  targetScope = null,
  baselineDocs = [],
  controlDocs = [],
  perturbationOpId = DEV_PERTURBATION_OPERATORS[0]?.id || 'dev_lexical_paraphrase',
  authorizedSideInfoB = {},
  apertureCalibration = null,
} = {}) {
  const cleanTarget = String(targetText || '').trim();
  const sightVector = extractPhilologicalFeatureVector(cleanTarget);
  const selectedOp = DEV_PERTURBATION_OPERATORS.find((o) => o.id === perturbationOpId) || DEV_PERTURBATION_OPERATORS[0];

  const autoProtected = unique([
    ...(cleanTarget.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []),
    ...(cleanTarget.match(/\b(?:CASE|EXHIBIT|DOCKET|UNIT|VALVE|PIER|STATION)[-\s]?\d+[A-Z0-9-]*\b/gi) || []),
  ]).slice(0, 8);

  const perturbedText = selectedOp ? selectedOp.apply(cleanTarget, autoProtected) : cleanTarget;
  const sightDisplacement = selectedOp
    ? measureFinitePerturbationDisplacement({
        sourceText: cleanTarget,
        transformedText: perturbedText,
        perturbationId: selectedOp.id,
        intendedFamilies: selectedOp.intended_families || [],
        protectedLiterals: autoProtected,
      })
    : null;
  const sightUtility = selectedOp
    ? evaluateIndependentTransformationUtility(
        { text: cleanTarget, protectedLiterals: autoProtected },
        perturbedText,
      )
    : null;

  const psiReceipt = await runOpenCandidatePropertyReconstructor({
    observationZ: { transformed_text: cleanTarget },
    authorizedSideInfoB: authorizedSideInfoB || {},
    requestedProperties: [],
  });
  const psiCoords = Object.values(psiReceipt?.candidate_reconstruction?.psi || {}).flat();
  const psiCounts = psiReceipt?.admitted_evidence?.coordinate_counts_by_status || {};

  const ctrlTexts = (controlDocs || []).map((c) => String(c.text || '')).filter(Boolean);
  const ctrlSigs = new Set(ctrlTexts.flatMap((t) => signatures(t)));
  const rawRep = extractRawPhilologicalRepresentation(cleanTarget, { witnessId: 'LANE1_TARGET_OBS' });
  const targetSigs = signatures(cleanTarget).filter((s) => !ctrlSigs.has(s));
  const formulaSignatures = targetSigs.filter((s) => s.startsWith('formula '));

  const causalEdges = unique([
    ...(rawRep.relations || []).map((r) => `${r.subject} -[${r.polarity === 'negated' ? 'NOT ' : ''}${r.predicate}]-> ${r.object}`),
    ...extractGeneralCausalEdges(cleanTarget),
  ]).slice(0, 12);

  const substrate = classifySourceSubstrate(cleanTarget);
  const chi = Number((Number(scoreCompletionPrior(cleanTarget)) || 0).toFixed(4));

  const nonCtrlBaselines = (baselineDocs || []).filter(
    (b) => !b.control && String(b.text || '').trim() && String(b.text || '').trim() !== cleanTarget,
  );

  const baselineRankings = nonCtrlBaselines
    .map((b, idx) => {
      const baseSigs = new Set(signatures(b.text).filter((s) => !ctrlSigs.has(s)));
      const sharedSigs = targetSigs.filter((s) => baseSigs.has(s));
      const sharedFormulas = formulaSignatures.filter((s) => baseSigs.has(s));
      const baseRep = extractRawPhilologicalRepresentation(b.text, { witnessId: `LANE1_BASE_${idx}` });
      const rel = compareRelationalRepresentations(baseRep, rawRep, b.text, cleanTarget);
      const jRel = Number(Math.max(
        Number(rel.exact_directed_relational_jaccard ?? 0),
        Number(rel.proposition_jaccard ?? 0) * 0.85,
      ).toFixed(4));
      const sigOverlap = targetSigs.length ? Number((sharedSigs.length / targetSigs.length).toFixed(4)) : 0;
      const baseSight = extractPhilologicalFeatureVector(b.text);
      const sightMatch = compute24DSightSimilarity(sightVector.vector, baseSight.vector);
      return {
        id: b.id || `baseline-${idx}`,
        title: b.title || `Baseline Specimen ${idx + 1}`,
        declaredScope: b.scope || 'PRIVATE',
        jRel,
        sightCosine: sightMatch.sightCosine,
        sightL2Dist: sightMatch.sightL2Dist,
        sightSimilarity: sightMatch.sightL2Sim,
        sightVector: baseSight.vector,
        sightDeltaToTarget: sightMatch.sightDelta,
        directionFlip: Boolean(rel.direction_flip_detected),
        polarityFlip: Boolean(rel.polarity_flip_detected),
        sigOverlap,
        sharedFormulaCount: sharedFormulas.length,
        sharedFormulas: sharedFormulas.map((s) => s.slice(8)),
        sharedSample: sharedSigs.slice(0, 6),
      };
    })
    .sort((a, b) => (b.jRel - a.jRel) || (b.sharedFormulaCount - a.sharedFormulaCount) || (b.sightCosine - a.sightCosine));

  const topMatch = baselineRankings[0] || null;
  const topJRel = topMatch ? topMatch.jRel : Number((rawRep.relations?.length ? Math.min(1, rawRep.relations.length * 0.25) : 0).toFixed(4));
  const sutureTension = Number((chi - topJRel).toFixed(4));

  const aperture = apertureCalibration || calibrateSpyglassAperture({ uncertaintyStatus: 'UNDECLARED' });

  const resolvedTargetScope = targetScope === 'WWW'
    ? 'WWW'
    : (targetScope === 'PRIVATE' ? 'PRIVATE' : 'UNKNOWN');
  const privateBaselineCount = nonCtrlBaselines.filter((b) => (b.scope || 'PRIVATE') !== 'WWW').length;
  const privateControlCount = (controlDocs || []).filter((c) => (c.scope || 'PRIVATE') !== 'WWW').length;
  const privateAncestorCount = (resolvedTargetScope === 'PRIVATE' ? 1 : 0) + privateBaselineCount + privateControlCount;
  const derivedSourceScope = resolvedTargetScope === 'UNKNOWN'
    ? (privateAncestorCount > 0 ? 'MIXED' : 'UNKNOWN')
    : (privateAncestorCount > 0 ? (resolvedTargetScope === 'WWW' ? 'MIXED' : 'PRIVATE') : 'WWW');

  return {
    schema: 'td613.recon-salon.lane1-input-reconstruction/v1',
    lane: 'LANE_1_UNSEEN_INPUT_X',
    provenance: {
      schema: 'td613.recon-salon.derived-provenance/v1',
      sourceScope: derivedSourceScope,
      targetScope: resolvedTargetScope,
      hasPrivateDocs: privateAncestorCount > 0,
      privateAncestorCount,
    },
    observedEchoCredit: 0,
    def08Standing: 'HYPOTHESIS_CANDIDATE_ONLY_NOT_IDENTITY_PROOF',
    aperture,
    sightVector,
    sightOperator: selectedOp ? { id: selectedOp.id, label: selectedOp.label || selectedOp.id, intendedFamilies: selectedOp.intended_families || [] } : null,
    perturbedText,
    sightDisplacement,
    sightUtility,
    psiReceipt,
    psiCoords,
    psiCounts,
    causalEdges,
    formulaSkeletons: formulaSignatures.map((s) => s.slice(8)),
    substrateTelemetry: substrate,
    chiPhase14: chi,
    topJRel,
    sutureTension,
    baselineRankings,
  };
}

/**
 * Lane 2: Unseen / Withheld Output Z Reconstruction.
 * Combines black-box functional equivalence class recovery (inverse.js observer),
 * signal recovery calibration (tide.js), and opaque multi-mechanism blind tomography
 * (plane3-blind-tomography.js).
 * Unequivocally separates IMPORTED_OBSERVATIONS from SYNTHETIC_PRACTICE_FIXTURE:
 * never substitutes synthetic demonstration rows for insufficient, incomplete, or
 * temporally reversed imported observations.
 */
export async function runLane2OutputReconstruction({
  observationRows = null,
  probeQueries = null,
  useSyntheticPractice = null,
  tolerance = 1e-4,
  resolution = 1e-4,
  counterworldPreset = 'FOUR_WAY_SPIRAL',
  probeOrder = 'CANONICAL_AC1B_AC3_AC2_AC4',
  tideObservations = null,
  calibrationErrors = 0,
} = {}) {
  const defaultRows = [
    { x: 0, prev: 0, clock: 1, sensor: 0, y: 1.0 },
    { x: 1, prev: 0, clock: 2, sensor: 0, y: 2.5 },
    { x: 2, prev: 1, clock: 3, sensor: 1, y: 4.0 },
    { x: 1, prev: 2, clock: 4, sensor: 1, y: 2.5 },
  ];
  const defaultProbes = [
    { x: 3, prev: 1, clock: 5, sensor: 0 },
    { x: 2, prev: 2, clock: 5, sensor: 1 },
    { x: 0, prev: 1, clock: 6, sensor: 1 },
  ];

  const isImportedMode = (observationRows !== null && observationRows !== undefined) || useSyntheticPractice === false;
  const dataOrigin = isImportedMode ? 'IMPORTED_OBSERVATIONS' : 'SYNTHETIC_PRACTICE_FIXTURE';

  let rows = null;
  let probes = null;

  const isFiniteNumericValue = (v) => (
    (typeof v === 'number' && Number.isFinite(v))
    || (typeof v === 'string' && v.trim().length > 0 && Number.isFinite(Number(v)))
  );

  if (isImportedMode) {
    const supplied = Array.isArray(observationRows) ? observationRows : [];
    if (supplied.length < 3 || supplied.length > 128) {
      const tooMany = supplied.length > 128;
      return {
        schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
        lane: 'LANE_2_WITHHELD_OUTPUT_Z',
        status: tooMany ? 'EXCEEDS_OBSERVER_ROW_LIMIT_HOLD' : 'INSUFFICIENT_IMPORTED_OBSERVATIONS',
        abstained: true,
        dataOrigin,
        usingSyntheticDemoRows: false,
        epistemicStanding: 'IMPORTED_OBSERVATION_HOLD_NO_SYNTHETIC_FALLBACK',
        suppliedRowCount: supplied.length,
        requiredRowCount: 3,
        maxRowCount: 128,
        chronologyValid: null,
        missingness: [{ field: 'observationRows', missingnessType: tooMany ? 'ROW_COUNT_EXCEEDS_128_LIMIT' : 'INSUFFICIENT_COUNT', required: 3, max: 128, supplied: supplied.length }],
        survivingClassCount: null,
        observerStatus: tooMany ? 'HELD_EXCEEDS_MAX_ROWS' : 'HELD_INSUFFICIENT_OBSERVATIONS',
        survivingClasses: [],
        bestModelFormula: null,
        bestModelError: null,
        nextSeparatingProbe: null,
        openInterpolationFamily: null,
        memoryFit: null,
        blindTomography: null,
        tideCalibration: null,
      };
    }

    const rowMissingness = [];
    for (let i = 0; i < supplied.length; i += 1) {
      const r = supplied[i] || {};
      const missingFields = [];
      for (const k of ['x', 'prev', 'clock', 'sensor', 'y']) {
        if (!isFiniteNumericValue(r[k])) {
          missingFields.push(k);
        }
      }
      if (missingFields.length > 0) {
        rowMissingness.push({ rowIndex: i, missingFields, missingnessType: 'UNDECLARED_COORDINATE' });
      }
    }
    if (rowMissingness.length > 0) {
      return {
        schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
        lane: 'LANE_2_WITHHELD_OUTPUT_Z',
        status: 'IMPORTED_TYPED_MISSINGNESS_HOLD',
        abstained: true,
        dataOrigin,
        usingSyntheticDemoRows: false,
        epistemicStanding: 'IMPORTED_OBSERVATION_HOLD_NO_SYNTHETIC_FALLBACK',
        suppliedRowCount: supplied.length,
        chronologyValid: null,
        missingness: rowMissingness,
        survivingClassCount: null,
        observerStatus: 'HELD_TYPED_MISSINGNESS',
        survivingClasses: [],
        bestModelFormula: null,
        bestModelError: null,
        nextSeparatingProbe: null,
        openInterpolationFamily: null,
        memoryFit: null,
        blindTomography: null,
        tideCalibration: null,
      };
    }

    const chronologyReversals = [];
    for (let i = 1; i < supplied.length; i += 1) {
      const prevClk = Number(supplied[i - 1].clock);
      const currClk = Number(supplied[i].clock);
      if (currClk < prevClk) {
        chronologyReversals.push({ fromIndex: i - 1, toIndex: i, prevClock: prevClk, currClock: currClk });
      }
    }
    if (chronologyReversals.length > 0) {
      return {
        schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
        lane: 'LANE_2_WITHHELD_OUTPUT_Z',
        status: 'CHRONOLOGY_REVERSED_HOLD',
        abstained: true,
        dataOrigin,
        usingSyntheticDemoRows: false,
        epistemicStanding: 'IMPORTED_OBSERVATION_HOLD_CHRONOLOGY_VIOLATION',
        suppliedRowCount: supplied.length,
        chronologyValid: false,
        chronologyReversals,
        missingness: [],
        survivingClassCount: null,
        observerStatus: 'HELD_CHRONOLOGY_REVERSED',
        survivingClasses: [],
        bestModelFormula: null,
        bestModelError: null,
        nextSeparatingProbe: null,
        openInterpolationFamily: null,
        memoryFit: null,
        blindTomography: null,
        tideCalibration: null,
      };
    }

    rows = supplied.map((r) => ({
      x: Number(r.x),
      prev: Number(r.prev),
      clock: Number(r.clock),
      sensor: Number(r.sensor),
      y: Number(r.y),
    }));

    if (Array.isArray(probeQueries) && probeQueries.length > 0) {
      const probeMissing = [];
      for (let i = 0; i < probeQueries.length; i += 1) {
        const p = probeQueries[i] || {};
        const mf = ['x', 'prev', 'clock', 'sensor'].filter((k) => !isFiniteNumericValue(p[k]));
        if (mf.length > 0) probeMissing.push({ probeIndex: i, missingFields: mf, missingnessType: 'UNDECLARED_PROBE_COORDINATE' });
      }
      if (probeMissing.length > 0) {
        return {
          schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
          lane: 'LANE_2_WITHHELD_OUTPUT_Z',
          status: 'IMPORTED_TYPED_MISSINGNESS_HOLD',
          abstained: true,
          dataOrigin,
          usingSyntheticDemoRows: false,
          epistemicStanding: 'IMPORTED_OBSERVATION_HOLD_NO_SYNTHETIC_FALLBACK',
          suppliedRowCount: supplied.length,
          chronologyValid: true,
          missingness: probeMissing,
          survivingClassCount: null,
          observerStatus: 'HELD_TYPED_MISSINGNESS',
          survivingClasses: [],
          bestModelFormula: null,
          bestModelError: null,
          nextSeparatingProbe: null,
          openInterpolationFamily: null,
          memoryFit: null,
          blindTomography: null,
          tideCalibration: null,
        };
      }
      probes = probeQueries.map((p) => ({
        x: Number(p.x),
        prev: Number(p.prev),
        clock: Number(p.clock),
        sensor: Number(p.sensor),
      }));
    } else {
      probes = [];
    }
  } else {
    rows = defaultRows;
    if (Array.isArray(probeQueries) && probeQueries.length >= 1) {
      const probeMissing = [];
      for (let i = 0; i < probeQueries.length; i += 1) {
        const p = probeQueries[i] || {};
        const mf = ['x', 'prev', 'clock', 'sensor'].filter((k) => !isFiniteNumericValue(p[k]));
        if (mf.length > 0) probeMissing.push({ probeIndex: i, missingFields: mf, missingnessType: 'UNDECLARED_PROBE_COORDINATE' });
      }
      if (probeMissing.length > 0) {
        return {
          schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
          lane: 'LANE_2_WITHHELD_OUTPUT_Z',
          status: 'SYNTHETIC_PROBE_MISSINGNESS_HOLD',
          abstained: true,
          dataOrigin,
          usingSyntheticDemoRows: true,
          epistemicStanding: 'DECLARED_PROBE_COORDINATE_MISSING_HOLD',
          suppliedRowCount: rows.length,
          chronologyValid: true,
          missingness: probeMissing,
          survivingClassCount: null,
          observerStatus: 'HELD_TYPED_MISSINGNESS',
          survivingClasses: [],
          bestModelFormula: null,
          bestModelError: null,
          nextSeparatingProbe: null,
          openInterpolationFamily: null,
          memoryFit: null,
          blindTomography: null,
          tideCalibration: null,
        };
      }
      probes = probeQueries.map((p) => ({
        x: Number(p.x),
        prev: Number(p.prev),
        clock: Number(p.clock),
        sensor: Number(p.sensor),
      }));
    } else {
      probes = defaultProbes;
    }
  }

  const observerReport = observer(rows, probes, tolerance, resolution);
  const noSurvivingClass = observerReport.classes.length === 0;

  const COUNTERWORLD_PRESETS = {
    QUIET_CONTROL: { regimeId: 'QUIET_CONTROL', shamQuietWorld: true },
    M1_AUTOPHAGY: { regimeId: 'M1_PARTIAL_AUTOPHAGY', m1Mode: 'PARTIAL' },
    M4A_INDEFINITE: { regimeId: 'M4A_NULL_CONE_INDEFINITE', m4Kind: 'M4a_INDEFINITE' },
    FOUR_WAY_SPIRAL: { regimeId: 'COEXISTING_M1_M2_M3_M4B', m1Mode: 'PARTIAL', m2Axes: [3], m3Axes: [2], m4Kind: 'M4b_RADICAL' },
    SAME_AXIS_M2_M3: { regimeId: 'SAME_AXIS_M2_M3_ORDER_SENSITIVE', m2Axes: [2, 3], m3Axes: [2, 3] },
    TOTAL_M3_ABSTENTION: { regimeId: 'TOTAL_M3_MASKED_ABSTENTION', m3Axes: [2, 3], m4Kind: 'M4b_RADICAL' },
  };
  const presetCfg = COUNTERWORLD_PRESETS[counterworldPreset] || COUNTERWORLD_PRESETS.FOUR_WAY_SPIRAL;
  const groundTruth = createCounterworldGroundTruth(presetCfg);
  const oracle = sealOpaqueCounterworldOracle(groundTruth);
  const blindReport = await runBlindPosetClassifier({
    opaqueOracle: oracle,
    probeOrder,
  });
  const blindScore = scoreBlindMechanismSet(blindReport, groundTruth);

  let tideReport = null;
  if (Array.isArray(tideObservations) && tideObservations.length > 0) {
    tideReport = tideCalibrate(tideObservations, calibrationErrors);
  }

  return {
    schema: 'td613.recon-salon.lane2-output-reconstruction/v1',
    lane: 'LANE_2_WITHHELD_OUTPUT_Z',
    status: noSurvivingClass ? 'MODEL_MISSPECIFIED_HOLD' : 'RECONSTRUCTED',
    abstained: noSurvivingClass,
    dataOrigin,
    usingSyntheticDemoRows: !isImportedMode,
    chronologyValid: true,
    missingness: [],
    epistemicStanding: isImportedMode
      ? 'IMPORTED_WITHHELD_OUTPUT_OBSERVABILITY_AUDIT'
      : 'SYNTHETIC_PRACTICE_FIXTURE_ONLY',
    survivingClassCount: observerReport.classes.length,
    observerStatus: observerReport.status,
    survivingClasses: observerReport.classes.slice(0, 8),
    bestModelFormula: observerReport.best?.formula || null,
    bestModelError: observerReport.best?.error ?? null,
    nextSeparatingProbe: observerReport.test || null,
    openInterpolationFamily: observerReport.openFamily || null,
    memoryFit: observerReport.memory || null,
    blindTomography: {
      preset: counterworldPreset,
      regimeId: presetCfg.regimeId,
      probeOrder,
      confirmedMechanisms: blindReport.payload?.confirmed_mechanisms || [],
      ruledOutMechanisms: blindReport.payload?.ruled_out_mechanisms || [],
      unidentifiableMechanisms: blindReport.payload?.unidentifiable_mechanisms || [],
      abstentions: blindReport.payload?.honest_abstentions || [],
      falsePositives: blindScore.false_positives || [],
      missedIdentifiable: blindScore.missed_identifiable || [],
      quietWorldSpecificityOk: Boolean(blindScore.quiet_world_specificity_ok),
      passedStrict: Boolean(blindScore.passed_strict_mechanism_set_and_abstention),
    },
    tideCalibration: tideReport,
  };
}

/**
 * Quote 4 Post-Selection ("Quantum Eraser") Conditioning Lens:
 * Tests whether apparent structural cancellation or ambiguity across specimens dissolves
 * once a declared secondary conditioning partition key (e.g., genre, condition, channelTag) is applied.
 */
export function runPostSelectionEraserLens({
  docs = [],
  partitionField = 'genre',
} = {}) {
  const active = (docs || []).filter((d) => !d.control && String(d.text || '').trim().length > 0);
  if (active.length < 2) {
    return {
      schema: 'td613.recon-salon.quantum-eraser-lens/v1',
      eraserStatus: 'UNDECLARED_POSTSELECTION_PARTITION',
      reason: 'Need at least two non-control specimens to test post-selection conditioning fibers.',
      partitionField,
      fiberCount: 0,
      fibers: [],
      dispersionReduction: null,
    };
  }

  const dim = PHILOLOGICAL_COORDINATES.length;
  const vecs = active.map((d) => ({
    doc: d,
    key: (Object.hasOwn(d, partitionField) ? String(d[partitionField] ?? '').trim() : '') || 'UNDECLARED',
    vec: extractPhilologicalFeatureVector(d.text).vector,
  }));

  const meanDistFromCentroid = (items) => {
    if (items.length <= 1) return 0;
    const mean = Array(dim).fill(0);
    for (const it of items) {
      for (let i = 0; i < dim; i += 1) mean[i] += (it.vec[i] || 0) / items.length;
    }
    let acc = 0;
    for (const it of items) {
      let s = 0;
      for (let i = 0; i < dim; i += 1) {
        const d = (it.vec[i] || 0) - mean[i];
        s += d * d;
      }
      acc += Math.sqrt(s / dim);
    }
    return acc / items.length;
  };

  const pooledDispersion = Number(meanDistFromCentroid(vecs).toFixed(4));
  const groups = new Map();
  for (const item of vecs) {
    if (!groups.has(item.key)) groups.set(item.key, []);
    groups.get(item.key).push(item);
  }

  const allUndeclared = groups.size === 1 && groups.has('UNDECLARED');
  if (allUndeclared || groups.size < 2) {
    return {
      schema: 'td613.recon-salon.quantum-eraser-lens/v1',
      eraserStatus: 'NO_CONDITIONING_SEPARATION',
      reason: allUndeclared
        ? `No non-empty conditioning labels found on field "${partitionField}". Declare post-selection metadata to test conditioning separation.`
        : `All ${active.length} specimens share one conditioning fiber (${[...groups.keys()][0]}).`,
      partitionField,
      fiberCount: groups.size,
      pooledDispersion,
      fibers: [],
      dispersionReduction: 0,
    };
  }

  let weightedWithin = 0;
  const fibers = [];
  for (const [key, items] of groups.entries()) {
    const withinDisp = Number(meanDistFromCentroid(items).toFixed(4));
    weightedWithin += (items.length / vecs.length) * withinDisp;
    let avgRelWithin = null;
    if (items.length >= 2) {
      const r0 = extractRawPhilologicalRepresentation(items[0].doc.text, { witnessId: `QE_${key}_0` });
      const r1 = extractRawPhilologicalRepresentation(items[1].doc.text, { witnessId: `QE_${key}_1` });
      const cmp = compareRelationalRepresentations(r0, r1, items[0].doc.text, items[1].doc.text);
      avgRelWithin = Number((cmp.exact_directed_relational_jaccard ?? 0).toFixed(4));
    }
    fibers.push({
      conditioningValue: key,
      specimenCount: items.length,
      titles: items.map((x) => x.doc.title || 'Specimen'),
      withinDispersion: withinDisp,
      sampleStratum3Jaccard: avgRelWithin,
    });
  }

  const withinDispersion = Number(weightedWithin.toFixed(4));
  const dispersionReduction = pooledDispersion > 1e-9
    ? Number(((pooledDispersion - withinDispersion) / pooledDispersion).toFixed(4))
    : 0;

  return {
    schema: 'td613.recon-salon.quantum-eraser-lens/v1',
    eraserStatus: dispersionReduction > 0.05 ? 'FRINGES_RECOVERED_BY_POSTSELECTION' : 'LOW_POSTSELECTION_CONTRAST',
    partitionField,
    fiberCount: fibers.length,
    pooledDispersion,
    withinConditionedDispersion: withinDispersion,
    dispersionReduction,
    fibers,
    claimCeiling: 'Post-selection conditioning separates structural variability by declared partition keys; it never proves unobserved causal origin without external evidence.',
  };
}

/**
 * Quote 4 Counterparty Aperture & Prior-B Profiler:
 * Audits what an adversarial or collaborator receiver's query sequence (rows of dimension d)
 * actually resolves vs leaves in its kernel nullspace using real Aperture v3.3-alpha SVD.
 */
export function auditCounterpartyAperture({
  queryRows = [],
  uncertaintyStatus = 'UNDECLARED',
  covarianceSpace = 'NONE',
  observationNoiseCovariance = null,
  priorHypothesisB = '',
} = {}) {
  check(Array.isArray(queryRows), 'queryRows must be an array');
  if (queryRows.some((r) => !Array.isArray(r) || r.length === 0 || !r.every((v) => typeof v === 'number' && Number.isFinite(v)))) {
    return {
      schema: 'td613.recon-salon.counterparty-aperture/v1',
      status: 'INVALID_QUERY_OPERATOR_COORDINATES',
      disposition: 'ABSTAIN',
      priorHypothesisB: String(priorHypothesisB || '').trim() || null,
      aperture: calibrateSpyglassAperture({ uncertaintyStatus: 'UNDECLARED' }),
      resolvedFraction: 0,
      nullityFraction: 1,
    };
  }
  const validRows = queryRows;
  if (!validRows.length) {
    return {
      schema: 'td613.recon-salon.counterparty-aperture/v1',
      status: 'NO_QUERY_OPERATOR_DECLARED',
      priorHypothesisB: String(priorHypothesisB || '').trim() || null,
      aperture: calibrateSpyglassAperture({ uncertaintyStatus: 'UNDECLARED' }),
      resolvedFraction: 0,
      nullityFraction: 1,
    };
  }
  const nCols = validRows[0].length;
  check(validRows.every((r) => r.length === nCols), 'All counterparty query vectors must share identical latent dimension');

  const aperture = calibrateSpyglassAperture({
    currentOperator: validRows,
    uncertaintyStatus,
    covarianceSpace,
    observationNoiseCovariance,
  });

  const rank = aperture.svd?.rank ?? 0;
  const nullity = aperture.svd?.remaining_nullity ?? Math.max(0, nCols - rank);

  // RP-TP-48 & RP-TP-59: Separate raw zero-column indices from algebraic right-singular nullspace
  const colEnergies = Array.from({ length: nCols }, (_, c) =>
    validRows.reduce((acc, row) => acc + Math.abs(Number(row[c]) || 0), 0),
  );
  const maxColEnergy = Math.max(0, ...colEnergies);
  const colRelTol = maxColEnergy > 0 ? maxColEnergy * 1e-12 : 0;
  const zeroColumnIndices = [];
  const activeColumnIndices = [];
  for (let c = 0; c < nCols; c += 1) {
    if (colEnergies[c] <= colRelTol) zeroColumnIndices.push(c);
    else activeColumnIndices.push(c);
  }

  // Compute effective operator (whitened when VALID_DECLARED with valid observation noise covariance)
  let effRows = validRows.map((row) => row.map((v) => Number(v) || 0));
  let whiteningApplied = false;
  if (
    uncertaintyStatus === 'VALID_DECLARED'
    && covarianceSpace === 'OBSERVATION_NOISE'
    && Array.isArray(observationNoiseCovariance)
    && observationNoiseCovariance.length === validRows.length
    && observationNoiseCovariance.every((r) => Array.isArray(r) && r.length === validRows.length)
  ) {
    const covCheck = validateCovarianceMatrix(observationNoiseCovariance, validRows.length, { requireStrictlyPositiveDefinite: true });
    if (covCheck.valid) {
      const m = validRows.length;
      const L = Array.from({ length: m }, () => new Array(m).fill(0));
      let cholOk = true;
      for (let i = 0; i < m && cholOk; i += 1) {
        for (let j = 0; j <= i; j += 1) {
          let sum = Number(observationNoiseCovariance[i][j]);
          for (let k = 0; k < j; k += 1) sum -= L[i][k] * L[j][k];
          if (i === j) {
            if (!(sum > 1e-18)) { cholOk = false; break; }
            L[i][j] = Math.sqrt(sum);
          } else {
            L[i][j] = sum / L[j][j];
          }
        }
      }
      if (cholOk) {
        const whitened = Array.from({ length: m }, () => new Array(nCols).fill(0));
        for (let c = 0; c < nCols; c += 1) {
          for (let i = 0; i < m; i += 1) {
            let sum = effRows[i][c];
            for (let k = 0; k < i; k += 1) sum -= L[i][k] * whitened[k][c];
            whitened[i][c] = sum / L[i][i];
          }
        }
        effRows = whitened;
        whiteningApplied = true;
      }
    }
  }

  // RP-TP-48, RP-TP-59 & RP-TP-66: Direct one-sided Hestenes-Jacobi SVD on effRows (NO A^T A squaring!)
  // Preserves exact Rank-Nullity alignment with computeMatrixSvd's linear singular-value rank_tolerance.
  const mOrig = effRows.length;
  let maxAbs = 0;
  for (let r = 0; r < mOrig; r += 1) {
    for (let c = 0; c < nCols; c += 1) {
      const av = Math.abs(effRows[r][c]);
      if (av > maxAbs) maxAbs = av;
    }
  }
  const mWork = Math.max(mOrig, nCols);
  const V = Array.from({ length: nCols }, (_, i) =>
    Array.from({ length: nCols }, (_, j) => (i === j ? 1 : 0)),
  );
  let singularPairs;
  let nullTol = 0;
  if (maxAbs === 0) {
    singularPairs = Array.from({ length: nCols }, (_, idx) => ({
      sigma: 0,
      vec: V.map((row) => row[idx]),
    }));
  } else {
    const cols = Array.from({ length: nCols }, (_, c) =>
      Array.from({ length: mWork }, (__, r) => (r < mOrig ? effRows[r][c] / maxAbs : 0)),
    );
    const maxSweeps = Math.max(60, nCols * 20);
    const orthTol = 1e-13;
    for (let sweep = 0; sweep < maxSweeps; sweep += 1) {
      let maxOrthogError = 0;
      for (let i = 0; i < nCols - 1; i += 1) {
        for (let j = i + 1; j < nCols; j += 1) {
          let alpha = 0;
          let beta = 0;
          let gamma = 0;
          for (let k = 0; k < mWork; k += 1) {
            const cik = cols[i][k];
            const cjk = cols[j][k];
            alpha += cik * cik;
            beta += cjk * cjk;
            gamma += cik * cjk;
          }
          const normProd = Math.sqrt(alpha * beta);
          if (normProd < 1e-30) continue;
          const orthogError = Math.abs(gamma) / normProd;
          if (orthogError > maxOrthogError) maxOrthogError = orthogError;
          if (orthogError < orthTol) continue;
          const zeta = (beta - alpha) / (2 * gamma);
          const t = Math.abs(zeta) < 1e-15
            ? 1
            : ((Math.sign(zeta) || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)));
          const c = 1 / Math.sqrt(1 + t * t);
          const s = t * c;
          for (let k = 0; k < mWork; k += 1) {
            const cik = cols[i][k];
            const cjk = cols[j][k];
            cols[i][k] = c * cik - s * cjk;
            cols[j][k] = s * cik + c * cjk;
          }
          for (let k = 0; k < nCols; k += 1) {
            const vki = V[k][i];
            const vkj = V[k][j];
            V[k][i] = c * vki - s * vkj;
            V[k][j] = s * vki + c * vkj;
          }
        }
      }
      if (maxOrthogError < orthTol) break;
    }
    singularPairs = Array.from({ length: nCols }, (_, idx) => {
      let sum = 0;
      for (let k = 0; k < mWork; k += 1) sum += cols[idx][k] * cols[idx][k];
      return {
        sigma: maxAbs * Math.sqrt(sum),
        vec: V.map((row) => row[idx]),
      };
    }).sort((a, b) => b.sigma - a.sigma);
    const sigmaMax = singularPairs[0]?.sigma ?? 0;
    const svdTol = aperture.svd?.rank_tolerance;
    nullTol = (typeof svdTol === 'number' && Number.isFinite(svdTol) && svdTol >= 0 && (!whiteningApplied || uncertaintyStatus === 'VALID_DECLARED'))
      ? svdTol
      : (Math.max(mOrig, nCols) * sigmaMax * 1e-12);
  }
  const nullspaceBasis = singularPairs
    .filter((sp) => sp.sigma <= nullTol)
    .map((sp) => sp.vec.map((x) => (Math.abs(x) < 1e-12 ? 0 : Number(x.toFixed(8)))));
  const blindAxisSet = new Set();
  for (const nv of nullspaceBasis) {
    for (let c = 0; c < nCols; c += 1) {
      if (Math.abs(nv[c]) > 1e-6) blindAxisSet.add(c);
    }
  }
  const blindAxisIndices = [...blindAxisSet].sort((a, b) => a - b);
  const unconfoundedAxisIndices = Array.from({ length: nCols }, (_, c) => c).filter((c) => !blindAxisSet.has(c));
  const activeAxisIndices = unconfoundedAxisIndices;

  return {
    schema: 'td613.recon-salon.counterparty-aperture/v1',
    status: aperture.deficitAudit?.deficit_class || 'AUDITED',
    disposition: aperture.deficitAudit?.disposition || 'ABSTAIN',
    priorHypothesisB: String(priorHypothesisB || '').trim() || null,
    latentDimension: nCols,
    queryCount: validRows.length,
    rank,
    remainingNullity: nullity,
    nullspaceDimension: nullspaceBasis.length,
    nullspaceTolerance: nullTol,
    whiteningApplied,
    resolvedFraction: Number((rank / Math.max(1, nCols)).toFixed(4)),
    nullityFraction: Number((nullity / Math.max(1, nCols)).toFixed(4)),
    zeroColumnIndices,
    activeColumnIndices,
    unconfoundedAxisIndices,
    activeAxisIndices,
    blindAxisIndices,
    nullspaceBasis,
    aperture,
    claimCeiling: 'Counterparty Aperture measures linear query-operator identifiability only; nullspace axes indicate what that query set cannot algebraically distinguish.',
  };
}
